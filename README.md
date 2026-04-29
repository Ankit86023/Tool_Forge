# ⚡ ToolForge

> Online tools for Video, Audio, PDF, and File Conversion — fast, free, browser-based.

A modern reimagining of 123apps.com built with **Next.js** and deployed via **Vercel**.

---

## 🚀 Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📦 Deploy to Vercel via GitHub

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USERNAME/toolforge.git
git push -u origin main
```

### Step 2 — Connect to Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repository
3. Vercel auto-detects Next.js — click **Deploy**
4. Your site is live! 🎉

### Step 3 — Automatic Deploys (CI/CD)

Every push to `main` triggers an automatic production deploy via the GitHub Actions workflow in `.github/workflows/deploy.yml`.

Add these secrets to your GitHub repo (Settings → Secrets → Actions):

| Secret | Where to find it |
|---|---|
| `VERCEL_TOKEN` | vercel.com → Settings → Tokens |
| `VERCEL_ORG_ID` | vercel.com → Settings → General |
| `VERCEL_PROJECT_ID` | Project → Settings → General |

---

## 🗂 Project Structure

```
toolforge/
├── pages/
│   ├── _app.js          # App entry, global styles
│   ├── _document.js     # HTML head config
│   └── index.js         # Homepage
├── components/
│   ├── Navbar.js        # Navigation with dropdowns
│   ├── Navbar.module.css
│   ├── Footer.js
│   └── Footer.module.css
├── styles/
│   ├── globals.css      # CSS variables, resets
│   └── Home.module.css  # Page styles
├── vercel.json          # Vercel build config
└── .github/
    └── workflows/
        └── deploy.yml   # GitHub Actions CI/CD
```

---

## 🎨 Design System

- **Font Display**: Syne (headings, logo, CTAs)
- **Font Mono**: JetBrains Mono (body, labels)
- **Accent**: `#ff4d00` (orange-red)
- **Theme**: Dark industrial — dot grid, sharp corners, motion accents

---

## 📝 Adding Real Tool Pages

Each tool card links to `#` by default. To add real tool routes:

1. Create `pages/video/trim.js`, `pages/audio/trim.js`, etc.
2. Update the `href` in `index.js` tool items
3. Embed the relevant iframe or build the tool logic

---

Built with ❤️ using Next.js + Vercel
