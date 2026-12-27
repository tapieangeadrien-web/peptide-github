/* Panier, récapitulatif et confirmation — entièrement simulés (aucun paiement). */
(function (App) {
  "use strict";
  var ui = App.ui, store = App.store, utils = App.utils, art = App.art, cfg = App.config;
  var esc = utils.esc;

  function summary(lines, opts) {
    var total = store.cartTotal();
    var count = lines.reduce(function (n, l) { return n + l.qty; }, 0);
    return '<aside class="summary" aria-labelledby="summary-title">' +
      '<h2 id="summary-title">Récapitulatif</h2>' +
      "<dl>" +
        '<div class="summary__row"><dt>' + utils.plural(count, "article", "articles") + "</dt><dd>" + utils.price(total) + "</dd></div>" +
        '<div class="summary__row"><dt>Livraison</dt><dd>' + ui.missing("Non définie") + "</dd></div>" +
        '<div class="summary__row"><dt>Taxes</dt><dd>' + ui.missing("Non définies") + "</dd></div>" +
        '<div class="summary__row summary__row--total"><dt>Total de démonstration</dt><dd>' + utils.price(total) + "</dd></div>" +
      "</dl>" + opts.actions + "</aside>";
  }

  /* ---------- Panier ---------- */
  App.views.cart = function () {
    function body() {
      var lines = store.cartLines();
      if (!lines.length) {
        return ui.empty({
          icon: "cart", title: "Votre panier est vide",
          text: "Ajoutez une référence depuis le catalogue pour tester le parcours de commande simulé.",
          action: '<a class="btn btn--primary" href="#/catalogue">Voir le catalogue</a>'
        });
      }
      return ui.demoNotice() + '<div class="cart-layout"><div><ul aria-label="Articles du panier">' +
        lines.map(function (l) {
          var href = utils.buildHash("/produit/" + l.product.slug, { format: l.sku });
          var max = Math.max(1, l.stock.quantity);
          var over = l.stock.quantity < l.qty;
          return '<li class="cart-line">' +
            '<a class="cart-line__media" href="' + href + '" tabindex="-1" aria-hidden="true">' + art.vial(l.product, { w: 200, h: 200, variant: l.variant }) + "</a>" +
            "<div>" +
              '<h2><a href="' + href + '">' + esc(l.product.name) + "</a></h2>" +
              "<p>Format " + esc(l.variant.format) + '</p><p class="sku">Réf. ' + esc(l.sku) + "</p>" +
              '<div class="cart-line__controls" data-sku="' + esc(l.sku) + '">' +
                ui.stepper({ value: Math.min(l.qty, max), min: 1, max: max, label: "Quantité pour " + l.product.name + ", format " + l.variant.format, fid: "qty-" + l.sku }) +
                '<button type="button" class="btn btn--quiet btn--sm" data-remove data-fid="rm-' + esc(l.sku) + '">' + ui.icon("trash") + ' Retirer<span class="sr-only"> ' + esc(l.product.name) + "</span></button>" +
              "</div>" +
              (over ? '<p class="cart-line__warn">' + (l.stock.quantity <= 0 ? "Ce format est désormais épuisé : retirez-le pour continuer." : "Stock disponible : " + l.stock.quantity + ". Ajustez la quantité.") + "</p>" : "") +
            "</div>" +
            '<p class="cart-line__total">' + utils.price(l.lineTotal) + '<br><span class="cart-line__unit">' + utils.price(l.variant.price) + " l’unité</span></p>" +
          "</li>";
        }).join("") + "</ul>" +
        '<p style="margin-top:16px"><button type="button" class="btn btn--quiet btn--sm" data-clear-cart>Vider le panier</button></p></div>' +
        summary(lines, {
          actions: (lines.some(function (l) { return l.stock.quantity < l.qty; })
            ? '<button class="btn btn--primary btn--block" disabled>Corrigez les quantités pour continuer</button>'
            : '<a class="btn btn--primary btn--block" href="#/commande">Poursuivre (simulation) ' + ui.icon("arrow") + "</a>") +
            '<a class="btn btn--ghost btn--block" href="#/catalogue">Continuer la visite</a>' +
            '<p class="muted" style="font-size:.84rem;margin:14px 0 0">Prix de démonstration. Aucun paiement ne vous sera demandé.</p>'
        }) + "</div>";
    }

    return {
      title: "Panier — " + cfg.brand.name,
      description: "Panier de démonstration : aucune commande réelle, aucun paiement.",
      html: ui.pageHead({ breadcrumb: [{ label: "Accueil", href: "#/" }, { label: "Panier" }], title: "Panier" }) +
        '<div class="page-body"><div class="container" id="cart-body">' + body() + "</div></div>",
      mount: function (root) {
        var box = root.querySelector("#cart-body");
        function redraw() { ui.rerender(box, body()); }
        function skuOf(node) { var c = node.closest("[data-sku]"); return c ? c.getAttribute("data-sku") : null; }

        box.addEventListener("click", function (e) {
          var step = e.target.closest("[data-step]");
          if (step) {
            var sku = skuOf(step);
            var line = store.cart().filter(function (i) { return i.sku === sku; })[0];
            if (line) { store.setCartQty(sku, line.qty + Number(step.getAttribute("data-step"))); redraw(); }
            return;
          }
          if (e.target.closest("[data-remove]")) {
            store.removeFromCart(skuOf(e.target));
            redraw();
            ui.toast("Article retiré du panier");
            var heading = root.querySelector("h1");
            if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
            return;
          }
          if (e.target.closest("[data-clear-cart]")) {
            ui.confirm({ title: "Vider le panier ?", message: "Tous les articles du panier de démonstration seront retirés.", confirmLabel: "Vider le panier", danger: true })
              .then(function (ok) { if (ok) { store.clearCart(); redraw(); } });
          }
        });
        box.addEventListener("change", function (e) {
          if (e.target.classList.contains("stepper__input")) {
            store.setCartQty(skuOf(e.target), e.target.value);
            redraw();
          }
        });
      }
    };
  };

  /* ---------- Récapitulatif avant confirmation ---------- */
  App.views.checkout = function () {
    var lines = store.cartLines();
    var blocked = lines.some(function (l) { return l.stock.quantity < l.qty; });
    var head = ui.pageHead({
      breadcrumb: [{ label: "Accueil", href: "#/" }, { label: "Panier", href: "#/panier" }, { label: "Confirmation" }],
      title: "Confirmer la commande de démonstration"
    });

    if (!lines.length || blocked) {
      return {
        title: "Commande — " + cfg.brand.name,
        description: "Étape de confirmation simulée.",
        html: head + '<div class="page-body"><div class="container">' + ui.empty({
          icon: "cart",
          title: lines.length ? "Le panier doit être corrigé" : "Rien à confirmer",
          text: lines.length ? "Une quantité dépasse le stock de démonstration disponible." : "Votre panier est vide : ajoutez d’abord une référence.",
          action: '<a class="btn btn--primary" href="' + (lines.length ? "#/panier" : "#/catalogue") + '">' + (lines.length ? "Retour au panier" : "Voir le catalogue") + "</a>"
        }) + "</div></div>"
      };
    }

    var html = head + '<div class="page-body"><div class="container">' +
      ui.demoNotice("En confirmant, vous enregistrez une <strong>commande simulée</strong> dans ce navigateur. Aucune donnée bancaire n’est demandée, rien n’est facturé ni expédié.") +
      '<div class="cart-layout"><div>' +
        '<div class="table-wrap table-wrap--stack"><table class="table table--stack"><caption class="sr-only">Articles à confirmer</caption>' +
          '<thead><tr><th scope="col">Référence</th><th scope="col">Format</th><th scope="col" class="num">Quantité</th><th scope="col" class="num">Prix unitaire</th><th scope="col" class="num">Total</th></tr></thead><tbody>' +
          lines.map(function (l) {
            return '<tr><td><span class="table__main">' + esc(l.product.name) + '</span><span class="table__sub mono">' + esc(l.sku) + "</span></td>" +
              '<td data-label="Format">' + esc(l.variant.format) + "</td>" +
              '<td data-label="Quantité" class="num">' + l.qty + "</td>" +
              '<td data-label="Prix unitaire" class="num">' + utils.price(l.variant.price) + "</td>" +
              '<td data-label="Total" class="num">' + utils.price(l.lineTotal) + "</td></tr>";
          }).join("") + "</tbody></table></div>" +
        '<section class="block" style="margin-top:28px" aria-labelledby="co-next"><h2 id="co-next">Étapes non activées</h2>' +
          ui.todo("Adresse de livraison et de facturation : aucun formulaire dans cette démonstration.") +
          ui.todo("Mode de livraison, frais et délais.") +
          ui.todo("Paiement : aucun prestataire n’est connecté.") +
        "</section>" +
      "</div>" +
      summary(lines, {
        actions: '<form id="checkout-form" novalidate>' +
          '<div class="checkbox"><input type="checkbox" id="co-ack" name="ack" aria-describedby="co-ack-error">' +
          '<label for="co-ack">Je comprends qu’il s’agit d’une démonstration : aucun achat réel n’est effectué.</label></div>' +
          '<p class="field__error" id="co-ack-error" data-error-for="ack"></p>' +
          '<button type="submit" class="btn btn--primary btn--block">Confirmer la commande simulée</button>' +
          '<a class="btn btn--ghost btn--block" href="#/panier">Retour au panier</a></form>'
      }) + "</div></div></div>";

    return {
      title: "Confirmation (démonstration) — " + cfg.brand.name,
      description: "Étape de confirmation simulée : aucun paiement, aucune commande réelle.",
      html: html,
      mount: function (root) {
        var form = root.querySelector("#checkout-form");
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          var ok = ui.showErrors(form, form.elements.ack.checked ? {} : { ack: "Cochez la case pour confirmer que vous avez compris qu’il s’agit d’une démonstration." });
          if (!ok) return;
          var button = form.querySelector('button[type="submit"]');
          button.disabled = true;
          button.innerHTML = '<span class="spinner"></span>Enregistrement…';
          setTimeout(function () {
            var order = store.createDemoOrder();
            location.hash = order ? "#/commande/confirmation/" + encodeURIComponent(order.id) : "#/panier";
          }, 450);
        });
      }
    };
  };

  /* ---------- Confirmation ---------- */
  App.views.confirmation = function (ctx) {
    var order = store.orderById(ctx.params[0]);
    var inner = order
      ? '<div class="confirm-card"><span class="confirm-card__icon">' + ui.icon("check") + "</span>" +
          "<h1>Commande simulée enregistrée</h1>" +
          '<p class="mono" style="font-size:1rem;color:var(--ink)">' + esc(order.id) + "</p>" +
          "<p>" + utils.plural(order.items.reduce(function (n, i) { return n + i.qty; }, 0), "article", "articles") + " · total de démonstration " + utils.price(order.total) + "</p>" +
          ui.demoNotice("Cette commande n’existe que dans votre navigateur. Aucun paiement n’a eu lieu et rien ne sera expédié.") +
          '<p><a class="btn btn--primary" href="#/compte/commandes">Voir dans l’espace client</a><a class="btn btn--ghost" href="#/catalogue">Retour au catalogue</a></p></div>'
      : ui.empty({ icon: "alert", title: "Commande introuvable", text: "Cette commande simulée n’existe pas dans ce navigateur.", action: '<a class="btn btn--primary" href="#/compte/commandes">Mes commandes simulées</a>' });
    return {
      title: "Commande simulée — " + cfg.brand.name,
      description: "Confirmation d’une commande de démonstration.",
      html: '<div class="page-body" style="padding-top:56px"><div class="container">' + inner + "</div></div>"
    };
  };
})(window.App);
