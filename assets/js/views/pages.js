/* Pages d'information : Qualité & COA, Aide, Contact, pages de politique, page introuvable. */
(function (App) {
  "use strict";
  var ui = App.ui, store = App.store, utils = App.utils, cfg = App.config;
  var esc = utils.esc;

  var INFO_LINKS = [
    ["#/aide", "Aide & FAQ"], ["#/contact", "Contact"], ["#/livraison", "Livraison"], ["#/retours", "Retours"],
    ["#/conditions", "Conditions de vente"], ["#/confidentialite", "Confidentialité"], ["#/mentions-legales", "Mentions légales"]
  ];

  function aside(current) {
    return '<aside class="aside-card" aria-labelledby="aside-title"><h2 id="aside-title">Informations</h2><ul>' +
      INFO_LINKS.map(function (l) {
        return "<li>" + (l[0] === "#" + current ? '<span aria-current="page"><strong>' + esc(l[1]) + "</strong></span>" : '<a href="' + l[0] + '">' + esc(l[1]) + "</a>") + "</li>";
      }).join("") + "</ul></aside>";
  }

  /* ---------- Pages de contenu (À propos, Livraison, Retours, …) ---------- */
  App.views.page = function (ctx) {
    var key = ctx.path.slice(1);
    var page = App.data.pages[key];
    var todoCount = 0;
    var body = page.sections.map(function (s) {
      todoCount += (s.todos || []).length;
      return "<h2>" + esc(s.h) + "</h2>" +
        (s.body || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
        (s.todos || []).map(ui.todo).join("");
    }).join("");

    return {
      title: page.title + " — " + cfg.brand.name,
      description: page.description,
      html: ui.pageHead({ breadcrumb: [{ label: "Accueil", href: "#/" }, { label: page.title }], title: page.title, lead: page.lead }) +
        '<div class="page-body"><div class="container info-grid"><div class="prose">' +
          (todoCount ? ui.notice({ type: "info", html: "Cette page est une structure : " + utils.plural(todoCount, "champ reste", "champs restent") + " à compléter avec les informations réelles du propriétaire." }) : "") +
          body + "</div>" + aside(ctx.path) + "</div></div>"
    };
  };

  /* ---------- Aide & FAQ ---------- */
  App.views.help = function () {
    return {
      title: "Aide & FAQ — " + cfg.brand.name,
      description: "Questions fréquentes sur la démonstration, la livraison, les documents qualité et le compte.",
      html: ui.pageHead({ breadcrumb: [{ label: "Accueil", href: "#/" }, { label: "Aide" }], title: "Aide & questions fréquentes", lead: "Les réponses qui dépendent de décisions non encore prises sont signalées « À compléter »." }) +
        '<div class="page-body"><div class="container info-grid"><div class="faq">' +
          App.data.faq.map(function (group) {
            return '<h2 class="faq__group">' + esc(group.group) + "</h2>" + App.views.faqItems(group.items);
          }).join("") +
          '<p style="margin-top:32px">Une autre question ? <a href="#/contact">Écrire via le formulaire de contact</a>.</p>' +
        "</div>" + aside("/aide") + "</div></div>"
    };
  };

  /* ---------- Contact ---------- */
  App.views.contact = function () {
    var c = cfg.contact;
    var html =
      ui.pageHead({ breadcrumb: [{ label: "Accueil", href: "#/" }, { label: "Contact" }], title: "Contact", lead: "Le formulaire ci-dessous fonctionne en démonstration : il vérifie la saisie mais n’envoie aucun message." }) +
      '<div class="page-body"><div class="container info-grid"><div class="narrow">' +
        '<div id="contact-result" role="status" aria-live="polite"></div>' +
        '<form id="contact-form" novalidate>' +
          ui.field({ label: "Nom", name: "name", required: true, attrs: 'autocomplete="name"' }) +
          ui.field({ label: "Adresse e-mail", name: "email", type: "email", required: true, attrs: 'autocomplete="email"' }) +
          ui.field({ label: "Sujet", name: "subject", type: "select", required: true, options: '<option value="">Choisir…</option><option>Question sur une référence</option><option>Documents de lot</option><option>Commande et livraison</option><option>Autre demande</option>' }) +
          ui.field({ label: "Message", name: "message", type: "textarea", rows: 6, required: true, hint: "Le site ne répond à aucune question médicale ou d’usage." }) +
          '<button type="submit" class="btn btn--primary">Envoyer (simulation)</button>' +
        "</form>" +
        '<section class="block" aria-labelledby="coord-title"><h2 id="coord-title">Coordonnées</h2><dl class="deflist">' +
          "<dt>E-mail</dt><dd>" + (c.email ? esc(c.email) : ui.missing()) + "</dd>" +
          "<dt>Téléphone</dt><dd>" + (c.phone ? esc(c.phone) : ui.missing()) + "</dd>" +
          "<dt>Horaires</dt><dd>" + (c.hours ? esc(c.hours) : ui.missing()) + "</dd>" +
          "<dt>Adresse</dt><dd>" + (cfg.company.address ? esc(cfg.company.address) : ui.missing()) + "</dd>" +
        "</dl></section>" +
      "</div>" + aside("/contact") + "</div></div>";

    return {
      title: "Contact — " + cfg.brand.name,
      description: "Formulaire de contact de démonstration et coordonnées à compléter.",
      html: html,
      mount: function (root) {
        var form = root.querySelector("#contact-form");
        var result = root.querySelector("#contact-result");
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          var v = function (name) { return form.elements[name].value.trim(); };
          var errors = {};
          if (!v("name")) errors.name = "Indiquez votre nom.";
          if (!v("email")) errors.email = "Indiquez votre adresse e-mail.";
          else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) errors.email = "Saisissez une adresse e-mail valide, par exemple nom@exemple.fr.";
          if (!v("subject")) errors.subject = "Choisissez un sujet.";
          if (v("message").length < 10) errors.message = "Écrivez un message d’au moins 10 caractères.";
          result.innerHTML = "";
          if (!ui.showErrors(form, errors)) return;
          form.reset();
          result.innerHTML = ui.notice({ type: "warn", title: "Démonstration — message non envoyé.", html: "Votre saisie est valide, mais aucun service d’envoi n’est connecté : rien n’a été transmis ni conservé." });
          result.scrollIntoView({ block: "nearest" });
        });
      }
    };
  };

  /* ---------- Qualité & COA ---------- */
  App.views.quality = function (ctx) {
    var initial = (ctx.query.lot || "").trim();

    function registry() {
      var lots = store.lots().slice().sort(function (a, b) { return String(b.receivedAt).localeCompare(String(a.receivedAt)); });
      if (!lots.length) return '<p class="muted">Aucun lot n’est enregistré.</p>';
      return '<div class="table-wrap table-wrap--stack"><table class="table table--stack"><caption class="sr-only">Registre des lots</caption>' +
        '<thead><tr><th scope="col">Lot</th><th scope="col">Référence</th><th scope="col">Réception</th><th scope="col">Document</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>' +
        lots.map(function (lot) {
          var found = store.findVariant(lot.variantSku);
          return '<tr><td><span class="mono table__main">' + esc(lot.lotNumber) + "</span></td>" +
            '<td data-label="Référence">' + (found ? esc(found.product.name) + " — " + esc(found.variant.format) : ui.missing("Référence introuvable")) + "</td>" +
            '<td data-label="Réception">' + (esc(utils.date(lot.receivedAt)) || "—") + "</td>" +
            '<td data-label="Document">' + (store.hasCoa(lot) ? '<span class="badge badge--doc">COA disponible</span>' : '<span class="badge badge--nodoc">Document à ajouter</span>') + "</td>" +
            '<td><div class="table__actions"><button type="button" class="btn btn--quiet btn--sm" data-lot="' + esc(lot.lotNumber) + '">Voir<span class="sr-only"> la fiche du lot ' + esc(lot.lotNumber) + "</span></button></div></td></tr>";
        }).join("") + "</tbody></table></div>";
    }

    var html =
      ui.pageHead({
        breadcrumb: [{ label: "Accueil", href: "#/" }, { label: "Qualité & COA" }],
        title: "Qualité & documents de lot",
        lead: "Chaque format vendu est rattaché à un numéro de lot. Lorsqu’un certificat d’analyse (COA) a été fourni pour ce lot, il est consultable ici et sur la fiche produit."
      }) +
      '<div class="page-body"><div class="container">' +
        '<section aria-labelledby="lookup-title"><h2 id="lookup-title">Rechercher un numéro de lot</h2>' +
          '<form class="lookup" id="lot-lookup" novalidate>' +
            ui.field({ label: "Numéro de lot", name: "lot", value: initial, required: true, hint: "Exemple de démonstration : DEMO-2611-A05", attrs: 'autocomplete="off" spellcheck="false"' }) +
            '<button type="submit" class="btn btn--primary">' + ui.icon("search") + " Rechercher</button>" +
          "</form>" +
          '<div id="lot-result" role="status" aria-live="polite"></div>' +
        "</section>" +

        '<section class="block" aria-labelledby="principles-title"><h2 id="principles-title">Ce que le site affiche — et n’affiche pas</h2>' +
          '<div class="prose">' +
            "<p>Un document n’est publié que s’il a été fourni pour le lot précis indiqué. Le laboratoire, la méthode et la date affichés sont ceux qui figurent sur ce document.</p>" +
            "<p>En l’absence de document, la fiche indique « Document à ajouter ». Aucun chiffre, résultat ou mention de conformité n’est affiché à la place.</p>" +
            "<p>La présence d’un certificat renseigne sur l’analyse d’un lot ; elle ne constitue ni une autorisation de vente, ni une indication d’usage.</p>" +
          "</div>" +
          ui.todo("Présentation du ou des laboratoires réellement mandatés et des méthodes utilisées, à partir des documents fournis.") +
        "</section>" +

        '<section class="block" aria-labelledby="registry-title"><h2 id="registry-title">Registre des lots ' + ui.demoTag("Lots de démonstration") + "</h2>" +
          '<div id="lot-registry">' + registry() + "</div></section>" +
      "</div></div>";

    return {
      title: "Qualité & COA — " + cfg.brand.name,
      description: "Recherche d’un numéro de lot et consultation des documents d’analyse réellement fournis. Données de démonstration.",
      html: html,
      mount: function (root) {
        var form = root.querySelector("#lot-lookup");
        var result = root.querySelector("#lot-result");
        var timer;

        function search(number, scroll) {
          number = String(number || "").trim();
          form.elements.lot.value = number;
          if (!ui.showErrors(form, number ? {} : { lot: "Saisissez un numéro de lot." })) { result.innerHTML = ""; return; }
          result.innerHTML = '<p><span class="spinner"></span>Recherche du lot…</p>';
          utils.setHash("/qualite", { lot: number });
          clearTimeout(timer);
          timer = setTimeout(function () {
            if (!root.isConnected) return;
            var lot = store.lotByNumber(number);
            if (lot) {
              store.recordLotView(lot.id);
              result.innerHTML = App.views.lotCard(lot, { withProduct: true });
            } else {
              result.innerHTML = ui.notice({ type: "error", title: "Aucun lot trouvé.", html: "Le numéro « " + esc(number) + " » ne correspond à aucun lot enregistré. Vérifiez la saisie ou choisissez un lot dans le registre ci-dessous." });
            }
            if (scroll) form.scrollIntoView({ block: "start", behavior: "smooth" });
          }, 320);
        }

        form.addEventListener("submit", function (e) { e.preventDefault(); search(form.elements.lot.value, false); });
        root.querySelector("#lot-registry").addEventListener("click", function (e) {
          var button = e.target.closest("[data-lot]");
          if (button) search(button.getAttribute("data-lot"), true);
        });
        if (initial) search(initial, false);
      }
    };
  };

  /* ---------- Page introuvable ---------- */
  App.views.notFound = function () {
    return {
      title: "Page introuvable — " + cfg.brand.name,
      description: "Cette page n’existe pas.",
      html: '<div class="page-body" style="padding-top:56px"><div class="container">' + ui.empty({
        icon: "alert", title: "Page introuvable",
        text: "L’adresse demandée ne correspond à aucune page du site.",
        action: '<a class="btn btn--primary" href="#/">Retour à l’accueil</a> <a class="btn btn--ghost" href="#/catalogue">Voir le catalogue</a>'
      }) + "</div></div>"
    };
  };
})(window.App);
