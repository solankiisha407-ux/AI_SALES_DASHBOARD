# The prompts behind this dashboard

This is the part most people skip when they share an AI project — and it is
the most useful part. Below is the prompt workflow, in the same style I use
with AI coding tools at work (Claude / Antigravity-style agents connected
to a cloud database).

## Prompt 1 — Connect and understand the data

> Connect to my sales database. First, explore the schema and tell me:
> what tables exist, what each column means, the date range covered, and
> how you would define net sales, orders, pieces, average invoice value,
> and new vs repeat customers. Do not build anything yet — I want to
> confirm the definitions first.

**Why this matters:** most dashboard mistakes are definition mistakes, not
chart mistakes. Confirming metrics first saves hours later.

## Prompt 2 — Build the dashboard

> Now build an interactive sales analytics dashboard:
>
> - KPI cards: net sales, orders, items, average order value,
>   repeat-customer %, top category
> - Monthly sales trend: net sales as bars, orders as a line, plus a
>   3-month forecast
> - Category mix, day-of-week sales, channel analysis, region performance,
>   new vs repeat customers, a channel × weekday heatmap, loyalty funnel
> - Filters for period, category, channel, and region — every chart and
>   KPI must recalculate when filters change, and clicking a chart should
>   filter the dashboard too
> - A searchable, sortable detail table with CSV export
>
> Make it feel like a modern AI command center, not a static report:
> dark aurora background, glass cards, violet/cyan accents, readable
> numbers in ₹ Cr / L / k format, and a light-theme toggle.

## Prompt 3 — Verify the numbers

> Before we polish anything, verify your numbers. Show me the SQL (or the
> calculation) behind each KPI, and cross-check total net sales and order
> count for the last 12 months against a direct query. Flag anything that
> does not match.

**Why this matters:** this is where SQL knowledge earns its place. The AI
builds fast; the analyst proves it is right.

## Prompt 4 — Add insights

> Add a "Smart Insights" panel that auto-generates 4–5 short insights from
> the currently filtered data: top category and its share, best selling
> day, repeat-customer share, top store and channel, and growth versus the
> start of the period. Insights must update when filters change.

## Prompt 5 — Make a public, shareable version

> I want to publish this project on GitHub and LinkedIn, so it must not
> contain any company data. Replace the database connection with a
> synthetic sample dataset that has the same structure — same columns,
> similar patterns (growth trend, weekend peaks, category mix) — generated
> with a fixed seed so everyone sees the same numbers. Rename the brand to
> something fictional and add a clear "sample data" note.

## Prompt 6 — Ship it

> Prepare this as a static site I can deploy on Vercel: no build step,
> a README explaining the AI workflow versus traditional SQL reporting,
> and deployment steps for GitHub → Vercel.

## Prompt 7 — Add an "Ask AI" assistant (v2)

> Add an Ask AI chat panel, like the assistant in modern BI tools. Users
> should be able to ask in plain English: "Which category is best?",
> "Forecast next month", "Why are sales growing?", "Compare Electronics
> vs Fashion", "Give me 3 recommendations".
>
> Two requirements:
>
> 1. It must work with **no API token at all** — a built-in analytics
>    engine answers from the currently filtered data, so the public demo
>    never breaks and never costs anything.
> 2. It should optionally upgrade to a **live LLM using a free-tier
>    token** (Groq / Gemini / OpenRouter), called only from a Vercel
>    serverless function that reads the token from environment variables.
>    The token must never appear in frontend code or GitHub, and the model
>    must answer only from the dashboard numbers I pass it — no invented
>    figures.
>
> Also add forecast/anomaly alerts, a live order simulation, and make the
> design clearly different from a traditional office report.

## What I learned

- **Prompting is a data skill.** A vague prompt ("make a dashboard") gives
  a vague dashboard. Naming the KPIs, definitions, filters, and design
  style is what makes the output useful.
- **AI speed + analyst verification** beats either one alone.
- **The repeatable part is the workflow**, not the dashboard: connect →
  define → prompt → verify → refine → ship works for almost any report.
