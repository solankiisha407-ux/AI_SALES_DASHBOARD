# Deploy steps: GitHub → Vercel → Ask AI token

Live site: https://aisalesdashboard-ai-sales-dashboard.vercel.app
GitHub repo: https://github.com/solankiisha407-ux/AI_SALES_DASHBOARD

## Update the live site with a new version

1. Download and unzip the new project zip.
2. Open your GitHub repo → open the **`ai-sales-dashboard`** folder.
3. Click **Add file → Upload files**.
4. Drag in **all** the unzipped files, including the **`api`** folder.
   Same-name files will be replaced.
5. Click **Commit changes**.
6. Wait about a minute — Vercel redeploys automatically. Refresh the
   live link.

> Terminal alternative: clone the repo, replace the files inside
> `ai-sales-dashboard/`, then `git add .`, `git commit`, `git push`.

## First-time Vercel setup (already done for this project)

1. vercel.com → sign in with GitHub → **Add New → Project**.
2. Import `AI_SALES_DASHBOARD`.
3. Framework Preset: **Other**. Build Command: empty.
4. **Root Directory → Edit → select `ai-sales-dashboard`** (important:
   `index.html` lives inside that folder).
5. **Deploy**. Vercel gives a free `*.vercel.app` domain — no need to
   buy one. A custom domain can be added later in Project → Settings →
   Domains.

## Add a free AI token for live Ask AI (optional)

Ask AI already works with built-in analytics and no token. To connect a
live LLM:

1. Get a free key (pick one):
   - Groq: https://console.groq.com/keys
   - Google Gemini: https://aistudio.google.com/apikey
   - OpenRouter: https://openrouter.ai/keys
2. Vercel → your project → **Settings → Environment Variables**. Add:
   - `AI_API_KEY` = your token
   - `AI_BASE_URL` and `AI_MODEL` for your provider (see `.env.example`)
3. Go to **Deployments → ⋯ → Redeploy** so the function picks up the
   variables.
4. Open the live site, click **Ask AI**, and ask a question. Answers will
   now be labelled "Live AI".

### Token safety — read this

- Put the token **only** in Vercel Environment Variables.
- **Never** paste it into GitHub, frontend code, a screenshot, or a chat.
- If you ever share it by mistake, delete/revoke that key immediately
  and create a new one.
