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
> - KPI cards: net sales, orders, pieces, average invoice value,
>   repeat-customer %, best category
> - Monthly sales trend: net sales as bars, orders as a line
> - Category mix, day-of-week sales, channel analysis, store performance
> - A scheme enrolment funnel: committed vs collected vs overdue
> - Filters for period, category, channel, and store — every chart and
>   KPI must recalculate when filters change
> - A detail table with CSV export
>
> Make it clean and boardroom-ready: warm ivory background, gold accents,
> rounded cards, readable numbers in ₹ Cr / L / k format.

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

## What I learned

- **Prompting is a data skill.** A vague prompt ("make a dashboard") gives
  a vague dashboard. Naming the KPIs, definitions, filters, and design
  style is what makes the output useful.
- **AI speed + analyst verification** beats either one alone.
- **The repeatable part is the workflow**, not the dashboard: connect →
  define → prompt → verify → refine → ship works for almost any report.
