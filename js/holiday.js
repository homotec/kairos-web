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

    var giftCounter = 0;
    var GIFT_PALETTES = [
      { box: "#dc2626", lid: "#b91c1c", ribbon: "#f5d08a" },
      { box: "#0ea5e9", lid: "#0284c7", ribbon: "#f5d08a" },
      { box: "#1e293b", lid: "#0f172a", ribbon: "#65d3d6" }
    ];

    function buildGiftSvg(palette) {
      return (
        '<svg viewBox="0 0 34 48" fill="none" aria-hidden="true">' +
        '<path d="M4 15C4 7 10 2 17 2C24 2 30 7 30 15Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="1.2"/>' +
        '<path d="M10 14.5C11.5 8 14 3.5 17 2.2C20 3.5 22.5 8 24 14.5" stroke="#bae6fd" stroke-width="1.1"/>' +
        '<path d="M5 15L12 27M17 15V27M29 15L22 27" stroke="#94a3b8" stroke-width="1" stroke-linecap="round"/>' +
        '<rect x="7" y="29" width="20" height="16" rx="2.5" fill="' + palette.box + '"/>' +
        '<rect x="5.5" y="26.5" width="23" height="4.5" rx="1.5" fill="' + palette.lid + '"/>' +
        '<rect x="15.2" y="26.5" width="3.6" height="18.5" fill="' + palette.ribbon + '"/>' +
        '<rect x="7" y="36" width="20" height="3" fill="' + palette.ribbon + '"/>' +
        '<path d="M17 26.5C14.5 23 11 23.5 12 26C12.8 27 15.2 26.8 17 26.5ZM17 26.5C19.5 23 23 23.5 22 26C21.2 27 18.8 26.8 17 26.5Z" fill="' + palette.ribbon + '"/>' +
        "</svg>"
      );
    }

    function spawnSparkBurst(x, y) {
      var burst = document.createElement("div");
      burst.className = "holiday-gift-burst";
      burst.style.left = x + "px";
      burst.style.top = y + "px";
      var colors = ["#f5d08a", "#38bdf8", "#dc2626", "#65d3d6", "#f5d08a", "#38bdf8"];
      var vectors = [
        [-26, -18],
        [24, -20],
        [-30, 8],
        [30, 6],
        [-14, -30],
        [14, -28]
      ];
      for (var i = 0; i < vectors.length; i++) {
        var spark = document.createElement("span");
        spark.className = "holiday-gift-spark";
        spark.style.background = colors[i];
        spark.style.setProperty("--bx", vectors[i][0] + "px");
        spark.style.setProperty("--by", vectors[i][1] + "px");
        burst.appendChild(spark);
      }
      document.body.appendChild(burst);
      window.setTimeout(function () {
        if (burst.parentNode) burst.parentNode.removeChild(burst);
      }, 700);
    }

    function dropGift(event) {
      if (!santa.classList.contains("is-flying")) return;
      if (document.querySelectorAll(".holiday-gift").length >= 6) return;

      event.preventDefault();
      event.stopPropagation();

      santa.classList.remove("is-dropping");
      void santa.offsetWidth;
      santa.classList.add("is-dropping");
      window.setTimeout(function () {
        santa.classList.remove("is-dropping");
      }, 260);

      var rect = santa.getBoundingClientRect();
      var startX = Math.round(rect.left + rect.width * 0.28);
      var startY = Math.round(rect.top + rect.height * 0.58);
      var driftX = Math.round((Math.random() - 0.5) * 56);
      var dropY = Math.max(180, window.innerHeight - startY - 72);

      var toast = document.createElement("div");
      toast.className = "holiday-hohoho";
      toast.textContent = root.lang === "en" ? "Ho, ho, ho!" : "¡Ho, ho, ho!";
      toast.style.left = Math.max(12, Math.min(window.innerWidth - 110, startX - 10)) + "px";
      toast.style.top = Math.max(80, startY - 26) + "px";
      document.body.appendChild(toast);
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 1400);

      var palette = GIFT_PALETTES[giftCounter % GIFT_PALETTES.length];
      giftCounter += 1;

      var gift = document.createElement("div");
      gift.className = "holiday-gift";
      gift.innerHTML = buildGiftSvg(palette);
      gift.style.setProperty("--gift-x", startX + "px");
      gift.style.setProperty("--gift-y", startY + "px");
      gift.style.setProperty("--gift-drift-x", driftX + "px");
      gift.style.setProperty("--gift-drop-y", dropY + "px");
      document.body.appendChild(gift);

      window.setTimeout(function () {
        spawnSparkBurst(startX + driftX + 17, startY + dropY + 34);
      }, 2150);

      window.setTimeout(function () {
        if (gift.parentNode) gift.parentNode.removeChild(gift);
      }, 2450);
    }

    santa.addEventListener("click", dropGift);
    santa.addEventListener("animationend", finishFlight);
    scheduleNextFlight(4000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSantaFlight);
  } else {
    initSantaFlight();
  }
})();
