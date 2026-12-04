/*
 * Lit le fichier « mon-questionnaire.js » (à la racine du site) et en fait le questionnaire de l'accueil.
 * Ce fichier-ci ne se modifie pas : tout se remplit dans mon-questionnaire.js.
 *
 * - Chaque « famille » écrite par son nom est retrouvée dans le catalogue.
 * - Le questionnaire ne mène qu'à l'univers « Sport et beauté » : une famille de références de recherche
 *   est refusée et signalée dans le bandeau rouge.
 * - Si le fichier contient une erreur de saisie, le questionnaire d'origine
 *   (questionnaire/donnees-questionnaire.js) reste affiché.
 */
(function (App) {
  "use strict";
  var FILE = "mon-questionnaire.js";
  var UNIVERSE = "sport-beaute";
  var utils = App.utils;
  var problems = [];

  var raw = window.MON_QUESTIONNAIRE;
  if (!raw || typeof raw !== "object") {
    App.avertir(FILE, [App.erreurDeSaisie(FILE, "MON_QUESTIONNAIRE")]);
    return;
  }
  if (raw.afficher === false) {
    App.data.questionnaire = null;
    return;
  }

  function text(value) {
    return value === null || value === undefined ? "" : String(value).trim();
  }
  function list(value) {
    return (Array.isArray(value) ? value : []).filter(function (r) { return r && typeof r === "object"; });
  }
  var allowed = App.data.categories.filter(function (c) { return c.universe === UNIVERSE; });

  /** Cible du bouton à partir d'un nom de famille ; `null` si la famille est vide, inconnue ou refusée. */
  function target(entry, where) {
    var name = text(entry.famille);
    if (!name) return null;
    var wanted = utils.slugify(name);
    var cat = App.data.categories.filter(function (c) { return c.id === wanted || utils.slugify(c.name) === wanted; })[0];
    if (!cat) {
      problems.push(where + " : la famille « " + name + " » n'existe pas. Familles possibles : " +
        allowed.map(function (c) { return c.name; }).join(", ") + ".");
      return null;
    }
    if (cat.universe !== UNIVERSE) {
      problems.push(where + " : « " + cat.name + " » est une famille de références de recherche. Le questionnaire ne mène qu'à la gamme Sport et beauté : cette réponse n'a pas de bouton vers cette famille.");
      return null;
    }
    return { lien: "#/catalogue?cat=" + encodeURIComponent(cat.id), nom: text(entry.texteDuLien) || cat.name, nb: 0 };
  }

  function answers(source, question) {
    return list(source).filter(function (r) { return text(r.bouton); }).map(function (r) {
      return {
        libelle: text(r.bouton),
        conseil: text(r.conseil),
        // Une réponse à la question 1 garde sa famille même si un format est choisi.
        prioritaire: question === 1 ? r.prioritaire !== false : r.prioritaire === true,
        cible: target(r, "Question " + question + ", réponse « " + text(r.bouton) + " »")
      };
    });
  }

  var q1 = answers(raw.reponses1, 1);
  var q2 = answers(raw.reponses2, 2);
  if (!q1.length) problems.push("Question 1 : il faut au moins une réponse avec un texte de bouton.");

  function indexOf(answersList, label) {
    var wanted = utils.fold(label);
    for (var i = 0; i < answersList.length; i++) if (utils.fold(answersList[i].libelle) === wanted) return i;
    return -1;
  }
  var pairs = {};
  list(raw.casParticuliers).forEach(function (c) {
    if (!text(c.reponse1) && !text(c.reponse2)) return;
    var where = "Cas particulier « " + text(c.reponse1) + " + " + text(c.reponse2) + " »";
    var i1 = indexOf(q1, text(c.reponse1)), i2 = indexOf(q2, text(c.reponse2));
    if (i1 < 0) { problems.push(where + " : « " + text(c.reponse1) + " » n'est pas un bouton de la question 1."); return; }
    if (i2 < 0) { problems.push(where + " : « " + text(c.reponse2) + " » n'est pas un bouton de la question 2."); return; }
    pairs[i1 + "|" + i2] = { conseil: text(c.conseil), cible: target(c, where) };
  });

  App.data.questionnaire = {
    surTitre: text(raw.petitTitre),
    titre: text(raw.titre) || "Trouvez le vôtre",
    titreItalique: text(raw.titreEnItalique),
    texte: text(raw.texte),
    boutonTelephone: text(raw.boutonSurTelephone),
    question1: text(raw.question1),
    question2: text(raw.question2),
    invitation: text(raw.phraseAvantDeChoisir),
    prefixe: text(raw.debutDuBouton),
    mention: text(raw.mention),
    // Page par défaut : toute la gamme sport et beauté (jamais les références de recherche).
    secours: { lien: "#/catalogue?univers=" + UNIVERSE, nom: "toute la gamme sport et beauté", nb: 0 },
    q1: q1,
    q2: q2,
    combinaisons: pairs
  };

  App.avertir(FILE, problems);
})(window.App);
