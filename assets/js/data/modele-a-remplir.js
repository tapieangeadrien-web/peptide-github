/*
 * MODÈLE À REMPLIR — ce fichier n'est pas chargé par le site.
 *
 * Pour vos produits, le plus simple est le fichier « mes-produits.js » à la racine du site :
 * il se remplit sans identifiants techniques et le site le lit tout seul.
 * Ce modèle-ci reste utile pour les informations de la société (bloc 5).
 *
 * Mode d'emploi :
 *   1. Copiez un bloc ci-dessous.
 *   2. Collez-le dans le bon fichier (indiqué au-dessus de chaque bloc).
 *   3. Remplacez chaque valeur entre « < > » ; laissez `null` ce que vous ne savez pas encore.
 *   4. Enregistrez, rechargez la page, et vérifiez au besoin avec :
 *        node --check assets/js/data/catalog.js
 *
 * Règles rapides :
 *   - Textes entre guillemets droits "…" ; dans un texte, utilisez l'apostrophe ’ (pas ').
 *   - Prix avec un point : 29.99 (pas 29,99), sans le symbole €.
 *   - Dates au format "AAAA-MM-JJ".
 *   - Une virgule après chaque bloc } quand un autre bloc suit.
 *   - id, slug et sku doivent être uniques dans tout le site.
 */


/* ========================================================================
   1. FAMILLE DE PRODUITS  →  à coller dans data/catalog.js,
      à l'intérieur de  App.data.categories = [ … ];
   ======================================================================== */

{
  id: "<identifiant-court>",          // ex. "soins-visage" — minuscules et tirets, jamais affiché
  universe: "sport-beaute",            // "sport-beaute" ou "recherche" (voir App.data.universes)
  specSet: "cosmetique",               // champs de la fiche : "complement", "cosmetique" ou "recherche"
  name: "<Nom affiché de la famille>", // ex. "Soins du visage"
  description: "<Une phrase qui décrit la famille.>"
  // hidden: true  → collection masquée (ex. "format-gummies") : pas de carte sur l'accueil,
  //                 mais utilisable dans un lien #/catalogue?cat=… et par le questionnaire.
},


/* ========================================================================
   2. PRODUIT  →  à coller dans data/catalog.js,
      à l'intérieur de  App.data.products = [ … ];
   ======================================================================== */

{
  id: "<p-identifiant>",               // ex. "p-serum-01" — unique, jamais affiché
  slug: "<adresse-de-la-fiche>",       // ex. "serum-visage-peptides" — devient #/produit/serum-visage-peptides
  sku: "<REF-BASE>",                   // ex. "SL-SER01" — votre référence produit
  name: "<Nom affiché du produit>",
  category: "<id de la famille>",      // doit être exactement l'id d'une famille ci-dessus
  collections: ["<id-collection>"],    // collections masquées en plus, ex. ["creatine-gummies", "format-gummies"]
  summary: "<Description courte et factuelle : ce que c’est, format, conditionnement.>",
  specs: {
    // Complément alimentaire (specSet "complement") :
    ingredients: null,
    portion: null,                     // portion journalière recommandée, telle qu'écrite sur l'étiquette
    allegations: null,                 // uniquement les allégations autorisées (registre UE 432/2012)
    conservation: null
    // Cosmétique (specSet "cosmetique") : inci, utilisation, conservation
    // Recherche (specSet "recherche")   : sequence, masseMolaire, cas, forme, conservation
  },
  variants: [
    // Un format par ligne. Le sku de chaque format doit être unique.
    { sku: "<REF-BASE-FORMAT1>", format: "<ex. 30 ml>", price: 0 },
    { sku: "<REF-BASE-FORMAT2>", format: "<ex. 50 ml>", price: 0 }
  ]
},


/* ========================================================================
   3. LOT (stock reçu)  →  à coller dans data/lots.js,
      à l'intérieur de  App.data.lots = [ … ];
      Un bloc par arrivage et par format.
   ======================================================================== */

{
  id: "<l-identifiant>",               // ex. "l-101" — unique
  variantSku: "<REF-BASE-FORMAT1>",    // doit être exactement le sku d'un format ci-dessus
  lotNumber: "<numéro inscrit sur le produit>",
  receivedAt: "<AAAA-MM-JJ>",
  quantity: 0,                         // nombre d'unités disponibles
  lowThreshold: 5,                     // « Stock bas » à partir de cette quantité
  coa: null                            // remplacez par le bloc 4 quand vous avez le vrai document
},


/* ========================================================================
   4. CERTIFICAT D'ANALYSE / DOCUMENT DU LOT  →  remplace  coa: null
      dans le lot concerné. Placez le PDF dans le dossier documents/coa/.
      N'utilisez que le document réellement reçu pour CE lot.
   ======================================================================== */

coa: {
  lab: "<Nom du laboratoire indiqué sur le document>",
  method: "<Méthode indiquée sur le document>",
  analysedAt: "<AAAA-MM-JJ>",
  fileUrl: "documents/coa/<nom-du-fichier>.pdf",
  updatedAt: "<AAAA-MM-JJ>"
},


/* ========================================================================
   5. INFORMATIONS DE LA SOCIÉTÉ  →  dans config.js, remplacez les null
   ======================================================================== */

company: {
  legalName: "<Raison sociale>",
  legalForm: "<SAS, SARL, EI…>",
  registration: "<SIRET / RCS>",
  vatNumber: "<Numéro de TVA intracommunautaire>",
  address: "<Adresse du siège>",
  publisher: "<Directeur de la publication>",
  host: "<Hébergeur : nom, adresse, contact>"
},
contact: {
  email: "<contact@votre-domaine.fr>",
  phone: "<numéro>",
  hours: "<ex. du lundi au vendredi, 9 h – 17 h>"
},
