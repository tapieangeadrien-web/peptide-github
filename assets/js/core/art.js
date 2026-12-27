/*
 * Illustrations moléculaires abstraites, générées en SVG.
 * Elles sont décoratives : elles ne représentent pas la structure réelle
 * d'un produit. Chaque référence obtient un motif stable dérivé de son SKU.
 */
(function (App) {
  "use strict";

  function hash(text) {
    var h = 2166136261;
    for (var i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function rng(seed) {
    var a = hash(String(seed)) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function f(n) { return Math.round(n * 10) / 10; }

  function line(a, b, cls) {
    return '<line class="' + (cls || "mol-bond") + '" x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '"/>';
  }

  function hexagon(cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 6; i++) {
      var angle = Math.PI / 3 * i + Math.PI / 6;
      pts.push(f(cx + r * Math.cos(angle)) + "," + f(cy + r * Math.sin(angle)));
    }
    return '<polygon class="mol-ring" points="' + pts.join(" ") + '"/>';
  }

  /** Dessine une chaîne en zigzag avec ramifications, dans un groupe SVG. */
  function chain(seed, w, h, opts) {
    opts = opts || {};
    var rnd = rng(seed);
    var n = opts.nodes || (6 + Math.floor(rnd() * 3));
    var padX = w * 0.14;
    var step = (w - 2 * padX) / (n - 1);
    var midY = h / 2;
    var amp = h * 0.085;
    var r = Math.max(3.5, h * 0.022);
    var pts = [], bonds = "", nodes = "", i;

    for (i = 0; i < n; i++) {
      pts.push([padX + i * step, midY + (i % 2 ? -amp : amp) + (rnd() - 0.5) * amp * 0.5]);
    }
    for (i = 0; i < n - 1; i++) {
      bonds += line(pts[i], pts[i + 1]);
      if (rnd() < 0.28) {
        bonds += line([pts[i][0], pts[i][1] + 5], [pts[i + 1][0], pts[i + 1][1] + 5], "mol-bond mol-bond--thin");
      }
    }
    pts.forEach(function (p, index) {
      if (rnd() < 0.64) {
        var dir = index % 2 ? -1 : 1;
        var len = h * (0.15 + rnd() * 0.1);
        var q = [p[0] + (rnd() - 0.5) * step * 0.45, p[1] + dir * len];
        bonds += line(p, q);
        if (rnd() < 0.42) {
          var rr = h * 0.075;
          nodes += hexagon(q[0], q[1] + dir * rr, rr);
        } else {
          nodes += '<circle class="mol-node mol-node--accent" cx="' + f(q[0]) + '" cy="' + f(q[1]) + '" r="' + f(r * 0.9) + '"/>';
        }
      }
      nodes += '<circle class="mol-node" cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + f(r) + '"/>';
    });
    return bonds + nodes;
  }

  var CAP_COLORS = ["#1466C2", "#8A3B12", "#3C4A5B", "#6B3FA0", "#B23A48", "#2E6FB7", "#B07A12", "#2F7D4F"];

  /** Coupe un nom en lignes courtes pour l'étiquette (3 lignes au plus). */
  function labelLines(name) {
    var words = String(name).split(/\s+/), lines = [], cur = "";
    words.forEach(function (w) {
      if (cur && (cur + " " + w).length > 10) { lines.push(cur); cur = w; }
      else cur = cur ? cur + " " + w : w;
    });
    if (cur) lines.push(cur);
    if (lines.length > 3) lines = lines.slice(0, 2).concat([lines.slice(2).join(" ")]);
    return lines;
  }

  function txt(x, y, size, weight, fill, content, extra) {
    return '<text x="' + f(x) + '" y="' + f(y) + '" font-size="' + f(size) + '" font-weight="' + weight + '" fill="' + fill +
      '" text-anchor="middle"' + (extra || "") + ">" + App.utils.esc(content) + "</text>";
  }

  /* Logo de la marque sur l'étiquette : la molécule du logo (sans dégradé, pour
     éviter les identifiants SVG en double), et le nom en deux couleurs. */
  var markInner = null;
  function brandMark(x0, y0, w, h) {
    if (markInner === null) {
      var src = (App.ui && App.ui.LOGO_MARK_DARK) || "";
      markInner = src.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<defs>.*?<\/defs>/, "")
        .replace(/stroke="url\(#[^)]*\)"/g, 'stroke="#6F93B8"');
    }
    if (!markInner) return "";
    return '<svg x="' + f(x0) + '" y="' + f(y0) + '" width="' + f(w) + '" height="' + f(h) + '" viewBox="0 0 44 32">' + markInner + "</svg>";
  }
  function brandStart() {
    var l = (window.SITE_CONFIG && SITE_CONFIG.brand && SITE_CONFIG.brand.logo) || null;
    return App.utils.esc(l ? l.start : (SITE_CONFIG.brand.name || ""));
  }
  function brandEnd() {
    var l = (window.SITE_CONFIG && SITE_CONFIG.brand && SITE_CONFIG.brand.logo) || null;
    return App.utils.esc(l ? l.end : "");
  }

  /* Couleurs : éclaircir (amt > 0) ou assombrir (amt < 0) une couleur hexadécimale. */
  function shade(hex, amt) {
    var n = parseInt(String(hex).replace("#", ""), 16);
    var r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var t = amt < 0 ? 0 : 255, k = Math.abs(amt);
    function m(c) { return Math.round(c + (t - c) * k); }
    return "#" + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1);
  }
  var uid = 0;

  /** Flacon réaliste (verre, capsule métal, bouchon, étiquette Peptigen). */
  function vialShape(product, cx, top, scale) {
    var cap = CAP_COLORS[hash(product.sku || product.name) % CAP_COLORS.length];
    var formats = (product.variants || []).map(function (v) { return v.format; });
    var fmt = formats.length > 2 ? formats[0] + " …" : formats.join(" / ");
    var s = scale, x = function (v) { return f(cx + v * s); }, y = function (v) { return f(top + v * s); };
    var bw = 84, bx = -bw / 2;
    var lines = labelLines(product.name);
    var longest = lines.reduce(function (m, l) { return Math.max(m, l.length); }, 1);
    var fs = Math.min(13, 70 / (longest * 0.7));
    var fsF = Math.min(9, 66 / (Math.max(fmt.length, 1) * 0.6));
    var id = "vl" + (++uid);
    var liquid = /liquide/i.test((product.specs && product.specs.forme) || "");

    var defs = "<defs>" +
      // verre : bords plus denses, centre transparent
      '<linearGradient id="' + id + 'g" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="#9DB0BA" stop-opacity=".75"/><stop offset=".08" stop-color="#DCE6EB" stop-opacity=".55"/>' +
        '<stop offset=".25" stop-color="#FFFFFF" stop-opacity=".25"/><stop offset=".7" stop-color="#F4F8FA" stop-opacity=".2"/>' +
        '<stop offset=".92" stop-color="#C9D6DD" stop-opacity=".55"/><stop offset="1" stop-color="#8FA3AE" stop-opacity=".8"/></linearGradient>' +
      // métal de la capsule
      '<linearGradient id="' + id + 'm" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="#7E8990"/><stop offset=".18" stop-color="#C9D0D4"/><stop offset=".32" stop-color="#F7F9FA"/>' +
        '<stop offset=".5" stop-color="#AEB7BD"/><stop offset=".72" stop-color="#E6EAEC"/><stop offset="1" stop-color="#6F7A81"/></linearGradient>' +
      // plastique du bouchon
      '<linearGradient id="' + id + 'c" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="' + shade(cap, -0.45) + '"/><stop offset=".22" stop-color="' + shade(cap, 0.18) + '"/>' +
        '<stop offset=".38" stop-color="' + shade(cap, 0.32) + '"/><stop offset=".6" stop-color="' + cap + '"/>' +
        '<stop offset="1" stop-color="' + shade(cap, -0.5) + '"/></linearGradient>' +
      // ombre de l’étiquette sur le cylindre
      '<linearGradient id="' + id + 'l" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="#0F1E2E" stop-opacity=".30"/><stop offset=".12" stop-color="#0F1E2E" stop-opacity=".06"/>' +
        '<stop offset=".26" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset=".42" stop-color="#FFFFFF" stop-opacity="0"/>' +
        '<stop offset=".8" stop-color="#0F1E2E" stop-opacity=".05"/><stop offset="1" stop-color="#0F1E2E" stop-opacity=".34"/></linearGradient>' +
      // contenu (poudre ou liquide)
      '<linearGradient id="' + id + 'p" x1="0" x2="1" y1="0" y2="0">' +
        (liquid
          ? '<stop offset="0" stop-color="#BFD3DD" stop-opacity=".7"/><stop offset=".35" stop-color="#EEF5F8" stop-opacity=".45"/><stop offset="1" stop-color="#AFC4CF" stop-opacity=".75"/>'
          : '<stop offset="0" stop-color="#D9DEE1"/><stop offset=".3" stop-color="#FFFFFF"/><stop offset=".75" stop-color="#F3F5F6"/><stop offset="1" stop-color="#C9D0D4"/>') +
      "</linearGradient>" +
      '<radialGradient id="' + id + 's" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0F1E2E" stop-opacity=".32"/><stop offset="1" stop-color="#0F1E2E" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="' + id + 'k"><path d="' + bodyPath() + '"/></clipPath>' +
      "</defs>";

    function bodyPath() {
      return "M" + x(-22) + " " + y(52) + " L" + x(-22) + " " + y(62) + " Q" + x(-22) + " " + y(70) + " " + x(bx) + " " + y(77) +
        " L" + x(bx) + " " + y(199) + " Q" + x(bx) + " " + y(208) + " " + x(bx + 9) + " " + y(208) +
        " L" + x(-bx - 9) + " " + y(208) + " Q" + x(-bx) + " " + y(208) + " " + x(-bx) + " " + y(199) +
        " L" + x(-bx) + " " + y(77) + " Q" + x(22) + " " + y(70) + " " + x(22) + " " + y(62) + " L" + x(22) + " " + y(52) + " Z";
    }

    var g = defs;
    // ombre portée douce
    g += '<ellipse cx="' + x(0) + '" cy="' + y(209) + '" rx="' + f(60 * s) + '" ry="' + f(7.5 * s) + '" fill="url(#' + id + 's)"/>';
    // contenu au fond du flacon
    g += '<g clip-path="url(#' + id + 'k)">' +
      (liquid
        ? '<rect x="' + x(bx) + '" y="' + y(120) + '" width="' + f(bw * s) + '" height="' + f(90 * s) + '" fill="url(#' + id + 'p)"/>'
        : '<rect x="' + x(bx) + '" y="' + y(184) + '" width="' + f(bw * s) + '" height="' + f(26 * s) + '" fill="url(#' + id + 'p)"/>' +
          '<ellipse cx="' + x(0) + '" cy="' + y(184) + '" rx="' + f(42 * s) + '" ry="' + f(3.2 * s) + '" fill="#FFFFFF"/>') +
      // fond épais du verre
      '<ellipse cx="' + x(0) + '" cy="' + y(205) + '" rx="' + f(40 * s) + '" ry="' + f(4 * s) + '" fill="#B7C6CE" opacity=".55"/>' +
      "</g>";
    // verre
    g += '<path d="' + bodyPath() + '" fill="url(#' + id + 'g)" stroke="#8EA2AD" stroke-opacity=".7" stroke-width="' + f(1.1 * s) + '"/>';

    // étiquette
    var LT = 90, LH = 88;
    g += '<rect x="' + x(bx) + '" y="' + y(LT) + '" width="' + f(bw * s) + '" height="' + f(LH * s) + '" fill="#FFFFFF"/>';
    g += '<rect x="' + x(bx) + '" y="' + y(LT) + '" width="' + f(bw * s) + '" height="' + f(19 * s) + '" fill="#0F1E2E"/>';
    g += '<rect x="' + x(bx) + '" y="' + y(LT + 19) + '" width="' + f(bw * s) + '" height="' + f(1.6 * s) + '" fill="' + cap + '"/>';
    g += brandMark(cx + (-37) * s, top + 92.5 * s, 19 * s, 14 * s);
    g += '<text x="' + x(-16) + '" y="' + y(103.2) + '" font-size="' + f(8.4 * s) + '" font-weight="800" letter-spacing="' + f(0.55 * s) + '"' +
      ' font-family="Avenir Next, Futura, Century Gothic, Segoe UI, system-ui, sans-serif">' +
      '<tspan fill="#FFFFFF">' + brandStart() + '</tspan><tspan fill="#3AA3FF">' + brandEnd() + "</tspan></text>";
    var nameBlock = lines.length * fs * 1.08;
    var nameY = 112 + (37 - nameBlock) / 2 + fs * 0.86;
    lines.forEach(function (l, i) { g += txt(cx, top + (nameY + i * fs * 1.08) * s, fs * s, 800, "#0F1E2E", l); });
    g += txt(cx, top + 157 * s, fsF * s, 700, shade(cap, -0.15), fmt);
    g += '<line x1="' + x(bx + 10) + '" y1="' + y(161) + '" x2="' + x(-bx - 10) + '" y2="' + y(161) + '" stroke="#DCE3E6" stroke-width="' + f(0.8 * s) + '"/>';
    g += txt(cx, top + 167.6 * s, 4.7 * s, 700, "#8A3B12", "RECHERCHE UNIQUEMENT", ' letter-spacing="' + f(0.3 * s) + '"');
    g += txt(cx, top + 175 * s, 6 * s, 400, "#66727F", product.sku || "", ' font-family="ui-monospace, Menlo, monospace"');
    // volume de l’étiquette (cylindre)
    g += '<rect x="' + x(bx) + '" y="' + y(LT) + '" width="' + f(bw * s) + '" height="' + f(LH * s) + '" fill="url(#' + id + 'l)"/>';

    // reflets du verre
    g += '<rect x="' + x(bx + 6) + '" y="' + y(80) + '" width="' + f(4.5 * s) + '" height="' + f(120 * s) + '" rx="' + f(2.2 * s) + '" fill="#FFFFFF" opacity=".55"/>';
    g += '<rect x="' + x(bx + 13) + '" y="' + y(84) + '" width="' + f(1.6 * s) + '" height="' + f(110 * s) + '" rx="' + f(.8 * s) + '" fill="#FFFFFF" opacity=".35"/>';
    g += '<rect x="' + x(-bx - 9) + '" y="' + y(84) + '" width="' + f(2.4 * s) + '" height="' + f(112 * s) + '" rx="' + f(1.2 * s) + '" fill="#FFFFFF" opacity=".3"/>';
    g += '<path d="M' + x(-30) + " " + y(74) + " Q" + x(-20) + " " + y(68) + " " + x(-18) + " " + y(60) + '" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="' + f(2 * s) + '" stroke-linecap="round"/>';

    // capsule aluminium serti
    g += '<rect x="' + x(-27) + '" y="' + y(37) + '" width="' + f(54 * s) + '" height="' + f(18 * s) + '" rx="' + f(2 * s) + '" fill="url(#' + id + 'm)"/>';
    g += '<rect x="' + x(-27) + '" y="' + y(51.5) + '" width="' + f(54 * s) + '" height="' + f(3.5 * s) + '" rx="' + f(1.5 * s) + '" fill="#5F6A71" opacity=".35"/>';
    g += '<rect x="' + x(-27) + '" y="' + y(37) + '" width="' + f(54 * s) + '" height="' + f(1.4 * s) + '" fill="#FFFFFF" opacity=".5"/>';
    // bouchon plastique « flip-off »
    g += '<rect x="' + x(-31) + '" y="' + y(13) + '" width="' + f(62 * s) + '" height="' + f(26 * s) + '" rx="' + f(4 * s) + '" fill="url(#' + id + 'c)"/>';
    g += '<ellipse cx="' + x(0) + '" cy="' + y(14.5) + '" rx="' + f(29 * s) + '" ry="' + f(2.6 * s) + '" fill="' + shade(cap, 0.35) + '" opacity=".75"/>';
    g += '<rect x="' + x(-31) + '" y="' + y(35) + '" width="' + f(62 * s) + '" height="' + f(4 * s) + '" rx="' + f(1.5 * s) + '" fill="' + shade(cap, -0.35) + '" opacity=".6"/>';
    g += '<rect x="' + x(-22) + '" y="' + y(17) + '" width="' + f(6 * s) + '" height="' + f(16 * s) + '" rx="' + f(3 * s) + '" fill="#FFFFFF" opacity=".28"/>';
    return g;
  }

  /* Visuels des produits : une image par format (assets/img/visuels/, liste dans liste.js),
     sinon la photo unique du produit (assets/img/produits/, liste dans photos.js). */
  function defaultVariant(product) {
    var list = product.variants || [];
    return list.filter(function (v) { return App.store.variantStock(v.sku).quantity > 0; })[0] || list[0];
  }
  function sceneOf(product, variant) {
    var formats = product && (window.VISUELS_PRODUITS || {})[product.slug];
    variant = variant || (formats && defaultVariant(product));
    var key = formats && variant ? App.utils.slugify(variant.format) : "";
    return key && formats.indexOf(key) >= 0 ? "assets/img/visuels/" + product.slug + "-" + key + ".webp" : null;
  }
  function photoOf(product, variant) {
    var list = window.PHOTOS_PRODUITS || [];
    return sceneOf(product, variant) ||
      (product && list.indexOf(product.slug) >= 0 ? "assets/img/produits/" + product.slug + ".jpg" : null);
  }
  function photoTag(src, label) {
    return '<img class="vial-photo' + (src.indexOf("/visuels/") > 0 ? " vial-photo--scene" : "") + '" src="' + src + '" loading="lazy" decoding="async" ' +
      (label ? 'alt="' + App.utils.esc(label) + '"' : 'alt="" aria-hidden="true"') + ">";
  }

  var art = {
    photoOf: photoOf,
    sceneOf: sceneOf,
    /** Flacon d'un produit : son visuel (au format opts.variant), sinon le flacon dessiné. */
    vial: function (product, opts) {
      opts = opts || {};
      var photo = photoOf(product, opts.variant);
      if (photo) return photoTag(photo, opts.label);
      var w = opts.w || 320, h = opts.h || 220;
      var a11y = opts.label
        ? 'role="img" aria-label="' + App.utils.esc(opts.label) + '"'
        : 'aria-hidden="true" focusable="false"';
      var scale = (h * 0.94) / 218;
      return '<svg class="mol vial" viewBox="0 0 ' + w + " " + h + '" ' + a11y + ' font-family="inherit">' +
        // fond « studio photo », étendu au-delà du cadre pour remplir toute la vignette
        '<defs><radialGradient id="st' + (++uid) + '" gradientUnits="userSpaceOnUse" cx="' + f(w / 2) + '" cy="' + f(h * .42) + '" r="' + f(Math.max(w, h) * .8) + '">' +
          '<stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F0F3F5"/><stop offset="1" stop-color="#D9E0E5"/></radialGradient></defs>' +
        '<rect x="' + (-w) + '" y="' + (-h) + '" width="' + (3 * w) + '" height="' + (3 * h) + '" fill="url(#st' + uid + ')"/>' +
        vialShape(product, w / 2, h * 0.02, scale) + "</svg>";
    },

    /** Trois flacons côte à côte (le central plus grand), pour la bannière d'accueil. */
    vialGroup: function (products, opts) {
      opts = opts || {};
      var w = opts.w || 520, h = opts.h || 380;
      var list = (products || []).slice(0, 3);
      // Les trois produits ont une photo : on affiche les photos côte à côte.
      if (list.length && list.every(function (p) { return photoOf(p); })) {
        var ord = list.length === 3 ? [list[1], list[0], list[2]] : list;
        return '<div class="vial-photos">' + ord.map(function (p, i) {
          return '<img class="vial-photos__img' + (list.length === 3 && i === 1 ? " is-main" : "") + '" src="' + photoOf(p) + '" alt="" aria-hidden="true">';
        }).join("") + "</div>";
      }
      var slots = list.length === 1 ? [{ x: .5, k: .86 }]
        : list.length === 2 ? [{ x: .32, k: .74 }, { x: .68, k: .74 }]
        : [{ x: .22, k: .62 }, { x: .78, k: .62 }, { x: .5, k: .86 }];
      // ordre de dessin : les côtés d'abord, le flacon central par-dessus
      var order = list.length === 3 ? [list[1], list[2], list[0]] : list;
      var g = '<circle cx="' + f(w / 2) + '" cy="' + f(h * .52) + '" r="' + f(h * .42) + '" fill="rgba(42,155,255,.16)"/>';
      order.forEach(function (p, i) {
        var sl = slots[i], scale = (h * sl.k) / 218;
        g += vialShape(p, w * sl.x, h * .96 - 214 * scale, scale);
      });
      return '<svg class="mol vial-group" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true" focusable="false" font-family="inherit">' + g + "</svg>";
    },

    /** Illustration d'une référence. `label` rend l'image accessible ; sinon elle est décorative. */
    molecule: function (seed, opts) {
      opts = opts || {};
      var w = opts.w || 320, h = opts.h || 220;
      var a11y = opts.label
        ? 'role="img" aria-label="' + App.utils.esc(opts.label) + '"'
        : 'aria-hidden="true" focusable="false"';
      return '<svg class="mol" viewBox="0 0 ' + w + " " + h + '" ' + a11y + ">" + chain(seed, w, h, opts) + "</svg>";
    },

    /** Composition plus large pour l'accueil : trois chaînes superposées. */
    hero: function () {
      var w = 560, h = 440;
      return '<svg class="mol mol--hero" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true" focusable="false">' +
        '<g class="mol-layer mol-layer--back" transform="translate(-30 -120) rotate(-8 280 220)">' + chain("hero-back", w, h, { nodes: 9 }) + "</g>" +
        '<g class="mol-layer mol-layer--mid" transform="translate(20 120) rotate(6 280 220)">' + chain("hero-mid", w, h, { nodes: 8 }) + "</g>" +
        '<g class="mol-layer mol-layer--front">' + chain("hero-front-2", w, h, { nodes: 7 }) + "</g>" +
        "</svg>";
    }
  };

  App.art = art;
})(window.App);
