/* Composants d'interface partagés : icônes, en-tête, pied de page, cartes, formulaires. */
(function (App) {
  "use strict";
  var cfg = App.config, utils = App.utils, store = App.store, art = App.art;
  var esc = utils.esc;

  var ICONS = {
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    cart: '<path d="M3 4h2.2l2.3 11h10.4l2-8H6.4"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
    user: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c1.2-3.6 4-5.2 7.5-5.2s6.3 1.6 7.5 5.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    filter: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    file: '<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5v4h4M9.5 12.5h6M9.5 16h6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    alert: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>',
    edit: '<path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z"/><path d="M14 6.5l3.5 3.5"/>',
    layers: '<path d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path d="M3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5"/>',
    box: '<path d="M4 8l8-4 8 4v8.5l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8.5"/>',
    download: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 19.5h14"/>',
    refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>'
  };

  var ui = {
    icon: function (name, cls) {
      return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + "</svg>";
    },

    /* ---------- Étiquettes ---------- */
    demoTag: function (text) {
      return '<span class="tag tag--demo">' + esc(text || "Données de démonstration") + "</span>";
    },
    statusBadge: function (status) {
      return '<span class="badge badge--' + status + '">' + esc(store.STATUS[status].label) + "</span>";
    },
    /** Champ réel manquant : affiché tel quel plutôt qu'inventé. */
    todo: function (text) {
      return '<p class="todo"><span class="todo__tag">À compléter</span><span>' + esc(text) + "</span></p>";
    },
    missing: function (text) {
      return '<span class="missing">' + esc(text || "À compléter") + "</span>";
    },
    notice: function (opts) {
      return '<div class="notice notice--' + (opts.type || "info") + '"' + (opts.role ? ' role="' + opts.role + '"' : "") + ">" +
        ui.icon(opts.type === "warn" ? "alert" : "info") +
        "<div>" + (opts.title ? "<strong>" + esc(opts.title) + "</strong> " : "") + opts.html + "</div></div>";
    },
    demoNotice: function (html) {
      return ui.notice({ type: "warn", title: "Démonstration — aucun achat réel.", html: html || "Panier et commande sont simulés : aucun paiement, aucune expédition." });
    },
    empty: function (opts) {
      return '<div class="empty">' + ui.icon(opts.icon || "box", "empty__icon") +
        "<h2>" + esc(opts.title) + "</h2><p>" + esc(opts.text) + "</p>" + (opts.action || "") + "</div>";
    },
    breadcrumb: function (items) {
      return '<nav class="breadcrumb" aria-label="Fil d’Ariane"><ol>' + items.map(function (item, i) {
        var last = i === items.length - 1;
        return "<li>" + (last || !item.href
          ? '<span aria-current="page">' + esc(item.label) + "</span>"
          : '<a href="' + item.href + '">' + esc(item.label) + "</a>") + "</li>";
      }).join("") + "</ol></nav>";
    },
    pageHead: function (opts) {
      return '<header class="page-head' + (opts.cls ? " " + opts.cls : "") + '"><div class="container">' +
        (opts.breadcrumb ? ui.breadcrumb(opts.breadcrumb) : "") +
        (opts.eyebrow ? '<p class="eyebrow">' + esc(opts.eyebrow) + "</p>" : "") +
        "<h1>" + esc(opts.title) + "</h1>" +
        (opts.lead ? '<p class="lead">' + esc(opts.lead) + "</p>" : "") +
        (opts.extra || "") + "</div></header>";
    },

    /* ---------- Carte produit ---------- */
    favButton: function (product) {
      var on = store.isFavorite(product.id);
      return '<button type="button" class="fav' + (on ? " is-on" : "") + '" data-fav="' + esc(product.id) + '" aria-pressed="' + on + '"' +
        ' aria-label="' + (on ? "Retirer des favoris : " : "Ajouter aux favoris : ") + esc(product.name) + '">' + ui.icon("heart") + "</button>";
    },
    productCard: function (product) {
      var cat = store.category(product.category);
      var status = store.productStatus(product);
      var href = "#/produit/" + encodeURIComponent(product.slug);
      return '<article class="card product-card">' +
        '<a class="product-card__media" href="' + href + '" tabindex="-1" aria-hidden="true">' + art.vial(product) + "</a>" +
        ui.favButton(product) +
        '<div class="product-card__body">' +
          '<p class="eyebrow">' + esc(cat ? cat.name : "Catalogue") + "</p>" +
          '<h3 class="product-card__title"><a href="' + href + '">' + esc(product.name) + "</a></h3>" +
          '<p class="sku">Réf. ' + esc(product.sku) + "</p>" +
          (store.universeOf(product) === "recherche" ? '<p class="product-card__usage"><span class="product-card__usage-label">Usage : </span>recherche uniquement</p>' : "") +
          '<ul class="product-card__formats" aria-label="Formats">' + product.variants.slice(0, 4).map(function (v) {
            var out = store.variantStock(v.sku).quantity <= 0;
            return '<li><a class="format-btn' + (out ? " format-btn--out" : "") + '" href="' + utils.buildHash("/produit/" + product.slug, { format: v.sku }) + '">' +
              '<span class="format-btn__format">' + esc(v.format) + "</span>" +
              '<span class="format-btn__price">' + utils.price(v.price) + (out ? '<span class="sr-only"> · épuisé</span>' : "") + "</span></a></li>";
          }).join("") +
          // Au-delà de 4 formats : un bouton « +N » qui ouvre la fiche (carte plus compacte).
          (product.variants.length > 4 ? '<li><a class="format-btn format-btn--more" href="' + href + '">+' + (product.variants.length - 4) +
            '<span class="sr-only"> autres formats</span></a></li>' : "") + "</ul>" +
          '<p class="product-card__doc">' + (store.productHasCoa(product)
            ? '<span class="badge badge--doc">Certificat d’analyse disponible</span>'
            : '<span class="badge badge--nodoc">Certificat à ajouter</span>') + "</p>" +
          '<div class="product-card__foot">' +
            '<p class="price">' + (product.variants.length > 1 ? '<span class="price__from">À partir de</span> ' : "") + utils.price(store.fromPrice(product)) + "</p>" +
            ui.statusBadge(status) +
          "</div>" +
          '<a class="btn btn--ghost btn--block" href="' + href + '">Voir la fiche<span class="sr-only"> : ' + esc(product.name) + "</span></a>" +
        "</div></article>";
    },
    skeletonCards: function (n) {
      var html = "";
      for (var i = 0; i < n; i++) {
        html += '<div class="card product-card skeleton" aria-hidden="true"><div class="skeleton__media"></div><div class="product-card__body"><div class="skeleton__line" style="width:40%"></div><div class="skeleton__line" style="width:80%"></div><div class="skeleton__line" style="width:55%"></div></div></div>';
      }
      return html;
    },

    /* ---------- Formulaires ---------- */
    field: function (opts) {
      var id = opts.id || "f-" + opts.name;
      var describedBy = [];
      if (opts.hint) describedBy.push(id + "-hint");
      describedBy.push(id + "-error");
      var common = ' id="' + id + '" name="' + opts.name + '"' + (opts.required ? ' required aria-required="true"' : "") +
        ' aria-describedby="' + describedBy.join(" ") + '"' + (opts.attrs ? " " + opts.attrs : "");
      var control;
      if (opts.type === "textarea") {
        control = '<textarea class="input" rows="' + (opts.rows || 4) + '"' + common + ">" + esc(opts.value) + "</textarea>";
      } else if (opts.type === "select") {
        control = '<select class="input"' + common + ">" + opts.options + "</select>";
      } else {
        control = '<input class="input" type="' + (opts.type || "text") + '" value="' + esc(opts.value) + '"' + common + ">";
      }
      return '<div class="field' + (opts.cls ? " " + opts.cls : "") + '"' + (opts.wrapId ? ' id="' + opts.wrapId + '"' : "") + ">" +
        '<label for="' + id + '">' + esc(opts.label) + (opts.required ? ' <span class="field__req" aria-hidden="true">*</span>' : (opts.plain ? "" : ' <span class="field__opt">(facultatif)</span>')) + "</label>" +
        control +
        (opts.hint ? '<p class="field__hint" id="' + id + '-hint">' + esc(opts.hint) + "</p>" : "") +
        '<p class="field__error" id="' + id + '-error" data-error-for="' + opts.name + '"></p></div>';
    },
    /** Affiche les erreurs { nomDuChamp: message } et place le focus sur la première. */
    showErrors: function (form, errors) {
      var first = null;
      form.querySelectorAll("[data-error-for]").forEach(function (node) {
        var name = node.getAttribute("data-error-for");
        var input = form.querySelector('[name="' + name + '"]');
        var message = errors[name] || "";
        node.textContent = message;
        if (input) {
          if (message) { input.setAttribute("aria-invalid", "true"); if (!first) first = input; }
          else input.removeAttribute("aria-invalid");
        }
      });
      if (first) first.focus();
      return !first;
    },
    stepper: function (opts) {
      var min = opts.min || 1;
      return '<div class="stepper">' +
        '<button type="button" class="stepper__btn" data-step="-1" data-fid="' + opts.fid + '-minus" aria-label="Diminuer la quantité"' + (opts.value <= min || opts.disabled ? " disabled" : "") + ">" + ui.icon("minus") + "</button>" +
        '<input class="stepper__input" type="number" inputmode="numeric" min="' + min + '" max="' + opts.max + '" value="' + opts.value + '" aria-label="' + esc(opts.label) + '" data-fid="' + opts.fid + '"' + (opts.disabled ? " disabled" : "") + ">" +
        '<button type="button" class="stepper__btn" data-step="1" data-fid="' + opts.fid + '-plus" aria-label="Augmenter la quantité"' + (opts.value >= opts.max || opts.disabled ? " disabled" : "") + ">" + ui.icon("plus") + "</button>" +
        "</div>";
    },

    /** Remplace le contenu d'une zone en conservant le focus clavier (attribut data-fid). */
    rerender: function (node, html) {
      var active = document.activeElement;
      var fid = active && node.contains(active) ? active.getAttribute("data-fid") : null;
      node.innerHTML = html;
      if (fid) {
        var target = node.querySelector('[data-fid="' + fid + '"]');
        if (target && target.disabled) target = node.querySelector('[data-fid="' + fid.replace(/-(minus|plus)$/, "") + '"]');
        if (target) target.focus({ preventScroll: true });
      }
    },

    /* ---------- Messages ---------- */
    toast: function (message, opts) {
      opts = opts || {};
      var host = document.getElementById("toasts");
      var node = document.createElement("div");
      node.className = "toast toast--" + (opts.type || "ok");
      node.innerHTML = ui.icon(opts.type === "error" ? "alert" : "check") + "<span>" + esc(message) + "</span>" +
        (opts.href ? ' <a href="' + opts.href + '">' + esc(opts.linkLabel || "Voir") + "</a>" : "");
      host.appendChild(node);
      setTimeout(function () { node.classList.add("is-leaving"); }, 4200);
      setTimeout(function () { node.remove(); }, 4700);
    },
    /** Boîte de confirmation accessible ; renvoie une promesse (true si confirmé). */
    confirm: function (opts) {
      return new Promise(function (resolve) {
        var dialog = document.createElement("dialog");
        dialog.className = "dialog dialog--confirm";
        dialog.setAttribute("aria-labelledby", "confirm-title");
        dialog.innerHTML = '<form method="dialog"><h2 id="confirm-title">' + esc(opts.title) + "</h2><p>" + esc(opts.message) + "</p>" +
          '<div class="dialog__actions"><button class="btn btn--ghost" value="cancel">Annuler</button>' +
          '<button class="btn ' + (opts.danger ? "btn--danger" : "btn--primary") + '" value="ok">' + esc(opts.confirmLabel || "Confirmer") + "</button></div></form>";
        document.body.appendChild(dialog);
        dialog.addEventListener("close", function () {
          resolve(dialog.returnValue === "ok");
          dialog.remove();
        });
        dialog.showModal();
      });
    },

    /* ---------- Avertissement « recherche uniquement » (première visite) ---------- */
    researchNotice: function () {
      var n = cfg.researchNotice;
      if (!n || !n.afficher || !window.HTMLDialogElement) return;
      var key = cfg.storagePrefix + "avertissement-recherche";
      var days = Number(n.joursAvantRedemande) || 30;
      try {
        var seen = Number(window.localStorage.getItem(key));
        if (seen && Date.now() - seen < days * 864e5) return;
      } catch (err) { /* stockage indisponible : on affiche l'avertissement */ }

      var checks = n.confirmations || (n.confirmation ? [n.confirmation] : []);
      var dialog = document.createElement("dialog");
      dialog.className = "dialog dialog--notice";
      dialog.setAttribute("aria-labelledby", "notice-title");
      dialog.setAttribute("aria-describedby", "notice-text");
      dialog.innerHTML =
        '<form method="dialog">' +
          '<div class="notice__icon" aria-hidden="true">' + ui.icon("alert") + "</div>" +
          '<h2 id="notice-title">' + esc(n.titre) + "</h2>" +
          '<div id="notice-text">' + (n.texte || []).map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div>" +
          '<div class="notice__checks">' + checks.map(function (t, i) {
            return '<label class="notice__check"><input type="checkbox" class="notice__box" id="notice-ok-' + i + '"> <span>' + esc(t) + "</span></label>";
          }).join("") + "</div>" +
          '<div class="dialog__actions">' +
            '<button type="button" class="btn btn--ghost" id="notice-leave">' + esc(n.boutonQuitter || "Quitter") + "</button>" +
            '<button class="btn btn--primary" value="ok" id="notice-enter" disabled>' + esc(n.boutonEntrer || "Entrer") + "</button>" +
          "</div>" +
        "</form>";
      document.body.appendChild(dialog);
      var boxes = Array.prototype.slice.call(dialog.querySelectorAll(".notice__box"));
      var enter = dialog.querySelector("#notice-enter");
      function update() { enter.disabled = !boxes.every(function (b) { return b.checked; }); }
      boxes.forEach(function (b) { b.addEventListener("change", update); });
      update();
      // Échap ne ferme pas : il faut choisir « Entrer » ou « Quitter ».
      dialog.addEventListener("cancel", function (e) { e.preventDefault(); });
      dialog.querySelector("#notice-leave").addEventListener("click", function () {
        window.location.href = utils.safeUrl(n.adresseQuitter) ? n.adresseQuitter : "https://www.google.com";
      });
      dialog.addEventListener("close", function () {
        if (dialog.returnValue !== "ok") return;
        try { window.localStorage.setItem(key, String(Date.now())); } catch (err) { /* rien */ }
        dialog.remove();
      });
      dialog.showModal();
      (boxes[0] || enter).focus();
    },

    /* ---------- En-tête et pied de page ---------- */
    NAV: [
      { href: "#/catalogue", label: "Catalogue", match: /^\/(catalogue|produit)/ },
      { href: "#/qualite", label: "Qualité & COA", match: /^\/qualite/ },
      { href: "#/a-propos", label: "À propos", match: /^\/a-propos/ },
      { href: "#/aide", label: "Aide", match: /^\/(aide|contact|livraison|retours)/ }
    ],

    // Logo Peptigen : molécule (gris + bleu) et nom en deux couleurs.
    LOGO_MARK: '<svg viewBox="0 0 44 32" class="logo__mark" aria-hidden="true" focusable="false"><defs><linearGradient id="pg-o" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8D99A6"/><stop offset=".55" stop-color="#8D99A6" stop-opacity=".35"/><stop offset="1" stop-color="#1A86F0"/></linearGradient></defs><path d="M12.65 25.66 A20.0 6.8 -22 1 1 39.21 7.90" fill="none" stroke="url(#pg-o)" stroke-width="1.6" stroke-linecap="round"/><path d="M20.30 12.40 L13.20 8.30 L6.10 12.40 L6.10 20.60 L13.20 24.70" fill="none" stroke="#8D99A6" stroke-width="1.7" stroke-linejoin="round"/><path d="M13.20 24.70 L20.30 20.60 L20.30 12.40 L27.40 8.30 L34.50 12.40 L34.50 20.60 L27.40 24.70" fill="none" stroke="#1A86F0" stroke-width="1.7" stroke-linejoin="round"/><path d="M27.40 24.70 L20.30 20.60" fill="none" stroke="#1A86F0" stroke-width="1.7"/><circle cx="13.20" cy="8.30" r="2.3" fill="#8D99A6"/><circle cx="13.20" cy="24.70" r="1.8" fill="#8D99A6"/><circle cx="6.10" cy="20.60" r="1.8" fill="#8D99A6"/><circle cx="6.10" cy="12.40" r="1.8" fill="#8D99A6"/><circle cx="27.40" cy="8.30" r="2.3" fill="#1A86F0"/><circle cx="34.50" cy="12.40" r="1.9" fill="#1A86F0"/><circle cx="34.50" cy="20.60" r="1.9" fill="#1A86F0"/><circle cx="27.40" cy="24.70" r="1.9" fill="#1A86F0"/><circle cx="20.30" cy="20.60" r="1.9" fill="#1A86F0"/><circle cx="20.30" cy="12.40" r="1.9" fill="#1A86F0"/></svg>',
    LOGO_MARK_DARK: '<svg viewBox="0 0 44 32" class="logo__mark" aria-hidden="true" focusable="false"><defs><linearGradient id="pg-o2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#D5DCE3"/><stop offset=".55" stop-color="#D5DCE3" stop-opacity=".35"/><stop offset="1" stop-color="#2A9BFF"/></linearGradient></defs><path d="M12.65 25.66 A20.0 6.8 -22 1 1 39.21 7.90" fill="none" stroke="url(#pg-o2)" stroke-width="1.6" stroke-linecap="round"/><path d="M20.30 12.40 L13.20 8.30 L6.10 12.40 L6.10 20.60 L13.20 24.70" fill="none" stroke="#D5DCE3" stroke-width="1.7" stroke-linejoin="round"/><path d="M13.20 24.70 L20.30 20.60 L20.30 12.40 L27.40 8.30 L34.50 12.40 L34.50 20.60 L27.40 24.70" fill="none" stroke="#2A9BFF" stroke-width="1.7" stroke-linejoin="round"/><path d="M27.40 24.70 L20.30 20.60" fill="none" stroke="#2A9BFF" stroke-width="1.7"/><circle cx="13.20" cy="8.30" r="2.3" fill="#D5DCE3"/><circle cx="13.20" cy="24.70" r="1.8" fill="#D5DCE3"/><circle cx="6.10" cy="20.60" r="1.8" fill="#D5DCE3"/><circle cx="6.10" cy="12.40" r="1.8" fill="#D5DCE3"/><circle cx="27.40" cy="8.30" r="2.3" fill="#2A9BFF"/><circle cx="34.50" cy="12.40" r="1.9" fill="#2A9BFF"/><circle cx="34.50" cy="20.60" r="1.9" fill="#2A9BFF"/><circle cx="27.40" cy="24.70" r="1.9" fill="#2A9BFF"/><circle cx="20.30" cy="20.60" r="1.9" fill="#2A9BFF"/><circle cx="20.30" cy="12.40" r="1.9" fill="#2A9BFF"/></svg>',
    logoWord: function () {
      var l = cfg.brand.logo;
      if (!l) return '<span class="logo__text">' + esc(cfg.brand.name) + "</span>";
      return '<span class="logo__word" aria-hidden="true"><span class="logo__start">' + esc(l.start) + '</span><span class="logo__end">' + esc(l.end) + "</span></span>";
    },

    renderChrome: function () {
      document.getElementById("demo-strip").innerHTML =
        '<p class="demo-strip"><strong>Site de démonstration</strong> — catalogue, prix et stocks fictifs. Aucun achat réel, aucun paiement.</p>';

      document.getElementById("site-header").innerHTML =
        '<div class="container site-header__bar">' +
          '<a class="logo" href="#/" aria-label="' + esc(cfg.brand.name) + ' — accueil">' +
            ui.LOGO_MARK +
            ui.logoWord() + "</a>" +
          '<button type="button" class="icon-btn nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="site-nav">' + ui.icon("menu") + '<span class="sr-only">Menu</span></button>' +
          '<div class="site-nav" id="site-nav">' +
            '<nav aria-label="Navigation principale"><ul>' +
              ui.NAV.map(function (item) { return '<li><a href="' + item.href + '" data-nav>' + esc(item.label) + "</a></li>"; }).join("") +
            "</ul>" +
            // Collections : visibles dans le menu du téléphone, pour y aller en un geste.
            (function () {
              var cols = (App.data.collectionMenu || []).map(function (id) { return store.category(id); })
                .filter(function (c) { return c && store.productsInCategory(c.id).length > 0; });
              if (!cols.length) return "";
              return '<p class="site-nav__label">Collections</p><ul class="site-nav__collections">' + cols.map(function (c) {
                return '<li><a href="' + utils.buildHash("/catalogue", { cat: c.id }) + '">' + esc(c.name) + "</a></li>";
              }).join("") + "</ul>";
            })() +
            "</nav>" +
            '<form class="search" id="site-search" role="search" action="#/catalogue">' +
              '<label class="sr-only" for="site-search-input">Rechercher une référence</label>' +
              '<input class="input search__input" id="site-search-input" type="search" name="q" placeholder="Nom, référence, format…" autocomplete="off">' +
              '<button class="search__btn" type="submit" aria-label="Lancer la recherche">' + ui.icon("search") + "</button>" +
            "</form>" +
          "</div>" +
          '<div class="site-header__tools">' +
            '<a class="icon-btn" href="#/compte" aria-label="Espace client">' + ui.icon("user") + "</a>" +
            '<a class="icon-btn cart-link" href="#/panier" id="cart-link">' + ui.icon("cart") + '<span class="cart-link__count" id="cart-count" aria-hidden="true"></span><span class="sr-only" id="cart-label">Panier</span></a>' +
          "</div>" +
        "</div>";

      var year = new Date().getFullYear();
      document.getElementById("site-footer").innerHTML =
        '<div class="container site-footer__grid">' +
          '<div class="site-footer__brand"><p class="logo logo--footer">' + ui.LOGO_MARK_DARK + ui.logoWord() + "</p>" +
            "<p>" + esc(cfg.brand.baseline) + ".</p>" +
            '<p class="site-footer__note">Nom provisoire. Ce site est une maquette : il ne constitue ni une offre de vente, ni un conseil.</p></div>' +
          ui.footerCol("Boutique", [["#/catalogue", "Catalogue"], ["#/qualite", "Qualité & COA"], ["#/panier", "Panier"], ["#/compte", "Espace client"]]) +
          ui.footerCol("Informations", [["#/a-propos", "À propos"], ["#/aide", "Aide & FAQ"], ["#/contact", "Contact"], ["#/livraison", "Livraison"], ["#/retours", "Retours"]]) +
          ui.footerCol("Cadre légal", [["#/conditions", "Conditions de vente"], ["#/confidentialite", "Confidentialité"], ["#/mentions-legales", "Mentions légales"], ["#/admin", "Administration (démo)"]]) +
        "</div>" +
        '<div class="container site-footer__bottom"><p>© ' + year + " " + esc(cfg.brand.name) + " — démonstration. Les pages légales contiennent des champs à compléter. " +
          '<button type="button" class="intro-replay" data-intro>Revoir l’intro</button></p></div>';

      // Menu mobile
      var toggle = document.getElementById("nav-toggle");
      var nav = document.getElementById("site-nav");
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.focus();
        }
      });

      // Recherche : renvoie vers le catalogue filtré
      document.getElementById("site-search").addEventListener("submit", function (e) {
        e.preventDefault();
        var q = document.getElementById("site-search-input").value.trim();
        var target = utils.buildHash("/catalogue", { q: q });
        if (location.hash === target) window.dispatchEvent(new HashChangeEvent("hashchange"));
        else location.hash = target;
      });

      ui.updateCartCount();
    },
    footerCol: function (title, links) {
      return '<nav class="site-footer__col" aria-label="' + esc(title) + '"><h2>' + esc(title) + "</h2><ul>" +
        links.map(function (l) { return '<li><a href="' + l[0] + '">' + esc(l[1]) + "</a></li>"; }).join("") + "</ul></nav>";
    },
    /** Met à jour la navigation après un changement de page. */
    syncChrome: function (path, query) {
      document.querySelectorAll("[data-nav]").forEach(function (link, i) {
        if (ui.NAV[i].match.test(path)) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
      var nav = document.getElementById("site-nav");
      nav.classList.remove("is-open");
      document.getElementById("nav-toggle").setAttribute("aria-expanded", "false");
      document.getElementById("site-search-input").value = path === "/catalogue" ? (query.q || "") : "";
      var cart = document.getElementById("cart-link");
      if (path === "/panier") cart.setAttribute("aria-current", "page"); else cart.removeAttribute("aria-current");
    },
    updateCartCount: function () {
      var count = store.cartCount();
      var badge = document.getElementById("cart-count");
      if (!badge) return;
      badge.textContent = count > 0 ? String(count) : "";
      badge.hidden = count === 0;
      document.getElementById("cart-label").textContent = count > 0
        ? "Panier, " + utils.plural(count, "article", "articles")
        : "Panier, vide";
    }
  };

  App.ui = ui;
})(window.App);
