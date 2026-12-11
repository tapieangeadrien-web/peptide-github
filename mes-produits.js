/*
 * ═══════════════════════════════════════════════════════════════════════
 *   MES PRODUITS — le seul fichier à remplir pour mettre vos références
 *   sur le site. Le site le lit tout seul à chaque rechargement de page.
 * ═══════════════════════════════════════════════════════════════════════
 *
 * COMMENT FAIRE
 *   1. Remplissez un bloc ci-dessous (entre les guillemets "…").
 *   2. Enregistrez le fichier, puis rechargez la page du site.
 *   3. Pour un produit de plus : copiez un bloc entier, de  {  jusqu'à  },
 *      et collez-le juste en dessous.
 *
 * RÈGLES
 *   - Ce que vous ne savez pas encore : laissez ""  → le site affiche « À compléter ».
 *   - Un bloc dont le nom est vide ("") est ignoré.
 *   - Prix avec un point, sans € : 24.90   (pas 24,90)
 *   - Dates : "2026-12-03"  (année-mois-jour)
 *   - Dans un texte, utilisez l'apostrophe ’  et non  '  ni  "
 *   - Ne supprimez pas les virgules en fin de ligne.
 *   - Description : seulement des faits (ce que c'est, forme, conditionnement).
 *
 * En cas d'erreur de saisie, un bandeau rouge en bas de l'écran indique quoi corriger.
 */

/* true  = vos produits s'ajoutent aux produits de démonstration.
   false = le site n'affiche QUE vos produits (à mettre quand vous avez fini). */
var AFFICHER_LA_DEMO = false;

/* ═══════════════════════════════════════════════════════════════════════
   COLLECTIONS — le menu « Collections » à gauche du catalogue.
   - « produits » : les NOMS des produits, écrits comme dans « nom » plus bas
     (majuscules et accents sans importance).
   - Un produit peut être dans plusieurs collections.
   - Une collection sans produit n’apparaît pas dans le menu.
   - Pour une collection de plus : copiez une ligne  { … },  et changez le nom.
   ═══════════════════════════════════════════════════════════════════════ */
var MES_COLLECTIONS = [
  {
    nom: "Meilleures ventes",
    // Mettez ici vos VRAIES meilleures ventes, quand vous les connaîtrez.
    produits: []
  },
  {
    nom: "Packs & mélanges",
    // Flacons qui contiennent plusieurs peptides en même temps.
    produits: ["Retatrutide + Tesamorelin", "Wolverine", "CJC-1295 sans DAC + Ipamorelin", "Tesamorelin + Ipamorelin",
               "Selank + Semax", "Glow", "Klow"]
  },
  {
    nom: "Gestion du poids & Métabolisme",
    produits: ["Retatrutide", "Retatrutide + Tesamorelin", "MOTS-c", "AOD-9604", "Tesamorelin", "Cagrilintide", "5-amino-1MQ", "SLU-PP-332"]
  },
  {
    nom: "Agonistes GLP-1 / incrétines",
    produits: ["Retatrutide"]
  },
  {
    nom: "Peptides métaboliques",
    produits: ["MOTS-c", "AOD-9604", "Tesamorelin", "Cagrilintide", "5-amino-1MQ", "SLU-PP-332", "NAD+"]
  },
  {
    nom: "Performance & Récupération",
    produits: ["BPC-157", "TB-500", "Wolverine", "Ipamorelin", "CJC-1295 sans DAC",
               "CJC-1295 sans DAC + Ipamorelin", "Sermorelin", "IGF-1 LR3", "KPV", "CJC-1295 avec DAC", "GHRP-2", "GHRP-6", "Tesamorelin + Ipamorelin", "Ara-290"]
  },
  {
    nom: "Longévité, bien-être & esthétique",
    produits: ["GHK-Cu", "AHK-Cu", "Glow", "Klow", "Epithalon", "SS-31", "Glutathion",
               "Selank", "Semax", "Selank + Semax", "DSIP", "MT-1", "MT-2", "PT-141",
               "Kisspeptine-10", "SNAP-8", "NAD+"]
  },
  {
    nom: "Eau bactério & Accessoires",
    // Ajoutez vos accessoires comme des produits plus bas, puis écrivez leur nom ici.
    produits: ["Eau bactériostatique", "Eau stérile"]
  }
];

/* Formats et prix repris de universmp.com (relevés le 2026-12-03).
   Séquences, masses molaires et numéros CAS : valeurs publiques des molécules,
   À VÉRIFIER sur la fiche de votre fournisseur. Champ vide = donnée qui dépend du fournisseur.
   Stock, lot et certificat : à remplir avec VOS flacons (stock 0 = affiché « épuisé »). */
var MES_PRODUITS = [

  /* ───────────── Produit 1 ───────────── */
  {
    nom: "MOTS-c",                    // ex. "Nom de la référence"
    reference: "SL-001",              // votre code produit, ex. "SL-001"
    famille: "Peptides unitaires",   // Peptides unitaires · Associations · Standards analytiques · Coffrets de référence
                                     // (ou un nouveau nom : la famille est créée toute seule)
    description: "Peptide de 16 acides aminés, poudre lyophilisée en flacon.",

    // Valeurs publiques du MOTS-c : à vérifier sur la fiche de votre fournisseur.
    sequence: "MRWQEMGYIFYPRKLR",     // tel qu'écrit sur la fiche du fournisseur
    masseMolaire: "2174,6 g/mol",     // ex. "1419,5 g/mol"
    cas: "1627580-64-6",              // numéro CAS
    forme: "Poudre lyophilisée",      // ex. "Poudre lyophilisée"
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",           // ex. "Entre 2 et 8 °C, à l’abri de la lumière"

    formats: [
      {
        format: "10 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "20 mg",           // ex. "5 mg"
        prix: 54.99,
        stock: 100,               // nombre d'unités disponibles
        alerteStockBas: 5,      // « Stock bas » affiché à partir de cette quantité
        lot: "1",                // numéro de lot inscrit sur le produit
        recuLe: "",             // date de réception, ex. "2026-12-03"
        // Certificat d'analyse de CE lot. Placez le PDF dans le dossier documents/coa/
        coaFichier: "",         // ex. "documents/coa/lot-1234.pdf"
        coaLaboratoire: "",     // nom du laboratoire écrit sur le document
        coaMethode: "",         // méthode écrite sur le document, ex. "HPLC"
        coaDate: ""             // date d'analyse, ex. "2026-11-20"
      },
      {
        format: "40 mg",
        prix: 94.99,
        stock: 0,               // à remplir : nombre de flacons de 40 mg reçus
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot du flacon de 40 mg
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 2 ───────────── */
  {
    nom: "BPC-157",
    reference: "SL-002",
    famille: "Peptides unitaires",
    description: "Peptide de 15 acides aminés, poudre lyophilisée en flacon.",

    sequence: "GEPPPGKPADDAGLV",
    masseMolaire: "1419,5 g/mol",
    cas: "137525-51-0",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 39.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 3 ───────────── */
  {
    nom: "TB-500",
    reference: "SL-003",
    famille: "Peptides unitaires",
    description: "Peptide dérivé de la thymosine bêta-4, poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 59.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 99.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 4 ───────────── */
  {
    nom: "GHK-Cu",
    reference: "SL-004",
    famille: "Peptides unitaires",
    description: "Tripeptide associé à un ion cuivre, poudre lyophilisée en flacon.",

    sequence: "Gly-His-Lys (complexe de cuivre)",
    masseMolaire: "403,9 g/mol",
    cas: "89030-95-5",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "50 mg",
        prix: 29.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "100 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 5 ───────────── */
  {
    nom: "AHK-Cu",
    reference: "SL-005",
    famille: "Peptides unitaires",
    description: "Tripeptide associé à un ion cuivre, poudre lyophilisée en flacon.",

    sequence: "Ala-His-Lys (complexe de cuivre)",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "50 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "100 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 6 ───────────── */
  {
    nom: "Ipamorelin",
    reference: "SL-006",
    famille: "Peptides unitaires",
    description: "Pentapeptide de synthèse, poudre lyophilisée en flacon.",

    sequence: "Aib-His-D-2Nal-D-Phe-Lys-NH2",
    masseMolaire: "711,9 g/mol",
    cas: "170851-70-4",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 44.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 64.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 7 ───────────── */
  {
    nom: "CJC-1295 sans DAC",
    reference: "SL-007",
    famille: "Peptides unitaires",
    description: "Peptide de synthèse de 29 acides aminés, poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 79.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 8 ───────────── */
  {
    nom: "Sermorelin",
    reference: "SL-008",
    famille: "Peptides unitaires",
    description: "Peptide de synthèse de 29 acides aminés, poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "3357,9 g/mol",
    cas: "86168-78-7",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 9 ───────────── */
  {
    nom: "Tesamorelin",
    reference: "SL-009",
    famille: "Peptides unitaires",
    description: "Peptide de synthèse de 44 acides aminés, poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "5135,9 g/mol",
    cas: "218949-48-5",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "20 mg",
        prix: 89.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 10 ───────────── */
  {
    nom: "IGF-1 LR3",
    reference: "SL-010",
    famille: "Peptides unitaires",
    description: "Analogue de synthèse de l’IGF-1 (83 acides aminés), poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "1 mg",
        prix: 99.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 11 ───────────── */
  {
    nom: "AOD-9604",
    reference: "SL-011",
    famille: "Peptides unitaires",
    description: "Fragment de synthèse de 16 acides aminés, poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "1815,1 g/mol",
    cas: "221231-10-3",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 29.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 54.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 12 ───────────── */
  {
    nom: "Selank",
    reference: "SL-012",
    famille: "Peptides unitaires",
    description: "Heptapeptide de synthèse, poudre lyophilisée en flacon.",

    sequence: "TKPRPGP",
    masseMolaire: "751,9 g/mol",
    cas: "129954-34-3",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 44.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 13 ───────────── */
  {
    nom: "Semax",
    reference: "SL-013",
    famille: "Peptides unitaires",
    description: "Heptapeptide de synthèse, poudre lyophilisée en flacon.",

    sequence: "MEHFPGP",
    masseMolaire: "813,9 g/mol",
    cas: "80714-61-0",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 44.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 14 ───────────── */
  {
    nom: "KPV",
    reference: "SL-014",
    famille: "Peptides unitaires",
    description: "Tripeptide, poudre lyophilisée en flacon.",

    sequence: "KPV (Lys-Pro-Val)",
    masseMolaire: "342,4 g/mol",
    cas: "67727-97-3",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 34.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 45.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 15 ───────────── */
  {
    nom: "Epithalon",
    reference: "SL-015",
    famille: "Peptides unitaires",
    description: "Tétrapeptide de synthèse, poudre lyophilisée en flacon.",

    sequence: "AEDG (Ala-Glu-Asp-Gly)",
    masseMolaire: "390,4 g/mol",
    cas: "307297-39-8",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "10 mg",
        prix: 19.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "50 mg",
        prix: 44.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 16 ───────────── */
  {
    nom: "DSIP",
    reference: "SL-016",
    famille: "Peptides unitaires",
    description: "Nonapeptide, poudre lyophilisée en flacon.",

    sequence: "WAGGDASGE",
    masseMolaire: "848,8 g/mol",
    cas: "62568-57-4",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 34.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 17 ───────────── */
  {
    nom: "Kisspeptine-10",
    reference: "SL-017",
    famille: "Peptides unitaires",
    description: "Décapeptide, poudre lyophilisée en flacon.",

    sequence: "YNWNSFGLRF-NH2",
    masseMolaire: "1302,4 g/mol",
    cas: "374675-21-5",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 34.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 18 ───────────── */
  {
    nom: "SS-31",
    reference: "SL-018",
    famille: "Peptides unitaires",
    description: "Tétrapeptide de synthèse, poudre lyophilisée en flacon.",

    sequence: "D-Arg-Dmt-Lys-Phe-NH2",
    masseMolaire: "639,8 g/mol",
    cas: "736992-21-5",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "10 mg",
        prix: 39.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "50 mg",
        prix: 134.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 19 ───────────── */
  {
    nom: "MT-1",
    reference: "SL-019",
    famille: "Peptides unitaires",
    description: "Peptide de synthèse de 13 acides aminés, poudre lyophilisée en flacon.",

    sequence: "Ac-Ser-Tyr-Ser-Nle-Glu-His-D-Phe-Arg-Trp-Gly-Lys-Pro-Val-NH2",
    masseMolaire: "1646,9 g/mol",
    cas: "75921-69-6",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "10 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 20 ───────────── */
  {
    nom: "MT-2",
    reference: "SL-020",
    famille: "Peptides unitaires",
    description: "Heptapeptide cyclique de synthèse, poudre lyophilisée en flacon.",

    sequence: "Ac-Nle-cyclo[Asp-His-D-Phe-Arg-Trp-Lys]-NH2",
    masseMolaire: "1024,2 g/mol",
    cas: "121062-08-6",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "10 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 21 ───────────── */
  {
    nom: "PT-141",
    reference: "SL-021",
    famille: "Peptides unitaires",
    description: "Heptapeptide cyclique de synthèse, poudre lyophilisée en flacon.",

    sequence: "Ac-Nle-cyclo[Asp-His-D-Phe-Arg-Trp-Lys]-OH",
    masseMolaire: "1025,2 g/mol",
    cas: "189691-06-3",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "10 mg",
        prix: 29.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 22 ───────────── */
  {
    nom: "SNAP-8",
    reference: "SL-022",
    famille: "Peptides unitaires",
    description: "Octapeptide acétylé, poudre lyophilisée en flacon.",

    sequence: "Ac-Glu-Glu-Met-Gln-Arg-Arg-Ala-Asp-NH2",
    masseMolaire: "1075,2 g/mol",
    cas: "868844-74-0",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "10 mg",
        prix: 39.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 23 ───────────── */
  {
    nom: "Glutathion",
    reference: "SL-023",
    famille: "Peptides unitaires",
    description: "Tripeptide, poudre lyophilisée en flacon.",

    sequence: "γ-Glu-Cys-Gly",
    masseMolaire: "307,3 g/mol",
    cas: "70-18-8",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "600 mg",
        prix: 49.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "1500 mg",
        prix: 94.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 24 ───────────── */
  {
    nom: "Selank + Semax",
    reference: "SL-024",
    famille: "Associations",
    description: "Association de deux peptides, Selank et Semax, en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "20 mg",
        prix: 80.00,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 25 ───────────── */
  {
    nom: "CJC-1295 sans DAC + Ipamorelin",
    reference: "SL-025",
    famille: "Associations",
    description: "Association de deux peptides, CJC-1295 sans DAC et Ipamorelin, en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "10 mg",
        prix: 79.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 26 ───────────── */
  {
    nom: "Glow",
    reference: "SL-026",
    famille: "Associations",
    description: "Mélange GHK-Cu + BPC-157 + TB-500 en un seul flacon (proportions à vérifier sur la fiche du fournisseur).",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "70 mg",
        prix: 79.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 27 ───────────── */
  {
    nom: "Klow",
    reference: "SL-027",
    famille: "Associations",
    description: "Mélange GHK-Cu + KPV + BPC-157 + TB-500 en un seul flacon (proportions à vérifier sur la fiche du fournisseur).",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "80 mg",
        prix: 109.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 28 ───────────── */
  {
    nom: "Wolverine",
    reference: "SL-028",
    famille: "Associations",
    description: "Mélange BPC-157 + TB-500 en un seul flacon (proportions à vérifier sur la fiche du fournisseur).",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "10 mg",
        prix: 49.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "20 mg",
        prix: 89.99,
        stock: 0,               // à remplir : vos flacons
        alerteStockBas: 5,
        lot: "",                // à remplir : numéro de lot
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ═════════════ PRODUIT VIERGE À REMPLIR ═════════════
     Tant que « nom » est vide, ce bloc est ignoré par le site.
     Format vide = ignoré : remplissez seulement ceux dont vous avez besoin.
     Pour un 3ᵉ format : copiez un bloc { format: … } et mettez une virgule entre les deux. */
  {
    nom: "Retatrutide",                    // ex. "Nom du produit"
    reference: "SL-029",
    famille: "Peptides unitaires",
    description: "Peptide de synthèse, poudre lyophilisée en flacon.",            // des faits seulement : ce que c’est, forme, conditionnement

    sequence: "",
    masseMolaire: "",           // ex. "1419,5 g/mol"
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 44.90,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",             // ex. "10 mg"
        prix: 64.90,                // ex. 64.99
        stock: 10,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "15 mg",
        prix: 94.90,
        stock: 10,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "20 mg",
        prix: 114.90,
        stock: 10,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "30 mg",
        prix: 159.90,
        stock: 10,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "40 mg",
        prix: 204.90,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "50 mg",
        prix: 259.90,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "60 mg",
        prix: 294.90,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "Cagrilintide",
    reference: "SL-030",
    famille: "Peptides unitaires",
    description: "Peptide de synthèse (analogue de l’amyline), poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 54.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 99.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "CJC-1295 avec DAC",
    reference: "SL-031",
    famille: "Peptides unitaires",
    description: "Peptide de synthèse avec complexe d’affinité aux médicaments (DAC), poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 99.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 139.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "GHRP-2",
    reference: "SL-032",
    famille: "Peptides unitaires",
    description: "Hexapeptide de synthèse, poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "158861-67-7",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 44.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "15 mg",
        prix: 54.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "GHRP-6",
    reference: "SL-033",
    famille: "Peptides unitaires",
    description: "Hexapeptide de synthèse, poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "87616-84-0",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 44.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "Ara-290",
    reference: "SL-034",
    famille: "Peptides unitaires",
    description: "Peptide de 11 acides aminés, poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "10 mg",
        prix: 54.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "Tesamorelin + Ipamorelin",
    reference: "SL-035",
    famille: "Associations",
    description: "Association de deux peptides dans un même flacon (Tesamorelin 10 mg + Ipamorelin 5 mg), poudre lyophilisée.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "15 mg",
        prix: 89.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  /* ───────────── Produit 41 ───────────── */
  {
    nom: "Retatrutide + Tesamorelin",
    reference: "SL-041",
    famille: "Associations",
    description: "Association de deux peptides dans un même flacon (Retatrutide + Tesamorelin), poudre lyophilisée. Proportions à vérifier sur la fiche du fournisseur.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "20 mg",
        prix: 99.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "5-amino-1MQ",
    reference: "SL-036",
    famille: "Autres composés",
    description: "Petite molécule de synthèse, poudre en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 44.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 64.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "SLU-PP-332",
    reference: "SL-037",
    famille: "Autres composés",
    description: "Petite molécule de synthèse, poudre en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Poudre",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "5 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 mg",
        prix: 39.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "NAD+",
    reference: "SL-038",
    famille: "Autres composés",
    description: "Nicotinamide adénine dinucléotide, poudre lyophilisée en flacon.",

    sequence: "",
    masseMolaire: "663,4 g/mol",
    cas: "53-84-9",
    forme: "Poudre lyophilisée",
    conservation: "Entre 2 et 8 °C, à l’abri de la lumière",

    formats: [
      {
        format: "100 mg",
        prix: 24.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "500 mg",
        prix: 29.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "1000 mg",
        prix: 44.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "Eau bactériostatique",
    reference: "SL-039",
    famille: "Accessoires",
    description: "Eau stérile contenant 0,9 % d’alcool benzylique, en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Liquide",
    conservation: "Température ambiante, à l’abri de la lumière",

    formats: [
      {
        format: "3 ml",
        prix: 4.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 ml",
        prix: 6.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  },

  {
    nom: "Eau stérile",
    reference: "SL-040",
    famille: "Accessoires",
    description: "Eau stérile, en flacon.",

    sequence: "",
    masseMolaire: "",
    cas: "",
    forme: "Liquide",
    conservation: "Température ambiante, à l’abri de la lumière",

    formats: [
      {
        format: "3 ml",
        prix: 4.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      },
      {
        format: "10 ml",
        prix: 6.99,
        stock: 0,
        alerteStockBas: 5,
        lot: "",
        recuLe: "",
        coaFichier: "",
        coaLaboratoire: "",
        coaMethode: "",
        coaDate: ""
      }
    ]
  }

  /* Pour ajouter un produit : mettez une virgule après le  }  ci-dessus,
     puis collez un nouveau bloc ici. */

];
