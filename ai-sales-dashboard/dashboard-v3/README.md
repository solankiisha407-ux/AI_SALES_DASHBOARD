# NexaPulse AI — Sales Command Center

An interactive sales dashboard with an **Ask AI** assistant, built with an
**AI-assisted workflow**: connect a database, describe the dashboard in
plain English, let an AI coding tool generate the app, then review,
refine, and ship it.

🔗 **Live demo:** https://aisalesdashboard-ai-sales-dashboard.vercel.app
💻 **GitHub:** https://github.com/solankiisha407-ux/AI_SALES_DASHBOARD

> **Privacy first:** this public version uses **synthetic sample data**
> generated in the browser. It is inspired by the kind of analytics work I
> do professionally, but contains no company data, no customer data, and
> no internal numbers — which is exactly why it is safe to publish.

## What's inside (v3)

- **What-If Simulator** — price, discount and marketing sliders project
  next month's sales, orders and estimated profit live, with stated
  elasticity assumptions.
- **Category Battle** — any two categories head-to-head on sales, orders,
  AOV, repeat rate and growth, with a winner badge and Ask AI explanation.
- **Drill-down drawer** — click any KPI card or explorer row for its
  monthly sparkline, share, growth, best channel/region and a
  recommendation.
- **Command palette (Ctrl/⌘ + K)** — searchable actions: filter, jump,
  theme, export, ask preset questions, start story mode.
- **Saved Views + share links** — save filter combinations in the browser
  and copy a URL that restores the exact view.
- **Accent themes** — violet, cyan, emerald and sunset colour schemes,
  remembered between visits.
- **Voice input** for Ask AI (where the browser supports speech
  recognition) and a **Story mode** that auto-scrolls the dashboard with
  narrated insights — great for recording a demo video.
- **Ask AI chat panel** — ask "Which category is best?", "Forecast next
  month", "Compare Electronics vs Fashion", "Give me 3 recommendations".
  Answers are computed from the currently filtered data.
- **Click-to-filter charts** — click a category slice, channel bar, or
  region bar and the whole dashboard (and Ask AI) follows.
- **AI forecast** — next 3 months projected on the trend chart, plus a
  target-progress tracker.
- **Anomaly alerts** — biggest jump, weakest month, best month, detected
  automatically.
- **Live order pulse** — simulated real-time orders.
- **Sales heatmap** — channel × weekday intensity grid.
- **New vs repeat customers**, loyalty funnel, day-of-week analysis.
- **Data explorer** — searchable, sortable category table + CSV export.
- **Dark / light theme**, animated aurora background, glassmorphism cards.

## Ask AI: built-in + optional free LLM token

The Ask AI panel works **immediately with no token at all** — a built-in
analytics engine answers from the dashboard data, so the demo never
breaks and never costs anything.

To upgrade it to a live LLM, add a **free-tier token** in Vercel:

1. Get a free key from one of these:
   - **Groq** (recommended): https://console.groq.com/keys
   - **Google Gemini**: https://aistudio.google.com/apikey
   - **OpenRouter** (free models): https://openrouter.ai/keys
2. In Vercel → your project → **Settings → Environment Variables**, add:
   - `AI_API_KEY` = your token
   - `AI_BASE_URL` = provider URL (see [`.env.example`](.env.example))
   - `AI_MODEL` = model name (see [`.env.example`](.env.example))
3. **Redeploy** the project. Ask AI now answers via the live model,
   grounded in the dashboard's numbers.

### Security rules (important)

- The token is read **only** by the serverless function in
  [`api/ask.js`](api/ask.js), on Vercel's server. It is never sent to the
  browser.
- **Never** put a real token in frontend code, in GitHub, in a screenshot,
  or in a chat message. If a token ever leaks, revoke it and create a new
  one.
- The function limits question/context size and instructs the model to
  answer only from the dashboard data provided, so it cannot invent
  numbers or reveal the token.

## How it was built

### The traditional way

1. Write SQL for every metric and every cut (by month, category, region…)
2. Export results to Excel / a BI tool
3. Build each chart by hand
4. Repeat the whole cycle every month, and again for every new question

```sql
SELECT
  DATE_TRUNC('month', order_date) AS month,
  SUM(net_sales)                   AS net_sales,
  COUNT(DISTINCT order_id)         AS orders,
  SUM(items)                       AS items
FROM sales
WHERE order_date >= CURRENT_DATE - INTERVAL '12 months'
GROUP BY 1
ORDER BY 1;
```

That query is correct and useful — but on its own it is not a dashboard,
and it definitely cannot answer "why are sales growing?" in plain English.

### The AI-assisted way

1. **Connect the data** — at work, a cloud database on GCP; in this public
   demo, a synthetic dataset with the same shape.
2. **Prompt in plain English** — see [`PROMPTS.md`](PROMPTS.md).
3. **Review like an analyst** — verify definitions (average order value =
   net sales ÷ orders), cross-check totals against SQL.
4. **Refine** — iterate on design and features (Ask AI, forecast, heatmap)
   with follow-up prompts.
5. **Ship it** — GitHub → Vercel → live link. Every push redeploys.

The lesson is not "AI replaces SQL". It is the opposite: **SQL and data
knowledge are how you verify the AI's work**, while the AI removes the
slow, repetitive building work around it.

## Tech stack

- HTML, CSS, vanilla JavaScript (no build step)
- [Chart.js](https://www.chartjs.org/) for charts
- Seeded synthetic data generator in `app.js`
- Vercel Serverless Function (`api/ask.js`) for optional live AI
- Deployed on Vercel from GitHub

## Run it locally

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Ask AI will use built-in analytics locally. The live LLM path needs the
Vercel function + environment variables described above.

## Deploy / update

The repo keeps the app in the `ai-sales-dashboard` folder, so in Vercel
the **Root Directory** is set to `ai-sales-dashboard`, Framework Preset
**Other**, no build command. Pushing to GitHub `main` redeploys
automatically. See [`DEPLOY_STEPS.md`](DEPLOY_STEPS.md).

## Project structure

```text
ai-sales-dashboard/
├── index.html        # dashboard layout + Ask AI panel
├── styles.css        # dark aurora design system + light theme
├── app.js            # synthetic data, filters, charts, forecast, Ask AI
├── api/
│   └── ask.js        # Vercel serverless function (token stays server-side)
├── .env.example      # environment variable names (no real secrets)
├── PROMPTS.md        # the AI prompts behind the build
├── LINKEDIN_POST.md  # ready-to-post LinkedIn draft with live links
├── DEPLOY_STEPS.md   # GitHub → Vercel steps
└── README.md
```

## Ideas for v4

- Connect a real database API (BigQuery / Cloud SQL on GCP) behind a
  backend, keeping credentials server-side
- Cohort analysis and customer lifetime value
- Scheduled weekly KPI summary by email
- Role-based views: leadership summary vs analyst explorer
