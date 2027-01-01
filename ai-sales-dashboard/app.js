"use strict";

/* ------------------------------------------------------------------ *
 * Aurelia Sales Analytics — public portfolio demo
 *
 * The data below is SYNTHETIC. It is generated in the browser with a
 * seeded random generator, so every visitor sees the same numbers and
 * no real company data is ever used. At work, this same dashboard
 * pattern connects to a cloud database (for example on GCP) instead.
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
  { name: "Rings", weight: 34, basePrice: 42000 },
  { name: "Earrings", weight: 27, basePrice: 31000 },
  { name: "Bracelets", weight: 11, basePrice: 36000 },
  { name: "Pendants", weight: 9, basePrice: 28000 },
  { name: "Necklaces", weight: 8, basePrice: 68000 },
  { name: "Chains", weight: 5, basePrice: 45000 },
  { name: "Gold Coins", weight: 4, basePrice: 24000 },
  { name: "Bangles", weight: 2, basePrice: 52000 },
];
const CHANNELS = [
  { name: "Store", weight: 58 },
  { name: "Online", weight: 24 },
  { name: "WhatsApp Assisted", weight: 12 },
  { name: "Marketplace", weight: 6 },
];
const STORES = [
  { name: "Bengaluru Flagship", weight: 30 },
  { name: "Mumbai", weight: 20 },
  { name: "Hyderabad", weight: 16 },
  { name: "Chennai", weight: 13 },
  { name: "Pune", weight: 11 },
  { name: "Online Store", weight: 10 },
];

const MONTHS = [];
for (let i = 0; i < 18; i += 1) {
  MONTHS.push(new Date(2025, 6 + i, 1)); // Jul 2025 … Dec 2026
}
const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const monthLabel = (d) => d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });

function generateOrders() {
  const orders = [];
  let id = 1;
  MONTHS.forEach((monthStart, monthIndex) => {
    const seasonal = [0.92, 0.9, 1.02, 1.0, 1.05, 0.96, 0.94, 1.04, 1.12, 1.28, 1.34, 1.22][monthStart.getMonth()];
    const orderCount = Math.round(52 * Math.pow(1.155, monthIndex) * seasonal * (0.92 + rand() * 0.16));
    const repeatProbability = 0.16 + monthIndex * 0.011; // loyalty grows over time

    for (let n = 0; n < orderCount; n += 1) {
      const category = pickWeighted(CATEGORIES);
      const channel = pickWeighted(CHANNELS);
      const store = channel.name === "Online" || channel.name === "Marketplace"
        ? STORES[STORES.length - 1]
        : pickWeighted(STORES.slice(0, -1));
      // Weekends and Wednesdays sell more in this sample, like many retail patterns.
      const dayWeights = [1.05, 0.92, 0.95, 1.22, 0.9, 1.05, 1.3]; // Sun … Sat
      let date = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1 + Math.floor(rand() * 28));
      if (rand() > dayWeights[date.getDay()] / 1.3) {
        date = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1 + Math.floor(rand() * 28));
      }
      const pieces = rand() < 0.72 ? 1 : rand() < 0.85 ? 2 : 3;
      const priceFactor = 0.55 + rand() * rand() * 1.9; // most pieces near base price, a few premium
      const unitPrice = Math.round(category.basePrice * priceFactor / 100) * 100;
      const discount = rand() < 0.35 ? 0.03 + rand() * 0.09 : 0;
      const netSales = Math.round(pieces * unitPrice * (1 - discount));

      orders.push({
        id: id++,
        date,
        month: monthKey(monthStart),
        category: category.name,
        channel: channel.name,
        store: store.name,
        customerType: rand() < repeatProbability ? "Repeat" : "New",
        pieces,
        netSales,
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

function filteredOrders() {
  const period = Number($("periodFilter").value);
  const allowedMonths = new Set(MONTHS.slice(-period).map(monthKey));
  const category = $("categoryFilter").value;
  const channel = $("channelFilter").value;
  const store = $("storeFilter").value;
  return ORDERS.filter((order) =>
    allowedMonths.has(order.month) &&
    (category === "All" || order.category === category) &&
    (channel === "All" || order.channel === channel) &&
    (store === "All" || order.store === store));
}

/* ------------------------------ charts ------------------------------ */
const GOLD = "#b08a3e", GOLD_LIGHT = "#d9b96c", INK = "#3a2f22", TEAL = "#2f6f6a", ROSE = "#a85d4f";
const PALETTE = [GOLD, TEAL, ROSE, "#7d8c5c", "#5b7fa6", "#c2a15c", "#8a6ba8", "#b0a08a"];
if (window.Chart) {
  Chart.defaults.font.family = "Inter, system-ui, sans-serif";
  Chart.defaults.color = "#7a6f61";
}
const charts = {};
function drawChart(id, config) {
  if (!window.Chart) return;
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart($(id), config);
}
const moneyTicks = { callback: (value) => inr(value) };
const cleanScales = (extra = {}) => ({
  x: { grid: { display: false }, ...extra.x },
  y: { grid: { color: "rgba(176,138,62,.14)" }, ticks: moneyTicks, ...extra.y },
});

/* ------------------------------ render ------------------------------ */
function render() {
  const rows = filteredOrders();
  const period = Number($("periodFilter").value);
  const visibleMonths = MONTHS.slice(-period);
  const totalSales = rows.reduce((s, r) => s + r.netSales, 0);
  const totalPieces = rows.reduce((s, r) => s + r.pieces, 0);
  const repeatOrders = rows.filter((r) => r.customerType === "Repeat").length;
  const repeatShare = rows.length ? (repeatOrders / rows.length) * 100 : 0;

  const byCategory = sortedEntries(sumBy(rows, (r) => r.category));
  const byChannel = sortedEntries(sumBy(rows, (r) => r.channel));
  const byStore = sortedEntries(sumBy(rows, (r) => r.store));

  // KPIs
  $("kpiSales").textContent = inr(totalSales);
  $("kpiSalesSub").textContent = `${visibleMonths.length} months · ${monthLabel(visibleMonths[0])} to ${monthLabel(visibleMonths[visibleMonths.length - 1])}`;
  $("kpiOrders").textContent = num(rows.length);
  $("kpiOrdersSub").textContent = rows.length ? `${num(rows.length / visibleMonths.length)} orders / month avg` : "No orders match these filters";
  $("kpiPieces").textContent = num(totalPieces);
  $("kpiPiecesSub").textContent = rows.length ? `${(totalPieces / rows.length).toFixed(2)} pieces per order` : "—";
  $("kpiAiv").textContent = rows.length ? inr(totalSales / rows.length) : "—";
  $("kpiRepeat").textContent = pct(repeatShare);
  $("kpiRepeatSub").textContent = `${num(repeatOrders)} repeat · ${num(rows.length - repeatOrders)} new orders`;
  $("kpiCategory").textContent = byCategory.length ? byCategory[0][0] : "—";
  $("kpiCategorySub").textContent = byCategory.length && totalSales
    ? `${pct((byCategory[0][1] / totalSales) * 100)} of net sales`
    : "—";
  $("heroOrders").textContent = num(rows.length);

  // Growth: last 3 visible months vs first 3 visible months (smoother than single months)
  const salesByMonth = sumBy(rows, (r) => r.month);
  const monthlySales = visibleMonths.map((m) => salesByMonth.get(monthKey(m)) || 0);
  const firstAvg = monthlySales.slice(0, 3).reduce((a, b) => a + b, 0) / Math.min(3, monthlySales.length);
  const lastAvg = monthlySales.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, monthlySales.length);
  const growth = firstAvg > 0 ? ((lastAvg - firstAvg) / firstAvg) * 100 : 0;
  $("heroGrowth").textContent = `${growth >= 0 ? "+" : ""}${growth.toFixed(0)}%`;

  // Trend
  const ordersByMonth = sumBy(rows, (r) => r.month, () => 1);
  drawChart("trendChart", {
    data: {
      labels: visibleMonths.map(monthLabel),
      datasets: [
        { type: "bar", label: "Net Sales", data: monthlySales, backgroundColor: "rgba(176,138,62,.78)", hoverBackgroundColor: GOLD, borderRadius: 7, yAxisID: "y" },
        { type: "line", label: "Orders", data: visibleMonths.map((m) => ordersByMonth.get(monthKey(m)) || 0), borderColor: INK, backgroundColor: INK, tension: 0.35, pointRadius: 3, yAxisID: "y1" },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
      plugins: { legend: { position: "top", align: "end" }, tooltip: { callbacks: { label: (c) => c.dataset.label === "Net Sales" ? ` Net Sales: ${inr(c.parsed.y)}` : ` Orders: ${num(c.parsed.y)}` } } },
      scales: cleanScales({ y1: { position: "right", grid: { drawOnChartArea: false }, ticks: { callback: (v) => num(v) } } }),
    },
  });

  drawChart("categoryChart", {
    type: "doughnut",
    data: { labels: byCategory.map(([k]) => k), datasets: [{ data: byCategory.map(([, v]) => v), backgroundColor: PALETTE, borderColor: "#fffdf8", borderWidth: 3 }] },
    options: { responsive: true, maintainAspectRatio: false, cutout: "62%", plugins: { legend: { position: "bottom", labels: { boxWidth: 11, padding: 12 } }, tooltip: { callbacks: { label: (c) => ` ${c.label}: ${inr(c.parsed)} (${totalSales ? pct((c.parsed / totalSales) * 100) : "0%"})` } } } },
  });

  const dowNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dowSales = dowNames.map((_, day) => rows.filter((r) => r.date.getDay() === day).reduce((s, r) => s + r.netSales, 0));
  const dowOrder = [1, 2, 3, 4, 5, 6, 0]; // Mon first
  drawChart("dowChart", {
    type: "bar",
    data: { labels: dowOrder.map((d) => dowNames[d]), datasets: [{ label: "Net Sales", data: dowOrder.map((d) => dowSales[d]), backgroundColor: dowOrder.map((d) => (dowSales[d] === Math.max(...dowSales) ? GOLD : "rgba(176,138,62,.45)")), borderRadius: 8 }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${inr(c.parsed.y)}` } } }, scales: cleanScales() },
  });

  drawChart("channelChart", {
    type: "bar",
    data: { labels: byChannel.map(([k]) => k), datasets: [{ label: "Net Sales", data: byChannel.map(([, v]) => v), backgroundColor: [GOLD, TEAL, ROSE, GOLD_LIGHT], borderRadius: 8 }] },
    options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${inr(c.parsed.x)}` } } }, scales: { x: { grid: { color: "rgba(176,138,62,.14)" }, ticks: moneyTicks }, y: { grid: { display: false } } } },
  });

  drawChart("storeChart", {
    type: "bar",
    data: { labels: byStore.map(([k]) => k), datasets: [{ label: "Net Sales", data: byStore.map(([, v]) => v), backgroundColor: "rgba(47,111,106,.78)", hoverBackgroundColor: TEAL, borderRadius: 8 }] },
    options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => ` ${inr(c.parsed.x)}` } } }, scales: { x: { grid: { color: "rgba(176,138,62,.14)" }, ticks: moneyTicks }, y: { grid: { display: false } } } },
  });

  // Insights
  const bestDow = dowNames[dowSales.indexOf(Math.max(...dowSales))];
  const insights = rows.length ? [
    `<strong>${byCategory[0][0]}</strong> leads the mix with <strong>${pct((byCategory[0][1] / totalSales) * 100)}</strong> of net sales (${inr(byCategory[0][1])}).`,
    `<strong>${bestDow}</strong> is the strongest selling day in this selection — a good day for launches and offers.`,
    `Repeat customers drive <strong>${pct(repeatShare)}</strong> of orders. Growing this number is usually cheaper than finding new buyers.`,
    `<strong>${byStore[0][0]}</strong> is the top store with <strong>${inr(byStore[0][1])}</strong>, and <strong>${byChannel[0][0]}</strong> is the biggest channel.`,
    `Sales are <strong>${growth >= 0 ? "up" : "down"} ${Math.abs(growth).toFixed(0)}%</strong> comparing the last 3 months with the first 3 in view.`,
  ] : ["No orders match these filters. Try widening the period or clearing a filter."];
  $("insightsList").innerHTML = insights.map((text) => `<li>${text}</li>`).join("");

  // Category table
  $("rowCount").textContent = `${byCategory.length} categories`;
  $("categoryTable").innerHTML = byCategory.map(([name, sales]) => {
    const catRows = rows.filter((r) => r.category === name);
    const pieces = catRows.reduce((s, r) => s + r.pieces, 0);
    return `<tr>
      <td><strong>${name}</strong></td>
      <td>${inr(sales)}</td>
      <td><span class="share-pill">${totalSales ? pct((sales / totalSales) * 100) : "0%"}</span></td>
      <td>${num(catRows.length)}</td>
      <td>${num(pieces)}</td>
      <td>${pieces ? inr(sales / pieces) : "—"}</td>
    </tr>`;
  }).join("");
}

/* --------------------------- scheme funnel --------------------------- */
(function renderScheme() {
  const committed = 13200000, collected = 4860000, overdue = 840000;
  const rows = [
    ["Committed", committed, ""],
    ["Collected", collected, "green"],
    ["Overdue", overdue, "rose"],
  ];
  $("schemeFunnel").innerHTML =
    rows.map(([label, value, cls]) => `
      <div class="funnel-row"><span>${label}</span>
        <div class="funnel-track"><div class="funnel-bar ${cls}" style="width:${Math.max(4, (value / committed) * 100)}%"></div></div>
        <span>${inr(value)}</span>
      </div>`).join("") +
    `<p class="fineprint" style="margin:4px 0 0">412 sample enrolments · 326 active (79%) · most customers choose ₹3,001–₹5,000 / month.</p>`;
})();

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
$("downloadCsv").addEventListener("click", () => {
  const rows = filteredOrders();
  const header = "order_id,date,category,channel,store,customer_type,pieces,net_sales_inr";
  const lines = rows.map((r) => [r.id, r.date.toISOString().slice(0, 10), r.category, r.channel, `"${r.store}"`, r.customerType, r.pieces, r.netSales].join(","));
  const blob = new Blob([[header, ...lines].join("\n")], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "aurelia-sample-sales.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

render();
