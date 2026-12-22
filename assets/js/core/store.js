/*
 * Données et persistance de la démonstration.
 *
 * Tout est enregistré dans le stockage local du navigateur (localStorage) :
 * c'est pratique pour une maquette, mais ce n'est ni partagé entre appareils,
 * ni sécurisé, ni adapté à une vraie gestion commerciale.
 */
(function (App) {
  "use strict";
  var cfg = App.config;
  var utils = App.utils;
  var memory = {};
  var persistent = true;

  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function read(key, fallback) {
    if (Object.prototype.hasOwnProperty.call(memory, key)) return memory[key];
    try {
      var raw = window.localStorage.getItem(cfg.storagePrefix + key);
      memory[key] = raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      persistent = false;
      memory[key] = fallback;
    }
    return memory[key];
  }

  function write(key, value) {
    memory[key] = value;
    try {
      window.localStorage.setItem(cfg.storagePrefix + key, JSON.stringify(value));
    } catch (err) {
      persistent = false;
    }
    document.dispatchEvent(new CustomEvent("store:change", { detail: { key: key } }));
  }

  function remove(key) {
    delete memory[key];
    try { window.localStorage.removeItem(cfg.storagePrefix + key); } catch (err) { persistent = false; }
    document.dispatchEvent(new CustomEvent("store:change", { detail: { key: key } }));
  }

  var STATUS = {
    ok: { label: "En stock", rank: 0 },
    low: { label: "Stock bas", rank: 1 },
    out: { label: "Épuisé", rank: 2 }
  };

  /*
   * Si le catalogue a été modifié dans ce navigateur (administration), les produits et lots ajoutés
   * depuis aux fichiers de données y sont ajoutés une seule fois, sans toucher aux modifications.
   */
  function syncDemoData() {
    // Le fichier mes-produits.js fait foi : s'il a changé, le catalogue enregistré ici repart du fichier.
    var signature = App.data.catalogSignature;
    if (signature && read("catalogSignature", "vide") !== signature) {
      remove("products");
      remove("lots");
      write("catalogSignature", signature);
    }
    var version = App.data.catalogVersion || 1;
    if (read("catalogVersion", 1) >= version) return;
    var savedProducts = read("products", null);
    if (savedProducts) {
      var productIds = savedProducts.map(function (p) { return p.id; });
      var addedProducts = App.data.products.filter(function (p) { return productIds.indexOf(p.id) < 0; });
      if (addedProducts.length) write("products", savedProducts.concat(clone(addedProducts)));
    }
    var savedLots = read("lots", null);
    if (savedLots) {
      var lotIds = savedLots.map(function (l) { return l.id; });
      var addedLots = App.data.lots.filter(function (l) { return lotIds.indexOf(l.id) < 0; });
      if (addedLots.length) write("lots", savedLots.concat(clone(addedLots)));
    }
    write("catalogVersion", version);
  }

  /* Caractéristiques affichées sur la fiche, selon le type de produit. */
  var SPEC_LABELS = {
    sequence: "Séquence",
    masseMolaire: "Masse molaire",
    cas: "Numéro CAS",
    forme: "Forme",
    ingredients: "Ingrédients",
    portion: "Portion journalière recommandée",
    allegations: "Allégations autorisées",
    inci: "Ingrédients (INCI)",
    utilisation: "Mode d’emploi",
    conservation: "Conservation"
  };
  var SPEC_SETS = {
    recherche: ["sequence", "masseMolaire", "cas", "forme", "conservation"],
    complement: ["ingredients", "portion", "allegations", "conservation"],
    cosmetique: ["inci", "utilisation", "conservation"]
  };

  var store = {
    STATUS: STATUS,
    SPEC_LABELS: SPEC_LABELS,
    SPEC_SETS: SPEC_SETS,
    /** Jeu de caractéristiques d'une famille : « recherche », « complement » ou « cosmetique ». */
    specSetFor: function (categoryId) {
      var cat = store.category(categoryId);
      return (cat && cat.specSet) || "recherche";
    },
    /** Clés à afficher : celles du produit si elles existent, sinon celles de sa famille. */
    specKeys: function (product) {
      var keys = Object.keys(product.specs || {});
      return keys.length ? keys : SPEC_SETS[store.specSetFor(product.category)];
    },
    syncDemoData: syncDemoData,

    isPersistent: function () { read("cart", []); return persistent; },

    /* ---------- Catalogue ---------- */
    categories: function () { return App.data.categories; },
    universes: function () { return App.data.universes || []; },
    universe: function (id) {
      return store.universes().filter(function (u) { return u.id === id; })[0] || null;
    },
    /** Familles principales (sans les collections masquées), éventuellement d'un seul univers. */
    visibleCategories: function (universeId) {
      return App.data.categories.filter(function (c) {
        return !c.hidden && (!universeId || c.universe === universeId);
      });
    },
    /** Univers d'un produit, déduit de sa famille principale. */
    universeOf: function (product) {
      var cat = store.category(product.category);
      return cat ? cat.universe : null;
    },
    /** Vrai si le produit appartient à la famille (principale) ou à la collection demandée. */
    inCategory: function (product, categoryId) {
      return product.category === categoryId || (product.collections || []).indexOf(categoryId) >= 0;
    },
    productsInCategory: function (categoryId) {
      return store.products().filter(function (p) { return store.inCategory(p, categoryId); });
    },
    category: function (id) {
      return App.data.categories.filter(function (c) { return c.id === id; })[0] || null;
    },
    products: function () { return read("products", null) || clone(App.data.products); },
    productBySlug: function (slug) {
      return store.products().filter(function (p) { return p.slug === slug; })[0] || null;
    },
    productById: function (id) {
      return store.products().filter(function (p) { return p.id === id; })[0] || null;
    },
    /** Retrouve { product, variant } à partir d'un SKU de format. */
    findVariant: function (sku) {
      var products = store.products();
      for (var i = 0; i < products.length; i++) {
        for (var j = 0; j < products[i].variants.length; j++) {
          if (products[i].variants[j].sku === sku) return { product: products[i], variant: products[i].variants[j] };
        }
      }
      return null;
    },
    saveProduct: function (product) {
      var products = store.products();
      var index = products.findIndex(function (p) { return p.id === product.id; });
      if (index >= 0) {
        // Les lots d'un format supprimé sont retirés avec lui.
        var kept = product.variants.map(function (v) { return v.sku; });
        var removed = products[index].variants.map(function (v) { return v.sku; }).filter(function (sku) { return kept.indexOf(sku) < 0; });
        if (removed.length) {
          write("lots", store.lots().filter(function (l) { return removed.indexOf(l.variantSku) < 0; }));
        }
        products[index] = product;
      } else {
        products.push(product);
      }
      write("products", products);
    },
    deleteProduct: function (id) {
      var product = store.productById(id);
      if (!product) return;
      var skus = product.variants.map(function (v) { return v.sku; });
      write("lots", store.lots().filter(function (l) { return skus.indexOf(l.variantSku) < 0; }));
      write("products", store.products().filter(function (p) { return p.id !== id; }));
      write("favorites", store.favorites().filter(function (f) { return f !== id; }));
    },

    /* ---------- Lots et stock ---------- */
    lots: function () { return read("lots", null) || clone(App.data.lots); },
    lotById: function (id) {
      return store.lots().filter(function (l) { return l.id === id; })[0] || null;
    },
    lotByNumber: function (number) {
      var needle = utils.fold(number);
      return store.lots().filter(function (l) { return utils.fold(l.lotNumber) === needle; })[0] || null;
    },
    lotsForVariant: function (sku) {
      return store.lots()
        .filter(function (l) { return l.variantSku === sku; })
        .sort(function (a, b) { return String(b.receivedAt).localeCompare(String(a.receivedAt)); });
    },
    saveLot: function (lot) {
      var lots = store.lots();
      var index = lots.findIndex(function (l) { return l.id === lot.id; });
      if (index >= 0) lots[index] = lot; else lots.push(lot);
      write("lots", lots);
    },
    deleteLot: function (id) {
      write("lots", store.lots().filter(function (l) { return l.id !== id; }));
    },
    /** Un COA n'est considéré comme présent que si un fichier est renseigné. */
    hasCoa: function (lot) {
      return !!(lot && lot.coa && utils.safeUrl(lot.coa.fileUrl));
    },
    /** Vrai si au moins un lot de ce format a un certificat d'analyse publié. */
    variantHasCoa: function (sku) {
      return store.lotsForVariant(sku).some(store.hasCoa);
    },
    productHasCoa: function (product) {
      return product.variants.some(function (v) { return store.variantHasCoa(v.sku); });
    },
    /** Date de réception la plus récente parmi les lots du produit ("" si aucune). */
    lastReceived: function (product) {
      var last = "";
      product.variants.forEach(function (v) {
        store.lotsForVariant(v.sku).forEach(function (l) { if (l.receivedAt && String(l.receivedAt) > last) last = String(l.receivedAt); });
      });
      return last;
    },
    statusOf: function (quantity, threshold) {
      if (quantity <= 0) return "out";
      return quantity <= threshold ? "low" : "ok";
    },
    /** Stock d'un format : somme de ses lots, seuil = plus grand seuil de ses lots. */
    variantStock: function (sku) {
      var lots = store.lotsForVariant(sku);
      var quantity = 0, threshold = 0;
      lots.forEach(function (l) {
        quantity += Math.max(0, Number(l.quantity) || 0);
        threshold = Math.max(threshold, Number(l.lowThreshold) || 0);
      });
      if (!lots.length) threshold = cfg.stock.defaultLowThreshold;
      return { quantity: quantity, threshold: threshold, status: store.statusOf(quantity, threshold) };
    },
    /** Disponibilité d'un produit : la meilleure parmi ses formats. */
    productStatus: function (product) {
      var best = "out";
      product.variants.forEach(function (v) {
        var s = store.variantStock(v.sku).status;
        if (STATUS[s].rank < STATUS[best].rank) best = s;
      });
      return best;
    },
    /** Prix « à partir de » : le moins cher des formats disponibles (de tous les formats si tout est épuisé). */
    fromPrice: function (product) {
      var available = product.variants.filter(function (v) { return store.variantStock(v.sku).quantity > 0; });
      return Math.min.apply(null, (available.length ? available : product.variants).map(function (v) { return v.price; }));
    },
    resetCatalog: function () {
      remove("products");
      remove("lots");
    },

    /* ---------- Panier (simulation) ---------- */
    cart: function () { return read("cart", []); },
    /** Lignes du panier résolues ; les références disparues sont ignorées. */
    cartLines: function () {
      return store.cart().map(function (item) {
        var found = store.findVariant(item.sku);
        if (!found) return null;
        var stock = store.variantStock(item.sku);
        return {
          sku: item.sku, qty: item.qty, product: found.product, variant: found.variant,
          stock: stock, lineTotal: found.variant.price * item.qty
        };
      }).filter(Boolean);
    },
    cartCount: function () {
      return store.cartLines().reduce(function (sum, l) { return sum + l.qty; }, 0);
    },
    cartTotal: function () {
      return store.cartLines().reduce(function (sum, l) { return sum + l.lineTotal; }, 0);
    },
    /** Ajoute au panier dans la limite du stock de démonstration. */
    addToCart: function (sku, qty) {
      var stock = store.variantStock(sku);
      if (stock.quantity <= 0) return { ok: false, added: 0, reason: "out" };
      var cart = clone(store.cart());
      var line = cart.filter(function (i) { return i.sku === sku; })[0];
      var current = line ? line.qty : 0;
      var target = Math.min(stock.quantity, current + qty);
      var added = target - current;
      if (added <= 0) return { ok: false, added: 0, reason: "max", max: stock.quantity };
      if (line) line.qty = target; else cart.push({ sku: sku, qty: target });
      write("cart", cart);
      return { ok: true, added: added, capped: added < qty, max: stock.quantity };
    },
    setCartQty: function (sku, qty) {
      var cart = clone(store.cart());
      var line = cart.filter(function (i) { return i.sku === sku; })[0];
      if (!line) return;
      var max = Math.max(1, store.variantStock(sku).quantity);
      line.qty = utils.clamp(qty, 1, max);
      write("cart", cart);
    },
    removeFromCart: function (sku) {
      write("cart", store.cart().filter(function (i) { return i.sku !== sku; }));
    },
    clearCart: function () { write("cart", []); },

    /* ---------- Commandes simulées ---------- */
    orders: function () { return read("orders", []); },
    orderById: function (id) {
      return store.orders().filter(function (o) { return o.id === id; })[0] || null;
    },
    createDemoOrder: function () {
      var lines = store.cartLines();
      if (!lines.length) return null;
      var order = {
        id: "DEMO-" + Date.now().toString(36).toUpperCase().slice(-6),
        createdAt: new Date().toISOString(),
        status: "Simulée",
        items: lines.map(function (l) {
          return { sku: l.sku, name: l.product.name, slug: l.product.slug, format: l.variant.format, price: l.variant.price, qty: l.qty };
        }),
        total: store.cartTotal()
      };
      write("orders", [order].concat(store.orders()));
      store.clearCart();
      return order;
    },
    clearOrders: function () { write("orders", []); },

    /* ---------- Favoris ---------- */
    favorites: function () { return read("favorites", []); },
    isFavorite: function (productId) { return store.favorites().indexOf(productId) >= 0; },
    toggleFavorite: function (productId) {
      var favs = store.favorites().slice();
      var index = favs.indexOf(productId);
      if (index >= 0) favs.splice(index, 1); else favs.push(productId);
      write("favorites", favs);
      return index < 0;
    },

    /* ---------- Documents de lot consultés ---------- */
    viewedLots: function () { return read("viewedLots", []); },
    recordLotView: function (lotId) {
      var views = store.viewedLots().filter(function (v) { return v.lotId !== lotId; });
      views.unshift({ lotId: lotId, at: new Date().toISOString() });
      write("viewedLots", views.slice(0, 30));
    },
    clearViewedLots: function () { write("viewedLots", []); },

    /* ---------- Profil (maquette, local) ---------- */
    profile: function () { return read("profile", { name: "", organisation: "", email: "" }); },
    saveProfile: function (profile) { write("profile", profile); }
  };

  App.store = store;
})(window.App);
