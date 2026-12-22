/*
 * Générateur documentaire — moteur de calcul.
 *
 * Ce fichier ne contient AUCUNE donnée : il lit des « jeux de données » (un fichier par molécule,
 * dans generateur/jeux/) et en tire un tableau semaine par semaine et un récapitulatif.
 * Il ne se modifie pas pour ajouter une molécule : on ajoute un fichier de jeu.
 *
 * Règles de calcul disponibles pour une phase :
 *   { type: "fixe",   valeur: 2 }                                   → même valeur chaque semaine
 *   { type: "palier", depart: 1, pas: 1, toutesLes: 4, plafond: 4 } → +pas toutes les N semaines, sans dépasser le plafond
 *   { type: "aucune" }                                               → semaine sans valeur (pause, observation)
 *
 * Un jeu au statut « documente » doit citer, pour chaque scénario, au moins une référence
 * qui a un DOI ou une adresse : sinon il est refusé (rien n'est affiché sans source).
 */
(function (App) {
  "use strict";
  var utils = App.utils;

  var NIVEAUX_PAR_DEFAUT = [
    { id: "essentiel", label: "Essentiel", aide: "Tableau et récapitulatif.", sections: ["tableau", "recap"] },
    { id: "detaille", label: "Détaillé", aide: "Ajoute le détail de chaque semaine.", sections: ["tableau", "recap", "details"] },
    { id: "complet", label: "Complet", aide: "Ajoute les références et les limites des données.", sections: ["tableau", "recap", "details", "references", "limites"] }
  ];
  var REGLES = ["fixe", "palier", "aucune"];
  var STATUTS = ["demonstration", "documente"];

  var jeux = [];

  function nombre(v) { return typeof v === "number" && isFinite(v); }

  /** Vérifie un jeu de données ; renvoie la liste des problèmes (vide si tout va bien). */
  function verifierJeu(jeu) {
    var e = [];
    var nom = jeu && jeu.id ? "« " + jeu.id + " »" : "sans identifiant";
    if (!jeu || typeof jeu !== "object") return ["Un jeu de données n'est pas un objet."];
    if (!jeu.id) e.push("Jeu " + nom + " : il manque « id ».");
    if (!jeu.titre) e.push("Jeu " + nom + " : il manque « titre ».");
    if (STATUTS.indexOf(jeu.statut) < 0) e.push("Jeu " + nom + " : « statut » doit valoir \"demonstration\" ou \"documente\".");
    if (!Array.isArray(jeu.produits) || !jeu.produits.length) e.push("Jeu " + nom + " : « produits » doit lister au moins une adresse de fiche (ex. \"retatrutide\").");
    if (jeux.some(function (j) { return j.id === jeu.id; })) e.push("Jeu " + nom + " : cet identifiant existe déjà.");

    var refs = {};
    (jeu.references || []).forEach(function (r, i) {
      if (!r.id) e.push("Jeu " + nom + " : la référence n° " + (i + 1) + " n'a pas d'« id ».");
      else if (refs[r.id]) e.push("Jeu " + nom + " : la référence « " + r.id + " » est en double.");
      else refs[r.id] = r;
      if (!r.titre) e.push("Jeu " + nom + " : la référence « " + (r.id || i + 1) + " » n'a pas de titre.");
    });

    if (!Array.isArray(jeu.scenarios) || !jeu.scenarios.length) {
      e.push("Jeu " + nom + " : il faut au moins un scénario.");
    } else {
      jeu.scenarios.forEach(function (s, i) {
        var sn = "scénario « " + (s.id || i + 1) + " »";
        if (!s.id || !s.label) e.push("Jeu " + nom + ", " + sn + " : il manque « id » ou « label ».");
        if (!Array.isArray(s.phases) || !s.phases.length) { e.push("Jeu " + nom + ", " + sn + " : il faut au moins une phase."); return; }
        s.phases.forEach(function (p, k) {
          var pn = sn + ", phase " + (k + 1);
          if (!p.nom) e.push("Jeu " + nom + ", " + pn + " : il manque « nom ».");
          var dernier = k === s.phases.length - 1;
          if (!(nombre(p.semaines) && p.semaines >= 1) && !(dernier && p.semaines === null)) {
            e.push("Jeu " + nom + ", " + pn + " : « semaines » doit être un nombre ≥ 1 (ou null pour la dernière phase).");
          }
          var r = p.regle || {};
          if (REGLES.indexOf(r.type) < 0) e.push("Jeu " + nom + ", " + pn + " : règle inconnue (fixe, palier ou aucune).");
          if (r.type === "fixe" && !nombre(r.valeur)) e.push("Jeu " + nom + ", " + pn + " : « valeur » doit être un nombre.");
          if (r.type === "palier" && !(nombre(r.depart) && nombre(r.pas) && nombre(r.toutesLes) && r.toutesLes >= 1)) {
            e.push("Jeu " + nom + ", " + pn + " : un palier demande « depart », « pas » et « toutesLes » (nombres).");
          }
        });
        var sources = s.sources || [];
        sources.forEach(function (id) { if (!refs[id]) e.push("Jeu " + nom + ", " + sn + " : la source « " + id + " » n'est pas dans « references »."); });
        if (jeu.statut === "documente") {
          var verifiable = sources.some(function (id) { return refs[id] && (refs[id].doi || utils.safeUrl(refs[id].url)); });
          if (!verifiable) e.push("Jeu " + nom + ", " + sn + " : un jeu documenté doit citer au moins une référence avec un DOI ou une adresse.");
        }
      });
    }
    var d = jeu.duree || {};
    if (d.min !== undefined && !(nombre(d.min) && d.min >= 1)) e.push("Jeu " + nom + " : « duree.min » doit être un nombre ≥ 1.");
    if (d.max !== undefined && !(nombre(d.max) && d.max >= (d.min || 1))) e.push("Jeu " + nom + " : « duree.max » doit être ≥ « duree.min ».");
    return e;
  }

  function dureeNaturelle(scenario) {
    return scenario.phases.reduce(function (t, p) { return t + (nombre(p.semaines) ? p.semaines : 0); }, 0);
  }

  function arrondir(v, dec) {
    var f = Math.pow(10, dec);
    return Math.round(v * f) / f;
  }

  function valeurPhase(regle, k) {
    if (regle.type === "fixe") return regle.valeur;
    if (regle.type === "palier") {
      var v = regle.depart + regle.pas * Math.floor(k / regle.toutesLes);
      return nombre(regle.plafond) ? (regle.pas >= 0 ? Math.min(regle.plafond, v) : Math.max(regle.plafond, v)) : v;
    }
    return null;
  }

  function ajouterJours(iso, jours) {
    var d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + jours);
    var pad = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  var G = {
    NIVEAUX: NIVEAUX_PAR_DEFAUT,

    /** Ajoute un jeu de données (appelé par chaque fichier de generateur/jeux/). */
    enregistrer: function (jeu) {
      var problemes = verifierJeu(jeu);
      if (problemes.length) {
        if (App.avertir) App.avertir("generateur/jeux", problemes);
        else console.error(problemes.join("\n"));
        return false;
      }
      jeux.push(jeu);
      return true;
    },

    jeux: function () { return jeux.slice(); },
    jeu: function (id) { return jeux.filter(function (j) { return j.id === id; })[0] || null; },
    /** Jeux reliés à une fiche (adresse de la fiche, ex. « retatrutide »). */
    pourProduit: function (slug) { return jeux.filter(function (j) { return j.produits.indexOf(slug) >= 0; }); },
    niveaux: function (jeu) { return (jeu && jeu.niveaux) || NIVEAUX_PAR_DEFAUT; },
    dureeNaturelle: dureeNaturelle,
    bornesDuree: function (jeu, scenario) {
      var nat = dureeNaturelle(scenario) || 1;
      var d = jeu.duree || {};
      return { min: d.min || 1, max: Math.max(d.max || 52, nat), defaut: nat };
    },

    /**
     * Calcule le résultat.
     * params : { jeu, scenario, duree, debut (AAAA-MM-JJ ou ""), niveau }
     * Renvoie { ok, erreurs: { champ: message }, semaines: [...], recap: {...} }.
     */
    generer: function (params) {
      var erreurs = {};
      var jeu = G.jeu(params.jeu);
      if (!jeu) return { ok: false, erreurs: { jeu: "Molécule introuvable." } };
      var scenario = jeu.scenarios.filter(function (s) { return s.id === params.scenario; })[0];
      if (!scenario) return { ok: false, erreurs: { scenario: "Choisissez un scénario." } };

      var bornes = G.bornesDuree(jeu, scenario);
      var duree = Number(params.duree);
      if (!isFinite(duree) || Math.round(duree) !== duree) erreurs.duree = "Indiquez un nombre entier de semaines.";
      else if (duree < bornes.min || duree > bornes.max) erreurs.duree = "Entre " + bornes.min + " et " + bornes.max + " semaines.";

      var debut = String(params.debut || "");
      if (debut && (!/^\d{4}-\d{2}-\d{2}$/.test(debut) || isNaN(new Date(debut + "T12:00:00").getTime()))) erreurs.debut = "Date invalide.";

      var niveau = G.niveaux(jeu).filter(function (n) { return n.id === params.niveau; })[0];
      if (!niveau) erreurs.niveau = "Choisissez un niveau d'information.";
      if (Object.keys(erreurs).length) return { ok: false, erreurs: erreurs };

      var dec = nombre(jeu.decimales) ? jeu.decimales : 2;
      var semaines = [];
      var cumul = 0;
      var numero = 1;
      var phasesResume = [];

      for (var i = 0; i < scenario.phases.length && numero <= duree; i++) {
        var phase = scenario.phases[i];
        var dernier = i === scenario.phases.length - 1;
        // La dernière phase s'allonge (ou se raccourcit) pour atteindre la durée choisie.
        var longueur = dernier ? duree - numero + 1 : Math.min(phase.semaines, duree - numero + 1);
        var resume = { nom: phase.nom, de: numero, a: numero + longueur - 1, semaines: longueur, min: null, max: null, total: 0, couleur: i };
        for (var k = 0; k < longueur; k++, numero++) {
          var v = valeurPhase(phase.regle, k);
          if (v !== null) {
            v = arrondir(v, dec);
            cumul = arrondir(cumul + v, dec);
            resume.total = arrondir(resume.total + v, dec);
            resume.min = resume.min === null ? v : Math.min(resume.min, v);
            resume.max = resume.max === null ? v : Math.max(resume.max, v);
          }
          var detail = (phase.details && phase.details[k]) || phase.description || "";
          semaines.push({
            numero: numero,
            phase: phase.nom,
            indexPhase: i,
            semaineDansPhase: k + 1,
            valeur: v,
            cumul: cumul,
            debut: debut ? ajouterJours(debut, (numero - 1) * 7) : "",
            fin: debut ? ajouterJours(debut, (numero - 1) * 7 + 6) : "",
            detail: detail,
            sources: phase.sources || scenario.sources || []
          });
        }
        phasesResume.push(resume);
      }

      var valeurs = semaines.map(function (s) { return s.valeur; }).filter(function (v) { return v !== null; });
      var recap = {
        jeu: jeu,
        scenario: scenario,
        niveau: niveau,
        duree: duree,
        dureeNaturelle: bornes.defaut,
        debut: debut,
        fin: debut ? ajouterJours(debut, duree * 7 - 1) : "",
        total: cumul,
        min: valeurs.length ? Math.min.apply(null, valeurs) : null,
        max: valeurs.length ? Math.max.apply(null, valeurs) : null,
        moyenne: valeurs.length ? arrondir(cumul / valeurs.length, dec) : null,
        semainesAvecValeur: valeurs.length,
        phases: phasesResume,
        references: (jeu.references || []).filter(function (r) {
          return (scenario.sources || []).indexOf(r.id) >= 0 || semaines.some(function (s) { return s.sources.indexOf(r.id) >= 0; });
        })
      };
      return { ok: true, erreurs: {}, semaines: semaines, recap: recap };
    },

    /** Affichage d'une valeur avec l'unité du jeu. */
    valeur: function (jeu, v) {
      if (v === null || v === undefined) return "—";
      var dec = nombre(jeu.decimales) ? jeu.decimales : 2;
      var txt = new Intl.NumberFormat(App.config.locale, { maximumFractionDigits: dec }).format(v);
      return jeu.unite ? txt + " " + jeu.unite : txt;
    },

    /** Lien vérifiable d'une référence (DOI d'abord). */
    lienReference: function (r) {
      if (r.doi) return "https://doi.org/" + String(r.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
      return utils.safeUrl(r.url);
    }
  };

  G._verifierJeu = verifierJeu;
  App.generateur = G;
})(window.App);
