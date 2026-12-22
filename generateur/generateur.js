/*
 * Générateur documentaire — interface (fiche produit).
 * Affiche le formulaire, le tableau semaine par semaine, le récapitulatif et lance le PDF.
 * Les calculs sont dans moteur.js, les données dans generateur/jeux/.
 */
(function (App) {
  "use strict";
  var G = App.generateur, ui = App.ui, utils = App.utils, store = App.store;
  var esc = utils.esc;
  if (!G) return;

  var CHEV = '<svg class="gen__chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var dateCourte = new Intl.DateTimeFormat(App.config.locale, { day: "numeric", month: "short" });
  function court(iso) { return iso ? dateCourte.format(new Date(iso + "T12:00:00")) : ""; }
  function periode(a, b) { return a ? court(a) + " – " + court(b) : ""; }

  /** Fiche reliée à un jeu : la fiche ouverte si elle en fait partie, sinon la première de la liste. */
  function produitDuJeu(jeu, courant) {
    if (courant && jeu.produits.indexOf(courant.slug) >= 0) return courant;
    for (var i = 0; i < jeu.produits.length; i++) {
      var p = store.productBySlug(jeu.produits[i]);
      if (p) return p;
    }
    return null;
  }

  function infosProduit(produit, sku) {
    if (!produit) return null;
    var variante = produit.variants.filter(function (v) { return v.sku === sku; })[0] || produit.variants[0];
    var lot = store.lotsForVariant(variante.sku).filter(store.hasCoa)[0] || store.lotsForVariant(variante.sku)[0] || null;
    var specs = produit.specs || {};
    var lignes = [
      ["Référence", produit.sku],
      ["Format", variante.format + " (" + variante.sku + ")"],
      ["Prix", utils.price(variante.price)]
    ];
    store.specKeys(produit).forEach(function (k) {
      if (specs[k]) lignes.push([store.SPEC_LABELS[k] || k, specs[k]]);
    });
    lignes.push(["Lot", lot ? lot.lotNumber : "Aucun lot enregistré"]);
    lignes.push(["Certificat d’analyse", lot && store.hasCoa(lot) ? (lot.coa.lab || "Disponible") : "Document à ajouter"]);
    return { produit: produit, variante: variante, lot: lot, lignes: lignes, coaUrl: lot && store.hasCoa(lot) ? utils.safeUrl(lot.coa.fileUrl) : null };
  }

  function options(list, selected) {
    return list.map(function (o) {
      return '<option value="' + esc(o.value) + '"' + (String(o.value) === String(selected) ? " selected" : "") + ">" + esc(o.label) + "</option>";
    }).join("");
  }

  /** HTML de la section, ou "" si aucun jeu n'est relié à cette fiche. */
  G.section = function (product) {
    if (!G.pourProduit(product.slug).length) return "";
    return '<section class="block gen" aria-labelledby="gen-title" id="generateur" tabindex="-1">' +
      '<h2 id="gen-title">Générateur documentaire <span class="gen__status" id="gen-status"></span></h2>' +
      '<div id="gen-root"><p class="muted">Chargement du générateur…</p></div>' +
      "</section>";
  };

  /** Branche le générateur dans la page. getSku : format choisi dans la fiche (valeur de départ). */
  G.monter = function (section, product, getSku) {
    var root = section && section.querySelector("#gen-root");
    if (!root) return;
    var premier = G.pourProduit(product.slug)[0];
    var etat = { ouvertes: {} };
    var resultat = null;

    function choisirJeu(jeu, sku) {
      etat.jeu = jeu.id;
      var p = produitDuJeu(jeu, product);
      etat.produit = p;
      etat.sku = p ? ((sku && p.variants.some(function (v) { return v.sku === sku; })) ? sku : p.variants[0].sku) : "";
      etat.scenario = jeu.scenarios[0].id;
      etat.duree = G.bornesDuree(jeu, jeu.scenarios[0]).defaut;
      if (!etat.niveau || !G.niveaux(jeu).some(function (n) { return n.id === etat.niveau; })) etat.niveau = G.niveaux(jeu)[1] ? G.niveaux(jeu)[1].id : G.niveaux(jeu)[0].id;
      etat.debut = etat.debut || "";
      etat.ouvertes = {};
    }

    function jeu() { return G.jeu(etat.jeu); }
    function scenario() { return jeu().scenarios.filter(function (s) { return s.id === etat.scenario; })[0]; }
    function sections() { return resultat && resultat.ok ? resultat.recap.niveau.sections : []; }
    function voit(nom) { return sections().indexOf(nom) >= 0; }

    /* ---------- Formulaire ---------- */
    function formulaire() {
      var j = jeu(), s = scenario(), b = G.bornesDuree(j, s);
      var p = etat.produit;
      var formats = p ? p.variants.map(function (v) { return { value: v.sku, label: v.format + " — " + utils.price(v.price) }; }) : [];
      return '<form class="gen__form" id="gen-form" novalidate>' +
        '<p class="gen__step">1. Produit</p>' +
        ui.field({ name: "jeu", id: "gen-jeu", label: "Molécule", type: "select", plain: true, options: options(G.jeux().map(function (x) { return { value: x.id, label: x.titre }; }), etat.jeu) }) +
        (p
          ? ui.field({ name: "sku", id: "gen-sku", label: "Format", type: "select", plain: true, options: options(formats, etat.sku), hint: p.name + " · réf. " + p.sku })
          : '<p class="muted">Aucune fiche du catalogue n’est reliée à ce jeu.</p>') +
        '<p class="gen__step">2. Paramètres</p>' +
        ui.field({ name: "scenario", id: "gen-scenario", label: "Scénario documenté", type: "select", plain: true,
          options: options(j.scenarios.map(function (x) { return { value: x.id, label: x.label }; }), etat.scenario), hint: s.description || "" }) +
        '<div class="field"><label for="gen-duree">Durée <span class="field__opt">(semaines)</span></label>' +
          '<div class="gen__duree">' +
            '<input type="range" id="gen-duree-curseur" min="' + b.min + '" max="' + b.max + '" value="' + etat.duree + '" aria-label="Durée en semaines (curseur)">' +
            '<input class="input" type="number" inputmode="numeric" id="gen-duree" name="duree" min="' + b.min + '" max="' + b.max + '" value="' + etat.duree + '" aria-describedby="gen-duree-hint gen-duree-error">' +
          "</div>" +
          '<p class="field__hint" id="gen-duree-hint">De ' + b.min + " à " + b.max + " semaines. Durée du scénario : " + b.defaut + " semaines" + (s.phases[s.phases.length - 1].semaines === null ? " (dernière phase prolongée selon la durée choisie)" : "") + ".</p>" +
          '<p class="field__error" id="gen-duree-error" data-error-for="duree"></p></div>' +
        ui.field({ name: "debut", id: "gen-debut", label: "Date de début", type: "date", value: etat.debut, hint: "Pour afficher les dates de chaque semaine." }) +
        '<p class="gen__step">3. Niveau d’information</p>' +
        '<fieldset class="gen__niveaux"><legend class="sr-only">Niveau d’information</legend>' +
          G.niveaux(j).map(function (n) {
            return '<label class="gen__niveau"><input type="radio" name="niveau" value="' + esc(n.id) + '"' + (n.id === etat.niveau ? " checked" : "") + ">" +
              '<span><strong>' + esc(n.label) + "</strong><small>" + esc(n.aide || "") + "</small></span></label>";
          }).join("") +
        "</fieldset>" +
        '<button type="button" class="btn btn--ghost btn--sm gen__reset" data-gen="reset">Revenir aux valeurs du scénario</button>' +
        "</form>";
    }

    /* ---------- Résultat ---------- */
    function tuiles(r) {
      var j = r.jeu;
      var t = [
        ["Durée", r.duree + " semaines", r.debut ? court(r.debut) + " → " + court(r.fin) : "Sans date de début"],
        ["Phases", String(r.phases.length), r.phases.map(function (p) { return p.nom; }).join(" · ")],
        ["Valeur min – max", r.min === null ? "—" : G.valeur(j, r.min) + " – " + G.valeur(j, r.max), r.semainesAvecValeur + " semaine(s) avec valeur"],
        ["Total cumulé", G.valeur(j, r.total), "Moyenne : " + G.valeur(j, r.moyenne)]
      ];
      return '<div class="gen__tuiles">' + t.map(function (x) {
        return '<div class="gen__tuile"><p class="gen__tuile-label">' + esc(x[0]) + '</p><p class="gen__tuile-val">' + esc(x[1]) + '</p><p class="gen__tuile-sub">' + esc(x[2]) + "</p></div>";
      }).join("") + "</div>";
    }

    function frise(r) {
      return '<div class="gen__frise" role="img" aria-label="Frise des phases : ' + esc(r.phases.map(function (p) { return p.nom + " semaines " + p.de + " à " + p.a; }).join(", ")) + '">' +
        r.phases.map(function (p) {
          return '<div class="gen__frise-seg gen-ph-' + (p.couleur % 6) + '" style="flex:' + p.semaines + '" title="' + esc(p.nom + " — S" + p.de + " à S" + p.a) + '">' +
            '<span class="gen__frise-nom">' + esc(p.nom) + '</span><span class="gen__frise-sem">S' + p.de + (p.a > p.de ? "–" + p.a : "") + "</span></div>";
        }).join("") + "</div>";
    }

    function refNom(j, id) {
      var r = (j.references || []).filter(function (x) { return x.id === id; })[0];
      return r ? (r.auteurs || r.titre) + (r.annee ? " (" + r.annee + ")" : "") : id;
    }

    function tableau(res) {
      var r = res.recap, j = r.jeu;
      var details = voit("details"), avecDates = !!r.debut;
      var colonnes = 3 + (avecDates ? 1 : 0) + (details ? 1 : 0);
      var corps = res.semaines.map(function (s) {
        var ouvert = !!etat.ouvertes[s.numero];
        var idDet = "gen-det-" + s.numero;
        var ligne = '<tr class="gen__row gen-row-ph-' + (s.indexPhase % 6) + (ouvert ? " is-open" : "") + (s.valeur === null ? " is-vide" : "") + '"' + (details ? ' data-semaine="' + s.numero + '"' : "") + ">" +
          '<th scope="row">' + (details
            ? '<button type="button" class="gen__sem-btn" aria-expanded="' + ouvert + '" aria-controls="' + idDet + '">' + CHEV + "Semaine " + s.numero + "</button>"
            : "Semaine " + s.numero) + "</th>" +
          (avecDates ? '<td class="gen__dates">' + esc(periode(s.debut, s.fin)) + "</td>" : "") +
          '<td><span class="gen__pastille gen-ph-' + (s.indexPhase % 6) + '"></span>' + esc(s.phase) + "</td>" +
          '<td class="gen__num">' + esc(G.valeur(j, s.valeur)) + "</td>" +
          (details ? '<td class="gen__num gen__cumul">' + esc(G.valeur(j, s.cumul)) + "</td>" : "") +
          "</tr>";
        if (details) {
          ligne += '<tr class="gen__detail" id="' + idDet + '"' + (ouvert ? "" : " hidden") + '><td colspan="' + colonnes + '"><div class="gen__detail-box">' +
            '<p class="gen__detail-tag">' + esc(s.phase) + " · semaine " + s.semaineDansPhase + " de la phase</p>" +
            (s.detail ? "<p>" + esc(s.detail) + "</p>" : '<p class="muted">Aucune information détaillée pour cette semaine.</p>') +
            (s.sources.length ? '<p class="gen__detail-src">Source : ' + s.sources.map(function (id) { return esc(refNom(j, id)); }).join(" ; ") + "</p>" : "") +
            "</div></td></tr>";
        }
        return ligne;
      }).join("");
      return '<div class="gen__table-head"><h3>Présentation semaine par semaine</h3>' +
          (details ? '<button type="button" class="btn btn--quiet btn--sm" data-gen="tout">' + (Object.keys(etat.ouvertes).length ? "Tout replier" : "Tout déplier") + "</button>" : "") + "</div>" +
        (details ? '<p class="muted gen__aide">Touchez une semaine pour afficher ses informations.</p>' : "") +
        '<div class="gen__table-wrap"><table class="gen__table"><caption class="sr-only">Résultat semaine par semaine — ' + esc(r.scenario.label) + "</caption>" +
        '<thead><tr><th scope="col">Semaine</th>' + (avecDates ? '<th scope="col">Dates</th>' : "") + '<th scope="col">Phase</th><th scope="col" class="gen__num">Valeur</th>' + (details ? '<th scope="col" class="gen__num">Cumul</th>' : "") + "</tr></thead>" +
        "<tbody>" + corps + "</tbody></table></div>";
    }

    function deflist(lignes) {
      return '<dl class="deflist deflist--compact">' + lignes.map(function (l) { return "<dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1]) + "</dd>"; }).join("") + "</dl>";
    }

    function parametres(r) {
      var l = [["Molécule", r.jeu.titre], ["Scénario", r.scenario.label], ["Durée", r.duree + " semaines" + (r.duree !== r.dureeNaturelle ? " (scénario : " + r.dureeNaturelle + ")" : "")]];
      if (r.debut) l.push(["Période", utils.date(r.debut) + " → " + utils.date(r.fin)]);
      l.push(["Niveau d’information", r.niveau.label]);
      return l;
    }

    function phasesTable(r) {
      return '<div class="gen__table-wrap"><table class="gen__table gen__table--phases"><thead><tr><th scope="col">Phase</th><th scope="col">Semaines</th><th scope="col" class="gen__num">Valeur</th><th scope="col" class="gen__num">Total</th></tr></thead><tbody>' +
        r.phases.map(function (p) {
          var val = p.min === null ? "—" : (p.min === p.max ? G.valeur(r.jeu, p.min) : G.valeur(r.jeu, p.min) + " → " + G.valeur(r.jeu, p.max));
          return '<tr><th scope="row"><span class="gen__pastille gen-ph-' + (p.couleur % 6) + '"></span>' + esc(p.nom) + "</th><td>S" + p.de + (p.a > p.de ? " à S" + p.a : "") + " (" + p.semaines + ")</td>" +
            '<td class="gen__num">' + esc(val) + '</td><td class="gen__num">' + esc(G.valeur(r.jeu, p.total)) + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }

    function references(r) {
      var refs = r.references;
      if (!refs.length) return '<p class="muted">Aucune référence citée pour ce scénario.</p>';
      return '<ol class="gen__refs">' + refs.map(function (x) {
        var lien = G.lienReference(x);
        return "<li><strong>" + esc(x.auteurs || "") + "</strong>" + (x.annee ? " (" + esc(x.annee) + ")" : "") + ". " + esc(x.titre) + (x.revue ? ". <em>" + esc(x.revue) + "</em>" : "") + "." +
          (lien ? ' <a href="' + esc(lien) + '" target="_blank" rel="noopener noreferrer">' + esc(x.doi ? "doi:" + x.doi : "Consulter la source") + '<span class="sr-only"> (nouvel onglet)</span></a>' : ' <span class="tag tag--demo">Lien à renseigner</span>') +
          (x.note ? '<br><span class="muted">' + esc(x.note) + "</span>" : "") + "</li>";
      }).join("") + "</ol>";
    }

    function liste(items) { return '<ul class="gen__liste">' + (items || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"; }

    function recap(res) {
      var r = res.recap, info = infosProduit(etat.produit, etat.sku);
      var bloc = function (titre, contenu, ouvert) {
        return '<details class="gen__acc"' + (ouvert ? " open" : "") + "><summary>" + esc(titre) + CHEV + '</summary><div class="gen__acc-body">' + contenu + "</div></details>";
      };
      return '<h3 class="gen__h3">Récapitulatif</h3>' +
        bloc("Caractéristiques du produit", info
          ? deflist(info.lignes) + (info.coaUrl ? '<p><a href="' + esc(info.coaUrl) + '" target="_blank" rel="noopener noreferrer">Ouvrir le certificat d’analyse<span class="sr-only"> (nouvel onglet)</span></a></p>' : "")
          : '<p class="muted">Aucune fiche reliée.</p>', true) +
        bloc("Paramètres sélectionnés", deflist(parametres(r)), true) +
        bloc("Résumé par phase", phasesTable(r), true) +
        (voit("references") ? bloc("Références scientifiques", references(r), false) : "") +
        bloc("Avertissements", liste(r.jeu.avertissements), voit("references")) +
        (voit("limites") ? bloc("Limites des données", liste(r.jeu.limites), false) : "");
    }

    function zoneResultat() {
      if (!resultat.ok) {
        return '<div class="notice notice--warn">' + ui.icon("alert") + "<div><strong>Résultat non calculé.</strong> " +
          esc(Object.keys(resultat.erreurs).map(function (k) { return resultat.erreurs[k]; }).join(" ")) + "</div></div>";
      }
      var r = resultat.recap;
      return (r.jeu.statut === "demonstration"
          ? '<div class="notice notice--info gen__demo">' + ui.icon("info") + "<div><strong>Données de démonstration.</strong> Valeurs fictives en unités arbitraires : elles servent à tester l’outil et ne décrivent aucun produit réel.</div></div>"
          : "") +
        tuiles(r) + frise(r) + tableau(resultat) + recap(resultat) +
        '<div class="gen__actions">' +
          '<button type="button" class="btn btn--primary" data-gen="pdf">' + ui.icon("file") + " Générer le PDF</button>" +
          '<button type="button" class="btn btn--ghost" data-gen="imprimer">Imprimer</button>' +
          '<p class="field__hint">Le document s’ouvre dans un nouvel onglet ; choisissez « Enregistrer au format PDF » dans la fenêtre d’impression.</p>' +
          '<p class="gen__msg" role="status" aria-live="polite" id="gen-msg"></p>' +
        "</div>";
    }

    function calculer() {
      resultat = G.generer({ jeu: etat.jeu, scenario: etat.scenario, duree: etat.duree, debut: etat.debut, niveau: etat.niveau });
    }

    function afficherErreurs() {
      var form = root.querySelector("#gen-form");
      if (!form) return;
      form.querySelectorAll("[data-error-for]").forEach(function (n) {
        var nom = n.getAttribute("data-error-for");
        var msg = (resultat && resultat.erreurs[nom]) || "";
        n.textContent = msg;
        var input = form.querySelector('[name="' + nom + '"]');
        if (input) { if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
      });
    }

    function dessinerResultat() {
      calculer();
      var zone = root.querySelector("#gen-resultat");
      zone.innerHTML = zoneResultat();
      afficherErreurs();
    }

    function dessinerTout() {
      var j = jeu();
      section.querySelector("#gen-status").innerHTML = j.statut === "demonstration" ? '<span class="tag tag--demo">Données de démonstration</span>' : '<span class="tag tag--demo">Données documentées</span>';
      root.innerHTML = (j.presentation ? '<p class="gen__intro">' + esc(j.presentation) + "</p>" : "") +
        '<div class="gen__layout"><div class="gen__panel">' + formulaire() + '</div><div class="gen__resultat" id="gen-resultat"></div></div>';
      dessinerResultat();
    }

    var differe = utils.debounce(dessinerResultat, 120);

    root.addEventListener("input", function (e) {
      var t = e.target;
      if (t.id === "gen-duree-curseur" || t.id === "gen-duree") {
        etat.duree = t.value === "" ? "" : Number(t.value);
        var autre = root.querySelector(t.id === "gen-duree" ? "#gen-duree-curseur" : "#gen-duree");
        if (autre && t.value !== "") autre.value = t.value;
        differe();
      }
    });

    root.addEventListener("change", function (e) {
      var t = e.target;
      if (t.name === "jeu") { choisirJeu(G.jeu(t.value), etat.sku); dessinerTout(); return; }
      if (t.name === "scenario") {
        etat.scenario = t.value;
        etat.duree = G.bornesDuree(jeu(), scenario()).defaut;
        etat.ouvertes = {};
        var garder = document.activeElement && document.activeElement.id;
        dessinerTout();
        if (garder) { var f = root.querySelector("#" + garder); if (f) f.focus(); }
        return;
      }
      if (t.name === "sku") etat.sku = t.value;
      else if (t.name === "debut") etat.debut = t.value;
      else if (t.name === "niveau") etat.niveau = t.value;
      else return;
      dessinerResultat();
    });

    root.addEventListener("click", function (e) {
      var ligne = e.target.closest("[data-semaine]");
      if (ligne) {
        var n = Number(ligne.getAttribute("data-semaine"));
        var ouvert = !etat.ouvertes[n];
        if (ouvert) etat.ouvertes[n] = true; else delete etat.ouvertes[n];
        ligne.classList.toggle("is-open", ouvert);
        var btn = ligne.querySelector(".gen__sem-btn");
        if (btn) btn.setAttribute("aria-expanded", String(ouvert));
        var det = root.querySelector("#gen-det-" + n);
        if (det) det.hidden = !ouvert;
        var tout = root.querySelector('[data-gen="tout"]');
        if (tout) tout.textContent = Object.keys(etat.ouvertes).length ? "Tout replier" : "Tout déplier";
        return;
      }
      var action = e.target.closest("[data-gen]");
      if (!action) return;
      var quoi = action.getAttribute("data-gen");
      if (quoi === "tout") {
        if (Object.keys(etat.ouvertes).length) etat.ouvertes = {};
        else resultat.semaines.forEach(function (s) { etat.ouvertes[s.numero] = true; });
        dessinerResultat();
        var b = root.querySelector('[data-gen="tout"]');
        if (b) b.focus();
      } else if (quoi === "reset") {
        etat.duree = G.bornesDuree(jeu(), scenario()).defaut;
        etat.debut = "";
        etat.ouvertes = {};
        dessinerTout();
      } else if ((quoi === "pdf" || quoi === "imprimer") && resultat && resultat.ok) {
        var msg = root.querySelector("#gen-msg");
        var ok = G.pdf({ resultat: resultat, produit: infosProduit(etat.produit, etat.sku) });
        if (msg) msg.textContent = ok ? "Document ouvert dans un nouvel onglet." : "Le navigateur a bloqué l’ouverture du document : autorisez les fenêtres pour ce site, puis réessayez.";
      }
    });

    try {
      choisirJeu(premier, getSku ? getSku() : "");
      dessinerTout();
    } catch (err) {
      console.error(err);
      root.innerHTML = '<div class="notice notice--error">' + ui.icon("alert") + "<div>Le générateur n’a pas pu s’afficher. Le reste de la fiche fonctionne normalement.</div></div>";
    }
  };
})(window.App);
