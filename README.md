# TrackIt — AI-Powered Job Application Tracker

TrackIt is a full-stack job application tracker that helps you organize your job search and uses AI (Google Gemini) to generate cover letters, interview questions, and resume-fit analysis for each application.

---

## Features

- **Application tracking** — add, edit, delete, and filter job applications by company, role, status, and date range.
- **Dashboard** — visual breakdown of application status (pie chart) and applications over time (line chart).
- **Resume management** — upload resumes (PDF or DOCX), parsed and stored as searchable text.
- **AI-powered tools**, per application:
  - **Interview Questions** — generates likely interview questions based on the job description and role.
  - **Cover Letter** — generates a tailored cover letter using a selected resume and the job description.
  - **Resume Analysis** — analyzes how well a selected resume matches the job, including strengths, gaps, and suggestions.
  - **AI Generation History** — a running log of every AI generation across all applications, with expandable full output rendered from Markdown.
- **Authentication** — JWT-based auth with hashed passwords (bcrypt).

---

## Tech Stack

**Frontend** (`client/`)
- React 19 + Vite
- React Router v7
- Recharts (dashboard charts)
- React Markdown (rendering AI output)
- Axios (API calls)

**Backend** (`server/`)
- Express 5
- Prisma ORM + PostgreSQL (hosted on Neon)
- JWT auth (`jsonwebtoken`) + `bcrypt` for password hashing
- Google Generative AI SDK (`@google/generative-ai`) — Gemini models power all AI features
- `multer` for file uploads, `pdf-parse` and `mammoth` for extracting text from PDF/DOCX resumes

---

## Project Structure

```
job-tracker/
├── client/          # React frontend (Vite)
│   └── src/
│       ├── pages/       # Dashboard, Applications, ApplicationDetail, Resumes, AIHistory, Login, Signup
│       ├── components/  # ProtectedRoute, etc.
│       └── api/         # Axios instance
└── server/          # Express backend
    ├── routes/          # auth, applications, resumes, ai, dashboard
    ├── services/        # aiService.js (Gemini integration)
    ├── middleware/       # auth middleware
    ├── prisma/           # schema.prisma, migrations
    └── uploads/          # uploaded resume files
```

---

## Data Model (Prisma)

- **User** — account info; has many Applications, Resumes, AIGenerations.
- **Application** — company, role, status (enum: `APPLIED`, `OA`, `INTERVIEWING`, `OFFER`, `REJECTED`, `WITHDRAWN`), job link/description, dates.
- **Resume** — uploaded file metadata plus extracted `textContent`.
- **AIGeneration** — records every AI call: `type` (`COVER_LETTER`, `INTERVIEW_QUESTIONS`, `RESUME_ANALYSIS`), `inputSummary`, full `outputContent`, and optional links back to the originating Application and/or Resume.

---

## Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- A PostgreSQL database (this project uses [Neon](https://neon.tech))
- A [Google Gemini API key](https://ai.google.dev/)

### 1. Clone and install

```powershell
git clone <your-repo-url>
cd job-tracker

cd server
npm install

cd ..\client
npm install
```

### 2. Configure environment variables

Create a `.env` file inside `server/`:

```
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_signing_secret
GEMINI_API_KEY=your_google_generative_ai_key
```

> **Note:** Never commit `.env` to version control. It's already covered by `.gitignore`.

The client currently has no separate `.env` file — the API base URL is configured directly in `client/src/api/axios.js`.

### 3. Set up the database

From `server/`:

```powershell
npx prisma migrate dev
npx prisma generate
```

### 4. Run the app

In one terminal, start the backend:

```powershell
cd server
npm run dev
```

In another terminal, start the frontend:

```powershell
cd client
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API calls to the backend (default `http://localhost:5000` or whatever port your `index.js` uses).

---

## Available Scripts

**Server** (`server/package.json`)
| Script | Description |
|---|---|
| `npm run dev` | Start backend with nodemon (auto-restart on changes) |
| `npm start` | Start backend normally |

**Client** (`client/package.json`)
| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run oxlint |

---

## Status

The AI integration phase (backend + frontend + history view + UI polish) is complete. See the project handover docs for full history and next steps (backend tests, deployment).
