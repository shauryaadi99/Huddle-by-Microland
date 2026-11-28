# Huddle by Microland — 10-Point Integration & Backend Handoff Report

> **Scope:** Cross-branch integration between **Frontend / Main App (`main` @ `:3000`)** and **AI Teammates Agentic Service (`feature/ai-teammates-service` @ `:5000`)**, with clear separation of **Backend Team (MongoDB / Server / Env)** vs **Frontend ↔ Agentic** responsibilities.

---

## Executive Summary: Are AI Agent & Frontend Configured?

| Layer | Status | Details |
|---|---|---|
| **AI Agent Service (`feature/ai-teammates-service`, `:5000`)** | **Configured (Code Complete)** | Express server (`server.js`), static UI (`public/`), LangChain/ChatGroq decomposition, QR generator, email outreach, and `server1Bridge.js` are all built with offline fallbacks. Only needs a `.env` file (`GROQ_API_KEY`, `GOOGLE_ACCOUNT_USER/PASS`, `MAIN_SERVER_URL`). |
| **Frontend (`main`, `:3000`)** | **Configured for Local APIs Only (Not Wired to `:5000`)** | Next.js pages (`src/app/teamMates/page.js`, `EmailModal.jsx`, etc.) currently call only `:3000/api/*` routes (which return mock data when DB is offline). It does **not** yet call `:5000` endpoints (`/api/plan-team`, `/api/generate-draft`, `/api/send-invite`, `/api/team-status/:teamId`) and has no `/join/[teamId]` route. |
| **Backend / Database (`main`)** | **Pending Backend Team Setup** | Mongoose schemas and API routes exist with demo fallbacks, but live `MONGO_URI`, OAuth/JWT secrets, SMTP credentials, and DB-level fixes below must be configured by the Backend Team. |

---

## 10-Point Integration & Issue Breakdown

### 1. Candidate Fetching (`CastError` on `ai_service_query`)
- **Agent Endpoint:** `POST /api/plan-team` → `server1Bridge.js` (`fetchCandidatesFromServer1`)
- **Frontend/Main Endpoint:** `POST /api/teamMates` (`src/app/api/teamMates/route.js`)
- **Already Handled:** `server1Bridge.js` calls `http://localhost:3000/api/teamMates` with `{ id: "ai_service_query" }` and falls back to 12 mock candidates if `:3000` is offline.
- **Issue / Missing:** `teamMates/route.js` executes `User.find({ _id: { $ne: id } })`. Because `"ai_service_query"` is not a valid 24-character MongoDB `ObjectId`, Mongoose will throw a `CastError` once MongoDB is connected and silently fall back to `MOCK_USERS`.
- **Owner & Action:** **Backend Team** — Guard `id` with `mongoose.Types.ObjectId.isValid(id)` in `src/app/api/teamMates/route.js` (if invalid or `"ai_service_query"`, run `User.find({})` to return all real users).

---

### 2. Team Persistence vs. In-Memory AI Teams
- **Agent Endpoint:** `POST /api/plan-team` (`server.js` stores `activeTeams` in-memory `Map`)
- **Frontend/Main Endpoint:** `POST /api/createTeam`, `GET /api/viewTeam?id=<teamId>`
- **Already Handled:** Agent generates a `team_<uuid>` ID and stores team metadata in memory; `main` has `Team` Mongoose schema and `POST /api/createTeam`.
- **Issue / Missing:** Teams created via the AI Agent are lost on restart and do **not** exist in MongoDB, so `main` cannot view or manage them via `/api/viewTeam` or `/api/profile/myTeams`.
- **Owner & Action:** **Backend Team + Integration** — Once MongoDB is live, either have `POST /api/plan-team` persist the team to `main` via `POST /api/createTeam` (returning the MongoDB `_id`) or add a backend sync endpoint for AI-created teams.

---

### 3. Public QR Join Link (`/join/[teamId]`)
- **Agent Endpoint:** `POST /api/plan-team` → `qrService.js` (generates `joinUrl = http://localhost:3000/join/<teamId>` + base64 PNG QR)
- **Frontend/Main Endpoint:** **Missing** (no `src/app/join/[teamId]` page or `/api/join` route in `main`)
- **Already Handled:** High-res QR code generation and `PUBLIC_APP_URL` config are working on `:5000`.
- **Issue / Missing:** Scanning the QR code points to `http://localhost:3000/join/<teamId>`, which currently returns a `404` on `main`.
- **Owner & Action:** **Frontend + Backend Team** — Create `/join/[teamId]` page on `main` and a backend join endpoint (or reuse Socket.IO `apply-to-join` / MongoDB `Team` lookup) to let scanned users view and join the team.

---

### 4. Connecting Frontend UI to Agentic Team Planner
- **Agent Endpoint:** `POST http://localhost:5000/api/plan-team`
- **Frontend/Main Endpoint:** `src/app/teamMates/page.js` (currently calls `/api/teamMates`) & `POST /api/ai/generatePlan`
- **Already Handled:** Agentic `:5000` has full project decomposition + candidate skill-ranking (`45%–98%` match score).
- **Issue / Missing:** `main`'s frontend never calls `:5000/api/plan-team`, so users on `:3000` don't get the LangChain/ChatGroq track-by-track candidate matching.
- **Owner & Action:** **Frontend / Integration** — Wire `main`'s team-builder UI to call `:5000/api/plan-team` (or proxy through a Next.js API route) and configure `NEXT_PUBLIC_AI_SERVICE_URL=http://localhost:5000`.

---

### 5. AI-Drafted Personalized Outreach (`generate-draft`)
- **Agent Endpoint:** `POST http://localhost:5000/api/generate-draft`
- **Frontend/Main Endpoint:** `src/components/EmailModal.jsx` (currently calls `POST /api/sendEmail` with manual text)
- **Already Handled:** Agentic `:5000` generates role- and skill-tailored invite subject + body via LLM.
- **Issue / Missing:** `EmailModal.jsx` on `main` does not fetch an AI-generated draft from `:5000/api/generate-draft`.
- **Owner & Action:** **Frontend / Integration** — Add an "AI Draft Invite" trigger in `EmailModal.jsx` that calls `:5000/api/generate-draft` and pre-fills the editable subject/body.

---

### 6. Sending Invites & Syncing In-App Notifications (`Request` Collection)
- **Agent Endpoint:** `POST http://localhost:5000/api/send-invite` (`emailService.js`)
- **Frontend/Main Endpoint:** `POST /api/sendEmail` + Socket.IO `invite` event (`server.mjs`)
- **Already Handled:** Agentic `:5000` sends email and tracks `Sent ✓` in memory; `main` has Socket.IO `invite` which creates a MongoDB `Request` document + live socket alert + email.
- **Issue / Missing:** Invites sent from `:5000/api/send-invite` only send an email—they do **not** create a `Request` record in MongoDB or trigger a real-time Socket.IO notification on `main`.
- **Owner & Action:** **Backend Team** — Expose a REST endpoint on `main` (e.g., `POST /api/invites`) or call `server.mjs` logic so `:5000/api/send-invite` also persists the `Request` in MongoDB for the invited user's dashboard.

---

### 7. Tracking Team & Invite Status (`team-status/:teamId`)
- **Agent Endpoint:** `GET http://localhost:5000/api/team-status/:teamId`
- **Frontend/Main Endpoint:** `GET /api/viewTeam`, `GET /api/profile/myTeams`
- **Already Handled:** Agentic `:5000` tracks `sentInvites` per `teamId` in memory.
- **Issue / Missing:** `main` does not query `:5000/api/team-status/:teamId`, and `:5000` loses invite history on server restart.
- **Owner & Action:** **Backend Team + Frontend** — Persist invite status in MongoDB (`Request` model) so both `:3000` and `:5000` read consistent `Sent ✓` / `Pending` / `Accepted` states.

---

### 8. Unifying Duplicate AI & Email Endpoints + Env Variables
- **Agent Endpoints:** `POST /api/plan-team` (ChatGroq `GROQ_API_KEY`) & `POST /api/send-invite` (`GOOGLE_ACCOUNT_USER/PASS`, `SMTP_*`)
- **Frontend/Main Endpoints:** `POST /api/ai/generatePlan` (Gemini `NEXT_PUBLIC_GEMINI_API_KEY`) & `POST /api/sendEmail` (`EMAIL_USER`, `EMAIL_PASS`, `EMAIL_HOST`)
- **Already Handled:** Both servers have working implementations independently.
- **Issue / Missing:** Env variable names differ (`GOOGLE_ACCOUNT_USER` vs `EMAIL_USER`, `GROQ_API_KEY` vs `NEXT_PUBLIC_GEMINI_API_KEY`), and having two separate AI plan endpoints + two email endpoints causes config drift.
- **Owner & Action:** **Backend Team** — Standardize `.env` variables across both services and decide whether `main` delegates all AI + invite emails to `:5000` or shares one SMTP config.

---

### 9. MongoDB Connection, Auth & Profile Data Integrity
- **Agent Endpoint:** Relies on `main` user & team data via `server1Bridge.js`
- **Frontend/Main Endpoints:** `/api/auth/[...nextauth]`, `/api/signup`, `/api/profile`, `/api/createTeam`, `/api/profile/myTeams`, `/api/admin/*`
- **Already Handled:** All Mongoose models (`User`, `Team`, `Request`, `Unread`) and routes are written, with offline mock fallbacks when DB is down.
- **Issue / Missing:** Without `MONGO_URI`, `JWT_SECRET`, and OAuth keys configured, all endpoints fall back to static mock arrays (`MOCK_USERS`, `MOCK_TEAMS`, `MOCK_MY_TEAMS`), and `POST /api/profile` returns a string body with an invalid second-arg `{ user }` object in `NextResponse`.
- **Owner & Action:** **Backend Team** — Provision MongoDB (`MONGO_URI`), configure NextAuth/JWT/OAuth secrets, and verify all CRUD routes against live MongoDB.

---

### 10. File Storage, Real-Time Socket.IO & CORS Configuration
- **Agent Endpoint:** `server.js` (has `cors()` enabled on `:5000`)
- **Frontend/Main Endpoints:** `POST /api/getAttachmentUrl` (Convex), `server.mjs` (Socket.IO on `:3000`)
- **Already Handled:** `:5000` has `cors()` enabled for cross-origin calls from `:3000`; `server.mjs` handles real-time chat and alerts.
- **Issue / Missing:** `main` needs `NEXT_PUBLIC_CONVEX_URL`, `CLOUDINARY_*`, and `NEXT_PUBLIC_BASE_URL` configured; also, if `:3000` and `:5000` run on separate origins in production, `main` API routes called by `:5000` or browser clients need proper CORS/proxy rules.
- **Owner & Action:** **Backend Team** — Configure Convex & Cloudinary env vars, verify `server.mjs` Socket.IO + Next.js startup, and add CORS/proxy headers if deploying `:3000` and `:5000` on different domains.

