# Aurelia — AI Sales Analytics Dashboard

An interactive sales dashboard built with an **AI-assisted workflow**:
connect a database, describe the dashboard in plain English, let an AI
coding tool (such as Claude / Antigravity-style agents) generate the app,
then review, refine, and ship it.

> **Privacy first:** this public version uses **synthetic sample data**
> generated in the browser. It is inspired by the kind of analytics work I
> do professionally, but it contains no company data, no customer data,
> and no internal numbers — which is exactly why it is safe to publish.

## Live demo

_Add your Vercel link here after deployment:_ `https://your-project.vercel.app`

## What it shows

- KPI cards: net sales, orders, pieces sold, average invoice value,
  repeat-customer share, best category
- Monthly sales trend (bars) with orders (line)
- Category mix, day-of-week sales, channel analysis, store performance
- A gold-scheme enrolment funnel (sample data)
- Auto-generated "smart insights" from the filtered data
- Filters for period, category, channel, and store — every chart and KPI
  recalculates instantly
- CSV export of the filtered sample orders

## How it was built

### The traditional way

1. Write SQL for every metric and every cut (by month, category, store…)
2. Export results to Excel / a BI tool
3. Build each chart by hand
4. Repeat the whole cycle every month, and again for every new question

Example of just one of those queries:

```sql
SELECT
  DATE_TRUNC('month', order_date) AS month,
  SUM(net_sales)                   AS net_sales,
  COUNT(DISTINCT order_id)         AS orders,
  SUM(pieces)                      AS pieces
FROM sales
WHERE order_date >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY 1
ORDER BY 1;
```

That query is correct and useful — but on its own it is not a dashboard.
Someone still has to build the filters, charts, layout, and insights
around dozens of queries like it.

### The AI-assisted way

1. **Connect the data** — at work, a cloud database on GCP; in this public
   demo, a synthetic dataset with the same shape (orders, categories,
   channels, stores, customer type, pieces, net sales).
2. **Prompt in plain English** — see [`PROMPTS.md`](PROMPTS.md) for the
   exact style of prompts used.
3. **Review like an analyst** — verify metric definitions (for example,
   average invoice value = net sales ÷ orders), sanity-check totals
   against SQL, and fix anything the AI got wrong.
4. **Refine the design** — iterate on layout and charts with follow-up
   prompts instead of rebuilding by hand.
5. **Ship it** — push to GitHub, deploy on Vercel, share the live link.

The lesson is not "AI replaces SQL". It is the opposite: **SQL and data
knowledge are what let you verify the AI's work**, while the AI removes
the slow, repetitive building work around it. Hours of manual reporting
become a short prompt → review → refine loop.

## Tech stack

- HTML, CSS, vanilla JavaScript (no build step)
- [Chart.js](https://www.chartjs.org/) for charts
- Seeded synthetic data generator in `app.js` (same numbers for everyone)
- Deployable as a static site on Vercel / GitHub Pages / Netlify

## Run it locally

```bash
# Option 1: just open index.html in a browser
# Option 2: serve it (recommended)
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy it

### GitHub

```bash
git init
git add .
git commit -m "AI sales analytics dashboard with sample data"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ai-sales-dashboard.git
git push -u origin main
```

### Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Click **Add New → Project** and import the `ai-sales-dashboard` repo.
3. Framework preset: **Other**. No build command, no output directory
   changes — it is a static site.
4. Click **Deploy**. Vercel gives you a live URL in under a minute.
5. Every future `git push` automatically redeploys the site.

## Project structure

```text
ai-sales-dashboard/
├── index.html        # dashboard layout
├── styles.css        # premium gold/ivory design system
├── app.js            # synthetic data + filters + charts + insights
├── PROMPTS.md        # the AI prompts behind the build
├── LINKEDIN_POST.md  # ready-to-edit LinkedIn post draft
└── README.md
```

## Ideas for v2

- Connect a real database API (for example, BigQuery / Cloud SQL on GCP)
  behind a small backend, keeping credentials server-side
- Natural-language questions: "Which category grew fastest last quarter?"
- Cohort / repeat-purchase analysis and customer lifetime value
- Forecast next month's sales from the trend
- Scheduled email summary of the week's KPIs
