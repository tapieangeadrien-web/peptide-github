/*
 * Catalogue de DÉMONSTRATION.
 * Les noms, références, formats et prix ci-dessous sont fictifs : ils servent
 * uniquement à faire fonctionner l'interface. Remplacez ce fichier par le
 * catalogue réel une fois les produits et leur cadre de vente validés.
 *
 * Champs `specs` : laissez `null` tant que l'information n'est pas confirmée,
 * le site affichera « À compléter ».
 */
window.App = window.App || {};
App.data = App.data || {};

/*
 * Univers : deux gammes séparées.
 * - « recherche » : références peptidiques de démonstration (flacons en mg).
 * - « sport-beaute » : compléments alimentaires et cosmétiques aux peptides cosmétiques.
 * Le questionnaire de l'accueil ne mène jamais vers l'univers « recherche ».
 */
// Version des données de démonstration : à augmenter quand des produits sont ajoutés ici,
// pour qu'ils apparaissent aussi dans un navigateur où le catalogue a déjà été modifié via l'administration.
App.data.catalogVersion = 2;

App.data.universes = [
  { id: "recherche", name: "Références de recherche" },
  { id: "sport-beaute", name: "Sport et beauté" }
];

/*
 * Familles. `universe` relie la famille à un univers.
 * `specSet` : caractéristiques affichées sur les fiches (« recherche » par défaut, « complement », « cosmetique »).
 * `hidden: true` : famille secondaire (collection), sans carte à l'accueil ni entrée dans le menu « Famille »,
 * mais accessible par lien (#/catalogue?cat=…) — c'est ce qu'utilise le questionnaire.
 * Un produit appartient à sa famille principale (`category`) et à ses collections (`collections`).
 */
App.data.categories = [
  {
    id: "unitaires",
    universe: "recherche",
    name: "Peptides unitaires",
    description: "Références à séquence unique, proposées en un ou plusieurs formats."
  },
  {
    id: "associations",
    universe: "recherche",
    name: "Associations",
    description: "Références réunissant deux séquences dans un même conditionnement."
  },
  {
    id: "standards",
    universe: "recherche",
    name: "Standards analytiques",
    description: "Références en petit format pour le travail de méthode au laboratoire."
  },
  {
    id: "coffrets",
    universe: "recherche",
    name: "Coffrets de référence",
    description: "Assortiments de plusieurs références du catalogue."
  },

  /* ---------- Univers Sport et beauté : familles principales ---------- */
  { id: "creatine", universe: "sport-beaute", specSet: "complement", name: "Créatine", description: "Créatine monohydrate en poudre, en gélules ou en gummies." },
  { id: "endurance", universe: "sport-beaute", specSet: "complement", name: "Magnésium et vitamines B", description: "Compléments pour les sportifs d’endurance, en gélules ou en gummies." },
  { id: "soins-peptides", universe: "sport-beaute", specSet: "cosmetique", name: "Soins aux peptides cosmétiques", description: "Sérums et crèmes visage formulés avec des peptides cosmétiques." },
  { id: "collagene-vitamine-c", universe: "sport-beaute", specSet: "complement", name: "Collagène + vitamine C", description: "Collagène associé à la vitamine C, en poudre ou en gummies." },

  /* ---------- Univers Sport et beauté : collections du questionnaire ---------- */
  { id: "creatine-poudre", universe: "sport-beaute", hidden: true, name: "Créatine en poudre", description: "" },
  { id: "creatine-gelules", universe: "sport-beaute", hidden: true, name: "Créatine en gélules", description: "" },
  { id: "creatine-gummies", universe: "sport-beaute", hidden: true, name: "Créatine en gummies", description: "" },
  { id: "magnesium", universe: "sport-beaute", hidden: true, name: "Magnésium", description: "" },
  { id: "vitamines-gummies", universe: "sport-beaute", hidden: true, name: "Vitamines en gummies", description: "" },
  { id: "collagene-gummies", universe: "sport-beaute", hidden: true, name: "Collagène en gummies", description: "" },
  { id: "format-poudre", universe: "sport-beaute", hidden: true, name: "Poudres", description: "" },
  { id: "format-gelules", universe: "sport-beaute", hidden: true, name: "Gélules", description: "" },
  { id: "format-gummies", universe: "sport-beaute", hidden: true, name: "Gummies", description: "" }
];

(function () {
  var emptySpecs = function () {
    return { sequence: null, masseMolaire: null, cas: null, forme: null, conservation: null };
  };
  // Champs des compléments alimentaires et des cosmétiques (null = « À compléter »).
  var supplementSpecs = function () {
    return { ingredients: null, portion: null, allegations: null, conservation: null };
  };
  var cosmeticSpecs = function () {
    return { inci: null, utilisation: null, conservation: null };
  };
  var sbSummary = "Produit de démonstration. La composition, la portion journalière et les allégations autorisées seront renseignées à partir de la fiche technique du fabricant.";
  var cosmeticSummary = "Produit de démonstration. La liste INCI et le mode d’emploi seront renseignés à partir du dossier du fabricant.";
  var summary = "Référence de démonstration. La description factuelle (nature de la séquence, forme, conditionnement) sera rédigée à partir des informations confirmées par le fournisseur.";

  App.data.products = [
    {
      id: "p-alpha", slug: "peptide-demo-alpha", sku: "SQ-A01", name: "Peptide démo Alpha",
      category: "unitaires", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-A01-05", format: "5 mg", price: 24 },
        { sku: "SQ-A01-10", format: "10 mg", price: 42 }
      ]
    },
    {
      id: "p-beta", slug: "peptide-demo-beta", sku: "SQ-B02", name: "Peptide démo Bêta",
      category: "unitaires", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-B02-02", format: "2 mg", price: 19 },
        { sku: "SQ-B02-05", format: "5 mg", price: 36 }
      ]
    },
    {
      id: "p-gamma", slug: "peptide-demo-gamma", sku: "SQ-G03", name: "Peptide démo Gamma",
      category: "unitaires", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-G03-10", format: "10 mg", price: 48 }
      ]
    },
    {
      id: "p-delta", slug: "peptide-demo-delta", sku: "SQ-D04", name: "Peptide démo Delta",
      category: "unitaires", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-D04-05", format: "5 mg", price: 31 },
        { sku: "SQ-D04-10", format: "10 mg", price: 55 }
      ]
    },
    {
      id: "p-epsilon", slug: "peptide-demo-epsilon", sku: "SQ-E05", name: "Peptide démo Epsilon",
      category: "unitaires", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-E05-05", format: "5 mg", price: 27 }
      ]
    },
    {
      id: "p-alpha-beta", slug: "association-demo-alpha-beta", sku: "SQ-AB10", name: "Association démo Alpha + Bêta",
      category: "associations", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-AB10-55", format: "5 mg + 5 mg", price: 58 }
      ]
    },
    {
      id: "p-gamma-delta", slug: "association-demo-gamma-delta", sku: "SQ-GD11", name: "Association démo Gamma + Delta",
      category: "associations", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-GD11-55", format: "5 mg + 5 mg", price: 62 },
        { sku: "SQ-GD11-1010", format: "10 mg + 10 mg", price: 104 }
      ]
    },
    {
      id: "p-std-1", slug: "standard-demo-s1", sku: "SQ-S20", name: "Standard démo S-1",
      category: "standards", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-S20-01", format: "1 mg", price: 39 }
      ]
    },
    {
      id: "p-std-2", slug: "standard-demo-s2", sku: "SQ-S21", name: "Standard démo S-2",
      category: "standards", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-S21-01", format: "1 mg", price: 44 }
      ]
    },
    {
      id: "p-coffret", slug: "coffret-demo-trois-references", sku: "SQ-C30", name: "Coffret démo — trois références",
      category: "coffrets", summary: summary, specs: emptySpecs(),
      variants: [
        { sku: "SQ-C30-35", format: "3 × 5 mg", price: 79 }
      ]
    },

    /* ---------- Univers Sport et beauté (démonstration) ---------- */
    {
      id: "sb-creatine-poudre", slug: "creatine-demo-poudre", sku: "SB-CR01", name: "Créatine démo en poudre",
      category: "creatine", collections: ["creatine-poudre", "format-poudre"], summary: sbSummary, specs: supplementSpecs(),
      variants: [
        { sku: "SB-CR01-300", format: "300 g", price: 12.9 },
        { sku: "SB-CR01-500", format: "500 g", price: 18.9 }
      ]
    },
    {
      id: "sb-creatine-gelules", slug: "creatine-demo-gelules", sku: "SB-CR02", name: "Créatine démo en gélules",
      category: "creatine", collections: ["creatine-gelules", "format-gelules"], summary: sbSummary, specs: supplementSpecs(),
      variants: [
        { sku: "SB-CR02-120", format: "120 gélules", price: 14.9 }
      ]
    },
    {
      id: "sb-creatine-gummies", slug: "creatine-demo-gummies", sku: "SB-CR03", name: "Créatine démo en gummies",
      category: "creatine", collections: ["creatine-gummies", "format-gummies"], summary: sbSummary, specs: supplementSpecs(),
      variants: [
        { sku: "SB-CR03-60", format: "60 gummies", price: 16.9 }
      ]
    },
    {
      id: "sb-magnesium", slug: "magnesium-demo-gelules", sku: "SB-MG01", name: "Magnésium démo en gélules",
      category: "endurance", collections: ["magnesium", "format-gelules"], summary: sbSummary, specs: supplementSpecs(),
      variants: [
        { sku: "SB-MG01-60", format: "60 gélules", price: 10.9 },
        { sku: "SB-MG01-120", format: "120 gélules", price: 18.9 }
      ]
    },
    {
      id: "sb-vitamines-b", slug: "vitamines-b-demo-gummies", sku: "SB-VB01", name: "Vitamines B démo en gummies",
      category: "endurance", collections: ["vitamines-gummies", "format-gummies"], summary: sbSummary, specs: supplementSpecs(),
      variants: [
        { sku: "SB-VB01-60", format: "60 gummies", price: 11.9 }
      ]
    },
    {
      id: "sb-serum-peptides", slug: "serum-demo-peptides-cosmetiques", sku: "SB-SP01", name: "Sérum démo aux peptides cosmétiques",
      category: "soins-peptides", collections: [], summary: cosmeticSummary, specs: cosmeticSpecs(),
      variants: [
        { sku: "SB-SP01-30", format: "30 ml", price: 29.9 }
      ]
    },
    {
      id: "sb-creme-peptides", slug: "creme-demo-peptides-cosmetiques", sku: "SB-SP02", name: "Crème démo aux peptides cosmétiques",
      category: "soins-peptides", collections: [], summary: cosmeticSummary, specs: cosmeticSpecs(),
      variants: [
        { sku: "SB-SP02-50", format: "50 ml", price: 32.9 }
      ]
    },
    {
      id: "sb-collagene-poudre", slug: "collagene-vitamine-c-demo-poudre", sku: "SB-CO01", name: "Collagène + vitamine C démo en poudre",
      category: "collagene-vitamine-c", collections: ["format-poudre"], summary: sbSummary, specs: supplementSpecs(),
      variants: [
        { sku: "SB-CO01-300", format: "300 g", price: 24.9 }
      ]
    },
    {
      id: "sb-collagene-gummies", slug: "collagene-vitamine-c-demo-gummies", sku: "SB-CO02", name: "Collagène + vitamine C démo en gummies",
      category: "collagene-vitamine-c", collections: ["collagene-gummies", "format-gummies"], summary: sbSummary, specs: supplementSpecs(),
      variants: [
        { sku: "SB-CO02-60", format: "60 gummies", price: 19.9 }
      ]
    }
  ];
})();
