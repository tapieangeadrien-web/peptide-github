/*
 * Administration — stock et lots de la boutique (démonstration).
 * Sans authentification et avec une persistance locale au navigateur :
 * à remplacer par une vraie API sécurisée avant tout usage commercial.
 */
(function (App) {
  "use strict";
  var ui = App.ui, store = App.store, utils = App.utils, cfg = App.config;
  var esc = utils.esc;

  /** Champs de caractéristiques selon le type de famille (recherche, complément, cosmétique). */
  function specFieldKeys(categoryId, specs) {
    var keys = store.SPEC_SETS[store.specSetFor(categoryId)] || store.SPEC_SETS.recherche;
    // Conserve aussi les champs déjà remplis qui ne font pas partie du jeu par défaut.
    Object.keys(specs || {}).forEach(function (k) { if (specs[k] && keys.indexOf(k) < 0) keys = keys.concat([k]); });
    return keys;
  }

  /** Options de familles groupées par univers (collections masquées exclues). */
  function categoryOptionsHtml(selected) {
    return store.universes().map(function (u) {
      var list = store.visibleCategories(u.id);
      if (!list.length) return "";
      return '<optgroup label="' + esc(u.name) + '">' + list.map(function (c) { return opt(c.id, c.name, selected); }).join("") + "</optgroup>";
    }).join("");
  }

  function opt(value, label, selected) {
    return '<option value="' + esc(value) + '"' + (value === selected ? " selected" : "") + ">" + esc(label) + "</option>";
  }

  function isInt(value) { return /^\d+$/.test(String(value).trim()); }

  App.views.admin = function () {
    var state = { tab: "lots", q: "", status: "", cat: "", coa: "" };
    var root;

    /* ---------- Données dérivées ---------- */
    function lotRows() {
      return store.lots().map(function (lot) {
        var found = store.findVariant(lot.variantSku);
        return {
          lot: lot,
          product: found ? found.product : null,
          variant: found ? found.variant : null,
          status: store.statusOf(Number(lot.quantity) || 0, Number(lot.lowThreshold) || 0),
          hasCoa: store.hasCoa(lot)
        };
      });
    }

    function filteredLots() {
      var needle = utils.fold(state.q);
      return lotRows().filter(function (r) {
        if (state.status && r.status !== state.status) return false;
        if (state.cat && (!r.product || r.product.category !== state.cat)) return false;
        if (state.coa === "avec" && !r.hasCoa) return false;
        if (state.coa === "sans" && r.hasCoa) return false;
        if (needle) {
          var hay = utils.fold([r.lot.lotNumber, r.lot.variantSku, r.product ? r.product.name + " " + r.product.sku : "", r.variant ? r.variant.format : ""].join(" "));
          if (hay.indexOf(needle) < 0) return false;
        }
        return true;
      }).sort(function (a, b) {
        return store.STATUS[b.status].rank - store.STATUS[a.status].rank ||
          (a.product ? a.product.name : "").localeCompare(b.product ? b.product.name : "", cfg.locale) ||
          a.lot.variantSku.localeCompare(b.lot.variantSku);
      });
    }

    function filteredProducts() {
      var needle = utils.fold(state.q);
      return store.products().filter(function (p) {
        if (state.cat && p.category !== state.cat) return false;
        if (state.status && store.productStatus(p) !== state.status) return false;
        if (needle) {
          var hay = utils.fold([p.name, p.sku].concat(p.variants.map(function (v) { return v.sku + " " + v.format; })).join(" "));
          if (hay.indexOf(needle) < 0) return false;
        }
        return true;
      }).sort(function (a, b) { return a.sku.localeCompare(b.sku); });
    }

    /* ---------- Rendu ---------- */
    function statsHtml() {
      var rows = lotRows();
      var n = function (fn) { return rows.filter(fn).length; };
      var stat = function (value, label, cls) {
        return '<div class="stat' + (cls ? " " + cls : "") + '"><span class="stat__value">' + value + '</span><span class="stat__label">' + label + "</span></div>";
      };
      return stat(store.products().length, "Références") +
        stat(rows.length, "Lots suivis") +
        stat(n(function (r) { return r.status === "low"; }), "Lots en stock bas", "stat--low") +
        stat(n(function (r) { return r.status === "out"; }), "Lots épuisés", "stat--out") +
        stat(n(function (r) { return !r.hasCoa; }), "COA à ajouter");
    }

    function emptyTable() {
      return ui.empty({
        icon: "search", title: "Aucune ligne ne correspond",
        text: "Modifiez la recherche ou retirez un filtre.",
        action: '<button type="button" class="btn btn--primary" data-admin="clear-filters">Réinitialiser les filtres</button>'
      });
    }

    function lotsTable() {
      var rows = filteredLots();
      if (!store.lots().length) {
        return ui.empty({ icon: "layers", title: "Aucun lot enregistré", text: "Créez un premier lot pour définir le stock d’un format.", action: '<button type="button" class="btn btn--primary" data-admin="new-lot">Nouveau lot</button>' });
      }
      if (!rows.length) return emptyTable();
      return '<div class="table-wrap table-wrap--stack"><table class="table table--stack"><caption class="sr-only">Stock par lot</caption>' +
        '<thead><tr><th scope="col">Référence</th><th scope="col">SKU</th><th scope="col">Lot</th><th scope="col">Réception</th>' +
        '<th scope="col" class="num">Quantité</th><th scope="col" class="num">Seuil bas</th><th scope="col">État</th><th scope="col">COA</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>' +
        rows.map(function (r) {
          var name = r.product ? r.product.name : "Référence introuvable";
          return "<tr>" +
            '<td><span class="table__main">' + esc(name) + '</span><span class="table__sub">' + (r.variant ? "Format " + esc(r.variant.format) : "Format supprimé") + "</span></td>" +
            '<td data-label="SKU"><span class="mono">' + esc(r.lot.variantSku) + "</span></td>" +
            '<td data-label="Lot"><span class="mono">' + esc(r.lot.lotNumber) + "</span></td>" +
            '<td data-label="Réception">' + (esc(utils.date(r.lot.receivedAt)) || "—") + "</td>" +
            '<td data-label="Quantité" class="num">' + esc(r.lot.quantity) + "</td>" +
            '<td data-label="Seuil bas" class="num">' + esc(r.lot.lowThreshold) + "</td>" +
            '<td data-label="État">' + ui.statusBadge(r.status) + "</td>" +
            '<td data-label="COA">' + (r.hasCoa ? '<span class="badge badge--doc">Fichier joint</span>' : '<span class="badge badge--nodoc">À ajouter</span>') + "</td>" +
            '<td><div class="table__actions">' +
              '<button type="button" class="icon-btn" data-admin="edit-lot" data-id="' + esc(r.lot.id) + '" aria-label="Modifier le lot ' + esc(r.lot.lotNumber) + '">' + ui.icon("edit") + "</button>" +
              '<button type="button" class="icon-btn" data-admin="delete-lot" data-id="' + esc(r.lot.id) + '" aria-label="Supprimer le lot ' + esc(r.lot.lotNumber) + '">' + ui.icon("trash") + "</button>" +
            "</div></td></tr>";
        }).join("") + "</tbody></table></div>";
    }

    function productsTable() {
      var list = filteredProducts();
      if (!store.products().length) {
        return ui.empty({ icon: "box", title: "Aucune référence", text: "Créez une première référence, puis ajoutez-lui un lot.", action: '<button type="button" class="btn btn--primary" data-admin="new-product">Nouvelle référence</button>' });
      }
      if (!list.length) return emptyTable();
      return '<div class="table-wrap table-wrap--stack"><table class="table table--stack"><caption class="sr-only">Références du catalogue</caption>' +
        '<thead><tr><th scope="col">Référence</th><th scope="col">SKU</th><th scope="col">Famille</th><th scope="col">Formats et prix</th>' +
        '<th scope="col" class="num">Stock total</th><th scope="col">État</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>' +
        list.map(function (p) {
          var cat = store.category(p.category);
          var total = p.variants.reduce(function (sum, v) { return sum + store.variantStock(v.sku).quantity; }, 0);
          return "<tr>" +
            '<td><a class="table__main" href="#/produit/' + encodeURIComponent(p.slug) + '">' + esc(p.name) + "</a></td>" +
            '<td data-label="SKU"><span class="mono">' + esc(p.sku) + "</span></td>" +
            '<td data-label="Famille">' + esc(cat ? cat.name : "—") + "</td>" +
            '<td data-label="Formats et prix">' + p.variants.map(function (v) { return esc(v.format) + " · " + utils.price(v.price); }).join("<br>") + "</td>" +
            '<td data-label="Stock total" class="num">' + total + "</td>" +
            '<td data-label="État">' + ui.statusBadge(store.productStatus(p)) + "</td>" +
            '<td><div class="table__actions">' +
              '<button type="button" class="icon-btn" data-admin="edit-product" data-id="' + esc(p.id) + '" aria-label="Modifier la référence ' + esc(p.name) + '">' + ui.icon("edit") + "</button>" +
              '<button type="button" class="icon-btn" data-admin="delete-product" data-id="' + esc(p.id) + '" aria-label="Supprimer la référence ' + esc(p.name) + '">' + ui.icon("trash") + "</button>" +
            "</div></td></tr>";
        }).join("") + "</tbody></table></div>";
    }

    function draw() {
      root.querySelector("#admin-stats").innerHTML = statsHtml();
      root.querySelector("#admin-table").innerHTML = state.tab === "lots" ? lotsTable() : productsTable();
      root.querySelectorAll("[data-tab]").forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.getAttribute("data-tab") === state.tab));
      });
      root.querySelector("#admin-coa-filter").hidden = state.tab !== "lots";
      var shown = state.tab === "lots" ? filteredLots().length : filteredProducts().length;
      var total = state.tab === "lots" ? store.lots().length : store.products().length;
      root.querySelector("#admin-count").textContent = shown + " sur " + total + (state.tab === "lots" ? " lots affichés" : " références affichées");
    }

    /* ---------- Formulaire : lot ---------- */
    function openDialog(title, inner) {
      var dialog = document.createElement("dialog");
      dialog.className = "dialog";
      dialog.setAttribute("aria-labelledby", "admin-dialog-title");
      dialog.innerHTML = '<form novalidate><h2 id="admin-dialog-title">' + esc(title) + "</h2>" + inner +
        '<div class="dialog__actions"><button type="button" class="btn btn--ghost" data-close>Annuler</button><button type="submit" class="btn btn--primary">Enregistrer</button></div></form>';
      root.appendChild(dialog);
      dialog.querySelector("[data-close]").addEventListener("click", function () { dialog.close(); });
      dialog.addEventListener("close", function () { dialog.remove(); });
      dialog.showModal();
      return dialog;
    }

    function openLotDialog(existing) {
      var products = store.products();
      if (!products.length) { ui.toast("Créez d’abord une référence.", { type: "error" }); return; }
      var lot = existing || { id: null, variantSku: "", lotNumber: "", receivedAt: utils.today(), quantity: "", lowThreshold: cfg.stock.defaultLowThreshold, coa: null };
      var coa = lot.coa || {};
      var variantOptions = '<option value="">Choisir un format…</option>' + products.map(function (p) {
        return '<optgroup label="' + esc(p.name) + '">' + p.variants.map(function (v) {
          return opt(v.sku, v.format + " — " + v.sku, lot.variantSku);
        }).join("") + "</optgroup>";
      }).join("");

      var dialog = openDialog(existing ? "Modifier le lot" : "Nouveau lot",
        '<div class="form-grid">' +
          ui.field({ label: "Référence et format", name: "variantSku", type: "select", options: variantOptions, required: true, cls: "field--full" }) +
          ui.field({ label: "Numéro de lot", name: "lotNumber", value: lot.lotNumber, required: true, hint: "Tel qu’il figure sur le conditionnement et sur le certificat." }) +
          ui.field({ label: "Date de réception", name: "receivedAt", type: "date", value: lot.receivedAt, required: true }) +
          ui.field({ label: "Quantité disponible", name: "quantity", type: "number", value: lot.quantity, required: true, attrs: 'min="0" step="1" inputmode="numeric"' }) +
          ui.field({ label: "Seuil bas", name: "lowThreshold", type: "number", value: lot.lowThreshold, required: true, attrs: 'min="0" step="1" inputmode="numeric"', hint: "« Stock bas » dès que la quantité est inférieure ou égale à ce seuil." }) +
        "</div>" +
        "<h3>Certificat d’analyse (COA)</h3>" +
        '<p class="muted" style="font-size:.9rem">À renseigner uniquement à partir du document authentique fourni pour ce lot. Laissez vide tant que vous ne l’avez pas.</p>' +
        '<div class="form-grid">' +
          ui.field({ label: "Laboratoire", name: "lab", value: coa.lab }) +
          ui.field({ label: "Méthode d’analyse", name: "method", value: coa.method }) +
          ui.field({ label: "Date d’analyse", name: "analysedAt", type: "date", value: coa.analysedAt }) +
          ui.field({ label: "Fichier COA (lien ou chemin)", name: "fileUrl", value: coa.fileUrl, hint: "Exemple : documents/coa/lot-xxxx.pdf ou une adresse https://", attrs: 'autocomplete="off"' }) +
        "</div>");

      var form = dialog.querySelector("form");
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var v = function (name) { return form.elements[name].value.trim(); };
        var errors = {};
        if (!v("variantSku")) errors.variantSku = "Choisissez la référence et le format concernés.";
        if (!v("lotNumber")) errors.lotNumber = "Indiquez le numéro de lot.";
        else {
          var twin = store.lotByNumber(v("lotNumber"));
          if (twin && twin.id !== lot.id) errors.lotNumber = "Ce numéro de lot existe déjà.";
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v("receivedAt"))) errors.receivedAt = "Indiquez la date de réception.";
        if (!isInt(v("quantity"))) errors.quantity = "Saisissez un nombre entier, 0 ou plus.";
        if (!isInt(v("lowThreshold"))) errors.lowThreshold = "Saisissez un nombre entier, 0 ou plus.";
        if (v("fileUrl") && !utils.safeUrl(v("fileUrl"))) errors.fileUrl = "Utilisez une adresse https:// ou un chemin de fichier du site.";
        if (!ui.showErrors(form, errors)) return;

        var hasCoaData = v("lab") || v("method") || v("analysedAt") || v("fileUrl");
        store.saveLot({
          id: lot.id || utils.uid("l"),
          variantSku: v("variantSku"),
          lotNumber: v("lotNumber"),
          receivedAt: v("receivedAt"),
          quantity: Number(v("quantity")),
          lowThreshold: Number(v("lowThreshold")),
          coa: hasCoaData ? { lab: v("lab"), method: v("method"), analysedAt: v("analysedAt"), fileUrl: v("fileUrl"), updatedAt: utils.today() } : null
        });
        dialog.close();
        draw();
        ui.toast(existing ? "Lot mis à jour" : "Lot créé");
      });
    }

    /* ---------- Formulaire : référence ---------- */
    function openProductDialog(existing) {
      var rows = existing
        ? existing.variants.map(function (v) { return { sku: v.sku, format: v.format, price: v.price, locked: true }; })
        : [{ sku: "", format: "", price: "", locked: false }];
      var specs = Object.assign({}, (existing && existing.specs) || {});

      function specFieldsHtml(categoryId) {
        return specFieldKeys(categoryId, specs).map(function (k) {
          return ui.field({ label: store.SPEC_LABELS[k] || k, name: "spec-" + k, value: specs[k], cls: k === "allegations" || k === "inci" || k === "ingredients" ? "field--full" : "" });
        }).join("");
      }

      function rowsHtml() {
        return rows.map(function (r, i) {
          return '<div class="variant-row">' +
            ui.field({ label: "Format", name: "format-" + i, value: r.format, required: true, attrs: 'placeholder="ex. 5 mg"' }) +
            ui.field({ label: "SKU du format", name: "sku-" + i, value: r.sku, required: true, attrs: r.locked ? "readonly" : 'autocomplete="off"' }) +
            ui.field({ label: "Prix (" + cfg.currency + ")", name: "price-" + i, type: "number", value: r.price, required: true, attrs: 'min="0" step="0.01" inputmode="decimal"' }) +
            '<button type="button" class="icon-btn" data-remove-row="' + i + '" aria-label="Supprimer le format ' + (i + 1) + '"' + (rows.length === 1 ? " disabled" : "") + ">" + ui.icon("trash") + "</button></div>";
        }).join("");
      }

      var dialog = openDialog(existing ? "Modifier la référence" : "Nouvelle référence",
        '<div class="form-grid">' +
          ui.field({ label: "Nom de la référence", name: "name", value: existing ? existing.name : "", required: true, cls: "field--full" }) +
          ui.field({ label: "SKU de base", name: "sku", value: existing ? existing.sku : "", required: true, attrs: 'autocomplete="off"' }) +
          ui.field({ label: "Famille", name: "category", type: "select", required: true, options: '<option value="">Choisir…</option>' + categoryOptionsHtml(existing ? existing.category : "") }) +
          ui.field({ label: "Description factuelle", name: "summary", type: "textarea", rows: 3, value: existing ? existing.summary : "", cls: "field--full", hint: "Uniquement des informations confirmées. Aucune indication, aucun bénéfice, aucun conseil d’usage." }) +
        "</div>" +
        "<h3>Formats et prix</h3>" +
        '<div id="variant-rows">' + rowsHtml() + "</div>" +
        '<p class="field__error" data-error-for="rows"></p>' +
        '<button type="button" class="btn btn--quiet btn--sm" id="add-row">' + ui.icon("plus") + " Ajouter un format</button>" +
        (existing ? '<p class="muted" style="font-size:.86rem;margin:10px 0 0">Le SKU d’un format existant n’est pas modifiable. Supprimer un format supprime aussi ses lots.</p>' : "") +
        "<h3>Caractéristiques confirmées</h3>" +
        '<p class="muted" style="font-size:.9rem">Laissez vide ce qui n’est pas confirmé : la fiche affichera « À compléter ».</p>' +
        '<div class="form-grid" id="spec-fields">' + specFieldsHtml(existing ? existing.category : "") + "</div>");

      var form = dialog.querySelector("form");
      var rowBox = dialog.querySelector("#variant-rows");
      var specBox = dialog.querySelector("#spec-fields");

      // Changer de famille adapte les champs de caractéristiques (les valeurs saisies sont gardées).
      form.elements.category.addEventListener("change", function () {
        specBox.querySelectorAll("[name^='spec-']").forEach(function (el) { specs[el.name.slice(5)] = el.value.trim() || null; });
        specBox.innerHTML = specFieldsHtml(form.elements.category.value);
      });

      function readRows() {
        rows.forEach(function (r, i) {
          r.format = form.elements["format-" + i].value.trim();
          r.sku = form.elements["sku-" + i].value.trim();
          r.price = form.elements["price-" + i].value.trim();
        });
      }

      dialog.querySelector("#add-row").addEventListener("click", function () {
        readRows();
        rows.push({ sku: "", format: "", price: "", locked: false });
        rowBox.innerHTML = rowsHtml();
        form.elements["format-" + (rows.length - 1)].focus();
      });
      rowBox.addEventListener("click", function (e) {
        var button = e.target.closest("[data-remove-row]");
        if (!button || rows.length === 1) return;
        readRows();
        rows.splice(Number(button.getAttribute("data-remove-row")), 1);
        rowBox.innerHTML = rowsHtml();
        dialog.querySelector("#add-row").focus();
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        readRows();
        var v = function (name) { return form.elements[name].value.trim(); };
        var errors = {};
        var others = store.products().filter(function (p) { return !existing || p.id !== existing.id; });
        var takenSkus = [];
        others.forEach(function (p) { takenSkus.push(utils.fold(p.sku)); p.variants.forEach(function (x) { takenSkus.push(utils.fold(x.sku)); }); });

        if (!v("name")) errors.name = "Indiquez le nom de la référence.";
        if (!v("sku")) errors.sku = "Indiquez le SKU de base.";
        else if (takenSkus.indexOf(utils.fold(v("sku"))) >= 0) errors.sku = "Ce SKU est déjà utilisé.";
        if (!v("category")) errors.category = "Choisissez une famille.";

        var seen = [];
        rows.forEach(function (r, i) {
          if (!r.format) errors["format-" + i] = "Indiquez le format.";
          var key = utils.fold(r.sku);
          if (!r.sku) errors["sku-" + i] = "Indiquez le SKU.";
          else if (takenSkus.indexOf(key) >= 0 || seen.indexOf(key) >= 0) errors["sku-" + i] = "SKU déjà utilisé.";
          seen.push(key);
          if (r.price === "" || isNaN(Number(r.price)) || Number(r.price) < 0) errors["price-" + i] = "Prix invalide.";
        });
        if (!ui.showErrors(form, errors)) return;

        var slug = existing ? existing.slug : utils.slugify(v("name")) || utils.uid("ref");
        if (!existing) {
          var base = slug, n = 2;
          while (store.productBySlug(slug)) slug = base + "-" + n++;
        }
        var newSpecs = {};
        specBox.querySelectorAll("[name^='spec-']").forEach(function (el) { newSpecs[el.name.slice(5)] = el.value.trim() || null; });

        store.saveProduct({
          id: existing ? existing.id : utils.uid("p"),
          slug: slug,
          sku: v("sku"),
          name: v("name"),
          category: v("category"),
          summary: v("summary"),
          collections: existing && existing.collections ? existing.collections.slice() : [],
          specs: newSpecs,
          variants: rows.map(function (r) { return { sku: r.sku, format: r.format, price: Math.round(Number(r.price) * 100) / 100 }; })
        });
        dialog.close();
        draw();
        ui.toast(existing ? "Référence mise à jour" : "Référence créée — ajoutez-lui un lot pour définir son stock");
      });
    }

    /* ---------- Export ---------- */
    function exportJson() {
      var payload = JSON.stringify({ exportedAt: new Date().toISOString(), demo: true, products: store.products(), lots: store.lots() }, null, 2);
      var url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
      var link = document.createElement("a");
      link.href = url;
      link.download = "catalogue-et-lots-demo.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      ui.toast("Export JSON généré");
    }

    /* ---------- Page ---------- */
    var catOptions = '<option value="">Toutes les familles</option>' + categoryOptionsHtml("");
    var statusOptions = '<option value="">Tous les états</option>' + Object.keys(store.STATUS).map(function (k) { return opt(k, store.STATUS[k].label, ""); }).join("");

    var html =
      ui.pageHead({
        breadcrumb: [{ label: "Accueil", href: "#/" }, { label: "Administration" }],
        eyebrow: "Administration",
        title: "Stock & lots",
        lead: "Stock interne de la boutique : quantités disponibles par lot, seuils bas et documents d’analyse rattachés."
      }) +
      '<div class="page-body"><div class="container">' +
        ui.notice({
          type: "warn", title: "Données de démonstration, enregistrées dans ce navigateur.",
          html: "Cette interface n’a ni authentification ni serveur : les modifications restent dans le stockage local de ce navigateur, ne sont pas partagées et ne sont pas sécurisées. Elle ne convient pas à une vraie gestion commerciale." +
            (store.isPersistent() ? "" : " <strong>Le stockage local est indisponible : les modifications seront perdues à la fermeture de la page.</strong>")
        }) +
        '<div class="stats" id="admin-stats" aria-label="Indicateurs de stock"></div>' +
        '<div class="tabs" role="group" aria-label="Vue">' +
          '<button type="button" class="tab" data-tab="lots" aria-pressed="true">Lots</button>' +
          '<button type="button" class="tab" data-tab="produits" aria-pressed="false">Références</button>' +
        "</div>" +
        '<form class="toolbar" id="admin-toolbar" aria-label="Rechercher et filtrer">' +
          ui.field({ label: "Recherche", name: "q", id: "admin-q", type: "search", plain: true, cls: "field--grow", attrs: 'placeholder="Nom, SKU, numéro de lot…" autocomplete="off"' }) +
          ui.field({ label: "État", name: "status", id: "admin-status", type: "select", plain: true, options: statusOptions }) +
          ui.field({ label: "Famille", name: "cat", id: "admin-cat", type: "select", plain: true, options: catOptions }) +
          ui.field({ label: "COA", name: "coa", id: "admin-coa", wrapId: "admin-coa-filter", type: "select", plain: true, options: opt("", "Tous", "") + opt("avec", "Fichier joint", "") + opt("sans", "À ajouter", "") }) +
          '<div class="toolbar__actions">' +
            '<button type="button" class="btn btn--primary" data-admin="new-lot">' + ui.icon("plus") + " Nouveau lot</button>" +
            '<button type="button" class="btn btn--ghost" data-admin="new-product">' + ui.icon("plus") + " Nouvelle référence</button>" +
          "</div>" +
        "</form>" +
        '<div id="admin-table"></div>' +
        '<div class="admin-foot"><p id="admin-count" role="status" aria-live="polite"></p><div class="toolbar__actions">' +
          '<button type="button" class="btn btn--quiet btn--sm" data-admin="export">' + ui.icon("download") + " Exporter en JSON</button>" +
          '<button type="button" class="btn btn--quiet btn--sm" data-admin="reset">' + ui.icon("refresh") + " Rétablir les données de démonstration</button>" +
        "</div></div>" +
      "</div></div>";

    return {
      title: "Administration — Stock & lots — " + cfg.brand.name,
      description: "Interface de démonstration pour gérer les références, le stock par lot et les documents COA.",
      html: html,
      mount: function (node) {
        root = node;
        var toolbar = root.querySelector("#admin-toolbar");
        draw();

        var onSearch = utils.debounce(function () { state.q = toolbar.elements.q.value.trim(); draw(); }, 160);
        toolbar.addEventListener("input", function (e) { if (e.target.name === "q") onSearch(); });
        toolbar.addEventListener("change", function (e) {
          if (e.target.name && e.target.name !== "q") { state[e.target.name] = e.target.value; draw(); }
        });
        toolbar.addEventListener("submit", function (e) { e.preventDefault(); });

        root.addEventListener("click", function (e) {
          var tab = e.target.closest("[data-tab]");
          if (tab) { state.tab = tab.getAttribute("data-tab"); draw(); return; }

          var button = e.target.closest("[data-admin]");
          if (!button) return;
          var action = button.getAttribute("data-admin");
          var id = button.getAttribute("data-id");

          if (action === "new-lot") openLotDialog(null);
          else if (action === "edit-lot") openLotDialog(store.lotById(id));
          else if (action === "new-product") openProductDialog(null);
          else if (action === "edit-product") openProductDialog(store.productById(id));
          else if (action === "export") exportJson();
          else if (action === "clear-filters") {
            state.q = ""; state.status = ""; state.cat = ""; state.coa = "";
            toolbar.reset();
            draw();
            toolbar.elements.q.focus();
          } else if (action === "delete-lot") {
            var lot = store.lotById(id);
            ui.confirm({ title: "Supprimer ce lot ?", message: "Le lot " + lot.lotNumber + " et son rattachement de document seront supprimés.", confirmLabel: "Supprimer", danger: true })
              .then(function (ok) { if (ok) { store.deleteLot(id); draw(); ui.toast("Lot supprimé"); } });
          } else if (action === "delete-product") {
            var product = store.productById(id);
            ui.confirm({ title: "Supprimer cette référence ?", message: "« " + product.name + " », ses formats et tous leurs lots seront supprimés.", confirmLabel: "Supprimer", danger: true })
              .then(function (ok) { if (ok) { store.deleteProduct(id); draw(); ui.toast("Référence supprimée"); } });
          } else if (action === "reset") {
            ui.confirm({ title: "Rétablir les données de démonstration ?", message: "Vos modifications du catalogue et des lots seront remplacées par les données fournies avec la démo.", confirmLabel: "Rétablir", danger: true })
              .then(function (ok) { if (ok) { store.resetCatalog(); draw(); ui.toast("Données de démonstration rétablies"); } });
          }
        });
      }
    };
  };
})(window.App);
