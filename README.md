# AI Resume Analyzer & Job Matcher

A full-stack MERN application that lets a user sign up, upload a PDF resume, paste a job
description, and instantly get a **match score**, **matched/missing skills**, and
**improvement suggestions**. Past analyses are saved per-user.

## Tech Stack

- **Frontend**: React 18 (Vite), React Router, Axios
- **Backend**: Node.js, Express
- **Database**: MySQL (Sequelize ORM)
- **Auth**: JWT + bcrypt
- **Resume Parsing**: `pdf-parse`
- **Matching Engine**: Built-in keyword/skills matcher (no external API key needed)

## Project Structure

```
ai-resume-analyzer/
├── backend/
│   ├── config/db.js
│   ├── models/User.js
│   ├── models/Analysis.js
│   ├── middleware/auth.js
│   ├── utils/skillsList.js
│   ├── utils/matcher.js
│   ├── routes/auth.js
│   ├── routes/resume.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/axios.js
    │   ├── context/AuthContext.jsx
    │   ├── components/ (Navbar, ResumeUpload, MatchResult, ProtectedRoute)
    │   ├── pages/ (Login, Signup, Dashboard)
    │   ├── App.jsx / App.css / index.css / main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- MySQL Server + MySQL Workbench

### 1. Create the database
Open MySQL Workbench, connect to your local server, and run:
```sql
CREATE DATABASE resume_analyzer;
```
That's it — the app creates the `users` and `analyses` tables automatically on first run.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env: set DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET
npm run dev
```
Backend runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` and proxies `/api` calls to the backend.

### 3. Use the app
1. Open `http://localhost:5173`
2. Sign up for an account
3. Upload a PDF resume + paste a job description
4. View your match score, matched/missing skills, and suggestions
5. Check "Past analyses" to see your history

## How the Matching Works

The matcher (`backend/utils/matcher.js`) scans both the resume text and job description
against a curated list of ~100 tech/soft skills (`backend/utils/skillsList.js`), then:

1. Extracts skills present in each text
2. Computes `matchScore = (matched skills / total job skills) * 100`
3. Returns matched skills, missing skills, and rule-based suggestions

**Upgrading to a real LLM**: swap the body of `analyzeMatch()` in `matcher.js` for a call to
the OpenAI or Claude API — send the resume text + JD and ask the model to return skills,
score, and suggestions as JSON. This keeps every other layer of the app unchanged. This is
a great "Phase 2" enhancement to mention in interviews.

## Suggested Resume/Portfolio Talking Points

- JWT-based authentication with hashed passwords (bcrypt)
- File upload handling with `multer` + PDF text extraction
- RESTful API design (`/api/auth`, `/api/resume`)
- Protected routes on both frontend (React Router guard) and backend (middleware)
- MongoDB schema design with relations (`Analysis.user` references `User`)
- Clean separation of concerns: routes → controllers-in-routes → models/utils

## Possible Extensions (if you have extra time)

- Replace keyword matcher with an LLM API call for smarter, context-aware analysis
- Add pagination to history
- Support `.docx` resumes (use `mammoth` package)
- Add a "download report as PDF" feature
- Add charts (score trend over time) using `recharts`

## Deploying to Production (GitHub + Public URL)

This app has 3 pieces that each need hosting: **database**, **backend**, **frontend**.
All three have free tiers suitable for a student project.

### 1. Push to GitHub
```bash
cd ai-resume-analyzer
git init
git add .
git commit -m "Initial commit"
```
Create a new repo on GitHub (github.com → New repository), then:
```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```
`.gitignore` files are already set up so `node_modules` and `.env` (your secrets) are never uploaded.

### 2. Database — Aiven (free MySQL, no credit card)
1. Sign up at [aiven.io](https://aiven.io) → create a free MySQL service
2. Once it's running, copy the connection details (host, port, user, password, database name)
3. Keep these handy for the backend's environment variables below

### 3. Backend — Render (free tier)
1. Sign up at [render.com](https://render.com) → New → Web Service → connect your GitHub repo
2. Set **Root Directory**: `backend`
3. **Build Command**: `npm install`
4. **Start Command**: `npm start`
5. Add environment variables (from your `.env`, using your Aiven MySQL details):
   `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL=true`, `JWT_SECRET`, `PORT=5000`
6. Deploy — Render gives you a public URL like `https://your-app.onrender.com`

### 4. Frontend — Vercel (free tier)
1. Sign up at [vercel.com](https://vercel.com) → New Project → import your GitHub repo
2. Set **Root Directory**: `frontend`
3. Add environment variable: `VITE_API_URL=https://your-app.onrender.com/api` (your Render backend URL + `/api`)
4. Deploy — Vercel gives you a public URL like `https://your-app.vercel.app`

### 5. Connect them
Go back to Render → your backend's environment variables → add:
```
FRONTEND_URL=https://your-app.vercel.app
```
This lets your backend accept requests from your deployed frontend (CORS).

### 6. Test it
Visit your Vercel URL — sign up, upload a resume, and confirm everything works exactly like it did locally, but now it's live and shareable with anyone.

**Note**: Render's free tier "sleeps" after 15 minutes of inactivity — the first request after that may take 30-60 seconds to wake up. This is normal and fine for a project demo.
