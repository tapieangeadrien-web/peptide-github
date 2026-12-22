/* Catalogue : recherche, filtres, tri. L'état des filtres est conservé dans l'adresse. */
(function (App) {
  "use strict";
  var ui = App.ui, store = App.store, utils = App.utils, cfg = App.config;
  var esc = utils.esc;

  var DEFAULT_SORT = "dispo"; // produits en stock en premier, puis par nom
  var SORTS = {
    dispo: "En stock d’abord",
    nom: "Nom (A → Z)",
    ref: "Référence (A → Z)",
    recent: "Lots reçus récemment",
    "prix-asc": "Prix croissant",
    "prix-desc": "Prix décroissant"
  };

  var COA = { avec: "Disponible", sans: "À ajouter" };

  function options(list, selected, placeholder) {
    return (placeholder ? '<option value="">' + esc(placeholder) + "</option>" : "") + list.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (o[0] === selected ? " selected" : "") + ">" + esc(o[1]) + "</option>";
    }).join("");
  }

  App.views.catalog = function (ctx) {
    var q = ctx.query;
    var categories = store.categories();
    // Seuls les univers qui contiennent au moins un produit sont proposés.
    var universes = store.universes().filter(function (u) {
      return store.products().some(function (p) { return store.universeOf(p) === u.id; });
    });
    var state = {
      q: q.q || "",
      univers: store.universe(q.univers) ? q.univers : "",
      cat: categories.some(function (c) { return c.id === q.cat; }) ? q.cat : "",
      dispo: store.STATUS[q.dispo] ? q.dispo : "",
      format: q.format || "",
      coa: COA[q.coa] ? q.coa : "",
      tri: SORTS[q.tri] ? q.tri : DEFAULT_SORT
    };

    var formats = [];
    store.products().forEach(function (p) {
      p.variants.forEach(function (v) { if (formats.indexOf(v.format) < 0) formats.push(v.format); });
    });
    formats.sort(function (a, b) { return a.localeCompare(b, cfg.locale, { numeric: true }); });
    if (formats.indexOf(state.format) < 0) state.format = "";
    // Une famille impose son univers.
    if (state.cat) state.univers = store.category(state.cat).universe || state.univers;

    /** Options du menu « Famille » : familles principales groupées par univers, plus la collection choisie. */
    function categoryOptions() {
      var html = '<option value="">Toutes les familles</option>';
      universes.forEach(function (u) {
        if (state.univers && state.univers !== u.id) return;
        var list = store.visibleCategories(u.id);
        var current = store.category(state.cat);
        if (current && current.hidden && current.universe === u.id) list = list.concat([current]);
        if (!list.length) return;
        html += '<optgroup label="' + esc(u.name) + '">' + list.map(function (c) {
          return '<option value="' + esc(c.id) + '"' + (c.id === state.cat ? " selected" : "") + ">" + esc(c.name) + "</option>";
        }).join("") + "</optgroup>";
      });
      return html;
    }

    function compute() {
      var needle = utils.fold(state.q);
      var list = store.products().filter(function (p) {
        if (state.univers && store.universeOf(p) !== state.univers) return false;
        if (state.cat && !store.inCategory(p, state.cat)) return false;
        if (needle) {
          var cat = store.category(p.category);
          var haystack = utils.fold([p.name, p.sku, p.summary || "", cat ? cat.name : ""].concat(
            p.variants.map(function (v) { return v.sku + " " + v.format; })).join(" "));
          if (haystack.indexOf(needle) < 0) return false;
        }
        // Les filtres « format », « disponibilité » et « certificat » doivent être vrais pour un même format.
        if (state.format || state.dispo || state.coa) {
          var matching = p.variants.filter(function (v) {
            return (!state.format || v.format === state.format) &&
              (!state.dispo || store.variantStock(v.sku).status === state.dispo);
          });
          if (!matching.length) return false;
          var documented = matching.some(function (v) { return store.variantHasCoa(v.sku); });
          // « À ajouter » : aucun des formats retenus n'a de certificat publié.
          if (state.coa) return state.coa === "avec" ? documented : !documented;
        }
        return true;
      });
      var minPrice = store.fromPrice;
      var byName = function (a, b) { return a.name.localeCompare(b.name, cfg.locale); };
      list.sort(function (a, b) {
        if (state.tri === "prix-asc") return minPrice(a) - minPrice(b) || byName(a, b);
        if (state.tri === "prix-desc") return minPrice(b) - minPrice(a) || byName(a, b);
        if (state.tri === "ref") return a.sku.localeCompare(b.sku, cfg.locale, { numeric: true });
        if (state.tri === "recent") return store.lastReceived(b).localeCompare(store.lastReceived(a)) || byName(a, b);
        if (state.tri === "dispo") {
          // Recherche : le produit qui porte ce nom passe avant les mélanges qui le contiennent.
          var byMatch = needle ? (utils.fold(b.name).indexOf(needle) >= 0) - (utils.fold(a.name).indexOf(needle) >= 0) : 0;
          if (byMatch) return byMatch;
          return store.STATUS[store.productStatus(a)].rank - store.STATUS[store.productStatus(b)].rank || byName(a, b);
        }
        return byName(a, b);
      });
      return list;
    }

    function chips() {
      var out = [];
      var cat = store.category(state.cat);
      if (state.q) out.push(["q", "Recherche : « " + state.q + " »"]);
      if (state.univers && !cat) out.push(["univers", store.universe(state.univers).name]);
      if (cat) out.push(["cat", cat.name]);
      if (state.dispo) out.push(["dispo", store.STATUS[state.dispo].label]);
      if (state.format) out.push(["format", "Format " + state.format]);
      if (state.coa) out.push(["coa", "Certificat : " + COA[state.coa].toLowerCase()]);
      return out.map(function (c) {
        return '<button type="button" class="chip" data-clear="' + c[0] + '"><span>' + esc(c[1]) + '</span><span class="sr-only"> — retirer ce filtre</span>' + ui.icon("close") + "</button>";
      }).join("");
    }

    /** Menu « Collections » (MES_COLLECTIONS) : seules les collections qui contiennent un produit. */
    var collections = (App.data.collectionMenu || []).map(function (id) { return store.category(id); }).filter(function (c) {
      return c && store.products().some(function (p) { return store.inCategory(p, c.id); });
    });
    function collectionCount(id) {
      return store.products().filter(function (p) { return !id || store.inCategory(p, id); }).length;
    }
    function collectionMenu() {
      if (!collections.length) return "";
      var items = [{ id: "", name: "Toutes les collections" }].concat(collections);
      return '<nav class="collections" aria-labelledby="collections-title"><h2 id="collections-title" class="collections__title">Collections</h2><ul>' +
        items.map(function (c) {
          return '<li><button type="button" class="collections__item" data-col="' + esc(c.id) + '">' +
            '<span>' + esc(c.name) + '</span><span class="collections__count">' + collectionCount(c.id) + "</span></button></li>";
        }).join("") + "</ul></nav>";
    }

    var html =
      ui.pageHead({
        cls: "page-head--catalog",
        breadcrumb: [{ label: "Accueil", href: "#/" }, { label: "Catalogue" }],
        title: "Catalogue",
        lead: "Recherchez une référence par nom, numéro ou format, puis filtrez par famille, disponibilité et certificat d’analyse.",
        extra: '<p style="margin:14px 0 0">' + ui.demoTag("Références, prix et stocks de démonstration") + "</p>"
      }) +
      '<div class="page-body"><div class="container">' +
        '<div class="catalog-layout' + (collections.length ? " catalog-layout--side" : "") + '">' + collectionMenu() + '<div class="catalog-main">' +
        '<form class="filters" id="catalog-filters" aria-label="Rechercher, trier et filtrer le catalogue">' +
          // Barre toujours visible : recherche, tri, bouton « Filtres ».
          '<div class="filters__bar">' +
            ui.field({ label: "Recherche", name: "q", type: "search", value: state.q, plain: true, cls: "field--search", attrs: 'placeholder="Rechercher un produit…" autocomplete="off"' }) +
            ui.field({ label: "Trier par", name: "tri", type: "select", plain: true, cls: "field--sort", options: options(Object.keys(SORTS).map(function (k) { return [k, "Tri : " + SORTS[k]]; }), state.tri) }) +
            '<button type="button" class="btn btn--ghost filters-toggle" id="filters-toggle" aria-expanded="false" aria-controls="filters-panel">' +
              ui.icon("filter") + '<span>Filtres</span><span class="filters-toggle__count" id="filters-count"></span></button>' +
          "</div>" +
          // Panneau replié : s'ouvre avec le bouton « Filtres ».
          '<div class="filters__panel" id="filters-panel">' +
            ui.field({ label: "Univers", name: "univers", type: "select", plain: true, cls: universes.length < 2 ? "field--hidden" : "", options: options(universes.map(function (u) { return [u.id, u.name]; }), state.univers, "Tous les univers") }) +
            ui.field({ label: "Famille", name: "cat", type: "select", plain: true, options: categoryOptions() }) +
            ui.field({ label: "Disponibilité", name: "dispo", type: "select", plain: true, options: options(Object.keys(store.STATUS).map(function (k) { return [k, store.STATUS[k].label]; }), state.dispo, "Toutes") }) +
            ui.field({ label: "Format", name: "format", type: "select", plain: true, options: options(formats.map(function (f) { return [f, f]; }), state.format, "Tous les formats") }) +
            ui.field({ label: "Certificat d’analyse", name: "coa", type: "select", plain: true, options: options(Object.keys(COA).map(function (k) { return [k, COA[k]]; }), state.coa, "Tous") }) +
            '<button type="button" class="btn btn--ghost" id="catalog-reset">Réinitialiser</button>' +
          "</div>" +
        "</form>" +
        '<div class="results-bar"><p id="catalog-count" role="status" aria-live="polite">Chargement du catalogue…</p><div class="chips" id="catalog-chips"></div></div>' +
        '<div id="catalog-results" aria-busy="true"><div class="product-grid">' + ui.skeletonCards(8) + "</div></div>" +
        "</div></div>" +
      "</div></div>";

    return {
      title: "Catalogue — " + cfg.brand.name,
      description: "Catalogue de démonstration : recherche par nom, référence ou format, filtres par famille et disponibilité.",
      html: html,
      mount: function (root) {
        var form = root.querySelector("#catalog-filters");
        var results = root.querySelector("#catalog-results");
        var count = root.querySelector("#catalog-count");
        var chipBox = root.querySelector("#catalog-chips");

        function draw() {
          var list = compute();
          results.removeAttribute("aria-busy");
          count.textContent = list.length
            ? utils.plural(list.length, "référence affichée", "références affichées")
            : "Aucune référence ne correspond à ces critères.";
          chipBox.innerHTML = chips();
          var isCollection = (App.data.collectionMenu || []).indexOf(state.cat) >= 0;
          var active = [state.dispo, state.format, state.coa, state.cat && !isCollection, universes.length > 1 && state.univers && !state.cat]
            .filter(Boolean).length;
          root.querySelector("#filters-count").textContent = active ? String(active) : "";
          root.querySelectorAll("[data-col]").forEach(function (b) {
            var on = b.getAttribute("data-col") === state.cat;
            b.classList.toggle("is-active", on);
            if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
          });
          results.innerHTML = list.length
            ? '<div class="product-grid">' + list.map(ui.productCard).join("") + "</div>"
            : ui.empty({
                icon: "search",
                title: "Aucun résultat",
                text: "Essayez un autre terme, ou retirez un filtre pour élargir la recherche.",
                action: '<button type="button" class="btn btn--primary" data-reset>Réinitialiser les filtres</button>'
              });
          utils.setHash("/catalogue", {
            q: state.q, univers: state.cat ? "" : state.univers, cat: state.cat, dispo: state.dispo, format: state.format, coa: state.coa, tri: state.tri === DEFAULT_SORT ? "" : state.tri
          });
        }

        function syncForm() {
          form.elements.cat.innerHTML = categoryOptions();
          ["q", "univers", "cat", "dispo", "format", "coa", "tri"].forEach(function (name) { form.elements[name].value = state[name]; });
        }

        function reset() {
          state.q = ""; state.univers = ""; state.cat = ""; state.dispo = ""; state.format = ""; state.coa = ""; state.tri = DEFAULT_SORT;
          syncForm();
          draw();
        }

        var onSearch = utils.debounce(function () { state.q = form.elements.q.value.trim(); draw(); }, 180);
        form.addEventListener("input", function (e) { if (e.target.name === "q") onSearch(); });
        form.addEventListener("change", function (e) {
          var name = e.target.name;
          if (!name || name === "q") return;
          state[name] = e.target.value;
          if (name === "univers") {
            var current = store.category(state.cat);
            if (current && state.univers && current.universe !== state.univers) state.cat = "";
            syncForm();
          } else if (name === "cat" && state.cat) {
            state.univers = store.category(state.cat).universe || state.univers;
            syncForm();
          }
          draw();
        });
        form.addEventListener("submit", function (e) { e.preventDefault(); });
        // Les filtres sont repliés derrière le bouton « Filtres ».
        var toggle = root.querySelector("#filters-toggle");
        toggle.addEventListener("click", function () {
          var open = !form.classList.contains("is-open");
          form.classList.toggle("is-open", open);
          toggle.setAttribute("aria-expanded", String(open));
        });
        root.querySelector("#catalog-reset").addEventListener("click", reset);
        root.addEventListener("click", function (e) {
          var col = e.target.closest("[data-col]");
          if (col) {
            state.cat = col.getAttribute("data-col");
            state.univers = state.cat ? (store.category(state.cat).universe || "") : "";
            syncForm();
            draw();
            return;
          }
          var chip = e.target.closest("[data-clear]");
          if (chip) {
            state[chip.getAttribute("data-clear")] = "";
            syncForm();
            draw();
            form.elements.q.focus();
          } else if (e.target.closest("[data-reset]")) {
            reset();
            form.elements.q.focus();
          }
        });

        // Court état de chargement, puis affichage des résultats.
        setTimeout(function () { if (root.isConnected) draw(); }, 260);
      }
    };
  };
})(window.App);
