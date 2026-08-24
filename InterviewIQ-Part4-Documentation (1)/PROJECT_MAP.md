# InterviewIQ — Project Map

150 source files across backend, frontend, and documentation. This map explains what lives where and why.

```
InterviewIQ/
│
├── backend/                          Express API (MVC architecture, ES modules)
│   ├── server.js                     Entry point: HTTP + Socket.io bootstrap, graceful shutdown
│   ├── app.js                        Express app: security middleware, CORS, routing, error handling
│   ├── railway.json                  Railway deployment config
│   ├── Dockerfile / .dockerignore    Production container build
│   ├── eslint.config.js              Lint rules
│   │
│   ├── config/
│   │   ├── env.js                    Centralized env var loader + validation
│   │   ├── db.js                     MongoDB connection with retry logic
│   │   └── cloudinary.js             Cloudinary upload/delete helpers
│   │
│   ├── models/                       9 Mongoose schemas
│   │   ├── User.js                   Auth, profile, gamification state
│   │   ├── Company.js                Company prep pages
│   │   ├── Question.js               Question bank
│   │   ├── Interview.js              Mock interview sessions + embedded responses
│   │   ├── Resume.js                 Parsed resume + ATS data, versioned
│   │   ├── Analytics.js              Per-user-per-day performance rollups
│   │   ├── Badge.js                  Badge catalog + unlock criteria
│   │   ├── Achievement.js            User <-> Badge unlock join collection
│   │   ├── Notification.js           In-app notifications
│   │   └── index.js                  Central export
│   │
│   ├── controllers/                  9 controllers, one per feature domain
│   │   ├── authController.js
│   │   ├── companyController.js
│   │   ├── interviewController.js
│   │   ├── resumeController.js
│   │   ├── analyticsController.js
│   │   ├── badgeController.js
│   │   ├── notificationController.js
│   │   ├── userController.js
│   │   └── adminController.js
│   │
│   ├── routes/                       9 routers + central index
│   │   ├── index.js                  Mounts every router under /api/v1
│   │   └── ...Routes.js              (one per controller above)
│   │
│   ├── middleware/
│   │   ├── auth.js                   JWT verification (protect, optionalAuth)
│   │   ├── authorize.js              Role-based access control
│   │   ├── validateRequest.js        Joi body/query validation factory
│   │   ├── upload.js                 Multer configs (image/pdf/audio)
│   │   ├── rateLimiter.js            API + auth + password-reset limiters
│   │   ├── errorHandler.js           Global error formatter
│   │   └── notFound.js               404 handler
│   │
│   ├── services/                     Business logic, decoupled from controllers
│   │   ├── geminiService.js          All Gemini AI prompting (evaluation, summary, resume analysis)
│   │   ├── interviewService.js       Question selection, XP/streak/level math
│   │   ├── analyticsService.js       Analytics rollup writes + chart aggregations
│   │   ├── badgeService.js           Badge unlock criteria engine
│   │   ├── resumeParserService.js    PDF text extraction
│   │   ├── emailService.js           Nodemailer + HTML templates
│   │   ├── googleAuthService.js      Google ID token verification
│   │   └── userService.js            Shared cascade-delete logic
│   │
│   ├── validation/                   Joi schemas, one file per domain
│   ├── sockets/                      Socket.io auth + event handlers
│   ├── utils/                        Logger, ApiError, ApiResponse, asyncHandler, tokens, slugify, seed.js
│   ├── uploads/, logs/               Runtime-only (gitignored contents)
│   └── package.json, .env.example
│
├── frontend/                         React 19 + TypeScript + Vite SPA
│   ├── src/
│   │   ├── main.tsx                  Providers: QueryClient, Router, Auth, Theme, ErrorBoundary
│   │   ├── App.tsx                   All route definitions (23 routes)
│   │   ├── index.css                 Tailwind + design tokens (light/dark)
│   │   │
│   │   ├── api/                      8 typed API client modules (one per backend domain)
│   │   ├── types/index.ts            Shared TypeScript types mirroring backend models
│   │   ├── lib/                      axios.ts (token refresh interceptor), utils.ts (cn helper)
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.tsx       Session bootstrap, login/signup/logout
│   │   │   └── ThemeContext.tsx      Dark mode, persisted
│   │   │
│   │   ├── hooks/
│   │   │   ├── useMediaRecorder.ts   Microphone recording
│   │   │   ├── useSpeechRecognition.ts  Live transcription (Web Speech API)
│   │   │   ├── useSocket.ts          Authenticated Socket.io connection
│   │   │   └── use-toast.ts          Toast notification state
│   │   │
│   │   ├── routes/ProtectedRoute.tsx Route guards (Protected, Guest, Admin)
│   │   │
│   │   ├── components/
│   │   │   ├── ui/                   12 Shadcn-style primitives (Button, Card, Dialog, etc.)
│   │   │   ├── layout/               AuthLayout, DashboardLayout, AdminLayout
│   │   │   └── common/               NotificationsDropdown, StatCard, ErrorBoundary
│   │   │
│   │   └── pages/
│   │       ├── auth/                 Login, Signup, ForgotPassword, ResetPassword, VerifyEmail
│   │       ├── dashboard/            Dashboard (stats, charts, recent activity)
│   │       ├── companies/            CompaniesList, CompanyDetail
│   │       ├── interview/            StartInterview, InterviewSession, InterviewSummary, InterviewHistory
│   │       ├── resume/               ResumeUpload
│   │       ├── analytics/            Analytics, Leaderboard
│   │       ├── profile/              Profile, Settings
│   │       ├── admin/                AdminDashboard, ManageUsers, ManageQuestions, ManageCompanies
│   │       └── errors/                NotFound, ServerError
│   │
│   ├── Dockerfile, nginx.conf, vercel.json, eslint.config.js
│   └── package.json, .env.example, tailwind.config.js, vite.config.ts, tsconfig.json
│
├── docs/
│   ├── API_DOCUMENTATION.md          Every endpoint documented
│   ├── InterviewIQ.postman_collection.json   39 requests, 9 folders, auto-token scripts
│   ├── ER_DIAGRAM.md                 Mermaid entity-relationship diagram
│   ├── INSTALLATION_GUIDE.md         Full local setup incl. third-party services
│   ├── RUN_PROJECT.md                Day-to-day commands
│   └── DEPLOYMENT_GUIDE.md           Atlas + Railway + Vercel + Docker
│
├── .github/workflows/ci.yml          Lint/build/Docker-build pipeline
├── docker-compose.yml                Local full-stack (Mongo + backend + frontend)
├── README.md
├── PROJECT_MAP.md                    This file
└── TASK_PROGRESS.md                  Module-by-module build log
```

## How the pieces connect

1. **Request flow**: `frontend/src/api/*.ts` (axios) leads to `backend/app.js`, then `routes/index.js`, then a domain router, then `middleware/validateRequest.js` (Joi), then `middleware/auth.js`/`authorize.js`, then the controller, then a model or service, then MongoDB.
2. **AI flow**: `interviewController.js` and `resumeController.js` call `services/geminiService.js`, which prompts Gemini for structured JSON and returns typed results back up the chain.
3. **Real-time flow**: any controller that creates a `Notification` also calls `sockets/socketHandler.js`'s `emitToUser()`, which the frontend's `useSocket.ts` and `NotificationsDropdown.tsx` listen for.
4. **Gamification flow**: `interviewController.completeInterview` calls `interviewService.applyGamificationRewards` (XP/streak/level), then `analyticsService.recordInterviewAnalytics` (rollup), then `badgeService.checkAndAwardBadges` (unlock check) — all chained in one request.
