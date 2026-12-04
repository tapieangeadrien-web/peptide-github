/*
 * Bandeau d'aide pour les fichiers à remplir (mes-produits.js, mon-questionnaire.js).
 * Une erreur de saisie y est signalée en clair, en bas de l'écran, au lieu de casser le site en silence.
 * Ce fichier ne se modifie pas.
 */
(function (App) {
  "use strict";
  var FILES = ["mes-produits.js", "mon-questionnaire.js"];
  var syntaxErrors = {};
  var groups = [];
  var box = null;

  // Erreur de saisie dans un fichier à remplir : on retient la ligne.
  window.addEventListener("error", function (e) {
    var name = String(e.filename || "").split("/").pop().split("?")[0];
    if (FILES.indexOf(name) >= 0) syntaxErrors[name] = { line: e.lineno, message: e.message };
  });

  function draw() {
    if (!groups.length) return;
    if (!box) {
      box = document.createElement("div");
      box.setAttribute("role", "alert");
      // Fixé en bas de l'écran : visible sur toutes les pages, quel que soit le défilement.
      box.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:1000;max-height:40vh;overflow:auto;padding:14px 20px;background:#B3261E;color:#fff;font:15px/1.5 system-ui,sans-serif";
      document.body.appendChild(box);
    }
    box.textContent = "";
    groups.forEach(function (g, i) {
      var title = document.createElement("strong");
      title.textContent = g.file + " — " + (g.items.length > 1 ? g.items.length + " points à corriger" : "1 point à corriger");
      if (i) title.style.cssText = "display:block;margin-top:10px";
      box.appendChild(title);
      var list = document.createElement("ul");
      list.style.cssText = "margin:6px 0 0;padding-left:20px";
      g.items.forEach(function (text) {
        var li = document.createElement("li");
        li.textContent = text;
        list.appendChild(li);
      });
      box.appendChild(list);
    });
  }

  /** Signale une liste de points à corriger pour un fichier à remplir. */
  App.avertir = function (file, items) {
    if (!items || !items.length) return;
    groups.push({ file: file, items: items });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", draw);
    else draw();
  };

  /** Phrase d'explication si le fichier n'a pas pu être lu (erreur de saisie ou fichier absent). */
  App.erreurDeSaisie = function (file, listName) {
    var err = syntaxErrors[file];
    return err
      ? "Erreur de saisie à la ligne " + err.line + " ou juste au-dessus (souvent une virgule ou un guillemet en trop ou en moins). Le fichier n'est pas pris en compte tant qu'elle n'est pas corrigée."
      : "Le fichier " + file + " est introuvable ou ne contient plus « " + listName + " ».";
  };
})(window.App);
