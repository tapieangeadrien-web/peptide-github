/*
 * Intro animée : un flacon s'assemble pièce par pièce, puis deux autres le rejoignent.
 * Les pièces (intro/images/) sont découpées dans les vraies photos des produits.
 * Le décor, le socle, leurs ombres et la molécule sont des images calculées d'avance
 * par simulation de lumière ; le mouvement est dessiné ici (canvas).
 * Réglages : assets/js/config.js, bloc « intro ».
 */
(function (App) {
  "use strict";
  var ui = App.ui, utils = App.utils, cfg = App.config;
  var W = 1040, H = 960;           // taille de la scène, en unités de dessin
  var CX = W / 2, SOL = 800;       // pied du flacon central
  var FIN = 5.3;                   // durée en secondes
  var DOSSIER = "intro/images/";
  // Cotes du flacon de rétatrutide sur sa photo, origine au centre du pied.
  var R = 133.8, LAB_H = -458, LAB_B = -118, LAB_C = 16, LAB_L = 690;
  var IMG_X = -177, IMG_Y = -758, IMG_W = 350, IMG_H = 810;
  // Flacons entiers : axe et pied dans l'image, rayon du verre (les photos n'ont pas la même échelle).
  var FLACONS = [
    { nom: "flacon-retatrutide", cx: 177, pied: 758, r: 133.8 },
    { nom: "flacon-mots-c", cx: 173.5, pied: 798, r: 144 },
    { nom: "flacon-ghk-cu", cx: 173, pied: 774, r: 147.5 }
  ];
  var PIECES = ["verre", "poudre", "joint", "bague", "bouchon", "etiquette", "decor", "socle-1", "socle-3", "molecule"];
  // Le décor a été calculé pour ces tailles : ne pas les changer sans recalculer les ombres.
  var ECH = .82, ECH2 = .77, ECART = 285, RECUL = 12;
  var FONT = '"Avenir Next", "Segoe UI", system-ui, -apple-system, sans-serif';
  var I = {}, charge = null;

  /* ---------- Outils ---------- */
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function phase(t, a, b) { return clamp((t - a) / (b - a)); }
  function doux(p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function sortie(p) { return 1 - Math.pow(1 - p, 3); }
  function rebond(p) { var c = 1.2; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); }
  function mix(a, b, p) { return a + (b - a) * p; }
  function hasard(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function toile(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function bande(g, x0, y0, x1, y1, stops) {
    var d = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(function (s) { d.addColorStop(s[0], s[1]); });
    return d;
  }

  /* ---------- Images ---------- */
  function charger() {
    charge = charge || Promise.all(PIECES.concat(FLACONS.map(function (f) { return f.nom; })).map(function (nom) {
      return new Promise(function (ok, ko) {
        var im = new Image(); im.onload = function () { I[nom] = im; ok(); }; im.onerror = ko; im.src = DOSSIER + nom + ".webp";
      });
    })).then(function () {
      ["verre", "poudre", "joint", "bague", "bouchon"].forEach(function (n) { I[n] = ambiance(I[n]); });
      I.refletVerre = reflet(I.verre, IMG_Y);
      FLACONS.forEach(function (f) { f.img = ambiance(I[f.nom]); f.reflet = reflet(f.img, -f.pied); f.flou = flou(f.img); });
      ["socle-1", "socle-3"].forEach(function (n) { I[n] = fondre(I[n]); });
      I.decorFlou = toile(58, 32); var df = I.decorFlou.getContext("2d"); df.imageSmoothingQuality = "high"; df.drawImage(I.decor, 0, 0, 58, 32);
      I.grain = grain();
    });
    charge.catch(function () { charge = null; });
    return charge;
  }
  /** Accorde une photo à la lumière du décor : chaude à gauche, ombre douce à droite. */
  function ambiance(im) {
    var c = toile(IMG_W, IMG_H), g = c.getContext("2d");
    g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-atop";
    g.fillStyle = bande(g, 45, 0, 310, 0, [[0, "rgba(255,238,208,.13)"], [.45, "rgba(236,226,208,.07)"], [1, "rgba(92,88,92,.17)"]]);
    g.fillRect(0, 0, IMG_W, IMG_H); return c;
  }
  /** Adoucit les bords d'une image pour qu'elle se fonde dans le décor. */
  function fondre(im) {
    var w = im.width, h = im.height, c = toile(w, h), g = c.getContext("2d"), a = "rgba(0,0,0,1)", z = "rgba(0,0,0,0)";
    g.drawImage(im, 0, 0); g.globalCompositeOperation = "destination-in";
    g.fillStyle = bande(g, 0, 0, w, 0, [[0, z], [.035, a], [.94, a], [1, z]]); g.fillRect(0, 0, w, h);
    g.fillStyle = bande(g, 0, 0, 0, h, [[0, z], [.12, a], [.88, a], [1, z]]); g.fillRect(0, 0, w, h); return c;
  }
  function grain() {
    var c = toile(220, 220), g = c.getContext("2d"), d = g.createImageData(220, 220), r = hasard(99), i;
    for (i = 0; i < d.data.length; i += 4) { var v = r() + r() - 1; d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0 ? 255 : 0; d.data[i + 3] = Math.abs(v) * 11; }
    g.putImageData(d, 0, 0); return c;
  }
  /** Reflet du flacon dans le socle : image retournée qui s'efface vers le bas. */
  function reflet(im, haut) {
    var c = toile(IMG_W, 150), g = c.getContext("2d");
    g.save(); g.translate(0, -haut); g.scale(1, -1); g.drawImage(im, 0, 0); g.restore();
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = bande(g, 0, 0, 0, 150, [[0, "rgba(0,0,0,.34)"], [.3, "rgba(0,0,0,.13)"], [.8, "rgba(0,0,0,0)"]]);
    g.fillRect(0, 0, IMG_W, 150);
    return c;
  }
  function flou(im) {
    var c = toile(58, 133), g = c.getContext("2d"); g.imageSmoothingQuality = "high";
    g.drawImage(im, 0, 0, 58, 133); return c;
  }
  function piece(g, nom) { g.drawImage(I[nom], IMG_X, IMG_Y, IMG_W, IMG_H); }

  /* ---------- Étiquette ---------- */
  /**
   * Étiquette posée sur le verre. `pose` : 0 = bande à plat, 1 = enroulée.
   * Chaque lamelle touche le cylindre ou reste tangente à lui. `avant` choisit
   * les lamelles devant ou derrière le flacon.
   */
  function poserEtiquette(g, pose, avant) {
    var tex = I.etiquette, n = 138, ds = LAB_L / n, sc = mix(8, LAB_L / 2, pose), tc = sc / R, h = LAB_B - LAB_H, r = R + .5, pts = [], i;
    for (i = 0; i <= n; i++) {
      var s = -LAB_L / 2 + i * ds, a = Math.abs(s), x, z, th = Math.min(a / R, tc);
      x = r * Math.sin(th); z = r * Math.cos(th);
      if (a > sc) { x += (a - sc) * Math.cos(tc); z -= (a - sc) * Math.sin(tc); }
      pts.push([s < 0 ? -x : x, z, s < 0 ? -th : th]);
    }
    var ordre = [], face = [];
    for (i = 0; i < n; i++) if ((pts[i][1] + pts[i + 1][1] >= 0) === avant) ordre.push(i);
    ordre.sort(function (a, b) { return pts[a][1] - pts[b][1]; });
    ordre.forEach(function (i) {
      var p = pts[i], q = pts[i + 1], gauche = Math.min(p[0], q[0]), larg = Math.abs(q[0] - p[0]) + 1.6, y = LAB_H + (p[1] + q[1]) / 2 / R * LAB_C;
      if (q[0] > p[0]) { g.drawImage(tex, i * ds, 0, ds, tex.height - (Math.abs(i * ds - LAB_L / 2) > 135 ? 9 : 0), gauche, y, larg, h); face.push(i); }
      else { g.fillStyle = "#C9CED2"; g.fillRect(gauche, y, larg, h); }
    });
    // Volume : une seule passe d'ombre par surface continue, pour éviter les raccords.
    face.sort(function (a, b) { return a - b; });
    for (var k = 0, debut = 0; k < face.length; k++) {
      if (face[k + 1] !== face[k] + 1) { volume(g, pts, face[debut], face[k] + 1); debut = k + 1; }
    }
  }
  function volume(g, pts, i0, i1) {
    var x0 = pts[i0][0], x1 = pts[i1][0], i, d = g.createLinearGradient(x0, 0, x1, 0);
    for (i = i0; i <= i1; i++) {
      var ang = pts[i][2], o = .02 + .13 * clamp((ang + .3) / 1.2) + .26 * Math.pow(Math.abs(Math.sin(ang)), 9);
      d.addColorStop(clamp((pts[i][0] - x0) / (x1 - x0)), "rgba(18,26,36," + o.toFixed(3) + ")");
    }
    g.beginPath();
    for (i = i0; i <= i1; i++) g.lineTo(pts[i][0], LAB_H + pts[i][1] / R * LAB_C);
    for (i = i1; i >= i0; i--) g.lineTo(pts[i][0], LAB_B + pts[i][1] / R * LAB_C);
    g.closePath(); g.fillStyle = d; g.fill();
  }

  /* ---------- Molécule et poudre ---------- */
  // Points de la molécule du logo (true = moitié bleue) : départ des grains quand elle se défait.
  var ATOMES = [[13.2, 8.3], [6.1, 12.4], [6.1, 20.6], [13.2, 24.7], [20.3, 20.6, true], [20.3, 12.4, true], [27.4, 8.3, true], [34.5, 12.4, true], [34.5, 20.6, true], [27.4, 24.7, true]];
  var LIENS = [[5, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 4]];
  var MOL = { x: 812, y: 240, s: 8 };
  function atome3d(a, t) {
    var x = (a[0] - 20.3) * MOL.s, y = (a[1] - 16.5) * MOL.s, ry = -.85 + t * .75, rx = .32;
    var x2 = x * Math.cos(ry), z = x * Math.sin(ry), y2 = y * Math.cos(rx) - z * Math.sin(rx), z2 = y * Math.sin(rx) + z * Math.cos(rx);
    var p = 620 / (620 - z2);
    return [MOL.x + x2 * p, MOL.y + y2 * p + Math.sin(t * 1.8) * 5, z2, p];
  }
  // Planche de 36 vues (6 x 6), de t = 0,3 s à 1,97 s.
  function molecule(g, t, op) {
    if (op <= 0) return;
    var k = clamp((t - .3) / 1.67) * 35, i = Math.min(34, Math.floor(k)), y = MOL.y + Math.sin(t * 1.8) * 5;
    tache(g, MOL.x + 250, y + 190, 230, 150, [[0, "rgba(70,64,58," + (.13 * op).toFixed(3) + ")"], [1, "rgba(70,64,58,0)"]]);
    g.save(); g.globalAlpha *= op;
    [[i, 1], [i + 1, k - i]].forEach(function (v) {
      if (v[1] < .02) return;
      g.save(); g.globalAlpha *= v[1]; g.drawImage(I.molecule, v[0] % 6 * 420, Math.floor(v[0] / 6) * 294, 420, 294, MOL.x - 180, y - 126, 360, 252); g.restore();
    });
    g.restore();
  }
  var DEPART = 1.35, particules = (function () {
    var r = hasard(4242), l = [];
    for (var i = 0; i < 1900; i++) {
      var k = LIENS[Math.floor(r() * LIENS.length)], a = ATOMES[k[0]], b = ATOMES[k[1]], m = r(), an = r() * 6.283, ra = Math.sqrt(r()) * 2.3;
      l.push({ a: [mix(a[0], b[0], m) + Math.cos(an) * ra, mix(a[1], b[1], m) + Math.sin(an) * ra], bleu: (m < .5 ? a : b)[2], d: r() * .62, dx: r() - .5, h: r(), s: .5 + r() * r() * 1.5, v: .85 + r() * .3 });
    }
    return l;
  })();
  function trajet(p, d, ech) {
    var col = SOL - 590 * ech, fond = SOL - 48 * ech, vol = d / .62;
    if (vol < 1) {
      var e = vol * vol * (3 - 2 * vol), u = 1 - e, o = p.o, cx = CX + 120 + p.dx * 130, cy = 95 + p.h * 120, bx = CX + p.dx * 110 * ech;
      return [u * u * o[0] + 2 * e * u * cx + e * e * bx, u * u * o[1] + 2 * e * u * cy + e * e * col, vol];
    }
    var c = (d - .62) / .42; return [CX + p.dx * mix(110, 205, c) * ech, mix(col, fond, c * c * .75 + c * .25), 1];
  }
  function pluie(g, t, ech) {
    if (t < DEPART || t > 3.1) return;
    g.save(); g.lineCap = "round";
    var base = g.globalAlpha;
    particules.forEach(function (p) {
      var d = (t - DEPART - p.d) * p.v; if (d <= 0 || d > 1.04) return;
      p.o = p.o || atome3d(p.a, DEPART);
      var q = trajet(p, d, ech), av = trajet(p, Math.max(0, d - .003), ech), k = clamp(q[2] * 1.3);
      var c = p.bleu ? [mix(28, 178, k), mix(98, 174, k), mix(214, 166, k)] : [mix(130, 190, k), mix(136, 184, k), mix(146, 174, k)];
      g.globalAlpha = base * clamp(d * 14) * .9;
      g.strokeStyle = "rgb(" + c.map(Math.round).join(",") + ")"; g.lineWidth = p.s * 1.5;
      g.beginPath(); g.moveTo(av[0], av[1]); g.lineTo(q[0] + .01, q[1]); g.stroke();
    });
    g.restore();
  }

  /* ---------- Décor ---------- */
  var PK = .1253, RS = 474;       // inclinaison et rayon du dessus du socle
  function tache(g, x, y, rx, ry, stops) {
    g.save(); g.translate(x, y); g.scale(1, ry / rx);
    var d = g.createRadialGradient(0, 0, 0, 0, 0, rx); stops.forEach(function (s) { d.addColorStop(s[0], s[1]); });
    g.fillStyle = d; g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore();
  }
  /** Décor, dont les bords sont prolongés pour couvrir les écrans très hauts ou très larges. */
  function decor(g) {
    var im = I.decor, p = I.decorFlou, w = p.width, h = p.height, L = 9000;
    var xs = [[0, 1, CX - 2300 - L, L + 2], [w - 1, 1, CX + 2298, L], [0, w, CX - 2300, 4600]];
    var ys = [[0, 1, SOL - 1500 - L, L + 2], [h - 1, 1, SOL + 1048, L]];
    g.save(); g.imageSmoothingQuality = "low";   // image agrandie : le lissage simple suffit et reste fluide
    ys.forEach(function (y) { xs.forEach(function (x) { g.drawImage(p, x[0], y[0], x[1], y[1], x[2], y[2], x[3], y[3]); }); });
    xs.slice(0, 2).forEach(function (x) { g.drawImage(p, x[0], 0, x[1], h, x[2], SOL - 1500, x[3], 2550); });
    g.drawImage(im, CX - 2300, SOL - 1500, 4600, 2550);
    g.restore();
  }
  function socle(g, nom) { g.save(); g.imageSmoothingQuality = "medium"; g.drawImage(I[nom], CX - 560, SOL - 170, 1710, 340); g.restore(); }
  /** Reflet au pied d'un flacon dans le marbre poli, limité au dessus du socle. */
  function pied(g, im, cx, x, y, e, op) {
    g.save(); g.beginPath(); g.ellipse(CX, SOL, RS, RS * PK, 0, 0, 7); g.clip();
    im.forEach(function (c) {
      if (c[1] * op <= 0) return;
      g.save(); g.globalAlpha *= c[1] * op; g.translate(x, y - 8 * e); g.scale(e, e); g.drawImage(c[0], -cx, 0); g.restore();
    });
    tache(g, x, y - 9 * e, 142 * e, 19 * e, [[0, "rgba(40,34,30,.5)"], [.8, "rgba(40,34,30,.36)"], [1, "rgba(40,34,30,0)"]].map(function (s) { return [s[0], s[1].replace(/[\d.]+\)$/, function (a) { return (parseFloat(a) * op).toFixed(3) + ")"; })]; }));
    g.restore();
  }
  function legende(g, texte, x, y, vx, taille, p) {
    if (p <= 0) return;
    var sens = vx < x ? -1 : 1, e = sortie(p);
    g.save(); g.globalAlpha *= e; g.strokeStyle = g.fillStyle = "#0F1E2E"; g.lineWidth = 1.6;
    g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x, y); g.lineTo(mix(x, vx, e), y); g.stroke();
    g.font = "600 " + taille + "px " + FONT; g.textBaseline = "middle"; g.textAlign = sens < 0 ? "right" : "left";
    g.fillText(texte, vx + sens * 12, y + 1); g.restore();
  }

  /* ---------- Une image de l'animation, à l'instant t ---------- */
  function scene(g, t, police) {
    var groupe = doux(phase(t, 3.75, 4.65)), ech = ECH, SOLF = SOL + 11 * ECH;   // le pied visible est l'avant du flacon
    var complet = phase(t, 3.46, 3.7), arrive = sortie(phase(t, 1.9, 2.35)), pose = doux(phase(t, 2.35, 3.05));
    g.save(); g.imageSmoothingQuality = "high";
    // très léger mouvement de caméra
    var cam = mix(1.05, 1, sortie(phase(t, 0, FIN))); g.translate(CX, SOL); g.scale(cam, cam); g.translate(-CX, -SOL);
    decor(g);
    socle(g, "socle-1");
    if (groupe > 0) { g.save(); g.globalAlpha = groupe; socle(g, "socle-3"); g.restore(); }
    g.globalAlpha = sortie(phase(t, .1, .6));

    // Les deux autres flacons sortent de derrière le premier, d'abord flous puis nets.
    if (groupe > 0) FLACONS.slice(1).forEach(function (f, i) {
      var e = mix(.7, ECH2, groupe) * R / f.r, x = CX + (i ? 1 : -1) * ECART * groupe, y = SOL - RECUL + 11 * ECH2, net = phase(groupe, .55, .95), op = clamp(groupe * 3);
      pied(g, [[f.reflet, 1]], f.cx, x, y, e, phase(groupe, .4, 1));
      g.save(); g.translate(x, y); g.scale(e, e);
      if (net < 1) { g.save(); g.globalAlpha *= op * (1 - net * net); g.drawImage(f.flou, -f.cx, -f.pied, IMG_W, IMG_H); g.restore(); }
      g.globalAlpha *= net; g.drawImage(f.img, -f.cx, -f.pied); g.restore();
    });

    pied(g, [[I.refletVerre, 1 - complet], [FLACONS[0].reflet, complet]], 177, CX, SOLF, ech, 1);
    var fondu = phase(t, DEPART + .05, DEPART + .62);
    molecule(g, t, sortie(phase(t, .3, .75)) * (1 - fondu));

    var ancres = [], base = [-567, -610, -665], demi = [92, 119, 132];
    // Pièces en suspension : [image, écart x, écart y, angle, début, fin]
    var susp = [["joint", -24, -118, -.11, 2.75, 3.1], ["bague", -42, -178, -.15, 2.95, 3.3], ["bouchon", -60, -218, -.19, 3.12, 3.46]];
    function poser(i) {
      var q = susp[i], e = 1 - (i === 2 ? rebond : doux)(phase(t, q[4], q[5])), flot = Math.sin(t * 1.9 + i * .8) * 5 * clamp(e);
      g.save(); g.translate(q[1] * e, base[i] + q[2] * e + flot); g.rotate((q[3] + Math.sin(t * 1.3 + i) * .015) * e); g.translate(0, -base[i]); piece(g, q[0]); g.restore();
      ancres[i] = [CX + (q[1] * e - demi[i] * .97) * ech, SOL + (base[i] + q[2] * e + flot + (i ? 21 : 6) * e) * ech];
    }
    function lab(avant) {
      if (arrive <= 0) return;
      if (arrive < 1) { // encore à plat : une seule image, en fondu
        if (avant) { g.save(); g.globalAlpha *= arrive; g.drawImage(I.etiquette, mix(-900, 0, arrive) - LAB_L / 2, LAB_H + LAB_C, LAB_L, LAB_B - LAB_H); g.restore(); }
      } else poserEtiquette(g, pose, avant);
    }
    function local(f) { g.save(); g.translate(CX, SOLF); g.scale(ech, ech); f(); g.restore(); }
    if (complet < 1) {
      local(function () {
        lab(false);
        var n = sortie(phase(t, 2.02, 3.0));
        if (n > 0) { g.save(); g.globalAlpha *= clamp(n * 4); g.translate(0, -20); g.scale(1, mix(.12, 1, n)); g.translate(0, 20); piece(g, "poudre"); g.restore(); }
        poser(0);
      });
      pluie(g, t, ech);
      local(function () { piece(g, "verre"); lab(true); poser(1); poser(2); });
    }
    // Une fois fermé, on passe à la photo du produit entier.
    if (complet > 0) local(function () { g.globalAlpha *= complet; g.drawImage(FLACONS[0].img, IMG_X, IMG_Y); });

    var leg = function (d) { return Math.min(phase(t, d, d + .3), 1 - phase(t, 1.55, 1.85)); };
    if (t < 1.9) {
      legende(g, "Bouchon", ancres[2][0], ancres[2][1], 322, police, leg(.4));
      legende(g, "Bague aluminium", ancres[1][0], ancres[1][1], 340, police, leg(.52));
      legende(g, "Joint", ancres[0][0], ancres[0][1], 362, police, leg(.64));
      legende(g, "Flacon en verre", CX + R * ech, 600, 706, police, leg(.76));
      if (leg(.88) > 0) {
        g.globalAlpha *= sortie(leg(.88)); g.fillStyle = "#0F1E2E"; g.textAlign = "center"; g.font = "600 " + police + "px " + FONT;
        g.fillText("Peptide", MOL.x, MOL.y + 142);
      }
    }
    g.restore();
  }

  /* ---------- Fenêtre plein écran ---------- */
  var CLE = cfg.storagePrefix + "intro-masquee", VUE = cfg.storagePrefix + "intro-vue";
  function lire(s, k) { try { return window[s].getItem(k); } catch (e) { return null; } }
  function ecrire(s, k, v) { try { if (v) window[s].setItem(k, "1"); else window[s].removeItem(k); } catch (e) { /* stockage indisponible */ } }

  function jouer(suite) {
    suite = suite || function () {};
    if (!cfg.intro || !window.HTMLDialogElement || !window.Promise || document.querySelector(".intro")) { suite(); return; }
    var calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var d = document.createElement("dialog"); d.className = "intro"; d.setAttribute("aria-label", "Introduction " + cfg.brand.name);
    d.innerHTML = '<canvas class="intro__toile" aria-hidden="true"></canvas><div class="intro__inner">' +
      '<div class="intro__logo">' + ui.LOGO_MARK + ui.logoWord() + "</div>" +
      '<div class="intro__stage"></div>' +
      '<p class="intro__words">' + (cfg.intro.mots || []).map(function (m) { return "<span>" + utils.esc(m) + "</span>"; }).join("") + "</p>" +
      '<div class="intro__actions"><button type="button" class="btn btn--dark intro__enter">' + utils.esc(cfg.intro.bouton || "Entrer") + "</button>" +
        '<div class="intro__more"><button type="button" class="btn btn--quiet" data-rejouer>Rejouer l’animation</button>' +
        '<label><input type="checkbox"' + (lire("localStorage", CLE) ? " checked" : "") + "> Ne plus voir cette intro</label></div></div>" +
      '<button type="button" class="btn btn--quiet intro__skip">Passer l’intro</button></div>';
    var cv = d.querySelector("canvas"), g = cv.getContext("2d"), t = 0, avant = 0, raf = 0, fini = false, ferme = false, pret = false;

    var zone = d.querySelector(".intro__stage");
    function dessiner() {
      var lw = d.clientWidth, lh = d.clientHeight, b = zone.getBoundingClientRect(), o = d.getBoundingClientRect();
      if (!pret || !lw || !lh || !b.width || !b.height) return;
      // Plein écran, sans dépasser 5 millions de pixels pour rester fluide.
      var dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(5e6 / (lw * lh)));
      var w = Math.round(lw * dpr), h = Math.round(lh * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      var e = Math.min(b.width / W, b.height / H) * dpr;
      g.setTransform(e, 0, 0, e, (b.left - o.left) * dpr + (b.width * dpr - W * e) / 2, (b.top - o.top) * dpr + (b.height * dpr - H * e) / 2);
      scene(g, t, Math.min(36, Math.max(24, 12.5 * dpr / e)));
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(I.grain, "repeat"); g.fillRect(0, 0, w, h);
    }
    function etapes() {
      d.classList.toggle("has-words", t >= 4.35);
      if (t >= FIN && !fini) { fini = true; d.classList.add("is-ready"); d.querySelector(".intro__enter").focus({ preventScroll: true }); }
    }
    function boucle(now) {
      if (ferme) return;
      t = Math.min(FIN, t + Math.min(.25, avant ? (now - avant) / 1000 : 0)); avant = now;
      dessiner(); etapes();
      if (t < FIN) raf = requestAnimationFrame(boucle);
    }
    function lancer(depart) {
      cancelAnimationFrame(raf); t = depart; avant = 0; fini = false; d.classList.remove("is-ready", "has-words");
      raf = requestAnimationFrame(boucle);
    }
    function fermer() {
      if (ferme) return; ferme = true; clearTimeout(delai);
      cancelAnimationFrame(raf); window.removeEventListener("resize", dessiner);
      ecrire("localStorage", CLE, d.querySelector("input").checked);
      d.classList.add("is-leaving");
      // La suite (avertissement « recherche ») doit s'afficher quoi qu'il arrive.
      setTimeout(function () { d.close(); d.remove(); document.documentElement.style.overflow = ""; suite(); }, calme ? 0 : 450);
    }
    d.querySelector(".intro__enter").addEventListener("click", fermer);
    d.querySelector(".intro__skip").addEventListener("click", fermer);
    d.querySelector("[data-rejouer]").addEventListener("click", function () { lancer(0); });
    d.addEventListener("cancel", function (e) { e.preventDefault(); fermer(); });
    window.addEventListener("resize", dessiner);
    document.body.appendChild(d); document.documentElement.style.overflow = "hidden"; d.showModal();
    ecrire("sessionStorage", VUE, true);
    // Images lentes ou absentes : on n'attend pas plus de 4 s, le visiteur accède au site.
    var delai = setTimeout(fermer, 4000);
    charger().then(function () { clearTimeout(delai); if (!ferme) { pret = true; d.classList.add("is-loaded"); lancer(calme ? FIN : 0); } }, fermer);
    return { aller: function (s) { cancelAnimationFrame(raf); t = s; dessiner(); etapes(); } };
  }

  /** Vrai si le lien mène à des peptides ; les familles de config.intro.sauf (accessoires) sont exclues. */
  function versPeptides(lien) {
    var m = /^#\/(catalogue|produit)(?:\/([^?]+))?(?:\?(.*))?$/.exec(lien), sauf = cfg.intro.sauf || [];
    if (!m) return false;
    if (m[1] === "catalogue") return sauf.indexOf(new URLSearchParams(m[3] || "").get("cat")) < 0;
    var p = App.store.products().filter(function (x) { return x.slug === decodeURIComponent(m[2] || ""); })[0];
    return !!p && !sauf.some(function (c) { return App.store.inCategory(p, c); });
  }

  App.intro = {
    jouer: jouer,
    /** Au premier clic vers les peptides (catalogue, famille ou fiche) : une fois par visite. */
    auClic: function () {
      if (!cfg.intro || !cfg.intro.afficher) return;
      var due = function () { return !lire("localStorage", CLE) && !lire("sessionStorage", VUE); };
      document.addEventListener("click", function (e) {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        var a = e.target.closest("a[href]");
        if (!a || a.target === "_blank" || !versPeptides(a.getAttribute("href")) || !due()) return;
        // Le lien suit son cours : la page demandée s'affiche derrière l'intro.
        try { jouer(function () { document.getElementById("contenu").focus({ preventScroll: true }); }); } catch (err) {
          console.error(err);
          var d = document.querySelector(".intro"); if (d) d.remove();
          document.documentElement.style.overflow = "";
        }
      });
      // Images chargées d'avance, une fois la page affichée, pour que l'intro parte dès le clic.
      var reseau = navigator.connection;
      if (due() && !(reseau && reseau.saveData)) window.addEventListener("load", function () { setTimeout(function () { charger().catch(function () {}); }, 1200); });
    }
  };
})(window.App);
