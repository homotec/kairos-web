(function () {
  "use strict";

  var DISMISS_KEY = "kairos-holiday-dismissed";
  var root = document.documentElement;

  var expiresAt = root.getAttribute("data-holiday-expires");
  if (expiresAt) {
    var expiryMs = Date.parse(expiresAt);
    if (!Number.isNaN(expiryMs) && Date.now() >= expiryMs) {
      root.classList.add("holiday-expired");
      return;
    }
  }

  try {
    if (window.sessionStorage && window.sessionStorage.getItem(DISMISS_KEY) === "1") {
      root.classList.add("holiday-banner-dismissed");
    }
  } catch (err) {
    // Ignore storage access errors in restricted contexts.
  }

  document.addEventListener("click", function (event) {
    var btn = event.target && event.target.closest ? event.target.closest("[data-holiday-dismiss]") : null;
    if (!btn) return;

    root.classList.add("holiday-banner-dismissed");
    try {
      if (window.sessionStorage) {
        window.sessionStorage.setItem(DISMISS_KEY, "1");
      }
    } catch (err) {
      // Ignore storage access errors in restricted contexts.
    }
  });

  function initSantaFlight() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    var santa = document.querySelector("[data-holiday-santa]");
    if (!santa) return;

    var flightTimer = null;
    var cleanupTimer = null;
    var isFlying = false;

    function scheduleNextFlight(delayMs) {
      window.clearTimeout(flightTimer);
      flightTimer = window.setTimeout(runFlight, delayMs);
    }

    function finishFlight() {
      if (!isFlying) return;
      isFlying = false;
      window.clearTimeout(cleanupTimer);
      santa.classList.remove("is-flying");
      var nextDelay = 28000 + Math.floor(Math.random() * 14000);
      scheduleNextFlight(nextDelay);
    }

    function runFlight() {
      if (document.hidden) {
        scheduleNextFlight(8000);
        return;
      }

      isFlying = true;
      var topVh = 16 + Math.floor(Math.random() * 11);
      santa.style.setProperty("--santa-top", topVh + "vh");
      santa.classList.remove("is-flying");
      void santa.offsetWidth;
      santa.classList.add("is-flying");

      window.clearTimeout(cleanupTimer);
      cleanupTimer = window.setTimeout(finishFlight, 10500);
    }

    santa.addEventListener("animationend", finishFlight);
    scheduleNextFlight(4000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSantaFlight);
  } else {
    initSantaFlight();
  }
})();
