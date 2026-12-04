/*
 * Contenus éditoriaux : FAQ et pages d'information.
 *
 * Règle : aucune politique, aucun délai, aucun statut juridique n'est inventé.
 * Chaque point qui dépend d'une décision du propriétaire est listé dans `todos`
 * et s'affiche comme un champ « À compléter ».
 */
window.App = window.App || {};
App.data = App.data || {};

App.data.faq = [
  {
    group: "Démonstration et commande",
    items: [
      {
        q: "Puis-je passer une vraie commande sur ce site ?",
        a: "Non. Cette version est une démonstration : le panier et la confirmation sont simulés, aucun paiement n’est proposé, aucune donnée bancaire n’est demandée et rien n’est expédié."
      },
      {
        q: "Les prix et les stocks affichés sont-ils réels ?",
        a: "Non. Les références, formats, prix, quantités et numéros de lot sont des données de démonstration. Ils seront remplacés par le catalogue réel avant toute mise en vente."
      },
      {
        q: "Comment suivre une commande ?",
        a: "Dans l’espace client, rubrique « Commandes ». Dans cette démonstration, seules les commandes simulées depuis ce navigateur y apparaissent, avec le statut « Simulée ».",
        todo: "Étapes de suivi réelles (préparation, expédition, numéro de suivi transporteur)."
      }
    ]
  },
  {
    group: "Livraison et retours",
    items: [
      {
        q: "Quels sont les délais et les frais de livraison ?",
        a: "Ces informations ne sont pas encore définies.",
        todo: "Transporteurs, délais, frais et seuil éventuel de gratuité."
      },
      {
        q: "Dans quels pays livrez-vous ?",
        a: "La liste des destinations n’est pas arrêtée. Elle dépend du cadre applicable à chaque produit dans chaque pays et doit être validée avant toute expédition.",
        todo: "Pays desservis et restrictions par produit, validés par le propriétaire et ses conseils."
      },
      {
        q: "Puis-je retourner un produit ?",
        a: "La politique de retour n’est pas encore rédigée.",
        todo: "Conditions de retour, délais et modalités de remboursement."
      }
    ]
  },
  {
    group: "Documents qualité",
    items: [
      {
        q: "Où trouver le certificat d’analyse (COA) d’un lot ?",
        a: "Sur chaque fiche produit, le bloc « Documents du lot » liste les lots du format choisi. La page « Qualité & COA » permet aussi de rechercher un numéro de lot."
      },
      {
        q: "Pourquoi certains lots affichent-ils « Document à ajouter » ?",
        a: "Un certificat n’est affiché que s’il a été réellement fourni pour ce lot précis. Tant qu’aucun document authentique n’est enregistré, le site l’indique au lieu d’afficher un résultat."
      }
    ]
  },
  {
    group: "Compte",
    items: [
      {
        q: "Faut-il créer un compte ?",
        a: "Dans cette démonstration, l’espace client est une maquette sans authentification : les informations saisies restent dans votre navigateur.",
        todo: "Modalités de création de compte et de connexion."
      }
    ]
  }
];

App.data.pages = {
  "a-propos": {
    title: "À propos",
    description: "Présentation du projet de boutique spécialisée et de sa démarche de traçabilité par lot.",
    lead: "Une boutique spécialisée, sobre et centrée sur la traçabilité. Cette page décrit le projet ; les informations sur la société seront ajoutées lorsqu’elles auront été fournies.",
    sections: [
      {
        h: "Le projet",
        body: [
          "L’objectif est de proposer à des acheteurs professionnels un catalogue de références peptidiques clair, où chaque format est relié à son numéro de lot et aux documents d’analyse réellement disponibles.",
          "Le positionnement prévu est la fourniture de références pour un usage de recherche légalement autorisé. Le cadre applicable à chaque produit et à chaque marché reste à valider avant toute mise en vente."
        ]
      },
      {
        h: "Ce que le site ne fait pas",
        body: [
          "Le site ne fournit ni conseil médical, ni indication, ni protocole, ni recommandation d’usage. Il présente des références, leur disponibilité et leurs documents de lot."
        ]
      },
      {
        h: "La société",
        todos: [
          "Dénomination, forme juridique et immatriculation.",
          "Adresse du siège et coordonnées de contact.",
          "Présentation de l’équipe et des fournisseurs, si le propriétaire souhaite la publier."
        ]
      }
    ]
  },

  "livraison": {
    title: "Livraison",
    description: "Structure de la page Livraison : zones, délais, frais et suivi, à compléter avec les conditions réelles.",
    lead: "Aucune expédition n’est activée dans cette démonstration. La structure ci-dessous attend les conditions réelles.",
    sections: [
      { h: "Zones desservies", todos: ["Liste des pays livrés et restrictions éventuelles par produit, après validation du cadre applicable à chaque destination."] },
      { h: "Délais de préparation et d’acheminement", todos: ["Délai de préparation.", "Délais indicatifs par zone et par transporteur."] },
      { h: "Frais de livraison", todos: ["Grille tarifaire et seuil éventuel de gratuité."] },
      { h: "Conditionnement et transport", todos: ["Conditions de conditionnement et de température, si elles s’appliquent aux produits vendus."] },
      { h: "Suivi", body: ["Le suivi sera consultable depuis l’espace client, rubrique « Commandes »."], todos: ["Format des numéros de suivi et lien vers le transporteur."] }
    ]
  },

  "retours": {
    title: "Retours",
    description: "Structure de la page Retours et remboursements, à compléter avec la politique réelle.",
    lead: "La politique de retour n’a pas encore été définie. Rien de ce qui suit ne constitue un engagement.",
    sections: [
      { h: "Conditions d’acceptation d’un retour", todos: ["Cas acceptés et cas exclus.", "État attendu du produit et de son emballage."] },
      { h: "Délai et démarche", todos: ["Délai pour signaler un problème.", "Procédure et adresse de retour."] },
      { h: "Remboursement ou remplacement", todos: ["Modalités et délais de remboursement."] },
      { h: "Droit de rétractation", todos: ["Règles applicables selon le statut de l’acheteur (professionnel ou consommateur) et le pays, à valider par un conseil juridique."] }
    ]
  },

  "confidentialite": {
    title: "Confidentialité",
    description: "Structure de la politique de confidentialité, à compléter avant toute collecte réelle de données.",
    lead: "Cette démonstration n’envoie aucune donnée à un serveur : panier, favoris, commandes simulées et profil sont enregistrés uniquement dans le stockage local de votre navigateur.",
    sections: [
      {
        h: "Données de la démonstration",
        body: [
          "Vous pouvez effacer ces données à tout moment en vidant les données de site de votre navigateur. Aucune mesure d’audience ni aucun cookie tiers n’est installé par ce site."
        ]
      },
      { h: "Responsable du traitement", todos: ["Identité et coordonnées du responsable du traitement."] },
      { h: "Données collectées et finalités", todos: ["Liste des données réellement collectées (compte, commande, contact) et finalités associées."] },
      { h: "Durées de conservation et destinataires", todos: ["Durées de conservation.", "Sous-traitants (hébergeur, paiement, transport, e-mail)."] },
      { h: "Vos droits", todos: ["Modalités d’exercice des droits d’accès, de rectification et de suppression, et contact dédié."] },
      { h: "Cookies", todos: ["Inventaire des cookies et outil de consentement, si des traceurs sont ajoutés."] }
    ]
  },

  "conditions": {
    title: "Conditions générales de vente",
    description: "Structure des conditions générales de vente, à faire rédiger et valider avant toute vente.",
    lead: "Aucune vente n’est conclue sur ce site de démonstration. Les conditions ci-dessous sont une trame à faire rédiger et valider par un conseil compétent.",
    sections: [
      { h: "Vendeur", todos: ["Identité complète du vendeur."] },
      { h: "Produits et acheteurs concernés", todos: ["Nature des produits, usage prévu et catégories d’acheteurs admises.", "Vérifications éventuelles demandées à l’acheteur."] },
      { h: "Prix et paiement", todos: ["Devise, taxes, moyens de paiement acceptés."] },
      { h: "Commande, livraison et transfert des risques", todos: ["Étapes de validation d’une commande.", "Renvoi vers les conditions de livraison."] },
      { h: "Retours, garanties et responsabilité", todos: ["Renvoi vers la politique de retour.", "Garanties et limites de responsabilité applicables."] },
      { h: "Droit applicable et litiges", todos: ["Droit applicable, médiation et juridiction compétente."] }
    ]
  },

  "mentions-legales": {
    title: "Mentions légales",
    description: "Structure des mentions légales, à compléter avec les informations réelles de l’éditeur et de l’hébergeur.",
    lead: "Le nom affiché sur ce site est provisoire. Aucune société, adresse ou immatriculation n’est déclarée ici tant qu’elle n’a pas été fournie.",
    sections: [
      { h: "Éditeur du site", todos: ["Dénomination sociale et forme juridique.", "Numéro d’immatriculation et numéro de TVA.", "Adresse du siège et contact."] },
      { h: "Directeur de la publication", todos: ["Nom du directeur de la publication."] },
      { h: "Hébergeur", todos: ["Nom, adresse et contact de l’hébergeur."] },
      { h: "Propriété intellectuelle", todos: ["Titulaires des droits sur les textes, visuels et marques."] }
    ]
  }
};
