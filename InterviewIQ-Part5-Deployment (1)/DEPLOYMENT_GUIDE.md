# InterviewIQ — Deployment Guide

This guide covers three ways to deploy InterviewIQ:

1. **Recommended production setup**: MongoDB Atlas + Railway (backend) + Vercel (frontend)
2. **Docker Compose**: run everything locally (or on any VM) in containers
3. **Manual / other hosts**: general notes if you're deploying elsewhere

---

## 1. Database — MongoDB Atlas

1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user with a strong password.
3. Under **Network Access**, add `0.0.0.0/0` (allow from anywhere) — Railway's egress IPs aren't static, so this is the simplest option for a portfolio project. For stricter setups, use Atlas's [PrivateLink](https://www.mongodb.com/docs/atlas/security-vpc-peering/) or an IP allowlist matched to your host's static IPs.
4. Click **Connect → Drivers**, copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/interviewiq?retryWrites=true&w=majority
   ```
5. Save this — it's your `MONGO_URI`.

---

## 2. Backend — Railway

1. Push this repository to GitHub.
2. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo**.
3. Select the repo, then set the **Root Directory** to `backend`.
4. Railway auto-detects the `Dockerfile` in `backend/` (via `railway.json`) and builds from it.
5. Under **Variables**, add every key from `backend/.env.example` with real values:
   - `MONGO_URI` — from step 1
   - `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` / `COOKIE_SECRET` — generate with `openssl rand -hex 32` (run three times for three different secrets)
   - `CLIENT_URL` — your Vercel frontend URL (set this after step 3, then redeploy)
   - `CLOUDINARY_*` — from your [Cloudinary dashboard](https://cloudinary.com/console)
   - `GEMINI_API_KEY` — from [Google AI Studio](https://aistudio.google.com/apikey)
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — from [Google Cloud Console](https://console.cloud.google.com/apis/credentials) (OAuth 2.0 Client ID, type "Web application")
   - `SMTP_*` — e.g. a Gmail account with an [App Password](https://myaccount.google.com/apppasswords), or any SMTP provider (SendGrid, Mailgun, etc.)
6. Deploy. Railway gives you a public URL like `https://interviewiq-backend-production.up.railway.app`.
7. Verify it's live: visit `https://<your-railway-url>/api/v1/health` — you should see a JSON health-check response.

---

## 3. Frontend — Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New → Project**, import the same GitHub repo.
2. Set the **Root Directory** to `frontend`.
3. Vercel auto-detects Vite via `vercel.json`. Framework preset: **Vite**.
4. Under **Environment Variables**, add:
   - `VITE_API_URL` = `https://<your-railway-url>/api/v1`
   - `VITE_SOCKET_URL` = `https://<your-railway-url>`
   - `VITE_GOOGLE_CLIENT_ID` = same Google OAuth client ID used in the backend
5. Deploy. Vercel gives you a URL like `https://interviewiq.vercel.app`.
6. **Go back to Railway** and set `CLIENT_URL` to this Vercel URL, then redeploy the backend so CORS and cookie settings allow requests from your live frontend.
7. **Update your Google OAuth client**: add both the Vercel URL and `https://<railway-url>/api/v1/auth/google/callback` to the Authorized redirect URIs / JavaScript origins in Google Cloud Console.

---

## 4. Docker Compose (local full-stack, or any VM)

For running everything in containers — useful for local development parity or deploying to a plain VM/VPS:

```bash
# From the repository root
cp backend/.env.example backend/.env
# edit backend/.env with real values (MONGO_URI can point at the mongo service below)

docker compose up --build
```

This starts:
- `mongo` — MongoDB 7 on `localhost:27017`
- `backend` — Express API on `localhost:5000`
- `frontend` — built React app served by nginx on `localhost:5173`

To use the bundled Mongo container instead of Atlas, set in `backend/.env`:
```
MONGO_URI=mongodb://mongo:27017/interviewiq
```
(the `docker-compose.yml` already sets this automatically for the `backend` service).

Stop everything with `docker compose down`. Add `-v` to also wipe the Mongo data volume.

---

## 5. CI/CD

`.github/workflows/ci.yml` runs automatically on every push/PR to `main` or `develop`:
- **backend** job: installs dependencies, syntax-checks every file, runs lint
- **frontend** job: installs dependencies, lints, type-checks and builds
- **docker-build** job (on push only): builds both Docker images to catch Dockerfile regressions

Railway and Vercel each have their own git-integration auto-deploy — once connected (steps 2 and 3 above), every push to `main` triggers a new deployment on both platforms independently of the GitHub Actions workflow, which exists purely for validation/quality gating.

---

## 6. Post-deploy checklist

- [ ] `GET /api/v1/health` returns 200 on the Railway URL
- [ ] Signup → email verification link works (check spam folder first time)
- [ ] Google login works end-to-end (redirect URIs configured correctly)
- [ ] Starting a mock interview successfully calls Gemini and returns scores
- [ ] Resume upload successfully parses a PDF and returns an ATS score
- [ ] Socket.io notifications appear in real time (open two tabs, complete an interview in one, watch the bell in the other)
- [ ] CORS: confirm no console errors about blocked cross-origin requests from the deployed frontend

---

## Environment variable reference

See `backend/.env.example` and `frontend/.env.example` for the full list of required variables with inline comments on where to obtain each value.
