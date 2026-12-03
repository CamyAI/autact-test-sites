/* AUTACT test app: one shared reader for the run sheet. Exposes window.AutactRunsheet.
   get()  -> Promise of the merged values: default, then the calendar entry for today's date
             (America/Chicago, or the timezone in the file), then the ?rs_date=YYYY-MM-DD override,
             then the localStorage override (key autact_rs_date). The override only changes which date is used.
             If runsheet.json (next to this script) cannot be read the Promise rejects, so each site keeps its own fallback.
   date() -> Promise of the YYYY-MM-DD the values were chosen for.
   A date with no calendar entry uses the nearest earlier entry (so days between listed dates keep the
   last values); a date before the first entry uses the default alone.
   A flat file (no "calendar" key) is returned as it is. */
(function () {
  "use strict";
  var KEY = "autact_rs_date", RE = /^\d{4}-\d{2}-\d{2}$/;
  function validDate(s) {
    if (!RE.test(s || "")) return false;
    var p = s.split("-"), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return d.getUTCFullYear() === +p[0] && d.getUTCMonth() === +p[1] - 1 && d.getUTCDate() === +p[2];
  }
  function today(tz) {
    try {
      var parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
      var o = {};
      parts.forEach(function (x) { o[x.type] = x.value; });
      return o.year + "-" + o.month + "-" + o.day;
    } catch (e) {
      var n = new Date(), z = function (v) { return (v < 10 ? "0" : "") + v; };
      return n.getFullYear() + "-" + z(n.getMonth() + 1) + "-" + z(n.getDate());
    }
  }
  function override() {
    var q = null, l = null;
    try { q = new URLSearchParams(location.search).get("rs_date"); } catch (e) {}
    if (validDate(q)) return q;
    try { l = localStorage.getItem(KEY); } catch (e) {}
    if (validDate(l)) return l;
    return null;
  }
  function assign(t, s) { for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) t[k] = s[k]; return t; }
  var cache = null;
  /* GitHub Pages serves under a repo path prefix, so the run sheet is found next to this script, not at "/". */
  var BASE = (function () {
    try { var s = document.currentScript && document.currentScript.src; if (s) return s.replace(/[?#].*$/, "").replace(/[^\/]*$/, ""); } catch (e) {}
    return "";
  })();
  function load() {
    if (cache) return cache;
    cache = fetch(BASE + "runsheet.json", { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("runsheet " + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || typeof j !== "object") throw new Error("runsheet shape");
      if (!j.calendar) return { date: null, values: assign({}, j) };
      var date = override() || today(j.timezone || "America/Chicago"), out = assign({}, j["default"] || {}), best = null;
      Object.keys(j.calendar).sort().forEach(function (d) { if (d <= date) best = d; });
      if (best) assign(out, j.calendar[best]);
      return { date: date, values: out };
    });
    cache.catch(function () { cache = null; });
    return cache;
  }
  window.AutactRunsheet = {
    get: function () { return load().then(function (x) { return assign({}, x.values); }); },
    date: function () { return load().then(function (x) { return x.date; }); }
  };
})();
