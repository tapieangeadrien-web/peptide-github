/*
 * Lit le fichier « mes-produits.js » (à la racine du site) et l'ajoute au catalogue.
 * Ce fichier-ci ne se modifie pas : tout se remplit dans mes-produits.js.
 *
 * - Les identifiants techniques (id, adresse de la fiche, référence de chaque format, lot) sont créés ici.
 * - Un champ vide devient `null` : le site affiche « À compléter », rien n'est inventé.
 * - Une erreur de saisie s'affiche dans un bandeau rouge en bas de l'écran.
 */
(function (App) {
  "use strict";
  var utils = App.utils, cfg = App.config;
  var problems = [];

  var raw = window.MES_PRODUITS;
  if (!Array.isArray(raw)) {
    App.avertir("mes-produits.js", [App.erreurDeSaisie("mes-produits.js", "MES_PRODUITS")]);
    return;
  }

  var showDemo = window.AFFICHER_LA_DEMO !== false;
  function text(value) {
    value = value === null || value === undefined ? "" : String(value).trim();
    return value || null;
  }
  function isDate(value) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value)); }

  var filled = raw.filter(function (p) { return p && typeof p === "object" && text(p.nom); });

  // Signature du fichier : quand elle change, le catalogue enregistré dans le navigateur repart du fichier.
  if (!filled.length && showDemo) {
    App.data.catalogSignature = "vide";
    return;
  }
  var source = JSON.stringify([showDemo, filled, window.MES_COLLECTIONS || null]);
  var hash = 5381;
  for (var i = 0; i < source.length; i++) hash = ((hash << 5) + hash + source.charCodeAt(i)) | 0;
  App.data.catalogSignature = "f" + hash + "-" + source.length;

  if (!showDemo) {
    App.data.products = [];
    App.data.lots = [];
  }

  var usedSlugs = App.data.products.map(function (p) { return p.slug; });
  var usedSkus = [];
  App.data.products.forEach(function (p) {
    usedSkus.push(p.sku);
    p.variants.forEach(function (v) { usedSkus.push(v.sku); });
  });
  function unique(base, used) {
    var value = base, n = 2;
    while (used.indexOf(value) >= 0) value = base + "-" + n++;
    used.push(value);
    return value;
  }

  /** Famille par son nom (ou son identifiant) ; un nom inconnu crée une nouvelle famille de références. */
  function familyId(name, label) {
    var wanted = utils.slugify(name || "");
    if (!wanted) {
      problems.push(label + " : la famille est vide, le produit est rangé dans « Peptides unitaires ».");
      return "unitaires";
    }
    var found = App.data.categories.filter(function (c) {
      return !c.hidden && (c.id === wanted || utils.slugify(c.name) === wanted);
    })[0];
    if (found) return found.id;
    var created = { id: "fam-" + wanted, universe: "recherche", name: String(name).trim(), description: "" };
    App.data.categories.push(created);
    return created.id;
  }

  var mine = [];
  filled.forEach(function (p, index) {
    var name = text(p.nom);
    var label = "« " + name + " »";
    var formats = (Array.isArray(p.formats) ? p.formats : []).filter(function (f) { return f && text(f.format); });
    if (!formats.length) {
      problems.push(label + " : aucun format rempli (ex. format: \"5 mg\"). Le produit n'est pas affiché.");
      return;
    }

    var baseSku = text(p.reference);
    if (!baseSku) baseSku = "REF-" + ("00" + (index + 1)).slice(-3);
    var sku = unique(baseSku, usedSkus);
    if (text(p.reference) && sku !== baseSku) problems.push(label + " : la référence « " + baseSku + " » est déjà utilisée, elle devient « " + sku + " ».");
    var slug = unique(utils.slugify(name) || "reference", usedSlugs);

    var variants = [];
    formats.forEach(function (f) {
      var format = text(f.format);
      var where = label + ", format « " + format + " »";
      var price = Number(String(f.prix === undefined || f.prix === null ? "" : f.prix).replace(",", "."));
      if (!isFinite(price) || price < 0 || text(f.prix) === null) {
        problems.push(where + " : le prix doit être un nombre, ex. 24.90");
        price = 0;
      }
      var variantSku = unique(sku + "-" + utils.slugify(format).replace(/-/g, "").toUpperCase(), usedSkus);
      variants.push({ sku: variantSku, format: format, price: Math.round(price * 100) / 100 });

      var quantity = Number(f.stock);
      if (!isFinite(quantity) || quantity < 0) {
        problems.push(where + " : le stock doit être un nombre entier, ex. 12");
        quantity = 0;
      }
      quantity = Math.floor(quantity);
      var threshold = Number(f.alerteStockBas);
      if (!isFinite(threshold) || threshold < 0) threshold = cfg.stock.defaultLowThreshold;

      var received = text(f.recuLe);
      if (received && !isDate(received)) {
        problems.push(where + " : la date de réception doit s'écrire \"2026-12-03\" (année-mois-jour).");
        received = null;
      }
      var analysed = text(f.coaDate);
      if (analysed && !isDate(analysed)) {
        problems.push(where + " : la date d'analyse doit s'écrire \"2026-12-03\" (année-mois-jour).");
        analysed = null;
      }
      var file = text(f.coaFichier);
      if (file && !utils.safeUrl(file)) {
        problems.push(where + " : le fichier du certificat doit être un chemin du site (documents/coa/…) ou une adresse https://");
        file = null;
      }
      var hasCoaData = file || text(f.coaLaboratoire) || text(f.coaMethode) || analysed;
      var lotNumber = text(f.lot);

      // Pas de lot enregistré tant qu'il n'y a ni stock, ni numéro de lot, ni document.
      if (!quantity && !lotNumber && !hasCoaData) return;
      App.data.lots.push({
        id: "ml-" + variantSku.toLowerCase(),
        variantSku: variantSku,
        lotNumber: lotNumber || "À compléter",
        receivedAt: received,
        quantity: quantity,
        lowThreshold: Math.floor(threshold),
        coa: hasCoaData ? {
          lab: text(f.coaLaboratoire), method: text(f.coaMethode), analysedAt: analysed,
          fileUrl: file || "", updatedAt: analysed
        } : null
      });
    });

    mine.push({
      id: "m-" + slug,
      slug: slug,
      sku: sku,
      name: name,
      category: familyId(p.famille, label),
      summary: text(p.description) || "",
      specs: {
        sequence: text(p.sequence), masseMolaire: text(p.masseMolaire), cas: text(p.cas),
        forme: text(p.forme), conservation: text(p.conservation)
      },
      variants: variants
    });
  });

  /* Collections (menu « Collections » du catalogue) : MES_COLLECTIONS dans mes-produits.js. */
  App.data.collectionMenu = [];
  var rawCollections = window.MES_COLLECTIONS;
  if (rawCollections !== undefined && !Array.isArray(rawCollections)) {
    problems.push("MES_COLLECTIONS doit être une liste entre [ ] : vérifiez les crochets et les virgules.");
  } else if (Array.isArray(rawCollections)) {
    var byName = {};
    mine.forEach(function (p) { byName[utils.fold(p.name)] = p; });
    var usedIds = App.data.categories.map(function (c) { return c.id; });
    rawCollections.forEach(function (c) {
      var colName = c && text(c.nom);
      if (!colName) return;
      var id = unique("col-" + (utils.slugify(colName) || "collection"), usedIds);
      App.data.categories.push({ id: id, universe: "recherche", hidden: true, name: colName, description: "" });
      App.data.collectionMenu.push(id);
      (Array.isArray(c.produits) ? c.produits : []).forEach(function (n) {
        var product = byName[utils.fold(text(n) || "")];
        if (!product) {
          problems.push("Collection « " + colName + " » : aucun produit nommé « " + n + " ». Vérifiez l’orthographe.");
          return;
        }
        product.collections = product.collections || [];
        if (product.collections.indexOf(id) < 0) product.collections.push(id);
      });
    });
  }

  // Vos produits passent en premier ; le premier est mis à la une de l'accueil.
  App.data.products = mine.concat(App.data.products);
  if (mine.length) {
    cfg.home = cfg.home || {};
    cfg.home.featuredProductSlug = mine[0].slug;
  }

  App.avertir("mes-produits.js", problems);
})(window.App);
