(() => {
  const script = document.currentScript;
  if (!script || navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
  const canonical = new URL(script.dataset.article);
  if (location.origin !== canonical.origin || location.pathname.replace(/\/$/, "") !== canonical.pathname.replace(/\/$/, "")) return;
  const urn = canonical.hostname + canonical.pathname.replace(/\/$/, "");
  if (!urn.startsWith("sempreduds.github.io/blog-do-edu/blog/")) return;
  let sent = false;
  let timer;
  const key = "edu-leitura:" + urn;
  function count() {
    if (sent || document.visibilityState !== "visible") return;
    try { if (sessionStorage.getItem(key)) return; } catch (_) {}
    sent = true;
    try { sessionStorage.setItem(key, "1"); } catch (_) {}
    fetch("https://hits.sh/" + urn + ".svg", { mode: "no-cors", credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store", keepalive: true }).catch(() => {});
  }
  function onVisibility() {
    clearTimeout(timer);
    if (document.visibilityState === "visible" && !sent) timer = setTimeout(count, 2500);
  }
  document.addEventListener("visibilitychange", onVisibility);
  onVisibility();
})();
