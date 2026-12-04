/*
 * Lots de DÉMONSTRATION (stock interne de la boutique).
 * Numéros de lot, dates et quantités fictifs, préfixés « DEMO ».
 *
 * `coa` reste `null` tant qu'aucun certificat d'analyse authentique n'est
 * fourni pour le lot : le site affiche alors « Document à ajouter ».
 * Structure attendue une fois le document réel disponible :
 *   coa: { lab: "…", method: "…", analysedAt: "AAAA-MM-JJ",
 *          fileUrl: "documents/coa/nom-du-fichier.pdf", updatedAt: "AAAA-MM-JJ" }
 */
window.App = window.App || {};
App.data = App.data || {};

App.data.lots = [
  { id: "l-01", variantSku: "SQ-A01-05",    lotNumber: "DEMO-2611-A05",  receivedAt: "2026-11-04", quantity: 42, lowThreshold: 10, coa: null },
  { id: "l-02", variantSku: "SQ-A01-10",    lotNumber: "DEMO-2611-A10",  receivedAt: "2026-11-04", quantity: 6,  lowThreshold: 8,  coa: null },
  { id: "l-03", variantSku: "SQ-B02-02",    lotNumber: "DEMO-2610-B02",  receivedAt: "2026-10-21", quantity: 30, lowThreshold: 10, coa: null },
  { id: "l-04", variantSku: "SQ-B02-05",    lotNumber: "DEMO-2610-B05",  receivedAt: "2026-10-21", quantity: 0,  lowThreshold: 8,  coa: null },
  { id: "l-05", variantSku: "SQ-G03-10",    lotNumber: "DEMO-2609-G10",  receivedAt: "2026-09-15", quantity: 3,  lowThreshold: 5,  coa: null },
  { id: "l-06", variantSku: "SQ-G03-10",    lotNumber: "DEMO-2611-G10",  receivedAt: "2026-11-18", quantity: 25, lowThreshold: 5,  coa: null },
  { id: "l-07", variantSku: "SQ-D04-05",    lotNumber: "DEMO-2610-D05",  receivedAt: "2026-10-07", quantity: 18, lowThreshold: 5,  coa: null },
  { id: "l-08", variantSku: "SQ-D04-10",    lotNumber: "DEMO-2610-D10",  receivedAt: "2026-10-07", quantity: 4,  lowThreshold: 5,  coa: null },
  { id: "l-09", variantSku: "SQ-E05-05",    lotNumber: "DEMO-2608-E05",  receivedAt: "2026-08-26", quantity: 0,  lowThreshold: 5,  coa: null },
  { id: "l-10", variantSku: "SQ-AB10-55",   lotNumber: "DEMO-2611-AB55", receivedAt: "2026-11-12", quantity: 22, lowThreshold: 6,  coa: null },
  { id: "l-11", variantSku: "SQ-GD11-55",   lotNumber: "DEMO-2610-GD55", receivedAt: "2026-10-28", quantity: 9,  lowThreshold: 6,  coa: null },
  { id: "l-12", variantSku: "SQ-GD11-1010", lotNumber: "DEMO-2610-GD10", receivedAt: "2026-10-28", quantity: 2,  lowThreshold: 4,  coa: null },
  { id: "l-13", variantSku: "SQ-S20-01",    lotNumber: "DEMO-2611-S20",  receivedAt: "2026-11-20", quantity: 15, lowThreshold: 5,  coa: null },
  { id: "l-14", variantSku: "SQ-S21-01",    lotNumber: "DEMO-2609-S21",  receivedAt: "2026-09-30", quantity: 5,  lowThreshold: 5,  coa: null },
  { id: "l-15", variantSku: "SQ-C30-35",    lotNumber: "DEMO-2611-C35",  receivedAt: "2026-11-25", quantity: 12, lowThreshold: 4,  coa: null },

  /* Univers Sport et beauté (démonstration) */
  { id: "l-16", variantSku: "SB-CR01-300", lotNumber: "DEMO-2611-CR300", receivedAt: "2026-11-14", quantity: 60, lowThreshold: 15, coa: null },
  { id: "l-17", variantSku: "SB-CR01-500", lotNumber: "DEMO-2611-CR500", receivedAt: "2026-11-14", quantity: 35, lowThreshold: 10, coa: null },
  { id: "l-18", variantSku: "SB-CR02-120", lotNumber: "DEMO-2611-CR120", receivedAt: "2026-11-14", quantity: 40, lowThreshold: 10, coa: null },
  { id: "l-19", variantSku: "SB-CR03-60", lotNumber: "DEMO-2611-CR60", receivedAt: "2026-11-21", quantity: 8, lowThreshold: 10, coa: null },
  { id: "l-20", variantSku: "SB-MG01-60", lotNumber: "DEMO-2611-MG60", receivedAt: "2026-11-07", quantity: 50, lowThreshold: 12, coa: null },
  { id: "l-21", variantSku: "SB-MG01-120", lotNumber: "DEMO-2611-MG120", receivedAt: "2026-11-07", quantity: 22, lowThreshold: 8, coa: null },
  { id: "l-22", variantSku: "SB-VB01-60", lotNumber: "DEMO-2611-VB60", receivedAt: "2026-11-21", quantity: 45, lowThreshold: 12, coa: null },
  { id: "l-23", variantSku: "SB-SP01-30", lotNumber: "DEMO-2611-SP30", receivedAt: "2026-11-18", quantity: 30, lowThreshold: 8, coa: null },
  { id: "l-24", variantSku: "SB-SP02-50", lotNumber: "DEMO-2611-SP50", receivedAt: "2026-11-18", quantity: 18, lowThreshold: 6, coa: null },
  { id: "l-25", variantSku: "SB-CO01-300", lotNumber: "DEMO-2611-CO300", receivedAt: "2026-11-10", quantity: 26, lowThreshold: 8, coa: null },
  { id: "l-26", variantSku: "SB-CO02-60", lotNumber: "DEMO-2611-CO60", receivedAt: "2026-11-10", quantity: 34, lowThreshold: 10, coa: null }
];
