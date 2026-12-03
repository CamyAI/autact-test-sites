/* AUTACT test app, GitHub Pages build: record() is a no-op on this host.
   The per-site submit endpoint (camy.sh) only accepts the site's own camy.sh origin, so nothing is posted from here.
   Measurement on this host is from Camy's run trace only; the pages record nothing themselves.
   The API is kept so every page that calls record() keeps working: window.record and window.AutactRecord. */
(function () {
  "use strict";
  function record() { /* no-op on this host */ }
  window.record = record;
  window.AutactRecord = { record: record, live: function () { return false; } };
})();
