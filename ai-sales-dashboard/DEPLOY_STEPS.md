# Deploy steps: GitHub → Vercel

## 1. Create the GitHub repo

1. Go to https://github.com/new
2. Repository name: `ai-sales-dashboard`
3. Visibility: **Public** (so you can share it on LinkedIn)
4. Do **not** tick "Add a README" — this project already has one.
5. Click **Create repository** and copy the repo URL.

## 2. Push this project to GitHub

Unzip `ai-sales-dashboard-repo.zip`, open a terminal in the
`ai-sales-dashboard` folder, and run:

```bash
git config user.name "Your Name"
git config user.email "your-github-email@example.com"
git commit -m "AI sales analytics dashboard with sample data"
git remote add origin https://github.com/YOUR-USERNAME/ai-sales-dashboard.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.
GitHub may ask you to sign in in the browser — that is normal.

### No-terminal alternative

On your new empty GitHub repo page, click **uploading an existing file**,
then drag in the files from the unzipped `ai-sales-dashboard` folder
(`index.html`, `styles.css`, `app.js`, `README.md`, `PROMPTS.md`,
`LINKEDIN_POST.md`, `DEPLOY_STEPS.md`, `.gitignore`) and commit.

## 3. Connect Vercel

1. Go to https://vercel.com and sign in with GitHub.
2. Click **Add New → Project**.
3. Import the `ai-sales-dashboard` repository.
4. Framework Preset: **Other**
5. Build Command: leave empty. Output Directory: leave default.
6. Click **Deploy**.

In under a minute Vercel gives you a live URL like
`https://ai-sales-dashboard.vercel.app`.

Every future `git push` will automatically update the live site.

## 4. Finish the LinkedIn post

1. Open `LINKEDIN_POST.md`.
2. Replace `[paste your Vercel link]` with your live URL.
3. Replace `[paste your GitHub link]` with your repo URL.
4. Take a screenshot of the live dashboard (or record a short video
   changing the filters) and attach it to the post.
5. Post it.
