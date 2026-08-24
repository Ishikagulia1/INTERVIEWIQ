# InterviewIQ — Installation Guide

This guide gets InterviewIQ running on your machine from a clean clone.

## Prerequisites

- **Node.js** 18+ (20 recommended) — [nodejs.org](https://nodejs.org)
- **npm** (bundled with Node)
- **MongoDB** — either a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (recommended, no local install needed) or a local MongoDB instance
- **Git**
- Optional: **Docker** + **Docker Compose**, if you'd rather run everything in containers (see `docs/DEPLOYMENT_GUIDE.md`)

## 1. Clone the repository

```bash
git clone <your-repo-url> interviewiq
cd interviewiq
```

## 2. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
cd ..
```

## 3. Set up third-party services

You'll need free-tier accounts for the following. Each is optional in the sense that the app will still boot without them, but the corresponding feature won't work until configured.

### MongoDB (required)
1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user and allow access from your current IP (or `0.0.0.0/0` for simplicity during development).
3. Copy the connection string — this is your `MONGO_URI`.

### Cloudinary (required for resume/avatar/company-logo uploads)
1. Sign up free at [cloudinary.com](https://cloudinary.com).
2. From the dashboard, copy your **Cloud Name**, **API Key**, and **API Secret**.

### Google Gemini (required for AI interview evaluation and resume analysis)
1. Go to [Google AI Studio](https://aistudio.google.com/apikey).
2. Create an API key — this is your `GEMINI_API_KEY`.

### Google OAuth (required for "Login with Google")
1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** of type "Web application".
3. Add `http://localhost:5173` to Authorized JavaScript origins.
4. Copy the **Client ID** and **Client Secret**.

### SMTP / Email (required for verification & password reset emails)
- Easiest option: a Gmail account with a generated [App Password](https://myaccount.google.com/apppasswords) (`SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`).
- Alternatively use any SMTP provider (SendGrid, Mailgun, Postmark, etc.).
- If left unconfigured, the app logs a warning and continues — signup/login still work, just without emails being sent.

## 4. Configure environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`:
```env
MONGO_URI=<your Atlas connection string>
JWT_ACCESS_SECRET=<run: openssl rand -hex 32>
JWT_REFRESH_SECRET=<run: openssl rand -hex 32>
COOKIE_SECRET=<run: openssl rand -hex 32>
CLOUDINARY_CLOUD_NAME=<from Cloudinary dashboard>
CLOUDINARY_API_KEY=<from Cloudinary dashboard>
CLOUDINARY_API_SECRET=<from Cloudinary dashboard>
GEMINI_API_KEY=<from Google AI Studio>
GOOGLE_CLIENT_ID=<from Google Cloud Console>
GOOGLE_CLIENT_SECRET=<from Google Cloud Console>
SMTP_USER=<your email>
SMTP_PASS=<your app password>
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=<same Google Client ID as backend>
```

If you don't have `openssl` available, any long random string works for the JWT/cookie secrets in development — just make sure they're not guessable and are at least 32 characters.

## 5. Seed sample data (optional but recommended)

```bash
cd backend
npm run seed
cd ..
```

This creates:
- 1 admin account (`admin@interviewiq.com` / `Admin@1234`)
- 3 sample student accounts (`priya.student@interviewiq.com` / `Student@1234`, etc.)
- 10 companies (Google, Amazon, Microsoft, Adobe, Atlassian, Oracle, Flipkart, Uber, Walmart, Goldman Sachs) with full hiring-process data
- 12 badges
- ~38 interview questions across HR, Technical, Behavioral, System Design, and Company-Specific categories

## 6. Run the app

See `docs/RUN_PROJECT.md` for day-to-day commands. Quick version:

```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm run dev
```

Visit `http://localhost:5173`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `MongoServerError: bad auth` | Double-check the username/password in `MONGO_URI` — special characters in the password must be URL-encoded |
| `Error: connect ECONNREFUSED` on backend start | MongoDB isn't reachable — check your Atlas IP allowlist or that a local Mongo instance is running |
| Emails not arriving | Check spam folder first; if using Gmail, confirm you're using an **App Password**, not your regular password |
| Google login fails with `redirect_uri_mismatch` | Add your exact frontend origin to the OAuth client's Authorized JavaScript origins in Google Cloud Console |
| Gemini calls return 500 errors | Verify `GEMINI_API_KEY` is set and the key has access to the model in `GEMINI_MODEL` (defaults to `gemini-1.5-pro`) |
| CORS errors in browser console | Confirm `CLIENT_URL` in `backend/.env` exactly matches the frontend origin (including port) |
