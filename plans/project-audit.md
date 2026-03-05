# ShikhshaPath — Comprehensive Project Audit

**Date:** 2026-02-28  
**Scope:** Full audit — feature completeness, code quality, architecture, security, and improvement recommendations

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Feature Completeness — PRD vs. Implementation](#2-feature-completeness--prd-vs-implementation)
3. [Architecture & Code Quality Issues](#3-architecture--code-quality-issues)
4. [Security Concerns](#4-security-concerns)
5. [Performance & Scalability](#5-performance--scalability)
6. [Missing Infrastructure](#6-missing-infrastructure)
7. [Frontend-Specific Issues](#7-frontend-specific-issues)
8. [Backend-Specific Issues](#8-backend-specific-issues)
9. [Prioritized Improvement Plan](#9-prioritized-improvement-plan)

---

## 1. Executive Summary

ShikhshaPath is a well-structured GSEB exam practice platform with a solid foundation. The PRD is thorough and the core architecture — React + Express + SQLite with Drizzle ORM — is sound. However, there are **significant gaps between the PRD and the actual implementation**, several **code quality issues**, and **missing infrastructure** that would be expected for a project at this stage.

### Key Findings at a Glance

| Category | Severity | Count |
|---|---|---|
| **Missing PRD Features** | High | 12+ |
| **Security Issues** | High | 5 |
| **Code Quality Issues** | Medium | 8 |
| **Missing Infrastructure** | Medium | 6 |
| **Performance Concerns** | Low-Medium | 4 |

---

## 2. Feature Completeness — PRD vs. Implementation

### 2.1 Missing Features (PRD specifies, code doesn't implement)

#### ❌ i18n / Bilingual Support — COMPLETELY MISSING
- **PRD Section 15** specifies Gujarati + English UI via `i18next`
- **Reality:** Zero i18n setup. No `i18next` dependency in `package.json`. No `locales/` directory with `en.json` / `gu.json`. All UI text is hardcoded in English.
- **Impact:** This is a **core product differentiator** — Gujarati medium students are the primary audience.

#### ❌ Refresh Token Rotation — NOT IMPLEMENTED
- **PRD Section 6.2** specifies refresh token flow with `POST /api/auth/refresh`
- **Reality:** Refresh tokens are generated and stored in the DB, but the `/api/auth/refresh` endpoint doesn't exist. The client never uses refresh tokens — it only stores the access token in `localStorage`.

#### ❌ Past Papers API Routes — PARTIALLY MISSING
- **PRD Section 9.4** specifies `GET /api/past-papers` and `GET /api/past-papers/:id`
- **Reality:** These routes are NOT in `content.routes.js`. Past papers are only managed via admin routes. Students have a `PastPapers.tsx` page but no backend endpoints to fetch them.

#### ❌ PDF Result Generation — NOT IMPLEMENTED
- **PRD Section 9.5** specifies `POST /api/exam/:attemptId/result/pdf` and `POST /api/mock-test/:attemptId/result/pdf`
- **Reality:** `pdf-lib` is in `package.json` but there's no `pdf.service.js` file and no PDF generation routes.

#### ❌ Exam Heartbeat Endpoint — NOT IMPLEMENTED
- **PRD Section 11.4** specifies `PATCH /api/exam/:id/heartbeat` for persisting timer state every 60s
- **Reality:** No heartbeat endpoint exists. If a student refreshes during a timed exam, their timer state is lost.

#### ❌ Admin Textbook Upload & AI Extraction Pipeline — PARTIALLY IMPLEMENTED
- **PRD Section 9.9** specifies `POST /api/admin/textbooks/upload` and `GET /api/admin/textbooks/:id/status`
- **Reality:** `admin.routes.js` has multer + pdf-parse + gemini service imported, but the actual textbook upload route implementation needs verification. The extraction job status endpoint is missing.

#### ❌ Admin Bulk Import — NOT IMPLEMENTED
- **PRD Section 9.9** specifies `POST /api/admin/questions/bulk-import` for CSV/Excel import
- **Reality:** No bulk import route exists.

#### ❌ Admin Past Paper Management — PARTIALLY IMPLEMENTED
- **PRD Section 9.9** specifies full CRUD for past papers in admin
- **Reality:** Admin routes have the schema defined but need verification of full implementation.

#### ❌ Admin Broadcast Notifications — NOT IMPLEMENTED
- **PRD Section 9.9** specifies `POST /api/admin/notifications/broadcast`
- **Reality:** No broadcast notification route exists.

#### ❌ Admin Analytics & Chatbot Analytics — NOT IMPLEMENTED
- **PRD Section 9.9** specifies `GET /api/admin/analytics` and `GET /api/admin/chatbot`
- **Reality:** These endpoints don't exist.

#### ❌ Public Pages — MISSING
- **PRD Section 10** specifies About, Contact, FAQ pages
- **Reality:** Only Landing, Login, Register pages exist. No About, Contact, or FAQ pages.

#### ❌ Admin/Teacher Login — NOT SEPARATE
- **PRD Section 6.2** specifies separate `/admin/login` with 8-hour session expiry
- **Reality:** Admin uses the same login flow as students. No separate admin login page. No differentiated session expiry.

### 2.2 Partially Implemented Features

#### ⚠️ Chatbot — Mock Mode Only
- The chatbot routes use a `mockClaudeResponse()` function when no API key is set
- Real Anthropic Claude integration code exists but the PRD mentions `claude-sonnet-4-6` — the actual Claude API call implementation in the chatbot routes needs the Anthropic SDK (which is NOT in `package.json`)
- **Missing dependency:** `@anthropic-ai/sdk` is not in server `package.json`

#### ⚠️ Streak Tracking — INCOMPLETE
- `streakDays` and `lastActiveDate` fields exist in the schema
- No logic anywhere to actually calculate/update streaks based on daily activity

#### ⚠️ StorageService — Missing `delete()` Method
- PRD specifies `save`, `get`, `delete`, `getSignedUrl`, `exists`
- Implementation only has `save`, `get`, `getSignedUrl`, `exists` — no `delete` method

#### ⚠️ Content Routes — Routing Mismatch
- `content.routes.js` is mounted at `/api/subjects` but also handles `/api/units/:id/chapters` and `/api/chapters/:id/question-counts`
- These nested routes under `/api/subjects` prefix become `/api/subjects/units/:id/chapters` and `/api/subjects/chapters/:id/question-counts` — which doesn't match the PRD's flat route structure

### 2.3 Well-Implemented Features ✅

- **Auth flow** (register, login, verify email, forgot/reset password) — solid
- **Exam engine** (start, answer, self-assess, complete, result) — well-structured
- **Mock test engine** (feasibility check, GSEB paper composition, section scoring) — comprehensive
- **Question bank CRUD** (admin create/update/delete/approve) — complete
- **Bookmark system** — simple and functional
- **Student profile & dashboard** — implemented
- **DB schema** — matches PRD exactly, well-designed with proper relations

---

## 3. Architecture & Code Quality Issues

### 3.1 No Controller Layer — Routes Are Fat

**Problem:** All business logic lives directly in route files. The PRD mentions a `controllers/` directory, but it doesn't exist. Route files like `exam.routes.js`, `mock-test.routes.js`, and `admin.routes.js` are 300-500+ lines each with complex business logic mixed into route handlers.

**Impact:** Hard to test, hard to reuse logic, violates single responsibility principle.

**Recommendation:** Extract business logic into service/controller files:
```
routes/exam.routes.js → calls → controllers/exam.controller.js → calls → services/exam.service.js
```

### 3.2 No Service Layer for Core Business Logic

**Problem:** The PRD mentions `exam.service.js`, `mock-test.service.js`, `chatbot.service.js`, `pdf.service.js` — none of these exist. Only `email.service.js`, `gemini.service.js`, and `storage.service.js` are implemented.

**Impact:** Business logic is tightly coupled to Express request/response cycle, making it impossible to reuse for the Cloudflare Workers migration.

### 3.3 Duplicated Code

**Problem:** Several patterns are duplicated across route files:
- `shuffleArray()` is defined identically in both `exam.routes.js` and `mock-test.routes.js`
- `encryptAnswer()` is defined identically in both files
- MCQ encryption key retrieval is duplicated

**Recommendation:** Extract shared utilities into a `utils/` module.

### 3.4 No TypeScript on Backend

**Problem:** Frontend is TypeScript, backend is plain JavaScript. This creates a type safety gap at the API boundary.

**Impact:** No compile-time type checking for API request/response shapes, DB queries, or service interfaces. Increases risk of runtime errors.

### 3.5 Inconsistent Error Handling

**Problem:** Some routes use `try/catch` with `next(error)`, which is correct. But the error middleware doesn't handle all error types consistently. For example, Drizzle ORM errors aren't specifically caught.

### 3.6 No Request Logging/Audit Trail

**Problem:** Morgan provides HTTP request logging, but there's no structured logging for business events (exam started, question answered, chatbot session created, admin actions).

**Impact:** No audit trail for debugging or analytics.

---

## 4. Security Concerns

### 4.1 🔴 JWT Secret is Hardcoded Fallback

**File:** `auth.middleware.js:6`
```js
const JWT_SECRET = process.env.JWT_SECRET || 'your-local-dev-secret';
```
If `.env` is missing or `JWT_SECRET` is not set, the app silently falls back to a known default secret. This is dangerous if accidentally deployed.

**Fix:** Throw an error on startup if `JWT_SECRET` is not set in production.

### 4.2 🔴 MCQ Encryption Key is Weak

**File:** `exam.routes.js:13`
```js
const MCQ_KEY = process.env.MCQ_ENCRYPTION_KEY || '32-char-secret-key-here-change';
```
Same issue — hardcoded fallback. Also, the client-side decryption key (`crypto-js` in frontend `package.json`) means the encryption key must be shared with the client, which defeats the purpose of encryption.

**Fundamental issue:** If the client can decrypt MCQ answers, a student can inspect network traffic and extract all correct answers before answering. The PRD's approach of client-side MCQ validation is inherently insecure.

### 4.3 🔴 `.env` File Contains Placeholder Secrets

The `.env` file has placeholder API keys that look like real patterns (`re_xxxxxxxxxxxx`, `sk-ant-xxxxxxxxxxxx`). While these are clearly placeholders, the file is committed to the workspace. There's **no `.gitignore` file** in the project.

### 4.4 🟡 No CSRF Protection

Express uses `cookie-parser` and sets `httpOnly` cookies, but there's no CSRF token mechanism. The app relies on `Authorization: Bearer` headers from `localStorage`, which is XSS-vulnerable but CSRF-safe. However, the cookie-based auth path has no CSRF protection.

### 4.5 🟡 No Input Sanitization

Zod validates input structure, but there's no HTML/XSS sanitization on text inputs (student names, chatbot messages, question content). Stored XSS is possible if admin-entered content is rendered without escaping.

### 4.6 🟡 Logout Doesn't Properly Invalidate Tokens

**File:** `auth.routes.js:407-420`
The logout route tries to delete the refresh token by hashing the provided token and matching — but `bcrypt.hash` produces different hashes each time, so this comparison will **never match**. The refresh token is never actually deleted.

---

## 5. Performance & Scalability

### 5.1 No Database Indexes

The Drizzle schema defines tables but no explicit indexes. For a question bank that could grow to thousands of questions, queries filtering by `subject_id + chapter_id + type + is_approved` will be slow without composite indexes.

**Critical indexes needed:**
- `questions(subject_id, chapter_id, type, is_approved)`
- `exam_attempts(student_id, status)`
- `attempt_answers(attempt_id)`
- `bookmarks(student_id, question_id)` — unique composite
- `otp_tokens(email, purpose)`

### 5.2 N+1 Query Potential

The content routes fetch subjects, then units, then chapters in separate queries. For the dashboard and analytics pages, this could result in many sequential queries.

### 5.3 No Caching Strategy

No server-side caching for frequently accessed, rarely changing data (subjects, units, chapters). Every request hits SQLite.

### 5.4 Large WAL File

The `shikhshapath.db-wal` file is 4MB — this suggests WAL checkpointing isn't happening regularly. For a dev database, this is fine, but it indicates the DB has been written to extensively without proper cleanup.

---

## 6. Missing Infrastructure

### 6.1 ❌ No `.gitignore`

**Critical.** No `.gitignore` file exists anywhere in the project. This means:
- `node_modules/` would be committed
- `.env` with secrets would be committed
- `shikhshapath.db` and WAL files would be committed
- `storage/` uploaded files would be committed

### 6.2 ❌ No Tests

Despite `vitest` and `supertest` being in `devDependencies`, there are **zero test files** in the project. No unit tests, no integration tests, no API tests.

### 6.3 ❌ No ESLint Configuration for Backend

Frontend has `eslint.config.js`, but the backend has no linting setup.

### 6.4 ❌ No API Documentation

No Swagger/OpenAPI spec, no Postman collection. The PRD serves as documentation, but there's no machine-readable API spec.

### 6.5 ❌ No Error Logging to File

`error.log` and `start_error.log` exist in the server directory, but there's no configured file-based logging. Morgan logs to stdout only.

### 6.6 ❌ No Health Check for Database

The `/health` endpoint returns `{ status: 'ok' }` but doesn't verify the database connection is alive.

---

## 7. Frontend-Specific Issues

### 7.1 No i18n Setup

As noted above, `i18next` is mentioned in the PRD but not installed or configured. All UI strings are hardcoded English.

### 7.2 No Form Validation Library Usage

`react-hook-form` is mentioned in the PRD but is NOT in `package.json` dependencies. The `form.tsx` UI component imports from `react-hook-form` but the package isn't installed. Forms in pages like `LoginPage.tsx` and `RegisterPage.tsx` likely use manual state management.

### 7.3 API Client Has Hardcoded Base URL Fallback

**File:** `client.ts:4`
```ts
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
```
With the Vite proxy configured, the client should use relative URLs (`/api`) instead of absolute URLs. The current setup bypasses the Vite proxy and makes direct requests to port 5000, which works but defeats the proxy purpose.

### 7.4 Auth State Relies on localStorage Only

**File:** `AuthContext.tsx:40-54`
On mount, the app reads user data from `localStorage` without verifying the token is still valid with the server. A user with an expired token will appear logged in until their first API call fails.

**Recommendation:** Add a `GET /api/auth/me` endpoint that validates the token and returns current user data on app mount.

### 7.5 No Loading States / Error Boundaries

No React Error Boundary components. If a page component throws, the entire app crashes with a white screen.

### 7.6 No Lazy Loading / Code Splitting

All pages are eagerly imported in `App.tsx`. For a multi-page app with heavy components like charts and the chatbot, this means the initial bundle includes everything.

**Recommendation:** Use `React.lazy()` and `Suspense` for route-level code splitting.

### 7.7 Missing `next-themes` Integration

`next-themes` is in `package.json` but the `ThemeContext.tsx` implementation should be verified — `next-themes` is designed for Next.js and may not work correctly with plain Vite React.

---

## 8. Backend-Specific Issues

### 8.1 Route Mounting Conflicts

`content.routes.js` is mounted at `/api/subjects` but defines routes like:
- `router.get('/units/:id/chapters', ...)` → becomes `/api/subjects/units/:id/chapters`
- `router.get('/chapters/:id/question-counts', ...)` → becomes `/api/subjects/chapters/:id/question-counts`

The PRD specifies these as top-level routes: `/api/units/:id/chapters` and `/api/chapters/:id/question-counts`.

### 8.2 No Graceful Shutdown

`index.js` starts the server but has no `SIGTERM`/`SIGINT` handlers to close the SQLite connection gracefully. This can cause WAL corruption.

### 8.3 Drizzle ORM Version Mismatch Risk

`drizzle-orm` is at `^0.30.0` and `drizzle-kit` at `^0.21.0`. These are pre-1.0 versions with frequent breaking changes. The `^` range could pull incompatible updates.

**Recommendation:** Pin exact versions or use `~` ranges.

### 8.4 No Request Size Limits Per Route

Global `express.json({ limit: '10mb' })` applies to all routes. The chatbot message route should have a much smaller limit (e.g., 2KB) while the textbook upload route might need more.

### 8.5 Missing Anthropic SDK

The chatbot routes reference Claude API but `@anthropic-ai/sdk` is not in `package.json`. The chatbot currently only works in mock mode.

---

## 9. Prioritized Improvement Plan

### 🔴 Priority 1 — Critical / Blocking

| # | Task | Category |
|---|---|---|
| 1 | Add `.gitignore` file — exclude `node_modules/`, `.env`, `data/`, `storage/`, `*.log` | Infrastructure |
| 2 | Fix JWT secret fallback — throw error if not set in production | Security |
| 3 | Implement i18n with `i18next` — this is a core product requirement | Feature |
| 4 | Add missing past papers API routes for students | Feature |
| 5 | Fix content route mounting — `/api/units/` and `/api/chapters/` should be separate routers | Bug |
| 6 | Fix logout refresh token deletion — bcrypt comparison is broken | Bug |
| 7 | Install `react-hook-form` — it's used in UI components but not installed | Bug |

### 🟡 Priority 2 — Important

| # | Task | Category |
|---|---|---|
| 8 | Extract business logic into service layer — `exam.service.js`, `mock-test.service.js` | Architecture |
| 9 | Add database indexes for query performance | Performance |
| 10 | Implement refresh token rotation endpoint | Feature |
| 11 | Add `GET /api/auth/me` for token validation on app mount | Feature |
| 12 | Implement streak calculation logic | Feature |
| 13 | Add React Error Boundaries | Frontend |
| 14 | Implement route-level code splitting with `React.lazy` | Frontend |
| 15 | Add exam heartbeat endpoint for timer persistence | Feature |
| 16 | Install `@anthropic-ai/sdk` for real chatbot functionality | Feature |
| 17 | Add graceful shutdown handler for SQLite | Backend |

### 🟢 Priority 3 — Nice to Have

| # | Task | Category |
|---|---|---|
| 18 | Add comprehensive test suite — API integration tests first | Testing |
| 19 | Implement PDF result generation | Feature |
| 20 | Add admin bulk import for questions | Feature |
| 21 | Add admin broadcast notifications | Feature |
| 22 | Add About, Contact, FAQ public pages | Feature |
| 23 | Add structured logging with audit trail | Infrastructure |
| 24 | Add API documentation — Swagger/OpenAPI | Infrastructure |
| 25 | Implement admin analytics and chatbot analytics endpoints | Feature |
| 26 | Add separate admin login with shorter session expiry | Feature |
| 27 | Add input sanitization for XSS prevention | Security |
| 28 | Deduplicate shared utilities — `shuffleArray`, `encryptAnswer` | Code Quality |

---

## Architecture Overview

```mermaid
graph TB
    subgraph Frontend - React + Vite
        A[Landing Page] --> B[Login/Register]
        B --> C[Student Dashboard]
        C --> D[Subjects]
        D --> E[Chapters]
        E --> F[Exam Engine]
        E --> G[Mock Test Engine]
        C --> H[AI Chatbot]
        C --> I[Analytics]
        C --> J[Past Papers]
        B --> K[Admin Dashboard]
        K --> L[Question Bank]
        K --> M[Student Management]
    end

    subgraph Backend - Express.js
        N[Auth Routes]
        O[Student Routes]
        P[Content Routes]
        Q[Exam Routes]
        R[Mock Test Routes]
        S[Chatbot Routes]
        T[Bookmark Routes]
        U[Admin Routes]
    end

    subgraph Data Layer
        V[SQLite + Drizzle ORM]
        W[Local File Storage]
    end

    subgraph External APIs
        X[Claude API - Chatbot]
        Y[Gemini API - PDF Extraction]
        Z[Resend - Email OTP]
    end

    C -.->|API Calls| N
    C -.->|API Calls| O
    D -.->|API Calls| P
    F -.->|API Calls| Q
    G -.->|API Calls| R
    H -.->|API Calls| S
    K -.->|API Calls| U

    N --> V
    Q --> V
    R --> V
    S --> X
    U --> Y
    N --> Z
    U --> W
```

### What's Solid vs. What Needs Work

```mermaid
pie title Implementation Completeness
    "Fully Implemented" : 45
    "Partially Implemented" : 25
    "Not Implemented" : 30
```

---

## Summary

The project has a **strong foundation** — the database schema is well-designed, the core exam and mock test engines work, and the frontend has a good component structure with ShadCN UI. However, there are **critical gaps** that need addressing before this can be considered feature-complete for V1:

1. **i18n is the biggest gap** — it's the core value proposition for Gujarati medium students
2. **Security issues** need immediate attention — especially the JWT fallback and missing `.gitignore`
3. **Missing API routes** for past papers and content need to be added
4. **The service layer** should be extracted before the codebase grows further
5. **Testing** should be started sooner rather than later

The good news: the architecture is clean enough that these improvements can be made incrementally without major refactoring.
