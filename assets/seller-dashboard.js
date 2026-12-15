/* ==========================================================================
   Useus24 Seller Dashboard Controller (DEMO / SAMPLE Frontend UI Only)
   Design: White #FFFFFF surfaces on #F4F5F8 canvas, 1px #E5E7EB dividers,
   zero cards inside cards, Lucide 1.75px icons, action-only micro-transitions.
   ========================================================================== */
(function () {
  const DATA = window.USEUS24_DATA;
  const SEED = DATA && DATA.sellerDashboardDemo;
  if (!SEED) return;

  const STAGES = ["New Lead", "Contacted", "Quote Sent", "Negotiation", "Won", "Lost"];
  const MAIN_STAGES = ["New Lead", "Contacted", "Quote Sent", "Negotiation", "Won"];
  const icon = (name, sz, cls) => (window.u24Icon ? window.u24Icon(name, sz || 16, cls || "") : "");

  const state = {
    activeTab: "overview",
    chartRange: "12M",
    selectedMonthIdx: 11,
    wonExtraProfit: 0,
    wonExtraSales: 0,
    deals: JSON.parse(JSON.stringify(SEED.pipelineDeals || [])),
    events: JSON.parse(JSON.stringify(SEED.scheduleEvents || [])),
    financeOrders: JSON.parse(JSON.stringify(SEED.financeOrders || [])),
    credit: JSON.parse(JSON.stringify(SEED.creditWallet || {})),
    pipeSearch: "",
    pipeMat: "All",
    pipeCity: "All",
    pipeStageFilter: "All",
    custSearch: "",
    custRelFilter: "All",
    scheduleView: "month",
    selectedDate: "2026-12-15",
    dragDealId: null
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatINR(num) {
    return "₹" + Math.round(Number(num) || 0).toLocaleString("en-IN");
  }

  function compactINR(num) {
    const n = Number(num) || 0;
    if (n >= 100000) return "₹" + (n / 100000).toFixed(2) + "L";
    if (n >= 1000) return "₹" + (n / 1000).toFixed(1) + "k";
    return "₹" + Math.round(n);
  }

  function showToast(msg) {
    const el = document.getElementById("slrToastBanner");
    const txt = document.getElementById("slrToastMsg");
    if (!el || !txt) return;
    txt.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => { el.hidden = true; }, 3800);
  }

  function totalCredits() {
    const c = state.credit;
    return (c.free?.balance || 0) + (c.subscription?.balance || 0) + (c.topup?.balance || 0);
  }

  function syncHeaderCredit() {
    const total = totalCredits();
    const hEl = document.getElementById("slrHeaderCreditVal");
    const dot = document.getElementById("slrCreditWarnDot");
    if (hEl) hEl.textContent = String(total);
    if (dot) dot.hidden = !(state.credit.expiringSoonCount > 0);
  }

  function getMetrics() {
    const openDeals = state.deals.filter((d) => d.stage !== "Won" && d.stage !== "Lost");
    const wonDeals = state.deals.filter((d) => d.stage === "Won");
    const lostDeals = state.deals.filter((d) => d.stage === "Lost");
    const openValue = openDeals.reduce((s, d) => s + d.amountSample, 0);
    const weightedValue = openDeals.reduce((s, d) => s + (d.amountSample * d.probability) / 100, 0);
    const closingSoonCount = openDeals.filter((d) => d.closingInDays > 0 && d.closingInDays <= 14).length;

    const base = SEED.kpisBase;
    const profitRs = base.profitRs + state.wonExtraProfit;
    const salesRs = base.salesRs + state.wonExtraSales;
    const winRatePct = Math.min(99, Math.max(15, base.winRatePct + (wonDeals.length - 2) * 3 - (lostDeals.length - 1) * 4));
    const marginPct = salesRs > 0 ? ((profitRs / salesRs) * 100).toFixed(1) : "0.0";

    const overdueOrders = state.financeOrders.filter((o) => o.status === "Overdue" || o.status === "Pending");
    const pendingTotal = overdueOrders.reduce((s, o) => s + (o.pendingRs || 0), 0);

    return {
      openDeals,
      wonDeals,
      lostDeals,
      openValue,
      weightedValue,
      closingSoonCount,
      profitRs,
      salesRs,
      winRatePct,
      marginPct,
      pendingTotal,
      pendingCount: overdueOrders.length,
      credits: totalCredits()
    };
  }

  function slideTabPill(tabName) {
    const btns = Array.from(document.querySelectorAll("#slrTabsNav .slr-tab-btn"));
    const pill = document.getElementById("slrTabPill");
    const targetBtn = btns.find((b) => b.getAttribute("data-slr-tab") === tabName);
    btns.forEach((b) => {
      const isActive = b === targetBtn;
      b.className = "slr-tab-btn relative z-10 px-3 sm:px-3.5 py-1.5 rounded-full text-label-md whitespace-nowrap transition-colors " +
        (isActive ? "font-label text-light-on-primary-container" : "text-light-on-surface-variant hover:text-light-on-surface");
    });
    if (pill && targetBtn) {
      pill.style.width = targetBtn.offsetWidth + "px";
      pill.style.transform = `translateX(${Math.max(0, targetBtn.offsetLeft - 4)}px)`;
    }

    document.querySelectorAll("#slr-bottom-nav .slr-bnav-btn").forEach((b) => {
      const k = b.getAttribute("data-slr-bnav");
      if (k === "scanner") return;
      const active = k === tabName || (k === "account" && tabName === "credit");
      b.className = "slr-bnav-btn flex flex-col items-center justify-center min-h-[56px] gap-0.5 text-label-sm " +
        (active ? "text-brand-green font-label" : "text-light-on-surface-variant");
    });
  }

  const TAB_ORDER = ["overview", "pipeline", "customers", "schedule", "profit", "credit", "scanner"];
  window.slrSwitchTab = function (tabName) {
    const prevIdx = TAB_ORDER.indexOf(state.activeTab || "overview");
    const nextIdx = TAB_ORDER.indexOf(tabName);
    const dir = (prevIdx >= 0 && nextIdx >= 0 && nextIdx < prevIdx) ? -1 : 1;
    state.activeTab = tabName;
    document.querySelectorAll(".slr-tab-panel").forEach((sec) => {
      sec.hidden = sec.id !== "tab-" + tabName;
      sec.classList.remove("is-entering");
    });
    const activeSec = document.getElementById("tab-" + tabName);
    if (activeSec) {
      renderActiveTab(tabName);
      activeSec.hidden = false;
      if (!(window.u24IsReducedMotion && window.u24IsReducedMotion())) {
        activeSec.style.setProperty("--u24-tab-dx", (dir * 8) + "px");
        void activeSec.offsetWidth;
        activeSec.classList.add("is-entering");
      }
    }
    slideTabPill(tabName);
    window.scrollTo({ top: 0, behavior: window.u24IsReducedMotion && window.u24IsReducedMotion() ? "auto" : "smooth" });
  };

  function renderActiveTab(tabName) {
    if (tabName === "overview") renderOverview();
    else if (tabName === "pipeline") renderPipeline();
    else if (tabName === "customers") renderCustomers();
    else if (tabName === "schedule") renderSchedule();
    else if (tabName === "profit") renderProfit();
    else if (tabName === "credit") renderCredit();
    else if (tabName === "scanner") renderScanner();
  }

  /* ========================================================================
     TAB 1: OVERVIEW (One Surface per Section, Clean 1px Dividers, Direct Values)
     ======================================================================== */
  function renderOverview() {
    const el = document.getElementById("tab-overview");
    if (!el) return;
    const m = getMetrics();
    const chartData = getChartSeries(state.chartRange);
    const maxProfit = Math.max(...chartData.map((p) => p.profitRs), 1);
    const avgProfit = Math.round(chartData.reduce((s, p) => s + p.profitRs, 0) / chartData.length);
    const selPt = chartData[Math.min(state.selectedMonthIdx, chartData.length - 1)] || chartData[chartData.length - 1];

    const stageShades = {
      "New Lead": "#DCFCE7",
      "Contacted": "#BBF7D0",
      "Quote Sent": "#86EFAC",
      "Negotiation": "#4ADE80",
      "Won": "#16A34A"
    };
    const stageRows = MAIN_STAGES.map((st) => {
      const list = state.deals.filter((d) => d.stage === st);
      const val = list.reduce((s, d) => s + d.amountSample, 0);
      return { stage: st, count: list.length, val, color: stageShades[st] };
    });
    const totalStageVal = stageRows.reduce((s, r) => s + r.val, 0) || 1;

    const hotDeals = m.openDeals.slice().sort((a, b) => b.amountSample - a.amountSample).slice(0, 4);
    const todayTasks = state.events.filter((e) => e.date === "2026-12-15" && e.type !== "Delivery" && !e.done);
    const overdueTasks = state.events.filter((e) => e.overdue && !e.done);
    const todayDeliveries = state.events.filter((e) => e.date === "2026-12-15" && e.type === "Delivery" && !e.done);

    el.innerHTML = `
      <!-- Heading + Primary Actions -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-col gap-0.5">
          <div class="flex flex-wrap items-center gap-2">
            <h1 class="font-headline text-headline-lg-mobile sm:text-headline-lg text-light-on-surface">Seller Overview — Profit &amp; Pipeline</h1>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface border border-light-outline-variant text-light-on-surface-variant text-label-sm font-label">SAMPLE / DEMO</span>
          </div>
          <p class="text-body-sm text-light-on-surface-variant">Monthly net profit, pipeline, and today's follow-ups at a glance • All figures are demonstration placeholders.</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="window.slrOpenAddDealModal()" class="u24-pressable min-h-[42px] px-4 rounded-sm bg-brand-green text-white font-label text-label-md inline-flex items-center gap-1.5 hover:opacity-90">
            ${icon("plus", 17)}
            <span>Add Deal</span>
          </button>
          <button type="button" onclick="window.slrSwitchTab('pipeline')" class="min-h-[42px] px-4 rounded-sm bg-light-surface border border-light-outline-variant font-label text-label-md text-light-on-surface hover:border-brand-green">Open Kanban Pipeline</button>
        </div>
      </div>

      <!-- ONE Single KPI Surface Divided by 1px #E5E7EB Lines (Profit First) -->
      <section aria-label="Seller Key Metrics" class="u24-surface overflow-hidden grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y md:divide-y-0 lg:divide-x divide-light-outline-variant">
        <button type="button" onclick="window.slrSwitchTab('profit')" class="p-4 bg-brand-mint text-left flex flex-col justify-between gap-1 hover:bg-light-primary-container/50">
          <div class="flex items-center justify-between gap-1">
            <span class="text-label-sm font-label text-brand-green">Profit This Month</span>
            <span class="text-[10px] font-label text-light-on-surface-variant">SAMPLE</span>
          </div>
          <p class="font-headline text-headline-md text-brand-green tabular-nums">${formatINR(m.profitRs)}</p>
          <p class="text-label-sm text-brand-green font-label">+${SEED.kpisBase.profitDeltaPct}% vs Nov • ${m.marginPct}%</p>
        </button>

        <button type="button" onclick="window.slrSwitchTab('profit')" class="p-4 text-left flex flex-col justify-between gap-1 hover:bg-light-surface-container/60">
          <div class="flex items-center justify-between gap-1">
            <span class="text-label-sm text-light-on-surface-variant font-label">Sales This Month</span>
            <span class="text-[10px] font-label text-light-on-surface-variant">SAMPLE</span>
          </div>
          <p class="font-headline text-headline-md text-light-on-surface tabular-nums">${formatINR(m.salesRs)}</p>
          <p class="text-label-sm text-light-on-surface-variant">${SEED.kpisBase.salesOrdersCount} orders dispatched</p>
        </button>

        <button type="button" onclick="window.slrSwitchTab('pipeline')" class="p-4 text-left flex flex-col justify-between gap-1 hover:bg-light-surface-container/60">
          <div class="flex items-center justify-between gap-1">
            <span class="text-label-sm text-light-on-surface-variant font-label">Open Deals</span>
            <span class="text-[10px] font-label text-light-on-surface-variant">SAMPLE</span>
          </div>
          <p class="font-headline text-headline-md text-light-on-surface tabular-nums">${m.openDeals.length} Deals</p>
          <p class="text-label-sm text-brand-green font-label tabular-nums">${formatINR(m.openValue)}</p>
        </button>

        <div class="p-4 flex flex-col justify-between gap-1">
          <div class="flex items-center justify-between gap-1">
            <span class="text-label-sm text-light-on-surface-variant font-label">Win Rate</span>
            <span class="text-[10px] font-label text-light-on-surface-variant">DEMO</span>
          </div>
          <p class="font-headline text-headline-md text-brand-green tabular-nums">${m.winRatePct}%</p>
          <p class="text-label-sm text-light-on-surface-variant">${m.wonDeals.length} Won • ${m.lostDeals.length} Lost</p>
        </div>

        <button type="button" onclick="window.slrSwitchTab('profit')" class="p-4 text-left flex flex-col justify-between gap-1 hover:bg-light-surface-container/60">
          <div class="flex items-center justify-between gap-1">
            <span class="text-label-sm font-label text-[#92400E]">Pending Payment</span>
            <span class="text-[10px] font-label text-light-on-surface-variant">SAMPLE</span>
          </div>
          <p class="font-headline text-headline-md text-brand-red tabular-nums">${formatINR(m.pendingTotal)}</p>
          <p class="text-label-sm text-light-on-surface-variant">${m.pendingCount} invoices due</p>
        </button>

        <button type="button" onclick="window.slrSwitchTab('credit')" class="p-4 text-left flex flex-col justify-between gap-1 hover:bg-light-surface-container/60">
          <div class="flex items-center justify-between gap-1">
            <span class="text-label-sm text-light-on-surface-variant font-label">Credit Balance</span>
            <span class="text-[10px] font-label text-light-on-surface-variant">EXAMPLE</span>
          </div>
          <p class="font-headline text-headline-md text-brand-green tabular-nums">${m.credits} Credits</p>
          <p class="text-label-sm text-[#92400E] font-label">${state.credit.expiringSoonCount} exp ${state.credit.free.expiry}</p>
        </button>
      </section>

      <!-- Today Strip (ONE Flat Card Divided Cleanly, Line Icons) -->
      <section aria-label="Today action summary" class="u24-surface overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-light-outline-variant">
        <button type="button" onclick="window.slrSwitchTab('schedule')" class="p-3.5 text-left flex items-center gap-3 hover:bg-light-surface-container/60">
          <span class="w-9 h-9 rounded-sm bg-brand-mint text-brand-green flex items-center justify-center shrink-0">${icon("calendar", 18)}</span>
          <div class="min-w-0">
            <p class="font-title text-label-lg text-light-on-surface">Today's Follow-ups (${todayTasks.length})</p>
            <p class="text-label-sm text-light-on-surface-variant truncate">${todayTasks[0] ? esc(todayTasks[0].company) : "All clear today"}</p>
          </div>
        </button>

        <button type="button" onclick="window.slrSwitchTab('schedule')" class="p-3.5 text-left flex items-center gap-3 hover:bg-light-surface-container/60">
          <span class="w-9 h-9 rounded-sm bg-light-error-container text-brand-red flex items-center justify-center shrink-0">${icon("alert-triangle", 18)}</span>
          <div class="min-w-0">
            <p class="font-title text-label-lg text-brand-red">Overdue Follow-up (${overdueTasks.length})</p>
            <p class="text-label-sm text-light-on-surface-variant truncate">${overdueTasks[0] ? esc(overdueTasks[0].title) : "No overdue items"}</p>
          </div>
        </button>

        <button type="button" onclick="window.slrSwitchTab('schedule')" class="p-3.5 text-left flex items-center gap-3 hover:bg-light-surface-container/60">
          <span class="w-9 h-9 rounded-sm bg-light-primary-container text-brand-green flex items-center justify-center shrink-0">${icon("truck", 18)}</span>
          <div class="min-w-0">
            <p class="font-title text-label-lg text-light-on-surface">Today's Deliveries (${todayDeliveries.length})</p>
            <p class="text-label-sm text-light-on-surface-variant truncate">${todayDeliveries[0] ? esc(todayDeliveries[0].title) : "Check dispatch calendar"}</p>
          </div>
        </button>

        <button type="button" onclick="window.slrSwitchTab('credit')" class="p-3.5 bg-[#FEF3C7]/45 text-left flex items-center gap-3 hover:bg-[#FEF3C7]/70">
          <span class="w-9 h-9 rounded-sm bg-[#FEF3C7] text-[#92400E] flex items-center justify-center shrink-0">${icon("clock", 18)}</span>
          <div class="min-w-0">
            <p class="font-title text-label-lg text-[#92400E]">Expiry Soon</p>
            <p class="text-label-sm text-[#92400E] truncate">${state.credit.expiringSoonCount} credits in ${state.credit.expiringSoonDays}d (EXAMPLE)</p>
          </div>
        </button>
      </section>

      <!-- Monthly Net Profit Chart Card (Static Direct Load, Animates Only on Toggle Click) -->
      <section class="u24-surface p-5 sm:p-6 flex flex-col gap-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex flex-col gap-0.5">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="font-headline text-title-lg text-light-on-surface">Monthly Net Profit Trend</h2>
              <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-label">SAMPLE DATA</span>
            </div>
            <p class="text-body-sm text-light-on-surface-variant">Monthly Avg: <strong class="text-light-on-surface tabular-nums">${formatINR(avgProfit)}/mo</strong> (dashed line) • Hover or tap bar for details</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div id="slrChartTooltip" class="px-3 py-1.5 rounded-sm bg-brand-mint border border-light-outline-variant text-label-md text-light-on-surface tabular-nums">
              <strong>${selPt.m} 2026:</strong> <span class="text-brand-green font-label">${formatINR(selPt.profitRs)}</span> SAMPLE • ${selPt.marginPct}%
            </div>
            <div class="inline-flex p-1 rounded-sm bg-light-surface-container border border-light-outline-variant" role="group" aria-label="Profit chart range">
              ${["6M", "12M", "All"].map((r) => `
                <button type="button" onclick="window.slrSetChartRange('${r}')" class="px-3 py-1 rounded-sm text-label-md font-label ${state.chartRange === r ? "bg-brand-green text-white" : "text-light-on-surface-variant hover:text-light-on-surface"}">${r}</button>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="relative pt-4 pb-1">
          <div class="relative h-56 flex items-end justify-between gap-1.5 sm:gap-3 px-2 border-b border-light-outline-variant">
            <div class="pointer-events-none absolute left-0 right-0 border-t-2 border-dashed border-brand-amber z-10 flex justify-end" style="bottom: ${Math.min(92, Math.max(8, Math.round((avgProfit / (maxProfit * 1.1)) * 100)))}%;">
              <span class="-mt-5 px-1.5 py-0.5 rounded-sm bg-[#FEF3C7] text-[#92400E] text-[10px] font-label tabular-nums">Avg ${compactINR(avgProfit)}</span>
            </div>
            ${chartData.map((pt, idx) => {
              const hPct = Math.max(12, Math.round((pt.profitRs / (maxProfit * 1.1)) * 100));
              const isSel = idx === Math.min(state.selectedMonthIdx, chartData.length - 1);
              return `
                <button type="button"
                  onmouseenter="window.slrSelectChartBar(${idx})"
                  onclick="window.slrSelectChartBar(${idx})"
                  aria-label="${pt.m}: ${formatINR(pt.profitRs)} SAMPLE profit"
                  class="flex-1 h-full flex flex-col justify-end items-center gap-1 group focus:outline-none">
                  <span class="hidden sm:block relative z-20 px-1 rounded-sm bg-white text-[10px] font-label tabular-nums ${isSel ? "text-brand-green font-bold" : "text-light-on-surface-variant group-hover:text-brand-green"}">${compactINR(pt.profitRs)}</span>
                  <span style="height: ${hPct}%;" class="w-full max-w-[38px] rounded-t-sm transition-colors ${isSel ? "bg-brand-green" : "bg-light-primary-container group-hover:bg-brand-green/80"}"></span>
                </button>`;
            }).join("")}
          </div>
          <div class="flex justify-between gap-1.5 sm:gap-3 px-2 pt-2">
            ${chartData.map((pt, idx) => `
              <span class="flex-1 text-center text-[11px] font-label ${idx === Math.min(state.selectedMonthIdx, chartData.length - 1) ? "text-brand-green font-bold" : "text-light-on-surface-variant"}">${pt.m}</span>
            `).join("")}
          </div>
        </div>
      </section>

      <!-- Hot Deals + Stage Mix Side by Side (Flat Divided Surfaces) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <article class="lg:col-span-7 u24-surface p-5 sm:p-6 flex flex-col gap-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex flex-col gap-0.5">
              <h2 class="font-headline text-title-lg text-light-on-surface">Hot Deals by Value</h2>
              <p class="text-body-sm text-light-on-surface-variant">Top active deals likely to close soon (SAMPLE)</p>
            </div>
            <button type="button" onclick="window.slrSwitchTab('pipeline')" class="text-label-md font-label text-brand-green hover:underline">View pipeline</button>
          </div>
          <div class="divide-y divide-light-outline-variant">
            ${hotDeals.map((d) => {
              const probColor = d.probability >= 70 ? "text-brand-green" : (d.probability >= 40 ? "text-[#92400E]" : "text-brand-red");
              const dotBg = d.probability >= 70 ? "bg-brand-green" : (d.probability >= 40 ? "bg-brand-amber" : "bg-brand-red");
              return `
                <div class="py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                  <div class="min-w-0 flex-1 flex flex-col gap-0.5">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-title text-title-md text-light-on-surface truncate">${esc(d.company)}</span>
                      <span class="inline-flex items-center gap-1 text-[11px] font-label ${probColor}">
                        <span class="w-1.5 h-1.5 rounded-full ${dotBg}"></span>${d.probability}%
                      </span>
                    </div>
                    <p class="text-body-sm text-light-on-surface-variant">${esc(d.material)} • ${(d.qtyKg / 1000).toFixed(1)}T • Close: ${esc(d.closingDate)}</p>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <div class="text-right mr-1 flex flex-col gap-0.5">
                      <p class="font-headline text-title-md text-light-on-surface tabular-nums">${formatINR(d.amountSample)}</p>
                      <p class="text-[11px] text-light-on-surface-variant">SAMPLE • ${esc(d.stage)}</p>
                    </div>
                    <button type="button" onclick="window.slrDemoCall('${esc(d.person)}', '${esc(d.maskedPhone)}')" aria-label="Call ${esc(d.person)}" class="w-9 h-9 rounded-sm border border-light-outline-variant bg-light-surface hover:border-brand-green flex items-center justify-center text-light-on-surface">
                      ${icon("phone", 16)}
                    </button>
                    <a href="${window.u24WhatsappUrl("Hi " + d.person + ", following up on " + d.material + " quote (" + formatINR(d.amountSample) + " SAMPLE) via Useus24.")}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${esc(d.person)}" class="w-9 h-9 rounded-sm bg-brand-green text-white hover:opacity-90 flex items-center justify-center">
                      ${icon("message-circle", 16)}
                    </a>
                  </div>
                </div>`;
            }).join("")}
          </div>
        </article>

        <article class="lg:col-span-5 u24-surface p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div class="flex flex-col gap-2">
            <div class="flex items-center justify-between gap-2">
              <h2 class="font-headline text-title-lg text-light-on-surface">Stage Mix by Value</h2>
              <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm font-label">SAMPLE</span>
            </div>
            <p class="text-body-sm text-light-on-surface-variant">Active + Won pipeline distribution across stages</p>
            <div class="mt-2 h-6 rounded-sm overflow-hidden flex border border-light-outline-variant bg-light-surface-container" role="img" aria-label="Pipeline Stage Mix stacked bar">
              ${stageRows.map((r) => {
                const wPct = Math.max(4, Math.round((r.val / totalStageVal) * 100));
                return `<div style="width: ${wPct}%; background-color: ${r.color};" title="${r.stage}: ${formatINR(r.val)}" class="h-full border-r border-white/60 last:border-r-0"></div>`;
              }).join("")}
            </div>
          </div>

          <div class="divide-y divide-light-outline-variant">
            ${stageRows.map((r) => `
              <div class="py-2.5 flex items-center justify-between gap-2 text-body-sm">
                <span class="flex items-center gap-2 font-label text-light-on-surface">
                  <span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background-color: ${r.color};"></span>
                  <span>${r.stage} (${r.count})</span>
                </span>
                <span class="font-headline text-label-lg text-light-on-surface tabular-nums">${formatINR(r.val)}</span>
              </div>
            `).join("")}
          </div>
        </article>
      </div>
    `;
  }

  function getChartSeries(range) {
    const all = SEED.monthlyProfit12M.slice();
    all[all.length - 1] = {
      ...all[all.length - 1],
      profitRs: SEED.kpisBase.profitRs + state.wonExtraProfit,
      salesRs: SEED.kpisBase.salesRs + state.wonExtraSales
    };
    if (range === "6M") return all.slice(-6);
    if (range === "All") {
      return [
        { m: "24Q4", profitRs: 185000, salesRs: 1520000, marginPct: 12.2 },
        { m: "25Q1", profitRs: 210000, salesRs: 1710000, marginPct: 12.3 },
        { m: "25Q2", profitRs: 248000, salesRs: 1960000, marginPct: 12.7 },
        ...all
      ];
    }
    return all;
  }

  window.slrSetChartRange = function (range) {
    state.chartRange = range;
    const len = getChartSeries(range).length;
    state.selectedMonthIdx = len - 1;
    renderOverview();
    const ov = document.getElementById("tab-overview");
    if (ov && !(window.u24IsReducedMotion && window.u24IsReducedMotion())) {
      const bars = ov.querySelectorAll("button[onclick*='slrSelectChartBar']");
      bars.forEach((b) => {
        b.style.transition = "transform 210ms ease-out";
        b.style.transformOrigin = "bottom center";
        b.style.transform = "scaleY(0.84)";
        requestAnimationFrame(() => { b.style.transform = "scaleY(1)"; });
      });
    }
  };

  window.slrSelectChartBar = function (idx) {
    const chartData = getChartSeries(state.chartRange);
    if (!chartData[idx]) return;
    state.selectedMonthIdx = idx;
    const pt = chartData[idx];
    const tip = document.getElementById("slrChartTooltip");
    if (tip) {
      tip.innerHTML = `<strong>${esc(pt.m)} 2026:</strong> <span class="text-brand-green font-label">${formatINR(pt.profitRs)}</span> SAMPLE • ${pt.marginPct}%`;
    }
  };

  /* ========================================================================
     TAB 2: PIPELINE KANBAN (Columns = Surfaces, Flat Divided Deal Rows Inside)
     ======================================================================== */
  function renderPipeline() {
    const el = document.getElementById("tab-pipeline");
    if (!el) return;
    const m = getMetrics();
    const q = state.pipeSearch.trim().toLowerCase();
    const filteredDeals = state.deals.filter((d) => {
      const okQ = !q || d.company.toLowerCase().includes(q) || d.person.toLowerCase().includes(q) || d.material.toLowerCase().includes(q) || d.city.toLowerCase().includes(q);
      const okMat = state.pipeMat === "All" || d.material === state.pipeMat;
      const okCity = state.pipeCity === "All" || d.city === state.pipeCity;
      const okStage = state.pipeStageFilter === "All" || d.stage === state.pipeStageFilter;
      return okQ && okMat && okCity && okStage;
    });

    const materials = ["All", ...Array.from(new Set(state.deals.map((d) => d.material)))];
    const cities = ["All", ...Array.from(new Set(state.deals.map((d) => d.city)))];

    function dealRowHtml(d) {
      const probDot = d.probability >= 70 ? "bg-brand-green" : (d.probability >= 40 ? "bg-brand-amber" : "bg-brand-red");
      const creditTag = d.creditUsed ? `<span class="text-[11px] font-label text-[#92400E]">Credit used (1)</span>` : "";
      const lostNote = d.lostReason ? `<p class="text-[11px] text-brand-red mt-0.5">Reason: ${esc(d.lostReason)}</p>` : "";
      return `
        <article draggable="true" data-deal-id="${d.id}" class="u24-pipe-row p-2.5 rounded-sm cursor-pointer hover:bg-light-surface-container flex flex-col gap-1.5">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <h3 class="font-title text-label-lg text-light-on-surface leading-snug truncate">${esc(d.company)}</h3>
              <p class="text-label-sm text-light-on-surface-variant truncate">${esc(d.person)} • ${esc(d.city)}</p>
            </div>
            <span class="inline-flex items-center gap-1 text-[11px] font-label text-light-on-surface shrink-0">
              <span class="w-1.5 h-1.5 rounded-full ${probDot}"></span>${d.probability}%
            </span>
          </div>

          <div class="flex items-baseline justify-between gap-2">
            <span class="text-body-sm text-light-on-surface font-label">${esc(d.material)} (${(d.qtyKg / 1000).toFixed(1)}T)</span>
            <span class="font-headline text-title-md text-brand-green tabular-nums">${formatINR(d.amountSample)}</span>
          </div>

          <div class="flex items-center justify-between gap-2 text-[11px] text-light-on-surface-variant">
            <span>Close: ${esc(d.closingDate)}</span>
            ${creditTag || `<span>SAMPLE</span>`}
          </div>
          ${lostNote}

          <div class="flex items-center justify-between gap-1.5 pt-1">
            <button type="button" onclick="window.slrDemoCall('${esc(d.person)}', '${esc(d.maskedPhone)}')" aria-label="Call ${esc(d.person)}" class="w-8 h-8 rounded-sm border border-light-outline-variant hover:border-brand-green flex items-center justify-center text-light-on-surface shrink-0">
              ${icon("phone", 15)}
            </button>
            <a href="${window.u24WhatsappUrl("Hi " + d.person + ", quote follow-up for " + d.material + " (" + formatINR(d.amountSample) + " SAMPLE).")}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${esc(d.person)}" class="w-8 h-8 rounded-sm bg-brand-green text-white hover:opacity-90 flex items-center justify-center shrink-0">
              ${icon("message-circle", 15)}
            </a>
            <label class="sr-only" for="move-${d.id}">Move ${esc(d.company)} stage</label>
            <select id="move-${d.id}" data-move-deal="${d.id}" onchange="window.slrMoveDealStage('${d.id}', this.value)" class="flex-1 min-w-0 min-h-[34px] py-1 pl-2 pr-6 rounded-sm border border-light-outline-variant bg-light-surface text-[11px] font-label text-light-on-surface focus:border-brand-green focus:ring-0">
              ${STAGES.map((st) => `<option value="${st}" ${d.stage === st ? "selected" : ""}>Stage: ${st}</option>`).join("")}
            </select>
          </div>
        </article>
      `;
    }

    function renderColumn(stageName, isLostRail) {
      const colDeals = filteredDeals.filter((d) => d.stage === stageName);
      const colTotal = colDeals.reduce((s, d) => s + d.amountSample, 0);
      return `
        <div data-pipe-col="${stageName}" class="u24-pipe-col u24-surface p-2 flex flex-col gap-1 min-h-[220px] ${stageName === "Won" ? "bg-brand-mint/45" : ""}">
          <div class="p-2 pb-2.5 border-b border-light-outline-variant flex items-center justify-between gap-2">
            <div>
              <div class="flex items-center gap-1.5">
                <h2 class="font-headline text-label-lg text-light-on-surface">${stageName}</h2>
                <span data-col-count="${stageName}" class="px-1.5 py-0.5 rounded-sm bg-light-surface-container text-[11px] font-label text-light-on-surface">${colDeals.length}</span>
              </div>
              <p data-col-total="${stageName}" class="text-label-sm text-brand-green font-label tabular-nums mt-0.5">${formatINR(colTotal)} SAMPLE</p>
            </div>
          </div>
          <div class="divide-y divide-light-outline-variant ${isLostRail ? "md:grid md:grid-cols-3 md:divide-y-0 md:divide-x" : "flex flex-col"}">
            ${colDeals.length ? colDeals.map(dealRowHtml).join("") : `<div class="p-4 text-center text-label-sm text-light-on-surface-variant">Drag deal here</div>`}
          </div>
        </div>
      `;
    }

    el.innerHTML = `
      <!-- Header Stats Bar (One Flat Surface) -->
      <div class="u24-surface p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div class="grid grid-cols-3 gap-4 sm:gap-8">
          <div class="flex flex-col gap-0.5">
            <span class="text-label-sm text-light-on-surface-variant">Open Pipeline (SAMPLE)</span>
            <strong id="pipeStatOpenVal" class="font-headline text-title-lg sm:text-headline-md text-light-on-surface tabular-nums">${formatINR(m.openValue)}</strong>
          </div>
          <div class="flex flex-col gap-0.5">
            <span class="text-label-sm text-light-on-surface-variant">Weighted Value (SAMPLE)</span>
            <strong id="pipeStatWeightedVal" class="font-headline text-title-lg sm:text-headline-md text-brand-green tabular-nums">${formatINR(m.weightedValue)}</strong>
          </div>
          <div class="flex flex-col gap-0.5">
            <span class="text-label-sm text-light-on-surface-variant">Closing in 14 Days</span>
            <strong id="pipeStatClosingSoon" class="font-headline text-title-lg sm:text-headline-md text-light-on-surface tabular-nums">${m.closingSoonCount} Deals</strong>
          </div>
        </div>
        <button id="slrAddDealBtn" type="button" onclick="window.slrOpenAddDealModal()" class="u24-pressable min-h-[42px] px-4 rounded-sm bg-brand-green text-white font-label text-label-md inline-flex items-center gap-1.5 hover:opacity-90">
          ${icon("plus", 17)}
          <span>Add Deal</span>
        </button>
      </div>

      <!-- Success Banner when Deal dropped into Won -->
      <div id="slrPipeWonBanner" hidden class="p-3.5 rounded-sm bg-brand-mint border border-brand-green flex items-center justify-between gap-3 text-body-md">
        <div class="flex items-center gap-2 text-brand-green font-label">
          ${icon("check-circle-2", 19)}
          <span id="slrPipeWonText">Deal Won! Monthly Profit updated (SAMPLE).</span>
        </div>
        <button type="button" onclick="window.slrSwitchTab('overview')" class="px-3 py-1 rounded-sm bg-brand-green text-white text-label-sm font-label shrink-0">View Profit KPI</button>
      </div>

      <!-- Search + Material / City / Stage Filters -->
      <div class="u24-surface p-3.5 flex flex-col gap-2.5">
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input id="slrPipeSearch" type="search" value="${esc(state.pipeSearch)}" placeholder="Search buyer, material or city..." aria-label="Search pipeline deals" class="sm:col-span-6 min-h-[40px] rounded-sm border-light-outline-variant text-body-md" />
          <select id="slrPipeMat" aria-label="Filter by material" class="sm:col-span-3 min-h-[40px] rounded-sm border-light-outline-variant text-body-md">
            ${materials.map((mat) => `<option value="${esc(mat)}" ${state.pipeMat === mat ? "selected" : ""}>Material: ${esc(mat)}</option>`).join("")}
          </select>
          <select id="slrPipeCity" aria-label="Filter by city" class="sm:col-span-3 min-h-[40px] rounded-sm border-light-outline-variant text-body-md">
            ${cities.map((c) => `<option value="${esc(c)}" ${state.pipeCity === c ? "selected" : ""}>City: ${esc(c)}</option>`).join("")}
          </select>
        </div>
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="text-label-sm text-light-on-surface-variant mr-1">Stage:</span>
          ${["All", ...STAGES].map((st) => `
            <button type="button" onclick="window.slrSetPipeStage('${st}')" class="px-3 py-1 rounded-sm text-label-sm font-label border ${state.pipeStageFilter === st ? "bg-brand-green text-white border-brand-green" : "bg-light-surface border-light-outline-variant text-light-on-surface-variant hover:border-brand-green"}">${st}</button>
          `).join("")}
        </div>
      </div>

      <!-- Main 5 Kanban Columns -->
      <div id="slrKanbanBoard" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3 items-start">
        ${MAIN_STAGES.map((st) => renderColumn(st, false)).join("")}
      </div>

      <!-- Lost Rail -->
      <div>
        ${renderColumn("Lost", true)}
      </div>
    `;

    const searchEl = document.getElementById("slrPipeSearch");
    const matEl = document.getElementById("slrPipeMat");
    const cityEl = document.getElementById("slrPipeCity");
    if (searchEl) searchEl.addEventListener("input", (e) => { state.pipeSearch = e.target.value; renderPipeline(); });
    if (matEl) matEl.addEventListener("change", (e) => { state.pipeMat = e.target.value; renderPipeline(); });
    if (cityEl) cityEl.addEventListener("change", (e) => { state.pipeCity = e.target.value; renderPipeline(); });

    el.querySelectorAll(".u24-pipe-row").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("button, a, select, option, label")) return;
        const id = card.getAttribute("data-deal-id");
        if (id) window.slrOpenDealDetailModal(id);
      });
      card.addEventListener("dragstart", (e) => {
        state.dragDealId = card.getAttribute("data-deal-id");
        card.classList.add("is-dragging");
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", state.dragDealId);
        }
      });
      card.addEventListener("dragend", () => {
        card.classList.remove("is-dragging");
        el.querySelectorAll(".u24-pipe-col").forEach((c) => c.classList.remove("is-drag-over"));
      });
    });

    el.querySelectorAll(".u24-pipe-col").forEach((col) => {
      col.addEventListener("dragover", (e) => { e.preventDefault(); col.classList.add("is-drag-over"); });
      col.addEventListener("dragleave", () => col.classList.remove("is-drag-over"));
      col.addEventListener("drop", (e) => {
        e.preventDefault();
        col.classList.remove("is-drag-over");
        const droppedId = (e.dataTransfer && e.dataTransfer.getData("text/plain")) || state.dragDealId;
        const targetStage = col.getAttribute("data-pipe-col");
        if (droppedId && targetStage) window.slrMoveDealStage(droppedId, targetStage);
      });
    });
  }

  window.slrOpenDealDetailModal = function (dealId) {
    const deal = state.deals.find((d) => d.id === dealId);
    if (!deal) return;
    const profit = deal.netProfitSample || Math.round(deal.amountSample * 0.13);
    openModal(`
      <div id="slrDealDetailModalBody" class="p-5 flex flex-col gap-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm font-label text-light-on-surface-variant">${esc(deal.stage)} • SAMPLE</span>
            <h3 class="font-headline text-title-lg text-light-on-surface mt-1">${esc(deal.company)}</h3>
            <p class="text-body-sm text-light-on-surface-variant">${esc(deal.person)} • ${esc(deal.city)} • ${esc(deal.maskedPhone)}</p>
          </div>
          <button type="button" onclick="window.slrAnimateCloseModal()" aria-label="Close deal detail" class="w-9 h-9 rounded-sm bg-light-surface-container flex items-center justify-center shrink-0">${icon("x", 16)}</button>
        </div>

        <div class="grid grid-cols-2 divide-x divide-light-outline-variant rounded-sm border border-light-outline-variant overflow-hidden text-body-sm">
          <div class="p-3">
            <span class="text-label-sm text-light-on-surface-variant">Deal Value (SAMPLE)</span>
            <p class="font-headline text-title-lg text-brand-green tabular-nums">${formatINR(deal.amountSample)}</p>
          </div>
          <div class="p-3 bg-brand-mint">
            <span class="text-label-sm text-light-on-surface-variant">Est. Net Profit</span>
            <p class="font-headline text-title-lg text-brand-green tabular-nums">${formatINR(profit)}</p>
          </div>
        </div>

        <div class="divide-y divide-light-outline-variant text-body-sm">
          <div class="py-2 flex justify-between"><span class="text-light-on-surface-variant">Material &amp; Grade</span><strong class="text-light-on-surface">${esc(deal.material)} • ${esc(deal.grade)}</strong></div>
          <div class="py-2 flex justify-between"><span class="text-light-on-surface-variant">Quantity</span><strong class="text-light-on-surface tabular-nums">${(deal.qtyKg / 1000).toFixed(1)} Ton (${deal.qtyKg.toLocaleString("en-IN")} kg)</strong></div>
          <div class="py-2 flex justify-between"><span class="text-light-on-surface-variant">Win Probability</span><strong class="text-light-on-surface tabular-nums">${deal.probability}%</strong></div>
          <div class="py-2 flex justify-between"><span class="text-light-on-surface-variant">Expected Closing</span><strong class="text-light-on-surface">${esc(deal.closingDate)}</strong></div>
          <div class="py-2 flex justify-between"><span class="text-light-on-surface-variant">Last Contact</span><span class="text-light-on-surface">${esc(deal.lastContact)}</span></div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="ddStageSel" class="text-label-sm font-label text-light-on-surface-variant">Move Stage</label>
          <select id="ddStageSel" onchange="window.slrMoveDealStage('${esc(deal.id)}', this.value); window.slrAnimateCloseModal();" class="w-full min-h-[42px] rounded-sm border-light-outline-variant text-body-md font-label">
            ${STAGES.map((st) => `<option value="${st}" ${deal.stage === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
        </div>

        <div class="grid grid-cols-2 gap-2 pt-1">
          <button type="button" onclick="window.slrDemoCall('${esc(deal.person)}', '${esc(deal.maskedPhone)}')" class="min-h-[44px] rounded-sm border border-light-outline-variant font-label text-label-md inline-flex items-center justify-center gap-1.5 hover:border-brand-green">
            ${icon("phone", 16, "text-brand-green")}<span>Call Buyer</span>
          </button>
          <a href="${window.u24WhatsappUrl("Hi " + deal.person + ", follow-up regarding " + deal.material + " deal (" + formatINR(deal.amountSample) + " SAMPLE).")}" target="_blank" rel="noopener noreferrer" class="min-h-[44px] rounded-sm bg-brand-green text-white font-label text-label-md inline-flex items-center justify-center gap-1.5 hover:opacity-90">
            ${icon("message-circle", 16)}<span>WhatsApp</span>
          </a>
        </div>
      </div>
    `);
  };

  window.slrSetPipeStage = function (stage) {
    state.pipeStageFilter = stage;
    renderPipeline();
    const kb = document.getElementById("slrKanbanBoard");
    if (kb && !(window.u24IsReducedMotion && window.u24IsReducedMotion())) kb.classList.add("u24-soft-swap");
  };

  window.slrMoveDealStage = function (dealId, targetStage, lostReasonText) {
    const deal = state.deals.find((d) => d.id === dealId);
    if (!deal || deal.stage === targetStage) return;

    if (targetStage === "Lost" && !lostReasonText) {
      openLostReasonModal(deal);
      return;
    }

    const prevStage = deal.stage;
    const profitChunk = deal.netProfitSample || Math.round(deal.amountSample * 0.13);
    if (prevStage !== "Won" && targetStage === "Won") {
      state.wonExtraProfit += profitChunk;
      state.wonExtraSales += deal.amountSample;
      deal.probability = 100;
      deal.lostReason = "";
    } else if (prevStage === "Won" && targetStage !== "Won") {
      state.wonExtraProfit = Math.max(0, state.wonExtraProfit - profitChunk);
      state.wonExtraSales = Math.max(0, state.wonExtraSales - deal.amountSample);
    }

    if (targetStage === "Lost") {
      deal.probability = 0;
      deal.lostReason = lostReasonText;
    } else if (targetStage === "Negotiation") {
      deal.probability = Math.max(deal.probability, 75);
    } else if (targetStage === "Quote Sent") {
      deal.probability = Math.max(deal.probability, 60);
    } else if (targetStage === "Contacted") {
      deal.probability = Math.max(deal.probability, 40);
    }

    deal.stage = targetStage;
    renderPipeline();
    if (!(window.u24IsReducedMotion && window.u24IsReducedMotion())) {
      const settled = document.querySelector(`[data-deal-id="${dealId}"]`);
      if (settled) settled.classList.add("u24-drop-settle");
    }

    if (targetStage === "Won") {
      const banner = document.getElementById("slrPipeWonBanner");
      const txt = document.getElementById("slrPipeWonText");
      if (banner && txt) {
        txt.textContent = `Deal Won! ${deal.company} → Profit KPI updated (+${formatINR(profitChunk)} SAMPLE)`;
        banner.hidden = false;
      }
      showToast(`Deal Won! +${formatINR(profitChunk)} Profit added (SAMPLE)`);
    } else if (targetStage === "Lost") {
      showToast(`Deal moved to Lost: ${lostReasonText}`);
    } else {
      showToast(`${deal.company} moved to ${targetStage}`);
    }
  };

  /* ========================================================================
     TAB 3: CUSTOMERS (Single Card Grid, Dot Relation Tags, Detail Modal)
     ======================================================================== */
  function relationDot(rel) {
    const dotColor = rel === "Buyer" ? "bg-brand-green" : (rel === "Transporter" ? "bg-brand-amber" : "bg-light-on-surface");
    return `<span class="inline-flex items-center gap-1.5 text-label-sm font-label text-light-on-surface"><span class="w-2 h-2 rounded-full ${dotColor}"></span>${esc(rel)}</span>`;
  }

  function renderCustomers() {
    const el = document.getElementById("tab-customers");
    if (!el) return;
    const companies = window.u24Companies ? window.u24Companies.getAll() : [];
    const q = state.custSearch.trim().toLowerCase();
    const relMap = {
      All: () => true,
      Buyer: (c) => (c.relations || []).includes("Buyer"),
      Supplier: (c) => (c.relations || []).includes("Supplier"),
      Transporter: (c) => (c.relations || []).includes("Transporter"),
      Consultant: (c) => (c.relations || []).includes("Consultant"),
      Due: (c) => !!c.followUpDue
    };
    const filtered = companies.filter((c) => {
      const fn = relMap[state.custRelFilter] || relMap.All;
      const okQ = !q || c.companyName.toLowerCase().includes(q) || c.personName.toLowerCase().includes(q) || c.city.toLowerCase().includes(q) || (c.materials || []).join(" ").toLowerCase().includes(q);
      return fn(c) && okQ;
    });

    const chipCfg = [
      { key: "All", label: `All (${companies.length})` },
      { key: "Buyer", label: "This company buys from me (Buyer)" },
      { key: "Supplier", label: "I buy from this company (Supplier)" },
      { key: "Transporter", label: "Transporter" },
      { key: "Consultant", label: "Consultant" },
      { key: "Due", label: "Follow-up Due" }
    ];

    el.innerHTML = `
      <!-- Top Scanner Strip -->
      <section class="u24-surface p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-col gap-0.5">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="font-headline text-title-lg text-light-on-surface">My Companies &amp; Customers</h2>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant text-label-sm font-label">DEMO • ${companies.length} SAVED</span>
          </div>
          <p class="text-body-sm text-light-on-surface-variant inline-flex items-center gap-1.5">
            ${icon("shield-check", 15, "text-brand-green")}
            <span>Privacy: My companies stay private in my account — no other user can view them.</span>
          </p>
        </div>
        <button id="slrCustScanBtn" type="button" onclick="window.slrSwitchTab('scanner')" class="u24-pressable min-h-[46px] px-5 rounded-sm bg-brand-green text-white font-label text-label-lg inline-flex items-center gap-2 hover:opacity-90">
          ${icon("scan-line", 18)}
          <span>Scan Visiting Card</span>
        </button>
      </section>

      <!-- Search + Filter Chips -->
      <div class="u24-surface p-4 flex flex-col gap-2.5">
        <input id="slrCustSearchInput" type="search" value="${esc(state.custSearch)}" placeholder="Search company, person, city or material..." aria-label="Search customers" class="w-full min-h-[42px] rounded-sm border-light-outline-variant text-body-md" />
        <div class="flex flex-wrap gap-1.5">
          ${chipCfg.map((ch) => `
            <button type="button" onclick="window.slrSetCustFilter('${ch.key}')" class="px-3 py-1.5 rounded-sm text-label-sm font-label border ${state.custRelFilter === ch.key ? "bg-brand-green text-white border-brand-green" : "bg-light-surface border-light-outline-variant text-light-on-surface hover:border-brand-green"}">${ch.label}</button>
          `).join("")}
        </div>
      </div>

      <!-- Flat Company List in ONE Surface Card with 1px Dividers -->
      <section class="u24-surface divide-y divide-light-outline-variant">
        ${filtered.length ? filtered.map((c) => {
          const rel = (c.relations || ["Buyer"])[0];
          return `
            <article class="p-4 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
              <div class="min-w-0 flex-1 flex flex-col gap-1">
                <div class="flex items-center gap-3 flex-wrap">
                  <h3 class="font-headline text-title-md text-light-on-surface">${esc(c.companyName)}</h3>
                  ${relationDot(rel)}
                  ${c.followUpDue ? `<span class="px-2 py-0.5 rounded-sm bg-light-error-container text-brand-red text-label-sm font-label">Due soon</span>` : ""}
                </div>
                <p class="text-body-sm text-light-on-surface-variant">${esc(c.personName)} • ${esc(c.city)} • Follow-up: ${esc(c.followUpDate || "Not set")}</p>
              </div>

              <div class="flex flex-wrap items-center gap-4 shrink-0">
                <div class="text-right">
                  <span class="text-label-sm text-light-on-surface-variant block">Total Purchase (SAMPLE)</span>
                  <strong class="font-headline text-title-md text-light-on-surface tabular-nums">${formatINR(c.totalAmountSample)}</strong>
                  ${c.pendingPaymentSample ? `<span class="block text-label-sm text-[#92400E] font-label">Pending ${formatINR(c.pendingPaymentSample)}</span>` : ""}
                </div>

                <div class="flex items-center gap-1.5">
                  <button type="button" onclick="window.slrDemoCall('${esc(c.personName)}', '${esc(c.mobile)}')" aria-label="Call ${esc(c.personName)}" class="w-9 h-9 rounded-sm border border-light-outline-variant hover:border-brand-green flex items-center justify-center shrink-0">
                    ${icon("phone", 16)}
                  </button>
                  <a href="${window.u24WhatsappUrl("Hi " + c.personName + ", Gujarat Polychem LLP here via Useus24.")}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${esc(c.personName)}" class="w-9 h-9 rounded-sm bg-brand-green text-white hover:opacity-90 flex items-center justify-center shrink-0">
                    ${icon("message-circle", 16)}
                  </a>
                  <button type="button" onclick="window.slrOpenCompanyDetail('${c.id}')" class="min-h-[36px] px-3 rounded-sm bg-light-surface border border-light-outline-variant font-label text-label-md text-light-on-surface hover:border-brand-green">Company Detail</button>
                </div>
              </div>
            </article>
          `;
        }).join("") : `
          <div class="p-8 text-center">
            <p class="font-title text-title-md text-light-on-surface">No matching company found</p>
            <button type="button" onclick="window.slrSetCustFilter('All')" class="mt-3 px-4 py-2 rounded-sm bg-brand-green text-white text-label-md font-label">Show All Companies</button>
          </div>
        `}
      </section>
    `;

    const cSearch = document.getElementById("slrCustSearchInput");
    if (cSearch) cSearch.addEventListener("input", (e) => { state.custSearch = e.target.value; renderCustomers(); });
  }

  window.slrSetCustFilter = function (rel) {
    state.custRelFilter = rel;
    renderCustomers();
  };

  /* ========================================================================
     TAB 4: SCHEDULE (Month / Week Toggle Calendar + Date Click Task List)
     ======================================================================== */
  function renderSchedule() {
    const el = document.getElementById("tab-schedule");
    if (!el) return;
    const todayTasks = state.events.filter((e) => e.date === "2026-12-15");
    const weekTasks = state.events.filter((e) => e.date >= "2026-12-14" && e.date <= "2026-12-20");
    const overdueTasks = state.events.filter((e) => e.overdue && !e.done);
    const dayEvents = state.events.filter((e) => e.date === state.selectedDate);

    const monthDays = [];
    if (state.scheduleView === "week") {
      for (let d = 14; d <= 20; d++) monthDays.push(`2026-12-${String(d).padStart(2, "0")}`);
    } else {
      monthDays.push(null);
      for (let d = 1; d <= 31; d++) monthDays.push(`2026-12-${String(d).padStart(2, "0")}`);
    }

    const typePill = {
      "Delivery": "bg-light-primary-container text-light-on-primary-container",
      "Follow-up": "bg-light-surface-container text-light-on-surface",
      "Payment Reminder": "bg-[#FEF3C7] text-[#92400E]",
      "Meeting": "bg-light-surface-container text-light-on-surface"
    };

    el.innerHTML = `
      <div class="u24-surface p-4 flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-4 text-body-md">
          <div><span class="text-label-sm text-light-on-surface-variant">Tasks Today:</span> <strong class="font-headline text-brand-green tabular-nums">${todayTasks.length}</strong></div>
          <div><span class="text-label-sm text-light-on-surface-variant">This Week:</span> <strong class="font-headline text-light-on-surface tabular-nums">${weekTasks.length}</strong></div>
          <div><span class="text-label-sm text-brand-red">Overdue:</span> <strong class="font-headline text-brand-red tabular-nums">${overdueTasks.length}</strong></div>
        </div>

        <div class="flex items-center gap-2">
          <div class="inline-flex p-1 rounded-sm bg-light-surface-container border border-light-outline-variant">
            <button type="button" onclick="window.slrSetScheduleView('month')" class="px-3 py-1 rounded-sm text-label-md font-label ${state.scheduleView === "month" ? "bg-brand-green text-white" : "text-light-on-surface-variant"}">Month</button>
            <button type="button" onclick="window.slrSetScheduleView('week')" class="px-3 py-1 rounded-sm text-label-md font-label ${state.scheduleView === "week" ? "bg-brand-green text-white" : "text-light-on-surface-variant"}">Week</button>
          </div>
          <button id="slrAddFollowupBtn" type="button" onclick="window.slrOpenAddFollowupModal()" class="u24-pressable min-h-[40px] px-4 rounded-sm bg-brand-green text-white font-label text-label-md inline-flex items-center gap-1.5">
            ${icon("plus", 16)}<span>Add Follow-up</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div class="lg:col-span-8 u24-surface p-4 sm:p-5">
          <div class="flex items-center justify-between mb-3">
            <h2 class="font-headline text-title-lg text-light-on-surface">December 2026 (DEMO)</h2>
            <span class="text-label-sm text-light-on-surface-variant">Click any date to inspect tasks</span>
          </div>

          <div class="grid grid-cols-7 gap-1.5 text-center text-label-sm font-label text-light-on-surface-variant mb-1.5">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>

          <div class="grid grid-cols-7 gap-1.5">
            ${monthDays.map((iso) => {
              if (!iso) return `<div class="min-h-[64px] sm:min-h-[76px] rounded-sm bg-light-surface-container"></div>`;
              const dayNum = Number(iso.split("-")[2]);
              const evs = state.events.filter((e) => e.date === iso);
              const isSelected = iso === state.selectedDate;
              const isToday = iso === "2026-12-15";
              return `
                <button type="button" data-cal-date="${iso}" onclick="window.slrSelectCalDate('${iso}')" class="min-h-[64px] sm:min-h-[78px] p-1.5 rounded-sm border text-left flex flex-col gap-1 transition-colors ${isSelected ? "border-brand-green bg-brand-mint" : "border-light-outline-variant bg-light-surface hover:border-brand-green"}">
                  <div class="flex items-center justify-between w-full">
                    <span class="text-label-sm font-label tabular-nums ${isToday ? "px-1.5 py-0.5 rounded-sm bg-brand-green text-white" : "text-light-on-surface"}">${dayNum}</span>
                    ${evs.length ? `<span class="sm:hidden w-2 h-2 rounded-full bg-brand-green"></span>` : ""}
                  </div>
                  <div class="hidden sm:flex flex-col gap-0.5 w-full overflow-hidden">
                    ${evs.slice(0, 2).map((e) => `
                      <span class="px-1 py-0.5 rounded-sm text-[10px] font-label truncate ${e.overdue ? "bg-light-error-container text-brand-red" : (typePill[e.type] || typePill.Meeting)}">${esc(e.type)}</span>
                    `).join("")}
                    ${evs.length > 2 ? `<span class="text-[10px] text-light-on-surface-variant">+${evs.length - 2} more</span>` : ""}
                  </div>
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <aside id="slrSelectedDatePanel" class="lg:col-span-4 u24-surface p-4 sm:p-5 flex flex-col gap-2">
          <div class="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
            <div>
              <h3 class="font-headline text-title-md text-light-on-surface">Tasks on ${esc(state.selectedDate)}</h3>
              <p class="text-label-sm text-light-on-surface-variant">${dayEvents.length} scheduled item(s) • DEMO</p>
            </div>
            <button type="button" onclick="window.slrOpenAddFollowupModal('${esc(state.selectedDate)}')" class="text-label-md font-label text-brand-green hover:underline">+ Add</button>
          </div>

          <div class="divide-y divide-light-outline-variant">
            ${dayEvents.length ? dayEvents.map((e) => `
              <div class="py-3 flex flex-col gap-1.5 ${e.done ? "opacity-60" : ""}">
                <div class="flex items-center justify-between gap-2">
                  <span class="px-2 py-0.5 rounded-sm text-[11px] font-label ${e.overdue ? "bg-light-error-container text-brand-red" : (typePill[e.type] || typePill.Meeting)}">${esc(e.type)}</span>
                  <span class="text-label-sm text-light-on-surface-variant tabular-nums">${esc(e.time)}</span>
                </div>
                <p class="font-title text-body-md font-label text-light-on-surface ${e.done ? "line-through" : ""}">${esc(e.title)}</p>
                <p class="text-label-sm text-light-on-surface-variant">${esc(e.company)}</p>
                <button type="button" onclick="window.slrToggleEventDone('${e.id}')" class="self-start px-2.5 py-1 rounded-sm border border-light-outline-variant text-[11px] font-label hover:border-brand-green inline-flex items-center gap-1">
                  ${e.done ? `${icon("check", 13)}<span>Completed</span>` : `<span>Mark Done</span>`}
                </button>
              </div>
            `).join("") : `
              <div class="py-6 text-center text-body-sm text-light-on-surface-variant">
                No follow-ups scheduled for this date (DEMO).
              </div>
            `}
          </div>
        </aside>
      </div>
    `;
  }

  window.slrSetScheduleView = function (v) {
    state.scheduleView = v;
    renderSchedule();
    const sch = document.getElementById("tab-schedule");
    if (sch && !(window.u24IsReducedMotion && window.u24IsReducedMotion())) {
      const grid = sch.querySelector(".grid.grid-cols-1.lg\\:grid-cols-12");
      if (grid) grid.classList.add("u24-soft-swap");
    }
  };
  window.slrSelectCalDate = function (iso) { state.selectedDate = iso; renderSchedule(); };
  window.slrToggleEventDone = function (evId) {
    const ev = state.events.find((e) => e.id === evId);
    if (!ev) return;
    ev.done = !ev.done;
    renderSchedule();
    showToast(ev.done ? `Marked "${ev.title}" done` : "Reopened task");
  };

  /* ========================================================================
     TAB 5: FINANCE / PROFIT (Flat P&L Table, Insights, Reminders, Order List)
     ======================================================================== */
  function renderProfit() {
    const el = document.getElementById("tab-profit");
    if (!el) return;
    const m = getMetrics();
    const f = SEED.financeSummary;
    const matCost = f.materialCost + Math.round(state.wonExtraSales * 0.78);
    const trCost = f.transportCost + Math.round(state.wonExtraSales * 0.065);
    const commCost = f.platformCreditCost + Math.round(state.wonExtraSales * 0.02);
    const netProfit = m.salesRs - matCost - trCost - commCost;
    const netMarginPct = m.salesRs ? ((netProfit / m.salesRs) * 100).toFixed(1) : "0.0";

    const overdueOrders = state.financeOrders.filter((o) => o.status === "Overdue" || o.status === "Pending");
    const last6 = getChartSeries("6M");
    const maxP = Math.max(...last6.map((x) => x.profitRs), 1);

    el.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="font-headline text-title-lg sm:text-headline-md text-light-on-surface">Finance &amp; Net Profit Summary</h2>
          <p class="text-body-sm text-light-on-surface-variant">Dec 2026 net earnings, material costs, and pending payment list (All figures SAMPLE)</p>
        </div>
        <span class="px-2.5 py-0.5 rounded-sm bg-light-surface border border-light-outline-variant text-label-sm font-label">SAMPLE P&amp;L</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <article class="lg:col-span-6 u24-surface p-5">
          <h3 class="font-headline text-title-md text-light-on-surface mb-3">Monthly Profit Breakdown (SAMPLE)</h3>
          <table class="w-full text-body-sm">
            <tbody class="divide-y divide-light-outline-variant">
              <tr><td class="py-2.5 font-label text-light-on-surface">Gross Sales</td><td class="py-2.5 text-right font-headline tabular-nums">${formatINR(m.salesRs)}</td><td class="py-2.5 text-right text-light-on-surface-variant tabular-nums">100.0%</td></tr>
              <tr><td class="py-2.5 text-light-on-surface-variant">Material Purchase Cost</td><td class="py-2.5 text-right text-light-on-surface-variant tabular-nums">-${formatINR(matCost)}</td><td class="py-2.5 text-right text-light-on-surface-variant tabular-nums">${((matCost / m.salesRs) * 100).toFixed(1)}%</td></tr>
              <tr><td class="py-2.5 text-light-on-surface-variant">Transport / Freight Cost</td><td class="py-2.5 text-right text-light-on-surface-variant tabular-nums">-${formatINR(trCost)}</td><td class="py-2.5 text-right text-light-on-surface-variant tabular-nums">${((trCost / m.salesRs) * 100).toFixed(1)}%</td></tr>
              <tr><td class="py-2.5 text-light-on-surface-variant">Platform Commission / Credit Cost</td><td class="py-2.5 text-right text-light-on-surface-variant tabular-nums">-${formatINR(commCost)}</td><td class="py-2.5 text-right text-light-on-surface-variant tabular-nums">${((commCost / m.salesRs) * 100).toFixed(1)}%</td></tr>
              <tr class="bg-brand-mint"><td class="py-3 px-2 font-headline text-title-md text-brand-green">Net Profit (Your Earnings)</td><td class="py-3 px-2 text-right font-headline text-headline-md text-brand-green tabular-nums">${formatINR(netProfit)}</td><td class="py-3 px-2 text-right font-headline text-brand-green tabular-nums">${netMarginPct}%</td></tr>
            </tbody>
          </table>
        </article>

        <div class="lg:col-span-6 flex flex-col gap-5">
          <div class="u24-surface grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant">
            <div class="p-4 flex flex-col gap-1">
              <span class="text-label-sm text-light-on-surface-variant">Best Customer by Profit (SAMPLE)</span>
              <p class="font-headline text-title-md text-light-on-surface">${esc(f.bestCustomer.name)}</p>
              <p class="text-label-md text-brand-green font-label tabular-nums">${formatINR(f.bestCustomer.netProfitSample)} • ${f.bestCustomer.ordersCount} orders</p>
            </div>
            <div class="p-4 flex flex-col gap-1">
              <span class="text-label-sm text-light-on-surface-variant">Best Material by Margin (SAMPLE)</span>
              <p class="font-headline text-title-md text-light-on-surface">${esc(f.bestMaterial.name)}</p>
              <p class="text-label-md text-brand-green font-label tabular-nums">${f.bestMaterial.avgMarginPct}% margin • ${formatINR(f.bestMaterial.netProfitSample)}</p>
            </div>
          </div>

          <div class="u24-surface p-4 flex-1 flex flex-col justify-between">
            <div class="flex items-center justify-between mb-2">
              <h3 class="font-headline text-title-md text-light-on-surface">6-Month Net Profit Bars (SAMPLE)</h3>
              <span class="text-label-sm text-brand-green font-label">Last 6 Months</span>
            </div>
            <div class="h-32 flex items-end gap-3 pt-2 border-b border-light-outline-variant">
              ${last6.map((pt) => {
                const h = Math.max(18, Math.round((pt.profitRs / maxP) * 100));
                return `
                  <div class="flex-1 h-full flex flex-col justify-end items-center gap-1">
                    <span class="text-[10px] text-light-on-surface-variant tabular-nums">${compactINR(pt.profitRs)}</span>
                    <div style="height: ${h}%;" class="w-full max-w-[44px] rounded-t-sm bg-brand-green"></div>
                  </div>`;
              }).join("")}
            </div>
            <div class="flex gap-3 pt-1.5">
              ${last6.map((pt) => `<span class="flex-1 text-center text-[11px] font-label text-light-on-surface-variant">${pt.m}</span>`).join("")}
            </div>
          </div>
        </div>
      </div>

      <!-- Pending & Overdue Collection (One Divided Card) -->
      <section class="u24-surface overflow-hidden">
        <div class="p-4 border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-2 bg-[#FEF3C7]/45">
          <div>
            <h3 class="font-headline text-title-md text-[#92400E]">Pending &amp; Overdue Payments (SAMPLE)</h3>
            <p class="text-body-sm text-[#92400E]">Send payment reminder to buyer (DEMO preview only)</p>
          </div>
          <strong class="font-headline text-title-lg text-brand-red tabular-nums">${formatINR(m.pendingTotal)} Due</strong>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant">
          ${overdueOrders.map((o) => `
            <div class="p-4 flex flex-col justify-between gap-3">
              <div>
                <div class="flex items-center justify-between gap-2">
                  <span class="font-title text-label-lg text-light-on-surface truncate">${esc(o.company)}</span>
                  <span class="px-2 py-0.5 rounded-sm text-[11px] font-label ${o.status === "Overdue" ? "bg-light-error-container text-brand-red" : "bg-[#FEF3C7] text-[#92400E]"}">${o.daysOverdue}d overdue</span>
                </div>
                <p class="text-label-sm text-light-on-surface-variant mt-0.5">${o.id} • ${esc(o.material)}</p>
                <p class="font-headline text-title-md text-brand-red tabular-nums mt-1">${formatINR(o.pendingRs || 0)} pending</p>
              </div>
              <button type="button" onclick="window.slrSendPaymentReminder('${o.id}', '${esc(o.company)}', ${o.pendingRs || 0})" class="w-full min-h-[38px] px-3 rounded-sm bg-brand-green text-white font-label text-label-sm hover:opacity-90">Send Payment Reminder (DEMO)</button>
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Order-Wise Profit List -->
      <section class="u24-surface p-5 flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <h3 class="font-headline text-title-md text-light-on-surface">Order-Wise Profit Sheet (SAMPLE)</h3>
          <span class="text-label-sm text-light-on-surface-variant">${state.financeOrders.length} orders</span>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr class="border-b border-light-outline-variant text-label-sm text-light-on-surface-variant">
                <th class="py-2.5 pr-3">Date</th>
                <th class="py-2.5 pr-3">Company</th>
                <th class="py-2.5 pr-3">Material &amp; Qty</th>
                <th class="py-2.5 pr-3 text-right">Sale</th>
                <th class="py-2.5 pr-3 text-right">Cost</th>
                <th class="py-2.5 pr-3 text-right">Profit</th>
                <th class="py-2.5 pr-3 text-right">Margin</th>
                <th class="py-2.5 pr-3">Status</th>
                <th class="py-2.5 text-right">GST Invoice</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-light-outline-variant">
              ${state.financeOrders.map((o) => {
                const stCls = o.status === "Paid" ? "bg-light-primary-container text-light-on-primary-container" : (o.status === "Overdue" ? "bg-light-error-container text-brand-red" : "bg-[#FEF3C7] text-[#92400E]");
                return `
                  <tr>
                    <td class="py-3 pr-3 whitespace-nowrap">${esc(o.date)}</td>
                    <td class="py-3 pr-3 font-label text-light-on-surface">${esc(o.company)}</td>
                    <td class="py-3 pr-3 text-light-on-surface-variant">${esc(o.material)} (${(o.qtyKg / 1000).toFixed(1)}T)</td>
                    <td class="py-3 pr-3 text-right tabular-nums">${formatINR(o.saleSample)}</td>
                    <td class="py-3 pr-3 text-right tabular-nums text-light-on-surface-variant">${formatINR(o.costSample)}</td>
                    <td class="py-3 pr-3 text-right font-headline text-brand-green tabular-nums">${formatINR(o.profitSample)}</td>
                    <td class="py-3 pr-3 text-right font-label tabular-nums">${o.marginPct}%</td>
                    <td class="py-3 pr-3"><span class="px-2 py-0.5 rounded-sm text-[11px] font-label ${stCls}">${o.status}</span></td>
                    <td class="py-3 text-right"><button type="button" onclick="window.slrOpenInvoiceModal('${o.id}')" class="px-2.5 py-1 rounded-sm border border-light-outline-variant text-label-sm font-label hover:border-brand-green">Invoice (DEMO)</button></td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  window.slrSendPaymentReminder = function (invId, company, amount) {
    showToast(`Payment reminder logged for ${company} (${formatINR(amount)}) — DEMO only.`);
  };

  /* ========================================================================
     TAB 6: CREDIT WALLET (One Divided Wallet Card + History + Plans)
     ======================================================================== */
  function renderCredit() {
    const el = document.getElementById("tab-credit");
    if (!el) return;
    const c = state.credit;
    const total = totalCredits();

    el.innerHTML = `
      <div class="u24-surface overflow-hidden">
        <!-- Amber Expiry Alert Bar -->
        <div class="p-4 bg-[#FEF3C7] border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-start gap-2.5">
            ${icon("clock", 20, "text-[#92400E] mt-0.5")}
            <div>
              <p class="font-headline text-title-md text-[#92400E]">Expiry Soon: ${c.expiringSoonCount} of your credits expire in ${c.expiringSoonDays} days (EXAMPLE)</p>
              <p class="text-body-sm text-[#92400E]">Older credits are used first (FIFO) • All numbers are EXAMPLE / DEMO — final plan is decided by Useus24.</p>
            </div>
          </div>
          <button id="slrUseCreditDemoBtn" type="button" onclick="window.slrOpenCreditConfirmModal('Shree Balaji New PVC Requirement (5 Ton • Delhi NCR)')" class="u24-pressable min-h-[42px] px-4 rounded-sm bg-brand-green text-white font-label text-label-md hover:opacity-90 shrink-0">Use Credit (Unlock Lead -1)</button>
        </div>

        <!-- Unified Total Balance + Divided Breakdown Rows -->
        <div class="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-light-outline-variant">
          <div class="lg:col-span-4 p-5 bg-brand-mint flex flex-col justify-between gap-3">
            <div>
              <span class="px-2 py-0.5 rounded-sm bg-white text-[11px] font-label text-light-on-surface-variant">MY CREDITS • EXAMPLE / DEMO</span>
              <p class="font-headline text-display-lg-mobile text-brand-green tabular-nums mt-2"><span id="slrCreditTabBigVal">${total}</span> Credits</p>
              <p class="text-body-sm text-light-on-surface-variant mt-1">Buyer/customer side remains free — credits apply only to Seller lead &amp; quote tools (DEMO).</p>
            </div>
            <button type="button" onclick="window.slrOpenCreditConfirmModal('Haryana HDPE Pipe Mill Requirement (4 Ton • Panipat)')" class="w-full min-h-[42px] rounded-sm bg-brand-green text-white font-label text-label-md hover:opacity-90">Test Lead Unlock (${total} → ${Math.max(0, total - 1)})</button>
          </div>

          <div class="lg:col-span-8 divide-y divide-light-outline-variant">
            <div class="p-4 flex items-center justify-between gap-3">
              <div><p class="font-title text-title-md text-light-on-surface">Free Credit • ${c.free.validity}</p><p class="text-label-sm text-[#92400E]">Expires: ${c.free.expiry} (EXAMPLE)</p></div>
              <strong class="font-headline text-title-lg text-light-on-surface tabular-nums">${c.free.balance} / ${c.free.total}</strong>
            </div>
            <div class="p-4 flex items-center justify-between gap-3">
              <div><p class="font-title text-title-md text-light-on-surface">Subscription Credit • ${c.subscription.rollover}</p><p class="text-label-sm text-light-on-surface-variant">Plan quota ${c.subscription.monthlyQuota}/mo • Exp: ${c.subscription.expiry}</p></div>
              <strong class="font-headline text-title-lg text-brand-green tabular-nums">${c.subscription.balance} Credits</strong>
            </div>
            <div class="p-4 flex items-center justify-between gap-3">
              <div><p class="font-title text-title-md text-light-on-surface">Top-up Credit • ${c.topup.validity}</p><p class="text-label-sm text-light-on-surface-variant">Valid 12 months • Exp: ${c.topup.expiry}</p></div>
              <strong class="font-headline text-title-lg text-light-on-surface tabular-nums">${c.topup.balance} Credits</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- Unlocked Buyer Leads (Fake Lead Dispute) -->
      <section class="u24-surface p-5 flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="font-headline text-title-md text-light-on-surface">Unlocked Buyer Leads — Fake Lead Guarantee (DEMO)</h3>
            <p class="text-body-sm text-light-on-surface-variant">Request credit refund if a buyer lead is invalid or unreachable (DEMO)</p>
          </div>
          <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-label-sm font-label">DEMO REFUND</span>
        </div>
        <div class="divide-y divide-light-outline-variant">
          ${c.unlockedLeads.map((ld) => `
            <div class="py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p class="font-title text-label-lg text-light-on-surface">${esc(ld.buyer)}</p>
                <p class="text-label-sm text-light-on-surface-variant">${esc(ld.material)} • ${esc(ld.city)} • ${esc(ld.date)}</p>
              </div>
              ${ld.refundStatus === "refunded"
                ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-primary-container text-light-on-primary-container text-label-sm font-label">${icon("check", 14)} +1 Credit Refunded (DEMO)</span>`
                : `<button type="button" onclick="window.slrRefundFakeLead('${ld.id}')" class="min-h-[38px] px-3 rounded-sm bg-light-surface border border-brand-red text-brand-red text-label-sm font-label hover:bg-light-error-container">Invalid Lead? Request Credit Refund</button>`}
            </div>
          `).join("")}
        </div>
      </section>

      <!-- Subscription Plans + Top-ups (One Flat Card Each) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section class="lg:col-span-7 u24-surface overflow-hidden">
          <div class="p-4 border-b border-light-outline-variant flex items-center justify-between">
            <h3 class="font-headline text-title-md text-light-on-surface">Monthly Subscription Plans (EXAMPLE / DEMO)</h3>
            <span class="text-label-sm text-light-on-surface-variant">Credits finished? Take a subscription</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant">
            ${c.plans.map((pl) => `
              <div class="p-4 ${pl.popular ? "bg-brand-mint" : ""} flex flex-col justify-between gap-3">
                <div>
                  <span class="font-headline text-title-md text-light-on-surface block">${esc(pl.name)}</span>
                  <p class="font-headline text-title-lg text-brand-green mt-1">${esc(pl.priceText)}</p>
                  <p class="text-label-sm text-light-on-surface mt-1.5 font-label">${esc(pl.creditsText)}</p>
                  <p class="text-label-sm text-light-on-surface-variant">${esc(pl.validity)}</p>
                  <p class="text-label-sm text-light-on-surface-variant">${esc(pl.rollover)}</p>
                </div>
                <button type="button" onclick="window.slrDemoUpgradePlan('${esc(pl.name)}')" class="w-full min-h-[38px] rounded-sm ${pl.popular ? "bg-brand-green text-white" : "bg-light-surface border border-light-outline-variant text-light-on-surface hover:border-brand-green"} font-label text-label-sm">${esc(pl.cta)}</button>
              </div>
            `).join("")}
          </div>
        </section>

        <section class="lg:col-span-5 u24-surface overflow-hidden">
          <div class="p-4 border-b border-light-outline-variant flex items-center justify-between">
            <h3 class="font-headline text-title-md text-light-on-surface">Top-up Packs (12 Months Valid)</h3>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-[10px] font-label">EXAMPLE</span>
          </div>
          <div class="divide-y divide-light-outline-variant">
            ${c.topups.map((pk) => `
              <div class="p-4 flex items-center justify-between gap-2">
                <div>
                  <p class="font-title text-label-lg text-light-on-surface">${esc(pk.label)}</p>
                  <p class="text-label-sm text-light-on-surface-variant">${esc(pk.validity)} • ${esc(pk.priceSample)}</p>
                </div>
                <button type="button" onclick="window.slrDemoTopup(${pk.credits})" class="min-h-[36px] px-3 rounded-sm bg-brand-green text-white font-label text-label-sm hover:opacity-90">+${pk.credits} Add</button>
              </div>
            `).join("")}
          </div>
        </section>
      </div>

      <!-- Credit History -->
      <section class="u24-surface p-5 flex flex-col gap-3">
        <h3 class="font-headline text-title-md text-light-on-surface">Credit History (EXAMPLE / DEMO)</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-body-sm">
            <thead>
              <tr class="border-b border-light-outline-variant text-label-sm text-light-on-surface-variant">
                <th class="py-2 pr-3">Date</th>
                <th class="py-2 pr-3">Kaam</th>
                <th class="py-2 pr-3">Detail</th>
                <th class="py-2 pr-3 text-right">Credit</th>
                <th class="py-2 pr-3 text-right">Balance</th>
                <th class="py-2">Batch Expiry</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-light-outline-variant">
              ${c.history.map((h) => `
                <tr>
                  <td class="py-2.5 pr-3 whitespace-nowrap">${esc(h.date)}</td>
                  <td class="py-2.5 pr-3 font-label">${esc(h.action)}</td>
                  <td class="py-2.5 pr-3 text-light-on-surface-variant">${esc(h.detail)}</td>
                  <td class="py-2.5 pr-3 text-right font-headline tabular-nums ${h.delta >= 0 ? "text-brand-green" : "text-brand-red"}">${h.delta >= 0 ? "+" + h.delta : h.delta}</td>
                  <td class="py-2.5 pr-3 text-right font-label tabular-nums">${h.balanceAfter}</td>
                  <td class="py-2.5 text-label-sm text-light-on-surface-variant">${esc(h.batchExpiry)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function deductCreditFIFO() {
    const c = state.credit;
    if (c.free.balance > 0) { c.free.balance -= 1; return "22 Dec 2026 (Free)"; }
    if (c.subscription.balance > 0) { c.subscription.balance -= 1; return "28 Feb 2027 (Sub)"; }
    if (c.topup.balance > 0) { c.topup.balance -= 1; return "14 Dec 2027 (Top-up)"; }
    return null;
  }

  window.slrOpenCreditConfirmModal = function (leadLabel) {
    const cur = totalCredits();
    if (cur <= 0) {
      showToast("0 credits remaining in DEMO — please use Add Top-up Pack (DEMO).");
      return;
    }
    const next = cur - 1;
    openModal(`
      <div class="p-5 flex flex-col gap-4">
        <div class="flex items-start justify-between gap-2">
          <div>
            <span class="px-2 py-0.5 rounded-sm bg-[#FEF3C7] text-[#92400E] text-label-sm font-label">CREDIT CONFIRMATION • DEMO</span>
            <h3 class="font-headline text-title-lg text-light-on-surface mt-1">This will deduct 1 credit</h3>
          </div>
          <button type="button" onclick="window.slrAnimateCloseModal()" aria-label="Close" class="w-8 h-8 rounded-sm bg-light-surface-container flex items-center justify-center">${icon("x", 16)}</button>
        </div>
        <p class="text-body-md text-light-on-surface-variant">Lead: <strong class="text-light-on-surface">${esc(leadLabel)}</strong></p>
        <div class="p-3 rounded-sm bg-light-surface-container flex items-center justify-between">
          <span class="text-body-md font-label">Credit Balance Change:</span>
          <strong class="font-headline text-title-lg text-brand-green tabular-nums">${cur} → ${next} Credits</strong>
        </div>
        <p class="text-label-sm text-light-on-surface-variant">FIFO Rule: Earliest expiring Free credits are used first (EXAMPLE).</p>
        <div class="grid grid-cols-2 gap-2.5">
          <button type="button" onclick="window.slrCloseModal()" class="min-h-[42px] rounded-sm border border-light-outline-variant font-label text-label-md">Cancel</button>
          <button id="slrConfirmDeductBtn" type="button" onclick="window.slrConfirmLeadCredit('${esc(leadLabel)}')" class="min-h-[42px] rounded-sm bg-brand-green text-white font-label text-label-md">Confirm (-1 Credit)</button>
        </div>
      </div>
    `);
  };

  window.slrConfirmLeadCredit = function (leadLabel) {
    const batchUsed = deductCreditFIFO();
    if (!batchUsed) return;
    const afterBal = totalCredits();
    state.credit.expiringSoonCount = state.credit.free.balance;
    state.credit.history.unshift({
      date: "15 Dec 2026",
      action: "Lead dekhi",
      detail: leadLabel + " (DEMO)",
      delta: -1,
      balanceAfter: afterBal,
      batchExpiry: batchUsed
    });
    state.credit.unlockedLeads.unshift({
      id: "lead-" + Date.now(),
      buyer: leadLabel.split("(")[0].trim(),
      material: leadLabel,
      city: "Delhi NCR",
      date: "15 Dec 2026",
      refundStatus: "none"
    });
    window.slrRefreshAfterCompanySave = function () {
      if (state.activeTab === "customers") renderCustomers();
      else if (state.activeTab === "scanner") renderScanner();
    };

    if (window.u24RenderQuickActions) {
      window.u24RenderQuickActions("slrQuickActionsSection", { variant: "seller" });
    }

    syncHeaderCredit();
    window.slrCloseModal();
    if (state.activeTab === "credit") renderCredit();
    else if (state.activeTab === "overview") renderOverview();
    showToast(`1 credit used (Balance ${afterBal}) • Lead unlocked (DEMO)`);
  };

  window.slrRefundFakeLead = function (leadId) {
    const ld = state.credit.unlockedLeads.find((x) => x.id === leadId);
    if (!ld || ld.refundStatus === "refunded") return;
    ld.refundStatus = "refunded";
    state.credit.free.balance += 1;
    const afterBal = totalCredits();
    state.credit.history.unshift({
      date: "15 Dec 2026",
      action: "Fake lead refund",
      detail: ld.buyer + " verified unreachable (DEMO)",
      delta: 1,
      balanceAfter: afterBal,
      batchExpiry: "22 Dec 2026 (Free)"
    });
    window.slrRefreshAfterCompanySave = function () {
      if (state.activeTab === "customers") renderCustomers();
      else if (state.activeTab === "scanner") renderScanner();
    };

    if (window.u24RenderQuickActions) {
      window.u24RenderQuickActions("slrQuickActionsSection", { variant: "seller" });
    }

    syncHeaderCredit();
    renderCredit();
    showToast("Fake lead approved (DEMO): +1 Credit refunded to wallet!");
  };

  window.slrDemoUpgradePlan = function (planName) { showToast(`Plan upgrade preview submitted for ${planName} (DEMO only)`); };

  window.slrDemoTopup = function (credits) {
    state.credit.topup.balance += credits;
    const afterBal = totalCredits();
    state.credit.history.unshift({
      date: "15 Dec 2026",
      action: "Top-up Credit (12 mo)",
      detail: `+${credits} Credits pack (DEMO)`,
      delta: credits,
      balanceAfter: afterBal,
      batchExpiry: "14 Dec 2027 (Top-up)"
    });
    window.slrRefreshAfterCompanySave = function () {
      if (state.activeTab === "customers") renderCustomers();
      else if (state.activeTab === "scanner") renderScanner();
    };

    if (window.u24RenderQuickActions) {
      window.u24RenderQuickActions("slrQuickActionsSection", { variant: "seller" });
    }

    syncHeaderCredit();
    renderCredit();
    showToast(`+${credits} Top-up Credits added (DEMO • Balance ${afterBal})`);
  };

  /* ========================================================================
     TAB 7: INLINE VISITING CARD SCANNER (Action-Only Scan Feedback)
     ======================================================================== */
  function renderScanner() {
    const el = document.getElementById("tab-scanner");
    if (!el) return;
    const savedCount = window.u24Companies ? window.u24Companies.getAll().length : 0;

    el.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="font-headline text-title-lg sm:text-headline-md text-light-on-surface">Scan Visiting Card (Seller CRM)</h2>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface border border-light-outline-variant text-label-sm font-label">DEMO OCR</span>
          </div>
          <p class="text-body-sm text-light-on-surface-variant">Scan Buyer/Supplier cards and save directly to My Companies &amp; Customers</p>
        </div>
        <button type="button" onclick="window.slrSwitchTab('customers')" class="min-h-[40px] px-3.5 rounded-sm bg-light-surface border border-light-outline-variant font-label text-label-md text-brand-green hover:border-brand-green">Customers List (${savedCount})</button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section class="lg:col-span-5 u24-surface p-4 flex flex-col gap-3">
          <div id="slrScanFrame" class="relative rounded-sm border border-dashed border-brand-green bg-brand-mint aspect-[16/10] overflow-hidden flex flex-col justify-between p-4">
            <div id="slrScanLine" hidden class="u24-scan-line-once z-20"></div>
            <div class="flex items-start justify-between gap-2">
              <div>
                <p id="slrPrevCompany" class="font-headline text-title-md text-light-on-surface">Visiting Card Frame (DEMO)</p>
                <p id="slrPrevCity" class="text-label-sm text-light-on-surface-variant">Choose Camera, Gallery upload, or preset card</p>
              </div>
              <span class="px-2 py-0.5 rounded-sm bg-white text-light-on-surface-variant text-[10px] font-label">DEMO</span>
            </div>
            <div class="flex items-end justify-between border-t border-light-outline-variant pt-2.5">
              <div>
                <p id="slrPrevPerson" class="font-title text-body-md font-label text-light-on-surface">Contact Name</p>
                <p id="slrPrevPhone" class="text-label-sm text-brand-green tabular-nums">+91 98XXX XX000</p>
              </div>
              ${icon("camera", 20, "text-brand-green")}
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button type="button" onclick="window.slrRunDemoScan('vikram')" class="min-h-[42px] px-3 rounded-sm bg-brand-green text-white font-label text-label-sm hover:opacity-90">Take Photo (Demo)</button>
            <label class="min-h-[42px] px-3 rounded-sm bg-light-surface border border-light-outline-variant font-label text-label-sm text-center inline-flex items-center justify-center cursor-pointer hover:border-brand-green">
              Upload from Gallery
              <input id="slrScanFileInp" type="file" accept="image/*" class="hidden" onchange="window.slrRunDemoScan('gallery')" />
            </label>
            <button type="button" onclick="window.slrClearScanForm()" class="min-h-[42px] px-3 rounded-sm bg-light-surface-container border border-light-outline-variant font-label text-label-sm">Fill Manually</button>
          </div>

          <div class="border-t border-light-outline-variant pt-3">
            <p class="text-label-sm text-light-on-surface-variant mb-2">Quick DEMO Card Presets:</p>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="window.slrRunDemoScan('vikram')" class="px-3 py-1.5 rounded-sm bg-light-surface border border-light-outline-variant text-label-sm font-label hover:border-brand-green">StarFlex Pipes (New Buyer)</button>
              <button type="button" onclick="window.slrRunDemoScan('balaji')" class="px-3 py-1.5 rounded-sm bg-[#FEF3C7] text-[#92400E] text-label-sm font-label">Balaji Polymers (Duplicate Test)</button>
              <button type="button" onclick="window.slrRunDemoScan('transporter')" class="px-3 py-1.5 rounded-sm bg-light-surface border border-light-outline-variant text-label-sm font-label hover:border-brand-green">Sukhbir Logistics (Transporter)</button>
            </div>
          </div>
        </section>

        <section class="lg:col-span-7 u24-surface p-5 flex flex-col gap-3">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-headline text-title-md text-light-on-surface">2. Review Details &amp; Relation Tag</h3>
            <span class="text-label-sm text-light-on-surface-variant inline-flex items-center gap-1">${icon("shield-check", 14, "text-brand-green")} Private to Seller</span>
          </div>

          <div id="slrScanDupWarn" hidden class="p-3 rounded-sm bg-[#FEF3C7] text-[#92400E] text-body-sm font-label"></div>

          <form id="slrScanSaveForm" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label for="scCompany" class="block text-label-md mb-1">Company Name</label><input id="scCompany" type="text" required placeholder="e.g. StarFlex Pipe Industries (DEMO)" class="w-full min-h-[42px] rounded-sm border-light-outline-variant text-body-md" /></div>
            <div><label for="scPerson" class="block text-label-md mb-1">Person Name</label><input id="scPerson" type="text" required placeholder="e.g. Manoj Tiwari (DEMO)" class="w-full min-h-[42px] rounded-sm border-light-outline-variant text-body-md" /></div>
            <div><label for="scMobile" class="block text-label-md mb-1">Mobile / WhatsApp (Masked DEMO)</label><input id="scMobile" type="text" required placeholder="+91 98XXX XX412" class="w-full min-h-[42px] rounded-sm border-light-outline-variant text-body-md" /></div>
            <div><label for="scCity" class="block text-label-md mb-1">City</label><input id="scCity" type="text" required placeholder="Delhi NCR" class="w-full min-h-[42px] rounded-sm border-light-outline-variant text-body-md" /></div>
            <div><label for="scMaterial" class="block text-label-md mb-1">Primary Material</label><input id="scMaterial" type="text" value="PVC Resin SG-5" class="w-full min-h-[42px] rounded-sm border-light-outline-variant text-body-md" /></div>
            <div><label for="scGst" class="block text-label-md mb-1">GSTIN (Optional DEMO)</label><input id="scGst" type="text" placeholder="Optional" class="w-full min-h-[42px] rounded-sm border-light-outline-variant text-body-md" /></div>
            <div class="sm:col-span-2">
              <span class="block text-label-md mb-1.5">Relation Tag:</span>
              <div class="flex flex-wrap gap-2">
                ${[
                  { v: "Buyer", lbl: "This company buys from me (Buyer)" },
                  { v: "Supplier", lbl: "I buy from this company (Supplier)" },
                  { v: "Transporter", lbl: "Transporter" },
                  { v: "Consultant", lbl: "Consultant" }
                ].map((r, i) => `
                  <label class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container text-label-sm font-label cursor-pointer">
                    <input type="checkbox" name="scRelation" value="${r.v}" ${i === 0 ? "checked" : ""} class="rounded text-brand-green focus:ring-brand-green" />
                    <span>${r.lbl}</span>
                  </label>
                `).join("")}
              </div>
            </div>
            <div class="sm:col-span-2"><label for="scNotes" class="block text-label-md mb-1">Notes</label><input id="scNotes" type="text" placeholder="Follow-up note (DEMO)" class="w-full min-h-[42px] rounded-sm border-light-outline-variant text-body-md" /></div>
            <div class="sm:col-span-2 flex flex-wrap gap-2 pt-1">
              <button type="submit" class="flex-1 min-h-[46px] px-4 rounded-sm bg-brand-green text-white font-label text-label-lg hover:opacity-90">Save to Customers (DEMO)</button>
            </div>
          </form>
          <div id="slrScanSuccess" hidden class="p-3.5 rounded-sm bg-light-primary-container text-light-on-primary-container text-body-sm font-label"></div>
        </section>
      </div>
    `;

    const companyInp = document.getElementById("scCompany");
    const mobileInp = document.getElementById("scMobile");
    function checkDup() {
      const box = document.getElementById("slrScanDupWarn");
      if (!box || !window.u24Companies) return;
      const dup = window.u24Companies.findDuplicate(mobileInp.value, companyInp.value);
      if (dup) {
        box.hidden = false;
        box.textContent = `Duplicate Alert (DEMO): "${dup.companyName}" (${dup.mobile}) already saved in My Companies!`;
      } else {
        box.hidden = true;
      }
    }
    if (companyInp) companyInp.addEventListener("input", checkDup);
    if (mobileInp) mobileInp.addEventListener("input", checkDup);

    const form = document.getElementById("slrScanSaveForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const rels = Array.from(form.querySelectorAll('input[name="scRelation"]:checked')).map((c) => c.value);
        const created = window.u24Companies.add({
          companyName: companyInp.value.trim(),
          personName: document.getElementById("scPerson").value.trim(),
          mobile: mobileInp.value.trim(),
          city: document.getElementById("scCity").value.trim(),
          materials: [document.getElementById("scMaterial").value.trim() || "PVC Resin"],
          relations: rels.length ? rels : ["Buyer"],
          gst: document.getElementById("scGst").value.trim(),
          notes: document.getElementById("scNotes").value.trim() || "Saved via Seller Visiting Card Scanner (DEMO)"
        });
        const ok = document.getElementById("slrScanSuccess");
        if (ok) {
          ok.hidden = false;
          ok.innerHTML = `${esc(created.companyName)} saved privately to My Companies &amp; Customers tab! <button type="button" onclick="window.slrSwitchTab('customers')" class="underline ml-1">View in Customers Tab</button>`;
        }
        showToast(`${created.companyName} saved to Customers`);
      });
    }
  }

  window.slrRunDemoScan = function (presetKey) {
    const presets = {
      vikram: { company: "StarFlex Pipe Industries (DEMO)", person: "Manoj Tiwari (DEMO)", mobile: "+91 98XXX XX789", city: "Delhi NCR", mat: "PVC Resin SG-5", note: "Interested in 5T monthly supply (DEMO)" },
      balaji: { company: "Shree Balaji Polymers", person: "Rajesh Agrawal (DEMO)", mobile: "+91 98XXX XX412", city: "Delhi NCR", mat: "PVC Resin", note: "Duplicate contact test card" },
      transporter: { company: "Rathore Roadlines (DEMO)", person: "Mahendra Singh (DEMO)", mobile: "+91 97XXX XX510", city: "Ahmedabad", mat: "Shared Truck • 10T", note: "Ahmedabad -> Delhi route fleet" },
      gallery: { company: "Narmada Tubes Pvt Ltd (DEMO)", person: "Ketan Desai (DEMO)", mobile: "+91 99XXX XX612", city: "Vadodara", mat: "HDPE Blow", note: "Uploaded gallery card DEMO OCR" }
    };
    const p = presets[presetKey] || presets.vikram;
    const line = document.getElementById("slrScanLine");
    if (line && !(window.u24IsReducedMotion && window.u24IsReducedMotion())) {
      line.hidden = false;
      setTimeout(() => { line.hidden = true; }, 920);
    }
    const set = (id, v) => { const f = document.getElementById(id); if (f) f.value = v; };
    set("scCompany", p.company); set("scPerson", p.person); set("scMobile", p.mobile);
    set("scCity", p.city); set("scMaterial", p.mat); set("scNotes", p.note);
    document.getElementById("slrPrevCompany").textContent = p.company;
    document.getElementById("slrPrevCity").textContent = p.city + " • " + p.mat;
    document.getElementById("slrPrevPerson").textContent = p.person;
    document.getElementById("slrPrevPhone").textContent = p.mobile;

    const dup = window.u24Companies && window.u24Companies.findDuplicate(p.mobile, p.company);
    const box = document.getElementById("slrScanDupWarn");
    if (box) {
      box.hidden = !dup;
      if (dup) box.textContent = `Duplicate Alert (DEMO): "${dup.companyName}" (${dup.mobile}) already saved in My Companies!`;
    }
  };

  window.slrClearScanForm = function () {
    ["scCompany", "scPerson", "scMobile", "scCity", "scGst", "scNotes"].forEach((id) => {
      const f = document.getElementById(id);
      if (f) f.value = "";
    });
    const dup = document.getElementById("slrScanDupWarn");
    if (dup) dup.hidden = true;
  };

  /* ========================================================================
     SHARED MODALS (Consistent Lucide Close Icons, Zero Emoji)
     ======================================================================== */
  function openModal(innerHtml) {
    const root = document.getElementById("slrModalRoot");
    if (!root) return;
    root.innerHTML = `
      <div id="slrModalBackdrop" class="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true">
        <div class="w-full max-w-lg max-h-[90vh] overflow-y-auto u24-overlay-card">
          ${innerHtml}
        </div>
      </div>
    `;
    const bd = document.getElementById("slrModalBackdrop");
    if (bd) {
      if (typeof window.u24PrepareModalOpen === "function") window.u24PrepareModalOpen(bd);
      bd.addEventListener("click", (e) => {
        if (e.target.id === "slrModalBackdrop") window.slrAnimateCloseModal();
      });
    }
  }

  window.slrAnimateCloseModal = function (afterCb) {
    const root = document.getElementById("slrModalRoot");
    const bd = document.getElementById("slrModalBackdrop");
    if (bd && typeof window.u24CloseModal === "function") {
      window.u24CloseModal(bd, () => {
        if (root) root.innerHTML = "";
        if (typeof afterCb === "function") afterCb();
      });
    } else {
      if (root) root.innerHTML = "";
      if (typeof afterCb === "function") afterCb();
    }
  };

  window.slrCloseModal = function () {
    const bd = document.getElementById("slrModalBackdrop");
    if (bd && bd.__u24CloseTimer) { clearTimeout(bd.__u24CloseTimer); bd.__u24CloseTimer = null; }
    const root = document.getElementById("slrModalRoot");
    if (root) root.innerHTML = "";
  };

  window.slrDemoCall = function (person, maskedPhone) {
    showToast(`Calling ${person} (${maskedPhone}) — DEMO preview only`);
  };

  window.slrOpenAddDealModal = function () {
    openModal(`
      <div class="p-5 flex flex-col gap-3.5">
        <div class="flex items-center justify-between">
          <h3 class="font-headline text-title-lg text-light-on-surface">Add New Pipeline Deal (DEMO)</h3>
          <button type="button" onclick="window.slrAnimateCloseModal()" aria-label="Close" class="w-8 h-8 rounded-sm bg-light-surface-container flex items-center justify-center">${icon("x", 16)}</button>
        </div>
        <form id="slrAddDealForm" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="sm:col-span-2"><label class="block text-label-md mb-1">Buyer Company</label><input id="ndComp" type="text" required placeholder="e.g. Metro Extrusions (DEMO)" class="w-full rounded-sm border-light-outline-variant text-body-md" /></div>
          <div><label class="block text-label-md mb-1">Contact Person</label><input id="ndPerson" type="text" required placeholder="e.g. Rohit Sethi" class="w-full rounded-sm border-light-outline-variant text-body-md" /></div>
          <div><label class="block text-label-md mb-1">City</label><input id="ndCity" type="text" required value="Delhi NCR" class="w-full rounded-sm border-light-outline-variant text-body-md" /></div>
          <div><label class="block text-label-md mb-1">Material</label><select id="ndMat" class="w-full rounded-sm border-light-outline-variant text-body-md"><option>PVC Resin</option><option>HDPE</option><option>PP Granules</option><option>Steel TMT</option><option>Calcium Carbonate</option></select></div>
          <div><label class="block text-label-md mb-1">Deal Amount (₹ SAMPLE)</label><input id="ndAmt" type="number" min="25000" step="5000" value="425000" required class="w-full rounded-sm border-light-outline-variant text-body-md" /></div>
          <div><label class="block text-label-md mb-1">Stage</label><select id="ndStage" class="w-full rounded-sm border-light-outline-variant text-body-md"><option>New Lead</option><option>Contacted</option><option>Quote Sent</option><option>Negotiation</option></select></div>
          <div><label class="block text-label-md mb-1">Probability (%)</label><input id="ndProb" type="number" min="10" max="95" value="60" class="w-full rounded-sm border-light-outline-variant text-body-md" /></div>
          <div class="sm:col-span-2 flex gap-2 pt-1">
            <button type="button" onclick="window.slrAnimateCloseModal()" class="flex-1 min-h-[42px] rounded-sm border border-light-outline-variant font-label">Cancel</button>
            <button type="submit" class="flex-1 min-h-[42px] rounded-sm bg-brand-green text-white font-label">Save Deal</button>
          </div>
        </form>
      </div>
    `);
    document.getElementById("slrAddDealForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const amt = Number(document.getElementById("ndAmt").value) || 350000;
      const newDeal = {
        id: "deal-" + Date.now(),
        company: document.getElementById("ndComp").value.trim(),
        person: document.getElementById("ndPerson").value.trim(),
        maskedPhone: "+91 98XXX XX910",
        material: document.getElementById("ndMat").value,
        grade: "Standard Grade",
        qtyKg: 5000,
        city: document.getElementById("ndCity").value.trim(),
        amountSample: amt,
        netProfitSample: Math.round(amt * 0.135),
        closingDate: "28 Dec 2026",
        closingInDays: 10,
        probability: Number(document.getElementById("ndProb").value) || 50,
        lastContact: "Just added",
        creditUsed: false,
        stage: document.getElementById("ndStage").value,
        lostReason: ""
      };
      state.deals.unshift(newDeal);
      window.slrCloseModal();
      window.slrSwitchTab("pipeline");
      showToast(`Added ${newDeal.company} to ${newDeal.stage}`);
    });
  };

  function openLostReasonModal(deal) {
    openModal(`
      <div class="p-5 flex flex-col gap-3.5">
        <div class="flex items-center justify-between">
          <h3 class="font-headline text-title-lg text-brand-red">Mark Deal Lost — Select Reason</h3>
          <button type="button" onclick="window.slrAnimateCloseModal(() => window.slrRenderCurrent())" aria-label="Close" class="w-8 h-8 rounded-sm bg-light-surface-container flex items-center justify-center">${icon("x", 16)}</button>
        </div>
        <p class="text-body-sm text-light-on-surface-variant">Deal: <strong>${esc(deal.company)}</strong> (${formatINR(deal.amountSample)} SAMPLE)</p>
        <form id="slrLostForm" class="flex flex-col gap-3">
          <select id="slrLostSelect" class="w-full rounded-sm border-light-outline-variant text-body-md">
            <option>Price Too High (Rate Difference)</option>
            <option>Purchased From Competitor</option>
            <option>Delivery Time / Freight Issue</option>
            <option>Payment Credit Terms Mismatch</option>
            <option>Other / Postponed Requirement</option>
          </select>
          <input id="slrLostNote" type="text" placeholder="Optional note..." class="w-full rounded-sm border-light-outline-variant text-body-md" />
          <div class="grid grid-cols-2 gap-2">
            <button type="button" onclick="window.slrCloseModal(); window.slrRenderCurrent();" class="min-h-[42px] rounded-sm border border-light-outline-variant font-label">Cancel</button>
            <button type="submit" class="min-h-[42px] rounded-sm bg-brand-red text-white font-label">Confirm Lost</button>
          </div>
        </form>
      </div>
    `);
    document.getElementById("slrLostForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const r = document.getElementById("slrLostSelect").value;
      const n = document.getElementById("slrLostNote").value.trim();
      window.slrCloseModal();
      window.slrMoveDealStage(deal.id, "Lost", n ? `${r} — ${n}` : r);
    });
  }

  window.slrRenderCurrent = function () { renderActiveTab(state.activeTab); };

  window.slrOpenCompanyDetail = function (companyId) {
    const c = window.u24Companies && window.u24Companies.getById(companyId);
    if (!c) return;
    const orders = Array.isArray(c.buyerOrders) && c.buyerOrders.length ? c.buyerOrders : [
      { date: c.lastDealDate || "10 Dec 2026", material: (c.materials || ["PVC Resin"])[0], qtyKg: 3000, rateKg: 84.5, totalSample: c.totalAmountSample || 253500, status: c.pendingPaymentSample ? `Pending ${formatINR(c.pendingPaymentSample)}` : "Paid (SAMPLE)" }
    ];
    openModal(`
      <div class="p-5 flex flex-col gap-4">
        <div class="flex items-start justify-between gap-2 border-b border-light-outline-variant pb-3">
          <div>
            ${relationDot((c.relations || ["Buyer"])[0])}
            <h3 class="font-headline text-title-lg text-light-on-surface mt-1">${esc(c.companyName)}</h3>
            <p class="text-body-sm text-light-on-surface-variant">${esc(c.personName)} • ${esc(c.city)} • ${esc(c.mobile)}</p>
          </div>
          <button type="button" onclick="window.slrCloseModal()" aria-label="Close" class="w-8 h-8 rounded-sm bg-light-surface-container flex items-center justify-center shrink-0">${icon("x", 16)}</button>
        </div>

        <div class="grid grid-cols-2 divide-x divide-light-outline-variant border border-light-outline-variant rounded-sm text-body-sm">
          <div class="p-3 bg-brand-mint"><span class="text-label-sm text-light-on-surface-variant block">Total Sales (SAMPLE)</span><strong class="font-headline text-title-md text-brand-green tabular-nums">${formatINR(c.totalAmountSample)}</strong></div>
          <div class="p-3"><span class="text-label-sm text-[#92400E] block">Pending Payment</span><strong class="font-headline text-title-md text-brand-red tabular-nums">${formatINR(c.pendingPaymentSample || 0)}</strong></div>
        </div>

        <div>
          <h4 class="font-headline text-label-lg text-light-on-surface mb-1.5">What This Company Bought From Me (Order History • SAMPLE)</h4>
          <div class="overflow-x-auto border border-light-outline-variant rounded-sm">
            <table class="w-full text-left text-label-sm">
              <thead class="bg-light-surface-container text-light-on-surface-variant">
                <tr><th class="p-2">Date</th><th class="p-2">Material</th><th class="p-2 text-right">Qty</th><th class="p-2 text-right">Total</th><th class="p-2">Status</th></tr>
              </thead>
              <tbody class="divide-y divide-light-outline-variant">
                ${orders.map((o) => `<tr><td class="p-2">${esc(o.date)}</td><td class="p-2 font-label">${esc(o.material)}</td><td class="p-2 text-right tabular-nums">${o.qtyKg} kg</td><td class="p-2 text-right font-label tabular-nums">${formatINR(o.totalSample)}</td><td class="p-2">${esc(o.status)}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h4 class="font-headline text-label-lg text-light-on-surface mb-1.5">Notes Timeline &amp; Follow-up</h4>
          <div class="divide-y divide-light-outline-variant border border-light-outline-variant rounded-sm max-h-28 overflow-y-auto mb-2">
            ${(c.notesTimeline || []).map((n) => `<div class="p-2 text-label-sm"><strong>${esc(n.date)}:</strong> ${esc(n.text)}</div>`).join("")}
          </div>
          <form id="slrCompanyNoteForm" class="flex gap-2">
            <input id="slrCompanyNoteInput" type="text" placeholder="Add follow-up note..." required class="flex-1 rounded-sm border-light-outline-variant text-body-sm" />
            <button type="submit" class="px-3 py-1.5 rounded-sm bg-light-surface border border-brand-green text-brand-green text-label-sm font-label">Add Note</button>
          </form>
        </div>

        <div class="grid grid-cols-3 gap-2 pt-1">
          <button type="button" onclick="window.slrDemoCall('${esc(c.personName)}', '${esc(c.mobile)}')" class="min-h-[40px] rounded-sm border border-light-outline-variant font-label text-label-sm">Call</button>
          <a href="${window.u24WhatsappUrl("Hi " + c.personName + ", sharing updated Useus24 material rate quote.")}" target="_blank" rel="noopener noreferrer" class="min-h-[40px] rounded-sm border border-brand-green text-brand-green font-label text-label-sm inline-flex items-center justify-center">WhatsApp</a>
          <button type="button" onclick="window.slrCloseModal(); window.u24OpenQuoteModal('pvc-resin-sg5', null, '${esc(c.companyName)} (${esc((c.materials || ["PVC Resin"])[0])})');" class="min-h-[40px] rounded-sm bg-brand-green text-white font-label text-label-sm">Send Quote</button>
        </div>
      </div>
    `);
    document.getElementById("slrCompanyNoteForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("slrCompanyNoteInput").value.trim();
      if (!val) return;
      window.u24Companies.addNote(companyId, val);
      window.slrOpenCompanyDetail(companyId);
      showToast("Note added to company timeline");
    });
  };

  window.slrOpenAddFollowupModal = function (defaultDate) {
    const dt = defaultDate || state.selectedDate || "2026-12-15";
    openModal(`
      <div class="p-5 flex flex-col gap-3.5">
        <div class="flex items-center justify-between">
          <h3 class="font-headline text-title-lg text-light-on-surface">Add Follow-up / Event (DEMO)</h3>
          <button type="button" onclick="window.slrAnimateCloseModal()" aria-label="Close" class="w-8 h-8 rounded-sm bg-light-surface-container flex items-center justify-center">${icon("x", 16)}</button>
        </div>
        <form id="slrFollowupForm" class="flex flex-col gap-3">
          <div><label class="block text-label-md mb-1">Title</label><input id="fuTitle" type="text" required placeholder="e.g. Call regarding 5T HDPE price" class="w-full rounded-sm border-light-outline-variant text-body-md" /></div>
          <div class="grid grid-cols-2 gap-2.5">
            <div><label class="block text-label-md mb-1">Date (Dec 2026)</label><input id="fuDate" type="date" value="${esc(dt)}" required class="w-full rounded-sm border-light-outline-variant text-body-md" /></div>
            <div><label class="block text-label-md mb-1">Type</label><select id="fuType" class="w-full rounded-sm border-light-outline-variant text-body-md"><option>Follow-up</option><option>Delivery</option><option>Payment Reminder</option><option>Meeting</option></select></div>
          </div>
          <div><label class="block text-label-md mb-1">Company</label><input id="fuCompany" type="text" required value="Shree Balaji Polymers (DEMO)" class="w-full rounded-sm border-light-outline-variant text-body-md" /></div>
          <div class="grid grid-cols-2 gap-2 pt-1">
            <button type="button" onclick="window.slrCloseModal()" class="min-h-[42px] rounded-sm border border-light-outline-variant font-label">Cancel</button>
            <button type="submit" class="min-h-[42px] rounded-sm bg-brand-green text-white font-label">Save Event</button>
          </div>
        </form>
      </div>
    `);
    document.getElementById("slrFollowupForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const d = document.getElementById("fuDate").value;
      state.events.push({
        id: "ev-" + Date.now(),
        date: d,
        time: "11:00 AM",
        title: document.getElementById("fuTitle").value.trim(),
        company: document.getElementById("fuCompany").value.trim(),
        type: document.getElementById("fuType").value,
        overdue: false,
        done: false
      });
      state.selectedDate = d;
      window.slrCloseModal();
      renderSchedule();
      showToast("Follow-up scheduled");
    });
  };

  window.slrOpenInvoiceModal = function (invId) {
    const o = state.financeOrders.find((x) => x.id === invId) || state.financeOrders[0];
    if (!o) return;
    openModal(`
      <div class="p-5 flex flex-col gap-3">
        <div class="flex items-center justify-between border-b border-light-outline-variant pb-2">
          <div>
            <span class="px-2 py-0.5 rounded-sm bg-light-surface-container text-[11px] font-label">GST TAX INVOICE • DEMO PREVIEW</span>
            <h3 class="font-headline text-title-lg text-light-on-surface mt-1">${esc(o.id)}</h3>
          </div>
          <button type="button" onclick="window.slrAnimateCloseModal()" aria-label="Close" class="w-8 h-8 rounded-sm bg-light-surface-container flex items-center justify-center">${icon("x", 16)}</button>
        </div>
        <div class="text-body-sm divide-y divide-light-outline-variant border border-light-outline-variant rounded-sm">
          <p class="p-2.5"><strong>Seller:</strong> Gujarat Polychem LLP (DEMO) • GSTIN: 24AAACG0000P1Z8 (DEMO)</p>
          <p class="p-2.5"><strong>Buyer:</strong> ${esc(o.company)}</p>
          <p class="p-2.5"><strong>Material:</strong> ${esc(o.material)} (${o.qtyKg.toLocaleString("en-IN")} kg)</p>
          <p class="p-2.5"><strong>Gross Invoice Value (SAMPLE):</strong> ${formatINR(o.saleSample)}</p>
          <p class="p-2.5"><strong>Payment Status:</strong> ${esc(o.status)}</p>
        </div>
        <div class="flex justify-end">
          <button type="button" onclick="window.slrCloseModal()" class="min-h-[40px] px-4 rounded-sm bg-brand-green text-white font-label text-label-md">Close Preview</button>
        </div>
      </div>
    `);
  };

  window.slrOpenAccountSheet = function () {
    const cTotal = totalCredits();
    openModal(`
      <div class="p-5 flex flex-col gap-3">
        <div class="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
          <div>
            <h3 class="font-headline text-title-lg text-light-on-surface">Gujarat Polychem LLP (DEMO)</h3>
            <p class="text-label-sm text-light-on-surface-variant">Ahmedabad • Seller CRM Account</p>
          </div>
          <button type="button" onclick="window.slrAnimateCloseModal()" aria-label="Close" class="w-8 h-8 rounded-sm bg-light-surface-container flex items-center justify-center">${icon("x", 16)}</button>
        </div>
        <div class="p-3.5 rounded-sm bg-brand-mint flex items-center justify-between">
          <div><span class="text-label-sm text-light-on-surface-variant">My Credits (EXAMPLE)</span><p class="font-headline text-title-lg text-brand-green tabular-nums">${cTotal} Credits</p></div>
          <button type="button" onclick="window.slrCloseModal(); window.slrSwitchTab('credit');" class="px-3 py-1.5 rounded-sm bg-brand-green text-white text-label-sm font-label">Open Credit Wallet</button>
        </div>
        <div class="divide-y divide-light-outline-variant">
          <button type="button" onclick="window.slrCloseModal(); window.slrSwitchTab('customers');" class="w-full min-h-[44px] px-2 text-left font-label text-body-md hover:bg-light-surface-container rounded-sm">My Companies &amp; Customers</button>
          <button type="button" onclick="window.slrCloseModal(); window.slrSwitchTab('schedule');" class="w-full min-h-[44px] px-2 text-left font-label text-body-md hover:bg-light-surface-container rounded-sm">Schedule &amp; Follow-ups</button>
          <a href="${window.u24Url("/customer-dashboard")}" class="w-full min-h-[44px] px-2 flex items-center font-label text-body-md text-brand-green hover:bg-light-surface-container rounded-sm">Switch to Customer Dashboard</a>
          <a href="${window.u24Url("/driver-dashboard")}" class="w-full min-h-[44px] px-2 flex items-center font-label text-body-md hover:bg-light-surface-container rounded-sm">Switch to Driver Dashboard</a>
          <a href="${window.u24Url("/")}" class="w-full min-h-[44px] px-2 flex items-center font-label text-body-md hover:bg-light-surface-container rounded-sm">Back to Exchange Home</a>
        </div>
      </div>
    `);
  };

  document.addEventListener("DOMContentLoaded", () => {
    [
      ["slrBrandHomeLink", "/"],
      ["slrSwitchToCustomer", "/customer-dashboard"],
      ["slrSwitchToDriver", "/driver-dashboard"],
      ["slrListMaterialLink", "/sell"],
      ["slrFooterHomeLink", "/"],
      ["slrFooterSellLink", "/sell"],
      ["slrFooterCustLink", "/customer-dashboard"],
      ["slrFooterDrvLink", "/driver-dashboard"]
    ].forEach(([id, route]) => {
      const a = document.getElementById(id);
      if (a && window.u24Url) a.href = window.u24Url(route);
    });

    const bellBtn = document.getElementById("slrBellBtn");
    const notifPop = document.getElementById("slrNotifPopover");
    const notifClose = document.getElementById("slrNotifClose");
    if (bellBtn && notifPop) {
      bellBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        notifPop.hidden = !notifPop.hidden;
      });
      if (notifClose) notifClose.addEventListener("click", () => { notifPop.hidden = true; });
      document.addEventListener("click", (e) => {
        if (!notifPop.hidden && !notifPop.contains(e.target) && e.target !== bellBtn) notifPop.hidden = true;
      });
    }

    const topSearch = document.getElementById("slrTopSearch");
    if (topSearch) {
      topSearch.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          state.pipeSearch = topSearch.value;
          state.custSearch = topSearch.value;
          window.slrSwitchTab(state.activeTab === "customers" ? "customers" : "pipeline");
        }
      });
    }

    window.slrRefreshAfterCompanySave = function () {
      if (state.activeTab === "customers") renderCustomers();
      else if (state.activeTab === "scanner") renderScanner();
    };

    if (window.u24RenderQuickActions) {
      window.u24RenderQuickActions("slrQuickActionsSection", { variant: "seller" });
    }

    syncHeaderCredit();
    renderOverview();

    const hashTab = (window.location.hash || "").replace(/^#/, "");
    const validTabs = ["overview", "pipeline", "customers", "schedule", "profit", "credit", "scanner"];
    const startTab = validTabs.includes(hashTab) ? hashTab : "overview";
    if (startTab !== "overview") window.slrSwitchTab(startTab);
    else slideTabPill("overview");

    window.addEventListener("resize", () => slideTabPill(state.activeTab));
  });
})();
