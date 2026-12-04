/*
 * Configuration centrale du site.
 * Tout ce qui est propre à la marque (nom, palette, coordonnées) se modifie ici.
 * Les valeurs `null` sont des informations réelles encore à fournir : le site
 * affiche alors « À compléter » au lieu d'inventer un contenu.
 */
window.SITE_CONFIG = {
  brand: {
    // Nom provisoire : sa disponibilité (marque, nom de domaine) n'a pas été vérifiée.
    name: "Séquence Lab",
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
    accent: "#35B8B3",       // turquoise : illustrations et aplats
    accentStrong: "#0A6F6D", // turquoise foncé : liens et boutons (contraste texte)
    accentSoft: "#DDEFEC"    // fond d'accent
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

  // Accueil : référence mise en avant (choix éditorial, sans lien avec les ventes).
  // Indiquez le `slug` d'une référence du catalogue ; à défaut, la première disponible est utilisée.
  home: {
    featuredProductSlug: "peptide-demo-alpha"
  },

  // Préfixe des clés de stockage local (données de démonstration du navigateur).
  storagePrefix: "sequence-lab-demo:"
};
