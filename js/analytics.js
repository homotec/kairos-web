(() => {
  "use strict";

  const ENDPOINT = "/api/collect";
  const params = new URLSearchParams(window.location.search || "");

  function readUtm(key) {
    return (params.get(key) || "").trim().slice(0, 120);
  }

  function buildPayload(eventType, meta) {
    const extra = meta && typeof meta === "object" ? meta : {};
    const rawPath = extra.path || window.location.pathname || "/";
    const cleanPath = rawPath.replace(/\/index\.html$/, "/") || "/";
    return {
      event_type: eventType || "pageview",
      path: cleanPath,
      title: (extra.title || document.title || "").slice(0, 220),
      lang: (document.documentElement.lang || "es").toLowerCase().startsWith("en") ? "en" : "es",
      referrer: document.referrer || "",
      utm_source: readUtm("utm_source"),
      utm_medium: readUtm("utm_medium"),
      utm_campaign: readUtm("utm_campaign"),
      screen_w: window.innerWidth || 0
    };
  }

  function send(eventType, meta) {
    try {
      const body = JSON.stringify(buildPayload(eventType, meta));
      if (navigator.sendBeacon) {
        const blob = new Blob([body], { type: "application/json" });
        if (navigator.sendBeacon(ENDPOINT, blob)) return;
      }
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        keepalive: true
      }).catch(() => {});
    } catch {
      // Never impact UX if analytics fails
    }
  }

  window.kairosTrackEvent = send;

  document.addEventListener("click", (event) => {
    const el = event.target?.closest?.('a[href^="mailto:"], a[href^="tel:"], [data-track-cta], a.btn[href*="contacto.html"]');
    if (!el) return;
    const href = el.getAttribute("href") || "";
    let title = el.getAttribute("data-track-cta") || "";
    if (!title) {
      if (href.startsWith("mailto:")) title = "contact_email";
      else if (href.startsWith("tel:")) title = "contact_phone";
      else title = "cta_to_contact";
    }
    send("cta_click", { path: window.location.pathname || "/", title });
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => send("pageview"), { once: true });
  } else {
    send("pageview");
  }
})();
