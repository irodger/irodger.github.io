(() => {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
  const script = document.currentScript;
  const menu = document.querySelector(".title-menu");
  if (!script?.src || !menu) return;
  const installButton = document.getElementById("install-game");
  const offlineReady = document.getElementById("offline-ready");
  if (!installButton || !offlineReady) return;
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });
  installButton.addEventListener("click", async () => {
    const prompt = installPrompt;
    if (!prompt) return;
    installPrompt = null;
    installButton.hidden = true;
    try {
      await prompt.prompt();
    } catch (error) {
      console.warn("Game installation prompt unavailable:", error);
    }
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    installButton.hidden = true;
  });
  let registration;
  let target = null;
  let timer;
  let port = null;
  let message = "";
  const changed = () => window.dispatchEvent(new Event("game-update-change"));
  function finish(error) {
    if (timer !== void 0) clearTimeout(timer);
    port?.close();
    target = null;
    message = error;
    changed();
  }
  window.gameUpdate = {
    get waiting() {
      return Boolean(registration?.waiting && navigator.serviceWorker.controller);
    },
    get applying() {
      return Boolean(target);
    },
    get message() {
      return message;
    },
    apply(prepare, beforeReload) {
      if (!this.waiting || target) return;
      const waitingWorker = registration?.waiting;
      if (!waitingWorker) return;
      target = waitingWorker;
      const channel = new MessageChannel();
      port = channel.port1;
      try {
        prepare();
      } catch {
        finish("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441. \u041E\u0441\u0432\u043E\u0431\u043E\u0434\u0438\u0442\u0435 \u043C\u0435\u0441\u0442\u043E \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435.");
        return;
      }
      message = "\u0423\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u0435\u043C \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435\u2026";
      changed();
      const onController = () => {
        if (navigator.serviceWorker.controller !== target) return;
        clearTimeout(timer);
        beforeReload();
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener("controllerchange", onController);
      const retry = (reason) => {
        navigator.serviceWorker.removeEventListener("controllerchange", onController);
        finish(reason);
      };
      timer = setTimeout(() => retry("\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u043D\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u043E. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443."), 15e3);
      port.onmessage = ({ data }) => {
        if (!data?.accepted) retry("\u0417\u0430\u043A\u0440\u043E\u0439\u0442\u0435 \u0434\u0440\u0443\u0433\u0438\u0435 \u0432\u043A\u043B\u0430\u0434\u043A\u0438 \u0438\u0433\u0440\u044B \u0438 \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435.");
      };
      try {
        waitingWorker.postMessage({ type: "apply-game-update" }, [channel.port2]);
      } catch {
        retry("\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443.");
      }
    }
  };
  navigator.serviceWorker.register(new URL("./service-worker.js", script.src), {
    updateViaCache: "none"
  }).then((result) => {
    registration = result;
    const activeRegistration = result;
    navigator.serviceWorker.ready.then(() => {
      offlineReady.hidden = false;
    });
    changed();
    const trackInstall = () => {
      activeRegistration.installing?.addEventListener("statechange", changed);
    };
    trackInstall();
    activeRegistration.addEventListener("updatefound", trackInstall);
    const check = () => {
      if (document.visibilityState === "visible") activeRegistration.update().catch(() => {
      });
    };
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    window.setInterval(check, 6e4);
    check();
  }).catch((error) => console.warn("Offline game cache unavailable:", error));
})();
