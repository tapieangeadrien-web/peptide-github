/* Fiche produit : formats, prix, disponibilité, documents du lot, panier simulé. */
(function (App) {
  "use strict";
  var ui = App.ui, store = App.store, utils = App.utils, art = App.art, cfg = App.config;
  var esc = utils.esc;

  var SPEC_LABELS = store.SPEC_LABELS;
  App.views.specKeys = store.specKeys;

  /** Détail d'un lot (réutilisé par la page Qualité & COA). */
  App.views.lotCard = function (lot, opts) {
    opts = opts || {};
    var coa = lot.coa || {};
    var fileUrl = utils.safeUrl(coa.fileUrl);
    var val = function (v, fallback) { return v ? esc(v) : ui.missing(fallback); };
    var found = store.findVariant(lot.variantSku);
    var rows = "";
    if (opts.withProduct) {
      rows += "<dt>Référence</dt><dd>" + (found
        ? '<a href="' + utils.buildHash("/produit/" + found.product.slug, { format: found.variant.sku }) + '">' + esc(found.product.name) + "</a> — " + esc(found.variant.format) + ' <span class="sku">(' + esc(found.variant.sku) + ")</span>"
        : ui.missing("Référence introuvable")) + "</dd>";
    }
    rows +=
      "<dt>Date de réception</dt><dd>" + val(utils.date(lot.receivedAt)) + "</dd>" +
      "<dt>Laboratoire d’analyse</dt><dd>" + val(coa.lab) + "</dd>" +
      "<dt>Méthode</dt><dd>" + val(coa.method) + "</dd>" +
      "<dt>Date d’analyse</dt><dd>" + val(utils.date(coa.analysedAt)) + "</dd>" +
      "<dt>Fichier COA</dt><dd>" + (fileUrl
        ? '<a href="' + esc(fileUrl) + '" target="_blank" rel="noopener noreferrer">Ouvrir le certificat<span class="sr-only"> du lot ' + esc(lot.lotNumber) + " (nouvel onglet)</span></a>"
        : ui.missing("Document à ajouter")) + "</dd>" +
      "<dt>Dernière mise à jour</dt><dd>" + val(utils.date(coa.updatedAt), "—") + "</dd>";

    return '<article class="lot-card">' +
      '<div class="lot-card__head"><h3 class="lot-card__number">Lot ' + esc(lot.lotNumber) + "</h3>" +
        (fileUrl ? '<span class="badge badge--doc">COA disponible</span>' : '<span class="badge badge--nodoc">Document à ajouter</span>') + "</div>" +
      '<dl class="deflist">' + rows + "</dl>" +
      (opts.link ? '<div class="lot-card__foot"><a class="btn btn--quiet btn--sm" href="' + utils.buildHash("/qualite", { lot: lot.lotNumber }) + '">' + ui.icon("file") + " Fiche du lot</a></div>" : "") +
      "</article>";
  };

  App.views.product = function (ctx) {
    var product = store.productBySlug(ctx.params[0]);
    if (!product) {
      return {
        title: "Référence introuvable — " + cfg.brand.name,
        description: "Cette référence n’existe pas ou n’est plus au catalogue.",
        html: ui.pageHead({ breadcrumb: [{ label: "Accueil", href: "#/" }, { label: "Catalogue", href: "#/catalogue" }, { label: "Introuvable" }], title: "Référence introuvable" }) +
          '<div class="page-body"><div class="container">' + ui.empty({
            icon: "alert", title: "Cette fiche n’existe pas",
            text: "La référence demandée n’est pas ou plus au catalogue. Vérifiez l’adresse ou repartez du catalogue.",
            action: '<a class="btn btn--primary" href="#/catalogue">Voir le catalogue</a>'
          }) + "</div></div>"
      };
    }

    var cat = store.category(product.category);
    var sku = ctx.query.format;
    if (!product.variants.some(function (v) { return v.sku === sku; })) {
      var available = product.variants.filter(function (v) { return store.variantStock(v.sku).quantity > 0; })[0];
      sku = (available || product.variants[0]).sku;
    }
    var qty = 1;

    /** Visuel du format choisi, et sa mention. */
    function mediaBlock() {
      var v = current();
      var shown = art.sceneOf(product, v) ? v : product.variants[0];
      return art.vial(product, { w: 480, h: 360, variant: v, label: "Illustration d’un flacon de " + product.name + ", " + shown.format }) +
        "<figcaption>Illustration" + (art.photoOf(product, v) && product.variants.length > 1 ? " (format " + esc(shown.format) + ")" : "") + " — ne représente pas le flacon réel</figcaption>";
    }
    function current() { return product.variants.filter(function (v) { return v.sku === sku; })[0]; }

    /** Barre fixe en bas de l'écran (téléphone) : prix du format choisi + ajout au panier. */
    function stickyBar() {
      var variant = current();
      var out = store.variantStock(sku).quantity <= 0;
      return '<span class="sticky-buy__info"><strong>' + esc(product.name) + " · " + esc(variant.format) + "</strong>" +
          '<span class="sticky-buy__price">' + utils.price(variant.price) + "</span></span>" +
        '<button type="button" class="btn btn--primary" data-sticky-add' + (out ? " disabled" : "") + ">" +
          (out ? "Épuisé" : ui.icon("cart") + " Ajouter") + "</button>";
    }

    function buybox() {
      var variant = current();
      var stock = store.variantStock(sku);
      var out = stock.quantity <= 0;
      qty = out ? 1 : utils.clamp(qty, 1, stock.quantity);
      var documented = store.lotsForVariant(sku).filter(store.hasCoa)[0];
      var coaLine = '<p class="buy__coa">' + ui.icon("file") + "<span>Certificat d’analyse" + (documented
        ? " — lot " + esc(documented.lotNumber) + ' : <a href="' + esc(utils.safeUrl(documented.coa.fileUrl)) + '" target="_blank" rel="noopener noreferrer">voir le rapport<span class="sr-only"> (nouvel onglet)</span></a>'
        : ' : <button type="button" class="linklike" data-scroll="lots" data-fid="coa-link">document à ajouter</button>') + "</span></p>";
      var ficheLine = (window.FICHES_PRODUITS || []).indexOf(product.slug) < 0 ? "" :
        '<p class="buy__coa">' + ui.icon("download") + '<span>Fiche produit : <a href="documents/fiches/' + esc(product.slug) + '.pdf" download="Peptigen-' + esc(product.slug) + '.pdf">télécharger le PDF<span class="sr-only"> de ' + esc(product.name) + "</span></a></span></p>";
      return (
        '<fieldset class="variants"><legend>Format</legend><div class="variants__list">' +
          product.variants.map(function (v) {
            var s = store.variantStock(v.sku);
            return '<label class="variant' + (s.quantity <= 0 ? " variant--out" : "") + '">' +
              '<input type="radio" name="variant" value="' + esc(v.sku) + '" data-fid="variant-' + esc(v.sku) + '"' + (v.sku === sku ? " checked" : "") + ">" +
              '<span class="variant__box"><span class="variant__format">' + esc(v.format) + "</span>" +
              '<span class="variant__price">' + utils.price(v.price) + (s.quantity <= 0 ? " · épuisé" : "") + "</span></span></label>";
          }).join("") +
        "</div></fieldset>" +
        '<div class="buy">' +
          '<div class="buy__price"><p class="price">' + utils.price(variant.price) + "</p>" + ui.demoTag("Prix de démonstration") + "</div>" +
          '<p class="sku" style="margin:0">Réf. du format : ' + esc(variant.sku) + "</p>" +
          coaLine +
          ficheLine +
          '<div class="buy__stock">' + ui.statusBadge(stock.status) +
            "<span>" + (out ? "Indisponible pour le moment." : utils.plural(stock.quantity, "unité disponible", "unités disponibles") + " (stock de démonstration)") + "</span></div>" +
          '<div class="buy__row">' +
            ui.stepper({ value: qty, min: 1, max: Math.max(1, stock.quantity), label: "Quantité", fid: "qty", disabled: out }) +
            '<button type="button" class="btn btn--primary" id="add-to-cart" data-fid="add"' + (out ? " disabled" : "") + ">" +
              (out ? "Épuisé" : ui.icon("cart") + " Ajouter au panier") + "</button>" +
            ui.favButton(product).replace('class="fav', 'class="fav fav--inline') +
          "</div>" +
          '<ul class="buy__facts">' +
            "<li>" + ui.icon("box") + '<span>Livraison : conditions à définir. <button type="button" class="linklike" data-scroll="livraison" data-fid="ship-link">Livraison et suivi</button></span></li>' +
            "<li>" + ui.icon("info") + "<span>Panier simulé : aucun paiement ne vous sera demandé.</span></li>" +
          "</ul>" +
        "</div>"
      );
    }

    function lotsBlock() {
      var variant = current();
      var lots = store.lotsForVariant(sku);
      return '<h2 id="lots-title">Documents du lot ' + '<span class="tag tag--demo">Format ' + esc(variant.format) + "</span></h2>" +
        (lots.length
          ? lots.map(function (lot) { return App.views.lotCard(lot, { link: true }); }).join("")
          : '<p class="muted">Aucun lot n’est enregistré pour ce format.</p>') +
        '<p class="muted" style="font-size:.9rem">Un certificat n’apparaît ici que s’il a été fourni pour le lot indiqué. Aucun résultat n’est affiché sans document.</p>';
    }

    var specs = product.specs || {};
    var related = store.products().filter(function (p) { return p.id !== product.id && p.category === product.category; });
    if (related.length < 3) {
      related = related.concat(store.products().filter(function (p) { return p.id !== product.id && p.category !== product.category; })
        .sort(function (a, b) { return a.sku.localeCompare(b.sku); }));
    }
    related = related.slice(0, 4);
    // Générateur documentaire : présent seulement si un jeu de données est relié à cette fiche.
    var generateur = App.generateur && App.generateur.section ? App.generateur.section(product) : "";

    var html =
      '<div class="page-body" style="padding-top:28px"><div class="container">' +
        ui.breadcrumb([
          { label: "Accueil", href: "#/" },
          { label: "Catalogue", href: "#/catalogue" },
          { label: cat ? cat.name : "Catalogue", href: cat ? utils.buildHash("/catalogue", { cat: cat.id }) : "#/catalogue" },
          { label: product.name }
        ]) +
        '<div class="product">' +
          '<figure class="product__media">' + mediaBlock() + "</figure>" +
          '<div class="product__info">' +
            '<p class="eyebrow">' + esc(cat ? cat.name : "Catalogue") + "</p>" +
            "<h1>" + esc(product.name) + "</h1>" +
            '<div class="product__meta"><p class="sku">Réf. ' + esc(product.sku) + "</p>" + ui.demoTag("Référence de démonstration") + "</div>" +
            '<div id="buybox">' + buybox() + "</div>" +
            '<p class="buy__notice" id="buy-notice" role="status" aria-live="polite"></p>' +
          "</div>" +
          ((window.FICHES_PRODUITS || []).indexOf(product.slug) < 0 ? "" :
            '<a class="product__fiche" href="documents/fiches/' + esc(product.slug) + '.jpg" target="_blank" rel="noopener noreferrer">' +
              '<img src="documents/fiches/' + esc(product.slug) + '.jpg" width="1200" height="1800" loading="lazy" decoding="async" alt="Fiche produit ' + esc(product.name) + ' : référence, forme, formats et conservation">' +
              '<span class="sr-only">Agrandir la fiche (nouvel onglet)</span></a>') +
        "</div>" +

        '<nav class="anchor-nav" aria-label="Sections de la fiche"><ul>' +
          '<li><button type="button" data-scroll="presentation">Présentation</button></li>' +
          (generateur ? '<li><button type="button" data-scroll="generateur">Générateur</button></li>' : "") +
          '<li><button type="button" data-scroll="lots">Documents du lot</button></li>' +
          '<li><button type="button" data-scroll="livraison">Livraison et suivi</button></li>' +
          (related.length ? '<li><button type="button" data-scroll="associes">Vous pourriez aussi aimer</button></li>' : "") +
        "</ul></nav>" +

        '<section class="block" aria-labelledby="desc-title" id="presentation" tabindex="-1"><h2 id="desc-title">Détails du produit</h2>' +
          '<div class="info-grid" style="gap:32px"><div>' +
            '<p style="max-width:65ch">' + esc(product.summary || "") + "</p>" +
            '<h3 class="specs-title">Caractéristiques</h3>' +
            '<dl class="deflist deflist--compact">' +
              "<dt>Référence</dt><dd><span class=\"mono\">" + esc(product.sku) + "</span></dd>" +
              "<dt>Famille</dt><dd>" + esc(cat ? cat.name : "—") + "</dd>" +
              "<dt>Formats</dt><dd>" + product.variants.map(function (v) { return esc(v.format); }).join(" · ") + "</dd>" +
              (store.universeOf(product) === "recherche" ? "<dt>Usage</dt><dd><strong>Recherche uniquement</strong></dd>" : "") +
              App.views.specKeys(product).map(function (key) {
                return "<dt>" + esc(SPEC_LABELS[key] || key) + "</dt><dd>" + (specs[key] ? esc(specs[key]) : ui.missing("À compléter")) + "</dd>";
              }).join("") + "</dl>" +
          "</div>" +
          '<aside class="aside-card"><h2>À savoir</h2><ul>' +
            (store.universeOf(product) === "sport-beaute"
              ? "<li>Seules les allégations autorisées (registre européen pour les compléments, effets d’apparence pour les cosmétiques) seront affichées, avec la dose qui les permet.</li>" +
                "<li>Les compléments alimentaires ne remplacent pas une alimentation variée et équilibrée ni un mode de vie sain.</li>" +
                "<li>Composition et allégations à valider avec le fabricant avant la mise en ligne.</li>"
              : "<li><strong>Usage : recherche uniquement.</strong> Produit destiné à la recherche en laboratoire : ni usage humain, ni usage vétérinaire.</li>" +
                "<li>Cette fiche ne contient ni indication, ni conseil d’usage.</li>" +
                "<li>Les caractéristiques ne sont affichées qu’une fois confirmées.</li>" +
                "<li>Le cadre de vente de chaque référence reste à valider par le propriétaire.</li>") +
          "</ul></aside></div>" +
        "</section>" +

        generateur +

        '<section class="block" aria-labelledby="lots-title" id="lots" tabindex="-1">' + lotsBlock() + "</section>" +

        '<section class="block" aria-labelledby="ship-title" id="livraison" tabindex="-1"><h2 id="ship-title">Livraison et suivi</h2>' +
          '<div class="info-grid" style="gap:32px"><div>' +
            '<p style="max-width:65ch">Aucune expédition n’est activée dans cette démonstration. Les conditions réelles s’afficheront ici, près de la décision d’achat.</p>' +
            ui.todo("Délai de préparation et délais d’acheminement par zone.") +
            ui.todo("Frais de livraison et seuil éventuel de gratuité.") +
            ui.todo("Pays desservis pour cette référence, après validation du cadre applicable.") +
          "</div>" +
          '<aside class="aside-card"><h2>En savoir plus</h2><ul>' +
            '<li><a href="#/livraison">Conditions de livraison</a></li>' +
            '<li><a href="#/retours">Retours</a></li>' +
            '<li><a href="#/compte/commandes">Suivre une commande</a></li>' +
            '<li><a href="#/aide">Aide & FAQ</a></li>' +
          "</ul></aside></div>" +
        "</section>" +

        (related.length
          ? '<section class="block" aria-labelledby="related-title" id="associes" tabindex="-1"><h2 id="related-title">Vous pourriez aussi aimer</h2>' +
            '<p class="muted" style="margin-top:-6px">' + (cat ? "Références de la famille « " + esc(cat.name) + " », puis du reste du catalogue. " : "") +
              'Sélection par famille et numéro de référence, sans classement de ventes. <a href="#/catalogue">Voir tout le catalogue</a></p>' +
            '<div class="product-grid product-grid--featured">' + related.map(ui.productCard).join("") + "</div></section>"
          : "") +
      "</div></div>" +
      '<div class="sticky-buy" id="sticky-buy" aria-label="Achat rapide">' + stickyBar() + "</div>";

    return {
      title: product.name + " (" + product.sku + ") — " + cfg.brand.name,
      description: product.name + ", référence " + product.sku + " : formats, disponibilité et documents de lot. Fiche de démonstration.",
      html: html,
      mount: function (root) {
        var box = root.querySelector("#buybox");
        var lots = root.querySelector("#lots");
        var notice = root.querySelector("#buy-notice");

        var sticky = root.querySelector("#sticky-buy");
        if (generateur) App.generateur.monter(root.querySelector("#generateur"), product, function () { return sku; });
        function redraw() { ui.rerender(box, buybox()); sticky.innerHTML = stickyBar(); }
        // La barre apparaît quand le bouton « Ajouter au panier » de la fiche n'est pas à l'écran.
        if (window.IntersectionObserver) {
          new IntersectionObserver(function (entries) {
            sticky.classList.toggle("is-visible", !entries[0].isIntersecting);
            document.body.classList.toggle("has-sticky-buy", !entries[0].isIntersecting && document.body.contains(sticky));
          }).observe(notice);
        }
        sticky.addEventListener("click", function (e) {
          if (!e.target.closest("[data-sticky-add]")) return;
          var add = box.querySelector("#add-to-cart");
          if (add && !add.disabled) add.click();
        });
        function say(text, warn) {
          notice.classList.toggle("is-warn", !!warn);
          notice.innerHTML = text;
        }

        // Navigation interne de la fiche (le routeur utilise déjà l'ancre de l'adresse).
        root.addEventListener("click", function (e) {
          var trigger = e.target.closest("[data-scroll]");
          if (!trigger) return;
          var target = root.querySelector("#" + trigger.getAttribute("data-scroll"));
          if (!target) return;
          var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
          target.focus({ preventScroll: true });
        });

        box.addEventListener("change", function (e) {
          if (e.target.name === "variant") {
            sku = e.target.value;
            qty = 1;
            say("");
            redraw();
            root.querySelector(".product__media").innerHTML = mediaBlock();
            lots.innerHTML = lotsBlock();
            utils.setHash("/produit/" + product.slug, { format: sku });
          } else if (e.target.classList.contains("stepper__input")) {
            qty = utils.clamp(e.target.value, 1, Math.max(1, store.variantStock(sku).quantity));
            redraw();
          }
        });

        box.addEventListener("click", function (e) {
          var step = e.target.closest("[data-step]");
          if (step) {
            qty = utils.clamp(qty + Number(step.getAttribute("data-step")), 1, Math.max(1, store.variantStock(sku).quantity));
            redraw();
            return;
          }
          if (e.target.closest("#add-to-cart")) {
            var variant = current();
            var result = store.addToCart(sku, qty);
            if (result.ok) {
              var text = result.added + " × " + esc(product.name) + " (" + esc(variant.format) + ") ajouté au panier de démonstration.";
              if (result.capped) text += " Quantité limitée au stock disponible (" + result.max + ").";
              say(text + ' <a href="#/panier">Voir le panier</a>', result.capped);
              ui.toast("Ajouté au panier (démonstration)", { href: "#/panier", linkLabel: "Voir le panier" });
            } else if (result.reason === "max") {
              say("Votre panier contient déjà tout le stock disponible pour ce format (" + result.max + '). <a href="#/panier">Voir le panier</a>', true);
            } else {
              say("Ce format est épuisé.", true);
            }
          }
        });
      }
    };
  };
})(window.App);
