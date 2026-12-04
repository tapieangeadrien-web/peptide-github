/*
 * ATTENTION : le site lit maintenant « mon-questionnaire.js » (à la racine), plus simple à remplir.
 * Ce fichier-ci ne sert plus que de secours si mon-questionnaire.js contient une erreur de saisie.
 *
 * Contenu du questionnaire (gamme sport et beauté). Les phrases de conseil n'utilisent que des allégations
 * autorisées (registre UE 432/2012 pour les compléments, effets d'apparence pour les cosmétiques) :
 * voir QUESTIONNAIRE-OBJECTIFS.md. Aucune référence de recherche (flacons en mg) comme cible.
 *
 * Chaque cible : { lien: "#/catalogue?cat=<famille>", nom: "texte du bouton", nb: nombre de produits }.
 * Mettre `null` tant que la famille n'existe pas dans le catalogue : le bouton passe à la suivante.
 * `nb` à 0 : le nombre n'est pas affiché (à calculer depuis le catalogue lors du branchement).
 */
window.App = window.App || {};
App.data = App.data || {};

App.data.questionnaire = {
  surTitre: "Aide au choix",
  titre: "Trouvez le vôtre",
  titreItalique: "en deux questions",
  texte: "Dites-nous votre objectif et le format que vous préférez : nous vous montrons les produits qui conviennent.",
  boutonTelephone: "Trouver le mien en 2 questions",
  question1: "Votre objectif…",
  question2: "Vous le préférez en…",
  invitation: "Choisissez votre objectif : le conseil et les produits s’affichent ici.",
  prefixe: "Voir",
  mention: "Les compléments alimentaires ne remplacent pas une alimentation variée et équilibrée ni un mode de vie sain.",
  // Page par défaut : toute la gamme sport et beauté (jamais les références de recherche).
  secours: { lien: "#/catalogue?univers=sport-beaute", nom: "toute la gamme sport et beauté", nb: 0 },
  q1: [
    {
      libelle: "Force", prioritaire: true,
      conseil: "Sur les efforts courts et intenses, la créatine est l’ingrédient qui a fait ses preuves : elle augmente la performance physique lors d’exercices brefs et intenses répétés, à raison de 3 g par jour.",
      cible: { lien: "#/catalogue?cat=creatine", nom: "les créatines", nb: 0 }
    },
    {
      libelle: "Endurance", prioritaire: true,
      conseil: "Sur l’endurance, aucun complément ne remplace l’entraînement : le magnésium contribue à réduire la fatigue et au fonctionnement normal des muscles.",
      cible: { lien: "#/catalogue?cat=endurance", nom: "le magnésium et les vitamines B", nb: 0 }
    },
    {
      libelle: "Peau", prioritaire: true,
      conseil: "Un sérum agit sur l’apparence de la peau, pas en profondeur : les peptides cosmétiques s’utilisent chaque jour, sur une peau propre, matin ou soir.",
      cible: { lien: "#/catalogue?cat=soins-peptides", nom: "les soins aux peptides", nb: 0 }
    },
    {
      libelle: "Articulations", prioritaire: true,
      conseil: "Le collagène seul n’a aucun effet reconnu : c’est la vitamine C qui contribue à la formation normale de collagène pour le fonctionnement normal des cartilages.",
      cible: { lien: "#/catalogue?cat=collagene-vitamine-c", nom: "le collagène + vitamine C", nb: 0 }
    }
  ],
  q2: [
    { libelle: "Poudre", conseil: "", cible: { lien: "#/catalogue?cat=format-poudre", nom: "les poudres", nb: 0 } },
    { libelle: "Gélules", conseil: "", cible: { lien: "#/catalogue?cat=format-gelules", nom: "les gélules", nb: 0 } },
    { libelle: "Gummies", conseil: "", cible: { lien: "#/catalogue?cat=format-gummies", nom: "les gummies", nb: 0 } }
  ],
  combinaisons: {
    "0|0": { conseil: "", cible: { lien: "#/catalogue?cat=creatine-poudre", nom: "la créatine en poudre", nb: 0 } },
    "0|1": { conseil: "", cible: { lien: "#/catalogue?cat=creatine-gelules", nom: "la créatine en gélules", nb: 0 } },
    "0|2": { conseil: "", cible: { lien: "#/catalogue?cat=creatine-gummies", nom: "la créatine en gummies", nb: 0 } },
    "1|1": { conseil: "", cible: { lien: "#/catalogue?cat=magnesium", nom: "le magnésium", nb: 0 } },
    "1|2": { conseil: "", cible: { lien: "#/catalogue?cat=vitamines-gummies", nom: "les vitamines en gummies", nb: 0 } },
    "3|2": { conseil: "", cible: { lien: "#/catalogue?cat=collagene-gummies", nom: "le collagène en gummies", nb: 0 } }
  }
};
