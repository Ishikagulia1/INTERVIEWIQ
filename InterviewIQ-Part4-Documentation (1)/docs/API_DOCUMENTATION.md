# InterviewIQ — API Documentation

Base URL (local): `http://localhost:5000/api/v1`

All responses follow this shape:
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Human-readable message",
  "data": { }
}
```
Errors follow the same shape with `"success": false` and an `"errors"` array for validation failures.

**Authentication:** protected routes require `Authorization: Bearer <accessToken>`. The refresh token is set as an httpOnly cookie automatically on login/signup — no manual handling needed from API consumers using cookies (browsers). Access tokens expire in 15 minutes by default; call `POST /auth/refresh` to get a new one (the SDK/frontend does this automatically on 401).

---

## Health

### `GET /health`
Public. Returns API liveness status.

---

## Auth (`/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register a new account |
| POST | `/auth/login` | Public | Login with email/password |
| POST | `/auth/google` | Public | Login/signup via Google ID token |
| POST | `/auth/refresh` | Public (refresh cookie) | Get a new access token |
| POST | `/auth/logout` | Private | Invalidate refresh token, clear cookie |
| POST | `/auth/verify-email` | Public | Verify email using token from email link |
| POST | `/auth/resend-verification` | Private | Resend verification email |
| POST | `/auth/forgot-password` | Public | Request password reset email |
| POST | `/auth/reset-password` | Public | Reset password using token |
| POST | `/auth/change-password` | Private | Change password while logged in |
| GET | `/auth/me` | Private | Get current authenticated user |

**POST `/auth/signup`**
```json
// Request
{ "name": "Jane Doe", "email": "jane@example.com", "password": "Passw0rd!", "confirmPassword": "Passw0rd!" }
// Response 201
{ "success": true, "statusCode": 201, "message": "Account created successfully...",
  "data": { "user": { "_id": "...", "name": "Jane Doe", "email": "jane@example.com", "role": "student", ... }, "accessToken": "eyJ..." } }
```

**POST `/auth/login`**
```json
// Request
{ "email": "jane@example.com", "password": "Passw0rd!" }
// Response 200 — same shape as signup
```

**POST `/auth/google`**
```json
// Request
{ "idToken": "<Google ID token from frontend Google Identity Services>" }
```

**POST `/auth/forgot-password`**
```json
{ "email": "jane@example.com" }
// Always returns 200 with a generic message, regardless of whether the email exists (prevents enumeration)
```

**POST `/auth/reset-password`**
```json
{ "token": "<token from email link>", "password": "NewPassw0rd!", "confirmPassword": "NewPassw0rd!" }
```

---

## Companies (`/companies`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/companies` | Public | List/search/filter companies (paginated) |
| GET | `/companies/meta/tags` | Public | Distinct tags across all companies |
| GET | `/companies/:slug` | Public | Full company detail |
| GET | `/companies/:slug/questions` | Public | Question bank for a company |
| POST | `/companies` | Admin | Create a company (multipart, `logo` field optional) |
| PUT | `/companies/:id` | Admin | Update a company (multipart, `logo` field optional) |
| DELETE | `/companies/:id` | Admin | Delete a company |

**GET `/companies?search=goog&difficulty=Hard&sort=popular&page=1&limit=12`**
```json
{ "data": { "companies": [ { "_id": "...", "name": "Google", "slug": "google", "difficulty": "Very Hard", ... } ],
  "pagination": { "total": 10, "page": 1, "limit": 12, "totalPages": 1 } } }
```

**GET `/companies/google/questions?category=Company-Specific&difficulty=Hard`**
```json
{ "data": { "company": { "_id": "...", "name": "Google", "slug": "google" }, "questions": [ ... ] } }
```

---

## Interviews (`/interviews`) — all endpoints require `Authorization` header

| Method | Path | Description |
|---|---|---|
| GET | `/interviews/daily-challenge` | Get today's daily challenge question |
| GET | `/interviews` | List your interview history (paginated, filter by `status`/`type`) |
| POST | `/interviews/start` | Start a new mock interview session |
| GET | `/interviews/:id` | Get a single interview session |
| POST | `/interviews/:id/answer/:questionId` | Submit an answer (multipart: `audio` file + `transcript` + `durationSeconds`) |
| POST | `/interviews/:id/skip/:questionId` | Skip a question |
| POST | `/interviews/:id/complete` | Complete the interview, get AI summary + XP |
| POST | `/interviews/:id/abandon` | Abandon an in-progress interview |

**POST `/interviews/start`**
```json
// Request
{ "type": "Company-Specific", "companySlug": "google", "numQuestions": 8 }
// Response 201
{ "data": { "interview": { "_id": "...", "status": "in-progress", "totalQuestions": 8, ... },
  "questions": [ { "_id": "...", "text": "...", "category": "Company-Specific", "difficulty": "Hard", "expectedDurationSeconds": 180 } ] } }
```

**POST `/interviews/:id/answer/:questionId`** (multipart/form-data)
```
audio: <file, optional>
transcript: "My answer text..."
durationSeconds: 95
```
```json
// Response 200
{ "data": { "response": { "_id": "...", "evaluation": {
  "communicationScore": 8, "technicalScore": 7, "grammarScore": 9, "confidenceScore": 7,
  "professionalismScore": 8, "starMethodScore": 6, "overallRating": 7.5,
  "strengths": ["Clear structure", "..."], "improvements": ["..."],
  "aiSuggestions": "...", "followUpQuestions": ["..."] } } } }
```

**POST `/interviews/:id/complete`**
```json
{ "data": { "interview": { "summary": { "overallScore": 7.4, "weakTopics": [...], "strongTopics": [...], "overallFeedback": "..." } },
  "gamification": { "xpEarned": 62, "totalXp": 340, "level": 3, "currentStreak": 4, "newlyUnlockedBadges": [] } } }
```

---

## Resume (`/resume`) — all endpoints require `Authorization` header

| Method | Path | Description |
|---|---|---|
| POST | `/resume/upload` | Upload a resume PDF for AI analysis (multipart: `resume` file + `targetRole`) |
| GET | `/resume/latest` | Get the currently active resume |
| GET | `/resume` | List all resume versions (paginated) |
| GET | `/resume/:id` | Get a specific resume version |
| DELETE | `/resume/:id` | Delete a resume version |

**POST `/resume/upload`** (multipart/form-data)
```
resume: <PDF file>
targetRole: "Software Engineer"
```
```json
{ "data": { "resume": { "_id": "...", "atsScore": 78, "missingSkills": ["System Design", "Kubernetes"],
  "suggestions": [ { "category": "Content", "suggestion": "Quantify achievements with metrics", "priority": "High" } ],
  "parsedData": { "skills": ["JavaScript", "React", "Node.js"], "projects": [...], "experience": [...] } } } }
```

---

## Analytics (`/analytics`) — all endpoints require `Authorization` header

| Method | Path | Description |
|---|---|---|
| GET | `/analytics/dashboard` | Aggregated dashboard summary (stats, weekly chart, recent interviews, recommendations) |
| GET | `/analytics/progress?period=daily\|weekly\|monthly&days=30` | Time-series progress data |
| GET | `/analytics/topics` | Per-topic average performance (radar chart data) |
| GET | `/analytics/companies` | Per-company average performance |
| GET | `/analytics/leaderboard?page=1&limit=20` | Global XP leaderboard, includes your own rank |

---

## Badges (`/badges`)

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/badges` | Public | Full badge catalog |
| GET | `/badges/my` | Private | Your unlocked achievements |
| PATCH | `/badges/my/seen` | Private | Mark all achievements as seen |

---

## Notifications (`/notifications`) — all endpoints require `Authorization` header

| Method | Path | Description |
|---|---|---|
| GET | `/notifications?isRead=false&page=1&limit=20` | List notifications |
| GET | `/notifications/unread-count` | Unread count for the bell badge |
| PATCH | `/notifications/read-all` | Mark all as read |
| PATCH | `/notifications/:id/read` | Mark one as read |
| DELETE | `/notifications/:id` | Delete a notification |

---

## Users (`/users`) — all endpoints require `Authorization` header

| Method | Path | Description |
|---|---|---|
| GET | `/users/profile` | Full profile (with resume + badges populated) |
| PUT | `/users/profile` | Update name/bio/socials/target role |
| POST | `/users/avatar` | Upload avatar (multipart: `avatar` file) |
| DELETE | `/users/avatar` | Remove avatar |
| PATCH | `/users/preferences` | Update dark mode / notification preferences |
| DELETE | `/users/account` | Permanently delete account + all data |

---

## Admin (`/admin`) — all endpoints require `Authorization` header + admin role

| Method | Path | Description |
|---|---|---|
| GET | `/admin/dashboard` | Platform-wide stats |
| GET | `/admin/reports` | 30-day signup/interview trend data |
| GET | `/admin/users?search=&role=&isBlocked=&page=&limit=` | List/search all users |
| PATCH | `/admin/users/:id/block` | Block a user |
| PATCH | `/admin/users/:id/unblock` | Unblock a user |
| DELETE | `/admin/users/:id` | Delete a user + all their data |
| GET | `/admin/questions?search=&category=&difficulty=&company=&page=&limit=` | List all questions |
| POST | `/admin/questions` | Create a question |
| PUT | `/admin/questions/:id` | Update a question |
| DELETE | `/admin/questions/:id` | Delete a question |

**POST `/admin/questions`**
```json
{ "text": "Explain the CAP theorem.", "category": "Technical", "topic": "Distributed Systems",
  "difficulty": "Hard", "expectedDurationSeconds": 180 }
```

---

## Real-time events (Socket.io)

Connect with `io(SOCKET_URL, { auth: { token: accessToken } })`.

| Event (server → client) | Payload | When |
|---|---|---|
| `notification:new` | `Notification` object | Any new notification is created |
| `badge:unlocked` | `Badge` object | A badge is auto-unlocked |
| `gamification:update` | `{ xp, level, currentStreak, xpEarned }` | After completing an interview |
| `interview:peerStatus` | `{ userId, isRecording }` | Room-scoped, for future multi-viewer features |

| Event (client → server) | Payload | Purpose |
|---|---|---|
| `interview:join` | `interviewId` | Join a session room |
| `interview:leave` | `interviewId` | Leave a session room |

---

## Error codes

| Status | Meaning |
|---|---|
| 400 | Validation error / bad request |
| 401 | Missing/invalid/expired token |
| 403 | Forbidden (blocked user, wrong role) |
| 404 | Resource not found |
| 409 | Conflict (duplicate email/company name) |
| 429 | Rate limited |
| 500 | Internal server error |

Rate limits: general API `200 req / 15 min` per IP, auth endpoints `10 req / 15 min`, password reset `5 req / hour`.
