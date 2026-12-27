/* Démarrage et routeur (navigation par ancre : #/catalogue, #/produit/…, etc.). */
(function (App) {
  "use strict";
  var ui = App.ui, store = App.store, utils = App.utils, cfg = App.config;

  var ROUTES = [
    [/^\/$/, "home"],
    [/^\/catalogue$/, "catalog"],
    [/^\/produit\/([^/]+)$/, "product"],
    [/^\/panier$/, "cart"],
    [/^\/commande$/, "checkout"],
    [/^\/commande\/confirmation\/([^/]+)$/, "confirmation"],
    [/^\/compte(?:\/([^/]+))?$/, "account"],
    [/^\/admin$/, "admin"],
    [/^\/qualite$/, "quality"],
    [/^\/aide$/, "help"],
    [/^\/contact$/, "contact"],
    [/^\/(?:a-propos|livraison|retours|confidentialite|conditions|mentions-legales)$/, "page"]
  ];

  var main = document.getElementById("contenu");
  var current = null;
  var firstRender = true;

  function applyPalette() {
    var map = { ivory: "--ivory", paper: "--paper", ink: "--ink", inkSoft: "--ink-soft", muted: "--muted", line: "--line", accent: "--accent", accentStrong: "--accent-strong", accentSoft: "--accent-soft" };
    Object.keys(map).forEach(function (key) {
      if (cfg.palette[key]) document.documentElement.style.setProperty(map[key], cfg.palette[key]);
    });
  }

  function resolve() {
    var loc = utils.parseHash();
    for (var i = 0; i < ROUTES.length; i++) {
      var match = loc.path.match(ROUTES[i][0]);
      if (match) {
        var params = match.slice(1).map(function (p) { return p === undefined ? undefined : decodeURIComponent(p); });
        return { view: ROUTES[i][1], ctx: { path: loc.path, query: loc.query, params: params } };
      }
    }
    return { view: "notFound", ctx: { path: loc.path, query: loc.query, params: [] } };
  }

  function render(opts) {
    opts = opts || {};
    var route = resolve();
    var result;
    try {
      result = App.views[route.view](route.ctx);
    } catch (err) {
      console.error(err);
      result = {
        title: "Erreur — " + cfg.brand.name,
        description: "",
        html: '<div class="page-body" style="padding-top:56px"><div class="container">' + ui.empty({
          icon: "alert", title: "Une erreur est survenue",
          text: "Cette page n’a pas pu s’afficher. Rechargez la page ou revenez à l’accueil.",
          action: '<a class="btn btn--primary" href="#/">Retour à l’accueil</a>'
        }) + "</div></div>"
      };
    }

    document.body.classList.remove("has-sticky-buy");
    main.innerHTML = '<div class="view">' + result.html + "</div>";
    current = result;
    current.root = main.firstElementChild;
    document.title = result.title;
    var meta = document.querySelector('meta[name="description"]');
    if (meta && result.description) meta.setAttribute("content", result.description);
    ui.syncChrome(route.ctx.path, route.ctx.query);
    if (result.mount) result.mount(current.root);

    if (!opts.keepScroll) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      // Après une navigation, le focus revient au début du contenu.
      if (!firstRender) main.focus({ preventScroll: true });
    }
    firstRender = false;
  }

  /** Redessine la page courante sans changer la position de défilement. */
  App.refresh = function () { render({ keepScroll: true }); };

  function boot() {
    applyPalette();
    store.syncDemoData();
    ui.renderChrome();
    ui.researchNotice();
    if (App.intro) App.intro.auClic(); // intro animée au premier clic vers les peptides
    document.addEventListener("click", function (e) { if (e.target.closest("[data-intro]")) App.intro && App.intro.jouer(); });

    // Lien d'évitement : place le focus sur le contenu sans changer de page.
    document.getElementById("skip-link").addEventListener("click", function (e) {
      e.preventDefault();
      main.focus();
    });

    // Favoris : bouton cœur présent sur les cartes et les fiches.
    document.addEventListener("click", function (e) {
      var button = e.target.closest("[data-fav]");
      if (!button) return;
      var product = store.productById(button.getAttribute("data-fav"));
      if (!product) return;
      var on = store.toggleFavorite(product.id);
      document.querySelectorAll('[data-fav="' + product.id + '"]').forEach(function (b) {
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", String(on));
        b.setAttribute("aria-label", (on ? "Retirer des favoris : " : "Ajouter aux favoris : ") + product.name);
      });
      ui.toast(on ? "Ajouté aux favoris" : "Retiré des favoris", on ? { href: "#/compte/favoris", linkLabel: "Voir" } : null);
    });

    document.addEventListener("store:change", function (e) {
      if (e.detail.key === "cart" || e.detail.key === "products" || e.detail.key === "lots") ui.updateCartCount();
      if (current && current.onStoreChange) current.onStoreChange(e.detail.key, current.root);
    });

    // Panier modifié dans un autre onglet.
    window.addEventListener("storage", function (e) {
      if (e.key && e.key.indexOf(cfg.storagePrefix) === 0) location.reload();
    });

    window.addEventListener("hashchange", function () { render(); });
    render();
  }

  boot();
})(window.App);
