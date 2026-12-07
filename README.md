# stormwater-cleareance-webapp

A tool that allows stormwater engineers to upload Before You Dig Australia (BYDA) plans as a PDF/PNG/JPEG, highlight an existing underground asset that interacts with a proposed stormwater asset on the plan, and capture work details to check clearance rules and risk.

## Live Demo
Follow this link to try it https://stormwater-cleareance-webapp.vercel.app

## Prerequisites

- Node.js 18 or later
- npm 10 or later (or compatible package manager)
- Optional: Supabase account and project for hosted database

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root with the Supabase settings:

   ```env
   VITE_SUPABASE_URL=https://<your-project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-anon-key>
   ```

   If these variables are missing, the app runs in local demo mode. Plans and notes are stored only in memory and disappear on refresh.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the app in your browser at the URL shown by Vite.

## Build

To create a production build:

```bash
npm run build
```

To preview the built app locally:

```bash
npm run preview
```

## Project structure

- `index.html` — app entry HTML
- `src/main.jsx` — React app bootstrap
- `src/App.jsx` — main app layout and page switching
- `src/pages/Homepage.jsx` homepage and plan list
- `src/pages/PlanReviewPage.jsx` plan review workflow
- `src/components/` UI components
- `src/services/` Supabase and data access logic
- `src/data/` bundled clearance data if supabase hosted database fails
- `csvData/clearance_rules.csv` raw clearance rules 

## Notes

- The app uses Vite and React.
- If you run into a blank screen, use inspect on web browser to verify

