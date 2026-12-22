/*
 * Générateur documentaire — document PDF.
 * Construit un document A4 autonome (logo, titre, tableaux, numéros de page) dans un nouvel onglet
 * et ouvre la fenêtre d'impression : « Enregistrer au format PDF » donne le fichier, sur ordinateur
 * comme sur téléphone. Aucune bibliothèque externe, rien n'est envoyé sur Internet.
 */
(function (App) {
  "use strict";
  var G = App.generateur, utils = App.utils, ui = App.ui, cfg = App.config;
  var esc = utils.esc;
  if (!G) return;

  var CSS = [
    "@page{size:A4;margin:18mm 16mm 20mm;",
    "@bottom-left{content:'" + String(cfg.brand.name).replace(/'/g, "") + " — outil documentaire, non prescriptif';font:8pt system-ui,sans-serif;color:#66727F}",
    "@bottom-right{content:'Page ' counter(page) ' / ' counter(pages);font:8pt system-ui,sans-serif;color:#66727F}}",
    "*{box-sizing:border-box}",
    "html{-webkit-text-size-adjust:100%}",
    "body{margin:0;background:#E9E5DB;color:#0F1E2E;font:10.5pt/1.5 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}",
    ".barre{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;padding:12px 16px;background:#0F1E2E;color:#fff;font-size:14px}",
    ".barre button{font:inherit;font-weight:600;padding:10px 16px;border-radius:8px;border:0;background:#2A9BFF;color:#fff;cursor:pointer}",
    ".barre button+button{background:transparent;border:1px solid #fff}",
    ".page{max-width:210mm;margin:16px auto;background:#fff;padding:18mm 16mm;box-shadow:0 8px 30px -12px rgba(15,30,46,.35)}",
    "@media (max-width:700px){.page{margin:0;padding:20px 16px;box-shadow:none}body{font-size:13px}}",
    ".entete{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;padding-bottom:12px;border-bottom:2px solid #0F1E2E}",
    ".logo{display:flex;align-items:center;gap:8px;font-family:'Iowan Old Style',Palatino,Georgia,serif;font-size:18pt;font-weight:600;letter-spacing:.1em}",
    ".logo svg{width:44px;height:32px}.logo__end{color:#1466C2}",
    ".meta{text-align:right;font-size:8.5pt;color:#3C4A5B}",
    "h1{font-family:'Iowan Old Style',Palatino,Georgia,serif;font-size:21pt;line-height:1.15;margin:16px 0 4px}",
    ".sous-titre{color:#3C4A5B;margin:0 0 12px}",
    "h2{font-family:'Iowan Old Style',Palatino,Georgia,serif;font-size:13pt;margin:20px 0 8px;padding-bottom:4px;border-bottom:1px solid #DCD5C5;break-after:avoid}",
    ".demo{padding:8px 12px;border-radius:6px;background:#E4ECF4;color:#2B4A6B;font-weight:600;margin:10px 0}",
    "table{width:100%;border-collapse:collapse;font-size:9.5pt}",
    "thead{display:table-header-group}tr{break-inside:avoid}",
    "th,td{text-align:left;padding:5px 7px;border-bottom:1px solid #E3DED2;vertical-align:top}",
    "thead th{background:#0F1E2E;color:#fff;font-weight:600;font-size:8.5pt;text-transform:uppercase;letter-spacing:.04em}",
    "tbody tr:nth-child(even) td,tbody tr:nth-child(even) th{background:#F8F6F0}",
    ".num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}",
    ".kv th{width:38%;color:#3C4A5B;font-weight:500;background:none!important}",
    ".tuiles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}",
    "@media (max-width:700px){.tuiles{grid-template-columns:repeat(2,1fr)}}",
    ".tuile{border:1px solid #DCD5C5;border-radius:6px;padding:8px 10px}.tuile p{margin:0}",
    ".tuile .l{font-size:7.5pt;text-transform:uppercase;letter-spacing:.05em;color:#66727F}.tuile .v{font-size:12pt;font-weight:700}",
    ".pastille{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;vertical-align:middle}",
    ".p0{background:#1466C2}.p1{background:#2A9BFF}.p2{background:#7FB8EE}.p3{background:#3C4A5B}.p4{background:#8D99A6}.p5{background:#B7C6D6}",
    ".info{font-size:8.5pt;color:#3C4A5B}",
    "ol,ul{margin:4px 0;padding-left:18px}li{margin:3px 0}",
    ".table-wrap{overflow-x:auto}",
    ".pied{margin-top:20px;padding-top:8px;border-top:1px solid #DCD5C5;font-size:8pt;color:#66727F}",
    "@media print{body{background:#fff}.barre{display:none}.page{margin:0;padding:0;box-shadow:none;max-width:none}}"
  ].join("\n");

  function kv(lignes) {
    return '<table class="kv"><tbody>' + lignes.map(function (l) { return '<tr><th scope="row">' + esc(l[0]) + "</th><td>" + esc(l[1]) + "</td></tr>"; }).join("") + "</tbody></table>";
  }

  function identifiant(r) {
    var s = [r.jeu.id, r.scenario.id, r.duree, r.debut, r.niveau.id].join("|");
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return "DOC-" + h.toString(36).toUpperCase().slice(0, 6);
  }

  function construire(opts) {
    var res = opts.resultat, r = res.recap, j = r.jeu, info = opts.produit;
    var details = r.niveau.sections.indexOf("details") >= 0;
    var maintenant = new Date();
    var genere = utils.date(utils.today()) + " à " + String(maintenant.getHours()).padStart(2, "0") + " h " + String(maintenant.getMinutes()).padStart(2, "0");
    var refsNom = {};
    (j.references || []).forEach(function (x, i) { refsNom[x.id] = "[" + (r.references.indexOf(x) + 1 || i + 1) + "]"; });

    var parametres = [["Molécule", j.titre], ["Scénario", r.scenario.label], ["Durée", r.duree + " semaines"]];
    if (r.debut) parametres.push(["Période", utils.date(r.debut) + " → " + utils.date(r.fin)]);
    parametres.push(["Niveau d’information", r.niveau.label]);
    if (r.scenario.description) parametres.push(["Description du scénario", r.scenario.description]);

    var tuiles = [
      ["Durée", r.duree + " sem."], ["Phases", String(r.phases.length)],
      ["Min – max", r.min === null ? "—" : G.valeur(j, r.min) + " – " + G.valeur(j, r.max)], ["Total cumulé", G.valeur(j, r.total)]
    ];

    var semaines = res.semaines.map(function (s) {
      return "<tr><th scope=\"row\">S" + s.numero + "</th>" +
        (r.debut ? "<td>" + esc(utils.date(s.debut)) + "</td>" : "") +
        '<td><span class="pastille p' + (s.indexPhase % 6) + '"></span>' + esc(s.phase) + "</td>" +
        '<td class="num">' + esc(G.valeur(j, s.valeur)) + '</td><td class="num">' + esc(G.valeur(j, s.cumul)) + "</td>" +
        (details ? '<td class="info">' + esc(s.detail || "—") + (s.sources.length ? " " + esc(s.sources.map(function (id) { return refsNom[id] || id; }).join(" ")) : "") + "</td>" : "") +
        "</tr>";
    }).join("");

    var refs = r.references.length
      ? "<ol>" + r.references.map(function (x) {
          var lien = G.lienReference(x);
          return "<li><strong>" + esc(x.auteurs || "") + "</strong>" + (x.annee ? " (" + esc(x.annee) + ")" : "") + ". " + esc(x.titre) + (x.revue ? ". <em>" + esc(x.revue) + "</em>" : "") + "." +
            (lien ? " " + esc(x.doi ? "doi:" + x.doi : lien) : " Lien à renseigner.") + (x.note ? '<br><span class="info">' + esc(x.note) + "</span>" : "") + "</li>";
        }).join("") + "</ol>"
      : "<p>Aucune référence citée pour ce scénario.</p>";

    var liste = function (items) { return items && items.length ? "<ul>" + items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "<p>—</p>"; };
    var titre = "Dossier documentaire — " + j.titre + (info ? " · " + info.produit.name : "");

    return "<!doctype html><html lang=\"fr\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
      "<title>" + esc(titre) + "</title><style>" + CSS + "</style></head><body>" +
      '<div class="barre"><span>Aperçu du document — choisissez « Enregistrer au format PDF » pour télécharger.</span><span><button type="button" onclick="window.print()">Imprimer / PDF</button> <button type="button" onclick="window.close()">Fermer</button></span></div>' +
      '<main class="page">' +
        '<header class="entete"><div class="logo">' + ui.LOGO_MARK + ui.logoWord().replace(' aria-hidden="true"', "") + "</div>" +
          '<div class="meta">Document ' + identifiant(r) + "<br>Généré le " + esc(genere) + "<br>" + esc(cfg.brand.baseline || "") + "</div></header>" +
        "<h1>" + esc(j.titre) + "</h1>" +
        '<p class="sous-titre">' + esc(r.scenario.label) + " · " + r.duree + " semaines</p>" +
        (j.statut === "demonstration" ? '<p class="demo">Données de démonstration : valeurs fictives en unités arbitraires, sans rapport avec un produit réel.</p>' : "") +
        (j.presentation ? "<p>" + esc(j.presentation) + "</p>" : "") +

        "<h2>1. Caractéristiques du produit</h2>" + (info ? kv(info.lignes) : "<p>Aucune fiche reliée.</p>") +
        "<h2>2. Paramètres sélectionnés</h2>" + kv(parametres) +
        "<h2>3. Récapitulatif</h2>" +
          '<div class="tuiles">' + tuiles.map(function (t) { return '<div class="tuile"><p class="l">' + esc(t[0]) + '</p><p class="v">' + esc(t[1]) + "</p></div>"; }).join("") + "</div>" +
          '<div class="table-wrap"><table><thead><tr><th>Phase</th><th>Semaines</th><th class="num">Valeur</th><th class="num">Total</th></tr></thead><tbody>' +
          r.phases.map(function (p) {
            var val = p.min === null ? "—" : (p.min === p.max ? G.valeur(j, p.min) : G.valeur(j, p.min) + " → " + G.valeur(j, p.max));
            return '<tr><th scope="row"><span class="pastille p' + (p.couleur % 6) + '"></span>' + esc(p.nom) + "</th><td>S" + p.de + (p.a > p.de ? " à S" + p.a : "") + "</td><td class=\"num\">" + esc(val) + '</td><td class="num">' + esc(G.valeur(j, p.total)) + "</td></tr>";
          }).join("") + "</tbody></table></div>" +
        "<h2>4. Présentation semaine par semaine</h2>" +
          '<div class="table-wrap"><table><thead><tr><th>Sem.</th>' + (r.debut ? "<th>Début</th>" : "") + '<th>Phase</th><th class="num">Valeur</th><th class="num">Cumul</th>' + (details ? "<th>Informations</th>" : "") + "</tr></thead><tbody>" + semaines + "</tbody></table></div>" +
        "<h2>5. Références scientifiques</h2>" + refs +
        "<h2>6. Avertissements</h2>" + liste(j.avertissements) +
        "<h2>7. Limites des données</h2>" + liste(j.limites) +
        '<p class="pied">' + esc(cfg.brand.name) + " — document généré automatiquement à partir des paramètres choisis. Outil documentaire, non prescriptif : il ne remplace aucune source et ne constitue pas un conseil d’usage.</p>" +
      "</main>" +
      "<script>window.addEventListener('load',function(){setTimeout(function(){window.focus();window.print();},300);});<\/script>" +
      "</body></html>";
  }

  /** Ouvre le document dans un nouvel onglet ; renvoie false si le navigateur l'a bloqué. */
  G.pdf = function (opts) {
    var html = construire(opts);
    var w = window.open("", "_blank");
    if (!w) return false;
    w.document.open();
    w.document.write(html);
    w.document.close();
    return true;
  };
  G._documentPdf = construire;
})(window.App);
