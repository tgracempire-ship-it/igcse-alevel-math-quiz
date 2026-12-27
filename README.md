# Axiom Prep — IGCSE & A-Level Mathematics Refresher

A focused Mathematics exam-prep quiz app designed for brushing up on **IGCSE (0580)** and **A-Level (9709)** Mathematics.

## Key Features

- **Automatic Worked Solutions on Wrong Answers**: Picking any incorrect option immediately reveals:
  - A **specific distractor diagnosis** explaining the exact slip that leads to the option you chose.
  - A **step-by-step mark-scheme worked solution** (`B1`, `M1`, `A1` style) rendered with KaTeX.
  - A **Key Formula Refresher** box and **Teacher / Examiner Check**.
- **Personal Mistake Bank**: Wrong picks are automatically saved to your Mistake Bank for targeted review drills. Getting a previously missed question right graduates it to *Mastered*.
- **Topic Readiness Tracker**: Accuracy breakdown across every IGCSE and A-Level topic so you can spot rusty areas and drill them directly.
- **Quick Formula Refresher Sheet**: Press `F` anytime during a quiz to view core IGCSE and A-Level formulas.
- **Custom Question Builder**: Add your own past-paper questions with live `$LaTeX$` preview.

## Local Development

```bash
npm install
npm run dev
```

## Deploy to Vercel

### Option 1: Vercel CLI
```bash
npx vercel
```
For a production deployment:
```bash
npx vercel --prod
```

### Option 2: GitHub → Vercel Dashboard
1. Push this directory to a GitHub repository.
2. In Vercel, click **Add New → Project** and import the repository.
3. Vercel automatically detects Vite (`vercel.json` is already configured with `npm run build` and output directory `dist`). Click **Deploy**.
