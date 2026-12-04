/* Fonctions utilitaires partagées. */
(function (App) {
  "use strict";
  var cfg = window.SITE_CONFIG;
  App.config = cfg;

  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  var utils = {
    /** Échappe une valeur avant insertion dans du HTML. */
    esc: function (value) {
      return String(value === null || value === undefined ? "" : value).replace(/[&<>"']/g, function (c) { return ESC[c]; });
    },

    price: function (amount) {
      return new Intl.NumberFormat(cfg.locale, { style: "currency", currency: cfg.currency }).format(Number(amount) || 0);
    },

    /** Formate une date ISO (AAAA-MM-JJ ou horodatage complet). */
    date: function (iso) {
      if (!iso) return "";
      var d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso + "T12:00:00" : iso);
      if (isNaN(d.getTime())) return "";
      return new Intl.DateTimeFormat(cfg.locale, { day: "numeric", month: "long", year: "numeric" }).format(d);
    },

    today: function () {
      var d = new Date();
      var pad = function (n) { return String(n).padStart(2, "0"); };
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    },

    slugify: function (text) {
      return String(text || "")
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    },

    /** Normalise un texte pour la recherche (minuscules, sans accents). */
    fold: function (text) {
      return String(text || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
    },

    uid: function (prefix) {
      return (prefix || "id") + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    },

    clamp: function (n, min, max) {
      n = Math.round(Number(n));
      if (isNaN(n)) n = min;
      return Math.max(min, Math.min(max, n));
    },

    debounce: function (fn, delay) {
      var timer;
      return function () {
        var args = arguments, self = this;
        clearTimeout(timer);
        timer = setTimeout(function () { fn.apply(self, args); }, delay);
      };
    },

    /** Lit la route courante : « #/catalogue?q=abc » → { path, query }. */
    /** Lit une adresse du site (#/chemin?param=valeur) ; sans argument, l'adresse courante. */
    parseHash: function (hash) {
      var h = hash === undefined ? location.hash : String(hash);
      var raw = h.indexOf("#/") === 0 ? h.slice(1) : "/";
      var parts = raw.split("?");
      var query = {};
      new URLSearchParams(parts[1] || "").forEach(function (value, key) { query[key] = value; });
      var path = parts[0].replace(/\/+$/, "") || "/";
      return { path: path, query: query };
    },

    buildHash: function (path, params) {
      var qs = new URLSearchParams();
      Object.keys(params || {}).forEach(function (key) {
        if (params[key] !== "" && params[key] !== null && params[key] !== undefined) qs.set(key, params[key]);
      });
      var s = qs.toString();
      return "#" + path + (s ? "?" + s : "");
    },

    /** Met à jour l'adresse sans recharger la page (ignoré si le navigateur le refuse). */
    setHash: function (path, params) {
      try { history.replaceState(null, "", utils.buildHash(path, params)); } catch (err) { /* sans conséquence */ }
    },

    /** N'autorise que les liens http(s) ou relatifs (pas de javascript:, data:, etc.). */
    safeUrl: function (url) {
      url = String(url || "").trim();
      if (!url) return null;
      if (/^https?:\/\//i.test(url)) return url;
      if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null;
      return url;
    },

    plural: function (n, singular, plural) {
      return n + " " + (n > 1 ? plural : singular);
    }
  };

  App.utils = utils;
})(window.App = window.App || {});
