# JobShield AI

JobShield AI is a full-stack MERN job security and career workspace powered by the Google Gemini API. It helps job seekers review suspicious job postings, evaluate resumes, inspect offer letters, track applications, chat with an AI career assistant, analyze workspace metrics, and manage reminders.

> **Disclaimer:** AI analyses produced by JobShield AI are preliminary risk and quality assessments — they do not constitute definitive proof of fraud, document authenticity, or guaranteed interview/hiring outcomes. Always verify companies and recruiters independently.

## Features

- **Authentication & Protected Routes** — Register → Login → Dashboard flow using bcrypt password hashing, HS256 JWTs stored in `HttpOnly; SameSite=Lax` cookies, `tokenVersion` session revocation, and `ProtectedRoute` / `GuestRoute` guards.
- **User Profile & Account Settings** — Personal and career profile (`/profile`), authenticated avatar uploads (`JPEG`/`PNG`/`WebP`, max 2 MB, magic-byte validation), password change, logout from all devices, notification/theme preferences, and password-confirmed account deletion with cascading cleanup.
- **AI Job Scam Detector** (`/job-detector`) — Evaluates job titles, companies, descriptions, URLs, and recruiter emails for warning indicators, returning structured risk scores, red flags, positive signals, and recommendations.
- **AI Resume Analyzer** (`/resume-analyzer`) — In-memory PDF/DOCX parsing (`pdf-parse` v2 + `mammoth`) with AI-estimated ATS alignment, strengths, weaknesses, missing skills, and keyword suggestions. Original files are discarded immediately after processing.
- **AI Offer Letter Verification** (`/offer-letter`) — Extracts offer details and highlights unusual clauses, payment demands, and contact inconsistencies without storing full document text.
- **Job Application Tracker** (`/applications`) — Full CRUD with search, status filtering (`Saved`, `Applied`, `Assessment`, `Interview`, `Offer`, `Rejected`), sorting, interview scheduling details, and confirmation modals.
- **AI Career Assistant** (`/career-assistant`) — Multi-conversation career guidance chat using saved resume/application context belonging strictly to the authenticated user.
- **Advanced Dashboard Analytics** (`/dashboard`) — Real MongoDB aggregation pipelines powering overview metrics, 7/30/90-day activity trends, job risk distribution, and application pipeline charts via Recharts.
- **Notifications & Reminders** (`/notifications`) — In-app notification center, unread badge, reminder scheduling, and a 60-second background sweep with deduplication (`dedupeKey` partial unique index).

## Tech Stack

- **Frontend:** React 19, Vite 8, JavaScript (ESM), Tailwind CSS v4, React Router v7, React Hook Form + Zod, Axios, Lucide React, Recharts, Oxlint
- **Backend:** Node.js (≥ 20), Express 5, MongoDB + Mongoose 9, Google Gemini (`@google/genai`), bcrypt, jsonwebtoken, Multer, `pdf-parse`, `mammoth`, Helmet, CORS, `express-rate-limit`, Pino, Zod, ESLint

## Folder Structure

```text
jobSheild/
├── package.json              # Monorepo workspace root
├── backend/
│   ├── .env.example
│   ├── eslint.config.js
│   ├── tests/
│   │   └── security.test.js  # Node test runner security & validation suite
│   └── src/
│       ├── app.js            # Express app, Helmet, CORS, sanitizers, routes
│       ├── server.js         # DB connect, scheduler start, graceful shutdown
│       ├── config/           # env, db, cors, gemini
│       ├── constants/        # auth, fileLimits, statuses, notification types
│       ├── controllers/      # Route handlers
│       ├── middleware/       # auth, error, notFound, rateLimit, sanitize, upload, validate
│       ├── models/           # Mongoose schemas (User, JobScan, ResumeAnalysis, OfferLetterAnalysis, Application, CareerConversation, Notification)
│       ├── routes/           # Express routers (mounted under /api/* and /api/v1/*)
│       ├── services/         # Domain logic, avatar storage, file parser, reminder scheduler, ai/prompts
│       ├── utils/            # ApiError, ApiResponse, jwt, logger
│       └── validators/       # Zod request schemas
└── frontend/
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── components/
        │   ├── features/     # applications, auth, career, dashboard, job-detector, landing, notifications, offer-letter, resume
        │   ├── layout/       # Navbar, Footer, DashboardLayout, DashboardSidebar, DashboardTopbar
        │   └── ui/           # Button, FormField, Logo, UserAvatar
        ├── constants/
        ├── context/          # Single AuthContext / AuthProvider
        ├── hooks/            # useAuth
        ├── pages/            # Route-level lazy-loaded views
        ├── routes/           # AppRoutes
        ├── services/         # Axios client & API helpers
        └── utils/            # Client Zod validation schemas
```

## Local Setup

1. **Install dependencies** from the repository root:
   ```bash
   npm install
   ```
2. **Create environment files** from the templates:
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
3. **Configure variables** in `backend/.env` (never commit real secrets):

   | Variable | Required | Description |
   |---|---|---|
   | `NODE_ENV` | No | `development` (default), `test`, or `production` |
   | `PORT` | No | API port (default `5000`) |
   | `CLIENT_URL` | Yes (prod) | Allowed frontend origin(s), comma-separated |
   | `MONGO_URI` | Yes | MongoDB connection string |
   | `JWT_SECRET` | Yes | Random secret (≥ 32 chars in production) |
   | `JWT_EXPIRES_IN` | No | Token/cookie lifetime (default `1d`) |
   | `GEMINI_API_KEY` | For AI modules | Google Gemini API key (backend only) |
   | `GEMINI_MODEL` | No | Gemini model name (default `gemini-3.5-flash-lite`) |
   | `LOG_LEVEL` | No | Pino log level (default `info`) |

   And in `frontend/.env`:

   | Variable | Required | Description |
   |---|---|---|
   | `VITE_API_BASE_URL` | Yes | Backend API base URL (e.g. `http://localhost:5000/api/v1`) |

4. **Run both apps in development**:
   ```bash
   npm run dev
   ```

## Commands

- `npm run dev` — Run backend (`:5000`) and frontend (`:5173`) concurrently
- `npm run dev:backend` — Run Express API with watch mode
- `npm run dev:frontend` — Run Vite React dev server
- `npm run build` — Build frontend production bundle (`frontend/dist`)
- `npm run lint` — Lint both frontend (`oxlint`) and backend (`eslint`)
- `npm test --workspace=backend` — Run backend automated security & validation tests

## API Overview

All modules are mounted under both `/api/<resource>` and `/api/v1/<resource>`:

| Group | Endpoints | Auth |
|---|---|---|
| Health | `GET /health` | Public |
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | `me` Protected |
| Users | `GET/PUT /users/profile`, `POST/DELETE /users/profile/avatar`, `GET /users/profile/avatar/:filename`, `PUT /users/password`, `POST /users/logout-all`, `PUT /users/preferences`, `DELETE /users/account` | Protected |
| Job Scans | `POST /jobs/analyze`, `GET /jobs/history`, `GET /jobs/:id` | Protected |
| Resumes | `POST /resume/analyze`, `GET /resume/history`, `GET /resume/:id` | Protected |
| Offer Letters | `POST /offer-letters/analyze`, `GET /offer-letters/history`, `GET /offer-letters/:id` | Protected |
| Applications | `POST /applications`, `GET /applications`, `GET/PUT/DELETE /applications/:id` | Protected |
| Career AI | `POST /career/chat`, `GET /career/conversations`, `GET/DELETE /career/conversations/:id` | Protected |
| Analytics | `GET /analytics/overview`, `GET /analytics/activity?days=7\|30\|90`, `GET /analytics/job-risk`, `GET /analytics/applications` | Protected |
| Notifications | `POST /notifications`, `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`, `DELETE /notifications/:id` | Protected |

## Deployment Checklist

1. **Backend (Render / Railway / VPS / Container):**
   - Set `NODE_ENV=production`, a strong random `JWT_SECRET`, production `MONGO_URI` (MongoDB Atlas), `GEMINI_API_KEY`, and exact HTTPS `CLIENT_URL` origin(s).
   - `trust proxy` is automatically enabled when `NODE_ENV=production`, activating accurate proxy rate-limiting and `Secure` cookies over HTTPS.
   - Start command: `npm start --workspace=backend`.
   - **Important for avatars:** Local disk storage (`backend/uploads/avatars/`) is ephemeral on stateless cloud hosts. For multi-instance or containerized production, swap `backend/src/services/avatarStorageService.js` to **Cloudflare R2**, **AWS S3**, or **Cloudinary**.
2. **Frontend (Vercel / Netlify / Cloudflare Pages):**
   - Build command: `npm run build` (output directory: `frontend/dist`).
   - Set `VITE_API_BASE_URL` to your deployed backend HTTPS API URL (`https://api.example.com/api/v1`).
   - Configure SPA rewrite (`/* → /index.html`) so direct visits to protected routes load React Router cleanly.
3. **Cross-Origin Cookies:**
   - If frontend and backend use different top-level domains, consider serving both under the same parent domain (e.g., `app.example.com` and `api.example.com`) so `SameSite=Lax` cookies work reliably across modern browsers.
