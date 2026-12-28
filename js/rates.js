/* MSM Design Studio — rate chart tabs (vanilla JS)
   Used on pricing.html. */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {

    /* ---------- tabs (pricing.html) ---------- */
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.rate-tab'));
    function show(key, focus) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById('panel-' + t.getAttribute('data-tab'));
        if (p) p.hidden = !on;
        if (on && focus) t.focus();
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        show(t.getAttribute('data-tab'));
        history.replaceState(null, '', '#' + t.getAttribute('data-tab'));
      });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); show(tabs[n].getAttribute('data-tab'), true); }
      });
    });
    function fromHash() {
      var m = /^#(?:rates-)?(construction|interior|design|labour)$/.exec(location.hash);
      if (m && tabs.length) show(m[1]);
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);
  });
})();
