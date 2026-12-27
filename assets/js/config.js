/*
 * Configuration centrale du site.
 * Tout ce qui est propre à la marque (nom, palette, coordonnées) se modifie ici.
 * Les valeurs `null` sont des informations réelles encore à fournir : le site
 * affiche alors « À compléter » au lieu d'inventer un contenu.
 */
window.SITE_CONFIG = {
  brand: {
    // Nom provisoire : sa disponibilité (marque, nom de domaine) n'a pas été vérifiée.
    name: "Peptigen",
    // Logo en deux couleurs : début (foncé ou blanc) + fin (bleu).
    logo: { start: "PEPTI", end: "GEN" },
    provisional: true,
    baseline: "Références peptidiques · Traçabilité par lot"
  },

  // Mode démonstration : panier simulé, aucun paiement, aucune commande réelle.
  demoMode: true,

  locale: "fr-FR",
  currency: "EUR",

  // Palette : injectée dans les variables CSS au démarrage.
  palette: {
    ivory: "#F6F2E9",        // fond de page
    paper: "#FCFAF5",        // surfaces (cartes, formulaires)
    ink: "#0F1E2E",          // bleu nuit : texte et aplats sombres
    inkSoft: "#3C4A5B",      // texte secondaire
    muted: "#66727F",        // texte tertiaire
    line: "#DCD5C5",         // bordures fines
    accent: "#2A9BFF",       // bleu du logo : illustrations et aplats
    accentStrong: "#1466C2", // bleu foncé : liens et boutons (contraste texte)
    accentSoft: "#E2EEFB"    // fond d'accent
  },

  // Coordonnées et informations légales : à fournir par le propriétaire.
  company: {
    legalName: null,
    legalForm: null,
    registration: null,
    vatNumber: null,
    address: null,
    publisher: null,
    host: null
  },
  contact: {
    email: null,
    phone: null,
    hours: null
  },

  stock: {
    defaultLowThreshold: 5
  },

  // Avertissement affiché à la première visite (« recherche uniquement »).
  // afficher: false pour le retirer. Il est redemandé après `joursAvantRedemande` jours.
  researchNotice: {
    afficher: true,
    titre: "Produits destinés à la recherche uniquement",
    texte: [
      "Les produits présentés sur ce site sont destinés exclusivement à la recherche scientifique en laboratoire.",
      "Ils ne sont pas destinés à l’usage humain ou vétérinaire, ni à un usage alimentaire, médical, cosmétique ou diagnostique.",
      "Les informations de ce site sont fournies à titre informatif. Elles ne constituent pas un conseil médical et ne remplacent pas l’avis d’un professionnel de santé."
    ],
    // Une case à cocher par phrase : toutes doivent être cochées pour entrer.
    confirmations: [
      "Je confirme avoir 21 ans ou plus.",
      "Je confirme consulter ce site dans le cadre d’une activité de recherche et comprendre que ces produits ne sont pas destinés à l’usage humain."
    ],
    boutonEntrer: "Entrer sur le site",
    boutonQuitter: "Quitter",
    adresseQuitter: "https://www.google.com",
    joursAvantRedemande: 30
  },

  // Intro animée, jouée au premier clic vers les peptides (catalogue, famille ou fiche), une fois par visite.
  // afficher: false pour la retirer. Les flacons viennent des photos dans intro/images/.
  intro: {
    afficher: true,
    sauf: ["col-eau-bacterio-accessoires"], // familles qui ne lancent pas l’intro
    mots: ["Clarté", "Traçabilité", "Rigueur"],
    bouton: "Accéder à la boutique"
  },

  // Accueil : référence mise en avant (choix éditorial, sans lien avec les ventes).
  // Indiquez le `slug` d'une référence du catalogue ; à défaut, la première disponible est utilisée.
  home: {
    featuredProductSlug: "peptide-demo-alpha"
  },

  // Préfixe des clés de stockage local (données de démonstration du navigateur).
  storagePrefix: "sequence-lab-demo:"
};
