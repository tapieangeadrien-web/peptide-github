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

  /** Flacon dessiné, avec le nom, le format et la référence sur l'étiquette. */
  function vialShape(product, cx, top, scale) {
    var cap = CAP_COLORS[hash(product.sku || product.name) % CAP_COLORS.length];
    var formats = (product.variants || []).map(function (v) { return v.format; });
    var fmt = formats.length > 2 ? formats[0] + " …" : formats.join(" / ");
    var s = scale, x = function (v) { return f(cx + v * s); }, y = function (v) { return f(top + v * s); };
    var bw = 84, bx = -bw / 2;                          // corps du flacon
    var lines = labelLines(product.name);
    var longest = lines.reduce(function (m, l) { return Math.max(m, l.length); }, 1);
    var fs = Math.min(13, 70 / (longest * 0.7));       // taille du nom selon sa longueur
    var fsF = Math.min(9, 66 / (Math.max(fmt.length, 1) * 0.6));
    var g = "";
    // ombre
    g += '<ellipse cx="' + x(0) + '" cy="' + y(212) + '" rx="' + f(52 * s) + '" ry="' + f(6 * s) + '" fill="rgba(15,30,46,.14)"/>';
    // verre : col + épaule + corps
    g += '<path d="M' + x(-22) + " " + y(52) + " L" + x(-22) + " " + y(62) + " Q" + x(-22) + " " + y(70) + " " + x(bx) + " " + y(76) +
      " L" + x(bx) + " " + y(200) + " Q" + x(bx) + " " + y(208) + " " + x(bx + 8) + " " + y(208) +
      " L" + x(-bx - 8) + " " + y(208) + " Q" + x(-bx) + " " + y(208) + " " + x(-bx) + " " + y(200) +
      " L" + x(-bx) + " " + y(76) + " Q" + x(22) + " " + y(70) + " " + x(22) + " " + y(62) + " L" + x(22) + " " + y(52) + ' Z"' +
      ' fill="rgba(235,244,246,.9)" stroke="#9FB3BC" stroke-width="' + f(1.4 * s) + '"/>';
    // poudre lyophilisée
    g += '<rect x="' + x(bx + 5) + '" y="' + y(182) + '" width="' + f((bw - 10) * s) + '" height="' + f(21 * s) + '" rx="' + f(4 * s) + '" fill="#FFFFFF" stroke="#E2E8EA" stroke-width="' + f(s) + '"/>';
    // étiquette Peptigen : bandeau bleu nuit avec le logo, puis nom, format, mention recherche et référence
    g += '<rect x="' + x(bx) + '" y="' + y(90) + '" width="' + f(bw * s) + '" height="' + f(88 * s) + '" fill="#FFFFFF" stroke="#D5DDE0" stroke-width="' + f(s) + '"/>';
    g += '<rect x="' + x(bx) + '" y="' + y(90) + '" width="' + f(bw * s) + '" height="' + f(19 * s) + '" fill="#0F1E2E"/>';
    g += brandMark(cx + (-37) * s, top + 92.5 * s, 19 * s, 14 * s);
    g += '<text x="' + x(-16) + '" y="' + y(103.2) + '" font-size="' + f(8.4 * s) + '" font-weight="800" letter-spacing="' + f(0.55 * s) + '"' +
      ' font-family="Avenir Next, Futura, Century Gothic, Segoe UI, system-ui, sans-serif">' +
      '<tspan fill="#FFFFFF">' + brandStart() + '</tspan><tspan fill="#3AA3FF">' + brandEnd() + "</tspan></text>";
    var nameBlock = lines.length * fs * 1.08;
    var nameY = 111 + (38 - nameBlock) / 2 + fs * 0.86;
    lines.forEach(function (l, i) { g += txt(cx, top + (nameY + i * fs * 1.08) * s, fs * s, 700, "#0F1E2E", l); });
    g += txt(cx, top + 157 * s, fsF * s, 700, cap, fmt);
    g += '<line x1="' + x(bx + 10) + '" y1="' + y(161) + '" x2="' + x(-bx - 10) + '" y2="' + y(161) + '" stroke="#DCE3E6" stroke-width="' + f(0.8 * s) + '"/>';
    g += txt(cx, top + 167.6 * s, 4.7 * s, 700, "#8A3B12", "RECHERCHE UNIQUEMENT", ' letter-spacing="' + f(0.3 * s) + '"');
    g += txt(cx, top + 175 * s, 6 * s, 400, "#66727F", product.sku || "", ' font-family="ui-monospace, Menlo, monospace"');
    // reflet
    g += '<rect x="' + x(bx + 7) + '" y="' + y(80) + '" width="' + f(5 * s) + '" height="' + f(118 * s) + '" rx="' + f(2.5 * s) + '" fill="rgba(255,255,255,.45)"/>';
    // sertissage métal + capsule
    g += '<rect x="' + x(-27) + '" y="' + y(38) + '" width="' + f(54 * s) + '" height="' + f(16 * s) + '" rx="' + f(2 * s) + '" fill="#B9C2C8" stroke="#8E9AA2" stroke-width="' + f(s) + '"/>';
    g += '<rect x="' + x(-31) + '" y="' + y(12) + '" width="' + f(62 * s) + '" height="' + f(28 * s) + '" rx="' + f(5 * s) + '" fill="' + cap + '"/>';
    g += '<rect x="' + x(-25) + '" y="' + y(16) + '" width="' + f(8 * s) + '" height="' + f(20 * s) + '" rx="' + f(3 * s) + '" fill="rgba(255,255,255,.28)"/>';
    return g;
  }

  var art = {
    /** Flacon illustré d'un produit (fond moléculaire discret). `label` rend l'image accessible. */
    vial: function (product, opts) {
      opts = opts || {};
      var w = opts.w || 320, h = opts.h || 220;
      var a11y = opts.label
        ? 'role="img" aria-label="' + App.utils.esc(opts.label) + '"'
        : 'aria-hidden="true" focusable="false"';
      var scale = (h * 0.94) / 218;
      return '<svg class="mol vial" viewBox="0 0 ' + w + " " + h + '" ' + a11y + ' font-family="inherit">' +
        '<g opacity=".35">' + chain(product.sku, w, h, opts) + "</g>" +
        vialShape(product, w / 2, h * 0.02, scale) + "</svg>";
    },

    /** Trois flacons côte à côte (le central plus grand), pour la bannière d'accueil. */
    vialGroup: function (products, opts) {
      opts = opts || {};
      var w = opts.w || 520, h = opts.h || 380;
      var list = (products || []).slice(0, 3);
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
