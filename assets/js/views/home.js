/* Page d'accueil. */
(function (App) {
  "use strict";
  var ui = App.ui, store = App.store, utils = App.utils, art = App.art, cfg = App.config;
  var esc = utils.esc;
  App.views = App.views || {};
  var QUIZ_UNIVERSE = "sport-beaute";

  /** Rendu d'une liste de questions (réutilisé par la page Aide). */
  App.views.faqItems = function (items) {
    return items.map(function (item) {
      return "<details><summary>" + esc(item.q) + '</summary><div class="faq__answer"><p>' + esc(item.a) + "</p>" +
        (item.todo ? ui.todo(item.todo) : "") + "</div></details>";
    }).join("");
  };

  App.views.home = function () {
    var products = store.products();
    // Référence à la une : choix éditorial de la configuration, sinon la première disponible.
    var spotlight = store.productBySlug((cfg.home || {}).featuredProductSlug) ||
      products.filter(function (p) { return store.productStatus(p) !== "out"; })[0] || products[0] || null;

    function spotlightHtml(p) {
      var cat = store.category(p.category);
      var href = "#/produit/" + encodeURIComponent(p.slug);
      return '<section class="section" aria-labelledby="home-feature"><div class="container"><div class="feature">' +
        '<a class="feature__media" href="' + href + '" tabindex="-1" aria-hidden="true">' + art.vial(p, { w: 520, h: 380 }) + "</a>" +
        '<div class="feature__body">' +
          '<p class="eyebrow">Produit phare</p>' +
          '<h2 id="home-feature">' + esc(p.name) + "</h2>" +
          '<p class="sku">Réf. ' + esc(p.sku) + (cat ? " · " + esc(cat.name) : "") + "</p>" +
          '<ul class="feature__formats" aria-label="Formats disponibles">' + p.variants.map(function (v) {
            return "<li><span><strong>" + esc(v.format) + '</strong> <span class="sku">' + esc(v.sku) + "</span></span>" +
              '<span class="feature__price">' + utils.price(v.price) + "</span>" + ui.statusBadge(store.variantStock(v.sku).status) + "</li>";
          }).join("") + "</ul>" +
          '<div class="hero__actions" style="margin:22px 0 14px">' +
            '<a class="btn btn--dark" href="' + href + '">Voir la fiche ' + ui.icon("arrow") + "</a>" +
            '<a class="btn btn--quiet" href="#/qualite">' + ui.icon("file") + " Documents de lot</a>" +
          "</div>" +
          '<p class="hero__note">' + ui.demoTag("Démonstration") + " Mise en avant éditoriale, sans lien avec un classement de ventes.</p>" +
        "</div></div></div></section>";
    }
    /**
     * Copie des données du questionnaire avec le nombre de produits de chaque cible (`nb`), lu dans le catalogue.
     * Une cible vide, ou qui mènerait hors de l'univers « Sport et beauté », passe à `null` :
     * le questionnaire propose alors la suivante, sans jamais montrer une page vide ni une référence de recherche.
     */
    function questionnaireData() {
      var src = App.data.questionnaire;
      if (!src || !App.questionnaire) return null;
      var d = JSON.parse(JSON.stringify(src));
      function compter(cible) {
        if (!cible || !cible.lien) return null;
        var query = utils.parseHash(cible.lien).query;
        var list;
        if (query.cat) {
          var cat = store.category(query.cat);
          if (!cat || cat.universe !== QUIZ_UNIVERSE) return null;
          list = store.productsInCategory(query.cat);
        } else if (query.univers === QUIZ_UNIVERSE) {
          list = products;
        } else {
          return null;
        }
        cible.nb = list.filter(function (p) { return store.universeOf(p) === QUIZ_UNIVERSE; }).length;
        return cible.nb > 0 ? cible : null;
      }
      (d.q1 || []).concat(d.q2 || []).forEach(function (r) { r.cible = compter(r.cible); });
      Object.keys(d.combinaisons || {}).forEach(function (k) { d.combinaisons[k].cible = compter(d.combinaisons[k].cible); });
      d.secours = compter(d.secours);
      // Aucun produit dans la gamme : le questionnaire n'est pas affiché.
      var utile = d.secours || (d.q1 || []).concat(d.q2 || []).some(function (r) { return r.cible; });
      return utile ? d : null;
    }
    var quiz = questionnaireData();

    // Produits disponibles d'abord, puis dans l'ordre de leur numéro.
    var inStock = products.filter(function (p) { return store.productStatus(p) !== "out"; });
    var ordered = inStock.concat(products.filter(function (p) { return store.productStatus(p) === "out"; }));
    var heroProducts = (spotlight ? [spotlight] : []).concat(ordered.filter(function (p) { return !spotlight || p.id !== spotlight.id; })).slice(0, 3);
    var selection = ordered.filter(function (p) { return !spotlight || p.id !== spotlight.id; }).slice(0, 8);

    // Collections (MES_COLLECTIONS), sinon les familles visibles du catalogue.
    var collections = (App.data.collectionMenu || []).map(function (id) { return store.category(id); })
      .filter(function (c) { return c && store.productsInCategory(c.id).length > 0; });
    if (!collections.length) {
      store.universes().forEach(function (u) {
        collections = collections.concat(store.visibleCategories(u.id).filter(function (c) { return store.productsInCategory(c.id).length > 0; }));
      });
    }
    function colCard(cat) {
      var list = store.productsInCategory(cat.id);
      var cover = list.filter(function (p) { return store.productStatus(p) !== "out"; })[0] || list[0];
      return '<a class="col-card" href="' + utils.buildHash("/catalogue", { cat: cat.id }) + '">' +
        '<span class="col-card__media">' + art.vial(cover, { w: 240, h: 170 }) + "</span>" +
        '<span class="col-card__body"><strong>' + esc(cat.name) + "</strong>" +
          '<span class="col-card__count">' + utils.plural(list.length, "produit", "produits") + " " + ui.icon("arrow") + "</span></span></a>";
    }

    var faq = App.data.faq;
    var homeFaq = [faq[0].items[0], faq[1].items[0], faq[1].items[1], faq[2].items[0]];

    var html =
      '<section class="shop-hero"><div class="container shop-hero__grid">' +
        '<div class="shop-hero__text">' +
          '<p class="eyebrow">Peptides de recherche</p>' +
          "<h1>Peptides de recherche, documentés lot par lot.</h1>" +
          '<p class="shop-hero__lead">Formats clairs, prix affichés et certificat d’analyse relié à chaque lot.</p>' +
          '<div class="hero__actions">' +
            '<a class="btn btn--primary" href="#/catalogue">Voir le catalogue ' + ui.icon("arrow") + "</a>" +
            '<a class="btn btn--light" href="#/qualite">' + ui.icon("file") + " Documents COA</a>" +
          "</div>" +
          '<p class="shop-hero__note">' + ui.icon("alert") + " Usage : recherche uniquement · Site de démonstration, aucun achat réel</p>" +
        "</div>" +
        (heroProducts.length ? '<div class="shop-hero__art">' + art.vialGroup(heroProducts, { w: 520, h: 380 }) + "</div>" : "") +
      "</div></section>" +

      '<section class="trust" aria-label="Nos engagements"><div class="container trust__grid">' +
        '<div class="trust__item">' + ui.icon("file") + "<span><strong>Certificat par lot</strong><span>COA consultable sur la fiche</span></span></div>" +
        '<div class="trust__item">' + ui.icon("box") + "<span><strong>Expédition suivie</strong><span>Colis discret et protégé</span></span></div>" +
        '<div class="trust__item">' + ui.icon("check") + "<span><strong>Formats & prix clairs</strong><span>Chaque dosage affiché</span></span></div>" +
        '<a class="trust__item" href="#/aide">' + ui.icon("info") + "<span><strong>Aide & contact</strong><span>FAQ, livraison, retours</span></span></a>" +
      "</div></section>" +

      (quiz ? App.questionnaire.html(quiz) : "") +

      (collections.length ?
      '<section class="section section--tight" aria-labelledby="home-cols"><div class="container">' +
        '<div class="section__head"><div><p class="eyebrow">Collections</p><h2 id="home-cols">Trouvez ce que vous cherchez</h2></div>' +
          '<a class="linklike" href="#/catalogue">Tout le catalogue ' + ui.icon("arrow") + "</a></div>" +
        '<div class="col-grid">' + collections.map(colCard).join("") + "</div>" +
      "</div></section>" : "") +

      (selection.length ?
      '<section class="section section--paper section--tight" aria-labelledby="home-selection"><div class="container">' +
        '<div class="section__head"><div><p class="eyebrow">Sélection</p><h2 id="home-selection">La sélection du moment</h2></div>' +
          '<a class="linklike" href="#/catalogue">Voir tout ' + ui.icon("arrow") + "</a></div>" +
        '<div class="product-grid home-selection">' + selection.map(ui.productCard).join("") + "</div>" +
        '<p class="home-more"><a class="btn btn--ghost" href="#/catalogue">Voir les ' + products.length + " produits " + ui.icon("arrow") + "</a></p>" +
      "</div></section>" :
      (products.length ? "" : '<section class="section"><div class="container">' +
        ui.empty({ title: "Aucune référence pour le moment", text: "Le catalogue est vide. Ajoutez des références dans mes-produits.js.", action: '<a class="btn btn--primary" href="#/catalogue">Ouvrir le catalogue</a>' }) +
      "</div></section>")) +

      (spotlight ? spotlightHtml(spotlight) : "") +

      '<section class="section section--paper section--tight" aria-labelledby="home-why"><div class="container">' +
        '<div class="section__head"><div><p class="eyebrow">' + esc(cfg.brand.name) + '</p><h2 id="home-why">Pourquoi nous choisir</h2></div></div>' +
        '<div class="why-grid">' +
          '<div class="why-card">' + ui.icon("layers") + "<h3>Sélection rigoureuse</h3><p>Un catalogue court, avec pour chaque produit sa référence, ses formats et sa disponibilité réelle.</p></div>" +
          '<div class="why-card">' + ui.icon("file") + "<h3>Documents par lot</h3><p>Le certificat d’analyse fourni pour un lot est joint à sa fiche. Sans document, la fiche l’indique.</p></div>" +
          '<div class="why-card">' + ui.icon("box") + "<h3>Conditionnement soigné</h3><p>Flacons protégés, colis discret et numéro de suivi pour chaque expédition.</p></div>" +
        "</div>" +
      "</div></section>" +

      '<section class="section section--tight" aria-labelledby="home-faq"><div class="container">' +
        '<div class="section__head"><div><p class="eyebrow">Aide</p><h2 id="home-faq">Avant de commander</h2></div>' +
          '<a class="linklike" href="#/aide">Toute l’aide ' + ui.icon("arrow") + "</a></div>" +
        '<div class="faq">' + App.views.faqItems(homeFaq) + "</div>" +
      "</div></section>" +

      '<section class="research-band" aria-label="Avertissement"><div class="container research-band__inner">' + ui.icon("alert") +
        "<p><strong>Produits destinés exclusivement à la recherche en laboratoire.</strong> Ils ne sont pas destinés à l’usage humain ou vétérinaire, ni à un usage alimentaire, médical ou cosmétique.</p>" +
      "</div></section>";

    return {
      title: cfg.brand.name + " — Références peptidiques et traçabilité par lot (démonstration)",
      description: "Boutique de démonstration : catalogue de références peptidiques, documents qualité reliés au lot, suivi de commande et gestion de stock. Aucune vente réelle.",
      html: html,
      mount: function (root) { if (quiz) App.questionnaire.monter(root, quiz); }
    };
  };
})(window.App);
