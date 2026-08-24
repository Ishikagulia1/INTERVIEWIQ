# InterviewIQ

**AI Assisted Interview Preparation Platform**

InterviewIQ is a full-stack SaaS platform that helps students and job-seekers practice HR, technical, and company-specific mock interviews with real-time AI feedback, resume ATS scoring, progress analytics, and gamified daily practice.

---

## ✨ Features

- **Authentication** — email/password signup with verification, Google OAuth, JWT access + refresh tokens, forgot/reset password, role-based access control
- **Mock Interviews** — voice-recorded answers with live speech-to-text, per-question AI evaluation (communication, technical depth, grammar, confidence, professionalism, STAR method), timer, skip, progress bar, full session summary
- **AI Feedback** — powered by Google Gemini: structured scoring, strengths/improvements, follow-up questions, and an overall narrative summary per interview
- **Company Prep** — dedicated pages for Google, Amazon, Microsoft, Adobe, Atlassian, Oracle, Flipkart, Uber, Walmart, and Goldman Sachs, each with hiring process breakdowns, frequently asked topics, and prep resources
- **Resume Analysis** — PDF upload, text extraction, AI-generated ATS score, extracted skills/projects/experience, missing-skill gap analysis, prioritized suggestions, version history
- **Analytics & Dashboard** — daily/weekly/monthly progress charts, topic radar chart, company performance breakdown, weak-topic recommendations
- **Gamification** — XP and levels, daily streaks, badge/achievement engine with 12 unlockable badges, global leaderboard, daily challenge question
- **Notifications** — real-time via Socket.io (badge unlocks, feedback ready, resume analysis ready) with a persistent in-app inbox
- **Admin Panel** — platform-wide dashboard, user management (search/block/delete), question bank CRUD, company management, signup/interview reports
- **Production-grade engineering** — rate limiting, input sanitization, centralized error handling, structured logging, Docker, CI/CD, full API documentation

---

## 🛠️ Tech Stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Shadcn-style components (Radix primitives), React Router, React Hook Form + Zod, TanStack Query, Axios, Framer Motion, Recharts, Socket.io Client

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, Multer, Cloudinary, Socket.io, Winston, Joi, Nodemailer

**AI:** Google Gemini API (`@google/generative-ai`)

**Deployment:** Frontend → Vercel · Backend → Railway · Database → MongoDB Atlas · Docker + GitHub Actions CI/CD

---

## 📁 Project Structure

```
InterviewIQ/
├── backend/              # Express API (MVC architecture)
│   ├── config/           # DB, Cloudinary, env
│   ├── controllers/      # Route handlers
│   ├── middleware/       # Auth, validation, error handling, rate limiting
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express routers
│   ├── services/         # Business logic (Gemini AI, gamification, email, etc.)
│   ├── sockets/           # Socket.io real-time layer
│   ├── utils/             # Shared helpers + seed script
│   └── validation/         # Joi schemas
├── frontend/              # React + Vite SPA
│   └── src/
│       ├── api/            # Typed API client modules
│       ├── components/      # UI primitives, layout, shared components
│       ├── context/          # Auth & theme global state
│       ├── hooks/             # Custom hooks (media recorder, speech recognition, socket)
│       ├── pages/              # Route-level pages by feature
│       └── types/               # Shared TypeScript types
├── docs/                  # API docs, Postman collection, ER diagram, guides
├── .github/workflows/     # CI pipeline
├── docker-compose.yml
├── PROJECT_MAP.md
├── TASK_PROGRESS.md
└── README.md
```

See [`PROJECT_MAP.md`](./PROJECT_MAP.md) for a complete file-by-file map.

---

## 🚀 Quick Start

```bash
# 1. Clone and install
git clone <your-repo-url> interviewiq && cd interviewiq
cd backend && npm install && cd ../frontend && npm install && cd ..

# 2. Configure environment variables
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# edit both .env files with your MongoDB URI, JWT secrets, Cloudinary, Gemini API key, etc.

# 3. (Optional) Seed sample data — companies, questions, badges, demo users
cd backend && npm run seed && cd ..

# 4. Run both dev servers (two terminals)
cd backend && npm run dev      # http://localhost:5000
cd frontend && npm run dev     # http://localhost:5173
```

Full step-by-step instructions: [`docs/INSTALLATION_GUIDE.md`](./docs/INSTALLATION_GUIDE.md) · Day-to-day dev commands: [`docs/RUN_PROJECT.md`](./docs/RUN_PROJECT.md) · Production deployment: [`docs/DEPLOYMENT_GUIDE.md`](./docs/DEPLOYMENT_GUIDE.md)

---

## 📚 Documentation

| Document | Description |
|---|---|
| [`docs/INSTALLATION_GUIDE.md`](./docs/INSTALLATION_GUIDE.md) | Full local setup, including third-party service signup (Cloudinary, Gemini, Google OAuth, SMTP) |
| [`docs/RUN_PROJECT.md`](./docs/RUN_PROJECT.md) | Day-to-day commands for running, seeding, and testing |
| [`docs/API_DOCUMENTATION.md`](./docs/API_DOCUMENTATION.md) | Every REST endpoint, request/response shapes, auth requirements |
| [`docs/InterviewIQ.postman_collection.json`](./docs/InterviewIQ.postman_collection.json) | Importable Postman collection covering the full API |
| [`docs/ER_DIAGRAM.md`](./docs/ER_DIAGRAM.md) | Database entity-relationship diagram (Mermaid) |
| [`docs/DEPLOYMENT_GUIDE.md`](./docs/DEPLOYMENT_GUIDE.md) | Deploying to Vercel + Railway + MongoDB Atlas, or via Docker |
| [`PROJECT_MAP.md`](./PROJECT_MAP.md) | Complete file/folder map with descriptions |
| [`TASK_PROGRESS.md`](./TASK_PROGRESS.md) | Module-by-module build log |

---

## 🔑 Demo Credentials (after running `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@interviewiq.com` | `Admin@1234` |
| Student | `priya.student@interviewiq.com` | `Student@1234` |

---

## 📄 License

MIT
