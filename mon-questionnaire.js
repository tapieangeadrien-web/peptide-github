/*
 * ═══════════════════════════════════════════════════════════════════════
 *   MON QUESTIONNAIRE — le seul fichier à remplir pour changer le
 *   questionnaire de l'accueil (« Trouvez le vôtre en deux questions »).
 * ═══════════════════════════════════════════════════════════════════════
 *
 * COMMENT ÇA MARCHE
 *   Le visiteur clique une réponse à la question 1, et s'il veut une réponse à la question 2.
 *   Le site affiche alors : la phrase de conseil + UN bouton vers une famille du catalogue.
 *
 * COMMENT FAIRE
 *   1. Changez les textes entre les guillemets "…".
 *   2. Enregistrez le fichier, puis rechargez la page du site.
 *   3. Pour une réponse de plus : copiez une ligne  { … },  et collez-la juste en dessous.
 *
 * RÈGLES
 *   - « famille » : écrivez le NOM d'une famille de la gamme Sport et beauté, exactement comme sur le site.
 *     Familles :   Créatine · Magnésium et vitamines B · Soins aux peptides cosmétiques · Collagène + vitamine C
 *     Par format : Poudres · Gélules · Gummies
 *     Précises :   Créatine en poudre · Créatine en gélules · Créatine en gummies · Magnésium ·
 *                  Vitamines en gummies · Collagène en gummies
 *   - Le questionnaire ne mène qu'à la gamme Sport et beauté. Une famille de références de recherche
 *     n'est pas acceptée : la réponse reste affichée, mais sans bouton vers cette famille.
 *   - Une famille sans produit est sautée toute seule : jamais de bouton vers une page vide.
 *   - Le nombre de produits sur le bouton est compté tout seul.
 *   - « conseil » : uniquement des allégations autorisées (compléments : registre UE 432/2012 ;
 *     cosmétiques : effets sur l'apparence). Pas de promesse de résultat.
 *   - Dans un texte, utilisez l'apostrophe ’  et non  '  ni  "
 *   - Ne supprimez pas les virgules en fin de ligne.
 *
 * En cas d'erreur de saisie, un bandeau rouge en bas de l'écran indique quoi corriger.
 */

var MON_QUESTIONNAIRE = {

  afficher: true,             // false = le questionnaire disparaît de l'accueil

  /* ───────────── Les textes ───────────── */
  petitTitre: "Aide au choix",
  titre: "Trouvez le vôtre",
  titreEnItalique: "en deux questions",
  texte: "Dites-nous votre objectif et le format que vous préférez : nous vous montrons les produits qui conviennent.",
  boutonSurTelephone: "Trouver le mien en 2 questions",
  phraseAvantDeChoisir: "Choisissez votre objectif : le conseil et les produits s’affichent ici.",
  debutDuBouton: "Voir",      // le bouton affiche : Voir + texteDuLien, ex. « Voir les créatines (3) → »
  mention: "Les compléments alimentaires ne remplacent pas une alimentation variée et équilibrée ni un mode de vie sain.",

  /* ───────────── Question 1 : l'objectif ───────────── */
  question1: "Votre objectif…",
  reponses1: [
    {
      bouton: "Force",
      conseil: "Sur les efforts courts et intenses, la créatine est l’ingrédient qui a fait ses preuves : elle augmente la performance physique lors d’exercices brefs et intenses répétés, à raison de 3 g par jour.",
      famille: "Créatine",
      texteDuLien: "les créatines"
    },
    {
      bouton: "Endurance",
      conseil: "Sur l’endurance, aucun complément ne remplace l’entraînement : le magnésium contribue à réduire la fatigue et au fonctionnement normal des muscles.",
      famille: "Magnésium et vitamines B",
      texteDuLien: "le magnésium et les vitamines B"
    },
    {
      bouton: "Peau",
      conseil: "Un sérum agit sur l’apparence de la peau, pas en profondeur : les peptides cosmétiques s’utilisent chaque jour, sur une peau propre, matin ou soir.",
      famille: "Soins aux peptides cosmétiques",
      texteDuLien: "les soins aux peptides"
    },
    {
      bouton: "Articulations",
      conseil: "Le collagène seul n’a aucun effet reconnu : c’est la vitamine C qui contribue à la formation normale de collagène pour le fonctionnement normal des cartilages.",
      famille: "Collagène + vitamine C",
      texteDuLien: "le collagène + vitamine C"
    }
  ],

  /* ───────────── Question 2 : le format ───────────── */
  question2: "Vous le préférez en…",
  reponses2: [
    { bouton: "Poudre",  famille: "Poudres", texteDuLien: "les poudres" },
    { bouton: "Gélules", famille: "Gélules", texteDuLien: "les gélules" },
    { bouton: "Gummies", famille: "Gummies", texteDuLien: "les gummies" }
  ],

  /* ───────────── Cas particuliers (facultatif) ─────────────
     Quand le visiteur choisit CETTE réponse 1 ET CETTE réponse 2, le bouton mène à une famille précise.
     Sans ligne ici pour une paire, le bouton mène à la famille de la réponse 1.
     « reponse1 » et « reponse2 » : le texte exact du bouton, comme écrit plus haut. */
  casParticuliers: [
    { reponse1: "Force",         reponse2: "Poudre",  famille: "Créatine en poudre",   texteDuLien: "la créatine en poudre" },
    { reponse1: "Force",         reponse2: "Gélules", famille: "Créatine en gélules",  texteDuLien: "la créatine en gélules" },
    { reponse1: "Force",         reponse2: "Gummies", famille: "Créatine en gummies",  texteDuLien: "la créatine en gummies" },
    { reponse1: "Endurance",     reponse2: "Gélules", famille: "Magnésium",            texteDuLien: "le magnésium" },
    { reponse1: "Endurance",     reponse2: "Gummies", famille: "Vitamines en gummies", texteDuLien: "les vitamines en gummies" },
    { reponse1: "Articulations", reponse2: "Gummies", famille: "Collagène en gummies", texteDuLien: "le collagène en gummies" }
  ]

};
