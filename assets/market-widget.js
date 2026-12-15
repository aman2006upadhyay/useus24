/* ==========================================================================
   Shared Market Watch Table + Filters + Pagination + Empty-State Fallback
   ========================================================================== */
window.u24InitMarketWatch = function (opts) {
  const DATA = window.USEUS24_DATA;
  const container = document.getElementById(opts.containerId);
  const marketSectionEl = document.getElementById(opts.sectionId);
  const fallbackEl = document.getElementById(opts.emptyFallbackId);
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const state = {
    query: opts.initialQuery || params.get("q") || "",
    category: opts.initialCategory || params.get("cat") || "All",
    city: opts.initialCity || params.get("city") || "All",
    sort: "default",
    page: 1,
    pageSize: opts.pageSize || 6
  };

  function getRows() {
    if (window.u24IsEmptyMarketDemo()) return [];
    let rows = DATA.products.slice();
    if (state.category !== "All") {
      rows = rows.filter((p) => p.category.toLowerCase() === state.category.toLowerCase());
    }
    if (state.city !== "All") {
      rows = rows.filter((p) => p.city.toLowerCase() === state.city.toLowerCase());
    }
    if (state.query.trim()) {
      const q = state.query.trim().toLowerCase();
      rows = rows.filter((p) => {
        const sup = window.u24GetSupplier(p.supplierId);
        return (
          p.name.toLowerCase().includes(q) ||
          p.grade.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          sup.name.toLowerCase().includes(q)
        );
      });
    }
    if (state.sort === "price_asc") rows.sort((a, b) => a.pricePerKg - b.pricePerKg);
    if (state.sort === "price_desc") rows.sort((a, b) => b.pricePerKg - a.pricePerKg);
    if (state.sort === "change_desc") rows.sort((a, b) => b.changePct - a.changePct);
    return rows;
  }

  function render() {
    const allRows = getRows();

    if (window.u24IsEmptyMarketDemo()) {
      if (marketSectionEl) marketSectionEl.hidden = true;
      if (fallbackEl) {
        fallbackEl.hidden = false;
        if (typeof opts.onEmpty === "function") opts.onEmpty();
      }
      return;
    }

    if (marketSectionEl) marketSectionEl.hidden = false;
    if (fallbackEl) fallbackEl.hidden = true;

    const totalPages = Math.max(1, Math.ceil(allRows.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;
    const start = (state.page - 1) * state.pageSize;
    const rows = allRows.slice(start, start + state.pageSize);

    const controlsHtml = `
      <div class="p-3.5 rounded-lg bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-2 mb-4">
        <span class="text-body-sm text-light-on-surface"><strong>Prices are samples</strong> — verified price on request.</span>
        <span class="px-2 py-0.5 rounded-full bg-light-surface border border-light-outline-variant text-label-sm text-light-on-surface-variant">SAMPLE DATA</span>
      </div>
      <div class="p-3 rounded-lg bg-light-surface border border-light-outline-variant flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex flex-wrap items-center gap-2 flex-1">
          <input type="search" id="${opts.containerId}-q" value="${state.query.replace(/"/g, "&quot;")}" placeholder="Filter material, grade, supplier..." class="flex-1 min-w-[200px] rounded-md border-light-outline-variant text-body-md" />
          <select id="${opts.containerId}-cat" class="rounded-md border-light-outline-variant text-body-md">
            <option value="All">All Categories</option>
            ${DATA.categories.map((c) => `<option value="${c}" ${state.category === c ? "selected" : ""}>${c}</option>`).join("")}
          </select>
          <select id="${opts.containerId}-city" class="rounded-md border-light-outline-variant text-body-md">
            <option value="All">All Cities</option>
            ${DATA.cities.map((c) => `<option value="${c}" ${state.city === c ? "selected" : ""}>${c}</option>`).join("")}
          </select>
          <select id="${opts.containerId}-sort" class="rounded-md border-light-outline-variant text-body-md">
            <option value="default" ${state.sort === "default" ? "selected" : ""}>Sort: Default</option>
            <option value="price_asc" ${state.sort === "price_asc" ? "selected" : ""}>Price: Low to High</option>
            <option value="price_desc" ${state.sort === "price_desc" ? "selected" : ""}>Price: High to Low</option>
            <option value="change_desc" ${state.sort === "change_desc" ? "selected" : ""}>24h Change</option>
          </select>
        </div>
        <button type="button" id="${opts.containerId}-reset" class="px-3.5 py-2 rounded-md border border-light-outline-variant text-label-md text-light-on-surface hover:bg-light-surface-container-low">Reset</button>
      </div>
    `;

    let bodyHtml = "";
    if (allRows.length === 0) {
      bodyHtml = `
        <div class="p-6 rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-4">
          <div class="flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-4 min-w-0">
              <img src="${window.u24Asset("assets/images/search-empty.jpg")}" alt="Search raw material warehouse stock" class="w-20 h-20 object-contain bg-white rounded-md border border-light-outline-variant p-1 shrink-0" />
              <h3 class="font-headline text-title-lg text-light-on-surface">No matching rates — Verified Top Suppliers</h3>
            </div>
            <button type="button" id="${opts.containerId}-empty-reset" class="px-4 py-2 rounded-md bg-light-primary text-light-on-primary text-label-md">Show All Rates</button>
          </div>
          <div id="${opts.containerId}-inline-suppliers" class="grid grid-cols-1 md:grid-cols-3 gap-4"></div>
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="hidden md:block rounded-lg bg-light-surface border border-light-outline-variant overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead class="bg-light-surface-container-low border-b border-light-outline-variant text-label-md text-light-on-surface-variant uppercase">
              <tr>
                <th class="px-3 py-3">Product</th>
                <th class="px-3 py-3">Category</th>
                <th class="px-3 py-3">Price / kg</th>
                <th class="px-3 py-3">Change</th>
                <th class="px-3 py-3">High</th>
                <th class="px-3 py-3">Low</th>
                <th class="px-3 py-3">Supplier</th>
                <th class="px-3 py-3">City</th>
                <th class="px-3 py-3">Action</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-light-outline-variant text-body-md">
              ${rows.map((p) => {
                const sup = window.u24GetSupplier(p.supplierId);
                const isUp = p.changePct >= 0;
                const sign = p.changePct > 0 ? "+" : "";
                const prodUrl = window.u24Url("/product?id=" + encodeURIComponent(p.id));
                const bookUrl = window.u24Url("/book?id=" + encodeURIComponent(p.id));
                const supUrl = window.u24Url("/supplier?id=" + encodeURIComponent(sup.id));
                return `
                  <tr class="hover:bg-light-surface-container-low">
                    <td class="px-3 py-3">
                      <a href="${prodUrl}" class="font-title font-label text-light-on-surface hover:text-light-primary">${p.name}</a>
                      <div class="text-body-sm text-light-on-surface-variant">${p.grade}</div>
                    </td>
                    <td class="px-3 py-3">${p.category}</td>
                    <td class="px-3 py-3 tabular-nums whitespace-nowrap">
                      <strong class="text-light-on-surface">${window.u24FormatINR(p.pricePerKg)}</strong>
                      <span class="ml-1 px-1.5 py-0.5 rounded-full bg-light-surface-container text-label-sm text-light-on-surface-variant">SAMPLE</span>
                    </td>
                    <td class="px-3 py-3 tabular-nums whitespace-nowrap">
                      <span class="px-2 py-0.5 rounded-full text-label-sm ${isUp ? "bg-light-primary-container text-light-on-primary-container" : "bg-light-error-container text-light-on-error-container"}">${sign}${p.changePct.toFixed(2)}%</span>
                    </td>
                    <td class="px-3 py-3 tabular-nums">${window.u24FormatINR(p.high)}</td>
                    <td class="px-3 py-3 tabular-nums">${window.u24FormatINR(p.low)}</td>
                    <td class="px-3 py-3"><a href="${supUrl}" class="text-light-primary hover:underline font-label">${sup.name}</a></td>
                    <td class="px-3 py-3">${p.city}</td>
                    <td class="px-3 py-3 whitespace-nowrap">
                      <div class="flex items-center gap-1.5">
                        <button type="button" data-fav-btn="${p.id}" onclick="window.u24Favs.toggle('${p.id}')" aria-label="Save to favourites" class="w-7 h-7 rounded-md border flex items-center justify-center">
                          <span class="material-symbols-outlined text-body-md" aria-hidden="true">favorite</span>
                        </button>
                        <button type="button" onclick="window.u24Basket.add('${p.id}')" class="px-2.5 py-1 rounded-md border border-light-outline-variant text-label-sm text-light-on-surface hover:border-brand-green">+ Basket</button>
                        <a href="${prodUrl}" class="px-3 py-1 rounded-md bg-light-primary text-light-on-primary text-label-sm">Buy</a>
                        <a href="${bookUrl}" class="px-3 py-1 rounded-md border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-light-surface-container">Book</a>
                      </div>
                    </td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>

        <div class="md:hidden flex flex-col gap-3">
          ${rows.map((p) => {
            const sup = window.u24GetSupplier(p.supplierId);
            const isUp = p.changePct >= 0;
            const sign = p.changePct > 0 ? "+" : "";
            const prodUrl = window.u24Url("/product?id=" + encodeURIComponent(p.id));
            const bookUrl = window.u24Url("/book?id=" + encodeURIComponent(p.id));
            const supUrl = window.u24Url("/supplier?id=" + encodeURIComponent(sup.id));
            return `
              <div class="p-4 rounded-lg bg-light-surface border border-light-outline-variant flex flex-col gap-3">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <a href="${prodUrl}" class="font-title text-title-md text-light-on-surface">${p.name}</a>
                    <p class="text-body-sm text-light-on-surface-variant">${p.category} • ${p.city}</p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <span class="px-2 py-0.5 rounded-full text-label-sm ${isUp ? "bg-light-primary-container text-light-on-primary-container" : "bg-light-error-container text-light-on-error-container"}">${sign}${p.changePct.toFixed(2)}%</span>
                    <button type="button" data-fav-btn="${p.id}" onclick="window.u24Favs.toggle('${p.id}')" aria-label="Save to favourites" class="w-8 h-8 rounded-md border flex items-center justify-center">
                      <span class="material-symbols-outlined text-title-md" aria-hidden="true">favorite</span>
                    </button>
                  </div>
                </div>
                <div class="p-3 rounded-md bg-light-surface-container-low grid grid-cols-2 gap-2 text-body-sm">
                  <div><strong class="tabular-nums">${window.u24FormatINR(p.pricePerKg)}/kg</strong> <span class="text-label-sm">SAMPLE</span></div>
                  <div class="text-right tabular-nums">${window.u24FormatINR(p.low)} – ${window.u24FormatINR(p.high)}</div>
                  <div class="col-span-2"><a href="${supUrl}" class="text-light-primary font-label">${sup.name}</a> • Verified GST</div>
                </div>
                <div class="grid grid-cols-3 gap-2">
                  <button type="button" onclick="window.u24Basket.add('${p.id}')" class="px-2 py-2 rounded-md border border-light-outline-variant text-center text-label-sm text-light-on-surface hover:border-brand-green">+ Basket</button>
                  <a href="${prodUrl}" class="px-2 py-2 rounded-md bg-light-primary text-light-on-primary text-center text-label-sm">Buy Now</a>
                  <a href="${bookUrl}" class="px-2 py-2 rounded-md border border-light-outline-variant text-center text-label-sm">Book 10%</a>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }

    let paginationHtml = "";
    if (allRows.length > state.pageSize) {
      paginationHtml = `
        <div class="flex items-center justify-center gap-2 mt-5 flex-wrap" aria-label="Pagination">
          <button type="button" class="page-btn px-3 py-1.5 rounded-md border border-light-outline-variant text-label-md disabled:opacity-40" data-page="${state.page - 1}" ${state.page <= 1 ? "disabled" : ""}>Prev</button>
          ${Array.from({ length: totalPages }, (_, i) => i + 1).map((pg) => `
            <button type="button" class="page-btn px-3 py-1.5 rounded-md border text-label-md ${pg === state.page ? "bg-light-primary text-light-on-primary border-light-primary" : "border-light-outline-variant bg-light-surface"}" data-page="${pg}">${pg}</button>
          `).join("")}
          <button type="button" class="page-btn px-3 py-1.5 rounded-md border border-light-outline-variant text-label-md disabled:opacity-40" data-page="${state.page + 1}" ${state.page >= totalPages ? "disabled" : ""}>Next</button>
        </div>
      `;
    }

    container.innerHTML = controlsHtml + bodyHtml + paginationHtml;

    const qInput = document.getElementById(`${opts.containerId}-q`);
    const catSelect = document.getElementById(`${opts.containerId}-cat`);
    const citySelect = document.getElementById(`${opts.containerId}-city`);
    const sortSelect = document.getElementById(`${opts.containerId}-sort`);
    const resetBtn = document.getElementById(`${opts.containerId}-reset`);
    const emptyResetBtn = document.getElementById(`${opts.containerId}-empty-reset`);

    if (qInput) {
      qInput.addEventListener("input", (e) => {
        state.query = e.target.value;
        state.page = 1;
        render();
        const fresh = document.getElementById(`${opts.containerId}-q`);
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(fresh.value.length, fresh.value.length);
        }
      });
    }
    if (catSelect) catSelect.addEventListener("change", (e) => { state.category = e.target.value; state.page = 1; render(); });
    if (citySelect) citySelect.addEventListener("change", (e) => { state.city = e.target.value; state.page = 1; render(); });
    if (sortSelect) sortSelect.addEventListener("change", (e) => { state.sort = e.target.value; state.page = 1; render(); });
    const doReset = () => { state.query = ""; state.category = "All"; state.city = "All"; state.sort = "default"; state.page = 1; render(); };
    if (resetBtn) resetBtn.addEventListener("click", doReset);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", doReset);

    if (allRows.length === 0) {
      window.u24RenderSuppliersGrid(`${opts.containerId}-inline-suppliers`);
    }

    container.querySelectorAll(".page-btn[data-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = Number(btn.getAttribute("data-page"));
        if (next >= 1 && next <= totalPages) {
          state.page = next;
          render();
        }
      });
    });

    if (window.u24SyncBadges) window.u24SyncBadges();
  }

  render();
};
