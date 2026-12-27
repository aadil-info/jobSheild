# JobShield AI

AI-powered job security platform built with the MERN stack and Google Gemini API.

## Core Modules

- **Fake Job Detector** — Analyze job postings for scam signals and red flags.
- **Resume Analyzer** — Evaluate resumes for ATS alignment, strengths, and gaps.
- **Offer Letter Verifier** — Review offer letters for suspicious clauses and risk factors.
- **Application Tracker** — Organize job applications, statuses, notes, and linked reports.

## Structure

- `frontend/` — React + Vite + JavaScript + Tailwind CSS
- `backend/` — Node.js + Express + MongoDB/Mongoose + Google Gemini API

## Getting Started

1. Copy environment templates:
   - `frontend/.env.example` → `frontend/.env`
   - `backend/.env.example` → `backend/.env`
2. Fill in `MONGO_URI`, `JWT_SECRET`, and `GEMINI_API_KEY` in `backend/.env`.
3. Install dependencies from the repository root:
   ```bash
   npm install
   ```
4. Start both servers in development mode:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Run backend (`:5000`) and frontend (`:5173`) together
- `npm run dev:backend` — Run only the Express API
- `npm run dev:frontend` — Run only the Vite React app
- `npm run build` — Production build for the frontend
- `npm run lint` — Lint both workspaces
