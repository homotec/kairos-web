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
})();
