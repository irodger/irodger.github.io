(() => {
  "use strict";
  const entry = document.currentScript;
  const key = "irodger-language";
  const languageQuery = new URL(location.href).searchParams.get("lang");
  const valid = value => value === "ru" || value === "en";
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const preferred = navigator.languages?.[0] || navigator.language || "ru";
  const lang = valid(languageQuery) ? languageQuery : valid(saved) ? saved : /^ru(?:-|$)/i.test(preferred) ? "ru" : "en";
  const onSwitch = () => {
    const target = lang === "ru" ? "en" : "ru";
    try { localStorage.setItem(key, target); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("lang", target);
    location.assign(url);
  };
  const exclude = "script,style,noscript,[data-keep-language],pre,code,kbd,samp,[contenteditable]";
  const attrs = ["aria-label", "alt", "title", "placeholder"];
  let dictionary = Object.create(null);
  const normalize = value => value.replace(/\s+/gu, " ").trim();
  const translate = value => lang === "en" ? dictionary[normalize(value)] ?? value : value;
  window.portfolioLocale = Object.freeze({lang, translate});
  document.documentElement.lang = lang;

  function localize(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement?.closest(exclude)) return;
      const value = node.data;
      const next = translate(value);
      if (next !== value) node.data = value.match(/^\s*/u)[0] + next + value.match(/\s*$/u)[0];
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE || node.closest(exclude)) return;
    for (const attr of attrs) if (node.hasAttribute(attr)) {
      const value = node.getAttribute(attr);
      const next = translate(value);
      if (next !== value) node.setAttribute(attr, next);
    }
    if (node.matches('meta[name="description"]') && node.hasAttribute("content")) {
      const value = node.content;
      const next = translate(value);
      if (next !== value) node.content = next;
    }
    for (const child of node.childNodes) localize(child);
  }

  function addSwitch() {
    const room = document.querySelector(".room");
    const target = room || document.querySelector(".story .top, main nav") || document.body;
    const button = document.createElement("button");
    button.type = "button";
    button.id = "site-language";
    button.className = room ? "locale-toggle locale-toggle--room" : "locale-toggle";
    button.title = lang === "ru" ? "Switch to English" : "Переключить на русский";
    button.setAttribute("aria-label", button.title);
    for (const option of ["ru", "en"]) {
      if (button.childNodes.length) {
        const divider = document.createElement("span");
        divider.textContent = "/";
        divider.className = "locale-divider";
        button.append(divider);
      }
      const chip = document.createElement("span");
      chip.textContent = option.toUpperCase();
      if (option === lang) chip.className = "locale-current";
      button.append(chip);
    }
    button.addEventListener("click", onSwitch);
    target.append(button);
    if (!room) return;
    const canvas = room.querySelector("canvas");
    const reposition = () => {
      // The legacy camera is only available via the room's debug controls.
      if (!document.body.classList.contains("room-v2")) return;
      const bounds = canvas.getBoundingClientRect(), host = room.getBoundingClientRect();
      if (canvas.width !== 1086 || !bounds.width || !bounds.height) return;
      const scale = Math.min(bounds.width / canvas.width, bounds.height / canvas.height);
      const x = bounds.left - host.left + (bounds.width - canvas.width * scale) / 2 + 266 * scale;
      const y = bounds.top - host.top + (bounds.height - canvas.height * scale) / 2 + 111 * scale;
      button.style.left = Math.min(host.width - 39, x) + "px";
      const poster = room.querySelector("#games-poster");
      const posterBottom = poster && !poster.hidden ? poster.getBoundingClientRect().bottom - host.top : 0;
      const targetY = Math.max(y, posterBottom + 22);
      button.style.top = targetY + "px";
      button.style.setProperty("--plate-offset", y - targetY + "px");
    };
    const observer = new ResizeObserver(reposition);
    const poster = room.querySelector("#games-poster");
    if(poster) observer.observe(poster);
    observer.observe(room);
    observer.observe(canvas);
    new MutationObserver(reposition).observe(canvas, {attributes:true, attributeFilter:["width","height"]});
    reposition();
  }

  const start = async () => {
    addSwitch();
    if (lang !== "en") return;
    const urls = entry.dataset.catalogs.split(/\s+/).filter(Boolean);
    const catalogs = await Promise.all(urls.map(async file => {
      try {
        const res = await fetch(new URL("./locale/" + file, entry.src));
        if (!res.ok) throw new Error(String(res.status));
        return await res.json();
      } catch (error) {
        console.error("Could not load site language catalog", file, error);
        return {};
      }
    }));
    dictionary = Object.assign(Object.create(null), ...catalogs);
    localize(document.documentElement);
    new MutationObserver(records => {
      for (const change of records) {
        if (change.type === "characterData" || change.type === "attributes") localize(change.target);
        else for (const node of change.addedNodes) localize(node);
      }
    }).observe(document.documentElement, {
      subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:[...attrs,"content"]
    });
    document.dispatchEvent(new Event("portfolio:language-ready"));
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();