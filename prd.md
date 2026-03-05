# ShikhshaPath.in — Product Requirements Document
### શિક્ષા પથ — Path of Learning
**GSEB Class 12 Interactive Exam Practice Platform**

---

| Field | Detail |
|---|---|
| Version | 1.2 — Local Dev Build |
| Date | February 2026 |
| Status | Local Testing Phase |
| Platform | ShikhshaPath.in |
| Target Board | GSEB (Gujarat Class 12 / HSC) + Competitive Exams (V2) |
| Languages | Gujarati + English (V1) · Hindi (V2) |
| Monetization | Free (V1) — Model TBD |

> **Changelog from v1.1:**
> - 🔄 **REPLACED:** Cloudflare Pages → React (Vite) local dev server
> - 🔄 **REPLACED:** Cloudflare Workers + Hono.js → Node.js + Express.js
> - 🔄 **REPLACED:** Cloudflare D1 (SQLite serverless) → SQLite local file (`shikhshapath.db`)
> - 🔄 **REPLACED:** Cloudflare R2 → Local filesystem folder (`/storage`)
> - 🔄 **REMOVED:** Wrangler CLI — replaced with standard Node.js tooling
> - ✅ All features from v1.1 retained — only infrastructure changed for local testing
> - 📌 **Note:** This PRD describes the local testing build. Cloudflare deployment config will be restored in v1.3 when ready to deploy.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Goals & Success Metrics](#3-goals--success-metrics)
4. [Technology Stack](#4-technology-stack)
5. [Local Project Structure](#5-local-project-structure)
6. [User Roles & Authentication](#6-user-roles--authentication)
7. [Database Schema — SQLite Local](#7-database-schema--sqlite-local)
8. [Local File Storage Structure](#8-local-file-storage-structure)
9. [API Design — Express.js](#9-api-design--expressjs)
10. [Pages — Full Specification](#10-pages--full-specification)
11. [Exam Engine — Detailed Logic](#11-exam-engine--detailed-logic)
12. [Mock Test Engine — Detailed Logic](#12-mock-test-engine--detailed-logic)
13. [AI Doubt Chatbot — Detailed Logic](#13-ai-doubt-chatbot--detailed-logic)
14. [Content Management](#14-content-management)
15. [Bilingual Support](#15-bilingual-support-gujarati--english--hindi-v2)
16. [Notifications](#16-notifications)
17. [Design System](#17-design-system)
18. [Security](#18-security)
19. [Local Development Setup](#19-local-development-setup)
20. [Migration Path — Local → Cloudflare](#20-migration-path--local--cloudflare-production)
21. [V2 Roadmap — GUJCET / JEE / NEET & Hindi](#21-v2-roadmap--gujcet--jee--neet--hindi-medium)
22. [Out of Scope — V1](#22-out-of-scope--version-10)
23. [Risks & Mitigations](#23-risks--mitigations)
24. [Open Questions](#24-open-questions--decisions-required)
25. [Appendix](#25-appendix)

---

## 1. Executive Summary

**ShikhshaPath.in** (શિક્ષા પથ — Path of Learning) is a full-stack web platform built exclusively for Gujarat Secondary and Higher Secondary Education Board (GSEB) Class 12 students. It delivers an interactive, board-exam-aligned practice environment across all major streams and subjects in both Gujarati and English mediums.

**This version (v1.2) describes the local development and testing build.** The infrastructure has been simplified — replacing Cloudflare's distributed edge platform with a straightforward local stack: **React (Vite)** on the frontend, **Node.js + Express.js** on the backend, **SQLite** as the local database, and a **local `/storage` folder** replacing cloud object storage. This allows all platform features to be built, tested, and validated locally before a production Cloudflare deployment.

All product features from v1.1 are fully preserved:
- Practice Exam Mode (MCQ instant feedback + gated subjective reveal)
- **Mock Test Mode** — strict GSEB paper format for any scope (chapter / unit / subject)
- **AI Doubt Chatbot** — subject-aware, Gujarati-capable, powered by Claude API
- Past Year Papers (interactive + PDF)
- Performance Analytics, Leaderboard, Bookmarks, Streaks
- Admin + Teacher content management panel

| Dimension | Detail |
|---|---|
| Platform Name | ShikhshaPath.in |
| Meaning | Path of Learning (Gujarati: શિક્ષા પથ) |
| Target Users | GSEB Class 12 students (Science, Maths, Commerce, Arts) |
| Build Stage | Local development + feature testing |
| Backend | Node.js + Express.js (running on localhost:5000) |
| Frontend | React 18 + Vite (running on localhost:5173) |
| Database | SQLite — single file `shikhshapath.db` |
| File Storage | Local filesystem `/storage` folder |
| AI (Chatbot) | Anthropic Claude API (claude-sonnet-4-6) |
| AI (Extraction) | Google Gemini 1.5 Pro API |

---

## 2. Problem Statement

Gujarat board students preparing for their Class 12 HSC examinations face challenges no existing platform addresses:

| Problem | Current Reality | Impact |
|---|---|---|
| No GSEB-specific platform | Generic apps, misaligned syllabus | Wasted study time |
| No instant MCQ feedback | Answers only at end of book | Slow learning loop |
| Past papers not interactive | Scattered PDFs, no online solving | Can't simulate exam conditions |
| No GSEB-format mock test | No chapter-level full paper generator | Unprepared for actual exam structure |
| Language gap | Most EdTech is English-only | Gujarati medium students underserved |
| No chapter-level drill | Can't focus on one weak chapter | Unguided, inefficient preparation |
| No performance tracking | Students don't know weak areas | Wasted revision time |
| Doubt resolution is offline | Depends on teachers/peers | Doubts unresolved during self-study |

---

## 3. Goals & Success Metrics

### 3.1 Product Goals (unchanged)

- GSEB-aligned MCQ, Short Answer, Long Answer practice for all Class 12 streams
- Instant MCQ feedback and gated model-answer reveal for subjective questions
- Chapter, unit, and full-subject exam modes (timed and untimed)
- Mock Test Mode — strict GSEB 100-mark paper format for any scope
- Interactive past papers (last 5 years)
- AI Doubt Chatbot — subject-aware, chapter-aware, Gujarati-capable
- Gujarati + English medium support
- Performance tracking with weak-area surfacing
- Admin + teacher panel for content management

### 3.2 Local Testing Goals (new for v1.2)

| Goal | Target |
|---|---|
| All API endpoints functional locally | 100% routes passing |
| Exam engine working end-to-end | MCQ + Short + Long complete flow |
| Mock Test engine generating valid GSEB papers | All scope types (chapter/unit/subject) |
| AI Chatbot responding in Gujarati + English | Both language modes functional |
| Admin panel CRUD fully working | Questions, users, past papers |
| SQLite performing acceptably | <200ms query response locally |
| No Cloudflare-specific code in business logic | Clean separation for easy migration |

---

## 4. Technology Stack

### 4.1 Local Development Stack

| Layer | Technology | Purpose | Notes |
|---|---|---|---|
| Frontend UI | React 18 (Vite) | Student & admin web interface | Dev server on `localhost:5173` |
| UI Components | ShadCN UI + Tailwind CSS | Design system & styling | Unchanged from v1.1 |
| Frontend Dev Server | Vite | Hot module reload, proxy to backend | `vite.config.js` proxies `/api` to `localhost:5000` |
| Backend API | Node.js + Express.js | REST API — auth, exam logic, content | Runs on `localhost:5000` |
| Database | SQLite (via better-sqlite3) | All relational data | Single file: `./data/shikhshapath.db` |
| ORM | Drizzle ORM (SQLite adapter) | Type-safe queries + schema migrations | Same ORM as planned for Cloudflare D1 — minimal migration effort |
| File Storage | Local filesystem `/storage` folder | PDFs, textbook uploads, result files | Replaces Cloudflare R2 — same folder structure |
| Auth | Custom JWT (jsonwebtoken npm) | Student & admin sessions | Same JWT logic as v1.1 |
| Email OTP | Resend.com API | Registration & password reset OTP | Same as v1.1 — free 100 emails/day |
| AI Extraction | Google Gemini 1.5 Pro API | Extract questions from PDF textbooks | Same as v1.1 |
| AI Chatbot | Anthropic Claude API (claude-sonnet-4-6) | Doubt chatbot | Same as v1.1 |
| PDF Generation | pdf-lib (npm) | Student result PDF | Runs in Node.js process directly |
| Schema Validation | Zod | Request/response validation | Unchanged |
| Form Handling | React Hook Form | All frontend forms | Unchanged |
| State Management | TanStack Query (React Query) | Server state, caching | Unchanged |
| Charts | Recharts | Analytics dashboards | Unchanged |
| i18n | i18next | Gujarati + English UI | Unchanged |
| Testing | Vitest + Supertest | Unit + API integration tests | Unchanged |
| Process Manager | nodemon | Auto-restart Express on file change | Local dev only |

### 4.2 What Changes vs. v1.1 (Cloudflare)

| v1.1 (Cloudflare) | v1.2 (Local) | Migration Effort |
|---|---|---|
| Cloudflare Pages | Vite dev server / `npm run build` | None — same React code |
| Cloudflare Workers (Hono.js) | Node.js + Express.js | Low — Hono and Express are similar; route handlers are mostly portable |
| Cloudflare D1 | SQLite local file | Minimal — Drizzle ORM used in both; same schema, same queries |
| Cloudflare R2 | Local `/storage` filesystem | Low — abstract file read/write behind a `StorageService` class |
| Wrangler CLI | npm scripts + nodemon | None — standard Node tooling |
| Worker Secrets | `.env` file (dotenv) | None — same keys, different storage |
| JWT in Worker | JWT in Express middleware | Minimal — same library logic |

> 💡 **Key design decision:** All Cloudflare-specific code is isolated. Business logic (exam engine, mock test engine, chatbot, scoring) has zero Cloudflare dependencies. The only swap points are: HTTP framework (Hono → Express), DB driver (D1 binding → better-sqlite3), and file I/O (R2 SDK → fs module). This makes the v1.3 Cloudflare migration straightforward.

### 4.3 Local Request Flow

```
Student browser (localhost:5173)
        ↓  Vite dev proxy  ↓
Express.js API (localhost:5000)
        ↓
SQLite file (./data/shikhshapath.db)  ←→  Drizzle ORM
        ↓
Local /storage folder  (file reads/writes via fs)
        ↓
External APIs: Claude (chatbot) · Gemini (extraction) · Resend (email)
```

---

## 5. Local Project Structure

```
shikhshapath/
├── client/                          # React frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                  # ShadCN components
│   │   │   ├── exam/                # ExamTimer, QuestionCard, NavigationGrid
│   │   │   ├── mock-test/           # MockTestPaperCard, EdgeCaseModal, MockFeasibilityBadge
│   │   │   ├── chatbot/             # ChatbotPanel, ChatbotBubble, ChatbotFloatingButton
│   │   │   ├── analytics/           # ScoreRing, StreakCalendar, ResultChart
│   │   │   └── admin/               # Admin-specific components
│   │   ├── pages/
│   │   │   ├── public/              # Landing, About, FAQ, Register, Login
│   │   │   ├── student/             # Dashboard, Subjects, Exam, MockTest, Chatbot, Analytics
│   │   │   └── admin/               # Admin dashboard, Question bank, Students
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── lib/                     # API client, utils, i18n config
│   │   ├── locales/                 # en.json, gu.json (i18next translation files)
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js               # Proxy: /api → localhost:5000
│
├── server/                          # Node.js + Express backend
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── student.routes.js
│   │   │   ├── exam.routes.js
│   │   │   ├── mock-test.routes.js
│   │   │   ├── chatbot.routes.js
│   │   │   ├── content.routes.js
│   │   │   ├── bookmarks.routes.js
│   │   │   └── admin.routes.js
│   │   ├── controllers/             # Route handler logic
│   │   ├── services/
│   │   │   ├── exam.service.js
│   │   │   ├── mock-test.service.js # GSEB paper composition logic
│   │   │   ├── chatbot.service.js   # Claude API integration
│   │   │   ├── gemini.service.js    # Gemini extraction
│   │   │   ├── storage.service.js   # Local filesystem abstraction (→ R2 in prod)
│   │   │   ├── email.service.js     # Resend integration
│   │   │   └── pdf.service.js       # pdf-lib result generation
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js   # JWT verify
│   │   │   ├── role.middleware.js   # Student / Teacher / Admin guard
│   │   │   └── ratelimit.middleware.js
│   │   ├── db/
│   │   │   ├── index.js             # Drizzle + better-sqlite3 connection
│   │   │   ├── schema.js            # Full Drizzle schema (all tables)
│   │   │   └── migrations/          # Drizzle migration files
│   │   └── app.js                   # Express app setup, middleware, route mounting
│   ├── index.js                     # Server entry point (starts on port 5000)
│   └── .env                         # Environment variables (see Section 19)
│
├── storage/                         # Local file storage (replaces R2)
│   ├── textbooks/
│   ├── past-papers/
│   ├── results/
│   └── assets/
│
├── data/
│   └── shikhshapath.db              # SQLite database file
│
├── package.json                     # Root package (or separate client/server packages)
└── README.md
```

---

## 6. User Roles & Authentication

### 6.1 User Roles
*(Unchanged from v1.1)*

| Role | Who | Access Scope |
|---|---|---|
| Student | Registered Class 12 GSEB student | Dashboard, exams, mock tests, chatbot, past papers, results, profile, leaderboard, bookmarks |
| Teacher / Content Manager | Subject teacher or reviewer | Question bank for assigned subjects, review AI questions, manual entry |
| Super Admin | Platform owner | Full access |

### 6.2 Authentication Flow

#### Student Registration
- Student fills `/register` form: Full Name, Email, Mobile, School, District, Medium, Stream, Password
- Express route calls `email.service.js` → Resend API sends 6-digit OTP
- OTP stored in `otp_tokens` table with 10-minute expiry
- Student verifies on `/verify-email` → Express issues JWT via `jsonwebtoken`
- JWT stored as `httpOnly` cookie + returned in response body for React state
- Redirect to onboarding screen

#### Login Flow
- Email + Password → Express validates against SQLite (`bcrypt.compare`)
- JWT issued on success, refresh token stored in `refresh_tokens` table in SQLite

#### Admin / Teacher Login
- Separate `/admin/login` — same JWT flow, role embedded in token payload
- Admin sessions expire after 8 hours

### 6.3 JWT Structure
*(Unchanged from v1.1)*

| Field | Value |
|---|---|
| `sub` | student_id (UUID) |
| `role` | student \| teacher \| admin |
| `medium` | gu \| en |
| `stream` | science \| maths \| commerce \| arts |
| `exp` | Unix timestamp (7 days) |
| `iat` | Issued at |

### 6.4 JWT Secret — Local Dev
- Stored in `server/.env` as `JWT_SECRET=<your-local-secret>`
- In production: Cloudflare Worker Secret (migration step)

---

## 7. Database Schema — SQLite Local

SQLite database file lives at `./data/shikhshapath.db`. Schema defined and managed with **Drizzle ORM** (`drizzle-orm/better-sqlite3`). Run migrations with `npm run db:migrate`.

> 💡 The schema is **identical to v1.1** — Drizzle ORM supports both D1 and SQLite with the same schema definition. Migrating to Cloudflare D1 later requires no schema changes, only a driver swap.

### 7.1 `students`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key — use `crypto.randomUUID()` in Node |
| full_name | TEXT | Student's full name |
| email | TEXT UNIQUE | Login identifier |
| mobile | TEXT | For future SMS |
| password_hash | TEXT | bcrypt hashed (rounds=12) |
| school_name | TEXT | Student's school |
| district | TEXT | Gujarat district |
| medium | TEXT | 'gu' \| 'en' |
| stream | TEXT | 'science' \| 'maths' \| 'commerce' \| 'arts' |
| is_verified | INTEGER (0/1) | Email OTP verified |
| is_banned | INTEGER (0/1) | Admin ban flag |
| streak_days | INTEGER | Current daily streak |
| last_active_date | TEXT | ISO date of last attempt |
| dark_mode | INTEGER (0/1) | UI preference |
| created_at | TEXT | ISO timestamp |

### 7.2 `otp_tokens` *(new explicit table for local — was implicit in v1.1)*

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| email | TEXT | Target email |
| otp_hash | TEXT | bcrypt-hashed OTP |
| purpose | TEXT | 'verify_email' \| 'reset_password' |
| expires_at | TEXT | ISO timestamp (10 min from creation) |
| attempts | INTEGER | Failed attempts count (max 5) |
| created_at | TEXT | ISO timestamp |

### 7.3 `refresh_tokens`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| student_id | TEXT | FK → students.id |
| token_hash | TEXT | hashed refresh token |
| expires_at | TEXT | ISO timestamp (30 days) |
| created_at | TEXT | ISO timestamp |

### 7.4 `subjects`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| name_en | TEXT | e.g., Physics |
| name_gu | TEXT | e.g., ભૌતિકવિજ્ઞાન |
| name_hi | TEXT | Hindi name (V2) |
| stream | TEXT | science \| maths \| commerce \| arts |
| exam_category | TEXT | 'gseb' \| 'gujcet' \| 'jee' \| 'neet' (V2) |
| icon | TEXT | Emoji or icon name |
| is_active | INTEGER (0/1) | Visible to students |

### 7.5 `units`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| subject_id | TEXT | FK → subjects.id |
| name_en | TEXT | Unit name |
| name_gu | TEXT | Gujarati name |
| name_hi | TEXT | Hindi name (V2) |
| order_index | INTEGER | Display order |

### 7.6 `chapters`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| unit_id | TEXT | FK → units.id |
| subject_id | TEXT | FK → subjects.id |
| name_en | TEXT | Chapter name |
| name_gu | TEXT | Gujarati name |
| name_hi | TEXT | Hindi name (V2) |
| order_index | INTEGER | Display order |

### 7.7 `questions`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| subject_id | TEXT | FK → subjects.id |
| unit_id | TEXT | FK → units.id |
| chapter_id | TEXT | FK → chapters.id |
| type | TEXT | 'mcq' \| 'short' \| 'long' |
| medium | TEXT | 'gu' \| 'en' \| 'both' |
| question_en | TEXT | English question |
| question_gu | TEXT | Gujarati question |
| question_hi | TEXT | Hindi question (V2) |
| options_json | TEXT | JSON array of 4 options (MCQ) |
| correct_option | INTEGER | Index 0–3 (MCQ) |
| explanation_en | TEXT | MCQ explanation |
| explanation_gu | TEXT | Gujarati explanation |
| explanation_hi | TEXT | Hindi explanation (V2) |
| model_answer_en | TEXT | Model answer (short/long) |
| model_answer_gu | TEXT | Gujarati model answer |
| model_answer_hi | TEXT | Hindi model answer (V2) |
| marks | INTEGER | 1, 2, 3, or 5 |
| difficulty | TEXT | 'easy' \| 'medium' \| 'hard' |
| source | TEXT | 'ai_extracted' \| 'manual' \| 'past_paper' |
| gseb_section | TEXT | 'A' \| 'B1' \| 'B2' \| 'C' |
| is_approved | INTEGER (0/1) | Visible to students when 1 |
| approved_by | TEXT | FK → admin/teacher id |
| created_at | TEXT | ISO timestamp |

### 7.8 `exam_attempts`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| student_id | TEXT | FK → students.id |
| exam_type | TEXT | 'chapter' \| 'unit' \| 'subject' \| 'past_paper' \| 'mcq_drill' \| 'mock_test' |
| subject_id | TEXT | FK → subjects.id |
| unit_id | TEXT | Nullable |
| chapter_id | TEXT | Nullable |
| chapter_ids_json | TEXT | JSON array for multi-chapter mock |
| past_paper_id | TEXT | Nullable |
| mock_test_scope | TEXT | 'chapter' \| 'unit' \| 'subject' |
| mock_test_variant | TEXT | 'full_100' \| 'mini' |
| mode | TEXT | 'timed' \| 'practice' |
| total_questions | INTEGER | |
| total_marks | INTEGER | |
| scored_marks | REAL | |
| mcq_correct | INTEGER | |
| mcq_total | INTEGER | |
| time_allowed_sec | INTEGER | |
| time_taken_sec | INTEGER | |
| started_at | TEXT | ISO timestamp |
| completed_at | TEXT | ISO timestamp |
| status | TEXT | 'in_progress' \| 'completed' \| 'abandoned' |

### 7.9 `attempt_answers`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| attempt_id | TEXT | FK → exam_attempts.id |
| question_id | TEXT | FK → questions.id |
| gseb_section | TEXT | A/B1/B2/C |
| student_answer | TEXT | Option index or typed text |
| is_correct | INTEGER (0/1/null) | Auto MCQ, null for subjective |
| self_assessment | TEXT | 'correct' \| 'partial' \| 'incorrect' |
| self_marks | REAL | |
| time_taken_sec | INTEGER | |
| is_bookmarked | INTEGER (0/1) | |
| answered_at | TEXT | ISO timestamp |

### 7.10 `past_papers`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| subject_id | TEXT | FK → subjects.id |
| year | TEXT | e.g., '2023-24' |
| medium | TEXT | 'gu' \| 'en' |
| pdf_storage_path | TEXT | **Local path** e.g., `/storage/past-papers/...` (replaces R2 key) |
| question_ids_json | TEXT | JSON array of question IDs |
| total_marks | INTEGER | Usually 100 |
| duration_minutes | INTEGER | Usually 180 |
| is_published | INTEGER (0/1) | |

### 7.11 `bookmarks`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| student_id | TEXT | FK → students.id |
| question_id | TEXT | FK → questions.id |
| created_at | TEXT | ISO timestamp |

### 7.12 `notifications`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| student_id | TEXT | Null = broadcast |
| type | TEXT | 'new_paper' \| 'reminder' \| 'new_questions' \| 'system' |
| title | TEXT | |
| body | TEXT | |
| is_read | INTEGER (0/1) | |
| created_at | TEXT | ISO timestamp |

### 7.13 `chatbot_sessions`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| student_id | TEXT | FK → students.id |
| subject_id | TEXT | Nullable |
| chapter_id | TEXT | Nullable |
| mode | TEXT | 'chapter' \| 'subject' \| 'general' |
| language | TEXT | 'en' \| 'gu' |
| started_at | TEXT | ISO timestamp |
| last_message_at | TEXT | ISO timestamp |
| message_count | INTEGER | |

### 7.14 `chatbot_messages`

| Column | Type | Notes |
|---|---|---|
| id | TEXT (UUID) | Primary key |
| session_id | TEXT | FK → chatbot_sessions.id |
| role | TEXT | 'user' \| 'assistant' |
| content | TEXT | Message text |
| was_helpful | INTEGER (0/1/null) | Thumbs up/down |
| created_at | TEXT | ISO timestamp |

---

## 8. Local File Storage Structure

All files stored in the `./storage/` folder at the project root. This **directly mirrors the R2 key structure from v1.1** so that migrating to Cloudflare R2 later only requires swapping the `StorageService` implementation.

```
storage/
├── textbooks/
│   └── {subject_id}/
│       └── {medium}/
│           └── {filename}.pdf
│
├── past-papers/
│   └── {subject_id}/
│       └── {year}/
│           └── {medium}/
│               ├── original.pdf
│               └── answer-key.pdf
│
├── results/
│   └── {student_id}/
│       └── {attempt_id}/
│           └── result.pdf
│
└── assets/
    └── subjects/
        └── {subject_id}/
            └── icon.png
```

### StorageService Abstraction

A `storage.service.js` class wraps all file operations so no route or controller calls `fs` directly:

```js
// server/src/services/storage.service.js
class StorageService {
  async save(key, buffer)      // Write file to ./storage/{key}
  async get(key)               // Read file from ./storage/{key}
  async delete(key)            // Delete file
  async getSignedUrl(key, ttl) // Returns localhost URL in dev — signed R2 URL in prod
  async exists(key)            // Check if file exists
}
```

> 💡 In production, swap the implementation of `StorageService` to use the AWS S3-compatible R2 SDK — zero changes in routes or controllers.

### Serving Files Locally

Express serves the `/storage` folder as static files for local access:

```js
// In app.js — local dev only
app.use('/files', express.static(path.join(__dirname, '../../storage')))
```

PDF downloads hit `localhost:5000/files/results/{student_id}/{attempt_id}/result.pdf` in dev, and a signed R2 URL in production.

---

## 9. API Design — Express.js

All routes mounted on `localhost:5000`. Prefix all routes with `/api` to match Vite proxy config. Auth via `Authorization: Bearer <JWT>` header or `httpOnly` cookie.

### 9.1 Express App Setup (`app.js`)

```
Middleware stack:
  cors({ origin: 'http://localhost:5173' })
  express.json()
  express.urlencoded()
  cookieParser()
  morgan (HTTP logger)
  /files → static serve ./storage (local dev only)

Routes:
  /api/auth        → auth.routes.js
  /api/student     → student.routes.js
  /api/subjects    → content.routes.js
  /api/exam        → exam.routes.js
  /api/mock-test   → mock-test.routes.js
  /api/chatbot     → chatbot.routes.js
  /api/bookmarks   → bookmarks.routes.js
  /api/admin       → admin.routes.js

Error handler middleware (last)
```

### 9.2 Auth Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account, send OTP | No |
| POST | `/api/auth/verify-email` | Verify OTP, issue JWT | No |
| POST | `/api/auth/login` | Login, return JWT | No |
| POST | `/api/auth/forgot-password` | Send reset OTP | No |
| POST | `/api/auth/reset-password` | Update password | No |
| POST | `/api/auth/refresh` | Refresh JWT | No |
| POST | `/api/auth/logout` | Invalidate refresh token | Student |

### 9.3 Student Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/student/profile` | Get profile | Student |
| PATCH | `/api/student/profile` | Update profile | Student |
| GET | `/api/student/dashboard` | Dashboard stats | Student |
| GET | `/api/student/analytics` | Performance analytics | Student |
| GET | `/api/student/leaderboard` | Top 50 students | Student |
| GET | `/api/student/notifications` | List notifications | Student |
| PATCH | `/api/student/notifications/:id/read` | Mark read | Student |

### 9.4 Content Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/subjects` | List subjects by stream | Student |
| GET | `/api/subjects/:id/units` | Units for subject | Student |
| GET | `/api/units/:id/chapters` | Chapters for unit | Student |
| GET | `/api/chapters/:id/question-counts` | Q counts + mock feasibility | Student |
| GET | `/api/past-papers` | List published papers | Student |
| GET | `/api/past-papers/:id` | Paper details + file URL | Student |

### 9.5 Exam Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/exam/start` | Create attempt, return questions | Student |
| GET | `/api/exam/:attemptId` | Resume exam | Student |
| POST | `/api/exam/:attemptId/answer` | Submit answer | Student |
| POST | `/api/exam/:attemptId/complete` | Complete, score | Student |
| GET | `/api/exam/:attemptId/result` | Full result | Student |
| GET | `/api/exam/history` | Past attempts | Student |
| POST | `/api/exam/:attemptId/result/pdf` | Generate result PDF | Student |

### 9.6 Mock Test Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/mock-test/check` | Feasibility check for scope | Student |
| POST | `/api/mock-test/start` | Generate GSEB paper, create attempt | Student |
| GET | `/api/mock-test/:attemptId` | Get structured paper | Student |
| POST | `/api/mock-test/:attemptId/answer` | Submit answer | Student |
| POST | `/api/mock-test/:attemptId/complete` | Complete, compute section scores | Student |
| GET | `/api/mock-test/:attemptId/result` | Section-wise result + grade | Student |
| POST | `/api/mock-test/:attemptId/result/pdf` | Generate mock result PDF | Student |
| GET | `/api/mock-test/history` | Past mock attempts | Student |

### 9.7 AI Chatbot Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/chatbot/session` | Start session with context | Student |
| POST | `/api/chatbot/session/:sessionId/message` | Send message, stream response | Student |
| GET | `/api/chatbot/session/:sessionId/history` | Message history | Student |
| PATCH | `/api/chatbot/message/:messageId/rate` | Thumbs up/down | Student |
| GET | `/api/chatbot/sessions` | Past sessions | Student |

> 💡 **Streaming in Express:** Use `res.setHeader('Content-Type', 'text/event-stream')` and pipe the Claude API stream directly to the response. TanStack Query on the frontend reads the SSE stream.

### 9.8 Bookmark Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/bookmarks` | List bookmarks | Student |
| POST | `/api/bookmarks` | Add bookmark | Student |
| DELETE | `/api/bookmarks/:questionId` | Remove bookmark | Student |

### 9.9 Admin Routes

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/admin/dashboard` | Platform stats | Admin |
| GET | `/api/admin/students` | Paginated student list | Admin |
| PATCH | `/api/admin/students/:id/ban` | Ban/unban | Admin |
| GET | `/api/admin/questions` | Question bank with filters | Admin/Teacher |
| POST | `/api/admin/questions` | Create question | Admin/Teacher |
| PATCH | `/api/admin/questions/:id` | Edit question | Admin/Teacher |
| DELETE | `/api/admin/questions/:id` | Delete question | Admin |
| PATCH | `/api/admin/questions/:id/approve` | Approve question | Admin/Teacher |
| POST | `/api/admin/questions/bulk-import` | Import CSV/Excel | Admin/Teacher |
| POST | `/api/admin/textbooks/upload` | Upload PDF, trigger Gemini | Admin |
| GET | `/api/admin/textbooks/:id/status` | Extraction job status | Admin |
| GET | `/api/admin/past-papers` | List past papers | Admin |
| POST | `/api/admin/past-papers` | Create past paper | Admin |
| PATCH | `/api/admin/past-papers/:id` | Update/publish | Admin |
| GET | `/api/admin/analytics` | Platform analytics | Admin |
| POST | `/api/admin/notifications/broadcast` | Broadcast notification | Admin |
| GET | `/api/admin/chatbot` | Chatbot usage analytics | Admin |

---

## 10. Pages — Full Specification

*(All pages identical to v1.1 — see v1.1 for complete page-by-page spec. Only infrastructure-level changes noted below.)*

### Key Difference for Local Dev

**Vite config proxy** (`vite.config.js`):
```js
export default {
  server: {
    proxy: {
      '/api': 'http://localhost:5000',
      '/files': 'http://localhost:5000'
    }
  }
}
```

This means all React API calls use `/api/...` paths — identical to production — with no hardcoded localhost URLs in component code.

### Pages List (unchanged from v1.1)

**Public:** Landing, About, Contact, FAQ, Register, Login

**Student:** Dashboard, Subject Selection, Chapter/Unit Selection, Live Exam, Exam Result, Mock Test, Mock Test Result, AI Chatbot, Past Papers, Performance Analytics, Profile, Bookmarks, Leaderboard

**Admin:** Dashboard, Manage Students, Question Bank, Upload Textbook, Past Paper Management, Bulk Import, Reports & Analytics, Chatbot Analytics

---

## 11. Exam Engine — Detailed Logic

*(Identical to v1.1 — no changes to business logic)*

### 11.1 Starting an Exam
- `POST /api/exam/start` with `{subject_id, chapter_id?, unit_id?, past_paper_id?, mode}`
- Express controller calls `exam.service.js` → queries SQLite via Drizzle
- Questions shuffled (Fisher-Yates), new `exam_attempts` row created
- MCQ correct option sent as encrypted payload (AES-256 with key from `.env`)

### 11.2 MCQ Answer Logic
- React decrypts correct option client-side, validates instantly
- Green/red highlight, explanation shown, answer locked
- `POST /api/exam/:id/answer` fires in background (non-blocking)

### 11.3 Short & Long Answer Logic
- Student clicks 'Submit Answer' → `POST /api/exam/:id/answer`
- Express returns `model_answer` from SQLite
- Self-assessment required before next question

### 11.4 Timer Logic
- React countdown state, yellow at 30 min, red at 10 min, auto-submit at 0
- Time persisted every 60s via `PATCH /api/exam/:id/heartbeat`

### 11.5 Scoring

| Type | Method |
|---|---|
| MCQ | Auto: 1 correct, 0 wrong. No negative marking. |
| Short Answer | Self-assessed: Full / Partial (50%) / Needs Revision (0) |
| Long Answer | Self-assessed: Full / Partial (60%) / Needs Revision (0) |
| Unanswered | 0 marks |

---

## 12. Mock Test Engine — Detailed Logic

*(Business logic identical to v1.1 — infrastructure calls updated for Express + SQLite)*

### 12.1 GSEB Target Paper Structure

| Section | Type | Marks | Count | Total |
|---|---|---|---|---|
| A | MCQ | 1 | 24 | 24 |
| B1 | Short (1–2 marks) | 2 | 12 | ~24 |
| B2 | Short (3 marks) | 3 | 8 | 24 |
| C | Long | 5 | 4 | ~20 |
| **Total** | | | **~48** | **~100 marks, 3 hrs** |

### 12.2 `mock-test.service.js` — Key Functions

```js
checkFeasibility(scope)           // Query SQLite, return variant + counts
composePaper(scope, variant)      // Build { sectionA, sectionB, sectionC }
selectQuestions(chapterIds, type, count)  // Fisher-Yates shuffle + pick
computeSectionScores(attemptId)   // Aggregate scores per section from attempt_answers
mapScoreToGSEBGrade(percentage)   // Return A1/A2/B1 etc.
```

### 12.3 Edge Case Handling (unchanged from v1.1)

- **Mini Mock:** Scaled-down paper, proportional sections, duration scaled
- **Borrow from Unit:** Fill gaps from sibling chapters in same unit
- Student chooses via `EdgeCaseModal` component before starting

### 12.4 GSEB Grade Mapping

| Percentage | Grade |
|---|---|
| 91–100% | A1 |
| 81–90% | A2 |
| 71–80% | B1 |
| 61–70% | B2 |
| 51–60% | C1 |
| 41–50% | C2 |
| 33–40% | D |
| <33% | E (Fail) |

---

## 13. AI Doubt Chatbot — Detailed Logic

*(Business logic identical to v1.1 — streaming implementation via Express SSE)*

### 13.1 Architecture (Local)

```
Student types message
        ↓
React → POST /api/chatbot/session/:id/message
        ↓
chatbot.service.js
  → fetch last 10 messages from SQLite
  → build system prompt (subject/chapter context + language)
  → call Anthropic Claude API with stream: true
        ↓
Express streams SSE response back to React
        ↓
React renders streaming text in ChatbotBubble
        ↓
On stream complete → save assistant message to SQLite
```

### 13.2 Express SSE Streaming

```js
// chatbot.routes.js
router.post('/session/:sessionId/message', authMiddleware, async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const stream = await chatbotService.streamResponse(req.params.sessionId, req.body.message)
  for await (const chunk of stream) {
    res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`)
  }
  res.write('data: [DONE]\n\n')
  res.end()
})
```

### 13.3 System Prompt, Modes, Guardrails
*(Identical to v1.1 — chapter/subject/general modes, Gujarati support, anti-cheating in timed mode)*

### 13.4 Rate Limits (local dev — relaxed)

| Limit | Local Dev | Production |
|---|---|---|
| Messages per session | 50 | 50 |
| Sessions per day | Unlimited (dev) | 10 |
| Messages per day | Unlimited (dev) | 200 |
| Rate limit per request | None (dev) | 1 msg / 3 sec |

---

## 14. Content Management

*(Identical to v1.1 — AI extraction via Gemini, manual entry, bulk import, `gseb_section` tagging)*

The only difference: uploaded textbook PDFs are saved to `./storage/textbooks/` via `StorageService.save()` instead of R2.

---

## 15. Bilingual Support (Gujarati + English) + Hindi (V2)

*(Identical to v1.1)*

---

## 16. Notifications

*(Identical to v1.1)*

In local dev, in-app notifications are stored/served from SQLite. Email notifications via Resend still require a real API key in `.env` — can be skipped during local testing by setting `EMAIL_ENABLED=false` in `.env`.

---

## 17. Design System

*(Identical to v1.1 — same ShadCN + Tailwind setup, same custom components)*

---

## 18. Security

*(Identical to v1.1 with local-dev notes)*

| Area | Local Dev | Production |
|---|---|---|
| JWT Secret | `JWT_SECRET` in `.env` | Cloudflare Worker Secret |
| API Keys (Claude, Gemini, Resend) | `.env` file — never commit to git | Cloudflare Worker Secrets |
| HTTPS | HTTP in local dev | Cloudflare enforced TLS 1.3 |
| CORS | `localhost:5173` allowed | `shikhshapath.in` only |
| Rate Limiting | Disabled or relaxed in dev | Full limits via express-rate-limit |
| R2 Signed URLs | `localhost:5000/files/...` (no signing needed) | 1-hour signed R2 URLs |
| `.env` | In `.gitignore` — never commit | N/A |

---

## 19. Local Development Setup

### 19.1 Prerequisites

```
Node.js >= 20.x
npm >= 10.x
Git
```

No Docker, no cloud accounts required for basic local testing. Claude API key and Gemini API key needed only for chatbot and PDF extraction features.

### 19.2 Environment Variables (`server/.env`)

```env
# Server
PORT=5000
NODE_ENV=development

# JWT
JWT_SECRET=your-local-dev-secret-change-this
JWT_EXPIRES_IN=7d

# Database
DATABASE_PATH=./data/shikhshapath.db

# Storage
STORAGE_PATH=./storage

# Email (optional during local dev — set to false to skip)
EMAIL_ENABLED=true
RESEND_API_KEY=re_xxxxxxxxxxxx

# AI — Chatbot
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxx

# AI — PDF Extraction
GEMINI_API_KEY=AIzaxxxxxxxxxxxxxxx

# MCQ Encryption
MCQ_ENCRYPTION_KEY=32-char-secret-key-here-change-this
```

### 19.3 Installation & Run

```bash
# Clone repo
git clone https://github.com/your-org/shikhshapath
cd shikhshapath

# Install dependencies
npm install             # root (if monorepo)
cd client && npm install
cd ../server && npm install

# Set up database
cd server
npm run db:generate     # Generate Drizzle migration files
npm run db:migrate      # Run migrations → creates ./data/shikhshapath.db
npm run db:seed         # Seed with test data (subjects, sample questions)

# Start backend
npm run dev             # nodemon → Express on localhost:5000

# Start frontend (new terminal)
cd ../client
npm run dev             # Vite → localhost:5173
```

Open `http://localhost:5173` — the app is running fully locally.

### 19.4 npm Scripts

| Script | Location | What it does |
|---|---|---|
| `npm run dev` | `/server` | Start Express with nodemon |
| `npm run db:generate` | `/server` | Drizzle generate migrations |
| `npm run db:migrate` | `/server` | Apply migrations to SQLite |
| `npm run db:seed` | `/server` | Seed test data |
| `npm run db:studio` | `/server` | Open Drizzle Studio (visual DB browser) |
| `npm run test` | `/server` | Vitest + Supertest API tests |
| `npm run dev` | `/client` | Start Vite dev server |
| `npm run build` | `/client` | Production build to `/client/dist` |
| `npm run test` | `/client` | Vitest component tests |

### 19.5 Test Data Seeding

The seed script (`server/src/db/seed.js`) populates:
- 4 subjects (one per stream) with units and chapters
- 50 sample questions per subject (MCQ + Short + Long, all `gseb_section` tagged)
- 1 admin account: `admin@shikhshapath.in` / `Admin@1234`
- 1 teacher account: `teacher@shikhshapath.in` / `Teacher@1234`
- 3 student test accounts

---

## 20. Migration Path — Local → Cloudflare (Production)

When local testing is complete, migrating to Cloudflare requires changes in **only 4 places**:

| # | What Changes | Effort |
|---|---|---|
| 1 | **Database driver:** swap `better-sqlite3` for Cloudflare D1 binding in `db/index.js` — Drizzle ORM syntax is identical | ~1 hour |
| 2 | **Storage:** swap `StorageService` local `fs` implementation for R2 SDK — all callers unchanged | ~2 hours |
| 3 | **HTTP framework:** migrate Express route handlers to Hono.js — same middleware pattern, mostly copy-paste | ~1 day |
| 4 | **Environment variables:** move from `.env` to Cloudflare Worker Secrets via `wrangler secret put` | ~30 min |

**What does NOT change:**
- All business logic (exam engine, mock test engine, chatbot service, scoring)
- All React components and pages
- All Drizzle schema definitions
- All API endpoint paths and request/response shapes
- All external API calls (Claude, Gemini, Resend)

---

## 21. V2 Roadmap — GUJCET / JEE / NEET & Hindi Medium

*(Identical to v1.1 Section 19 — unchanged)*

---

## 22. Out of Scope — Version 1.0

| Feature | Reason |
|---|---|
| Class 10 (SSC) content | V2 |
| Native Mobile App | V2 |
| Video Lectures | V2 |
| Live Teacher Chat | V2 |
| AI Auto-Scoring | V2 |
| Payment / Subscription | V2 |
| GUJCET / JEE / NEET | V2 |
| Hindi Medium | V2 |
| Chatbot Image/Diagram Generation | V2 |
| Institutional / School Accounts | V2 |
| Offline Mode (PWA) | V2 |
| Cloudflare deployment | V1.3 (after local testing complete) |

---

## 23. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| SQLite concurrent writes during multi-user local testing | Low | Medium | SQLite WAL mode enabled — handles concurrent reads well; writes are serialised but fine for testing |
| Large PDF files overwhelming local storage | Low | Low | Local storage has no limits during testing — just dev machine disk space |
| `.env` file accidentally committed to git | Medium | High | `.gitignore` includes `.env` and `./data/` and `./storage/` — verify before first push |
| Chatbot API costs during testing | Low | Medium | Claude API charged per token — use `ANTHROPIC_API_KEY` only when testing chatbot features; otherwise comment out |
| SQLite → D1 migration issues | Low | Medium | Drizzle ORM abstracts this — same schema, same queries; test migration early |
| nodemon not restarting on schema changes | Low | Low | Run `npm run db:migrate` manually after schema edits |

---

## 24. Open Questions — Decisions Required

| # | Question | Impact | Decision Needed By |
|---|---|---|---|
| 1 | Exam retake policy: unlimited vs. limited? | Medium | During local testing |
| 2 | Monetization model for V2? | High | Pre-launch |
| 3 | Leaderboard: real names or anonymous? | Medium | Before analytics build |
| 4 | GSEB exam dates source? | Low | Before notifications build |
| 5 | Mobile app approach post-launch? | High | Post-launch |
| 6 | Domain ShikhshaPath.in — register now | High | Immediately |
| 7 | Teacher onboarding: paid or volunteer? | Medium | Before content pipeline |
| 8 | Data retention per student? | Low | Before DB finalised |
| 9 | Claude API billing account owner? | High | Before chatbot testing |
| 10 | Chatbot history: expire after 30 days or keep forever? | Low | Before chatbot build |
| 11 | Mock Test Mini threshold: at what % to offer Mini vs. Borrow? | Medium | Before mock test engine build |
| 12 | GUJCET/JEE/NEET V2: in-house or partner? | High | 6 months post-launch |
| **13** | **When to switch from local to Cloudflare? (feature complete? or specific milestone?)** | **High** | **During local testing** |

---

## 25. Appendix

### A. Subject & Stream Coverage Matrix (V1)
*(Identical to v1.1)*

### B. GSEB Standard Marking Scheme
*(Identical to v1.1)*

### C. Past Papers Coverage Plan
*(Identical to v1.1)*

### D. Cost Estimate — Local Dev

| Item | Cost |
|---|---|
| Node.js + SQLite + Local storage | Free |
| Resend email (100/day free) | Free |
| Claude API (chatbot testing) | Pay per use — ~$0.01–0.05 per test session |
| Gemini API (PDF extraction testing) | Free tier (15 req/min) |
| **Total local dev running cost** | **~$0–5/month depending on chatbot testing volume** |

### E. Glossary

*(Identical to v1.1 with additions)*

| Term | Definition |
|---|---|
| better-sqlite3 | Fast synchronous SQLite driver for Node.js |
| nodemon | Node.js dev tool that auto-restarts the server on file changes |
| Drizzle Studio | Visual database browser for Drizzle ORM — run `npm run db:studio` |
| StorageService | Abstraction class for file I/O — local `fs` in dev, R2 SDK in prod |
| SSE | Server-Sent Events — used to stream Claude chatbot responses to the browser |
| WAL mode | SQLite Write-Ahead Logging — improves concurrent read performance |
| V1.3 | The planned Cloudflare production deployment version |
| *(All other terms same as v1.1)* | |

---

*ShikhshaPath.in — Product Requirements Document v1.2 — February 2026*
*Changes from v1.1: Cloudflare → Node.js + Express + SQLite + Local Storage for testing phase*
*v1.3 will restore Cloudflare infrastructure for production deployment*
*શિક્ષા પથ — Path of Learning — Empowering every Gujarat Class 12 student*
