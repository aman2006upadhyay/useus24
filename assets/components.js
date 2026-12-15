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

  function u24Esc(str) {
    return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  const LUCIDE_PATHS = {
    "search": '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    "bell": '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    "shopping-basket": '<path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/>',
    "shopping-bag": '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    "heart": '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    "truck": '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    "warehouse": '<path d="M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z"/><path d="M6 18h12"/><path d="M6 14h12"/><rect width="12" height="12" x="6" y="10"/>',
    "camera": '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    "scan-line": '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    "wallet": '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    "bar-chart-2": '<line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/>',
    "trending-up": '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    "calendar": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    "phone": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    "message-circle": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    "map-pin": '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    "settings": '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    "home": '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    "x": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "check-circle-2": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    "shield-check": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    "building-2": '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    "star": '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    "plus": '<path d="M5 12h14"/><path d="M12 5v14"/>',
    "plus-circle": '<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>',
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    "arrow-left-right": '<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
    "arrow-up-down": '<path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/>',
    "store": '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/>',
    "smartphone": '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
    "headphones": '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    "alert-triangle": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    "clock": '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    "wrench": '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    "flask-conical": '<path d="M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2"/><path d="M8.5 2h7"/><path d="M7 16h10"/>',
    "layers": '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    "recycle": '<path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"/><path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12"/><path d="m14 16-3 3 3 3"/><path d="M8.293 13.596 7.196 9.5 3.1 10.598"/><path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843"/><path d="m13.378 9.633 4.096 1.098 1.097-4.096"/>',
    "hexagon": '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',
    "circle-dot": '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="1"/>',
    "file-text": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    "receipt": '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
    "menu": '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    "columns-3": '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>',
    "layout-grid": '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    "user": '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    "box": '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    "package": '<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/>',
    "user-check": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
    "trash-2": '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    "refresh-cw": '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    "users": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
  };

  const ICON_ALIASES = {
    view_column: "columns-3",
    grain: "circle-dot",
    scatter_plot: "circle-dot",
    deployed_code: "box",
    science: "flask-conical",
    eco: "layers",
    recycling: "recycle",
    opacity: "circle-dot",
    monitoring: "bar-chart-2",
    qr_code_scanner: "scan-line",
    corporate_fare: "building-2",
    engineering: "wrench",
    apps: "layout-grid",
    post_add: "plus-circle",
    verified_user: "shield-check",
    storefront: "store",
    shield: "shield-check",
    receipt_long: "receipt",
    event_available: "calendar",
    shopping_basket: "shopping-basket",
    favorite: "heart",
    badge: "file-text",
    shopping_cart_checkout: "shopping-bag",
    local_shipping: "truck",
    directions_car: "truck",
    inventory_2: "box",
    support_agent: "headphones",
    close: "x",
    verified: "shield-check",
    notifications: "bell",
    schedule: "clock"
  };

  window.u24Icon = function (name, sizePx, extraCls) {
    const key = ICON_ALIASES[name] || name;
    const inner = LUCIDE_PATHS[key] || LUCIDE_PATHS["box"];
    const sz = Number(sizePx) || 18;
    const cls = extraCls ? " " + extraCls : "";
    return `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="inline-block shrink-0 align-middle${cls}" aria-hidden="true">${inner}</svg>`;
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
      if (!window.u24IsReducedMotion()) {
        document.querySelectorAll("#u24BasketBadge, [data-u24-basket-count], #u24SignInBtn").forEach((el) => {
          el.classList.remove("u24-badge-pop");
          void el.offsetWidth;
          el.classList.add("u24-badge-pop");
        });
      }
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
      if (!window.u24IsReducedMotion()) {
        document.querySelectorAll(`[data-fav-btn="${productId}"]`).forEach((btn) => {
          btn.classList.remove("u24-heart-pop");
          void btn.offsetWidth;
          btn.classList.add("u24-heart-pop");
        });
      }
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

  window.u24Companies = {
    KEY: "u24_companies_v1",
    _normName(s) {
      return String(s || "").replace(/\(demo\)/ig, "").replace(/\s+/g, " ").trim().toLowerCase();
    },
    _normPhone(s) {
      return String(s || "").replace(/\s+/g, "").toLowerCase();
    },
    getAll() {
      const saved = readStore(this.KEY, null);
      if (Array.isArray(saved) && saved.length) return saved;
      const seed = JSON.parse(JSON.stringify(DATA.savedCompaniesDemo || []));
      writeStore(this.KEY, seed);
      return seed;
    },
    saveAll(list) {
      writeStore(this.KEY, list);
      return list;
    },
    getById(id) {
      const list = this.getAll();
      return list.find((c) => c.id === id) || list[0] || null;
    },
    findDuplicate(mobile, companyName) {
      const nPhone = this._normPhone(mobile);
      const nName = this._normName(companyName);
      if (!nPhone && !nName) return null;
      return this.getAll().find((c) => {
        const samePhone = nPhone.length >= 6 && this._normPhone(c.mobile) === nPhone;
        const sameName = nName.length >= 3 && this._normName(c.companyName) === nName;
        return samePhone || sameName;
      }) || null;
    },
    add(entry) {
      const list = this.getAll();
      const created = {
        id: "cmp-" + Date.now(),
        personName: entry.personName || "Contact (DEMO)",
        companyName: entry.companyName || "New Company (DEMO)",
        designation: entry.designation || "Business Partner",
        mobile: entry.mobile || "+91 98XXX XX000",
        whatsapp: entry.whatsapp || entry.mobile || "+91 98XXX XX000",
        email: entry.email || "",
        address: entry.address || "",
        city: entry.city || "Delhi NCR",
        website: entry.website || "",
        gst: entry.gst || "",
        materials: Array.isArray(entry.materials) && entry.materials.length ? entry.materials : ["PVC Resin"],
        relations: Array.isArray(entry.relations) && entry.relations.length ? entry.relations : ["Supplier"],
        followUpDue: !!entry.followUpDue,
        followUpDate: entry.followUpDate || "Tomorrow • DEMO",
        followUpNote: entry.followUpNote || (entry.notes || "Follow up after visiting card scan (DEMO)"),
        lastDealDate: entry.lastDealDate || "15 Dec 2026",
        totalAmountSample: Number(entry.totalAmountSample) || 0,
        cardPhotoDataUrl: entry.cardPhotoDataUrl || "",
        notesTimeline: [
          {
            date: "15 Dec 2026",
            text: entry.notes || "Saved via Visiting Card Scanner (DEMO)."
          }
        ]
      };
      list.unshift(created);
      this.saveAll(list);
      return created;
    },
    update(id, patch) {
      const list = this.getAll();
      const idx = list.findIndex((c) => c.id === id);
      if (idx < 0) return null;
      list[idx] = { ...list[idx], ...patch };
      this.saveAll(list);
      return list[idx];
    },
    addNote(id, text) {
      const c = this.getById(id);
      if (!c || !text) return null;
      const nextNotes = Array.isArray(c.notesTimeline) ? c.notesTimeline.slice() : [];
      nextNotes.unshift({ date: "15 Dec 2026", text: text });
      return this.update(id, { notesTimeline: nextNotes });
    },
    remove(id) {
      const next = this.getAll().filter((c) => c.id !== id);
      this.saveAll(next);
      return next;
    }
  };

  window.u24SyncBadges = function () {
    const bCount = window.u24Basket.count();
    const badge = document.getElementById("u24BasketBadge");
    if (badge) {
      badge.textContent = String(bCount);
      badge.hidden = bCount === 0;
    }
    document.querySelectorAll("[data-u24-basket-count]").forEach((el) => {
      el.textContent = String(bCount);
      el.classList.toggle("hidden", bCount === 0);
    });
    const fCount = window.u24Favs.getIds().length;
    const fBadge = document.getElementById("u24FavBadge");
    if (fBadge) {
      fBadge.textContent = String(fCount);
      fBadge.hidden = fCount === 0;
    }
    document.querySelectorAll("[data-u24-fav-count]").forEach((el) => {
      el.textContent = String(fCount);
      el.classList.toggle("hidden", fCount === 0);
    });
    document.querySelectorAll("[data-fav-btn]").forEach((btn) => {
      const pid = btn.getAttribute("data-fav-btn");
      const active = window.u24Favs.has(pid);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
      const svgEl = btn.querySelector("svg");
      if (svgEl) svgEl.setAttribute("fill", active ? "currentColor" : "none");
      if (active) {
        btn.classList.add("text-light-error", "bg-light-error-container", "border-brand-red");
        btn.classList.remove("text-light-on-surface-variant", "bg-light-surface", "border-light-outline-variant");
      } else {
        btn.classList.remove("text-light-error", "bg-light-error-container", "border-brand-red");
        btn.classList.add("text-light-on-surface-variant", "bg-light-surface", "border-light-outline-variant");
      }
    });
  };

  window.u24DemoAuth = {
    key: "useus24_demo_auth_v1",
    get() {
      const saved = readStore(this.key, null);
      if (saved && typeof saved === "object") {
        return {
          signedIn: Boolean(saved.signedIn),
          plan: saved.plan || "Free Plan (DEMO)"
        };
      }
      return { signedIn: false, plan: "Free Plan (DEMO)" };
    },
    setSignedIn(signedIn) {
      const cur = this.get();
      cur.signedIn = Boolean(signedIn);
      writeStore(this.key, cur);
      return cur;
    },
    setPlan(plan) {
      const cur = this.get();
      cur.plan = String(plan || "Free Plan (DEMO)");
      writeStore(this.key, cur);
      return cur;
    }
  };

  /* Global pointer origin tracker for button/card -> modal/panel expansion */
  let u24LastOrigin = { x: null, y: null, ts: 0 };
  document.addEventListener("pointerdown", (e) => {
    const t = e.target && e.target.closest ? e.target.closest("button, a, [role='button'], article, tr, .u24-card-hover") : e.target;
    if (t && typeof t.getBoundingClientRect === "function") {
      const r = t.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        u24LastOrigin = { x: r.left + r.width / 2, y: r.top + r.height / 2, ts: Date.now() };
        return;
      }
    }
    if (typeof e.clientX === "number" && e.clientX > 0) {
      u24LastOrigin = { x: e.clientX, y: e.clientY, ts: Date.now() };
    }
  }, true);

  function bindSwipeDownToClose(backdrop, panel, onClose) {
    if (!panel || panel.__u24SwipeBound) return;
    panel.__u24SwipeBound = true;
    let startY = 0;
    let curDy = 0;
    let dragging = false;

    panel.addEventListener("touchstart", (e) => {
      if (window.innerWidth >= 640 || !e.touches || !e.touches.length) return;
      if (panel.scrollTop > 4) return;
      startY = e.touches[0].clientY;
      curDy = 0;
      dragging = true;
      panel.style.transition = "none";
    }, { passive: true });

    panel.addEventListener("touchmove", (e) => {
      if (!dragging || !e.touches || !e.touches.length) return;
      const dy = e.touches[0].clientY - startY;
      if (dy > 0) {
        curDy = dy;
        panel.style.transform = `translate3d(0, ${Math.min(dy, 260)}px, 0)`;
        backdrop.style.opacity = String(Math.max(0.35, 1 - dy / 340));
      } else {
        curDy = 0;
        panel.style.transform = "";
      }
    }, { passive: true });

    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      panel.style.transition = "transform 180ms ease-out";
      backdrop.style.transition = "opacity 180ms ease-out";
      if (curDy > 68) {
        panel.style.transform = "translate3d(0, 100%, 0)";
        backdrop.style.opacity = "0";
        setTimeout(() => {
          panel.style.transform = "";
          panel.style.transition = "";
          backdrop.style.opacity = "";
          backdrop.style.transition = "";
          onClose();
        }, 170);
      } else {
        panel.style.transform = "";
        backdrop.style.opacity = "";
        setTimeout(() => {
          panel.style.transition = "";
          backdrop.style.transition = "";
        }, 190);
      }
    };
    panel.addEventListener("touchend", endDrag, { passive: true });
    panel.addEventListener("touchcancel", endDrag, { passive: true });
  }

  window.u24PrepareModalOpen = function (backdrop) {
    if (!backdrop) return;
    if (backdrop.__u24CloseTimer) {
      clearTimeout(backdrop.__u24CloseTimer);
      backdrop.__u24CloseTimer = null;
    }
    if (backdrop.dataset) delete backdrop.dataset.u24Closing;
    backdrop.classList.remove("is-closing");
    backdrop.classList.add("u24-modal-backdrop", "u24-mob-sheet");
    const panel = backdrop.querySelector(':scope > .u24-overlay-card, :scope > [role="dialog"], :scope > div');
    if (panel) {
      panel.classList.add("u24-modal-panel");
      if (!panel.querySelector(".u24-sheet-grip")) {
        const grip = document.createElement("div");
        grip.className = "u24-sheet-grip";
        grip.setAttribute("aria-hidden", "true");
        panel.prepend(grip);
      }
      const panelRect = panel.getBoundingClientRect();
      if (u24LastOrigin.x !== null && (Date.now() - u24LastOrigin.ts) < 1500 && panelRect.width > 0) {
        const ox = Math.max(8, Math.min(panelRect.width - 8, u24LastOrigin.x - panelRect.left));
        const oy = Math.max(8, Math.min(panelRect.height - 8, u24LastOrigin.y - panelRect.top));
        panel.style.setProperty("--u24-modal-ox", Math.round(ox) + "px");
        panel.style.setProperty("--u24-modal-oy", Math.round(oy) + "px");
      } else {
        panel.style.setProperty("--u24-modal-ox", "50%");
        panel.style.setProperty("--u24-modal-oy", "45%");
      }
      bindSwipeDownToClose(backdrop, panel, () => window.u24CloseModal(backdrop));
    }
  };

  window.u24CloseModal = function (backdrop, afterCb) {
    if (!backdrop || backdrop.hidden) {
      if (typeof afterCb === "function") afterCb();
      return;
    }
    if (backdrop.__u24CloseTimer) clearTimeout(backdrop.__u24CloseTimer);
    document.body.classList.remove("u24-scroll-locked");
    if (window.u24IsReducedMotion()) {
      backdrop.classList.remove("is-closing");
      if (backdrop.dataset) delete backdrop.dataset.u24Closing;
      backdrop.hidden = true;
      if (typeof afterCb === "function") afterCb();
      return;
    }
    if (backdrop.dataset) backdrop.dataset.u24Closing = "1";
    backdrop.classList.add("is-closing");
    backdrop.__u24CloseTimer = setTimeout(() => {
      backdrop.hidden = true;
      backdrop.classList.remove("is-closing");
      if (backdrop.dataset) delete backdrop.dataset.u24Closing;
      backdrop.__u24CloseTimer = null;
      if (typeof afterCb === "function") afterCb();
    }, 165);
  };

  window.u24OpenUpgradePlanModal = function () {
    let modal = document.getElementById("u24UpgradePlanModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "u24UpgradePlanModal";
      modal.className = "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-labelledby", "u24UpgradePlanTitle");
      modal.innerHTML = `
        <div class="u24-overlay-card w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
          <div class="px-5 py-4 border-b border-light-outline-variant flex items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <h2 id="u24UpgradePlanTitle" class="font-headline text-title-lg text-light-on-surface">Upgrade My Plan</h2>
                <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm">DEMO PRICES</span>
              </div>
              <p class="text-body-sm text-light-on-surface-variant mt-0.5">Select a sample membership plan — final pricing is confirmed on company onboarding.</p>
            </div>
            <button type="button" id="u24UpgradeCloseBtn" aria-label="Close plan modal" class="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high">
              ${window.u24Icon("x", 18)}
            </button>
          </div>
          <div class="overflow-y-auto grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant">
            <div class="p-4 flex flex-col justify-between gap-3">
              <div>
                <span class="text-label-sm text-light-on-surface-variant">BASIC • DEMO</span>
                <h3 class="font-headline text-title-md text-light-on-surface mt-1">Free Plan</h3>
                <p class="font-headline text-headline-md text-light-on-surface mt-2">₹0<span class="text-body-sm font-body text-light-on-surface-variant">/mo</span></p>
                <ul class="mt-3 space-y-1.5 text-body-sm text-light-on-surface-variant">
                  <li>10 Free Credits (30d DEMO)</li>
                  <li>Market Watch &amp; Basket</li>
                  <li>Visiting Card Scanner</li>
                </ul>
              </div>
              <button type="button" data-select-plan="Free Plan (DEMO)" class="u24-plan-choose-btn w-full min-h-[40px] px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-label-md text-light-on-surface hover:border-brand-green">Select Free</button>
            </div>
            <div class="p-4 bg-brand-mint flex flex-col justify-between gap-3">
              <div>
                <span class="text-label-sm text-light-primary font-label">TRADER PLAN • DEMO</span>
                <h3 class="font-headline text-title-md text-light-on-surface mt-1">Premium Trader</h3>
                <p class="font-headline text-headline-md text-light-on-surface mt-2">₹1,000<span class="text-body-sm font-body text-light-on-surface-variant">/mo (SAMPLE)</span></p>
                <ul class="mt-3 space-y-1.5 text-body-sm text-light-on-surface-variant">
                  <li>50 Credits/month + rollover</li>
                  <li>Direct Factory Leads</li>
                  <li>Priority Quote Alerts</li>
                </ul>
              </div>
              <button type="button" data-select-plan="Premium Trader (DEMO)" class="u24-plan-choose-btn w-full min-h-[40px] px-3 py-2 rounded-sm bg-brand-green text-white font-label text-label-md hover:opacity-90">Choose Premium</button>
            </div>
            <div class="p-4 flex flex-col justify-between gap-3">
              <div>
                <span class="text-label-sm text-light-on-surface-variant">MILL / BULK • DEMO</span>
                <h3 class="font-headline text-title-md text-light-on-surface mt-1">Enterprise Verified</h3>
                <p class="font-headline text-headline-md text-light-on-surface mt-2">Custom<span class="text-body-sm font-body text-light-on-surface-variant"> (DEMO)</span></p>
                <ul class="mt-3 space-y-1.5 text-body-sm text-light-on-surface-variant">
                  <li>Dedicated Trade Desk</li>
                  <li>Multi-city Godown Access</li>
                  <li>Shared Truck Priority</li>
                </ul>
              </div>
              <button type="button" data-select-plan="Enterprise Verified (DEMO)" class="u24-plan-choose-btn w-full min-h-[40px] px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-label-md text-light-on-surface hover:border-brand-green">Request Enterprise</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      const closeModal = () => window.u24CloseModal(modal);
      modal.querySelector("#u24UpgradeCloseBtn").addEventListener("click", closeModal);
      modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
      modal.querySelectorAll(".u24-plan-choose-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          window.u24DemoAuth.setPlan(btn.getAttribute("data-select-plan"));
          if (typeof window.u24RefreshAccountUI === "function") window.u24RefreshAccountUI();
          closeModal();
        });
      });
    }
    modal.hidden = false;
    window.u24PrepareModalOpen(modal);
  };

  window.u24OpenDownloadAppModal = function () {
    let modal = document.getElementById("u24DownloadAppModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "u24DownloadAppModal";
      modal.className = "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.innerHTML = `
        <div class="u24-overlay-card w-full max-w-md p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <span class="w-9 h-9 rounded-sm bg-brand-mint text-brand-green flex items-center justify-center">
                ${window.u24Icon("smartphone", 18)}
              </span>
              <div>
                <h2 class="font-headline text-title-md text-light-on-surface">Useus24 Android &amp; iOS App</h2>
                <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm">DEMO PREVIEW</span>
              </div>
            </div>
            <button type="button" id="u24DownloadCloseBtn" aria-label="Close app dialog" class="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-light-surface-container text-light-on-surface">
              ${window.u24Icon("x", 18)}
            </button>
          </div>
          <p class="text-body-sm text-light-on-surface-variant">Track live dispatch, get SAMPLE rate drop alerts, and scan visiting cards faster from your factory floor. Mobile app links will connect on launch (DEMO preview).</p>
          <div class="flex justify-end gap-2 pt-1">
            <button type="button" id="u24DownloadOkBtn" class="min-h-[40px] px-4 py-2 rounded-sm bg-brand-green text-white font-label text-label-md">Got it</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      const closeModal = () => window.u24CloseModal(modal);
      modal.querySelector("#u24DownloadCloseBtn").addEventListener("click", closeModal);
      modal.querySelector("#u24DownloadOkBtn").addEventListener("click", closeModal);
      modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
    }
    modal.hidden = false;
    window.u24PrepareModalOpen(modal);
  };

  window.u24RenderSponsoredBanner = function (containerId, variantKey) {
    const el = document.getElementById(containerId);
    if (!el || !DATA.sponsoredAds) return;
    const ad = DATA.sponsoredAds[variantKey] || DATA.sponsoredAds.homepage;
    const waHref = window.u24WhatsappUrl(`Hi Useus24, inquiry for sponsored DEMO listing: ${ad.headline} (${ad.company}).`);
    const prodHref = window.u24Url("/product?id=" + encodeURIComponent(ad.productId));
    el.innerHTML = `
      <aside aria-label="Sponsored advertisement" class="u24-ad-shell">
        <div class="u24-ad-card p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div class="u24-ad-shine" aria-hidden="true"></div>
          <div class="u24-ad-shine-hover" aria-hidden="true"></div>
          <div class="relative z-10 flex items-start sm:items-center gap-3 w-full sm:w-auto sm:flex-1 min-w-0">
            <img src="${window.u24Asset(ad.image)}" alt="${ad.headline}" class="w-16 h-16 sm:w-20 sm:h-16 rounded-sm object-cover shrink-0" />
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-1.5 mb-1">
                <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-[#FEF3C7] text-[#92400E] text-label-sm font-label">
                  <span class="u24-ad-dot" aria-hidden="true"></span>
                  <span>${ad.badge}</span>
                </span>
                <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm text-light-on-surface-variant font-label">DEMO</span>
              </div>
              <p class="font-headline text-title-md text-light-on-surface leading-snug">${ad.headline}</p>
              <p class="text-body-sm text-light-on-surface-variant truncate">${ad.company} • ${ad.city}</p>
            </div>
          </div>
          <div class="relative z-10 flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
            <a href="${prodHref}" class="u24-pressable flex-1 sm:flex-none text-center px-3.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-label-md text-light-on-surface hover:border-brand-green">View Lot</a>
            <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="u24-ad-wa-btn u24-pressable flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-sm bg-brand-green text-white text-label-md font-label">
              <span class="u24-ad-wa-shine" aria-hidden="true"></span>
              <span class="relative z-10 inline-flex items-center gap-1.5">
                ${window.u24Icon("message-circle", 16)}
                <span>${ad.ctaLabel}</span>
              </span>
            </a>
          </div>
        </div>
      </aside>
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
    const map = { home: 0, market: 1, bookings: 2, profile: 3, buy: 4, services: 5, "shared-truck": 5, about: 6, sell: 7, support: 8, basket: -1, favourites: -1, scanner: -1, companies: -1 };
    return map[nav] !== undefined ? map[nav] : 0;
  }

  function renderFullPageLoader() {
    if (document.getElementById("fullpage-loader")) return;
    const loader = document.createElement("div");
    loader.id = "fullpage-loader";
    loader.hidden = true;
    loader.className = "fixed inset-0 z-50 bg-light-surface flex flex-col items-center justify-center gap-4";
    loader.innerHTML = `
      <div class="flex flex-col items-center gap-2">
        <svg class="w-10 h-10" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <rect x="4" y="15" width="5" height="15" rx="1.5" fill="#16A34A"></rect>
          <rect x="12" y="10" width="5" height="20" rx="1.5" fill="#16A34A" opacity="0.7"></rect>
          <rect x="20" y="6" width="5" height="24" rx="1.5" fill="#16A34A" opacity="0.4"></rect>
        </svg>
        <p class="text-body-sm text-light-on-surface-variant">Loading rates...</p>
      </div>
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
      { idx: 5, label: "Services", href: "/services", isServices: true },
      { idx: 6, label: "About", href: "/#details" },
      { idx: 7, label: "Seller", href: "/seller-dashboard" },
      { idx: 8, label: "Support", href: "#u24-footer" }
    ];

    const serviceItems = [
      { name: "Logistics — Shared Truck", desc: "Book empty truck space, per-kg freight", href: "/shared-truck", icon: "truck", badge: "DEMO" },
      { name: "Shared Space Hub", desc: "25 ton material storage, Rs 10,000/month plan price", href: "/services#hub", icon: "warehouse" },
      { name: "Product Testing", desc: "Book lab testing for product diagnosis", href: "/services#testing", icon: "flask-conical" },
      { name: "Consultant Support", desc: "Consultants for product development", href: "/services#consultants", icon: "wrench" },
      { name: "Visiting Card Scanner", desc: "Scan cards and save company details", href: "/card-scanner", icon: "scan-line" },
      { name: "Customer Dashboard", desc: "Book raw material", href: "/customer-dashboard", icon: "box" },
      { name: "Driver Dashboard", desc: "Accept freight rides", href: "/driver-dashboard", icon: "truck" },
      { name: "Seller Dashboard & CRM", desc: "Profit, Kanban pipeline & credit wallet", href: "/seller-dashboard", icon: "bar-chart-2" }
    ];

    el.innerHTML = `
      <header class="sticky top-0 z-40 bg-light-surface border-b border-light-outline-variant">
        <div class="max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-1.5 sm:gap-2 lg:gap-2.5">
          <a href="${window.u24Url("/")}" class="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink lg:shrink-0 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green">
            <svg class="w-7 h-7 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 36 36" fill="none" aria-hidden="true">
              <rect x="4" y="15" width="5" height="15" rx="1.5" fill="#16A34A" opacity="0.5"></rect>
              <rect x="12" y="10" width="5" height="20" rx="1.5" fill="#16A34A" opacity="0.75"></rect>
              <rect x="20" y="6" width="5" height="24" rx="1.5" fill="#16A34A"></rect>
              <path d="M26 11L31 5M31 5H26.5M31 5V9.5" stroke="#16A34A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path>
            </svg>
            <div class="flex flex-col min-w-0">
              <span class="font-headline text-[13px] sm:text-title-md text-light-on-surface leading-tight truncate">Raw Material Exchange</span>
              <span class="text-label-sm text-light-on-surface-variant leading-tight hidden sm:block">Buy • Book • Sell • Trade • Earn</span>
              <span class="text-label-sm text-brand-green font-label leading-tight hidden xl:block">BY USEUS24 SERVICE PVT LTD</span>
            </div>
          </a>

          <nav id="desktop-nav" aria-label="Primary navigation" class="hidden lg:flex relative items-center p-1 rounded-full bg-light-surface-container border border-light-outline-variant">
            <div id="desktop-nav-pill" class="absolute top-1 bottom-1 left-1 rounded-full bg-light-primary-container transition-[transform,width] duration-pill-slide ease-pill-slide pointer-events-none" style="width: 52px; transform: translateX(0px);"></div>
            ${navLinks.map((n) => n.isServices ? `
              <div id="u24ServicesNavWrap" class="relative z-10 flex items-center">
                <button type="button" id="u24ServicesTriggerBtn" data-nav-idx="${n.idx}" aria-expanded="false" aria-controls="u24ServicesMegaMenu" class="desktop-nav-item relative z-10 px-2.5 xl:px-3 py-1.5 rounded-full text-label-md text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change whitespace-nowrap inline-flex items-center gap-1">
                  <span>${n.label}</span>
                  <span id="u24ServicesChevron" class="inline-flex transition-transform duration-150">${window.u24Icon("chevron-down", 14)}</span>
                </button>
              </div>
            ` : `
              <a href="${window.u24Url(n.href)}" data-nav-idx="${n.idx}" class="desktop-nav-item relative z-10 px-2.5 xl:px-3 py-1.5 rounded-full text-label-md text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change whitespace-nowrap">${n.label}</a>
            `).join("")}
          </nav>

          <div class="flex items-center gap-1 sm:gap-1.5 shrink-0 relative">
            <form id="u24HeaderSearchForm" class="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-surface-container border border-light-outline-variant focus-within:border-brand-green transition-colors cursor-text">
              <span class="text-light-on-surface-variant inline-flex">${window.u24Icon("search", 16)}</span>
              <input id="u24HeaderSearchInput" type="search" readonly placeholder="Search material..." aria-label="Search material, grade or city" class="w-32 bg-transparent border-0 p-0 text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 cursor-pointer" />
            </form>
            <button type="button" id="u24MobileSearchBtn" aria-label="Search Market" class="xl:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-light-surface-container border border-light-outline-variant text-light-on-surface hover:border-brand-green">
              ${window.u24Icon("search", 17)}
            </button>
            <button type="button" id="u24HeaderBellBtn" aria-label="Sample Notifications" class="relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-light-surface border border-light-outline-variant text-light-on-surface hover:border-brand-green">
              ${window.u24Icon("bell", 17)}
              <span class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-green"></span>
            </button>
            <button type="button" id="u24SignInBtn" aria-expanded="false" aria-haspopup="true" aria-controls="u24AccountDropdown" class="inline-flex items-center gap-1 px-2 sm:px-3 min-h-[34px] sm:min-h-[38px] rounded-sm bg-light-surface border border-light-outline-variant text-label-md sm:text-label-lg text-light-on-surface hover:border-brand-green hover:text-brand-green transition-colors whitespace-nowrap">
              <span id="u24SignInLabel">Sign In</span>
              <span id="u24SignInChevron" class="inline-flex transition-transform duration-150">${window.u24Icon("chevron-down", 15)}</span>
            </button>
            <button type="button" id="u24MobileMenuBtn" aria-label="Open menu" class="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-sm bg-light-surface-container border border-light-outline-variant text-light-on-surface">
              ${window.u24Icon("menu", 18)}
            </button>

            <div id="u24NotifDrawer" hidden class="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[68px] sm:top-12 w-auto sm:w-80 u24-overlay-card p-3 z-50 flex flex-col gap-2.5">
              <div class="flex items-center justify-between gap-2 pb-2 border-b border-light-outline-variant">
                <div class="flex items-center gap-2">
                  <span class="font-headline text-title-md text-light-on-surface">Alerts Preview</span>
                  <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm text-light-on-surface-variant">DEMO</span>
                </div>
                <button type="button" id="u24NotifClose" aria-label="Close notifications" class="w-8 h-8 rounded-sm hover:bg-light-surface-container flex items-center justify-center text-light-on-surface-variant">${window.u24Icon("x", 16)}</button>
              </div>
              <div class="divide-y divide-light-outline-variant max-h-60 overflow-y-auto">
                ${(DATA.sampleNotifications || []).map((n) => `
                  <a href="${window.u24Url("/product?id=" + encodeURIComponent(n.productId))}" class="py-2.5 px-2 rounded-sm hover:bg-light-surface-container block">
                    <p class="font-label text-label-md text-light-on-surface">${n.title}</p>
                    <p class="text-body-sm text-light-on-surface-variant mt-0.5">${n.body}</p>
                    <p class="text-label-sm text-light-on-surface-variant mt-1">${n.time}</p>
                  </a>
                `).join("")}
              </div>
              <p class="text-label-sm text-light-on-surface-variant pt-1 border-t border-light-outline-variant">Demo alerts only — App, WhatsApp &amp; Email toggles do not send real messages.</p>
              <a href="${window.u24Url("/favourites")}" class="u24-pressable w-full py-2 rounded-sm bg-brand-green text-white text-center text-label-md font-label hover:opacity-90">Favourites &amp; Alert Settings</a>
            </div>
          </div>
        </div>

        <!-- Desktop Services Dropdown Mega-Menu (One Flat Card, Nested Corners, Zero Decorative Badges) -->
        <div id="u24ServicesMegaMenu" hidden class="u24-services-mega-wrap hidden lg:block absolute left-0 right-0 top-16 z-50 px-6 pt-1 pointer-events-none">
          <div class="max-w-5xl mx-auto u24-overlay-card p-3 u24-services-dropdown pointer-events-auto">
            <div class="flex items-center justify-between gap-2 px-2 pb-2.5 mb-2 border-b border-light-outline-variant">
              <div class="flex items-center gap-2">
                <span class="font-headline text-title-md text-light-on-surface">Useus24 B2B Services</span>
                <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm text-light-on-surface-variant">DEMO</span>
              </div>
              <a href="${window.u24Url("/services")}" class="text-label-md font-label text-brand-green hover:underline inline-flex items-center gap-1">
                <span>All Services Hub</span>
                ${window.u24Icon("arrow-right", 16)}
              </a>
            </div>

            <div class="grid grid-cols-2 xl:grid-cols-4 gap-1">
              ${serviceItems.map((s) => `
                <a href="${window.u24Url(s.href)}" class="u24-svc-item p-2.5 rounded-sm hover:bg-light-surface-container transition-colors flex items-start gap-2.5 min-w-0">
                  <span class="w-8 h-8 rounded-sm bg-light-primary-container text-brand-green flex items-center justify-center shrink-0">
                    ${window.u24Icon(s.icon, 17)}
                  </span>
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="font-title text-label-md font-label text-light-on-surface leading-tight">${s.name}</span>
                      ${s.badge ? `<span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-[10px] font-label text-light-on-surface-variant leading-none shrink-0">${s.badge}</span>` : ""}
                    </div>
                    <p class="text-label-sm text-light-on-surface-variant leading-snug mt-0.5">${s.desc}</p>
                  </div>
                </a>
              `).join("")}
            </div>

            <div class="mt-2 pt-2.5 px-2 border-t border-light-outline-variant flex items-center justify-between gap-2 text-label-sm text-light-on-surface-variant">
              <span class="inline-flex items-center gap-1.5 text-brand-green">${window.u24Icon("plus-circle", 15)}<span class="text-light-on-surface-variant">More factory &amp; trade services coming soon</span></span>
              <a href="${window.u24Url("/services")}" class="text-brand-green font-label hover:underline inline-flex items-center gap-1">Open Services Page ${window.u24Icon("arrow-right", 14)}</a>
            </div>
          </div>
        </div>

        <div id="u24MobileDrawer" hidden class="lg:hidden bg-light-surface border-t border-light-outline-variant px-3 py-3">
          <div class="grid grid-cols-2 gap-1.5">
            <a href="${window.u24Url("/")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface">Home</a>
            <a href="${window.u24Url("/market")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface">Market</a>
            <button type="button" id="u24MobileServicesOpenBtn" class="col-span-2 min-h-[48px] px-3.5 py-2.5 rounded-sm bg-brand-green text-white text-label-md font-label flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-2">${window.u24Icon("layout-grid", 18)}<span>Services (Truck, Hub, Scanner, CRM)</span></span>
              ${window.u24Icon("chevron-right", 18)}
            </button>
            <a href="${window.u24Url("/basket")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface">Material Basket</a>
            <a href="${window.u24Url("/favourites")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface">Favourites &amp; Alerts</a>
            <a href="${window.u24Url("/buy")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface">Buy &amp; Trade</a>
            <a href="${window.u24Url("/book")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface">Book (10% Adv)</a>
            <a href="${window.u24Url("/bookings")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface">Orders</a>
            <a href="${window.u24Url("/seller-dashboard")}" class="px-3 py-2.5 rounded-sm bg-light-primary-container text-label-md text-light-on-primary-container font-label">Seller Dashboard</a>
            <a href="${window.u24Url("/profile")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface">Portfolio</a>
            <a href="${window.u24Url("/card-scanner")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface font-label">Scan Visiting Card</a>
            <a href="${window.u24Url("/meri-companies")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface font-label">My Companies</a>
            <a href="${window.u24Url("/customer-dashboard")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface font-label">Customer Dashboard</a>
            <a href="${window.u24Url("/driver-dashboard")}" class="px-3 py-2.5 rounded-sm bg-light-surface-container text-label-md text-light-on-surface font-label">Driver Dashboard</a>
            <a href="${window.u24WhatsappUrl()}" target="_blank" rel="noopener noreferrer" class="px-3 py-2.5 rounded-sm bg-brand-green text-white text-label-md font-label">WhatsApp Chat</a>
          </div>
        </div>
      </header>

      <!-- Full-Screen Mobile Services Menu Overlay -->
      <div id="u24MobileServicesOverlay" hidden role="dialog" aria-modal="true" aria-label="Services menu" class="u24-mob-services-sheet lg:hidden fixed inset-0 z-50 bg-light-surface flex flex-col">
        <div class="px-4 h-16 border-b border-light-outline-variant flex items-center justify-between gap-3 shrink-0">
          <div class="flex items-center gap-2">
            <span class="font-headline text-title-lg text-light-on-surface">All Services</span>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm text-light-on-surface-variant">DEMO</span>
          </div>
          <button type="button" id="u24MobileServicesCloseBtn" aria-label="Close services menu" class="w-12 h-12 rounded-sm bg-light-surface-container flex items-center justify-center text-light-on-surface">
            ${window.u24Icon("x", 20)}
          </button>
        </div>
        <div class="flex-1 overflow-y-auto divide-y divide-light-outline-variant px-4 py-2 flex flex-col">
          ${serviceItems.map((s) => `
            <a href="${window.u24Url(s.href)}" class="min-h-[60px] py-3 flex items-center justify-between gap-3 hover:bg-light-surface-container px-2 rounded-sm">
              <div class="flex items-center gap-3 min-w-0">
                <span class="w-10 h-10 rounded-sm bg-light-primary-container text-brand-green flex items-center justify-center shrink-0">
                  ${window.u24Icon(s.icon, 19)}
                </span>
                <div class="min-w-0">
                  <div class="font-title text-title-md text-light-on-surface truncate">${s.name}</div>
                  <p class="text-body-sm text-light-on-surface-variant truncate">${s.desc}</p>
                </div>
              </div>
              <span class="text-light-on-surface-variant shrink-0">${window.u24Icon("chevron-right", 18)}</span>
            </a>
          `).join("")}
          <div class="pt-4 pb-6">
            <a href="${window.u24Url("/services")}" class="min-h-[48px] px-4 rounded-sm bg-brand-green text-white font-label text-label-lg flex items-center justify-center gap-2">
              <span>Open Full Services Hub</span>
              ${window.u24Icon("arrow-right", 18)}
            </a>
          </div>
        </div>
      </div>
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
        if (activeIdx >= 0) {
          sessionStorage.setItem("u24_prev_nav_idx", String(activeIdx));
        }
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
      notifDrawer.classList.add("u24-account-panel");
      let notifTimer = null;
      const closeNotifDrawer = () => {
        if (notifDrawer.hidden) return;
        if (window.u24IsReducedMotion()) { notifDrawer.hidden = true; return; }
        notifDrawer.classList.add("is-closing");
        clearTimeout(notifTimer);
        notifTimer = setTimeout(() => {
          notifDrawer.hidden = true;
          notifDrawer.classList.remove("is-closing");
        }, 150);
      };
      bellBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (notifDrawer.hidden) {
          clearTimeout(notifTimer);
          notifDrawer.classList.remove("is-closing");
          notifDrawer.hidden = false;
        } else {
          closeNotifDrawer();
        }
      });
      if (notifClose) notifClose.addEventListener("click", closeNotifDrawer);
      document.addEventListener("click", (e) => {
        if (!notifDrawer.hidden && !notifDrawer.contains(e.target) && e.target !== bellBtn && !bellBtn.contains(e.target)) {
          closeNotifDrawer();
        }
      });
    }

    window.u24SyncBadges();

    const menuBtn = document.getElementById("u24MobileMenuBtn");
    const drawer = document.getElementById("u24MobileDrawer");
    if (menuBtn && drawer) {
      drawer.classList.add("u24-account-panel");
      let mobDrwTimer = null;
      menuBtn.addEventListener("click", () => {
        if (drawer.hidden) {
          clearTimeout(mobDrwTimer);
          drawer.classList.remove("is-closing");
          drawer.hidden = false;
        } else if (window.u24IsReducedMotion()) {
          drawer.hidden = true;
        } else {
          drawer.classList.add("is-closing");
          clearTimeout(mobDrwTimer);
          mobDrwTimer = setTimeout(() => {
            drawer.hidden = true;
            drawer.classList.remove("is-closing");
          }, 150);
        }
      });
    }

    // Desktop Services Mega-Menu hover/click + Mobile full-screen Services sheet (open & reverse close)
    const svcWrap = document.getElementById("u24ServicesNavWrap");
    const svcTrigger = document.getElementById("u24ServicesTriggerBtn");
    const svcMenu = document.getElementById("u24ServicesMegaMenu");
    const svcChevron = document.getElementById("u24ServicesChevron");
    let svcCloseTimer = null;
    let svcHideAnimTimer = null;

    function openServicesMenu() {
      if (!svcMenu) return;
      clearTimeout(svcCloseTimer);
      clearTimeout(svcHideAnimTimer);
      svcMenu.classList.remove("is-closing");
      if (svcTrigger) {
        const trigR = svcTrigger.getBoundingClientRect();
        const dropEl = svcMenu.querySelector(".u24-services-dropdown");
        if (dropEl) {
          const dropR = dropEl.getBoundingClientRect();
          const baseLeft = dropR.width ? dropR.left : Math.max(0, (window.innerWidth - 1024) / 2);
          const ox = Math.max(40, Math.round(trigR.left + trigR.width / 2 - baseLeft));
          svcMenu.style.setProperty("--u24-svc-ox", ox + "px");
        }
        svcTrigger.setAttribute("aria-expanded", "true");
      }
      svcMenu.hidden = false;
      if (svcChevron) svcChevron.style.transform = "rotate(180deg)";
    }

    function closeServicesMenu() {
      if (!svcMenu || svcMenu.hidden) return;
      if (svcTrigger) svcTrigger.setAttribute("aria-expanded", "false");
      if (svcChevron) svcChevron.style.transform = "rotate(0deg)";
      if (window.u24IsReducedMotion()) {
        svcMenu.hidden = true;
        svcMenu.classList.remove("is-closing");
        return;
      }
      svcMenu.classList.add("is-closing");
      clearTimeout(svcHideAnimTimer);
      svcHideAnimTimer = setTimeout(() => {
        svcMenu.hidden = true;
        svcMenu.classList.remove("is-closing");
      }, 150);
    }

    if (svcTrigger && svcMenu) {
      svcTrigger.addEventListener("click", (e) => {
        e.stopPropagation();
        if (svcMenu.hidden) openServicesMenu();
        else closeServicesMenu();
      });
      if (svcWrap) {
        svcWrap.addEventListener("mouseenter", openServicesMenu);
        svcWrap.addEventListener("mouseleave", () => {
          svcCloseTimer = setTimeout(closeServicesMenu, 140);
        });
      }
      svcMenu.addEventListener("mouseenter", () => clearTimeout(svcCloseTimer));
      svcMenu.addEventListener("mouseleave", () => {
        svcCloseTimer = setTimeout(closeServicesMenu, 140);
      });
      document.addEventListener("click", (e) => {
        if (!svcMenu.hidden && !svcMenu.contains(e.target) && (!svcWrap || !svcWrap.contains(e.target))) {
          closeServicesMenu();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !svcMenu.hidden) closeServicesMenu();
      });
    }

    const mobSvcOpen = document.getElementById("u24MobileServicesOpenBtn");
    const mobSvcOverlay = document.getElementById("u24MobileServicesOverlay");
    const mobSvcClose = document.getElementById("u24MobileServicesCloseBtn");
    let mobSvcCloseTimer = null;
    if (mobSvcOpen && mobSvcOverlay) {
      mobSvcOpen.addEventListener("click", () => {
        clearTimeout(mobSvcCloseTimer);
        if (drawer) drawer.hidden = true;
        mobSvcOverlay.classList.remove("is-closing");
        mobSvcOverlay.hidden = false;
        document.body.classList.add("u24-scroll-locked");
      });
    }
    if (mobSvcClose && mobSvcOverlay) {
      mobSvcClose.addEventListener("click", () => {
        document.body.classList.remove("u24-scroll-locked");
        if (window.u24IsReducedMotion()) {
          mobSvcOverlay.hidden = true;
          return;
        }
        mobSvcOverlay.classList.add("is-closing");
        clearTimeout(mobSvcCloseTimer);
        mobSvcCloseTimer = setTimeout(() => {
          mobSvcOverlay.hidden = true;
          mobSvcOverlay.classList.remove("is-closing");
        }, 165);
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

    // Right-side IndiaMART-style Sign In / Account dropdown panel
    const signInBtn = document.getElementById("u24SignInBtn");
    const signInLabel = document.getElementById("u24SignInLabel");
    const signInChevron = document.getElementById("u24SignInChevron");
    let accountDropdown = document.getElementById("u24AccountDropdown");
    if (!accountDropdown) {
      accountDropdown = document.createElement("div");
      accountDropdown.id = "u24AccountDropdown";
      accountDropdown.hidden = true;
      accountDropdown.className = "fixed z-50 u24-overlay-card flex flex-col overflow-hidden u24-account-panel";
      accountDropdown.setAttribute("role", "dialog");
      accountDropdown.setAttribute("aria-label", "Account and Exchange Menu");
      document.body.appendChild(accountDropdown);
    }

    function positionAccountDropdown() {
      if (!signInBtn || !accountDropdown) return;
      const rect = signInBtn.getBoundingClientRect();
      const vw = window.innerWidth;
      const topPos = Math.round(rect.bottom + 8);
      accountDropdown.style.top = topPos + "px";
      const bottomReserve = vw < 640 ? 84 : 16;
      accountDropdown.style.maxHeight = Math.max(240, window.innerHeight - topPos - bottomReserve) + "px";
      if (vw < 640) {
        accountDropdown.style.left = "8px";
        accountDropdown.style.right = "8px";
        accountDropdown.style.width = "auto";
      } else {
        accountDropdown.style.left = "auto";
        accountDropdown.style.width = "348px";
        const rightGap = Math.max(16, Math.round(vw - rect.right));
        accountDropdown.style.right = rightGap + "px";
      }
    }

    let accCloseTimer = null;
    function closeAccountDropdown(returnFocus) {
      if (!accountDropdown || accountDropdown.hidden) return;
      if (signInBtn) {
        signInBtn.setAttribute("aria-expanded", "false");
        if (returnFocus) signInBtn.focus();
      }
      if (signInChevron) signInChevron.style.transform = "";
      if (window.u24IsReducedMotion()) {
        accountDropdown.classList.remove("is-closing");
        accountDropdown.hidden = true;
        return;
      }
      accountDropdown.classList.add("is-closing");
      clearTimeout(accCloseTimer);
      accCloseTimer = setTimeout(() => {
        accountDropdown.hidden = true;
        accountDropdown.classList.remove("is-closing");
      }, 135);
    }

    function buildMenuRow(opts) {
      const badgeHtml = opts.badge
        ? `<span class="px-1.5 py-0.5 rounded-sm text-[10px] leading-3 font-label shrink-0 bg-[#FEF3C7] text-[#92400E]">${opts.badge}</span>`
        : "";
      const countHtml = opts.badgeId
        ? `<span id="${opts.badgeId}" hidden class="px-1.5 py-0.5 rounded-sm bg-brand-green text-white text-[10px] leading-3 font-label shrink-0">0</span>`
        : "";
      const subHtml = opts.sub
        ? `<span class="block text-label-sm text-light-on-surface-variant leading-tight mt-0.5">${opts.sub}</span>`
        : "";
      return `
        <a href="${opts.href}" class="u24-account-row flex items-center justify-between gap-2.5 px-3 py-2.5 min-h-[44px] rounded-sm text-light-on-surface hover:bg-light-surface-container transition-colors">
          <span class="flex items-center gap-2.5 min-w-0">
            <span class="text-light-on-surface-variant inline-flex shrink-0">${window.u24Icon(opts.icon, 18)}</span>
            <span class="min-w-0">
              <span class="block font-title text-body-md leading-snug truncate">${opts.label}</span>
              ${subHtml}
            </span>
          </span>
          <span class="flex items-center gap-1.5 shrink-0">${countHtml}${badgeHtml}</span>
        </a>`;
    }

    function renderAccountDropdownContent() {
      if (!accountDropdown) return;
      const auth = window.u24DemoAuth.get();
      if (signInLabel) signInLabel.textContent = auth.signedIn ? "Aman" : "Sign In";

      const authSectionHtml = auth.signedIn
        ? `
          <div class="p-4 bg-brand-mint">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="font-headline text-title-md text-light-on-surface">Aman Gupta (DEMO)</span>
                  <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container text-label-sm font-label">
                    ${window.u24Icon("shield-check", 13)}Verified
                  </span>
                </div>
                <p class="text-body-sm text-light-on-surface mt-0.5 truncate">Shakti Polymers &amp; Pipes (DEMO)</p>
                <p class="text-label-sm text-light-on-surface-variant mt-0.5">Jalandhar, Punjab • +91 98XXX XX450</p>
              </div>
              <a href="${window.u24Url("/profile")}" class="text-label-md text-brand-green hover:underline shrink-0 py-1 font-label">Edit Profile</a>
            </div>
          </div>`
        : `
          <div class="p-4 flex flex-col gap-2">
            <button type="button" id="u24PanelSignInBtn" class="u24-pressable w-full min-h-[44px] px-4 py-2 rounded-sm bg-brand-green hover:opacity-90 text-white font-label text-label-lg">Sign In</button>
            <p class="text-center text-body-sm text-light-on-surface-variant">
              New to Useus24?
              <button type="button" id="u24PanelJoinBtn" class="font-label text-brand-green hover:underline ml-0.5">Join Now</button>
              <span class="text-label-sm ml-1">(DEMO)</span>
            </p>
          </div>`;

      const menuRows = [
        { icon: "home", label: "Home", href: window.u24Url("/") },
        { icon: "plus-circle", label: "Post Your Requirement", sub: "Submit your material requirement", href: window.u24Url("/book") },
        { icon: "shield-check", label: "Verified Business Buyer", href: window.u24Url("/customer-dashboard") },
        { icon: "store", label: "Seller Verification", href: window.u24Url("/sell") },
        { icon: "shield-check", label: "Payment Safety", href: window.u24Url("/bookings") },
        { icon: "layout-grid", label: "Products / Services Directory", href: window.u24Url("/services") },
        { icon: "receipt", label: "My Orders", href: window.u24Url("/bookings") },
        { icon: "calendar", label: "My Bookings", href: window.u24Url("/customer-dashboard#my-bookings") },
        { icon: "shopping-basket", label: "My Basket", badgeId: "u24BasketBadge", href: window.u24Url("/basket") },
        { icon: "heart", label: "Favourites", badgeId: "u24FavBadge", href: window.u24Url("/favourites") },
        { icon: "file-text", label: "My Companies", sub: "Visiting Card Scanner", href: window.u24Url("/meri-companies") },
        { icon: "bar-chart-2", label: "Seller Dashboard", sub: "Profit, Pipeline CRM & Credit Wallet", href: window.u24Url("/seller-dashboard") },
        { icon: "shopping-bag", label: "Customer Dashboard", href: window.u24Url("/customer-dashboard") },
        { icon: "truck", label: "Driver Dashboard", href: window.u24Url("/driver-dashboard") },
        { icon: "settings", label: "Settings", href: window.u24Url("/profile#settings") }
      ].map(buildMenuRow).join("");

      const logoutHtml = auth.signedIn
        ? `<button type="button" id="u24PanelLogoutBtn" class="w-full flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-sm text-brand-red hover:bg-light-error-container/50 font-label text-body-md transition-colors text-left">
            ${window.u24Icon("log-out", 18)}
            <span>Logout</span>
          </button>`
        : "";

      accountDropdown.innerHTML = `
        <div class="overflow-y-auto overscroll-contain flex-1 divide-y divide-light-outline-variant">
          ${authSectionHtml}

          <!-- 2. My Plan -->
          <div class="p-3.5 flex items-center justify-between gap-3 bg-light-surface">
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-label-sm text-light-on-surface-variant uppercase tracking-wide">My Plan</span>
                <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-[10px] leading-3 font-label">DEMO</span>
              </div>
              <p class="font-title text-title-md text-light-on-surface truncate mt-0.5">${u24Esc(auth.plan)}</p>
              <p class="text-label-sm text-light-on-surface-variant">Valid till 31 Mar 2026</p>
            </div>
            <button type="button" id="u24PanelUpgradeBtn" class="shrink-0 min-h-[38px] px-3 py-1.5 rounded-sm bg-brand-green hover:opacity-90 text-white font-label text-label-md">Upgrade Now</button>
          </div>

          <!-- 3. My Credits -->
          <div class="p-3.5 bg-light-surface flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <span class="font-title text-label-lg text-light-on-surface">My Credits</span>
                <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-[10px] leading-3 font-label">EXAMPLE / DEMO</span>
              </div>
              <span class="font-headline text-headline-md text-brand-green tabular-nums">95 Credits</span>
            </div>
            <div class="divide-y divide-light-outline-variant text-label-sm text-light-on-surface-variant">
              <div class="py-1 flex items-center justify-between"><span>Free Credit (30 days)</span><span class="text-light-on-surface tabular-nums">10 • exp 15 Jan 2026</span></div>
              <div class="py-1 flex items-center justify-between"><span>Subscription (2-3 mo rollover)</span><span class="text-light-on-surface tabular-nums">45 • exp 31 Mar 2026</span></div>
              <div class="py-1 flex items-center justify-between"><span>Top-up Credit (12 mo valid)</span><span class="text-light-on-surface tabular-nums">40 • exp 14 Dec 2026</span></div>
            </div>
            <div class="px-2.5 py-1.5 rounded-sm bg-[#FEF3C7] text-[#92400E] text-label-sm flex items-center gap-1.5">
              ${window.u24Icon("clock", 15)}
              <span>20 credits expiring soon (7 days • EXAMPLE)</span>
            </div>
            <div class="grid grid-cols-2 gap-2 pt-0.5">
              <a href="${window.u24Url("/seller-dashboard#credit")}" class="inline-flex items-center justify-center min-h-[38px] px-2.5 py-1.5 rounded-sm bg-brand-green hover:opacity-90 text-white font-label text-label-md text-center">Top-up</a>
              <a href="${window.u24Url("/seller-dashboard#credit")}" class="inline-flex items-center justify-center min-h-[38px] px-2.5 py-1.5 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface font-label text-label-md text-center hover:border-brand-green">Credit History</a>
            </div>
          </div>

          <!-- 4. Menu List -->
          <div class="p-2 divide-y divide-light-outline-variant flex flex-col bg-light-surface">
            ${menuRows}
          </div>

          <!-- 5. Bottom Section -->
          <div class="p-2 bg-light-surface flex flex-col gap-0.5">
            <a href="${window.u24Url("/shared-truck")}" class="flex items-center gap-2.5 px-3 py-2.5 min-h-[48px] rounded-sm hover:bg-light-surface-container text-light-on-surface transition-colors">
              <span class="w-8 h-8 rounded-sm bg-light-primary-container text-brand-green flex items-center justify-center shrink-0">
                ${window.u24Icon("truck", 18)}
              </span>
              <span class="min-w-0">
                <span class="block font-headline text-label-lg text-light-on-surface leading-tight">Ship With Useus24</span>
                <span class="block text-label-sm text-light-on-surface-variant leading-tight">Easy booking with Shared Truck</span>
              </span>
            </a>
            <button type="button" id="u24PanelDownloadBtn" class="w-full flex items-center justify-between gap-2 px-3 py-2.5 min-h-[44px] rounded-sm text-light-on-surface hover:bg-light-surface-container transition-colors text-left">
              <span class="flex items-center gap-2.5">
                <span class="text-light-on-surface-variant inline-flex">${window.u24Icon("smartphone", 18)}</span>
                <span class="font-title text-body-md">Download App</span>
              </span>
              <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-[10px] leading-3 font-label">DEMO</span>
            </button>
            <a href="${window.u24Url("/support")}" class="flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-sm text-light-on-surface hover:bg-light-surface-container transition-colors">
              <span class="text-light-on-surface-variant inline-flex">${window.u24Icon("headphones", 18)}</span>
              <span class="font-title text-body-md">Help &amp; Support</span>
            </a>
            ${logoutHtml}
          </div>
        </div>
      `;

      const pSignIn = accountDropdown.querySelector("#u24PanelSignInBtn");
      const pJoin = accountDropdown.querySelector("#u24PanelJoinBtn");
      const pUpgrade = accountDropdown.querySelector("#u24PanelUpgradeBtn");
      const pDownload = accountDropdown.querySelector("#u24PanelDownloadBtn");
      const pLogout = accountDropdown.querySelector("#u24PanelLogoutBtn");
      if (pSignIn) {
        pSignIn.addEventListener("click", (e) => {
          e.stopPropagation();
          window.u24DemoAuth.setSignedIn(true);
          renderAccountDropdownContent();
        });
      }
      if (pJoin) {
        pJoin.addEventListener("click", (e) => {
          e.stopPropagation();
          window.u24DemoAuth.setSignedIn(true);
          renderAccountDropdownContent();
        });
      }
      if (pUpgrade) {
        pUpgrade.addEventListener("click", (e) => {
          e.stopPropagation();
          closeAccountDropdown(false);
          window.u24OpenUpgradePlanModal();
        });
      }
      if (pDownload) {
        pDownload.addEventListener("click", (e) => {
          e.stopPropagation();
          closeAccountDropdown(false);
          window.u24OpenDownloadAppModal();
        });
      }
      if (pLogout) {
        pLogout.addEventListener("click", (e) => {
          e.stopPropagation();
          window.u24DemoAuth.setSignedIn(false);
          renderAccountDropdownContent();
        });
      }
      window.u24SyncBadges();
    }

    window.u24RefreshAccountUI = renderAccountDropdownContent;
    renderAccountDropdownContent();

    if (signInBtn) {
      signInBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const opening = accountDropdown.hidden || accountDropdown.classList.contains("is-closing");
        if (notifDrawer && !notifDrawer.hidden) notifDrawer.hidden = true;
        if (opening) {
          clearTimeout(accCloseTimer);
          accountDropdown.classList.remove("is-closing");
          renderAccountDropdownContent();
          positionAccountDropdown();
          accountDropdown.hidden = false;
          signInBtn.setAttribute("aria-expanded", "true");
          if (signInChevron) signInChevron.style.transform = "rotate(180deg)";
        } else {
          closeAccountDropdown(false);
        }
      });
    }

    if (bellBtn) bellBtn.addEventListener("click", () => closeAccountDropdown(false));
    if (svcTrigger) svcTrigger.addEventListener("click", () => closeAccountDropdown(false));
    if (menuBtn) menuBtn.addEventListener("click", () => closeAccountDropdown(false));

    accountDropdown.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", (e) => {
      if (!accountDropdown.hidden && !accountDropdown.contains(e.target) && (!signInBtn || !signInBtn.contains(e.target))) {
        closeAccountDropdown(false);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !accountDropdown.hidden) {
        closeAccountDropdown(true);
      }
    });
    window.addEventListener("resize", () => {
      if (!accountDropdown.hidden) positionAccountDropdown();
    });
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
            <a href="${DATA.contact.phoneHref}" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-light-surface border border-light-outline-variant text-label-md text-light-on-surface hover:border-brand-green">
              <span class="text-brand-green inline-flex">${window.u24Icon("phone", 16)}</span>
              <span>${DATA.contact.phoneDisplay}</span>
            </a>
            <a href="${window.u24WhatsappUrl()}" target="_blank" rel="noopener noreferrer" class="u24-pressable inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-brand-green text-white text-label-md font-label hover:opacity-90">
              ${window.u24Icon("message-circle", 16)}
              <span>WhatsApp Chat</span>
            </a>
            <a href="${window.u24Url("/card-scanner")}" class="px-3 py-2 rounded-sm bg-brand-green text-label-sm text-white font-label hover:opacity-90">Scan Card</a>
            <a href="${window.u24Url("/meri-companies")}" class="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-label-sm text-brand-green font-label hover:border-brand-green">My Companies</a>
            <a href="${window.u24Url("/customer-dashboard")}" class="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-label-sm text-brand-green font-label hover:border-brand-green">Customer Dashboard</a>
            <a href="${window.u24Url("/seller-dashboard")}" class="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-label-sm text-brand-green font-label hover:border-brand-green">Seller Dashboard</a>
            <a href="${window.u24Url("/driver-dashboard")}" class="px-3 py-2 rounded-sm border border-light-outline-variant bg-light-surface text-label-sm text-light-on-surface font-label hover:border-brand-green">Driver Dashboard</a>
            <button type="button" id="u24EmptyToggle" class="px-3 py-2 rounded-sm border border-light-outline-variant text-label-sm ${isEmptyMode ? "bg-light-primary-container text-light-on-primary-container" : "bg-light-surface text-light-on-surface-variant"}">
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
    document.body.classList.add("pb-24", "lg:pb-0");
    el.innerHTML = `
      <nav aria-label="Mobile navigation" class="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-light-surface border-t border-light-outline-variant">
        <div class="grid grid-cols-5 items-end">
          <a href="${window.u24Url("/")}" class="flex flex-col items-center justify-center min-h-[56px] gap-0.5 text-label-sm ${active === "home" ? "text-brand-green font-label u24-mob-nav-active" : "text-light-on-surface-variant"}">
            ${window.u24Icon("home", 19)}
            <span>Home</span>
          </a>
          <a href="${window.u24Url("/market")}" class="flex flex-col items-center justify-center min-h-[56px] gap-0.5 text-label-sm ${active === "market" ? "text-brand-green font-label u24-mob-nav-active" : "text-light-on-surface-variant"}">
            ${window.u24Icon("bar-chart-2", 19)}
            <span>Market</span>
          </a>
          <a href="${window.u24Url("/card-scanner")}" aria-label="Scan Visiting Card" class="flex flex-col items-center justify-end min-h-[56px] pb-1.5 text-label-sm text-brand-green font-label ${active === "scanner" ? "u24-mob-nav-active" : ""}">
            <span class="u24-scan-center-btn -mt-4 w-12 h-12 rounded-full bg-brand-green text-white ring-4 ring-light-surface flex items-center justify-center">
              ${window.u24Icon("scan-line", 20)}
            </span>
            <span class="mt-0.5 text-[11px] font-label">Scan</span>
          </a>
          <a href="${window.u24Url("/meri-companies")}" class="flex flex-col items-center justify-center min-h-[56px] gap-0.5 text-label-sm ${active === "companies" ? "text-brand-green font-label u24-mob-nav-active" : "text-light-on-surface-variant"}">
            ${window.u24Icon("building-2", 19)}
            <span>Companies</span>
          </a>
          <a href="${window.u24Url("/profile")}" class="flex flex-col items-center justify-center min-h-[56px] gap-0.5 text-label-sm ${active === "profile" ? "text-brand-green font-label u24-mob-nav-active" : "text-light-on-surface-variant"}">
            ${window.u24Icon("user", 19)}
            <span>Portfolio</span>
          </a>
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
      <div id="u24SearchBackdrop" class="fixed inset-0 bg-black/45 u24-search-backdrop" aria-hidden="true"></div>
      <div class="relative z-10 w-full flex items-start justify-center sm:pt-[10vh] sm:px-4">
        <div id="u24SearchDialog" role="dialog" aria-modal="true" aria-label="Search raw materials" class="w-full sm:w-[min(640px,92vw)] max-sm:rounded-t-none max-sm:rounded-b-[16px] u24-overlay-card overflow-hidden u24-search-dialog flex flex-col max-h-[90vh]">
          <div class="flex items-center gap-2 px-4 py-2.5 sm:py-3 border-b border-light-outline-variant bg-light-surface">
            <span class="text-brand-green inline-flex shrink-0">${window.u24Icon("search", 20)}</span>
            <input id="u24OverlaySearchInput" type="text" autocomplete="off" placeholder="Search material, grade or city" aria-label="Search material, grade or city" class="flex-1 min-w-0 bg-transparent border-0 p-1 text-[16px] leading-6 text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0" />
            <button type="button" id="u24SearchClearBtn" hidden aria-label="Clear search" class="px-2.5 py-1 rounded-sm bg-light-surface-container text-label-sm text-light-on-surface-variant hover:text-light-on-surface shrink-0">
              Clear
            </button>
            <button type="button" id="u24SearchCloseBtn" aria-label="Close search" class="inline-flex items-center justify-center w-12 h-12 sm:w-9 sm:h-9 -mr-2 sm:mr-0 rounded-sm hover:bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface shrink-0">
              ${window.u24Icon("x", 18)}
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
        <a href="${href}" role="option" aria-selected="false" class="u24-search-result px-4 py-3 flex items-center justify-between gap-3 hover:bg-light-surface-container transition-colors">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-9 h-9 rounded-sm bg-light-surface-container flex items-center justify-center shrink-0 text-light-on-surface">
              ${window.u24Icon(p.icon, 18)}
            </span>
            <div class="min-w-0">
              <p class="font-title text-body-md font-label text-light-on-surface truncate">${p.name}</p>
              <p class="text-body-sm text-light-on-surface-variant truncate">${p.grade} • ${p.city}</p>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-label-sm text-light-on-surface-variant">SAMPLE</span>
            <div class="text-right">
              <p class="font-title text-body-md font-label text-light-on-surface tabular-nums">${window.u24FormatINR(p.pricePerKg)}/kg</p>
              <p class="text-label-sm ${isUp ? "text-brand-green" : "text-light-error"} tabular-nums">${sign}${p.changePct.toFixed(2)}%</p>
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

    // Origin vector from navbar search trigger -> dialog pops smoothly out of it
    const dlg = document.getElementById("u24SearchDialog");
    if (dlg && searchState.lastTrigger && typeof searchState.lastTrigger.getBoundingClientRect === "function") {
      const tr = searchState.lastTrigger.getBoundingClientRect();
      const vw = Math.max(window.innerWidth || 1, 1);
      const dlgW = Math.min(640, vw * 0.92);
      const dlgCx = vw / 2;
      const dlgCy = Math.round(window.innerHeight * 0.1) + 120;
      const trCx = tr.width ? (tr.left + tr.width / 2) : dlgCx;
      const trCy = tr.height ? (tr.top + tr.height / 2) : 32;
      const tx = Math.max(-190, Math.min(190, Math.round((trCx - dlgCx) * 0.42)));
      const ty = Math.max(-110, Math.min(40, Math.round((trCy - dlgCy) * 0.45)));
      overlay.style.setProperty("--u24-search-tx", tx + "px");
      overlay.style.setProperty("--u24-search-ty", ty + "px");
    }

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
          <button type="button" id="u24QuoteClose" aria-label="Close modal" class="w-8 h-8 rounded-sm bg-light-surface-container text-light-on-surface inline-flex items-center justify-center">${window.u24Icon("x", 16)}</button>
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
    const closeQuote = () => window.u24CloseModal(modal);
    document.getElementById("u24QuoteClose").addEventListener("click", closeQuote);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeQuote(); });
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
    window.u24PrepareModalOpen(document.getElementById("u24-quote-modal"));
  };

  window.u24RenderProductCard = function (p) {
    const sup = window.u24GetSupplier(p.supplierId);
    const productHref = window.u24Url("/product?id=" + encodeURIComponent(p.id));
    const supplierHref = window.u24Url("/supplier?id=" + encodeURIComponent(sup.id));
    const isFav = window.u24Favs.has(p.id);
    return `
      <article class="u24-surface u24-card-hover p-2 flex flex-col gap-2">
        <div class="relative rounded-sm overflow-hidden bg-light-surface-container aspect-[16/10]">
          <a href="${productHref}" class="block w-full h-full">
            <img src="${window.u24Asset(p.image)}" alt="${p.name}" class="w-full h-full object-cover" />
          </a>
          <button type="button" data-fav-btn="${p.id}" onclick="window.u24Favs.toggle('${p.id}')" aria-pressed="${isFav}" aria-label="Toggle favourite" class="absolute top-2 right-2 w-8 h-8 rounded-sm border flex items-center justify-center ${isFav ? "text-light-error bg-light-error-container border-brand-red" : "text-light-on-surface-variant bg-light-surface border-light-outline-variant"}">
            ${window.u24Icon("heart", 16)}
          </button>
        </div>
        <div class="px-2 pt-1 flex flex-col gap-1">
          <span class="text-label-sm text-light-on-surface-variant">${p.category}</span>
          <h3 class="font-title text-title-md text-light-on-surface"><a href="${productHref}" class="hover:text-brand-green">${p.name}</a></h3>
        </div>
        <div class="px-2 flex items-center justify-between gap-2">
          <span class="font-headline text-title-lg text-light-on-surface tabular-nums">${window.u24FormatINR(p.pricePerKg)}<span class="text-body-sm text-light-on-surface-variant">/kg</span></span>
          <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm">SAMPLE</span>
        </div>
        <div class="mx-2 text-body-sm text-light-on-surface-variant flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
          <a href="${supplierHref}" class="font-label text-light-on-surface hover:text-brand-green truncate">${sup.name}</a>
          <span class="shrink-0">${p.city}</span>
        </div>
        <div class="px-2 flex items-center justify-between text-label-sm">
          <span class="text-light-on-surface-variant">MOQ ${p.moqKg.toLocaleString("en-IN")} kg</span>
          <span class="px-2 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container">Verified GST</span>
        </div>
        <div class="grid grid-cols-2 gap-2 px-2 pb-2 pt-1 mt-auto">
          <button type="button" onclick="window.u24Basket.add('${p.id}')" class="px-3 py-2 rounded-sm bg-brand-green text-white text-label-md font-label hover:opacity-90">+ Basket</button>
          <a href="${productHref}" class="px-3 py-2 rounded-sm border border-light-outline-variant text-center text-label-md text-light-on-surface hover:border-brand-green">Details</a>
        </div>
      </article>
    `;
  };

  window.u24RenderSuppliersGrid = function (containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = `<div class="u24-surface divide-y divide-light-outline-variant col-span-full">` + DATA.suppliers.map((sup) => `
      <div class="p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <span class="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center font-label text-label-lg shrink-0">${sup.initials}</span>
          <div class="min-w-0">
            <h3 class="font-title text-title-md text-light-on-surface truncate"><a href="${window.u24Url("/supplier?id=" + encodeURIComponent(sup.id))}" class="hover:text-brand-green">${sup.name}</a></h3>
            <p class="text-body-sm text-light-on-surface-variant inline-flex items-center gap-1 flex-wrap"><span>${sup.city}</span> • <span class="text-brand-green inline-flex">${window.u24Icon("star", 13)}</span> <span>${sup.rating} • ${sup.tradesCount} trades</span></p>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <span class="px-2 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container text-label-sm">Verified GST</span>
          <a href="${window.u24Url("/supplier?id=" + encodeURIComponent(sup.id))}" class="px-3 py-1.5 rounded-sm border border-light-outline-variant text-label-md text-light-on-surface hover:border-brand-green">Profile</a>
          <button type="button" onclick="window.u24OpenQuoteModal(null, window.u24GetSupplier('${sup.id}'))" class="px-3 py-1.5 rounded-sm bg-brand-green text-white text-label-md font-label hover:opacity-90">Get Quote</button>
        </div>
      </div>
    `).join("") + `</div>`;
  };

  window.u24RunCountUps = function () {
    // Rule 7: Numbers display final value directly on page load (no automatic load count-up loop).
  };

  // =========================================================================
  // Step 1: App-Style Page Open / Close Transitions + Back Scroll Restoration
  // =========================================================================
  const TX_STORAGE_KEY = "u24_app_tx_v1";
  const SCROLL_STACK_KEY = "u24_scroll_stack_v1";
  const HISTORY_STACK_KEY = "u24_history_urls_v1";
  let u24NavInFlight = false;

  function readSessionJson(key, fallback) {
    try {
      const raw = sessionStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeSessionJson(key, val) {
    try {
      sessionStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  function currentPageKey() {
    return window.location.pathname + window.location.search;
  }

  function computeTriggerOrigin(triggerEl) {
    if (!triggerEl || typeof triggerEl.getBoundingClientRect !== "function") {
      return { originX: "50%", originY: "35%" };
    }
    const r = triggerEl.getBoundingClientRect();
    const vw = Math.max(window.innerWidth || 1, 1);
    const vh = Math.max(window.innerHeight || 1, 1);
    const cx = Math.max(4, Math.min(96, ((r.left + r.width / 2) / vw) * 100));
    const cy = Math.max(4, Math.min(96, ((r.top + r.height / 2) / vh) * 100));
    return { originX: cx.toFixed(1) + "%", originY: cy.toFixed(1) + "%" };
  }

  function spawnSharedCardBridge(tx) {
    if (!tx || !tx.cardRect || tx.mode !== "forward" || window.u24IsReducedMotion()) return;
    const r = tx.cardRect;
    if (!(r.width >= 60 && r.height >= 40)) return;
    const old = document.getElementById("u24SharedCardBridge");
    if (old) old.remove();

    const bridge = document.createElement("div");
    bridge.id = "u24SharedCardBridge";
    bridge.className = "u24-card-bridge p-3 sm:p-4 flex items-center gap-3";
    bridge.setAttribute("aria-hidden", "true");
    bridge.style.left = Math.round(r.left) + "px";
    bridge.style.top = Math.round(r.top) + "px";
    bridge.style.width = Math.round(r.width) + "px";
    bridge.style.height = Math.round(Math.min(r.height, 140)) + "px";
    bridge.style.opacity = "0.94";

    if (tx.cardIconHtml) {
      const iconBox = document.createElement("span");
      iconBox.className = "w-10 h-10 rounded-sm bg-light-primary-container text-brand-green flex items-center justify-center shrink-0";
      iconBox.innerHTML = tx.cardIconHtml;
      bridge.appendChild(iconBox);
    }
    const titleSpan = document.createElement("span");
    titleSpan.className = "font-headline text-title-md text-light-on-surface truncate";
    titleSpan.textContent = tx.cardTitle || "Opening...";
    bridge.appendChild(titleSpan);

    document.body.appendChild(bridge);

    requestAnimationFrame(() => {
      const mainEl = document.querySelector("main");
      const h1 = mainEl && mainEl.querySelector("h1");
      const tgt = h1 ? h1.getBoundingClientRect() : (mainEl ? mainEl.getBoundingClientRect() : { left: 24, top: 88, width: 320, height: 56 });
      const dx = Math.round(tgt.left - r.left);
      const dy = Math.round(tgt.top - r.top);
      const sx = Math.max(0.88, Math.min(1.35, (tgt.width || r.width) / Math.max(r.width, 80)));
      const sy = Math.max(0.88, Math.min(1.25, 56 / Math.max(Math.min(r.height, 140), 48)));
      requestAnimationFrame(() => {
        bridge.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${sx.toFixed(2)}, ${sy.toFixed(2)})`;
        bridge.style.opacity = "0";
      });
    });

    setTimeout(() => {
      if (bridge.parentNode) bridge.parentNode.removeChild(bridge);
    }, 270);
  }

  function applyIncomingPageTransition() {
    const mainEl = document.querySelector("main");
    if (!mainEl || window.u24IsReducedMotion()) return;
    const tx = readSessionJson(TX_STORAGE_KEY, null);
    try { sessionStorage.removeItem(TX_STORAGE_KEY); } catch {}

    const validTx = tx && typeof tx.ts === "number" && (Date.now() - tx.ts) < 5000 ? tx : null;
    if (validTx) {
      mainEl.style.setProperty("--u24-origin-x", validTx.originX || "50%");
      mainEl.style.setProperty("--u24-origin-y", validTx.originY || "35%");
    } else {
      mainEl.style.setProperty("--u24-origin-x", "50%");
      mainEl.style.setProperty("--u24-origin-y", "28%");
    }

    mainEl.classList.remove("u24-app-exit", "u24-app-back-exit", "u24-app-enter", "u24-app-back-enter");
    if (validTx && validTx.mode === "back") {
      mainEl.classList.add("u24-app-back-enter");
      const scrollMap = readSessionJson(SCROLL_STACK_KEY, {});
      const saved = scrollMap[currentPageKey()];
      if (saved && typeof saved.y === "number" && saved.y > 0) {
        const restoreY = saved.y;
        requestAnimationFrame(() => window.scrollTo({ top: restoreY, behavior: "instant" }));
        setTimeout(() => window.scrollTo({ top: restoreY, behavior: "instant" }), 120);
      }
    } else {
      mainEl.classList.add("u24-app-enter");
      if (validTx && validTx.cardRect) spawnSharedCardBridge(validTx);
    }
  }

  function recordCurrentPageHistory(targetKey, isBack) {
    const scrollMap = readSessionJson(SCROLL_STACK_KEY, {});
    const curKey = currentPageKey();
    scrollMap[curKey] = { y: Math.round(window.scrollY || 0), ts: Date.now() };
    writeSessionJson(SCROLL_STACK_KEY, scrollMap);

    let stack = readSessionJson(HISTORY_STACK_KEY, []);
    if (!Array.isArray(stack)) stack = [];
    if (isBack) {
      const idx = stack.lastIndexOf(targetKey);
      if (idx >= 0) stack = stack.slice(0, idx);
      else if (stack.length > 0) stack.pop();
    } else if (stack[stack.length - 1] !== curKey) {
      stack.push(curKey);
      if (stack.length > 20) stack = stack.slice(-20);
    }
    writeSessionJson(HISTORY_STACK_KEY, stack);
  }

  window.u24Navigate = function (href, triggerEl, opts = {}) {
    if (!href) return;
    let url;
    try {
      url = new URL(href, window.location.href);
    } catch {
      window.location.href = href;
      return;
    }
    if (url.origin !== window.location.origin) {
      window.location.href = url.href;
      return;
    }
    const targetKey = url.pathname + url.search;
    const sameDoc = targetKey === currentPageKey() && url.hash;
    if (sameDoc) {
      window.location.href = url.href;
      return;
    }
    if (u24NavInFlight) return;

    const stack = readSessionJson(HISTORY_STACK_KEY, []);
    const isPrevInStack = stack.length > 0 && stack[stack.length - 1] === targetKey;
    const isBack = opts.mode === "back" || isPrevInStack || Boolean(triggerEl && triggerEl.hasAttribute("data-u24-back"));
    const origin = computeTriggerOrigin(triggerEl);

    // Save current active nav index before leaving so destination pill glides from old tab -> new tab
    const curNavIdx = getActiveNavIndex();
    if (curNavIdx >= 0 && sessionStorage.getItem("u24_prev_nav_idx") === null) {
      sessionStorage.setItem("u24_prev_nav_idx", String(curNavIdx));
    }

    recordCurrentPageHistory(targetKey, isBack);
    let cardPayload = {};
    if (!isBack && triggerEl && typeof triggerEl.closest === "function") {
      const cardEl = triggerEl.closest("article, .mw-row, .u24-svc-item, .comp-card, [data-u24-card]") ||
        (triggerEl.closest("#today-rates-section, #homeQuickActionsGrid, #u24FooterDashLinks") ? triggerEl : null) ||
        (triggerEl.getBoundingClientRect().width >= 120 && triggerEl.getBoundingClientRect().height >= 40 ? triggerEl : null);
      if (cardEl && !triggerEl.closest("#desktop-nav, #u24-bottom-nav")) {
        const cr = cardEl.getBoundingClientRect();
        if (cr.width >= 60 && cr.height >= 40) {
          const titleNode = cardEl.querySelector("h1, h2, h3, .font-headline, .font-title");
          const svgNode = cardEl.querySelector("svg");
          cardPayload = {
            cardRect: { left: cr.left, top: cr.top, width: cr.width, height: cr.height },
            cardTitle: ((titleNode ? titleNode.textContent : triggerEl.textContent) || "").replace(/\s+/g, " ").trim().slice(0, 64),
            cardIconHtml: svgNode ? svgNode.outerHTML : ""
          };
        }
      }
    }

    writeSessionJson(TX_STORAGE_KEY, {
      mode: isBack ? "back" : "forward",
      originX: origin.originX,
      originY: origin.originY,
      fromKey: currentPageKey(),
      ts: Date.now(),
      ...cardPayload
    });

    // Cleanly close any open header menus/overlays before transitioning
    const svcMenu = document.getElementById("u24ServicesMegaMenu");
    if (svcMenu && !svcMenu.hidden) svcMenu.hidden = true;
    const accDrop = document.getElementById("u24AccountDropdown");
    if (accDrop && !accDrop.hidden) accDrop.hidden = true;
    const mobSvc = document.getElementById("u24MobileServicesOverlay");
    if (mobSvc && !mobSvc.hidden) mobSvc.hidden = true;
    document.body.classList.remove("u24-scroll-locked");

    const mainEl = document.querySelector("main");
    if (!mainEl || window.u24IsReducedMotion()) {
      window.location.href = url.href;
      return;
    }

    u24NavInFlight = true;
    mainEl.style.setProperty("--u24-origin-x", origin.originX);
    mainEl.style.setProperty("--u24-origin-y", origin.originY);
    mainEl.classList.remove("u24-app-enter", "u24-app-back-enter");
    void mainEl.offsetWidth;
    mainEl.classList.add(isBack ? "u24-app-back-exit" : "u24-app-exit");

    setTimeout(() => {
      window.location.href = url.href;
    }, isBack ? 155 : 145);
  };

  window.u24GoBack = function (fallbackHref, triggerEl) {
    const stack = readSessionJson(HISTORY_STACK_KEY, []);
    const target = stack.length > 0 ? stack[stack.length - 1] : (fallbackHref || window.u24Url("/"));
    window.u24Navigate(target, triggerEl || null, { mode: "back" });
  };

  // Delegated interceptor for internal links so every navbar, menu & card click feels app-native
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const anchor = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!anchor) return;
    if (anchor.hasAttribute("data-u24-no-tx") || anchor.hasAttribute("download")) return;
    const tgt = (anchor.getAttribute("target") || "").toLowerCase();
    if (tgt && tgt !== "_self") return;
    const rawHref = anchor.getAttribute("href") || "";
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("javascript:") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) return;
    let url;
    try {
      url = new URL(anchor.href, window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (url.pathname + url.search === currentPageKey() && url.hash) return;

    e.preventDefault();
    window.u24Navigate(url.href, anchor);
  });

  // Restore scroll position & reverse settle smoothly when browser Back (bfcache) fires
  window.addEventListener("pagehide", () => {
    u24NavInFlight = false;
    const scrollMap = readSessionJson(SCROLL_STACK_KEY, {});
    scrollMap[currentPageKey()] = { y: Math.round(window.scrollY || 0), ts: Date.now() };
    writeSessionJson(SCROLL_STACK_KEY, scrollMap);
    const mainEl = document.querySelector("main");
    if (mainEl) mainEl.classList.remove("u24-app-exit", "u24-app-back-exit");
  });

  window.addEventListener("pageshow", (e) => {
    u24NavInFlight = false;
    const mainEl = document.querySelector("main");
    if (!mainEl) return;
    mainEl.classList.remove("u24-app-exit", "u24-app-back-exit");
    if (e.persisted && !window.u24IsReducedMotion()) {
      mainEl.classList.remove("u24-app-enter", "u24-app-back-enter");
      void mainEl.offsetWidth;
      mainEl.classList.add("u24-app-back-enter");
    }
  });

  // Apply incoming page transition immediately as components.js executes at body bottom
  applyIncomingPageTransition();

  function bindGlobalModalObserver() {
    // Prepare already-present hidden modals (truck booking, invoice preview, driver accept, etc.)
    const isModalEl = (el) => {
      if (!el || el.nodeType !== 1) return false;
      if (el.id === "u24-search-overlay" || el.id === "fullpage-loader" || el.id === "u24MobileServicesOverlay" || el.id === "u24AccountDropdown" || el.id === "u24NotifDrawer") return false;
      const cls = String(el.className || "");
      return cls.includes("fixed") && cls.includes("inset-0") && (el.getAttribute("role") === "dialog" || Boolean(el.querySelector('[role="dialog"], .u24-overlay-card')));
    };

    const obs = new MutationObserver((muts) => {
      muts.forEach((m) => {
        if (m.type === "attributes" && m.attributeName === "hidden" && isModalEl(m.target) && !m.target.hidden && !m.target.classList.contains("is-closing") && !(m.target.dataset && m.target.dataset.u24Closing)) {
          window.u24PrepareModalOpen(m.target);
        }
        if (m.type === "childList" && m.addedNodes) {
          m.addedNodes.forEach((n) => {
            if (isModalEl(n) && !n.hidden) window.u24PrepareModalOpen(n);
            if (n.querySelectorAll) {
              n.querySelectorAll(".fixed.inset-0").forEach((sub) => {
                if (isModalEl(sub) && !sub.hidden) window.u24PrepareModalOpen(sub);
              });
            }
          });
        }
      });
    });
    obs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["hidden"], childList: true });
  }

  window.u24InitAccordions = function () {
    document.querySelectorAll("details.u24-accordion").forEach((det) => {
      if (det.__u24AccBound) return;
      det.__u24AccBound = true;
      const sum = det.querySelector("summary");
      const panel = det.querySelector(".u24-acc-panel");
      if (!sum || !panel) return;
      sum.addEventListener("click", (e) => {
        if (window.u24IsReducedMotion()) return;
        if (det.hasAttribute("open")) {
          e.preventDefault();
          det.classList.remove("is-open");
          panel.style.gridTemplateRows = "0fr";
          panel.style.opacity = "0";
          setTimeout(() => {
            det.removeAttribute("open");
            panel.style.gridTemplateRows = "";
            panel.style.opacity = "";
          }, 205);
        } else {
          det.classList.add("is-open");
        }
      });
    });
  };

  // =========================================================================
  // Shared Quick Actions Bar + App-Style Expanding Visiting Card Scanner
  // =========================================================================
  window.u24RenderQuickActions = function (containerId, opts) {
    const host = document.getElementById(containerId);
    if (!host) return;
    const cfg = opts || {};
    const variant = cfg.variant || "home";

    const items = variant === "customer" ? [
      {
        id: "scan-card",
        label: "Scan Visiting Card",
        subLabel: "Scanner",
        icon: "scan-line",
        highlight: true,
        action: "scanner"
      },
      {
        id: "book-material",
        label: "Book Material",
        icon: "package",
        custTab: "overview",
        custScroll: "#card-book-material"
      },
      {
        id: "book-truck",
        label: "Book Truck",
        icon: "truck",
        custTab: "book-truck"
      },
      {
        id: "track-order",
        label: "Track Order",
        icon: "map-pin",
        custTab: "orders"
      },
      {
        id: "shared-space",
        label: "Shared Space",
        icon: "warehouse",
        custTab: "overview",
        custScroll: "#card-book-space"
      },
      {
        id: "product-testing",
        label: "Product Testing",
        icon: "flask-conical",
        href: "/services#testing"
      },
      {
        id: "consultant-support",
        label: "Consultant Support",
        icon: "user-check",
        href: "/services#consultants"
      },
      {
        id: "my-companies",
        label: "My Companies",
        icon: "building-2",
        custTab: "companies"
      }
    ] : [
      {
        id: "scan-card",
        label: "Scan Visiting Card",
        subLabel: "Scanner",
        icon: "scan-line",
        highlight: true,
        action: "scanner"
      },
      {
        id: "book-material",
        label: "Book Material",
        icon: "package",
        href: "/book"
      },
      {
        id: "shared-truck",
        label: "Shared Truck",
        icon: "truck",
        href: "/shared-truck"
      },
      {
        id: "shared-space",
        label: "Shared Space",
        icon: "warehouse",
        href: "/services#hub"
      },
      {
        id: "product-testing",
        label: "Product Testing",
        icon: "flask-conical",
        href: "/services#testing"
      },
      {
        id: "consultant-support",
        label: "Consultant Support",
        icon: "user-check",
        href: "/services#consultants"
      },
      {
        id: "my-companies",
        label: "My Companies",
        icon: "building-2",
        href: "/meri-companies",
        sellerTab: variant === "seller" ? "customers" : ""
      }
    ];

    if (variant === "seller") {
      items.push({
        id: "my-credits",
        label: "My Credits",
        icon: "wallet",
        sellerTab: "credit"
      });
    }

    const desktopGridCls = (variant === "seller" || variant === "customer") ? "lg:grid-cols-8" : "lg:grid-cols-7";
    host.className = "u24-surface p-2 sm:p-2.5 overflow-hidden" + (variant === "driver" ? " lg:col-span-12" : "");
    host.setAttribute("aria-label", "Quick Actions");
    host.innerHTML = `
      <div class="flex items-stretch gap-1.5 overflow-x-auto no-scrollbar snap-x snap-mandatory lg:grid ${desktopGridCls} lg:gap-1.5 lg:overflow-visible">
        ${items.map((item) => {
          const isHl = Boolean(item.highlight);
          const tileCls = isHl
            ? "u24-qa-item shrink-0 snap-start min-w-[116px] lg:min-w-0 min-h-[48px] px-2.5 py-2.5 rounded-sm bg-light-primary-container hover:bg-[#D1FAE5] flex flex-col items-center justify-center text-center gap-1"
            : "u24-qa-item shrink-0 snap-start min-w-[98px] lg:min-w-0 min-h-[48px] px-2.5 py-2.5 rounded-sm hover:bg-light-surface-container flex flex-col items-center justify-center text-center gap-1.5";
          const iconBoxCls = isHl
            ? "w-9 h-9 rounded-sm bg-brand-green text-white flex items-center justify-center shrink-0"
            : "w-9 h-9 rounded-sm bg-light-surface-container text-light-on-surface flex items-center justify-center shrink-0";
          const innerHtml = `
            <span class="${iconBoxCls}">${window.u24Icon(item.icon, 18)}</span>
            ${item.subLabel ? `<span class="text-[11px] font-label text-brand-green leading-none">${u24Esc(item.subLabel)}</span>` : ""}
            <span class="font-label text-[12px] ${isHl ? "text-light-on-primary-container" : "text-light-on-surface"} leading-tight">${u24Esc(item.label)}</span>
          `;

          if (item.action === "scanner") {
            return `<button type="button" data-qa-action="${item.id}" onclick="window.u24OpenScannerFromTrigger(this)" class="${tileCls}">${innerHtml}</button>`;
          }
          if (item.custTab) {
            const scArg = item.custScroll ? `, '${item.custScroll}'` : "";
            return `<button type="button" data-qa-action="${item.id}" onclick="window.custSwitchTab && window.custSwitchTab('${item.custTab}'${scArg})" class="${tileCls}">${innerHtml}</button>`;
          }
          if (item.sellerTab) {
            return `<button type="button" data-qa-action="${item.id}" onclick="window.slrSwitchTab && window.slrSwitchTab('${item.sellerTab}')" class="${tileCls}">${innerHtml}</button>`;
          }
          const finalHref = item.href.startsWith("#") ? item.href : window.u24Url(item.href);
          const noTxAttr = item.href.startsWith("#") ? ' data-u24-no-tx="1"' : "";
          return `<a href="${finalHref}" data-qa-action="${item.id}"${noTxAttr} class="${tileCls}">${innerHtml}</a>`;
        }).join("")}
      </div>
    `;
  };

  let scannerOverlayState = {
    isOpen: false,
    closeTimer: null,
    scanTimer: null,
    lastTrigger: null,
    ignoreDupSave: false,
    uploadedDataUrl: "",
    selectedMaterials: ["PVC Resin"],
    selectedRelations: ["Buyer"]
  };

  const SCANNER_MATERIALS = ["PVC Resin", "Steel TMT", "HDPE", "PP Granules", "Calcium Carbonate", "PE Wax"];
  const SCANNER_RELATIONS = [
    { key: "Supplier", label: "I buy from this company" },
    { key: "Buyer", label: "This company buys from me" },
    { key: "Transporter", label: "Transporter" },
    { key: "Consultant", label: "Consultant" },
    { key: "Hub/Godown", label: "Hub or Warehouse" },
    { key: "Other Contact", label: "Other Contact" }
  ];

  function ensureScannerModal() {
    let backdrop = document.getElementById("u24ScannerModal");
    if (backdrop) return backdrop;

    backdrop = document.createElement("div");
    backdrop.id = "u24ScannerModal";
    backdrop.className = "u24-scanner-backdrop fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "u24QS_Title");
    backdrop.hidden = true;

    backdrop.innerHTML = `
      <div id="u24QS_Dialog" class="u24-scanner-dialog u24-overlay-card w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
        <!-- Sticky Top Header -->
        <div class="sticky top-0 z-10 bg-light-surface px-4 sm:px-6 py-3.5 border-b border-light-outline-variant flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="w-8 h-8 rounded-sm bg-light-primary-container text-brand-green inline-flex items-center justify-center shrink-0">
                ${window.u24Icon("scan-line", 18)}
              </span>
              <h2 id="u24QS_Title" class="font-headline text-title-lg sm:text-headline-md text-light-on-surface">Scan Visiting Card</h2>
              <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-label">DEMO OCR</span>
            </div>
            <p class="text-body-sm text-light-on-surface-variant mt-0.5">Keep the card inside the frame</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <a id="u24QS_FullPageLink" href="${window.u24Url("/card-scanner")}" class="hidden sm:inline-flex items-center gap-1 px-3 min-h-[40px] rounded-sm border border-light-outline-variant text-label-md font-label text-light-on-surface hover:border-brand-green">
              <span>Full Page</span>
              ${window.u24Icon("arrow-right", 14)}
            </a>
            <button type="button" id="u24QS_CloseBtn" aria-label="Close scanner" class="min-w-[44px] min-h-[44px] rounded-sm bg-light-surface-container text-light-on-surface hover:bg-light-outline-variant inline-flex items-center justify-center">
              ${window.u24Icon("x", 18)}
            </button>
          </div>
        </div>

        <!-- Body: Capture Frame Left + Review Form Right -->
        <div class="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <!-- Left 5 Cols: Viewfinder Frame + Buttons + Presets + Privacy -->
          <div class="lg:col-span-5 flex flex-col gap-3.5">
            <div class="flex items-center justify-between">
              <span class="font-title text-title-md text-light-on-surface">Keep the card inside the frame</span>
              <span id="u24QS_StatusPill" class="px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm font-label text-light-on-surface-variant">Ready</span>
            </div>

            <div class="relative rounded-sm border border-dashed border-brand-green bg-[#F2F7F4] aspect-[16/10] overflow-hidden flex items-center justify-center p-3.5">
              <div id="u24QS_ScanLine" hidden class="u24-scan-line-once z-20"></div>
              <span class="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-brand-green rounded-tl"></span>
              <span class="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-brand-green rounded-tr"></span>
              <span class="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-brand-green rounded-bl"></span>
              <span class="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-brand-green rounded-br"></span>

              <div id="u24QS_CardPreview" class="w-full h-full rounded-sm bg-light-surface p-3.5 flex flex-col justify-between">
                <div class="flex items-start justify-between gap-2">
                  <div class="min-w-0">
                    <p id="u24QS_PrevCompany" class="font-headline text-body-md font-label text-light-on-surface truncate">Visiting Card Preview (DEMO)</p>
                    <p id="u24QS_PrevCity" class="text-label-sm text-light-on-surface-variant truncate">City &amp; Designation</p>
                  </div>
                  <span class="px-1.5 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container text-[10px] font-label shrink-0">DEMO</span>
                </div>
                <div class="flex items-end justify-between gap-2 pt-2 border-t border-light-outline-variant">
                  <div class="min-w-0">
                    <p id="u24QS_PrevPerson" class="font-title text-body-sm font-label text-light-on-surface truncate">Person Name</p>
                    <p id="u24QS_PrevMobile" class="text-label-sm text-brand-green tabular-nums truncate">+91 98XXX XX000</p>
                  </div>
                  ${window.u24Icon("file-text", 20, "text-brand-green")}
                </div>
              </div>
              <div id="u24QS_UploadedSlot" hidden class="w-full h-full"></div>
            </div>

            <input id="u24QS_FileInp" type="file" accept="image/*" class="hidden" />

            <div class="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-2">
              <button type="button" id="u24QS_PhotoBtn" class="min-h-[48px] px-3 rounded-sm bg-brand-green text-white font-label text-label-md hover:opacity-90 inline-flex items-center justify-center gap-1.5">
                ${window.u24Icon("camera", 16)}
                <span>Take Photo</span>
              </button>
              <button type="button" id="u24QS_GalleryBtn" class="min-h-[48px] px-3 rounded-sm bg-light-surface border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-brand-green inline-flex items-center justify-center gap-1.5">
                ${window.u24Icon("file-text", 15, "text-brand-green")}
                <span>Upload from Gallery</span>
              </button>
              <button type="button" id="u24QS_ManualBtn" class="min-h-[48px] px-3 rounded-sm bg-light-surface border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-brand-green inline-flex items-center justify-center gap-1.5">
                ${window.u24Icon("wrench", 15)}
                <span>Enter Manually</span>
              </button>
            </div>

            <div class="pt-3 border-t border-light-outline-variant flex flex-col gap-1.5">
              <span class="text-label-sm font-label text-light-on-surface-variant">Sample Visiting Cards (DEMO presets):</span>
              <div id="u24QS_PresetsWrap" class="flex flex-col gap-1.5"></div>
            </div>

            <div class="p-3 rounded-sm bg-brand-mint flex items-start gap-2 text-body-sm text-light-on-surface">
              ${window.u24Icon("shield-check", 17, "text-brand-green mt-0.5")}
              <span>Your companies stay private in your account (DEMO).</span>
            </div>
          </div>

          <!-- Right 7 Cols: Duplicate Warning + Review Form + Success Screen -->
          <div class="lg:col-span-7 flex flex-col gap-4">
            <div id="u24QS_DupWarn" hidden role="alert" class="p-3.5 rounded-sm bg-[#FEF3C7] flex flex-col gap-2.5">
              <div class="flex items-start gap-2">
                ${window.u24Icon("alert-triangle", 18, "text-[#92400E] mt-0.5")}
                <div class="min-w-0">
                  <p class="font-label text-body-sm text-[#92400E]">This company is already saved</p>
                  <p id="u24QS_DupMeta" class="text-label-sm text-[#92400E]"></p>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <a id="u24QS_DupViewLink" href="${window.u24Url("/meri-companies")}" class="min-h-[40px] px-3.5 rounded-sm bg-light-surface border border-[#92400E]/30 text-label-sm font-label text-[#92400E] inline-flex items-center justify-center hover:border-[#92400E]">View Existing</a>
                <button type="button" id="u24QS_SaveAnywayBtn" class="min-h-[40px] px-3.5 rounded-sm bg-[#92400E] text-white text-label-sm font-label hover:opacity-90">Save Anyway</button>
              </div>
            </div>

            <form id="u24QS_Form" class="flex flex-col gap-3.5">
              <div class="pb-2 border-b border-light-outline-variant flex items-center justify-between gap-2">
                <h3 class="font-headline text-title-md text-light-on-surface">Review Details</h3>
                <span class="text-label-sm text-light-on-surface-variant">Masked phone (DEMO)</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">Person Name *</span>
                  <input id="u24QS_Person" type="text" required placeholder="e.g. Rajesh Agarwal (DEMO)" class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px]" />
                </label>
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">Company Name *</span>
                  <input id="u24QS_Company" type="text" required placeholder="e.g. StarFlex Pipe Industries (DEMO)" class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px]" />
                </label>
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">Designation</span>
                  <input id="u24QS_Desig" type="text" placeholder="e.g. Procurement Head" class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px]" />
                </label>
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">City *</span>
                  <input id="u24QS_City" type="text" required placeholder="e.g. Delhi NCR" class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px]" />
                </label>
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">Mobile *</span>
                  <input id="u24QS_Mobile" type="text" required placeholder="+91 98XXX XX412" class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px] tabular-nums" />
                </label>
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">WhatsApp</span>
                  <input id="u24QS_Whatsapp" type="text" placeholder="+91 98XXX XX412" class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px] tabular-nums" />
                </label>
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">Email</span>
                  <input id="u24QS_Email" type="email" placeholder="contact@company.demo" class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px]" />
                </label>
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">Website</span>
                  <input id="u24QS_Website" type="text" placeholder="www.company.demo" class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px]" />
                </label>
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">Address</span>
                  <input id="u24QS_Address" type="text" placeholder="Industrial Area / Plot No." class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px]" />
                </label>
                <label class="flex flex-col gap-1">
                  <span class="text-label-sm font-label text-light-on-surface-variant">GST Number (Optional • DEMO)</span>
                  <input id="u24QS_Gst" type="text" placeholder="Optional DEMO GST" class="min-h-[46px] rounded-sm border-light-outline-variant text-[16px]" />
                </label>
              </div>

              <div class="flex flex-col gap-1.5">
                <span class="text-label-sm font-label text-light-on-surface-variant">Material Interest</span>
                <div id="u24QS_MatChips" class="flex flex-wrap gap-1.5"></div>
              </div>

              <div class="p-3.5 rounded-sm bg-light-surface-container flex flex-col gap-2">
                <span class="text-label-md font-label text-light-on-surface">Relation Tag Selection *</span>
                <div id="u24QS_RelChips" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5"></div>
              </div>

              <label class="flex flex-col gap-1">
                <span class="text-label-sm font-label text-light-on-surface-variant">Notes</span>
                <textarea id="u24QS_Notes" rows="2" placeholder="Write meeting notes or material inquiry details..." class="rounded-sm border-light-outline-variant text-[16px]"></textarea>
              </label>

              <button type="submit" id="u24QS_SubmitBtn" class="u24-pressable w-full min-h-[48px] rounded-sm bg-brand-green text-white font-label text-label-lg hover:opacity-90 inline-flex items-center justify-center gap-2">
                ${window.u24Icon("check-circle-2", 18)}
                <span>Save Details</span>
              </button>
            </form>

            <!-- Save Success Screen DEMO -->
            <div id="u24QS_Success" hidden class="p-5 rounded-sm bg-brand-mint flex flex-col gap-3">
              <div class="flex items-center gap-2 text-brand-green font-headline text-title-lg">
                ${window.u24Icon("check-circle-2", 22)}
                <span>Company details saved (DEMO)</span>
              </div>
              <p id="u24QS_SuccessSummary" class="text-body-md text-light-on-surface"></p>
              <div class="flex flex-wrap gap-2 pt-1">
                <a id="u24QS_ViewCompanyBtn" href="${window.u24Url("/company-detail")}" class="u24-pressable min-h-[48px] px-4 rounded-sm bg-brand-green text-white font-label text-label-md inline-flex items-center justify-center gap-1.5">
                  <span>View Company</span>
                </a>
                <button type="button" id="u24QS_ScanAnotherBtn" class="u24-pressable min-h-[48px] px-4 rounded-sm bg-light-surface border border-light-outline-variant font-label text-label-md text-brand-green inline-flex items-center justify-center">
                  Scan Another Card
                </button>
                <a href="${window.u24Url("/meri-companies")}" class="min-h-[48px] px-4 rounded-sm bg-light-surface border border-light-outline-variant font-label text-label-md text-light-on-surface inline-flex items-center justify-center">
                  My Companies
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const qs = (id) => document.getElementById(id);

    function renderMatChips() {
      qs("u24QS_MatChips").innerHTML = SCANNER_MATERIALS.map((m) => {
        const active = scannerOverlayState.selectedMaterials.includes(m);
        return `<button type="button" data-qsm="${m}" class="px-3 py-1.5 min-h-[36px] rounded-sm border text-label-sm font-label ${active ? "bg-light-primary-container text-light-on-primary-container border-brand-green" : "bg-light-surface text-light-on-surface-variant border-light-outline-variant"}">${m}</button>`;
      }).join("");
      qs("u24QS_MatChips").querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          const mat = btn.getAttribute("data-qsm");
          const idx = scannerOverlayState.selectedMaterials.indexOf(mat);
          if (idx >= 0) scannerOverlayState.selectedMaterials.splice(idx, 1);
          else scannerOverlayState.selectedMaterials.push(mat);
          renderMatChips();
        });
      });
    }

    function renderRelChips() {
      qs("u24QS_RelChips").innerHTML = SCANNER_RELATIONS.map((rel) => {
        const active = scannerOverlayState.selectedRelations.includes(rel.key);
        return `<button type="button" data-qsr="${rel.key}" class="px-3 min-h-[44px] py-2 rounded-sm border text-left text-label-sm font-label flex items-center justify-between gap-2 ${active ? "bg-light-primary-container text-light-on-primary-container border-brand-green" : "bg-light-surface text-light-on-surface border-light-outline-variant hover:border-brand-green"}"><span>${rel.label}</span>${window.u24Icon(active ? "check-circle-2" : "plus-circle", 16)}</button>`;
      }).join("");
      qs("u24QS_RelChips").querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-qsr");
          const idx = scannerOverlayState.selectedRelations.indexOf(key);
          if (idx >= 0) {
            if (scannerOverlayState.selectedRelations.length > 1) scannerOverlayState.selectedRelations.splice(idx, 1);
          } else {
            scannerOverlayState.selectedRelations.push(key);
          }
          renderRelChips();
        });
      });
    }

    function syncPreview() {
      qs("u24QS_PrevCompany").textContent = qs("u24QS_Company").value || "Visiting Card Preview (DEMO)";
      qs("u24QS_PrevCity").textContent = (qs("u24QS_City").value || "City") + (qs("u24QS_Desig").value ? " • " + qs("u24QS_Desig").value : "");
      qs("u24QS_PrevPerson").textContent = qs("u24QS_Person").value || "Person Name";
      qs("u24QS_PrevMobile").textContent = qs("u24QS_Mobile").value || "+91 98XXX XX000";
    }

    function checkDup() {
      const match = window.u24Companies.findDuplicate(qs("u24QS_Mobile").value, qs("u24QS_Company").value);
      const warn = qs("u24QS_DupWarn");
      if (match && !scannerOverlayState.ignoreDupSave) {
        qs("u24QS_DupMeta").textContent = `${match.companyName} (${match.personName} • ${match.mobile})`;
        qs("u24QS_DupViewLink").href = window.u24Url("/company-detail?id=" + encodeURIComponent(match.id));
        warn.hidden = false;
      } else {
        warn.hidden = true;
      }
      return match;
    }

    function fillFromPreset(preset) {
      scannerOverlayState.ignoreDupSave = false;
      qs("u24QS_Person").value = preset.personName || "";
      qs("u24QS_Company").value = preset.companyName || "";
      qs("u24QS_Desig").value = preset.designation || "";
      qs("u24QS_City").value = preset.city || "";
      qs("u24QS_Mobile").value = preset.mobile || "";
      qs("u24QS_Whatsapp").value = preset.whatsapp || "";
      qs("u24QS_Email").value = preset.email || "";
      qs("u24QS_Website").value = preset.website || "";
      qs("u24QS_Address").value = preset.address || "";
      qs("u24QS_Gst").value = preset.gst || "";
      qs("u24QS_Notes").value = preset.notes || "";
      scannerOverlayState.selectedMaterials = (preset.materials || []).slice();
      scannerOverlayState.selectedRelations = (preset.relations && preset.relations.length) ? preset.relations.slice() : ["Buyer"];
      renderMatChips();
      renderRelChips();
      syncPreview();
      checkDup();
    }

    function runScan(presetIdx) {
      const presets = DATA.scannerPresetsDemo || [];
      const preset = presets[presetIdx] || presets[1] || {};
      const line = qs("u24QS_ScanLine");
      const pill = qs("u24QS_StatusPill");
      qs("u24QS_Success").hidden = true;
      qs("u24QS_Form").hidden = false;
      scannerOverlayState.ignoreDupSave = false;

      if (window.u24IsReducedMotion()) {
        fillFromPreset(preset);
        pill.textContent = "Scanned (DEMO)";
        return;
      }

      pill.textContent = "Scanning (DEMO OCR)...";
      pill.className = "px-2 py-0.5 rounded-sm bg-light-primary-container text-light-on-primary-container text-label-sm font-label";
      line.hidden = false;
      clearTimeout(scannerOverlayState.scanTimer);
      scannerOverlayState.scanTimer = setTimeout(() => {
        line.hidden = true;
        pill.textContent = "Scan Complete (DEMO)";
        fillFromPreset(preset);
      }, 900);
    }

    function resetManual() {
      clearTimeout(scannerOverlayState.scanTimer);
      qs("u24QS_ScanLine").hidden = true;
      qs("u24QS_StatusPill").textContent = "Manual Entry";
      qs("u24QS_StatusPill").className = "px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm font-label text-light-on-surface-variant";
      qs("u24QS_Success").hidden = true;
      qs("u24QS_Form").hidden = false;
      qs("u24QS_DupWarn").hidden = true;
      scannerOverlayState.ignoreDupSave = false;
      scannerOverlayState.uploadedDataUrl = "";
      qs("u24QS_UploadedSlot").hidden = true;
      qs("u24QS_UploadedSlot").innerHTML = "";
      qs("u24QS_CardPreview").hidden = false;
      ["u24QS_Person", "u24QS_Company", "u24QS_Desig", "u24QS_City", "u24QS_Mobile", "u24QS_Whatsapp", "u24QS_Email", "u24QS_Website", "u24QS_Address", "u24QS_Gst", "u24QS_Notes"].forEach((id) => {
        qs(id).value = "";
      });
      syncPreview();
      qs("u24QS_Person").focus();
    }

    function performSave() {
      const saved = window.u24Companies.add({
        personName: qs("u24QS_Person").value.trim(),
        companyName: qs("u24QS_Company").value.trim(),
        designation: qs("u24QS_Desig").value.trim(),
        city: qs("u24QS_City").value.trim(),
        mobile: qs("u24QS_Mobile").value.trim(),
        whatsapp: qs("u24QS_Whatsapp").value.trim() || qs("u24QS_Mobile").value.trim(),
        email: qs("u24QS_Email").value.trim(),
        website: qs("u24QS_Website").value.trim(),
        address: qs("u24QS_Address").value.trim(),
        gst: qs("u24QS_Gst").value.trim(),
        materials: scannerOverlayState.selectedMaterials.slice(),
        relations: scannerOverlayState.selectedRelations.slice(),
        notes: qs("u24QS_Notes").value.trim(),
        cardPhotoDataUrl: scannerOverlayState.uploadedDataUrl
      });
      qs("u24QS_DupWarn").hidden = true;
      qs("u24QS_Form").hidden = true;
      qs("u24QS_Success").hidden = false;
      qs("u24QS_SuccessSummary").textContent =
        `${saved.companyName} (${saved.personName} • ${saved.city}) saved to My Companies with tags: ${saved.relations.join(", ")} (DEMO).`;
      qs("u24QS_ViewCompanyBtn").href = window.u24Url("/company-detail?id=" + encodeURIComponent(saved.id));

      const totalEl = document.getElementById("scanTotalSavedNum");
      if (totalEl) totalEl.textContent = String(window.u24Companies.getAll().length);
      if (typeof window.slrRefreshAfterCompanySave === "function") {
        window.slrRefreshAfterCompanySave();
      }
      window.u24Toast("Company details saved (DEMO)");
    }

    // Bind presets once
    qs("u24QS_PresetsWrap").innerHTML = (DATA.scannerPresetsDemo || []).map((p, i) => `
      <button type="button" data-qsp="${i}" class="w-full text-left px-3 py-2 min-h-[40px] rounded-sm bg-light-surface border border-light-outline-variant hover:border-brand-green text-label-sm font-label text-light-on-surface flex items-center justify-between gap-2">
        <span class="truncate">${u24Esc(p.label)}</span>
        ${window.u24Icon("scan-line", 15, "text-brand-green shrink-0")}
      </button>
    `).join("");
    qs("u24QS_PresetsWrap").querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        scannerOverlayState.uploadedDataUrl = "";
        qs("u24QS_UploadedSlot").hidden = true;
        qs("u24QS_CardPreview").hidden = false;
        runScan(Number(btn.getAttribute("data-qsp")) || 0);
      });
    });

    qs("u24QS_CloseBtn").addEventListener("click", () => window.u24CloseScannerOverlay());
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) window.u24CloseScannerOverlay();
    });
    qs("u24QS_PhotoBtn").addEventListener("click", () => {
      scannerOverlayState.uploadedDataUrl = "";
      qs("u24QS_UploadedSlot").hidden = true;
      qs("u24QS_CardPreview").hidden = false;
      runScan(1);
    });
    qs("u24QS_GalleryBtn").addEventListener("click", () => qs("u24QS_FileInp").click());
    qs("u24QS_FileInp").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        scannerOverlayState.uploadedDataUrl = String(ev.target.result || "");
        const slot = qs("u24QS_UploadedSlot");
        slot.innerHTML = `<img src="${scannerOverlayState.uploadedDataUrl}" alt="Uploaded visiting card preview" class="w-full h-full object-contain bg-white rounded-sm" />`;
        slot.hidden = false;
        qs("u24QS_CardPreview").hidden = true;
        runScan(1);
      };
      reader.readAsDataURL(file);
    });
    qs("u24QS_ManualBtn").addEventListener("click", resetManual);
    qs("u24QS_ScanAnotherBtn").addEventListener("click", resetManual);
    qs("u24QS_SaveAnywayBtn").addEventListener("click", () => {
      scannerOverlayState.ignoreDupSave = true;
      qs("u24QS_DupWarn").hidden = true;
      if (qs("u24QS_Form").checkValidity()) {
        performSave();
      } else {
        qs("u24QS_Form").reportValidity();
      }
    });

    ["u24QS_Person", "u24QS_Company", "u24QS_Desig", "u24QS_City", "u24QS_Mobile"].forEach((id) => {
      qs(id).addEventListener("input", () => {
        scannerOverlayState.ignoreDupSave = false;
        syncPreview();
        checkDup();
      });
    });

    qs("u24QS_Form").addEventListener("submit", (e) => {
      e.preventDefault();
      performSave();
    });

    renderMatChips();
    renderRelChips();
    const defPreset = (DATA.scannerPresetsDemo || [])[1];
    if (defPreset) fillFromPreset(defPreset);

    return backdrop;
  }

  window.u24OpenScannerFromTrigger = function (triggerEl) {
    const backdrop = ensureScannerModal();
    const dialog = document.getElementById("u24QS_Dialog");
    clearTimeout(scannerOverlayState.closeTimer);
    scannerOverlayState.lastTrigger = triggerEl || document.activeElement;
    scannerOverlayState.isOpen = true;

    backdrop.classList.remove("is-closing", "is-open");
    backdrop.hidden = false;
    document.body.classList.add("u24-scroll-locked");

    if (dialog) {
      const dlgRect = dialog.getBoundingClientRect();
      const trgRect = triggerEl && typeof triggerEl.getBoundingClientRect === "function" ? triggerEl.getBoundingClientRect() : null;
      if (trgRect && trgRect.width > 0 && dlgRect.width > 0) {
        const ox = Math.max(12, Math.min(dlgRect.width - 12, (trgRect.left + trgRect.width / 2) - dlgRect.left));
        const oy = Math.max(12, Math.min(dlgRect.height - 12, (trgRect.top + trgRect.height / 2) - dlgRect.top));
        dialog.style.setProperty("--u24-scan-ox", Math.round(ox) + "px");
        dialog.style.setProperty("--u24-scan-oy", Math.round(oy) + "px");
      } else {
        dialog.style.setProperty("--u24-scan-ox", "50%");
        dialog.style.setProperty("--u24-scan-oy", "20%");
      }
    }

    if (window.u24IsReducedMotion()) {
      backdrop.classList.add("is-open");
      document.getElementById("u24QS_PhotoBtn")?.focus();
      return;
    }

    void backdrop.offsetWidth;
    requestAnimationFrame(() => {
      backdrop.classList.add("is-open");
      setTimeout(() => {
        if (scannerOverlayState.isOpen) document.getElementById("u24QS_PhotoBtn")?.focus();
      }, 60);
    });
  };

  window.u24CloseScannerOverlay = function () {
    const backdrop = document.getElementById("u24ScannerModal");
    if (!backdrop || backdrop.hidden) return;
    scannerOverlayState.isOpen = false;
    clearTimeout(scannerOverlayState.closeTimer);
    document.body.classList.remove("u24-scroll-locked");

    const dialog = document.getElementById("u24QS_Dialog");
    if (dialog && scannerOverlayState.lastTrigger && typeof scannerOverlayState.lastTrigger.getBoundingClientRect === "function") {
      const dlgRect = dialog.getBoundingClientRect();
      const trgRect = scannerOverlayState.lastTrigger.getBoundingClientRect();
      if (trgRect.width > 0 && dlgRect.width > 0) {
        const ox = Math.max(12, Math.min(dlgRect.width - 12, (trgRect.left + trgRect.width / 2) - dlgRect.left));
        const oy = Math.max(12, Math.min(dlgRect.height - 12, (trgRect.top + trgRect.height / 2) - dlgRect.top));
        dialog.style.setProperty("--u24-scan-ox", Math.round(ox) + "px");
        dialog.style.setProperty("--u24-scan-oy", Math.round(oy) + "px");
      }
    }

    if (window.u24IsReducedMotion()) {
      backdrop.classList.remove("is-open", "is-closing");
      backdrop.hidden = true;
      if (scannerOverlayState.lastTrigger && typeof scannerOverlayState.lastTrigger.focus === "function") {
        scannerOverlayState.lastTrigger.focus();
      }
      return;
    }

    backdrop.classList.remove("is-open");
    backdrop.classList.add("is-closing");
    scannerOverlayState.closeTimer = setTimeout(() => {
      backdrop.hidden = true;
      backdrop.classList.remove("is-closing");
      if (scannerOverlayState.lastTrigger && typeof scannerOverlayState.lastTrigger.focus === "function") {
        scannerOverlayState.lastTrigger.focus();
      }
    }, 185);
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderFullPageLoader();
    renderHeader();
    renderFooter();
    renderBottomNav();
    ensureSearchOverlay();
    bindGlobalModalObserver();
    window.u24InitAccordions();
  });

  document.addEventListener("keydown", (e) => {
    const scanModal = document.getElementById("u24ScannerModal");
    if (e.key === "Escape" && scanModal && !scanModal.hidden) {
      e.preventDefault();
      window.u24CloseScannerOverlay();
      return;
    }
    const overlay = document.getElementById("u24-search-overlay");
    if (e.key === "Escape" && overlay && !overlay.hidden) {
      e.preventDefault();
      window.u24CloseSearchOverlay();
      return;
    }
    if (e.key === "Escape") {
      const openBackdrop = Array.from(document.querySelectorAll(".u24-modal-backdrop:not([hidden])")).pop();
      if (openBackdrop) {
        e.preventDefault();
        if (openBackdrop.id === "slrModalBackdrop" && typeof window.slrAnimateCloseModal === "function") {
          window.slrAnimateCloseModal();
        } else {
          window.u24CloseModal(openBackdrop);
        }
        return;
      }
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
