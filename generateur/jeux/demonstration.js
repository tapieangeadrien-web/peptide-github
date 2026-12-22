/*
 * Jeu de DÉMONSTRATION du générateur documentaire.
 * Valeurs fictives, sans unité réelle : elles servent seulement à tester l'interface, les calculs et le PDF.
 * Aucune de ces valeurs ne décrit une molécule, une quantité ou un calendrier réels.
 *
 * Pour ajouter une molécule : copiez ce fichier dans generateur/jeux/<adresse-de-la-fiche>.js,
 * remplissez-le avec des données publiées et vérifiables, puis ajoutez sa ligne dans index.html
 * (sous « Jeux de données du générateur »). Le moteur n'a pas à être modifié.
 *
 * Champs :
 *   id          identifiant unique du jeu
 *   titre       nom affiché
 *   statut      "demonstration" (bandeau « valeurs fictives ») ou "documente" (chaque scénario doit citer
 *               une référence avec DOI ou adresse, sinon le jeu est refusé)
 *   produits    adresses des fiches où le générateur apparaît (la fin de #/produit/<adresse>)
 *   unite       unité affichée après chaque valeur
 *   decimales   nombre de décimales affichées
 *   duree       { min, max } : bornes de la durée que l'on peut choisir, en semaines
 *   presentation  phrase d'introduction
 *   scenarios   liste ; chaque scénario a des phases { nom, semaines, regle, description, details[] }
 *               (règles : voir l'en-tête de generateur/moteur.js) et des « sources » (id de références)
 *   references  { id, auteurs, titre, revue, annee, doi, url, note }
 *   avertissements, limites   phrases affichées dans l'outil et dans le PDF
 */
window.App.generateur.enregistrer({
  id: "demonstration",
  titre: "Jeu de démonstration",
  statut: "demonstration",
  produits: ["retatrutide"],
  unite: "u.a.",
  decimales: 1,
  duree: { min: 4, max: 52 },
  presentation: "Jeu de démonstration : il montre le fonctionnement du générateur avec des valeurs fictives exprimées en unités arbitraires (u.a.). Il sera remplacé par des données publiées et sourcées.",

  scenarios: [
    {
      id: "paliers",
      label: "Scénario A — progression par paliers",
      description: "Valeur fictive qui augmente d'un cran toutes les 4 semaines, jusqu'à un plafond.",
      sources: ["demo-1"],
      phases: [
        {
          nom: "Phase de progression",
          semaines: 12,
          regle: { type: "palier", depart: 1, pas: 1, toutesLes: 4, plafond: 3 },
          description: "Texte de démonstration : ici s'affichera la description documentée de la phase, telle que publiée dans la source citée.",
          details: [
            "Texte de démonstration pour la semaine 1 de la phase : contexte documentaire, observations rapportées par la source.",
            "Texte de démonstration pour la semaine 2 de la phase."
          ]
        },
        {
          nom: "Phase stable",
          semaines: null,
          regle: { type: "fixe", valeur: 3 },
          description: "Texte de démonstration : valeur constante jusqu'à la fin de la durée choisie."
        }
      ]
    },
    {
      id: "constant",
      label: "Scénario B — valeur constante",
      description: "Même valeur fictive pendant toute la durée.",
      sources: ["demo-1"],
      phases: [
        { nom: "Phase unique", semaines: null, regle: { type: "fixe", valeur: 2 }, description: "Texte de démonstration : valeur constante." }
      ]
    },
    {
      id: "observation",
      label: "Scénario C — entrée, pause d'observation, reprise",
      description: "Trois phases fictives, dont une semaine sans valeur.",
      sources: ["demo-1", "demo-2"],
      phases: [
        { nom: "Entrée", semaines: 4, regle: { type: "fixe", valeur: 1.5 }, description: "Texte de démonstration : phase d'entrée." },
        { nom: "Observation", semaines: 2, regle: { type: "aucune" }, description: "Texte de démonstration : semaines sans valeur, consacrées au relevé des observations.", sources: ["demo-2"] },
        { nom: "Reprise", semaines: null, regle: { type: "palier", depart: 1.5, pas: 0.5, toutesLes: 3, plafond: 2.5 }, description: "Texte de démonstration : reprise progressive." }
      ]
    }
  ],

  references: [
    { id: "demo-1", auteurs: "Référence de démonstration", titre: "Titre de la publication à renseigner", revue: "Revue à renseigner", annee: "", doi: "", url: "", note: "À remplacer par une publication réelle (DOI ou adresse obligatoire pour un jeu documenté)." },
    { id: "demo-2", auteurs: "Référence de démonstration", titre: "Seconde publication à renseigner", revue: "", annee: "", doi: "", url: "", note: "Exemple de source propre à une phase." }
  ],

  avertissements: [
    "Données de démonstration : valeurs fictives en unités arbitraires, sans rapport avec un produit réel.",
    "Produit destiné à la recherche en laboratoire uniquement : ni usage humain, ni usage vétérinaire.",
    "Ce document est un outil documentaire. Il ne constitue ni une indication, ni un conseil d'usage, ni une prescription."
  ],
  limites: [
    "Les valeurs ne proviennent d'aucune étude : elles servent uniquement à tester l'outil.",
    "Un résultat publié ne vaut que dans les conditions de l'étude qui le rapporte."
  ]
});
