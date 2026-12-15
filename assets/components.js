/* ==========================================================================
   Useus24 Shared Tailwind Config, Header, Loader, Footer & Mobile Nav
   ========================================================================== */
(function () {
  const DATA = window.USEUS24_DATA;
  const ROOT = document.documentElement.getAttribute("data-root") || ".";

  function isFileProtocol() {
    return window.location.protocol === "file:";
  }

  window.u24Url = function (appPath) {
    if (!appPath || appPath.startsWith("http") || appPath.startsWith("tel:") || appPath.startsWith("mailto:") || appPath.startsWith("#")) {
      return appPath;
    }
    const [rawPath, query] = appPath.split("?");
    const clean = rawPath.replace(/^\/+/, "").replace(/\/+$/, "");
    const suffix = query ? "?" + query : "";
    if (isFileProtocol()) {
      const target = clean ? `${ROOT}/${clean}/index.html` : `${ROOT}/index.html`;
      return target + suffix;
    }
    return (clean ? `/${clean}` : "/") + suffix;
  };

  window.u24Asset = function (relPath) {
    return `${ROOT}/${relPath.replace(/^\/+/, "")}`;
  };

  window.u24FormatINR = function (num) {
    return "₹" + Number(num).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  window.u24FormatWholeINR = function (num) {
    return "₹" + Math.round(Number(num)).toLocaleString("en-IN");
  };

  window.u24GetSupplier = function (supplierId) {
    return DATA.suppliers.find((s) => s.id === supplierId) || DATA.suppliers[0];
  };

  window.u24GetProduct = function (productId) {
    return DATA.products.find((p) => p.id === productId) || DATA.products[0];
  };

  window.u24WhatsappUrl = function (customText) {
    const msg = customText || "Hi Useus24 team, I want a verified quote for raw materials.";
    return `https://wa.me/${DATA.contact.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  window.u24IsEmptyMarketDemo = function () {
    return sessionStorage.getItem("u24_empty_market") === "1";
  };

  window.u24ToggleEmptyMarketDemo = function () {
    const next = window.u24IsEmptyMarketDemo() ? "0" : "1";
    sessionStorage.setItem("u24_empty_market", next);
    window.location.reload();
  };

  window.u24SparklineSvg = function (points, changePct) {
    const pts = Array.isArray(points) && points.length > 1 ? points : [1, 1];
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = max - min || 1;
    const w = 80;
    const h = 28;
    const coords = pts.map((v, i) => {
      const x = 2 + (i / (pts.length - 1)) * (w - 4);
      const y = h - 4 - ((v - min) / span) * (h - 8);
      return [x.toFixed(1), y.toFixed(1)];
    });
    const linePath = coords.map((c, i) => (i === 0 ? "M" : "L") + c[0] + " " + c[1]).join(" ");
    const color = changePct > 0 ? "#16A34A" : changePct < 0 ? "#DC2626" : "#6A707E";
    return `<svg class="w-20 h-7 shrink-0" viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true"><path d="${linePath}" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  };

  window.u24IsReducedMotion = function () {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  window.u24Toast = function (message, actionHref, actionLabel) {
    let el = document.getElementById("u24-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "u24-toast";
      el.className = "fixed bottom-20 lg:bottom-6 right-4 z-40 max-w-xs px-4 py-2.5 rounded-lg bg-light-inverse-surface text-light-inverse-on-surface text-label-md shadow-lg flex items-center gap-3";
      el.hidden = true;
      document.body.appendChild(el);
    }
    el.innerHTML = `<span>${message}</span>${actionHref ? `<a href="${window.u24Url(actionHref)}" class="text-dark-primary hover:underline shrink-0">${actionLabel || "View"}</a>` : ""}`;
    el.hidden = false;
    clearTimeout(el._u24Timer);
    el._u24Timer = setTimeout(() => { el.hidden = true; }, 2600);
  };

  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeStore(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  // Persistent Material Basket (Demo)
  const BASKET_KEY = "u24_basket_v1";
  const SAVED_BASKETS_KEY = "u24_saved_baskets_v1";

  window.u24Basket = {
    get() {
      const items = readStore(BASKET_KEY, []);
      return Array.isArray(items) ? items : [];
    },
    count() {
      return this.get().length;
    },
    gstPct(product) {
      const slab = product && product.specs && product.specs["GST Slab"];
      if (slab && slab.includes("5")) return 0.05;
      return 0.18;
    },
    calcSummary(items) {
      const list = Array.isArray(items) ? items : this.get();
      let materialTotal = 0;
      let gstTotal = 0;
      let totalKg = 0;
      list.forEach((it) => {
        const p = window.u24GetProduct(it.productId);
        const qtyKg = Math.max(100, Number(it.qtyKg) || p.moqKg);
        const lineMat = qtyKg * p.pricePerKg;
        materialTotal += lineMat;
        gstTotal += lineMat * this.gstPct(p);
        totalKg += qtyKg;
      });
      const transportEstimate = totalKg * 2.5;
      const grandTotal = materialTotal + gstTotal + transportEstimate;
      const bookingAdvance10 = Math.round(materialTotal * 0.10);
      const balanceOnDelivery = Math.round(grandTotal - bookingAdvance10);
      return { materialTotal, gstTotal, transportEstimate, grandTotal, bookingAdvance10, balanceOnDelivery, totalKg };
    },
    add(productId, qtyKgOverride) {
      const product = window.u24GetProduct(productId);
      if (!product) return;
      const items = this.get();
      const addKg = qtyKgOverride ? Number(qtyKgOverride) : product.moqKg;
      const existing = items.find((i) => i.productId === product.id);
      if (existing) {
        existing.qtyKg = Number(existing.qtyKg) + addKg;
      } else {
        items.push({ productId: product.id, qtyKg: addKg, unit: "kg" });
      }
      writeStore(BASKET_KEY, items);
      window.u24SyncBadges();
      window.u24Toast(`Added ${product.name} to basket`, "/basket", "Basket");
    },
    update(productId, qtyKg, unit) {
      const items = this.get();
      const item = items.find((i) => i.productId === productId);
      if (!item) return;
      item.qtyKg = Math.max(50, Number(qtyKg) || 1000);
      if (unit) item.unit = unit;
      writeStore(BASKET_KEY, items);
      window.u24SyncBadges();
    },
    remove(productId) {
      const next = this.get().filter((i) => i.productId !== productId);
      writeStore(BASKET_KEY, next);
      window.u24SyncBadges();
    },
    clear() {
      writeStore(BASKET_KEY, []);
      window.u24SyncBadges();
    },
    getSaved() {
      const list = readStore(SAVED_BASKETS_KEY, null);
      if (list !== null) return Array.isArray(list) ? list : [];
      const seed = [
        {
          id: "preset-pipe-line",
          name: "PVC Pipe Line Weekly (DEMO)",
          savedAt: "Demo Preset",
          items: [
            { productId: "pvc-resin-sg5", qtyKg: 2000, unit: "kg" },
            { productId: "calcium-carbonate", qtyKg: 2000, unit: "kg" }
          ]
        }
      ];
      writeStore(SAVED_BASKETS_KEY, seed);
      return seed;
    },
    saveAs(name) {
      const items = this.get();
      if (!items.length) return false;
      const saved = this.getSaved();
      saved.unshift({
        id: "preset-" + Date.now(),
        name: (name || "Saved Basket").trim(),
        savedAt: "Just now (Demo)",
        items: items.map((i) => ({ ...i }))
      });
      writeStore(SAVED_BASKETS_KEY, saved);
      return true;
    },
    reorderSaved(savedId) {
      const found = this.getSaved().find((s) => s.id === savedId);
      if (!found) return false;
      writeStore(BASKET_KEY, found.items.map((i) => ({ ...i })));
      window.u24SyncBadges();
      return true;
    },
    deleteSaved(savedId) {
      const next = this.getSaved().filter((s) => s.id !== savedId);
      writeStore(SAVED_BASKETS_KEY, next);
    }
  };

  // Persistent Favourites & Target Price Alerts (Demo)
  const FAVS_KEY = "u24_favs_v1";
  const ALERTS_KEY = "u24_alerts_v1";

  window.u24Favs = {
    getIds() {
      const raw = readStore(FAVS_KEY, null);
      if (raw !== null) return Array.isArray(raw) ? raw : [];
      const seed = ["steel-tmt-fe500d", "pvc-resin-sg5"];
      writeStore(FAVS_KEY, seed);
      return seed;
    },
    has(productId) {
      return this.getIds().includes(productId);
    },
    toggle(productId) {
      const p = window.u24GetProduct(productId);
      const ids = this.getIds();
      const idx = ids.indexOf(productId);
      let added = false;
      if (idx >= 0) {
        ids.splice(idx, 1);
      } else {
        ids.unshift(productId);
        added = true;
      }
      writeStore(FAVS_KEY, ids);
      window.u24SyncBadges();
      window.u24Toast(added ? `Saved ${p.name} to Favourites` : `Removed ${p.name} from Favourites`, "/favourites", "View");
      return added;
    }
  };

  window.u24Alerts = {
    get() {
      const raw = readStore(ALERTS_KEY, null);
      if (raw !== null) return Array.isArray(raw) ? raw : [];
      const seed = [
        { id: "al-1", productId: "pvc-resin-sg5", targetPrice: 82.00, app: true, whatsapp: true, email: false, createdLabel: "Demo Alert" },
        { id: "al-2", productId: "steel-tmt-fe500d", targetPrice: 54.50, app: true, whatsapp: false, email: true, createdLabel: "Demo Alert" }
      ];
      writeStore(ALERTS_KEY, seed);
      return seed;
    },
    add(entry) {
      const list = this.get();
      list.unshift({
        id: "al-" + Date.now(),
        productId: entry.productId,
        targetPrice: Number(entry.targetPrice),
        app: !!entry.app,
        whatsapp: !!entry.whatsapp,
        email: !!entry.email,
        createdLabel: "Demo Alert (Not Sent)"
      });
      writeStore(ALERTS_KEY, list);
      return list;
    },
    remove(id) {
      const next = this.get().filter((a) => a.id !== id);
      writeStore(ALERTS_KEY, next);
    },
    toggleChannel(id, ch) {
      const list = this.get();
      const target = list.find((a) => a.id === id);
      if (!target) return;
      target[ch] = !target[ch];
      writeStore(ALERTS_KEY, list);
    }
  };

  window.u24SyncBadges = function () {
    const bCount = window.u24Basket.count();
    const badge = document.getElementById("u24BasketBadge");
    if (badge) {
      badge.textContent = String(bCount);
      badge.hidden = bCount === 0;
    }
    const fCount = window.u24Favs.getIds().length;
    const fBadge = document.getElementById("u24FavBadge");
    if (fBadge) {
      fBadge.textContent = String(fCount);
      fBadge.hidden = fCount === 0;
    }
    document.querySelectorAll("[data-fav-btn]").forEach((btn) => {
      const pid = btn.getAttribute("data-fav-btn");
      const active = window.u24Favs.has(pid);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      const iconEl = btn.querySelector(".material-symbols-outlined");
      if (iconEl) iconEl.textContent = "favorite";
      if (active) {
        btn.classList.add("text-light-error", "bg-light-error-container", "border-brand-red");
        btn.classList.remove("text-light-on-surface-variant", "bg-light-surface", "border-light-outline-variant");
      } else {
        btn.classList.remove("text-light-error", "bg-light-error-container", "border-brand-red");
        btn.classList.add("text-light-on-surface-variant", "bg-light-surface", "border-light-outline-variant");
      }
    });
  };

  window.u24RenderSponsoredBanner = function (containerId, variantKey) {
    const el = document.getElementById(containerId);
    if (!el || !DATA.sponsoredAds) return;
    const ad = DATA.sponsoredAds[variantKey] || DATA.sponsoredAds.homepage;
    const waHref = window.u24WhatsappUrl(`Hi Useus24, inquiry for sponsored DEMO listing: ${ad.headline} (${ad.company}).`);
    const prodHref = window.u24Url("/product?id=" + encodeURIComponent(ad.productId));
    el.innerHTML = `
      <div class="u24-ad-shell">
        <aside aria-label="Sponsored advertisement" class="u24-ad-card p-4 lg:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <span class="u24-ad-shine" aria-hidden="true"></span>
          <span class="u24-ad-shine-hover" aria-hidden="true"></span>
          <div class="relative z-10 flex items-start sm:items-center gap-3.5 w-full sm:w-auto sm:flex-1 min-w-0">
            <div class="w-16 h-16 sm:w-20 sm:h-16 rounded-md bg-white border border-light-outline-variant overflow-hidden shrink-0">
              <img src="${window.u24Asset(ad.image)}" alt="${ad.headline}" class="w-full h-full object-cover" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-1.5 mb-1">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-label-sm font-label">
                  <span class="w-1.5 h-1.5 rounded-full bg-[#D97706] u24-ad-dot" aria-hidden="true"></span>
                  <span>${ad.badge}</span>
                </span>
                <span class="px-2 py-0.5 rounded-full bg-light-surface-container border border-light-outline-variant text-label-sm text-light-on-surface-variant">DEMO</span>
              </div>
              <p class="font-headline text-title-md text-light-on-surface leading-snug">${ad.headline}</p>
              <p class="text-body-sm text-light-on-surface-variant truncate">${ad.company} • ${ad.city}</p>
            </div>
          </div>
          <div class="relative z-10 flex flex-wrap items-center gap-2.5 shrink-0 w-full sm:w-auto">
            <a href="${prodHref}" class="flex-1 sm:flex-none text-center px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-label-md text-light-on-surface hover:border-brand-green">View Lot</a>
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="u24-ad-wa-btn flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:opacity-95">
              <span class="u24-ad-wa-shine" aria-hidden="true"></span>
              <span class="material-symbols-outlined text-title-md relative z-10" aria-hidden="true">chat</span>
              <span class="relative z-10">${ad.ctaLabel}</span>
            </a>
          </div>
        </aside>
      </div>
    `;
  };

  // Global sliding pill nav controller
  window.slideDesktopNav = function (idx, el) {
    const pill = document.getElementById("desktop-nav-pill");
    const items = document.querySelectorAll(".desktop-nav-item");
    if (!pill) return;
    if (!el || idx < 0) {
      pill.style.opacity = "0";
      items.forEach((item) => {
        item.classList.remove("text-light-on-primary-container");
        item.classList.add("text-light-on-surface-variant", "hover:text-light-on-surface");
      });
      return;
    }
    pill.style.opacity = "1";
    pill.style.width = el.offsetWidth + "px";
    pill.style.transform = `translateX(${Math.max(0, el.offsetLeft - 4)}px)`;
    items.forEach((item, i) => {
      if (i === idx) {
        item.classList.remove("text-light-on-surface-variant", "hover:text-light-on-surface");
        item.classList.add("text-light-on-primary-container");
      } else {
        item.classList.remove("text-light-on-primary-container");
        item.classList.add("text-light-on-surface-variant", "hover:text-light-on-surface");
      }
    });
  };

  function getActiveNavIndex() {
    const nav = document.body.getAttribute("data-nav") || "home";
    const map = { home: 0, market: 1, bookings: 2, profile: 3, buy: 4, sell: 6, basket: -1, favourites: -1, "shared-truck": -1, services: -1 };
    return map[nav] !== undefined ? map[nav] : 0;
  }

  function renderFullPageLoader() {
    if (document.getElementById("fullpage-loader")) return;
    const loader = document.createElement("div");
    loader.id = "fullpage-loader";
    loader.hidden = true;
    loader.className = "fixed inset-0 z-50 bg-light-surface flex flex-col items-center justify-center gap-4";
    loader.innerHTML = `
      <div class="relative w-14 h-14 flex items-center justify-center">
        <svg class="w-14 h-14 animate-spin" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="20" stroke="#E5E7EB" stroke-width="3"></circle>
          <path d="M24 4a20 20 0 0 1 20 20" stroke="#16A34A" stroke-width="3" stroke-linecap="round"></path>
        </svg>
        <svg class="w-6 h-6 absolute" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="10" width="3.5" height="10" rx="1" fill="#DC2626"></rect>
          <rect x="10" y="6" width="3.5" height="14" rx="1" fill="#EA580C"></rect>
          <rect x="16" y="3" width="3.5" height="17" rx="1" fill="#2563EB"></rect>
        </svg>
      </div>
      <p class="text-body-sm text-light-on-surface-variant">Loading rates...</p>
    `;
    document.body.prepend(loader);
  }

  function renderHeader() {
    const el = document.getElementById("u24-header");
    if (!el) return;

    const navLinks = [
      { idx: 0, label: "Home", href: "/" },
      { idx: 1, label: "Market", href: "/market" },
      { idx: 2, label: "Orders", href: "/bookings" },
      { idx: 3, label: "Portfolio", href: "/profile" },
      { idx: 4, label: "Buy", href: "/buy" },
      { idx: 5, label: "About", href: "/#details" },
      { idx: 6, label: "Seller", href: "/sell" },
      { idx: 7, label: "Support", href: "#u24-footer" }
    ];

    el.innerHTML = `
      <header class="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
        <div class="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-2 lg:gap-3">
          <a href="${window.u24Url("/")}" class="flex items-center gap-1.5 sm:gap-2 min-w-0 lg:shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary">
            <svg class="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect x="4" y="15" width="5" height="15" rx="1.5" fill="#DC2626"></rect>
              <rect x="12" y="10" width="5" height="20" rx="1.5" fill="#F97316"></rect>
              <rect x="20" y="6" width="5" height="24" rx="1.5" fill="#2563EB"></rect>
              <path d="M26 11L31 5M31 5H26.5M31 5V9.5" stroke="#EAB308" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"></path>
            </svg>
            <div class="flex flex-col min-w-0">
              <span class="font-headline text-[14px] sm:text-title-md text-light-on-surface leading-tight truncate">Raw Material Exchange</span>
              <span class="text-label-sm text-light-on-surface-variant leading-tight hidden sm:block">Buy • Book • Sell • Trade • Earn</span>
              <span class="text-label-sm text-light-primary font-label leading-tight hidden xl:block">BY USEUS24 SERVICE PVT LTD</span>
            </div>
          </a>

          <nav id="desktop-nav" aria-label="Primary navigation" class="hidden lg:flex relative items-center p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant">
            <div id="desktop-nav-pill" class="absolute top-1 bottom-1 left-1 rounded-full bg-light-primary-container transition-[transform,width] duration-pill-slide ease-pill-slide pointer-events-none" style="width: 52px; transform: translateX(0px);"></div>
            ${navLinks.map((n) => `
              <a href="${window.u24Url(n.href)}" data-nav-idx="${n.idx}" class="desktop-nav-item relative z-10 px-3 py-1.5 rounded-full text-label-md text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change">${n.label}</a>
            `).join("")}
          </nav>

          <div class="flex items-center gap-1 sm:gap-1.5 shrink-0 relative">
            <form id="u24HeaderSearchForm" class="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant focus-within:border-brand-green transition-colors cursor-text">
              <span class="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">search</span>
              <input id="u24HeaderSearchInput" type="search" readonly placeholder="Search material, grade..." aria-label="Search material, grade or city" class="w-40 bg-transparent border-0 p-0 text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 cursor-pointer" />
            </form>
            <button type="button" id="u24MobileSearchBtn" aria-label="Search Market" class="xl:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-brand-green">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">search</span>
            </button>
            <a id="u24HeaderFavBtn" href="${window.u24Url("/favourites")}" aria-label="Favourites and Alerts" class="relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface hover:border-brand-green">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">favorite</span>
              <span id="u24FavBadge" hidden class="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-brand-red text-white text-[10px] leading-4 text-center font-label">0</span>
            </a>
            <a id="u24HeaderBasketBtn" href="${window.u24Url("/basket")}" aria-label="Material Basket" class="relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface hover:border-brand-green">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">shopping_basket</span>
              <span id="u24BasketBadge" hidden class="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-light-primary text-light-on-primary text-[10px] leading-4 text-center font-label">0</span>
            </a>
            <button type="button" id="u24HeaderBellBtn" aria-label="Sample Notifications" class="relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">notifications</span>
              <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-green"></span>
            </button>
            <a href="${window.u24Url("/profile")}" aria-label="Account Profile" class="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-md border border-light-outline-variant">
              RK
            </a>
            <button type="button" id="u24MobileMenuBtn" aria-label="Open menu" class="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-md bg-light-surface-container-low border border-light-outline-variant text-light-on-surface">
              <span class="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>
            </button>

            <div id="u24NotifDrawer" hidden class="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[68px] sm:top-12 w-auto sm:w-80 rounded-lg bg-light-surface border border-light-outline-variant shadow-xl p-4 z-50 flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2 pb-2 border-b border-light-outline-variant">
                <div class="flex items-center gap-2">
                  <span class="font-headline text-title-md text-light-on-surface">Alerts Preview</span>
                  <span class="px-2 py-0.5 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant">DEMO</span>
                </div>
                <button type="button" id="u24NotifClose" aria-label="Close notifications" class="w-7 h-7 rounded-full hover:bg-light-surface-container flex items-center justify-center text-light-on-surface-variant">✕</button>
              </div>
              <div class="flex flex-col gap-2 max-h-60 overflow-y-auto">
                ${(DATA.sampleNotifications || []).map((n) => `
                  <a href="${window.u24Url("/product?id=" + encodeURIComponent(n.productId))}" class="p-2.5 rounded-md bg-light-surface-container-low border border-light-outline-variant hover:border-brand-green block">
                    <p class="font-label text-label-md text-light-on-surface">${n.title}</p>
                    <p class="text-body-sm text-light-on-surface-variant mt-0.5">${n.body}</p>
                    <p class="text-label-sm text-light-on-surface-variant mt-1">${n.time}</p>
                  </a>
                `).join("")}
              </div>
              <p class="text-label-sm text-light-on-surface-variant">Demo alerts only — App, WhatsApp &amp; Email toggles do not send real messages.</p>
              <a href="${window.u24Url("/favourites")}" class="w-full py-2 rounded-md bg-light-primary text-light-on-primary text-center text-label-md hover:opacity-90">Favourites &amp; Alert Settings →</a>
            </div>
          </div>
        </div>

        <div id="u24MobileDrawer" hidden class="lg:hidden bg-light-surface border-t border-light-outline-variant px-4 py-3">
          <div class="grid grid-cols-2 gap-2">
            <a href="${window.u24Url("/")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Home</a>
            <a href="${window.u24Url("/market")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Market</a>
            <a href="${window.u24Url("/basket")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Material Basket</a>
            <a href="${window.u24Url("/favourites")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Favourites &amp; Alerts</a>
            <a href="${window.u24Url("/services")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Services</a>
            <a href="${window.u24Url("/shared-truck")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-primary font-label">Shared Truck</a>
            <a href="${window.u24Url("/buy")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Buy &amp; Trade</a>
            <a href="${window.u24Url("/book")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Book (10% Adv)</a>
            <a href="${window.u24Url("/bookings")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Orders</a>
            <a href="${window.u24Url("/sell")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Seller</a>
            <a href="${window.u24Url("/profile")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface">Portfolio (RK)</a>
            <a href="${window.u24Url("/customer-dashboard")}" class="px-3 py-2 rounded-md bg-light-primary-container text-label-md text-light-on-primary-container font-label">Customer Dashboard</a>
            <a href="${window.u24Url("/driver-dashboard")}" class="px-3 py-2 rounded-md bg-light-surface-container-low text-label-md text-light-on-surface font-label">Driver Dashboard</a>
            <a href="${window.u24WhatsappUrl()}" target="_blank" rel="noopener noreferrer" class="px-3 py-2 rounded-md bg-light-primary-container text-label-md text-light-on-primary-container">WhatsApp Chat</a>
          </div>
        </div>
      </header>
    `;

    // Align sliding pill after layout (slides smoothly from previous page nav item if stored)
    const activeIdx = getActiveNavIndex();
    const prevRaw = sessionStorage.getItem("u24_prev_nav_idx");
    const prevIdx = prevRaw !== null ? Number(prevRaw) : activeIdx;
    sessionStorage.removeItem("u24_prev_nav_idx");
    const activeEl = el.querySelector(`.desktop-nav-item[data-nav-idx="${activeIdx}"]`);
    const prevEl = el.querySelector(`.desktop-nav-item[data-nav-idx="${prevIdx}"]`);
    const pill = document.getElementById("desktop-nav-pill");

    el.querySelectorAll(".desktop-nav-item").forEach((navEl) => {
      navEl.addEventListener("click", () => {
        const clickedIdx = Number(navEl.getAttribute("data-nav-idx"));
        sessionStorage.setItem("u24_prev_nav_idx", String(clickedIdx));
        window.slideDesktopNav(clickedIdx, navEl);
      });
    });

    if (activeEl && pill) {
      if (prevEl && prevIdx !== activeIdx && !window.u24IsReducedMotion()) {
        pill.style.transition = "none";
        window.slideDesktopNav(prevIdx, prevEl);
        void pill.offsetWidth;
        pill.style.transition = "";
      }
      requestAnimationFrame(() => window.slideDesktopNav(activeIdx, activeEl));
    } else if (pill && activeIdx < 0) {
      window.slideDesktopNav(-1, null);
    }

    const bellBtn = document.getElementById("u24HeaderBellBtn");
    const notifDrawer = document.getElementById("u24NotifDrawer");
    const notifClose = document.getElementById("u24NotifClose");
    if (bellBtn && notifDrawer) {
      bellBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        notifDrawer.hidden = !notifDrawer.hidden;
      });
      if (notifClose) {
        notifClose.addEventListener("click", () => { notifDrawer.hidden = true; });
      }
      document.addEventListener("click", (e) => {
        if (!notifDrawer.hidden && !notifDrawer.contains(e.target) && e.target !== bellBtn && !bellBtn.contains(e.target)) {
          notifDrawer.hidden = true;
        }
      });
    }

    window.u24SyncBadges();

    const menuBtn = document.getElementById("u24MobileMenuBtn");
    const drawer = document.getElementById("u24MobileDrawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        drawer.hidden = !drawer.hidden;
      });
    }

    const hdForm = document.getElementById("u24HeaderSearchForm");
    const hdInput = document.getElementById("u24HeaderSearchInput");
    const mobSearchBtn = document.getElementById("u24MobileSearchBtn");
    if (hdForm && hdInput) {
      hdForm.addEventListener("click", (e) => {
        e.preventDefault();
        window.u24OpenSearchOverlay(hdInput);
      });
      hdInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key.length === 1) {
          e.preventDefault();
          window.u24OpenSearchOverlay(hdInput, e.key.length === 1 ? e.key : "");
        }
      });
    }
    if (mobSearchBtn) {
      mobSearchBtn.addEventListener("click", () => window.u24OpenSearchOverlay(mobSearchBtn));
    }
  }

  function renderFooter() {
    const el = document.getElementById("u24-footer");
    if (!el) return;
    const isEmptyMode = window.u24IsEmptyMarketDemo();
    el.innerHTML = `
      <footer id="u24-footer-inner" class="border-t border-light-outline-variant bg-light-surface-container-low mt-12">
        <div class="max-w-7xl mx-auto px-4 lg:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="flex flex-col gap-1.5 max-w-xl">
            <div class="flex items-center gap-2">
              <span class="font-headline text-title-md text-light-on-surface">Useus24 — Raw Material Exchange</span>
              <span class="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant text-label-sm">SAMPLE DEMO</span>
            </div>
            <p class="text-body-sm text-light-on-surface-variant">
              Operated by ${DATA.contact.legalName}. Physical raw materials only. All rates marked SAMPLE are demonstration values — verified price on request.
            </p>
            <p class="text-body-sm text-light-on-surface-variant">
              ${DATA.contact.address} • <a href="mailto:${DATA.contact.email}" class="text-light-primary hover:underline">${DATA.contact.email}</a>
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <a href="${DATA.contact.phoneHref}" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-surface border border-light-outline-variant text-label-md text-light-on-surface hover:border-brand-green">
              <span class="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">call</span>
              <span>${DATA.contact.phoneDisplay}</span>
            </a>
            <a href="${window.u24WhatsappUrl()}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:opacity-90">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">chat</span>
              <span>WhatsApp Chat</span>
            </a>
            <a href="${window.u24Url("/customer-dashboard")}" class="px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-label-sm text-light-primary font-label hover:border-brand-green">Customer Dashboard</a>
            <a href="${window.u24Url("/driver-dashboard")}" class="px-3 py-2 rounded-md border border-light-outline-variant bg-light-surface text-label-sm text-light-on-surface font-label hover:border-brand-green">Driver Dashboard</a>
            <button type="button" id="u24EmptyToggle" class="px-3 py-2 rounded-md border border-light-outline-variant text-label-sm ${isEmptyMode ? "bg-light-primary-container text-light-on-primary-container" : "bg-light-surface text-light-on-surface-variant"}">
              ${isEmptyMode ? "Empty Market: ON (Restore)" : "Test Empty Market"}
            </button>
          </div>
        </div>
      </footer>
    `;
    const btn = document.getElementById("u24EmptyToggle");
    if (btn) btn.addEventListener("click", window.u24ToggleEmptyMarketDemo);
  }

  function renderBottomNav() {
    const el = document.getElementById("u24-bottom-nav");
    if (!el) return;
    const active = document.body.getAttribute("data-nav") || "home";
    const items = [
      { key: "home", label: "Home", href: "/", icon: "home" },
      { key: "market", label: "Market", href: "/market", icon: "show_chart" },
      { key: "bookings", label: "Orders", href: "/bookings", icon: "local_shipping" },
      { key: "profile", label: "Portfolio", href: "/profile", icon: "person" }
    ];
    el.innerHTML = `
      <nav aria-label="Mobile navigation" class="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-light-surface border-t border-light-outline-variant">
        <div class="grid grid-cols-4">
          ${items.map((it) => `
            <a href="${window.u24Url(it.href)}" class="flex flex-col items-center justify-center py-2 text-label-sm ${active === it.key ? "text-light-primary font-label" : "text-light-on-surface-variant"}">
              <span class="material-symbols-outlined text-title-lg" aria-hidden="true">${it.icon}</span>
              <span>${it.label}</span>
            </a>
          `).join("")}
        </div>
      </nav>
    `;
  }

  const TRENDING_SEARCHES = [
    "Steel TMT",
    "PVC Resin",
    "HDPE",
    "PP Granules",
    "Calcium Carbonate",
    "PE Wax",
    "Zinc Oxide"
  ];

  let searchState = {
    isOpen: false,
    closeTimer: null,
    activeIndex: -1,
    lastTrigger: null
  };

  function ensureSearchOverlay() {
    let overlay = document.getElementById("u24-search-overlay");
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.id = "u24-search-overlay";
    overlay.hidden = true;
    overlay.className = "fixed inset-0 z-50 u24-search-overlay";
    overlay.innerHTML = `
      <div id="u24SearchBackdrop" class="fixed inset-0 bg-black/45 backdrop-blur-[3px] u24-search-backdrop" aria-hidden="true"></div>
      <div class="relative z-10 w-full flex items-start justify-center sm:pt-[10vh] sm:px-4">
        <div id="u24SearchDialog" role="dialog" aria-modal="true" aria-label="Search raw materials" class="w-full sm:w-[min(640px,92vw)] max-sm:rounded-t-none max-sm:rounded-b-2xl rounded-xl bg-light-surface border border-light-outline-variant shadow-2xl overflow-hidden u24-search-dialog flex flex-col max-h-[90vh]">
          <div class="flex items-center gap-2 px-4 py-2.5 sm:py-3 border-b border-light-outline-variant bg-light-surface">
            <span class="material-symbols-outlined text-headline-md text-light-primary shrink-0" aria-hidden="true">search</span>
            <input id="u24OverlaySearchInput" type="text" autocomplete="off" placeholder="Search material, grade or city" aria-label="Search material, grade or city" class="flex-1 min-w-0 bg-transparent border-0 p-1 text-[16px] leading-6 text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
            <button type="button" id="u24SearchClearBtn" hidden aria-label="Clear search" class="px-2.5 py-1 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant hover:text-light-on-surface shrink-0">
              Clear
            </button>
            <button type="button" id="u24SearchCloseBtn" aria-label="Close search" class="inline-flex items-center justify-center w-12 h-12 sm:w-9 sm:h-9 -mr-2 sm:mr-0 rounded-full hover:bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface shrink-0">
              <span class="material-symbols-outlined text-title-lg" aria-hidden="true">close</span>
            </button>
          </div>

          <div id="u24SearchTrendingWrap" class="px-4 py-3 border-b border-light-outline-variant bg-light-surface-container-low">
            <p class="text-label-sm uppercase tracking-wide text-light-on-surface-variant mb-2">Trending searches</p>
            <div class="flex flex-wrap gap-1.5">
              ${TRENDING_SEARCHES.map((term) => `
                <button type="button" data-u24-trend="${term}" class="u24-trend-chip px-3 py-1.5 rounded-full bg-light-surface border border-light-outline-variant text-label-md text-light-on-surface hover:border-brand-green hover:bg-light-primary-container hover:text-light-on-primary-container">${term}</button>
              `).join("")}
            </div>
          </div>

          <div id="u24SearchResults" role="listbox" aria-label="Search results" class="overflow-y-auto divide-y divide-light-outline-variant max-h-[55vh] bg-light-surface"></div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const backdrop = document.getElementById("u24SearchBackdrop");
    const closeBtn = document.getElementById("u24SearchCloseBtn");
    const clearBtn = document.getElementById("u24SearchClearBtn");
    const input = document.getElementById("u24OverlaySearchInput");

    backdrop.addEventListener("click", () => window.u24CloseSearchOverlay());
    closeBtn.addEventListener("click", () => window.u24CloseSearchOverlay());
    clearBtn.addEventListener("click", () => {
      input.value = "";
      searchState.activeIndex = -1;
      renderSearchResults("");
      input.focus();
    });

    overlay.querySelectorAll(".u24-trend-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        input.value = chip.getAttribute("data-u24-trend") || "";
        searchState.activeIndex = -1;
        renderSearchResults(input.value);
        input.focus();
      });
    });

    input.addEventListener("input", () => {
      searchState.activeIndex = -1;
      renderSearchResults(input.value);
    });

    input.addEventListener("keydown", (e) => {
      const items = Array.from(document.querySelectorAll("#u24SearchResults .u24-search-result"));
      if (e.key === "Escape") {
        e.preventDefault();
        window.u24CloseSearchOverlay();
        return;
      }
      if (e.key === "ArrowDown") {
        if (!items.length) return;
        e.preventDefault();
        searchState.activeIndex = (searchState.activeIndex + 1) % items.length;
        highlightSearchResult(items);
        return;
      }
      if (e.key === "ArrowUp") {
        if (!items.length) return;
        e.preventDefault();
        searchState.activeIndex = (searchState.activeIndex <= 0 ? items.length - 1 : searchState.activeIndex - 1);
        highlightSearchResult(items);
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        const target = searchState.activeIndex >= 0 && items[searchState.activeIndex]
          ? items[searchState.activeIndex]
          : items[0];
        if (target && target.href) {
          window.location.href = target.href;
        } else {
          window.location.href = window.u24Url(`/market?q=${encodeURIComponent(input.value.trim())}`);
        }
      }
    });

    return overlay;
  }

  function highlightSearchResult(items) {
    items.forEach((item, idx) => {
      const active = idx === searchState.activeIndex;
      item.setAttribute("aria-selected", active ? "true" : "false");
      if (active) {
        item.classList.add("bg-light-surface-container-low", "ring-1", "ring-inset", "ring-brand-green");
        item.scrollIntoView({ block: "nearest" });
      } else {
        item.classList.remove("bg-light-surface-container-low", "ring-1", "ring-inset", "ring-brand-green");
      }
    });
  }

  function renderSearchResults(rawQuery) {
    const resultsEl = document.getElementById("u24SearchResults");
    const clearBtn = document.getElementById("u24SearchClearBtn");
    const trendWrap = document.getElementById("u24SearchTrendingWrap");
    if (!resultsEl) return;

    const query = (rawQuery || "").trim().toLowerCase();
    if (clearBtn) clearBtn.hidden = query.length === 0;
    if (trendWrap) trendWrap.hidden = false;

    const matches = query
      ? DATA.products.filter((p) => {
          const sup = window.u24GetSupplier(p.supplierId);
          return (
            p.name.toLowerCase().includes(query) ||
            p.grade.toLowerCase().includes(query) ||
            p.category.toLowerCase().includes(query) ||
            p.city.toLowerCase().includes(query) ||
            sup.name.toLowerCase().includes(query)
          );
        })
      : DATA.products.slice(0, 6);

    if (matches.length === 0) {
      if (trendWrap) trendWrap.hidden = true;
      resultsEl.innerHTML = `
        <div class="p-6 flex flex-col items-center text-center gap-3">
          <div class="w-20 h-20 rounded-md bg-white border border-light-outline-variant overflow-hidden flex items-center justify-center">
            <img src="${window.u24Asset("assets/images/search-empty.jpg")}" alt="No matching material found" class="w-full h-full object-contain scale-110" />
          </div>
          <div>
            <p class="font-headline text-title-md text-light-on-surface">No material found</p>
            <p class="text-body-sm text-light-on-surface-variant mt-0.5">Pick a trending material below or browse full Market Watch.</p>
          </div>
          <div class="flex flex-wrap justify-center gap-1.5">
            ${TRENDING_SEARCHES.map((term) => `
              <button type="button" data-u24-empty-trend="${term}" class="u24-empty-trend px-3 py-1 rounded-full bg-light-surface-container-low border border-light-outline-variant text-label-sm text-light-on-surface hover:border-brand-green hover:bg-light-primary-container">${term}</button>
            `).join("")}
          </div>
          <a href="${window.u24Url("/market")}" class="mt-1 px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:opacity-90">Browse Market</a>
        </div>
      `;
      resultsEl.querySelectorAll(".u24-empty-trend").forEach((btn) => {
        btn.addEventListener("click", () => {
          const input = document.getElementById("u24OverlaySearchInput");
          if (!input) return;
          input.value = btn.getAttribute("data-u24-empty-trend") || "";
          searchState.activeIndex = -1;
          renderSearchResults(input.value);
          input.focus();
        });
      });
      return;
    }

    resultsEl.innerHTML = matches.slice(0, 8).map((p) => {
      const isUp = p.changePct >= 0;
      const sign = p.changePct > 0 ? "+" : "";
      const href = window.u24Url("/product?id=" + encodeURIComponent(p.id));
      return `
        <a href="${href}" role="option" aria-selected="false" class="u24-search-result px-4 py-3 flex items-center justify-between gap-3 hover:bg-light-surface-container-low transition-colors">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-9 h-9 rounded-md bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-title-md text-light-on-surface" aria-hidden="true">${p.icon}</span>
            </span>
            <div class="min-w-0">
              <p class="font-title text-body-md font-label text-light-on-surface truncate">${p.name}</p>
              <p class="text-body-sm text-light-on-surface-variant truncate">${p.grade} • ${p.city}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="px-1.5 py-0.5 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant">SAMPLE</span>
            <div class="text-right">
              <p class="font-title text-body-md font-label text-light-on-surface tabular-nums">${window.u24FormatINR(p.pricePerKg)}/kg</p>
              <p class="text-label-sm ${isUp ? "text-light-primary" : "text-light-error"} tabular-nums">${sign}${p.changePct.toFixed(2)}%</p>
            </div>
          </div>
        </a>
      `;
    }).join("");
  }

  window.u24OpenSearchOverlay = function (triggerEl, initialText) {
    const overlay = ensureSearchOverlay();
    if (searchState.closeTimer) {
      clearTimeout(searchState.closeTimer);
      searchState.closeTimer = null;
    }
    searchState.lastTrigger = triggerEl || document.activeElement;
    searchState.isOpen = true;
    searchState.activeIndex = -1;

    document.body.classList.add("u24-scroll-locked");
    overlay.classList.remove("is-closing");
    overlay.hidden = false;

    const input = document.getElementById("u24OverlaySearchInput");
    if (input) {
      if (typeof initialText === "string") {
        input.value = initialText;
      }
      renderSearchResults(input.value);
    }

    if (window.u24IsReducedMotion()) {
      overlay.classList.add("is-open");
      if (input) input.focus();
      return;
    }

    void overlay.offsetWidth;
    requestAnimationFrame(() => {
      overlay.classList.add("is-open");
      if (input) input.focus();
    });
  };

  window.u24CloseSearchOverlay = function () {
    const overlay = document.getElementById("u24-search-overlay");
    if (!overlay || overlay.hidden || !searchState.isOpen) return;

    searchState.isOpen = false;
    document.body.classList.remove("u24-scroll-locked");

    if (window.u24IsReducedMotion()) {
      overlay.classList.remove("is-open", "is-closing");
      overlay.hidden = true;
      if (searchState.lastTrigger && typeof searchState.lastTrigger.focus === "function") {
        searchState.lastTrigger.focus();
      }
      return;
    }

    overlay.classList.remove("is-open");
    overlay.classList.add("is-closing");
    searchState.closeTimer = setTimeout(() => {
      overlay.hidden = true;
      overlay.classList.remove("is-closing");
      searchState.closeTimer = null;
      if (searchState.lastTrigger && typeof searchState.lastTrigger.focus === "function") {
        searchState.lastTrigger.focus();
      }
    }, 180);
  };

  function ensureQuoteModal() {
    if (document.getElementById("u24-quote-modal")) return;
    const modal = document.createElement("div");
    modal.id = "u24-quote-modal";
    modal.hidden = true;
    modal.className = "fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4";
    modal.innerHTML = `
      <div class="bg-light-surface rounded-lg border border-light-outline-variant w-full max-w-md p-6 flex flex-col gap-4" role="dialog" aria-modal="true" aria-labelledby="quoteModalTitle">
        <div class="flex items-center justify-between gap-2">
          <div>
            <span class="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant text-label-sm">SAMPLE RATE • QUOTE</span>
            <h3 id="quoteModalTitle" class="font-headline text-title-lg text-light-on-surface mt-1">Get Verified Quote</h3>
          </div>
          <button type="button" id="u24QuoteClose" class="w-8 h-8 rounded-md bg-light-surface-container text-light-on-surface font-label">✕</button>
        </div>
        <form id="u24QuoteForm" class="flex flex-col gap-3">
          <div>
            <label for="qMaterial" class="block text-label-md text-light-on-surface mb-1">Material</label>
            <input id="qMaterial" type="text" readonly class="w-full rounded-md border-light-outline-variant bg-light-surface-container-low text-body-md font-label" />
          </div>
          <div>
            <label for="qSupplier" class="block text-label-md text-light-on-surface mb-1">Supplier</label>
            <input id="qSupplier" type="text" readonly class="w-full rounded-md border-light-outline-variant bg-light-surface-container-low text-body-md" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label for="qQty" class="block text-label-md text-light-on-surface mb-1">Quantity (kg)</label>
              <input id="qQty" type="number" min="100" step="50" value="1000" required class="w-full rounded-md border-light-outline-variant text-body-md" />
            </div>
            <div>
              <label for="qCity" class="block text-label-md text-light-on-surface mb-1">City / Pincode</label>
              <input id="qCity" type="text" placeholder="e.g. Delhi / 110059" required class="w-full rounded-md border-light-outline-variant text-body-md" />
            </div>
          </div>
          <div>
            <label for="qPhone" class="block text-label-md text-light-on-surface mb-1">Factory Mobile / WhatsApp</label>
            <input id="qPhone" type="tel" placeholder="+91 98XXXXXXXX" required class="w-full rounded-md border-light-outline-variant text-body-md" />
          </div>
          <div id="u24QuoteFeedback" hidden class="p-3 rounded-md bg-light-primary-container text-light-on-primary-container text-body-sm font-label"></div>
          <div class="flex gap-2 pt-1">
            <button type="submit" class="flex-1 px-4 py-2.5 rounded-md bg-light-primary text-light-on-primary text-label-lg hover:opacity-90">Submit Quote</button>
            <a id="u24QuoteWaLink" href="${window.u24WhatsappUrl()}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-md border border-light-outline-variant text-label-lg text-light-primary hover:bg-light-primary-container">WhatsApp</a>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    document.getElementById("u24QuoteClose").addEventListener("click", () => { modal.hidden = true; });
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.hidden = true; });
    document.getElementById("u24QuoteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fb = document.getElementById("u24QuoteFeedback");
      fb.hidden = false;
      fb.textContent = `Demo quote prepared for ${document.getElementById("qQty").value} kg of ${document.getElementById("qMaterial").value}.`;
    });
  }

  window.u24OpenQuoteModal = function (productId, supplierOverride, customSummary) {
    ensureQuoteModal();
    const product = productId ? window.u24GetProduct(productId) : null;
    const supplier = supplierOverride || (product ? window.u24GetSupplier(product.supplierId) : null);
    document.getElementById("qMaterial").value = customSummary || (product ? product.name : "Custom Raw Material");
    document.getElementById("qSupplier").value = supplier ? `${supplier.name} (${supplier.city})` : "Verified Useus24 Suppliers";
    document.getElementById("qQty").value = product ? product.moqKg : 1000;
    document.getElementById("u24QuoteFeedback").hidden = true;
    document.getElementById("u24QuoteWaLink").href = window.u24WhatsappUrl(
      customSummary
        ? `Hi Useus24, verified quote needed for: ${customSummary}`
        : (product ? `Hi Useus24, quote needed for ${product.name}.` : `Hi Useus24, I want a verified raw material quote.`)
    );
    document.getElementById("u24-quote-modal").hidden = false;
  };

  window.u24RenderProductCard = function (p) {
    const sup = window.u24GetSupplier(p.supplierId);
    const productHref = window.u24Url("/product?id=" + encodeURIComponent(p.id));
    const supplierHref = window.u24Url("/supplier?id=" + encodeURIComponent(sup.id));
    const isFav = window.u24Favs.has(p.id);
    return `
      <article class="u24-card-hover p-4 rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-3">
        <div class="relative rounded-md overflow-hidden bg-light-surface-container-low border border-light-outline-variant aspect-[16/10]">
          <a href="${productHref}" class="block w-full h-full">
            <img src="${window.u24Asset(p.image)}" alt="${p.name}" class="w-full h-full object-cover" />
          </a>
          <button type="button" data-fav-btn="${p.id}" onclick="window.u24Favs.toggle('${p.id}')" aria-pressed="${isFav}" aria-label="Toggle favourite" class="absolute top-2 right-2 w-8 h-8 rounded-full border flex items-center justify-center ${isFav ? "text-light-error bg-light-error-container border-brand-red" : "text-light-on-surface-variant bg-light-surface border-light-outline-variant"}">
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">favorite</span>
          </button>
        </div>
        <div>
          <span class="text-label-sm px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant">${p.category}</span>
          <h3 class="font-title text-title-md text-light-on-surface mt-1.5"><a href="${productHref}" class="hover:text-light-primary">${p.name}</a></h3>
        </div>
        <div class="flex items-center justify-between gap-2">
          <span class="font-headline text-title-lg text-light-on-surface tabular-nums">${window.u24FormatINR(p.pricePerKg)}<span class="text-body-sm text-light-on-surface-variant">/kg</span></span>
          <span class="px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface-variant text-label-sm">SAMPLE</span>
        </div>
        <div class="text-body-sm text-light-on-surface-variant flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
          <a href="${supplierHref}" class="font-label text-light-on-surface hover:text-light-primary truncate">${sup.name}</a>
          <span class="shrink-0">${p.city}</span>
        </div>
        <div class="flex items-center justify-between text-label-sm">
          <span class="text-light-on-surface-variant">MOQ ${p.moqKg.toLocaleString("en-IN")} kg</span>
          <span class="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container">Verified GST</span>
        </div>
        <div class="grid grid-cols-2 gap-2 pt-1 mt-auto">
          <button type="button" onclick="window.u24Basket.add('${p.id}')" class="px-3 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:opacity-90">+ Basket</button>
          <a href="${productHref}" class="px-3 py-2 rounded-md border border-light-outline-variant text-center text-label-md text-light-on-surface hover:bg-light-surface-container-low">Details</a>
        </div>
      </article>
    `;
  };

  window.u24RenderSuppliersGrid = function (containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = DATA.suppliers.map((sup) => `
      <article class="u24-card-hover p-5 rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-label-lg shrink-0">${sup.initials}</span>
            <div class="min-w-0">
              <h3 class="font-title text-title-md text-light-on-surface truncate"><a href="${window.u24Url("/supplier?id=" + encodeURIComponent(sup.id))}">${sup.name}</a></h3>
              <p class="text-body-sm text-light-on-surface-variant">${sup.city} • ${sup.tradesLabel}</p>
            </div>
          </div>
          <span class="px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container text-label-sm shrink-0">Verified GST</span>
        </div>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <a href="${window.u24Url("/supplier?id=" + encodeURIComponent(sup.id))}" class="px-3 py-2 rounded-md border border-light-outline-variant text-center text-label-md text-light-on-surface hover:bg-light-surface-container-low">Profile</a>
          <button type="button" onclick="window.u24OpenQuoteModal(null, window.u24GetSupplier('${sup.id}'))" class="px-3 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md hover:opacity-90">Get Quote</button>
        </div>
      </article>
    `).join("");
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderFullPageLoader();
    renderHeader();
    renderFooter();
    renderBottomNav();
    ensureSearchOverlay();
  });

  document.addEventListener("keydown", (e) => {
    const overlay = document.getElementById("u24-search-overlay");
    if (e.key === "Escape" && overlay && !overlay.hidden) {
      e.preventDefault();
      window.u24CloseSearchOverlay();
      return;
    }
    if ((e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) && (!overlay || overlay.hidden)) {
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      const desktopSearch = document.getElementById("u24HeaderSearchInput");
      const mobileSearch = document.getElementById("u24MobileSearchBtn");
      const trigger = desktopSearch && desktopSearch.offsetParent !== null ? desktopSearch : mobileSearch;
      window.u24OpenSearchOverlay(trigger);
    }
  });
})();
