# InterviewIQ — Running the Project

Assumes you've already completed `docs/INSTALLATION_GUIDE.md` (dependencies installed, `.env` files configured).

## Development mode

Run backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
npm run dev
```

```bash
# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

The frontend's Vite dev server proxies `/api` and `/socket.io` requests to `http://localhost:5000` automatically (see `frontend/vite.config.ts`), so you don't need to worry about CORS during local development even if `VITE_API_URL` is misconfigured — though it should still be set correctly for consistency.

## Seeding / resetting sample data

```bash
cd backend
npm run seed
```

Safe to re-run — it clears and re-inserts only the sample companies/badges/questions/users it manages (matched by name/email), leaving any other data (e.g. real signups, real interview history) untouched.

## Production build

**Backend** — no build step required (plain Node/Express):
```bash
cd backend
npm start
```

**Frontend** — builds a static bundle to `frontend/dist`:
```bash
cd frontend
npm run build
npm run preview   # optional local preview of the production build
```

## Linting

```bash
cd backend && npm run lint
cd frontend && npm run lint
```

## Running via Docker Compose (alternative to the above)

```bash
# from the repository root
cp backend/.env.example backend/.env   # then edit with real values
docker compose up --build
```

Starts Mongo + backend + frontend together. See `docs/DEPLOYMENT_GUIDE.md` for details and production deployment instructions.

## Common commands cheat sheet

| Command | Where | What it does |
|---|---|---|
| `npm run dev` | backend | Start API with nodemon (auto-restart on file change) |
| `npm run dev` | frontend | Start Vite dev server with HMR |
| `npm run seed` | backend | Populate sample companies/questions/badges/users |
| `npm start` | backend | Start API in production mode (no auto-restart) |
| `npm run build` | frontend | Type-check + build production bundle |
| `npm run preview` | frontend | Serve the built `dist/` folder locally |
| `npm run lint` | both | Run ESLint |
| `docker compose up --build` | root | Run the full stack in containers |
