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
    var featured = products.filter(function (p) { return !spotlight || p.id !== spotlight.id; }).slice(0, 4);

    function spotlightHtml(p) {
      var cat = store.category(p.category);
      var href = "#/produit/" + encodeURIComponent(p.slug);
      return '<section class="section" aria-labelledby="home-feature"><div class="container"><div class="feature">' +
        '<a class="feature__media" href="' + href + '" tabindex="-1" aria-hidden="true">' + art.vial(p, { w: 520, h: 380 }) + "</a>" +
        '<div class="feature__body">' +
          '<p class="eyebrow">À la une</p>' +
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

    function catCard(cat) {
      var count = store.productsInCategory(cat.id).length;
      return '<a class="cat-card" href="' + utils.buildHash("/catalogue", { cat: cat.id }) + '">' +
        '<span class="cat-card__media">' + art.molecule("famille-" + cat.id, { w: 320, h: 130, nodes: 7 }) + "</span>" +
        '<span class="cat-card__count">' + utils.plural(count, "référence", "références") + "</span>" +
        "<h3>" + esc(cat.name) + "</h3><p>" + esc(cat.description) + "</p>" +
        '<span class="cat-card__more">Voir les références ' + ui.icon("arrow") + "</span></a>";
    }
    var familiesHtml = store.universes().map(function (u) {
      var list = store.visibleCategories(u.id).filter(function (c) { return store.productsInCategory(c.id).length > 0; });
      if (!list.length) return "";
      return '<div class="universe-block">' +
        '<div class="universe-block__head"><h3>' + esc(u.name) + "</h3>" +
          '<a class="linklike" href="' + utils.buildHash("/catalogue", { univers: u.id }) + '">Tout l’univers ' + ui.icon("arrow") + "</a></div>" +
        '<div class="cat-grid">' + list.map(catCard).join("") + "</div></div>";
    }).join("");
    // Accès direct aux collections (MES_COLLECTIONS) depuis l'accueil.
    var homeCollections = (App.data.collectionMenu || []).map(function (id) { return store.category(id); })
      .filter(function (c) { return c && store.productsInCategory(c.id).length > 0; });
    if (homeCollections.length) {
      familiesHtml = '<div class="universe-block">' +
        '<div class="universe-block__head"><h3>Collections</h3>' +
          '<a class="linklike" href="#/catalogue">Tout le catalogue ' + ui.icon("arrow") + "</a></div>" +
        '<div class="cat-grid">' + homeCollections.map(catCard).join("") + "</div></div>" + familiesHtml;
    }
    var faq = App.data.faq;
    var homeFaq = [faq[0].items[0], faq[1].items[0], faq[1].items[1], faq[2].items[0]];

    var html =
      '<section class="hero"><div class="container hero__grid">' +
        "<div>" +
          '<p class="eyebrow">' + esc(cfg.brand.baseline) + "</p>" +
          "<h1>Des références peptidiques reliées à leur lot, du catalogue au document d’analyse.</h1>" +
          '<p class="lead">Un catalogue spécialisé pour les acheteurs professionnels : chaque format affiche sa référence, sa disponibilité et les documents réellement fournis pour son lot.</p>' +
          '<div class="hero__actions">' +
            '<a class="btn btn--primary" href="#/catalogue">Voir le catalogue ' + ui.icon("arrow") + "</a>" +
            '<a class="btn btn--ghost" href="#/qualite">' + ui.icon("file") + " Documents qualité & COA</a>" +
          "</div>" +
          '<p class="hero__note">' + ui.demoTag("Démonstration") + " Catalogue, prix et stocks fictifs — aucun achat réel.</p>" +
        "</div>" +
        '<div class="hero__art">' + art.hero() + '<span class="hero__caption">Illustration abstraite — ne représente aucun produit</span></div>' +
      "</div></section>" +

      (quiz ? App.questionnaire.html(quiz) : "") +

      '<section class="strip" aria-label="Accès rapides"><div class="container strip__grid">' +
        '<a class="strip__item" href="#/qualite">' + ui.icon("file") + "<span><strong>Documents par lot</strong><span>Rechercher un numéro de lot</span></span></a>" +
        '<a class="strip__item" href="#/compte/commandes">' + ui.icon("box") + "<span><strong>Suivi de commande</strong><span>Depuis l’espace client</span></span></a>" +
        '<a class="strip__item" href="#/aide">' + ui.icon("info") + "<span><strong>Aide & contact</strong><span>FAQ, livraison, retours</span></span></a>" +
      "</div></section>" +

      '<section class="section section--paper" aria-labelledby="home-cats"><div class="container">' +
        '<div class="section__head"><div><p class="eyebrow">Catalogue</p><h2 id="home-cats">Parcourir par famille de références</h2></div>' +
          '<a class="btn btn--quiet" href="#/catalogue">Tout le catalogue ' + ui.icon("arrow") + "</a></div>" +
        familiesHtml +
      "</div></section>" +

      (spotlight ? spotlightHtml(spotlight) : "") +

      // Une seule référence au catalogue : elle est déjà à la une, la sélection n'est pas répétée.
      (!featured.length && products.length ? "" :
      '<section class="section section--paper" aria-labelledby="home-selection"><div class="container">' +
        '<div class="section__head"><div><p class="eyebrow">Sélection</p><h2 id="home-selection">La sélection du catalogue</h2>' +
          "<p>Sélection sans classement : les références suivantes du catalogue, dans l’ordre de leur numéro.</p></div>" +
          ui.demoTag("Données de démonstration") + "</div>" +
        (featured.length
          ? '<div class="product-grid product-grid--featured">' + featured.map(ui.productCard).join("") + "</div>"
          : ui.empty({ title: "Aucune référence pour le moment", text: "Le catalogue est vide. Ajoutez des références depuis l’administration.", action: '<a class="btn btn--primary" href="#/admin">Ouvrir l’administration</a>' })) +
      "</div></section>") +

      '<section class="section section--ink" aria-labelledby="home-trace"><div class="container">' +
        '<div class="section__head"><div><p class="eyebrow">Traçabilité</p><h2 id="home-trace">Le processus prévu, lot par lot</h2>' +
          '<p style="color:#C4CED8">Ces étapes décrivent le fonctionnement visé par la boutique. Elles ne constituent pas une preuve de contrôle : seuls les documents réellement publiés pour un lot font foi.</p></div></div>' +
        '<ol class="steps">' +
          '<li class="step"><h3>Réception du lot</h3><p>Chaque arrivage est enregistré avec sa référence, son numéro de lot, sa date de réception et sa quantité.</p></li>' +
          '<li class="step"><h3>Rattachement du document</h3><p>Le certificat d’analyse fourni pour ce lot précis est joint à sa fiche, avec le laboratoire et la méthode indiqués sur le document.</p></li>' +
          '<li class="step"><h3>Publication sur la fiche</h3><p>La fiche produit affiche les lots du format choisi. Sans document, elle indique « Document à ajouter ».</p></li>' +
          '<li class="step"><h3>Consultation par l’acheteur</h3><p>Le numéro de lot permet de retrouver le document depuis la page Qualité & COA ou l’espace client.</p></li>' +
        "</ol>" +
        '<p style="margin:24px 0 0"><a class="btn btn--primary" href="#/qualite">Rechercher un numéro de lot</a></p>' +
      "</div></section>" +

      '<section class="section" aria-labelledby="home-faq"><div class="container">' +
        '<div class="section__head"><div><p class="eyebrow">Aide</p><h2 id="home-faq">Questions fréquentes</h2></div>' +
          '<a class="btn btn--quiet" href="#/aide">Toute l’aide ' + ui.icon("arrow") + "</a></div>" +
        '<div class="faq">' + App.views.faqItems(homeFaq) + "</div>" +
      "</div></section>";

    return {
      title: cfg.brand.name + " — Références peptidiques et traçabilité par lot (démonstration)",
      description: "Boutique de démonstration : catalogue de références peptidiques, documents qualité reliés au lot, suivi de commande et gestion de stock. Aucune vente réelle.",
      html: html,
      mount: function (root) { if (quiz) App.questionnaire.monter(root, quiz); }
    };
  };
})(window.App);
