"use strict";

/* ------------------------------------------------------------------ *
 * NexaPulse AI — Sales Command Center (public portfolio demo)
 *
 * SYNTHETIC sample data, generated in the browser with a seeded RNG.
 * No real company data is used. The Ask AI panel answers from this
 * data with a built-in analytics engine, and can optionally upgrade
 * to a live LLM through the secure Vercel function in api/ask.js —
 * the API token lives only in Vercel environment variables, never
 * in this file, the browser, or GitHub.
 * ------------------------------------------------------------------ */

function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20270101);
const pickWeighted = (items) => {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let roll = rand() * total;
  for (const item of items) { roll -= item.weight; if (roll <= 0) return item; }
  return items[items.length - 1];
};

const CATEGORIES = [
  { name: "Electronics", weight: 22, basePrice: 8500 },
  { name: "Fashion", weight: 25, basePrice: 3800 },
  { name: "Home & Living", weight: 15, basePrice: 6500 },
  { name: "Beauty", weight: 13, basePrice: 2200 },
  { name: "Sports & Fitness", weight: 10, basePrice: 4800 },
  { name: "Grocery", weight: 8, basePrice: 1200 },
  { name: "Toys & Games", weight: 4, basePrice: 1900 },
  { name: "Books & Media", weight: 3, basePrice: 800 },
];
const CHANNELS = [
  { name: "Mobile App", weight: 38 },
  { name: "Website", weight: 27 },
  { name: "Retail Store", weight: 20 },
  { name: "Marketplace", weight: 10 },
  { name: "Social Commerce", weight: 5 },
];
const STORES = [ // regions
  { name: "Bengaluru", weight: 26 },
  { name: "Mumbai", weight: 22 },
  { name: "Delhi NCR", weight: 19 },
  { name: "Hyderabad", weight: 14 },
  { name: "Chennai", weight: 11 },
  { name: "Pune", weight: 8 },
];

const MONTHS = [];
for (let i = 0; i < 18; i += 1) MONTHS.push(new Date(2025, 6 + i, 1)); // Jul 2025 … Dec 2026
const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const monthLabel = (d) => d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });

function generateOrders() {
  const orders = [];
  let id = 1;
  MONTHS.forEach((monthStart, monthIndex) => {
    const seasonal = [0.94, 0.92, 1.03, 1.0, 1.06, 0.97, 0.95, 1.05, 1.13, 1.3, 1.36, 1.24][monthStart.getMonth()];
    const orderCount = Math.round(165 * Math.pow(1.075, monthIndex) * seasonal * (0.92 + rand() * 0.16));
    const repeatProbability = 0.18 + monthIndex * 0.012;
    for (let n = 0; n < orderCount; n += 1) {
      const category = pickWeighted(CATEGORIES);
      const channel = pickWeighted(CHANNELS);
      const store = pickWeighted(STORES);
      const dayWeights = [1.18, 0.9, 0.94, 1.02, 0.96, 1.08, 1.32]; // Sun … Sat
      let date = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1 + Math.floor(rand() * 28));
      if (rand() > dayWeights[date.getDay()] / 1.32) {
        date = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1 + Math.floor(rand() * 28));
      }
      const pieces = rand() < 0.62 ? 1 : rand() < 0.86 ? 2 : rand() < 0.96 ? 3 : 4;
      const priceFactor = 0.45 + rand() * rand() * 2.1;
      const unitPrice = Math.max(149, Math.round(category.basePrice * priceFactor / 10) * 10);
      const discount = rand() < 0.42 ? 0.04 + rand() * 0.16 : 0;
      orders.push({
        id: id++, date, month: monthKey(monthStart),
        category: category.name, channel: channel.name, store: store.name,
        customerType: rand() < repeatProbability ? "Repeat" : "New",
        pieces, netSales: Math.round(pieces * unitPrice * (1 - discount)),
      });
    }
  });
  return orders;
}
const ORDERS = generateOrders();

/* ----------------------------- helpers ----------------------------- */
const $ = (id) => document.getElementById(id);
const inr = (value) => {
  if (Math.abs(value) >= 1e7) return `₹${(value / 1e7).toFixed(2)} Cr`;
  if (Math.abs(value) >= 1e5) return `₹${(value / 1e5).toFixed(1)} L`;
  if (Math.abs(value) >= 1e3) return `₹${(value / 1e3).toFixed(1)} k`;
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
};
const num = (value) => Math.round(value).toLocaleString("en-IN");
const pct = (value, digits = 1) => `${value.toFixed(digits)}%`;
const sumBy = (rows, keyFn, valueFn = (r) => r.netSales) => {
  const map = new Map();
  rows.forEach((row) => map.set(keyFn(row), (map.get(keyFn(row)) || 0) + valueFn(row)));
  return map;
};
const sortedEntries = (map) => [...map.entries()].sort((a, b) => b[1] - a[1]);

function fillSelect(select, values) {
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value; option.textContent = value;
    select.appendChild(option);
  });
}
fillSelect($("categoryFilter"), CATEGORIES.map((c) => c.name));
fillSelect($("channelFilter"), CHANNELS.map((c) => c.name));
fillSelect($("storeFilter"), STORES.map((s) => s.name));

function currentFilters() {
  return {
    period: Number($("periodFilter").value),
    category: $("categoryFilter").value,
    channel: $("channelFilter").value,
    store: $("storeFilter").value,
  };
}
function filteredOrders(ignorePeriod = false) {
  const f = currentFilters();
  const allowedMonths = new Set(MONTHS.slice(-f.period).map(monthKey));
  return ORDERS.filter((order) =>
    (ignorePeriod || allowedMonths.has(order.month)) &&
    (f.category === "All" || order.category === f.category) &&
    (f.channel === "All" || order.channel === f.channel) &&
    (f.store === "All" || order.store === f.store));
}

function forecastNext(values, steps = 3) {
  const n = values.length;
  if (n < 2) return Array(steps).fill(values[0] || 0);
  const meanX = (n - 1) / 2;
  const meanY = values.reduce((a, b) => a + b, 0) / n;
  let numerator = 0, denominator = 0;
  values.forEach((y, x) => { numerator += (x - meanX) * (y - meanY); denominator += (x - meanX) ** 2; });
  const slope = denominator ? numerator / denominator : 0;
  const intercept = meanY - slope * meanX;
  return Array.from({ length: steps }, (_, i) => Math.max(0, intercept + slope * (n + i)));
}

function computeStats(rows) {
  const f = currentFilters();
  const visibleMonths = MONTHS.slice(-f.period);
  const totalSales = rows.reduce((s, r) => s + r.netSales, 0);
  const totalPieces = rows.reduce((s, r) => s + r.pieces, 0);
  const repeatOrders = rows.filter((r) => r.customerType === "Repeat").length;
  const salesByMonthMap = sumBy(rows, (r) => r.month);
  const monthlySales = visibleMonths.map((m) => salesByMonthMap.get(monthKey(m)) || 0);
  const firstAvg = monthlySales.slice(0, 3).reduce((a, b) => a + b, 0) / Math.min(3, monthlySales.length || 1);
  const lastAvg = monthlySales.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, monthlySales.length || 1);
  const dowNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dowSales = dowNames.map((_, day) => rows.filter((r) => r.date.getDay() === day).reduce((s, r) => s + r.netSales, 0));
  return {
    filters: f, visibleMonths, totalSales, totalPieces, repeatOrders,
    repeatShare: rows.length ? (repeatOrders / rows.length) * 100 : 0,
    aov: rows.length ? totalSales / rows.length : 0,
    byCategory: sortedEntries(sumBy(rows, (r) => r.category)),
    byChannel: sortedEntries(sumBy(rows, (r) => r.channel)),
    byStore: sortedEntries(sumBy(rows, (r) => r.store)),
    monthlySales,
    forecast: forecastNext(monthlySales, 3),
    growth: firstAvg > 0 ? ((lastAvg - firstAvg) / firstAvg) * 100 : 0,
    dowNames, dowSales,
    bestDow: dowNames[dowSales.indexOf(Math.max(...dowSales))],
  };
}

function countUp(el, target, formatter) {
  if (typeof requestAnimationFrame !== "function") { el.textContent = formatter(target); return; }
  const start = performance.now(), duration = 650;
  const tick = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    el.textContent = formatter(target * (1 - (1 - progress) ** 3));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ------------------------------ charts ------------------------------ */
const VIOLET = "#7c5cff", CYAN = "#22d3ee", PINK = "#f472b6", GREEN = "#34d399", AMBER = "#fbbf24";
const PALETTE = [VIOLET, CYAN, PINK, GREEN, AMBER, "#60a5fa", "#a78bfa", "#f87171"];
if (window.Chart) {
  Chart.defaults.font.family = "Inter, system-ui, sans-serif";
  Chart.defaults.color = "#9aa6c7";
}
const charts = {};
function drawChart(id, config) {
  if (!window.Chart) return;
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart($(id), config);
}
const moneyTicks = { callback: (value) => inr(value) };
const gridColor = "rgba(148,163,255,.14)";
function clickToFilter(filterId) {
  return (event, elements, chart) => {
    if (!elements.length) return;
    const label = chart.data.labels[elements[0].index];
    const select = $(filterId);
    if ([...select.options].some((o) => o.value === label)) {
      select.value = label;
      render();
    }
  };
}

/* ------------------------------ render ------------------------------ */
let tableState = { search: "", sortKey: "sales", sortDir: -1 };
let lastStats = null;

function render() {
  const rows = filteredOrders();
  const s = computeStats(rows);
  lastStats = s;
  const { visibleMonths, totalSales } = s;

  const active = [];
  if (s.filters.category !== "All") active.push(`Category: ${s.filters.category}`);
  if (s.filters.channel !== "All") active.push(`Channel: ${s.filters.channel}`);
  if (s.filters.store !== "All") active.push(`Region: ${s.filters.store}`);
  const note = $("activeFilterNote");
  note.hidden = active.length === 0;
  note.textContent = active.length ? `Filtered by ${active.join(" · ")} — click Reset to clear. Ask AI answers use this filtered view.` : "";

  $("kpiSales").textContent = inr(totalSales);
  $("kpiSalesSub").textContent = `${visibleMonths.length} months · ${monthLabel(visibleMonths[0])} to ${monthLabel(visibleMonths[visibleMonths.length - 1])}`;
  $("kpiOrders").textContent = num(rows.length);
  $("kpiOrdersSub").textContent = rows.length ? `${num(rows.length / visibleMonths.length)} orders / month avg` : "No orders match these filters";
  $("kpiPieces").textContent = num(s.totalPieces);
  $("kpiPiecesSub").textContent = rows.length ? `${(s.totalPieces / rows.length).toFixed(2)} items per order` : "—";
  $("kpiAiv").textContent = rows.length ? inr(s.aov) : "—";
  $("kpiRepeat").textContent = pct(s.repeatShare);
  $("kpiRepeatSub").textContent = `${num(s.repeatOrders)} repeat · ${num(rows.length - s.repeatOrders)} new orders`;
  $("kpiCategory").textContent = s.byCategory.length ? s.byCategory[0][0] : "—";
  $("kpiCategorySub").textContent = s.byCategory.length && totalSales ? `${pct((s.byCategory[0][1] / totalSales) * 100)} of net sales` : "—";
  countUp($("heroOrders"), rows.length, (v) => num(v));
  countUp($("heroGrowth"), s.growth, (v) => `${v >= 0 ? "+" : ""}${v.toFixed(0)}%`);
  $("heroForecast").textContent = inr(s.forecast[0]);

  // Trend + forecast
  const futureMonths = [1, 2, 3].map((i) => {
    const last = visibleMonths[visibleMonths.length - 1];
    return new Date(last.getFullYear(), last.getMonth() + i, 1);
  });
  const ordersByMonth = sumBy(rows, (r) => r.month, () => 1);
  const forecastLine = [...Array(Math.max(0, visibleMonths.length - 1)).fill(null), s.monthlySales[s.monthlySales.length - 1] || 0, ...s.forecast];
  drawChart("trendChart", {
    data: {
      labels: [...visibleMonths.map(monthLabel), ...futureMonths.map((m) => `${monthLabel(m)} ✦`)],
      datasets: [
        { type: "bar", label: "Net Sales", data: [...s.monthlySales, null, null, null], backgroundColor: "rgba(124,92,255,.75)", hoverBackgroundColor: VIOLET, borderRadius: 7, yAxisID: "y" },
        { type: "line", label: "Orders", data: [...visibleMonths.map((m) => ordersByMonth.get(monthKey(m)) || 0), null, null, null], borderColor: CYAN, backgroundColor: CYAN, tension: 0.35, pointRadius: 3, yAxisID: "y1" },
        { type: "line", label: "Forecast", data: forecastLine, borderColor: PINK, backgroundColor: PINK, borderDash: [7, 6], tension: 0.35, pointRadius: 4, yAxisID: "y" },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
      plugins: { legend: { position: "top", align: "end" }, tooltip: { callbacks: { label: (c) => c.parsed.y == null ? "" : c.dataset.label === "Orders" ? ` Orders: ${num(c.parsed.y)}` : ` ${c.dataset.label}: ${inr(c.parsed.y)}` } } },
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: gridColor }, ticks: moneyTicks },
        y1: { position: "right", grid: { drawOnChartArea: false }, ticks: { callback: (v) => num(v) } },
      },
    },
  });

  drawChart("categoryChart", {
    type: "doughnut",
    data: { labels: s.byCategory.map(([k]) => k), datasets: [{ data: s.byCategory.map(([, v]) => v), backgroundColor: PALETTE, borderWidth: 0, hoverOffset: 10 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: "62%", onClick: clickToFilter("categoryFilter"), plugins: { legend: { position: "bottom", labels: { boxWidth: 11, padding: 12 } }, tooltip: { callbacks: { label: (c) => ` ${c.label}: ${inr(c.parsed)} (${totalSales ? pct((c.parsed / totalSales) * 100) : "0%"}) — click to filter` } } } },
  });

  const dowOrder = [1, 2, 3, 4, 5, 6, 0];
  drawChart("dowChart", {
    type: "bar",
    data: { labels: dowOrder.map((d) => s.dowNames[d]), datasets: [{ label: "Net Sales", data: dowOrder.map((d) => s.dowSales[d]), backgroundColor: dowOrder.map((d) => (s.dowSales[d] === Math.max(...s.dowSales) ? CYAN : "rgba(34,211,238,.4)")), borderRadius: 8 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${inr(c.parsed.y)}` } } }, scales: { x: { grid: { display: false } }, y: { grid: { color: gridColor }, ticks: moneyTicks } } },
  });

  drawChart("channelChart", {
    type: "bar",
    data: { labels: s.byChannel.map(([k]) => k), datasets: [{ label: "Net Sales", data: s.byChannel.map(([, v]) => v), backgroundColor: PALETTE, borderRadius: 8 }] },
    options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, onClick: clickToFilter("channelFilter"), plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${inr(c.parsed.x)} — click to filter` } } }, scales: { x: { grid: { color: gridColor }, ticks: moneyTicks }, y: { grid: { display: false } } } },
  });

  drawChart("storeChart", {
    type: "bar",
    data: { labels: s.byStore.map(([k]) => k), datasets: [{ label: "Net Sales", data: s.byStore.map(([, v]) => v), backgroundColor: "rgba(52,211,153,.75)", hoverBackgroundColor: GREEN, borderRadius: 8 }] },
    options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, onClick: clickToFilter("storeFilter"), plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${inr(c.parsed.x)} — click to filter` } } }, scales: { x: { grid: { color: gridColor }, ticks: moneyTicks }, y: { grid: { display: false } } } },
  });

  // New vs repeat stacked bars
  const newByMonth = sumBy(rows.filter((r) => r.customerType === "New"), (r) => r.month, () => 1);
  const repeatByMonth = sumBy(rows.filter((r) => r.customerType === "Repeat"), (r) => r.month, () => 1);
  drawChart("customerChart", {
    type: "bar",
    data: {
      labels: visibleMonths.map(monthLabel),
      datasets: [
        { label: "New customers", data: visibleMonths.map((m) => newByMonth.get(monthKey(m)) || 0), backgroundColor: "rgba(96,165,250,.8)", borderRadius: 5 },
        { label: "Repeat customers", data: visibleMonths.map((m) => repeatByMonth.get(monthKey(m)) || 0), backgroundColor: "rgba(244,114,182,.85)", borderRadius: 5 },
      ],
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "top", align: "end" } }, scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, grid: { color: gridColor }, ticks: { callback: (v) => num(v) } } } },
  });

  // Insights
  const insights = rows.length ? [
    `<strong>${s.byCategory[0][0]}</strong> leads with <strong>${pct((s.byCategory[0][1] / totalSales) * 100)}</strong> of net sales (${inr(s.byCategory[0][1])}). Click its slice to drill in.`,
    `<strong>${s.bestDow}</strong> is the strongest selling day — schedule launches and offers around it.`,
    `Repeat customers drive <strong>${pct(s.repeatShare)}</strong> of orders, and loyalty is trending up month by month.`,
    `<strong>${s.byStore[0][0]}</strong> is the top region (${inr(s.byStore[0][1])}); <strong>${s.byChannel[0][0]}</strong> is the biggest channel.`,
    `Forecast: next month ≈ <strong>${inr(s.forecast[0])}</strong> if the current trend holds.`,
  ] : ["No orders match these filters. Try widening the period or clearing a filter."];
  $("insightsList").innerHTML = insights.map((text) => `<li>${text}</li>`).join("");

  // Forecast & anomaly alerts
  const changes = s.monthlySales.slice(1).map((value, i) => ({
    month: visibleMonths[i + 1],
    change: s.monthlySales[i] > 0 ? ((value - s.monthlySales[i]) / s.monthlySales[i]) * 100 : 0,
  }));
  const biggestJump = changes.length ? changes.reduce((a, b) => (b.change > a.change ? b : a)) : null;
  const biggestDrop = changes.length ? changes.reduce((a, b) => (b.change < a.change ? b : a)) : null;
  const bestMonthIndex = s.monthlySales.indexOf(Math.max(...s.monthlySales));
  $("alertsList").innerHTML = rows.length ? `
    <div class="alert info"><b>✦ Next-month forecast: ${inr(s.forecast[0])}</b>3-month outlook: ${s.forecast.map(inr).join(" → ")} (trend model on filtered sales).</div>
    <div class="alert good"><b>▲ Biggest jump: ${monthLabel(biggestJump.month)} (${biggestJump.change >= 0 ? "+" : ""}${biggestJump.change.toFixed(0)}%)</b>Best month so far: ${monthLabel(visibleMonths[bestMonthIndex])} at ${inr(s.monthlySales[bestMonthIndex])}.</div>
    <div class="alert warn"><b>▼ Weakest move: ${monthLabel(biggestDrop.month)} (${biggestDrop.change.toFixed(0)}%)</b>Worth checking campaigns, stock, or seasonality for that month.</div>
  ` : `<div class="alert warn"><b>No data in this view</b>Clear a filter to see forecast and alerts.</div>`;

  const lastMonthSales = s.monthlySales[s.monthlySales.length - 1] || 0;
  const target = lastMonthSales * 1.12;
  const targetProgress = target > 0 ? Math.min(100, (s.forecast[0] / target) * 100) : 0;
  $("targetPct").textContent = pct(targetProgress, 0);
  $("targetBar").style.width = `${targetProgress}%`;
  $("targetNote").textContent = `Forecast ${inr(s.forecast[0])} vs a stretch target of ${inr(target)} (last month +12%).`;

  renderHeatmap(rows);
  renderTable(rows, s);
}

function renderHeatmap(rows) {
  const dowOrder = [1, 2, 3, 4, 5, 6, 0];
  const dowNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const values = CHANNELS.map((channel) =>
    dowOrder.map((day) => rows
      .filter((r) => r.channel === channel.name && r.date.getDay() === day)
      .reduce((sum, r) => sum + r.netSales, 0)));
  const max = Math.max(1, ...values.flat());
  let html = `<div class="heat-row"><div></div>${dowOrder.map((d) => `<div class="heat-head">${dowNames[d]}</div>`).join("")}</div>`;
  CHANNELS.forEach((channel, i) => {
    html += `<div class="heat-row"><div class="heat-label">${channel.name}</div>${values[i].map((value) => {
      const alpha = 0.14 + (value / max) * 0.82;
      return `<div class="heat-cell" title="${channel.name}: ${inr(value)}" style="background:rgba(124,92,255,${alpha.toFixed(2)})">${inr(value)}</div>`;
    }).join("")}</div>`;
  });
  $("heatmap").innerHTML = html;
}

function renderTable(rows, s) {
  let tableRows = s.byCategory.map(([name, sales]) => {
    const catRows = rows.filter((r) => r.category === name);
    const pieces = catRows.reduce((sum, r) => sum + r.pieces, 0);
    return {
      name, sales, pieces,
      share: s.totalSales ? (sales / s.totalSales) * 100 : 0,
      orders: catRows.length,
      asp: pieces ? sales / pieces : 0,
    };
  });
  if (tableState.search) {
    tableRows = tableRows.filter((r) => r.name.toLowerCase().includes(tableState.search.toLowerCase()));
  }
  tableRows.sort((a, b) => {
    const key = tableState.sortKey;
    const cmp = typeof a[key] === "string" ? a[key].localeCompare(b[key]) : a[key] - b[key];
    return cmp * tableState.sortDir;
  });
  $("rowCount").textContent = `${tableRows.length} categories`;
  $("categoryTable").innerHTML = tableRows.map((r) => `<tr>
      <td><strong>${r.name}</strong></td>
      <td>${inr(r.sales)}</td>
      <td><span class="share-pill">${pct(r.share)}</span></td>
      <td>${num(r.orders)}</td>
      <td>${num(r.pieces)}</td>
      <td>${inr(r.asp)}</td>
    </tr>`).join("") || `<tr><td colspan="6">No category matches your search.</td></tr>`;
}

/* --------------------------- loyalty funnel --------------------------- */
(function renderLoyalty() {
  const members = 12480, active = 8930, redeemed = 3210;
  const funnelRows = [
    ["Members", members, ""],
    ["Active", active, "green"],
    ["Redeemed", redeemed, "rose"],
  ];
  $("schemeFunnel").innerHTML =
    funnelRows.map(([label, value, cls]) => `
      <div class="funnel-row"><span>${label}</span>
        <div class="funnel-track"><div class="funnel-bar ${cls}" style="width:${Math.max(5, (value / members) * 100)}%"></div></div>
        <span>${num(value)}</span>
      </div>`).join("") +
    `<p class="fineprint" style="margin:4px 0 0">72% of members are active. Repeat customers already drive a growing share of orders — loyalty is working.</p>`;
})();

/* ------------------------------ live pulse ------------------------------ */
let liveTimer = null;
function simulatedOrder() {
  const category = pickWeighted(CATEGORIES);
  const channel = pickWeighted(CHANNELS);
  const store = pickWeighted(STORES);
  const amount = Math.round(category.basePrice * (0.5 + rand() * 1.6) / 10) * 10;
  return { category: category.name, channel: channel.name, store: store.name, amount };
}
$("liveToggle").addEventListener("click", () => {
  const feed = $("liveFeed");
  if (liveTimer) {
    clearInterval(liveTimer); liveTimer = null;
    $("liveToggle").textContent = "▶ Start live";
    return;
  }
  $("liveToggle").textContent = "⏸ Pause live";
  if (feed.querySelector(".live-empty")) feed.innerHTML = "";
  const push = () => {
    const order = simulatedOrder();
    const item = document.createElement("li");
    item.innerHTML = `<div><strong>${order.category}</strong><br /><span>${order.channel} · ${order.store}</span></div><strong>${inr(order.amount)}</strong>`;
    feed.prepend(item);
    while (feed.children.length > 6) feed.removeChild(feed.lastChild);
  };
  push();
  liveTimer = setInterval(push, 2600);
});

/* ------------------------------ Ask AI ------------------------------ */
const askPanel = $("askAiPanel"), askOverlay = $("askAiOverlay"), askMessages = $("askMessages");
let askWelcomed = false;

function openAskAi() {
  askPanel.classList.add("open");
  askPanel.setAttribute("aria-hidden", "false");
  askOverlay.hidden = false;
  if (!askWelcomed) {
    askWelcomed = true;
    addMessage("Hi! I'm your dashboard assistant ✦\nAsk me about sales, categories, regions, channels, repeat customers, growth, or next month's forecast. I answer from the data currently on screen — change the filters and my answers change too.", "ai", "Built-in analytics");
  }
  $("askInput").focus();
}
function closeAskAi() {
  askPanel.classList.remove("open");
  askPanel.setAttribute("aria-hidden", "true");
  askOverlay.hidden = true;
}
function addMessage(text, who, source) {
  const el = document.createElement("div");
  el.className = `msg ${who}`;
  el.textContent = text;
  if (source) {
    const tag = document.createElement("span");
    tag.className = "msg-source";
    tag.textContent = source;
    el.appendChild(tag);
  }
  askMessages.appendChild(el);
  askMessages.scrollTop = askMessages.scrollHeight;
  return el;
}

function contextSummary(s, rows) {
  const f = s.filters;
  return [
    `Filters: last ${f.period} months, category=${f.category}, channel=${f.channel}, region=${f.store}.`,
    `Net sales ${inr(s.totalSales)}, orders ${num(rows.length)}, items ${num(s.totalPieces)}, avg order value ${inr(s.aov)}, repeat customer share ${pct(s.repeatShare)}.`,
    `Growth (last 3 vs first 3 months in view): ${s.growth.toFixed(0)}%. Best weekday: ${s.bestDow}.`,
    `Top categories: ${s.byCategory.slice(0, 4).map(([k, v]) => `${k} ${inr(v)}`).join(", ")}.`,
    `Channels: ${s.byChannel.map(([k, v]) => `${k} ${inr(v)}`).join(", ")}.`,
    `Regions: ${s.byStore.map(([k, v]) => `${k} ${inr(v)}`).join(", ")}.`,
    `Monthly sales: ${s.visibleMonths.map((m, i) => `${monthLabel(m)} ${inr(s.monthlySales[i])}`).join(", ")}.`,
    `Forecast next 3 months: ${s.forecast.map(inr).join(", ")}.`,
    "All data is synthetic sample data.",
  ].join("\n");
}

function localAnswer(question) {
  const rows = filteredOrders();
  const s = computeStats(rows);
  const q = question.toLowerCase();
  const has = (...words) => words.some((w) => q.includes(w));
  if (!rows.length) return "There is no data in the current filter view. Clear a filter or widen the period, then ask me again.";

  const mentionedCategories = CATEGORIES.filter((c) =>
    q.includes(c.name.toLowerCase()) || q.includes(c.name.toLowerCase().split(" ")[0]));
  if (mentionedCategories.length >= 2 && has("compare", "vs", "versus", "or", "better", "difference")) {
    const [a, b] = mentionedCategories.slice(0, 2).map((c) => {
      const catRows = rows.filter((r) => r.category === c.name);
      return { name: c.name, sales: catRows.reduce((sum, r) => sum + r.netSales, 0), orders: catRows.length };
    });
    const winner = a.sales >= b.sales ? a : b;
    return `${a.name}: ${inr(a.sales)} from ${num(a.orders)} orders.\n${b.name}: ${inr(b.sales)} from ${num(b.orders)} orders.\n\n${winner.name} is ahead in this view with ${pct((winner.sales / s.totalSales) * 100)} of total sales.`;
  }

  const monthNames = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const monthIndex = monthNames.findIndex((m) => q.includes(m));
  if (monthIndex >= 0 && has("sales", "revenue", "orders", "how much", "in ")) {
    const allRows = filteredOrders(true);
    const matches = MONTHS.filter((m) => m.getMonth() === monthIndex);
    const lines = matches.map((m) => {
      const monthRows = allRows.filter((r) => r.month === monthKey(m));
      return `${monthLabel(m)}: ${inr(monthRows.reduce((sum, r) => sum + r.netSales, 0))} from ${num(monthRows.length)} orders`;
    });
    return `Here is that month (with your category/channel/region filters applied):\n${lines.join("\n")}`;
  }

  if (has("forecast", "predict", "next month", "future", "expect")) {
    return `Based on the current trend, I forecast:\n• Next month: ${inr(s.forecast[0])}\n• Month after: ${inr(s.forecast[1])}\n• Third month: ${inr(s.forecast[2])}\n\nThis is a trend model on the filtered monthly sales — campaigns, festivals, or stock issues can move the real number.`;
  }
  if (has("recommend", "suggest", "improve", "what should", "action", "grow faster", "advice")) {
    const worst = s.byCategory[s.byCategory.length - 1];
    return `Three moves I would make from this data:\n\n1. Double down on ${s.byCategory[0][0]} (${pct((s.byCategory[0][1] / s.totalSales) * 100)} of sales) — protect stock and visibility on ${s.bestDow}, your best day.\n2. Grow repeat customers beyond ${pct(s.repeatShare)} with loyalty offers; repeat buyers are cheaper than new acquisition.\n3. Fix or rethink ${worst[0]} (${inr(worst[1])}) — bundle it with ${s.byCategory[0][0]} or test a price/promo change on ${s.byChannel[0][0]}, your biggest channel.`;
  }
  if (has("why", "growth", "growing", "increase", "decrease", "trend", "changing")) {
    return `Sales are ${s.growth >= 0 ? "up" : "down"} ${Math.abs(s.growth).toFixed(0)}% comparing the last 3 months in view with the first 3.\n\nMain drivers in this data:\n• ${s.byCategory[0][0]} is the biggest category at ${inr(s.byCategory[0][1])}\n• ${s.byChannel[0][0]} brings the most channel sales (${inr(s.byChannel[0][1])})\n• Repeat customers are ${pct(s.repeatShare)} of orders and rising\n• ${s.bestDow} is consistently the strongest weekday\n\nNext month's trend forecast is ${inr(s.forecast[0])}.`;
  }
  if (has("repeat", "loyal", "returning", "new customer")) {
    return `Repeat customers account for ${pct(s.repeatShare)} of orders (${num(s.repeatOrders)} of ${num(rows.length)}), while new customers are ${pct(100 - s.repeatShare)}.\n\nThe monthly chart shows the repeat share climbing over time — a healthy sign that loyalty is compounding.`;
  }
  if (has("category", "product", "best seller", "top selling", "worst")) {
    const worst = s.byCategory[s.byCategory.length - 1];
    return `Top category: ${s.byCategory[0][0]} with ${inr(s.byCategory[0][1])} (${pct((s.byCategory[0][1] / s.totalSales) * 100)} of sales).\nRunner-up: ${s.byCategory[1] ? `${s.byCategory[1][0]} at ${inr(s.byCategory[1][1])}` : "—"}.\nWeakest: ${worst[0]} at ${inr(worst[1])}.\n\nTip: click a slice in the Category Mix chart to filter the whole dashboard to that category.`;
  }
  if (has("region", "store", "city", "where")) {
    return `Top region: ${s.byStore[0][0]} with ${inr(s.byStore[0][1])} (${pct((s.byStore[0][1] / s.totalSales) * 100)} of sales).\nFull ranking:\n${s.byStore.map(([k, v], i) => `${i + 1}. ${k} — ${inr(v)}`).join("\n")}`;
  }
  if (has("channel", "app", "website", "online", "marketplace", "social")) {
    return `Biggest channel: ${s.byChannel[0][0]} with ${inr(s.byChannel[0][1])} (${pct((s.byChannel[0][1] / s.totalSales) * 100)} of sales).\nFull ranking:\n${s.byChannel.map(([k, v], i) => `${i + 1}. ${k} — ${inr(v)}`).join("\n")}\n\nCheck the heatmap to see which channel wins on which weekday.`;
  }
  if (has("day", "weekday", "weekend", "saturday", "sunday", "when")) {
    return `${s.bestDow} is your strongest selling day in this view.\n\nWeekday sales:\n${[1, 2, 3, 4, 5, 6, 0].map((d) => `${s.dowNames[d]}: ${inr(s.dowSales[d])}`).join("\n")}\n\nLaunch offers just before ${s.bestDow} to catch the peak.`;
  }
  if (has("average", "aov", "order value", "basket")) {
    return `Average order value is ${inr(s.aov)} (net sales ${inr(s.totalSales)} ÷ ${num(rows.length)} orders), with ${(s.totalPieces / rows.length).toFixed(2)} items per order.`;
  }
  if (has("anomal", "spike", "drop", "best month", "worst month", "alert")) {
    const bestIndex = s.monthlySales.indexOf(Math.max(...s.monthlySales));
    const worstIndex = s.monthlySales.indexOf(Math.min(...s.monthlySales));
    return `Best month: ${monthLabel(s.visibleMonths[bestIndex])} at ${inr(s.monthlySales[bestIndex])}.\nWeakest month: ${monthLabel(s.visibleMonths[worstIndex])} at ${inr(s.monthlySales[worstIndex])}.\n\nSee the Forecast & Alerts panel for the biggest jump and drop.`;
  }
  if (has("hello", "hi", "hey", "help", "what can you")) {
    return "Hi! Try asking me:\n• Summarise performance\n• Which category is best?\n• Forecast next month\n• Why are sales growing?\n• Compare Electronics vs Fashion\n• Give me 3 recommendations";
  }
  // Default: summary
  return `Here is the current view (last ${s.filters.period} months${s.filters.category !== "All" ? `, ${s.filters.category}` : ""}${s.filters.channel !== "All" ? `, ${s.filters.channel}` : ""}${s.filters.store !== "All" ? `, ${s.filters.store}` : ""}):\n\n• Net sales: ${inr(s.totalSales)} from ${num(rows.length)} orders\n• Avg order value: ${inr(s.aov)} · Repeat customers: ${pct(s.repeatShare)}\n• Top category: ${s.byCategory[0][0]} (${pct((s.byCategory[0][1] / s.totalSales) * 100)})\n• Top region: ${s.byStore[0][0]} · Top channel: ${s.byChannel[0][0]} · Best day: ${s.bestDow}\n• Growth: ${s.growth >= 0 ? "+" : ""}${s.growth.toFixed(0)}% · Next-month forecast: ${inr(s.forecast[0])}\n\nAsk me "why", "forecast", or "recommendations" to go deeper.`;
}

async function askQuestion(question) {
  const trimmed = question.trim();
  if (!trimmed) return;
  openAskAi();
  addMessage(trimmed, "user");
  const typing = addMessage("Analysing the data…", "ai");
  typing.classList.add("typing");
  const rows = filteredOrders();
  const s = computeStats(rows);
  const fallback = localAnswer(trimmed);

  // Optional live LLM via Vercel serverless function. If no free token is
  // configured there, it returns quickly and we use the built-in answer.
  try {
    if (typeof fetch !== "function" || !/^https?:$/.test(window.location.protocol)) throw new Error("offline");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9000);
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: trimmed, context: contextSummary(s, rows) }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) throw new Error(`api ${response.status}`);
    const data = await response.json();
    if (!data.answer) throw new Error("empty answer");
    typing.remove();
    addMessage(data.answer, "ai", data.model ? `Live AI · ${data.model}` : "Live AI");
    $("askAiMode").textContent = "Live AI connected · answers grounded in this dashboard's data";
  } catch (error) {
    typing.remove();
    addMessage(fallback, "ai", "Built-in analytics");
  }
}

$("openAskAi").addEventListener("click", openAskAi);
$("askAiFab").addEventListener("click", openAskAi);
$("closeAskAi").addEventListener("click", closeAskAi);
askOverlay.addEventListener("click", closeAskAi);
$("askForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("askInput");
  askQuestion(input.value);
  input.value = "";
});
document.querySelectorAll("#askChips button").forEach((button) =>
  button.addEventListener("click", () => askQuestion(button.textContent)));
document.querySelectorAll("[data-ask]").forEach((button) =>
  button.addEventListener("click", () => askQuestion(button.getAttribute("data-ask"))));

/* ------------------------------ events ------------------------------ */
["periodFilter", "categoryFilter", "channelFilter", "storeFilter"].forEach((id) =>
  $(id).addEventListener("change", render));
$("resetFilters").addEventListener("click", () => {
  $("periodFilter").value = "12";
  $("categoryFilter").value = "All";
  $("channelFilter").value = "All";
  $("storeFilter").value = "All";
  render();
});
$("tableSearch").addEventListener("input", (event) => {
  tableState.search = event.target.value;
  if (lastStats) renderTable(filteredOrders(), lastStats);
});
document.querySelectorAll("th[data-sort]").forEach((th) =>
  th.addEventListener("click", () => {
    const key = th.getAttribute("data-sort");
    if (tableState.sortKey === key) tableState.sortDir *= -1;
    else { tableState.sortKey = key; tableState.sortDir = key === "name" ? 1 : -1; }
    if (lastStats) renderTable(filteredOrders(), lastStats);
  }));
$("themeToggle").addEventListener("click", () => {
  const light = document.body.classList.toggle("light");
  $("themeToggle").textContent = light ? "🌙 Dark" : "☀ Light";
});
$("downloadCsv").addEventListener("click", () => {
  const rows = filteredOrders();
  const header = "order_id,date,category,channel,region,customer_type,items,net_sales_inr";
  const lines = rows.map((r) => [r.id, r.date.toISOString().slice(0, 10), `"${r.category}"`, `"${r.channel}"`, r.store, r.customerType, r.pieces, r.netSales].join(","));
  const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "nexapulse-sample-sales.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

render();
