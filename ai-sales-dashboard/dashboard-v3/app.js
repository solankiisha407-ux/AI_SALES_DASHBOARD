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
let VIOLET = "#7c5cff", CYAN = "#22d3ee";
const PINK = "#f472b6", GREEN = "#34d399", AMBER = "#fbbf24";
let PALETTE = [VIOLET, CYAN, PINK, GREEN, AMBER, "#60a5fa", "#a78bfa", "#f87171"];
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
  // v3 panels follow the same filters
  if (typeof updateSimulator === "function") updateSimulator();
  if (typeof renderBattle === "function") renderBattle();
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
  $("categoryTable").innerHTML = tableRows.map((r) => `<tr data-category="${r.name}" tabindex="0" aria-label="Drill into ${r.name}">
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

      /* ============================== v3 ============================== */

/* ------------------------------ toast ------------------------------ */
let toastTimer = null;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
}

/* --------------------------- accent themes --------------------------- */
const ACCENTS = {
  violet: { violet: "#7c5cff", cyan: "#22d3ee" },
  cyan: { violet: "#0891b2", cyan: "#38bdf8" },
  emerald: { violet: "#059669", cyan: "#34d399" },
  sunset: { violet: "#ea580c", cyan: "#fbbf24" },
};
function applyAccent(name, shouldRender = true) {
  const accent = ACCENTS[name] || ACCENTS.violet;
  const key = ACCENTS[name] ? name : "violet";
  document.body.dataset.accent = key;
  VIOLET = accent.violet; CYAN = accent.cyan;
  PALETTE = [VIOLET, CYAN, PINK, GREEN, AMBER, "#60a5fa", "#a78bfa", "#f87171"];
  document.querySelectorAll(".accent-swatch").forEach((swatch) => {
    const active = swatch.getAttribute("data-accent") === key;
    swatch.classList.toggle("is-active", active);
    swatch.setAttribute("aria-pressed", String(active));
  });
  try { localStorage.setItem("nexapulse.accent", key); } catch (e) { /* storage unavailable */ }
  if (shouldRender && lastStats) render();
}

/* --------------------- saved views + share links --------------------- */
const VIEWS_KEY = "nexapulse.views.v3";
function loadViews() {
  try {
    const parsed = JSON.parse(localStorage.getItem(VIEWS_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((v) => v && typeof v.name === "string" && v.filters) : [];
  } catch (e) { return []; }
}
function storeViews(views) {
  try { localStorage.setItem(VIEWS_KEY, JSON.stringify(views)); } catch (e) { /* storage unavailable */ }
}
function validFilterValue(selectId, value) {
  const select = $(selectId);
  return [...select.options].some((o) => o.value === String(value)) ? String(value) : null;
}
function applyFilters(filters, announce) {
  if (!filters) return false;
  const period = validFilterValue("periodFilter", filters.period);
  const category = validFilterValue("categoryFilter", filters.category);
  const channel = validFilterValue("channelFilter", filters.channel);
  const store = validFilterValue("storeFilter", filters.store);
  if (period) $("periodFilter").value = period;
  if (category) $("categoryFilter").value = category;
  if (channel) $("channelFilter").value = channel;
  if (store) $("storeFilter").value = store;
  render();
  if (announce) showToast(announce);
  return true;
}
function renderSavedViews() {
  const wrap = $("savedViews");
  wrap.textContent = "";
  loadViews().forEach((view, index) => {
    const chip = document.createElement("span");
    chip.className = "view-chip";
    const applyBtn = document.createElement("button");
    applyBtn.type = "button";
    applyBtn.textContent = `★ ${view.name}`; // textContent: user names can never inject HTML
    applyBtn.setAttribute("aria-label", `Apply saved view ${view.name}`);
    applyBtn.addEventListener("click", () => applyFilters(view.filters, `View applied: ${view.name}`));
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "view-delete";
    deleteBtn.textContent = "✕";
    deleteBtn.setAttribute("aria-label", `Delete saved view ${view.name}`);
    deleteBtn.addEventListener("click", () => {
      const views = loadViews();
      views.splice(index, 1);
      storeViews(views);
      renderSavedViews();
      showToast(`Deleted view: ${view.name}`);
    });
    chip.appendChild(applyBtn);
    chip.appendChild(deleteBtn);
    wrap.appendChild(chip);
  });
}
function saveCurrentView() {
  const f = currentFilters();
  const typed = $("viewName").value.trim().slice(0, 40);
  const auto = [f.category, f.channel, f.store].filter((v) => v !== "All").join(" · ") || `Last ${f.period} months`;
  const name = typed || auto;
  const views = loadViews().filter((v) => v.name !== name);
  views.push({ name, filters: f });
  storeViews(views.slice(-12));
  $("viewName").value = "";
  renderSavedViews();
  showToast(`★ Saved view: ${name}`);
}
function buildShareUrl(filters) {
  const base = window.location.href.split(/[?#]/)[0];
  const params = new URLSearchParams({
    period: String(filters.period),
    category: filters.category,
    channel: filters.channel,
    region: filters.store,
  });
  return `${base}?${params.toString()}`;
}
function parseShareParams(search) {
  const params = new URLSearchParams(search || "");
  if (![...params.keys()].length) return null;
  return {
    period: params.get("period") || "12",
    category: params.get("category") || "All",
    channel: params.get("channel") || "All",
    store: params.get("region") || params.get("store") || "All",
  };
}
async function copyShareLink() {
  const url = buildShareUrl(currentFilters());
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
    } else {
      const area = document.createElement("textarea");
      area.value = url;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    showToast("🔗 Share link copied — it restores these exact filters");
  } catch (e) {
    showToast(`Copy this link: ${url}`);
  }
}

/* ------------------------- what-if simulator ------------------------- */
function simulateWhatIf({ baselineSales, baselineOrders, aov, price, discount, marketing }) {
  const demandFactor = Math.max(0.2, 1 - 1.4 * (price / 100) + 2.2 * (discount / 100));
  const marketingOrders = marketing > 0 ? Math.pow(marketing / 800, 0.8) : 0;
  const projectedOrders = baselineOrders * demandFactor + marketingOrders;
  const projectedSales = projectedOrders * aov * (1 + price / 100) * (1 - discount / 100);
  const marginRate = Math.min(0.6, Math.max(0.05, 0.32 + price * 0.006 - discount * 0.008));
  const projectedProfit = projectedSales * marginRate - marketing;
  const baselineProfit = baselineSales * 0.32;
  const delta = (value, base) => (base > 0 ? ((value - base) / base) * 100 : 0);
  return {
    baselineSales, baselineOrders, baselineProfit,
    projectedSales, projectedOrders, projectedProfit, marginRate,
    salesDelta: delta(projectedSales, baselineSales),
    ordersDelta: delta(projectedOrders, baselineOrders),
    profitDelta: delta(projectedProfit, baselineProfit),
  };
}
function setDelta(el, value) {
  el.textContent = `${value >= 0 ? "▲ +" : "▼ "}${value.toFixed(1)}% vs baseline`;
  el.className = value >= 0 ? "delta-up" : "delta-down";
}
function updateSimulator() {
  if (!lastStats) return;
  const price = Number($("simPrice").value);
  const discount = Number($("simDiscount").value);
  const marketing = Number($("simMarketing").value);
  $("simPriceValue").textContent = `${price > 0 ? "+" : ""}${price}%`;
  $("simDiscountValue").textContent = `${discount}%`;
  $("simMarketingValue").textContent = inr(marketing);
  const baselineSales = lastStats.forecast[0] || 0;
  const aov = lastStats.aov || 0;
  const baselineOrders = aov > 0 ? baselineSales / aov : 0;
  const result = simulateWhatIf({ baselineSales, baselineOrders, aov, price, discount, marketing });
  $("simBaselineNote").textContent = `Baseline forecast ${inr(baselineSales)} · ${num(baselineOrders)} orders · AOV ${inr(aov)} (current filters).`;
  $("simSales").textContent = inr(result.projectedSales);
  $("simOrders").textContent = num(result.projectedOrders);
  $("simProfit").textContent = inr(result.projectedProfit);
  setDelta($("simSalesDelta"), result.salesDelta);
  setDelta($("simOrdersDelta"), result.ordersDelta);
  setDelta($("simProfitDelta"), result.profitDelta);
  const maxBar = Math.max(result.baselineSales, result.projectedSales, 1);
  $("simBarBaseline").style.width = `${(result.baselineSales / maxBar) * 100}%`;
  $("simBarProjected").style.width = `${(result.projectedSales / maxBar) * 100}%`;
}

/* --------------------------- category battle --------------------------- */
function rowsIgnoring(ignored) {
  const f = currentFilters();
  const allowedMonths = new Set(MONTHS.slice(-f.period).map(monthKey));
  return ORDERS.filter((order) =>
    allowedMonths.has(order.month) &&
    (ignored === "category" || f.category === "All" || order.category === f.category) &&
    (ignored === "channel" || f.channel === "All" || order.channel === f.channel) &&
    (ignored === "store" || f.store === "All" || order.store === f.store));
}
function categoryStats(name, baseRows) {
  const rows = baseRows.filter((r) => r.category === name);
  const sales = rows.reduce((sum, r) => sum + r.netSales, 0);
  const repeat = rows.filter((r) => r.customerType === "Repeat").length;
  const f = currentFilters();
  const visibleMonths = MONTHS.slice(-f.period);
  const byMonth = sumBy(rows, (r) => r.month);
  const monthly = visibleMonths.map((m) => byMonth.get(monthKey(m)) || 0);
  const firstAvg = monthly.slice(0, 3).reduce((a, b) => a + b, 0) / Math.min(3, monthly.length || 1);
  const lastAvg = monthly.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, monthly.length || 1);
  return {
    name, rows, sales,
    orders: rows.length,
    aov: rows.length ? sales / rows.length : 0,
    repeatShare: rows.length ? (repeat / rows.length) * 100 : 0,
    growth: firstAvg > 0 ? ((lastAvg - firstAvg) / firstAvg) * 100 : 0,
    monthly,
  };
}
function battleComparison(aName, bName) {
  const baseRows = rowsIgnoring("category");
  const a = categoryStats(aName, baseRows);
  const b = categoryStats(bName, baseRows);
  const metrics = [
    { label: "Net Sales", a: a.sales, b: b.sales, format: inr },
    { label: "Orders", a: a.orders, b: b.orders, format: num },
    { label: "Avg Order Value", a: a.aov, b: b.aov, format: inr },
    { label: "Repeat Customers", a: a.repeatShare, b: b.repeatShare, format: (v) => pct(v) },
    { label: "Growth", a: a.growth, b: b.growth, format: (v) => `${v >= 0 ? "+" : ""}${v.toFixed(0)}%` },
  ];
  const winsA = metrics.filter((m) => m.a > m.b).length;
  const winsB = metrics.filter((m) => m.b > m.a).length;
  return { a, b, metrics, winsA, winsB, winner: winsA === winsB ? null : winsA > winsB ? a : b };
}
function renderBattle() {
  const aName = $("battleA").value, bName = $("battleB").value;
  if (!aName || !bName) return;
  const { metrics, winsA, winsB, winner } = battleComparison(aName, bName);
  $("battleWinner").textContent = winner
    ? `🏆 ${winner.name} wins ${Math.max(winsA, winsB)}–${Math.min(winsA, winsB)}`
    : `🤝 Dead heat ${winsA}–${winsB}`;
  const wrap = $("battleRows");
  wrap.textContent = "";
  metrics.forEach((metric) => {
    const max = Math.max(Math.abs(metric.a), Math.abs(metric.b), 1);
    const row = document.createElement("div");
    row.className = "battle-row";
    const makeSide = (value, other, side) => {
      const cell = document.createElement("div");
      cell.className = `battle-side${side === "b" ? " right" : ""}`;
      const valueEl = document.createElement("div");
      valueEl.className = "battle-value";
      valueEl.textContent = metric.format(value);
      if (value > other) {
        const mark = document.createElement("span");
        mark.className = "win-mark";
        mark.textContent = " ✓";
        valueEl.appendChild(mark);
      }
      const track = document.createElement("div");
      track.className = "battle-track";
      const fill = document.createElement("div");
      fill.className = `battle-fill ${side}`;
      track.appendChild(fill);
      cell.appendChild(valueEl);
      cell.appendChild(track);
      requestAnimationFrame(() => { fill.style.width = `${(Math.abs(value) / max) * 100}%`; });
      return cell;
    };
    const label = document.createElement("div");
    label.className = "battle-label";
    label.textContent = metric.label;
    row.appendChild(makeSide(metric.a, metric.b, "a"));
    row.appendChild(label);
    row.appendChild(makeSide(metric.b, metric.a, "b"));
    wrap.appendChild(row);
  });
}

/* --------------------------- drill-down drawer --------------------------- */
let drillQuestion = "Summarise performance";
function drillData(title, subtitle, sliceRows, series, seriesFormat) {
  const total = filteredOrders().reduce((sum, r) => sum + r.netSales, 0);
  const sales = sliceRows.reduce((sum, r) => sum + r.netSales, 0);
  const repeat = sliceRows.filter((r) => r.customerType === "Repeat").length;
  const byChannel = sortedEntries(sumBy(sliceRows, (r) => r.channel));
  const byStore = sortedEntries(sumBy(sliceRows, (r) => r.store));
  const firstAvg = series.slice(0, 3).reduce((a, b) => a + b, 0) / Math.min(3, series.length || 1);
  const lastAvg = series.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, series.length || 1);
  const growth = firstAvg > 0 ? ((lastAvg - firstAvg) / firstAvg) * 100 : 0;
  const share = total > 0 ? (sales / total) * 100 : 0;
  const repeatShare = sliceRows.length ? (repeat / sliceRows.length) * 100 : 0;
  let recommendation;
  if (!sliceRows.length) recommendation = "No orders in this slice — widen the filters to analyse it.";
  else if (growth >= 40) recommendation = `Momentum is strong (${growth >= 0 ? "+" : ""}${growth.toFixed(0)}%). Protect availability and visibility, especially via ${byChannel[0][0]} in ${byStore[0][0]}, and test a small price increase in the What-If Simulator.`;
  else if (growth < 0) recommendation = `This slice is shrinking (${growth.toFixed(0)}%). Test a targeted discount or bundle in the What-If Simulator, and push it on your best weekday through ${byChannel[0][0]}.`;
  else if (repeatShare < 25) recommendation = `Repeat share is only ${pct(repeatShare)}. A loyalty offer aimed at ${byStore[0][0]} buyers could lift it without heavy discounting.`;
  else recommendation = `Steady performer at ${pct(share)} of sales. Grow it by pairing with your top category and featuring it on ${byChannel[0][0]}.`;
  return {
    title, subtitle, series, seriesFormat, sales, share, growth, repeatShare,
    orders: sliceRows.length,
    aov: sliceRows.length ? sales / sliceRows.length : 0,
    bestChannel: byChannel.length ? byChannel[0][0] : "—",
    bestRegion: byStore.length ? byStore[0][0] : "—",
    recommendation,
  };
}
function sparklineSvg(series) {
  const width = 340, height = 110, pad = 8;
  const max = Math.max(...series, 1), min = Math.min(...series, 0);
  const range = Math.max(1, max - min);
  const points = series.map((value, i) => [
    pad + (i / Math.max(1, series.length - 1)) * (width - pad * 2),
    height - pad - ((value - min) / range) * (height - pad * 2),
  ]);
  const line = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${pad},${height - pad} ${line} ${width - pad},${height - pad}`;
  const [lastX, lastY] = points[points.length - 1] || [pad, height - pad];
  return `<svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">`
    + `<polygon class="spark-area" points="${area}"></polygon>`
    + `<polyline class="spark-line" points="${line}"></polyline>`
    + `<circle class="spark-dot" cx="${lastX.toFixed(1)}" cy="${lastY.toFixed(1)}" r="4"></circle></svg>`;
}
function openDrill(data) {
  $("drillTitle").textContent = data.title;
  $("drillSubtitle").textContent = data.subtitle;
  const f = currentFilters();
  const visibleMonths = MONTHS.slice(-f.period);
  $("drillSpark").innerHTML = sparklineSvg(data.series)
    + `<div class="drill-spark-labels"><span>${monthLabel(visibleMonths[0])}</span>`
    + `<span>latest: ${data.seriesFormat(data.series[data.series.length - 1] || 0)}</span>`
    + `<span>${monthLabel(visibleMonths[visibleMonths.length - 1])}</span></div>`;
  const stats = [
    ["Net Sales", inr(data.sales)],
    ["Share of Sales", pct(data.share)],
    ["Orders", num(data.orders)],
    ["Avg Order Value", inr(data.aov)],
    ["Growth", `${data.growth >= 0 ? "+" : ""}${data.growth.toFixed(0)}%`],
    ["Repeat Customers", pct(data.repeatShare)],
    ["Best Channel", data.bestChannel],
    ["Best Region", data.bestRegion],
  ];
  const wrap = $("drillStats");
  wrap.textContent = "";
  stats.forEach(([label, value]) => {
    const cell = document.createElement("div");
    cell.className = "drill-stat";
    const labelEl = document.createElement("span");
    labelEl.textContent = label;
    const valueEl = document.createElement("strong");
    valueEl.textContent = value;
    cell.appendChild(labelEl);
    cell.appendChild(valueEl);
    wrap.appendChild(cell);
  });
  $("drillRecommendation").textContent = data.recommendation;
  $("drillDrawer").classList.add("open");
  $("drillDrawer").setAttribute("aria-hidden", "false");
  $("drillOverlay").hidden = false;
  $("closeDrill").focus();
}
function closeDrill() {
  $("drillDrawer").classList.remove("open");
  $("drillDrawer").setAttribute("aria-hidden", "true");
  $("drillOverlay").hidden = true;
}
function monthlySeries(rows, valueFn) {
  const f = currentFilters();
  return MONTHS.slice(-f.period).map((m) => valueFn(rows.filter((r) => r.month === monthKey(m))));
}
function drillIntoKpi(kind) {
  const rows = filteredOrders();
  const s = lastStats || computeStats(rows);
  const topCategory = s.byCategory.length ? s.byCategory[0][0] : null;
  const configs = {
    sales: ["Net Sales", "All filtered orders", rows, monthlySeries(rows, (r) => r.reduce((sum, x) => sum + x.netSales, 0)), inr, "Summarise performance and give me 3 recommendations"],
    orders: ["Orders", "Order volume in the current view", rows, monthlySeries(rows, (r) => r.length), num, "Why are sales growing?"],
    pieces: ["Items Sold", "Units in the current view", rows, monthlySeries(rows, (r) => r.reduce((sum, x) => sum + x.pieces, 0)), num, "What is the average order value?"],
    aov: ["Avg Order Value", "Net sales ÷ orders, by month", rows, monthlySeries(rows, (r) => (r.length ? r.reduce((sum, x) => sum + x.netSales, 0) / r.length : 0)), inr, "What is the average order value?"],
    repeat: ["Repeat Customers", "Repeat order share, by month", rows, monthlySeries(rows, (r) => (r.length ? (r.filter((x) => x.customerType === "Repeat").length / r.length) * 100 : 0)), (v) => pct(v), "How are repeat customers doing?"],
    category: topCategory
      ? [topCategory, "Top category in the current view", rows.filter((r) => r.category === topCategory), monthlySeries(rows.filter((r) => r.category === topCategory), (r) => r.reduce((sum, x) => sum + x.netSales, 0)), inr, `Tell me about ${topCategory} — is it the best category?`]
      : ["Top Category", "No data in this view", [], [0], inr, "Which category is best?"],
  };
  const [title, subtitle, sliceRows, series, format, question] = configs[kind] || configs.sales;
  drillQuestion = question;
  openDrill(drillData(title, subtitle, sliceRows, series, format));
}
function drillIntoCategory(name) {
  const baseRows = rowsIgnoring("category");
  const sliceRows = baseRows.filter((r) => r.category === name);
  drillQuestion = `Compare ${name} with the top category — what should I do?`;
  openDrill(drillData(
    name,
    "Category drill-down (period, channel & region filters applied)",
    sliceRows,
    monthlySeries(sliceRows, (r) => r.reduce((sum, x) => sum + x.netSales, 0)),
    inr,
  ));
}

/* --------------------------- command palette --------------------------- */
function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}
function buildCommands() {
  const commands = [];
  const jump = (label, id) => commands.push({ label, hint: "Jump", run: () => scrollToId(id) });
  jump("Go to Overview", "overview");
  jump("Go to What-If Simulator", "simulator");
  jump("Go to Category Battle", "battle");
  jump("Go to Forecast & Alerts", "forecast");
  jump("Go to Customers & Live Pulse", "customers");
  jump("Go to Data Explorer", "explorer");
  CATEGORIES.forEach((c) => commands.push({
    label: `Filter category: ${c.name}`, hint: "Filter",
    run: () => { $("categoryFilter").value = c.name; render(); showToast(`Filtered: ${c.name}`); },
  }));
  CHANNELS.forEach((c) => commands.push({
    label: `Filter channel: ${c.name}`, hint: "Filter",
    run: () => { $("channelFilter").value = c.name; render(); showToast(`Filtered: ${c.name}`); },
  }));
  STORES.forEach((s) => commands.push({
    label: `Filter region: ${s.name}`, hint: "Filter",
    run: () => { $("storeFilter").value = s.name; render(); showToast(`Filtered: ${s.name}`); },
  }));
  commands.push({ label: "Clear all filters", hint: "Filter", run: () => $("resetFilters").click() });
  commands.push({ label: "Toggle dark / light theme", hint: "Theme", run: () => $("themeToggle").click() });
  Object.keys(ACCENTS).forEach((name) => commands.push({
    label: `Accent theme: ${name}`, hint: "Theme", run: () => applyAccent(name),
  }));
  commands.push({ label: "Export CSV", hint: "Action", run: () => $("downloadCsv").click() });
  commands.push({ label: "Copy share link for this view", hint: "Action", run: copyShareLink });
  commands.push({ label: "Save current view", hint: "Action", run: saveCurrentView });
  commands.push({ label: "Start / pause live order pulse", hint: "Action", run: () => { scrollToId("customers"); $("liveToggle").click(); } });
  commands.push({ label: "Start story mode", hint: "Action", run: startStory });
  commands.push({ label: "Open What-If Simulator", hint: "Action", run: () => scrollToId("simulator") });
  commands.push({ label: "Open Category Battle", hint: "Action", run: () => scrollToId("battle") });
  ["Summarise performance", "Which category is best?", "Forecast next month", "Why are sales growing?", "Give me 3 recommendations"]
    .forEach((question) => commands.push({
      label: `Ask AI: ${question}`, hint: "Ask AI", run: () => askQuestion(question),
    }));
  return commands;
}
function filterCommands(commands, query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return commands;
  return commands.filter((c) => `${c.label} ${c.hint}`.toLowerCase().includes(q));
}
let commandState = { items: [], active: 0 };
function renderCommandList() {
  const list = $("commandList");
  list.textContent = "";
  if (!commandState.items.length) {
    const empty = document.createElement("div");
    empty.className = "command-empty";
    empty.textContent = "No commands match. Try “filter”, “forecast”, or “theme”.";
    list.appendChild(empty);
    return;
  }
  commandState.items.forEach((command, index) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = `command-item${index === commandState.active ? " is-active" : ""}`;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(index === commandState.active));
    const label = document.createElement("span");
    label.textContent = command.label;
    const hint = document.createElement("small");
    hint.textContent = command.hint;
    item.appendChild(label);
    item.appendChild(hint);
    item.addEventListener("click", () => runCommand(index));
    item.addEventListener("mousemove", () => {
      if (commandState.active !== index) { commandState.active = index; renderCommandList(); }
    });
    list.appendChild(item);
  });
  const activeEl = list.children[commandState.active];
  if (activeEl && activeEl.scrollIntoView) activeEl.scrollIntoView({ block: "nearest" });
}
function openCommandPalette() {
  $("commandOverlay").hidden = false;
  $("commandInput").value = "";
  commandState = { items: buildCommands(), active: 0 };
  renderCommandList();
  $("commandInput").focus();
}
function closeCommandPalette() {
  $("commandOverlay").hidden = true;
}
function runCommand(index) {
  const command = commandState.items[index];
  closeCommandPalette();
  if (command) command.run();
}

/* ------------------------------ voice input ------------------------------ */
function initVoice() {
  const button = $("voiceBtn");
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    button.disabled = true;
    button.title = "Voice input is not supported in this browser — try Chrome";
    button.setAttribute("aria-label", "Voice input not supported in this browser");
    return;
  }
  let recognition = null;
  button.addEventListener("click", () => {
    if (recognition) { recognition.stop(); return; }
    recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    button.classList.add("listening");
    button.title = "Listening… tap to stop";
    recognition.onresult = (event) => {
      const transcript = [...event.results].map((r) => r[0].transcript).join(" ");
      $("askInput").value = transcript;
      if (event.results[event.results.length - 1].isFinal && transcript.trim()) {
        askQuestion(transcript);
        $("askInput").value = "";
      }
    };
    recognition.onerror = () => showToast("🎙️ Voice input stopped — check microphone permission");
    recognition.onend = () => {
      recognition = null;
      button.classList.remove("listening");
      button.title = "Ask by voice";
    };
    try { recognition.start(); } catch (e) { recognition = null; button.classList.remove("listening"); }
  });
}

/* ------------------------------ story mode ------------------------------ */
let storyState = { steps: [], index: 0, timer: null, paused: false };
function buildStorySteps() {
  const s = lastStats;
  if (!s || !s.byCategory.length) {
    return [{ id: "overview", caption: "Welcome to NexaPulse AI — set some filters and press Story again for a narrated tour." }];
  }
  return [
    { id: "overview", caption: `Welcome to NexaPulse AI. Net sales are ${inr(s.totalSales)} with growth of ${s.growth >= 0 ? "+" : ""}${s.growth.toFixed(0)}% in this view.` },
    { id: "simulator", caption: `Next month's forecast is ${inr(s.forecast[0])}. In the What-If Simulator you can test price, discount and marketing changes live.` },
    { id: "battle", caption: `${s.byCategory[0][0]} leads with ${pct((s.byCategory[0][1] / s.totalSales) * 100)} of sales. Category Battle compares any two categories head-to-head.` },
    { id: "forecast", caption: `${s.byStore[0][0]} is the top region and ${s.byChannel[0][0]} the biggest channel. ${s.bestDow} is the strongest selling day.` },
    { id: "customers", caption: `Repeat customers drive ${pct(s.repeatShare)} of orders — loyalty is compounding month by month.` },
    { id: "explorer", caption: "Every number here is synthetic sample data, and Ask AI can answer questions about it. Press ✦ Ask AI and try “Give me 3 recommendations”." },
  ];
}
function showStoryStep(index) {
  const steps = storyState.steps;
  storyState.index = Math.max(0, Math.min(index, steps.length - 1));
  const step = steps[storyState.index];
  document.querySelectorAll(".story-focus").forEach((el) => el.classList.remove("story-focus"));
  const target = document.getElementById(step.id);
  if (target) {
    target.classList.add("story-focus");
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("storyCaption").textContent = step.caption;
  $("storyProgress").style.width = `${((storyState.index + 1) / steps.length) * 100}%`;
  $("storyPause").textContent = storyState.paused ? "▶ Resume" : "⏸ Pause";
}
function scheduleStory() {
  clearInterval(storyState.timer);
  storyState.timer = null;
  if (storyState.paused) return;
  storyState.timer = setInterval(() => {
    if (storyState.index >= storyState.steps.length - 1) { exitStory(); return; }
    showStoryStep(storyState.index + 1);
  }, 5000);
}
function startStory() {
  storyState = { steps: buildStorySteps(), index: 0, timer: null, paused: false };
  $("storyBar").hidden = false;
  showStoryStep(0);
  scheduleStory();
}
function exitStory() {
  clearInterval(storyState.timer);
  storyState.timer = null;
  $("storyBar").hidden = true;
  document.querySelectorAll(".story-focus").forEach((el) => el.classList.remove("story-focus"));
}

/* ------------------------------ v3 init ------------------------------ */
(function initV3() {
  // Accent (persisted) — before first render so charts use it too
  let savedAccent = "violet";
  try { savedAccent = localStorage.getItem("nexapulse.accent") || "violet"; } catch (e) { /* ignore */ }
  applyAccent(savedAccent, false);
  document.querySelectorAll(".accent-swatch").forEach((swatch) =>
    swatch.addEventListener("click", () => {
      applyAccent(swatch.getAttribute("data-accent"));
      showToast(`🎨 Accent theme: ${swatch.getAttribute("data-accent")}`);
    }));

  // Battle selects
  fillSelect($("battleA"), CATEGORIES.map((c) => c.name));
  fillSelect($("battleB"), CATEGORIES.map((c) => c.name));
  $("battleA").value = "Electronics";
  $("battleB").value = "Fashion";
  ["battleA", "battleB"].forEach((id) => $(id).addEventListener("change", renderBattle));
  $("battleAsk").addEventListener("click", () =>
    askQuestion(`Compare ${$("battleA").value} vs ${$("battleB").value} — which is better and why?`));

  // Simulator sliders
  ["simPrice", "simDiscount", "simMarketing"].forEach((id) =>
    $(id).addEventListener("input", updateSimulator));
  $("simReset").addEventListener("click", () => {
    $("simPrice").value = "0";
    $("simDiscount").value = "0";
    $("simMarketing").value = "0";
    updateSimulator();
    showToast("🎛️ Simulator reset to baseline");
  });

  // Saved views + share link
  renderSavedViews();
  $("saveView").addEventListener("click", saveCurrentView);
  $("viewName").addEventListener("keydown", (event) => {
    if (event.key === "Enter") { event.preventDefault(); saveCurrentView(); }
  });
  $("shareLink").addEventListener("click", copyShareLink);
  const shared = parseShareParams(window.location.search);
  if (shared) {
    const period = validFilterValue("periodFilter", shared.period);
    const category = validFilterValue("categoryFilter", shared.category);
    const channel = validFilterValue("channelFilter", shared.channel);
    const store = validFilterValue("storeFilter", shared.store);
    if (period) $("periodFilter").value = period;
    if (category) $("categoryFilter").value = category;
    if (channel) $("channelFilter").value = channel;
    if (store) $("storeFilter").value = store;
  }

  // Drill-down: KPI cards + explorer rows
  document.querySelectorAll("[data-drill]").forEach((card) => {
    card.addEventListener("click", () => drillIntoKpi(card.getAttribute("data-drill")));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        drillIntoKpi(card.getAttribute("data-drill"));
      }
    });
  });
  $("categoryTable").addEventListener("click", (event) => {
    const row = event.target.closest("tr[data-category]");
    if (row) drillIntoCategory(row.getAttribute("data-category"));
  });
  $("categoryTable").addEventListener("keydown", (event) => {
    const row = event.target.closest("tr[data-category]");
    if (row && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      drillIntoCategory(row.getAttribute("data-category"));
    }
  });
  $("closeDrill").addEventListener("click", closeDrill);
  $("drillOverlay").addEventListener("click", closeDrill);
  $("drillAsk").addEventListener("click", () => { closeDrill(); askQuestion(drillQuestion); });

  // Command palette
  $("commandBtn").addEventListener("click", openCommandPalette);
  $("commandOverlay").addEventListener("click", (event) => {
    if (event.target === $("commandOverlay")) closeCommandPalette();
  });
  $("commandInput").addEventListener("input", (event) => {
    commandState = { items: filterCommands(buildCommands(), event.target.value), active: 0 };
    renderCommandList();
  });
  $("commandInput").addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      commandState.active = Math.min(commandState.active + 1, commandState.items.length - 1);
      renderCommandList();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      commandState.active = Math.max(commandState.active - 1, 0);
      renderCommandList();
    } else if (event.key === "Enter") {
      event.preventDefault();
      runCommand(commandState.active);
    }
  });

  // Story mode
  $("storyBtn").addEventListener("click", startStory);
  $("storyExit").addEventListener("click", exitStory);
  $("storyPause").addEventListener("click", () => {
    storyState.paused = !storyState.paused;
    showStoryStep(storyState.index);
    scheduleStory();
  });
  $("storyNext").addEventListener("click", () => { showStoryStep(storyState.index + 1); scheduleStory(); });
  $("storyPrev").addEventListener("click", () => { showStoryStep(storyState.index - 1); scheduleStory(); });

  // Voice
  initVoice();

  // Global keys: ⌘K / Ctrl+K palette, Esc closes layers
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if ($("commandOverlay").hidden) openCommandPalette();
      else closeCommandPalette();
    } else if (event.key === "Escape") {
      if (!$("commandOverlay").hidden) closeCommandPalette();
      else if ($("drillDrawer").classList.contains("open")) closeDrill();
      else if (askPanel.classList.contains("open")) closeAskAi();
      else if (!$("storyBar").hidden) exitStory();
    }
  });
})();

render();
