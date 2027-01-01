# LinkedIn post draft

Copy, edit in your own voice, and replace the two links before posting.
Attach a screenshot of the live dashboard (or a short screen recording of
you changing the filters — that performs very well).

---

I used to build dashboards the traditional way.

Write SQL for every metric. Export to Excel. Build charts by hand.
Repeat next month. And again for every new question from the business.

Recently, I started building them differently — with AI coding tools
connected to a cloud database (GCP). Instead of writing every query and
chart manually, I describe what I need in plain English:

"Build an interactive sales dashboard: KPIs, monthly trend, category mix,
day-of-week sales, channel analysis, repeat-customer rate — with filters
for period, category, channel and store."

The AI generates the dashboard. Then my job changes — I verify the metric
definitions, cross-check the numbers against SQL, and refine the design.
SQL didn't become useless; it became my quality check.

To show this workflow publicly, I rebuilt the same kind of dashboard as a
portfolio project using synthetic sample data (no company data), pushed it
to GitHub, and deployed it live on Vercel:

🔗 Live dashboard: [paste your Vercel link]
💻 Code + the exact prompts I used: [paste your GitHub link]

What I learned:

1. Prompting is a data skill — naming KPIs, definitions and filters is
   what makes AI output actually useful.
2. AI speed + analyst verification beats either one alone.
3. The real asset is the workflow: connect → define → prompt → verify →
   refine → ship. It works for almost any report.

Hours of manual reporting became a short prompt → review → refine loop.

If you're in data/analytics and haven't tried building a dashboard this
way yet, start with one report you rebuild every month. You'll feel the
difference immediately.

Happy to discuss the workflow in the comments 👇

#DataAnalytics #AI #BusinessIntelligence #SQL #Dashboard #DataScience
#BuildInPublic #GCP #Vercel #ArtificialIntelligence

---

## Shorter alternative (if you prefer a compact post)

Traditional dashboard: SQL → Excel → manual charts → repeat every month.

My new workflow: connect an AI coding tool to the database, prompt for the
dashboard in plain English, verify the numbers with SQL, refine, ship.

I rebuilt this workflow as a public project with sample data, deployed it
on Vercel, and documented every prompt:

🔗 Live: [Vercel link]
💻 GitHub: [GitHub link]

AI didn't replace my SQL skills — it made them my quality check, and
removed the repetitive building work around them.

#DataAnalytics #AI #SQL #Dashboard #BuildInPublic
