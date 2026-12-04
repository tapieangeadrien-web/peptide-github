/*
 * Questionnaire « en deux questions » pour le site local (même technique que les autres pages :
 * window.App, liens par ancre #/…). Branché sur l'accueil (assets/js/views/home.js), juste sous le hero.
 *
 * Question 1 = l'objectif (donne la phrase de conseil), question 2 = le format (donne la page d'arrivée).
 * Dès le premier clic : le conseil en gras et UN bouton vers la bonne page du catalogue.
 * Recliquer décoche. Un objectif « prioritaire » garde sa page même si un format est choisi.
 * Une paire précise (objectif + format) peut avoir sa propre page. Jamais de bouton vers une page vide :
 * une cible à `null` laisse la place à la suivante, puis à la page par défaut.
 * Sur téléphone (moins de 750 px) : un bouton ouvre le questionnaire dans un panneau qui monte du bas.
 *
 * Utilisation dans une vue :
 *   html: ... + App.questionnaire.html(App.data.questionnaire) + ...,
 *   mount: function (root) { App.questionnaire.monter(root); }
 * `monter(root, donnees)` accepte aussi une copie des données (l'accueil y ajoute les nombres `nb`).
 */
(function (App) {
  "use strict";

  /* Règle de choix (fonction pure). */
  function reponse(d, i1, i2) {
    var s = i1 === null || i1 === undefined ? null : (d.q1 || [])[i1] || null;
    var f = i2 === null || i2 === undefined ? null : (d.q2 || [])[i2] || null;
    if (!s && !f) return null;
    var paire = s && f ? (d.combinaisons || {})[i1 + "|" + i2] || null : null;
    var cible = (paire && paire.cible) || null;
    if (!cible) {
      var cs = (s && s.cible) || null;
      var cf = (f && f.cible) || null;
      cible = (s && s.prioritaire ? cs || cf : cf || cs) || d.secours || null;
    }
    return { conseil: (paire && paire.conseil) || (s && s.conseil) || (f && f.conseil) || "", cible: cible };
  }

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function puces(liste, question) {
    return (liste || []).map(function (r, i) {
      return '<button type="button" class="quiz__puce" aria-pressed="false" data-question="' + question + '" data-index="' + i + '">' + esc(r.libelle) + "</button>";
    }).join("");
  }

  function html(d) {
    if (!d) return "";
    var titre = esc(d.titre) + (d.titreItalique ? " <em>" + esc(d.titreItalique) + "</em>" : "");
    return '<section class="section quiz" data-quiz aria-labelledby="quiz-titre"><div class="container quiz__cadre">' +
      '<div class="quiz__texte">' +
        (d.surTitre ? '<p class="eyebrow">' + esc(d.surTitre) + "</p>" : "") +
        '<h2 id="quiz-titre" class="quiz__titre">' + titre + "</h2>" +
        (d.texte ? '<p class="quiz__intro">' + esc(d.texte) + "</p>" : "") +
        '<button type="button" class="btn btn--primary quiz__ouvrir" data-quiz-ouvrir aria-haspopup="dialog">' + esc(d.boutonTelephone || d.titre) + " →</button>" +
      "</div>" +
      '<div class="quiz__voile" data-quiz-fermer></div>' +
      '<div class="quiz__carte" data-quiz-carte role="group" aria-labelledby="quiz-titre" tabindex="-1">' +
        '<button type="button" class="quiz__fermer" data-quiz-fermer aria-label="Fermer">×</button>' +
        '<p class="quiz__titre-carte" aria-hidden="true">' + titre + "</p>" +
        '<p class="quiz__question" id="quiz-q1">1. ' + esc(d.question1) + "</p>" +
        '<div class="quiz__puces" role="group" aria-labelledby="quiz-q1">' + puces(d.q1, "q1") + "</div>" +
        ((d.q2 || []).length
          ? '<p class="quiz__question" id="quiz-q2">2. ' + esc(d.question2) + "</p>" +
            '<div class="quiz__puces" role="group" aria-labelledby="quiz-q2">' + puces(d.q2, "q2") + "</div>"
          : "") +
        '<div class="quiz__reponse" data-quiz-reponse aria-live="polite">' + esc(d.invitation) + "</div>" +
        (d.mention ? '<p class="quiz__mention">' + esc(d.mention) + "</p>" : "") +
      "</div>" +
    "</div></section>";
  }

  function monter(root, donnees) {
    var zone = root && root.querySelector("[data-quiz]");
    var d = donnees || (App.data && App.data.questionnaire);
    if (!zone || !d) return;
    var choix = { q1: null, q2: null };
    var sortie = zone.querySelector("[data-quiz-reponse]");
    var carte = zone.querySelector("[data-quiz-carte]");
    var ouvrir = zone.querySelector("[data-quiz-ouvrir]");
    var telephone = window.matchMedia("(max-width: 749px)");

    function afficher() {
      var r = reponse(d, choix.q1, choix.q2);
      sortie.textContent = "";
      if (!r) { sortie.textContent = d.invitation || ""; return; }
      if (r.conseil) {
        var p = document.createElement("p");
        p.className = "quiz__conseil";
        p.textContent = r.conseil;
        sortie.appendChild(p);
      }
      if (r.cible && r.cible.lien) {
        var a = document.createElement("a");
        a.className = "btn btn--dark quiz__lien";
        a.href = r.cible.lien;
        a.textContent = (d.prefixe ? d.prefixe + " " : "") + r.cible.nom + (r.cible.nb > 0 ? " (" + r.cible.nb + ")" : "") + " →";
        a.addEventListener("click", fermer);
        sortie.appendChild(a);
      }
    }
    function surEchap(e) { if (e.key === "Escape") fermer(); }
    function ouvrirPanneau() {
      if (!telephone.matches) return;
      zone.classList.add("is-open");
      document.documentElement.classList.add("quiz-bloque");
      document.addEventListener("keydown", surEchap);
      carte.focus({ preventScroll: true });
    }
    function fermer() {
      if (!zone.classList.contains("is-open")) return;
      zone.classList.remove("is-open");
      document.documentElement.classList.remove("quiz-bloque");
      document.removeEventListener("keydown", surEchap);
      if (ouvrir && document.body.contains(ouvrir)) ouvrir.focus({ preventScroll: true });
    }

    zone.addEventListener("click", function (e) {
      var b = e.target.closest(".quiz__puce");
      if (b) {
        var q = b.getAttribute("data-question");
        var i = Number(b.getAttribute("data-index"));
        choix[q] = choix[q] === i ? null : i;
        zone.querySelectorAll('.quiz__puce[data-question="' + q + '"]').forEach(function (x) {
          x.setAttribute("aria-pressed", Number(x.getAttribute("data-index")) === choix[q] ? "true" : "false");
        });
        afficher();
        return;
      }
      if (e.target.closest("[data-quiz-ouvrir]")) ouvrirPanneau();
      else if (e.target.closest("[data-quiz-fermer]")) fermer();
    });
    telephone.addEventListener("change", fermer);
    window.addEventListener("hashchange", fermer, { once: true });
  }

  App.questionnaire = { html: html, monter: monter, reponse: reponse };
})(window.App = window.App || {});
