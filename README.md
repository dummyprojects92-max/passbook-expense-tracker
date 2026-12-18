# Passbook — expense tracker

A small React expense tracker styled after a bank passbook: every entry lands in a ledger with a running balance, a daily-spending calendar shows which days cost the most, and category budgets warn you before you overshoot.

Everything is stored in your browser (localStorage). No backend, no sign-up.

## Features

- **Passbook ledger** with withdrawal, deposit and running balance columns, plus brought-forward and carried-forward rows
- **Month view** with money in, money out, net and closing balance
- **Daily spending calendar** — click a day to see only that day's entries
- **Category budgets** with progress bars and over-budget warnings (click a category to filter)
- Search across notes, categories and payment methods (UPI, card, cash, bank transfer)
- Add, edit and delete entries, with undo after a delete
- Export everything to CSV (opens cleanly in Excel)
- Keyboard shortcut: press **N** to add an entry
- Sample data on first load, one click to start fresh
- Responsive down to phones, keyboard accessible, respects reduced-motion

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Push to GitHub

```bash
git init
git add .
git commit -m "Passbook expense tracker"
git branch -M main
git remote add origin https://github.com/<your-username>/passbook-expense-tracker.git
git push -u origin main
```

## Deploy

### Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
2. Vercel detects Vite automatically (build: `npm run build`, output: `dist`). Click **Deploy**.

### GitHub Pages

A workflow is already included at `.github/workflows/deploy.yml`.

1. In the repo on GitHub, open **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Push to `main` (or run the workflow from the **Actions** tab).

The site will be live at `https://<your-username>.github.io/passbook-expense-tracker/`.
The Vite config uses a relative `base`, so the same build works on both hosts without changes.

## Stack

React 19 · Vite · plain CSS (no UI library, no chart library — the calendar and bars are hand-built)

## Project structure

```
src/
  App.jsx                 state, derived ledger, actions
  styles.css              all styling and design tokens
  components/
    Ledger.jsx            passbook table
    SpendCalendar.jsx     daily spending heatmap
    Categories.jsx        category totals and budgets
    EntryForm.jsx         add / edit dialog
    Toast.jsx             confirmations and undo
    Icons.jsx
  lib/
    format.js             INR formatting and date helpers
    categories.js         categories, payment methods, default budgets
    storage.js            localStorage-backed state hook
    sample.js             generated sample months
    csv.js                CSV export
```
