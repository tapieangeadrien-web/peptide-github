/* Espace client (maquette sans authentification) : commandes, documents, favoris, compte. */
(function (App) {
  "use strict";
  var ui = App.ui, store = App.store, utils = App.utils, cfg = App.config;
  var esc = utils.esc;

  var TABS = [
    { id: "commandes", label: "Commandes" },
    { id: "documents", label: "Documents de lot" },
    { id: "favoris", label: "Favoris" },
    { id: "informations", label: "Informations du compte" }
  ];

  function orders() {
    var list = store.orders();
    if (!list.length) {
      return ui.empty({
        icon: "box", title: "Aucune commande simulée",
        text: "Les commandes confirmées dans le parcours de démonstration apparaîtront ici, avec leur suivi.",
        action: '<a class="btn btn--primary" href="#/catalogue">Voir le catalogue</a>'
      });
    }
    return ui.notice({ type: "info", html: "Ces commandes sont simulées et enregistrées uniquement dans ce navigateur. Les étapes de suivi réelles seront affichées ici une fois la vente activée." }) +
      list.map(function (o, index) {
        var count = o.items.reduce(function (n, i) { return n + i.qty; }, 0);
        return '<details class="order"' + (index === 0 ? " open" : "") + ">" +
          "<summary>" +
            '<span class="order__id">' + esc(o.id) + "</span>" +
            "<span>" + esc(utils.date(o.createdAt)) + "</span>" +
            '<span class="tag tag--demo">' + esc(o.status) + "</span>" +
            "<strong>" + utils.price(o.total) + "</strong>" +
          "</summary>" +
          '<div class="order__body">' +
            '<ul aria-label="Articles de la commande ' + esc(o.id) + '">' + o.items.map(function (i) {
              return '<li><span><a href="#/produit/' + encodeURIComponent(i.slug) + '">' + esc(i.name) + "</a> — " + esc(i.format) +
                ' <span class="sku">(' + esc(i.sku) + ")</span></span><span>" + i.qty + " × " + utils.price(i.price) + "</span></li>";
            }).join("") + "</ul>" +
            '<p class="muted" style="margin:14px 0 0">' + utils.plural(count, "article", "articles") + ". Suivi :</p>" +
            '<ol class="timeline" aria-label="Suivi de la commande">' +
              '<li class="is-done">Enregistrée (simulation)</li><li>Préparation — non activée</li><li>Expédition — non activée</li><li>Livraison — non activée</li>' +
            "</ol>" +
          "</div></details>";
      }).join("") +
      '<p style="margin-top:18px"><button type="button" class="btn btn--quiet btn--sm" data-clear-orders>' + ui.icon("trash") + " Effacer les commandes simulées</button></p>";
  }

  function documents() {
    var views = store.viewedLots().map(function (v) {
      var lot = store.lotById(v.lotId);
      return lot ? { lot: lot, at: v.at, found: store.findVariant(lot.variantSku) } : null;
    }).filter(Boolean);
    if (!views.length) {
      return ui.empty({
        icon: "file", title: "Aucun document consulté",
        text: "Les fiches de lot que vous ouvrez depuis une fiche produit ou la page Qualité & COA sont listées ici pour les retrouver facilement.",
        action: '<a class="btn btn--primary" href="#/qualite">Rechercher un lot</a>'
      });
    }
    return '<div class="table-wrap table-wrap--stack"><table class="table table--stack"><caption class="sr-only">Fiches de lot consultées</caption>' +
      '<thead><tr><th scope="col">Lot</th><th scope="col">Référence</th><th scope="col">Document</th><th scope="col">Consulté le</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>' +
      views.map(function (v) {
        return '<tr><td><span class="mono table__main">' + esc(v.lot.lotNumber) + "</span></td>" +
          '<td data-label="Référence">' + (v.found ? esc(v.found.product.name) + " — " + esc(v.found.variant.format) : ui.missing("Référence introuvable")) + "</td>" +
          '<td data-label="Document">' + (store.hasCoa(v.lot) ? '<span class="badge badge--doc">COA disponible</span>' : '<span class="badge badge--nodoc">Document à ajouter</span>') + "</td>" +
          '<td data-label="Consulté le">' + esc(utils.date(v.at)) + "</td>" +
          '<td><div class="table__actions"><a class="btn btn--quiet btn--sm" href="' + utils.buildHash("/qualite", { lot: v.lot.lotNumber }) + '">Ouvrir<span class="sr-only"> la fiche du lot ' + esc(v.lot.lotNumber) + "</span></a></div></td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<p style="margin-top:18px"><button type="button" class="btn btn--quiet btn--sm" data-clear-views>' + ui.icon("trash") + " Effacer l’historique</button></p>";
  }

  function favorites() {
    var list = store.favorites().map(store.productById).filter(Boolean);
    if (!list.length) {
      return ui.empty({
        icon: "heart", title: "Aucun favori",
        text: "Utilisez le cœur d’une carte ou d’une fiche produit pour garder une référence sous la main.",
        action: '<a class="btn btn--primary" href="#/catalogue">Voir le catalogue</a>'
      });
    }
    return '<div class="product-grid">' + list.map(ui.productCard).join("") + "</div>";
  }

  function information() {
    var p = store.profile();
    return '<div class="narrow">' +
      ui.notice({ type: "info", html: "Maquette sans authentification : ces informations restent dans le stockage local de votre navigateur et ne sont envoyées nulle part." }) +
      '<form id="profile-form" novalidate>' +
        ui.field({ label: "Nom", name: "name", value: p.name, attrs: 'autocomplete="name"' }) +
        ui.field({ label: "Organisation", name: "organisation", value: p.organisation, attrs: 'autocomplete="organization"' }) +
        ui.field({ label: "Adresse e-mail", name: "email", type: "email", value: p.email, attrs: 'autocomplete="email"', hint: "Aucun message ne sera envoyé à cette adresse." }) +
        '<button type="submit" class="btn btn--primary">Enregistrer localement</button>' +
      "</form>" +
      '<section class="block" aria-labelledby="acc-todo"><h2 id="acc-todo">À prévoir pour un vrai compte</h2>' +
        ui.todo("Création de compte, connexion sécurisée et réinitialisation du mot de passe.") +
        ui.todo("Carnet d’adresses de livraison et de facturation.") +
        ui.todo("Justificatifs éventuels demandés aux acheteurs professionnels.") +
      "</section></div>";
  }

  var PANELS = { commandes: orders, documents: documents, favoris: favorites, informations: information };

  App.views.account = function (ctx) {
    var tab = PANELS[ctx.params[0]] ? ctx.params[0] : "commandes";
    var counts = {
      commandes: store.orders().length,
      documents: store.viewedLots().length,
      favoris: store.favorites().length
    };

    var html =
      ui.pageHead({
        breadcrumb: [{ label: "Accueil", href: "#/" }, { label: "Espace client" }],
        title: "Espace client",
        lead: "Retrouvez vos commandes, les fiches de lot consultées et vos références favorites.",
        extra: '<p style="margin:14px 0 0">' + ui.demoTag("Maquette — données locales à ce navigateur") + "</p>"
      }) +
      '<div class="page-body"><div class="container">' +
        '<nav class="tabs" aria-label="Rubriques de l’espace client">' + TABS.map(function (t) {
          return '<a class="tab" href="#/compte/' + t.id + '"' + (t.id === tab ? ' aria-current="page"' : "") + ">" + esc(t.label) +
            (counts[t.id] ? '<span class="tab__count">' + counts[t.id] + "</span>" : "") + "</a>";
        }).join("") + "</nav>" +
        '<div id="account-panel">' + PANELS[tab]() + "</div>" +
      "</div></div>";

    return {
      title: "Espace client — " + cfg.brand.name,
      description: "Maquette d’espace client : commandes simulées, documents de lot consultés, favoris et informations du compte.",
      html: html,
      mount: function (root) {
        var panel = root.querySelector("#account-panel");
        panel.addEventListener("click", function (e) {
          if (e.target.closest("[data-clear-orders]")) {
            ui.confirm({ title: "Effacer les commandes simulées ?", message: "L’historique des commandes de démonstration sera supprimé de ce navigateur.", confirmLabel: "Effacer", danger: true })
              .then(function (ok) { if (ok) { store.clearOrders(); App.refresh(); } });
          } else if (e.target.closest("[data-clear-views]")) {
            store.clearViewedLots();
            App.refresh();
          }
        });
        var form = root.querySelector("#profile-form");
        if (form) {
          form.addEventListener("submit", function (e) {
            e.preventDefault();
            var email = form.elements.email.value.trim();
            var errors = {};
            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Saisissez une adresse e-mail valide, par exemple nom@exemple.fr.";
            if (!ui.showErrors(form, errors)) return;
            store.saveProfile({ name: form.elements.name.value.trim(), organisation: form.elements.organisation.value.trim(), email: email });
            ui.toast("Informations enregistrées dans ce navigateur");
          });
        }
      },
      onStoreChange: function (key) {
        // Un favori retiré depuis l'onglet Favoris met la liste à jour.
        if (key === "favorites" && tab === "favoris") App.refresh();
      }
    };
  };
})(window.App);
