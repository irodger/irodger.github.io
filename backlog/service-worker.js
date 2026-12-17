"use strict";
const worker = self;
const manifest = (
  {"revision":"8b65b2f4070a21b09902fe69046cf8c745ef4a7dd2d56569fea96c32f69d44d6","files":["assets/audio/calm-piano.m4a","assets/audio/chill-overworld.m4a","assets/audio/coffee-jazz.m4a","assets/audio/electric-city.m4a","assets/audio/lofi-again.m4a","assets/audio/office-printer.mp3","assets/audio/office-typing.mp3","assets/audio/outer-space.m4a","assets/index-CZA3quUj.js","assets/index-DdMmEct5.css","assets/studio/backlog-title-lockup.webp","assets/studio/board-plates-v2.webp","assets/studio/campaign-emblems-v1.png","assets/studio/campaign-map-v1.webp","assets/studio/campaign-map-v2.webp","assets/studio/compact-workstations-v1.png","assets/studio/company-islands-v1.webp","assets/studio/company-side-walls.webp","assets/studio/company-windows.webp","assets/studio/coreline-day.webp","assets/studio/document-trays.png","assets/studio/equipment.png","assets/studio/job-badges-v1.png","assets/studio/launch-button.png","assets/studio/monitor-wide.webp","assets/studio/nefors.svg","assets/studio/night-office-no-sign.png","assets/studio/night-office.png","assets/studio/office-furniture-v1.webp","assets/studio/office-icons.webp","assets/studio/office-props-v2.png","assets/studio/staff-desks.webp","assets/studio/staff-expressive-bodies.webp","assets/studio/staff-expressive-heads.webp","assets/studio/task-documents-v1.png","assets/studio/task-notes.webp","assets/studio/title-office-v1.webp","assets/studio/ui-icons-v1.png","assets/studio/vertical-office.webp","assets/studio/work-actions.webp","assets/studio/work-brown.webp","assets/studio/work-bun.webp","assets/studio/work-purple.webp","assets/studio/workstations-alternates-v1.png","assets/studio/workstations.png","icons/icon-192.png","icons/icon-512.png","index.html","manifest.webmanifest","offline-client.js"]}
);
const scope = new URL(worker.registration.scope);
const cachePrefix = "backlog-defence-offline:" + scope.pathname + ":";
const cacheName = cachePrefix + manifest.revision;
const entry = scope.href;
const assetURLs = new Set(manifest.files.map((path) => path === "index.html" ? entry : new URL(path.split("/").map(encodeURIComponent).join("/"), scope).href));
const audioPrefix = new URL("assets/audio/", scope).href;
worker.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then(
    (cache) => cache.addAll([...assetURLs].filter((url) => !url.startsWith(audioPrefix)).map((url) => new Request(url, { cache: "reload" })))
  ));
});
worker.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name !== cacheName && name.startsWith(cachePrefix)) await caches.delete(name);
    }
    await worker.clients.claim();
  })());
});
worker.addEventListener("message", (event) => {
  if (event.data?.type !== "apply-game-update" || !event.source || !event.ports[0]) return;
  const senderId = event.source.id;
  const reply = event.ports[0];
  event.waitUntil((async () => {
    const windows = await worker.clients.matchAll({ type: "window", includeUncontrolled: true });
    const others = windows.some((client) => client.id !== senderId && client.url.startsWith(scope.href));
    reply.postMessage({ accepted: !others });
    if (!others) await worker.skipWaiting();
  })());
});
worker.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  const isEntry = url.pathname === scope.pathname || url.pathname === scope.pathname + "index.html";
  const cacheKey = isEntry ? entry : url.origin + url.pathname;
  if (!assetURLs.has(cacheKey)) return;
  if (cacheKey.startsWith(audioPrefix)) {
    event.respondWith(caches.open(cacheName).then(async (cache) => {
      const cached = await cache.match(cacheKey);
      if (cached) return cached;
      const response = await fetch(new Request(cacheKey, { cache: "reload" }));
      if (response.status === 200) await cache.put(cacheKey, response.clone()).catch(() => {
      });
      return response;
    }));
    return;
  }
  event.respondWith(caches.open(cacheName).then(
    async (cache) => await cache.match(cacheKey) || fetch(request)
  ));
});
