# SkillBridge — AI-Powered Job & Skill Matching Platform

![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=0B0D0C)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7%20%2F%206.0-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.2-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT_%2B_bcryptjs-110E20?style=flat-square&logo=jsonwebtokens&logoColor=A7A5F0)

**SkillBridge** is a full-stack career development, skill verification, and recruitment platform built with **React 19**, **Express 5**, **TypeScript**, and **MongoDB (Mongoose)**. It connects **Candidates (Job Seekers)**, **Recruiters (Employers)**, and **Platform Administrators** around verified skills, weighted job-fit explanations, project portfolios, career roadmaps, AI-assisted mock interviews, and an end-to-end applicant tracking workflow.

> **Repository:** [https://github.com/akashnls/SkillBridge](https://github.com/akashnls/SkillBridge)  
> **Status:** Active Academic / Portfolio Project (MCA) — Functional full-stack implementation with a documented list of current limitations and incomplete/unwired helpers below.

---

## Table of Contents

1. [Project Overview & Problem Statement](#1-project-overview--problem-statement)
2. [Objectives & Proposed Solution](#2-objectives--proposed-solution)
3. [Key Features](#3-key-features)
4. [Role-Based Functionality](#4-role-based-functionality)
   - [Candidate / Job Seeker](#candidate--job-seeker)
   - [Recruiter / Employer](#recruiter--employer)
   - [Administrator](#administrator)
5. [AI-Powered & Algorithmic Features](#5-ai-powered--algorithmic-features)
6. [Technology Stack](#6-technology-stack)
7. [System Architecture](#7-system-architecture)
8. [Project Directory Structure](#8-project-directory-structure)
9. [Database Architecture & Mongoose Models](#9-database-architecture--mongoose-models)
10. [API Documentation](#10-api-documentation)
11. [Authentication, Authorization & Security](#11-authentication-authorization--security)
12. [Prerequisites](#12-prerequisites)
13. [Local Setup Instructions](#13-local-setup-instructions)
14. [Environment Variables](#14-environment-variables)
15. [Database Seeding & Admin Bootstrap](#15-database-seeding--admin-bootstrap)
16. [Running the Application](#16-running-the-application)
17. [Verification & Testing Status](#17-verification--testing-status)
18. [Screenshots](#18-screenshots)
19. [Deployment Guide (Free Tier Stack)](#19-deployment-guide-free-tier-stack)
20. [Security Considerations](#20-security-considerations)
21. [Current Limitations & Future Enhancements](#21-current-limitations--future-enhancements)
22. [Author & Repository](#22-author--repository)

---

## 1. Project Overview & Problem Statement

Traditional hiring relies heavily on static resumes, keywords, and academic pedigree. As a result:

- **Candidates** with practical ability struggle to prove skills without prior brand-name experience or clear visibility into skill gaps.
- **Recruiters** spend excessive time screening unverified resumes instead of evaluating demonstrated competencies and projects.
- **Administrators** need governance tools to verify companies, moderate listings, maintain a skill taxonomy, manage assessments, and inspect platform audit logs.

SkillBridge addresses this mismatch by unifying **skill verification, explainable job-fit scoring, project portfolios, learning roadmaps, mock interviews, and applicant tracking** into a single role-based web application.

---

## 2. Objectives & Proposed Solution

- Enable candidates to **build a verified skill profile** backed by timed assessments, HMAC-SHA256-signed digital badges, and practical project portfolios.
- Provide **transparent, deterministic job-fit scoring** showing matched skills, verified credentials, missing skills, and supporting portfolio evidence.
- Guide skill growth through **4-stage personalized career roadmaps** and **AI-assisted mock interviews** (supporting Anthropic Claude API with a built-in heuristic fallback).
- Equip recruiters with a structured workspace for **job posting, candidate search, shortlisting, ATS pipeline tracking, interview scheduling, and direct messaging**.
- Give administrators **governance, moderation, analytics, reporting, and audit visibility** across the entire platform.
- Support **multi-language UI switching** across 5 languages (`en`, `hi`, `ta`, `kn`, `ml`) via the frontend `LanguageContext`.

---

## 3. Key Features

| Module | Status | Implementation Summary |
|---|---|---|
| Role-based Auth (Register, Login, Profile) | Implemented | JWT (`7d` expiry) + `bcryptjs` hashing + role guards (`job_seeker`, `employer`, `admin`) |
| Indigo-Periwinkle Responsive UI | Implemented | React 19 + Tailwind CSS v4 design system (`--cc-*` tokens, mobile drawers, accessible focus states) |
| Job Explorer & Recommendations | Implemented | Public browsing + optional-auth personalized fit scoring and recommendations |
| Explainable Job-Fit Engine | Implemented | Weighted required/preferred skill matching + badge bonus (up to +15) + portfolio bonus (up to +12) |
| Skill Assessments & Digital Badges | Implemented | Multiple-choice quizzes, score grading, HMAC-SHA256 verification hash, public `/verify/:badgeCode` endpoint |
| 4-Stage Skill-Gap Roadmap | Implemented | Algorithmic roadmap generation with interactive step completion tracking |
| Non-Traditional Project Portfolio | Implemented | Add/view/delete projects with problem statement, skills used, GitHub & live demo URLs |
| AI Mock Interview Simulator | Implemented | Anthropic Claude API (`claude-3-5-sonnet-20241022`) integration with full heuristic fallback |
| Resume Manager | Implemented | Save, mark primary, and delete candidate resume records |
| Candidate Workspace (16 views) | Implemented | Dedicated sidebar layout covering dashboard, profile, skills, jobs, applications, saved jobs, interviews, notifications, settings |
| Recruiter Workspace & ATS Pipeline | Implemented | Job CRUD, candidate search, shortlisting, application status workflow, interview scheduling, direct messaging |
| Admin Governance Portal | Implemented | User directory, recruiter roster, company verification, job moderation, skill taxonomy, assessments, badge templates, reports, analytics, audit logs, settings |
| Email Notifications (Nodemailer) | Implemented | HTML status emails on application updates and admin actions (requires SMTP credentials) |
| In-App Notifications | Implemented | Read/unread notification center backed by MongoDB |
| Multi-language UI (i18n) | Implemented | Translations in English, Hindi, Tamil, Kannada, and Malayalam |
| Automated Test Suite | Not implemented | No unit/integration/E2E test runner currently configured |
| Biometric / WebAuthn Login | Not implemented | Schema fields & frontend API stubs exist; backend routes are not implemented |
| Password Reset Endpoints | Partial | `forgotPassword` / `resetPassword` methods and `PasswordReset` model exist, but routes are not mounted in `api.routes.ts` |
| Route-level Rate Limiting | Partial | `rateLimit.middleware.ts` exists as an in-memory helper, but is not attached to Express routes yet |

---

## 4. Role-Based Functionality

### Candidate / Job Seeker

**Workspace Routes:** `/candidate/*` (plus public `/`, `/jobs`, `/assessments`, `/verify/:badgeCode`)

- **Dashboard** (`/candidate/dashboard`) — Personalized overview with stats, recommendations, and recent activity.
- **Profile Management** (`/candidate/profile`) — Detailed profile editor covering headline, bio, education entries, experience entries, certifications, achievements, soft skills, internships, and links.
- **Skills Management** (`/candidate/skills`) — Add, remove, and update proficiency levels for candidate skills.
- **Skill Assessments & Badges** (`/candidate/assessments`, `/assessments`) — Take timed multiple-choice assessments; passing earns a verifiable digital badge with a unique `badge_code` and SHA-256 HMAC signature.
- **Career Roadmap** (`/candidate/roadmap`, `/roadmap`) — Generate and track progress across a 4-stage learning-to-application roadmap for a target role or job.
- **Job Explorer & Job Details** (`/candidate/jobs`, `/candidate/jobs/:jobId`, `/jobs`, `/jobs/:jobId`) — Search/filter jobs, inspect explainable AI Job-Fit breakdowns via modal, save/bookmark jobs, and apply.
- **Applications & Saved Jobs** (`/candidate/applications`, `/candidate/saved-jobs`) — Track application pipeline statuses, view timelines, withdraw applications, and manage bookmarked jobs.
- **Portfolio Builder** (`/candidate/portfolio`, `/portfolio`) — Showcase practical projects linked to skills, GitHub repos, and live demos.
- **Resume Manager** (`/candidate/resumes`) — Manage uploaded/saved resume entries and designate a primary resume.
- **AI Mock Interview** (`/candidate/mock-interview`, `/candidate/interview-prep`) — Start role-based Technical, Behavioral, or Panel practice sessions, receive per-answer scoring and feedback, review history, and delete sessions.
- **Scheduled Interviews** (`/candidate/interviews`) — View upcoming interviews scheduled by recruiters.
- **Notifications & Settings** (`/candidate/notifications`, `/candidate/settings`) — Manage in-app alerts, job preferences, notification toggles, and privacy preferences.

### Recruiter / Employer

**Workspace Routes:** `/recruiter/*`

- **Dashboard** (`/recruiter/dashboard`) — Hiring summary metrics (total/active jobs, applications, shortlisted, interviews, hired) and recent applicants.
- **Company Profile** (`/recruiter/company`) — Create and update organization profile, industry, website, size, location, and verification status display.
- **Post & Manage Jobs** (`/recruiter/jobs`, `/recruiter/jobs/create`, `/recruiter/jobs/edit/:id`) — Create, edit, open/close, and delete job listings with weighted required skills and preferred skills.
- **Applications & ATS Pipeline** (`/recruiter/applications`) — Review applicants, inspect job-fit breakdowns, and move candidates across statuses (`Applied` → `Under Review` → `Shortlisted` → `Interviewing` → `Offered` / `Rejected`).
- **Candidate Discovery & Profiles** (`/recruiter/candidates`, `/recruiter/candidates/:candidateId`) — Search candidates and view detailed profiles, skills, badges, and portfolios.
- **Shortlisted Candidates** (`/recruiter/shortlisted`) — Manage shortlisted talent pool.
- **Interview Management** (`/recruiter/interviews`) — Schedule interviews and update interview statuses.
- **Direct Candidate Messaging** (`/recruiter/messages`) — View conversations, search candidates, read threads, and send direct messages (renders backend `other` and `last_message.body` fields safely).
- **Notifications & Settings** (`/recruiter/notifications`, `/recruiter/settings`) — View alerts and manage recruiter workspace preferences.

### Administrator

**Workspace Routes:** `/admin/login`, `/admin/*`

- **Admin Login** (`/admin/login`) — Dedicated governance console login page (requires an existing `admin` user created via `npm run create-admin`).
- **Overview Dashboard** (`/admin/dashboard`) — Platform-wide KPIs, status summaries, and flagged report overview.
- **User Directory** (`/admin/users`) — Search users, activate/suspend accounts, or remove users (triggers email notification when SMTP is configured).
- **Recruiter Roster** (`/admin/recruiters`) — Inspect recruiter accounts and activity.
- **Company Verification** (`/admin/companies`) — Approve, reject, or reset company verification status.
- **Job Moderation** (`/admin/jobs`) — Approve or reject posted jobs with moderation reasons.
- **All Applications** (`/admin/applications`) — Platform-wide read overview of applications.
- **Skill Taxonomy** (`/admin/skills`) — Create, update, and delete standardized skills, synonyms, categories, and difficulty tiers.
- **Assessments Management** (`/admin/assessments`) — Create/edit/delete skill assessments and question sets.
- **Badge Templates** (`/admin/badges`) — Manage digital badge template definitions.
- **Reports & Flagged Content** (`/admin/reports`) — Review and resolve user-submitted reports.
- **Platform Analytics** (`/admin/analytics`) — Platform usage and recruitment analytics tables/metrics.
- **Audit Activity Logs** (`/admin/activity-logs`) — Inspect recorded security, auth, job, badge, and admin audit events.
- **System Settings** (`/admin/settings`) — Toggle platform settings (`job_approval_required`, `company_verification_required`, `feature_messaging`, `feature_interviews`, `default_language`).

---

## 5. AI-Powered & Algorithmic Features

To be completely transparent about what uses an external LLM versus deterministic algorithms:

| Feature | File | Actual Implementation |
|---|---|---|
| **AI Mock Interview (Questions & Evaluation)** | `backend/src/services/mockInterviewAI.service.ts` | Calls the **Anthropic Messages API** (`https://api.anthropic.com/v1/messages`, model `claude-3-5-sonnet-20241022`) when `ANTHROPIC_API_KEY` or `CLAUDE_API_KEY` is set. If no API key is configured or the API call fails, it automatically falls back to a built-in deterministic heuristic question generator and evaluator. |
| **Job-Fit Matching & Explanation** | `backend/src/services/matching.service.ts` | **Deterministic weighted scoring algorithm** (no external AI call). Required skills account for up to 75%, preferred skills up to 15%, verified badge bonus up to +15 points (capped), and matching portfolio evidence up to +12 points (capped), clamped to `10–99.5%`. |
| **Skill-Gap Career Roadmap** | `backend/src/services/ai.service.ts` | **Rule-based algorithmic generator** (no external AI call). Produces a structured 4-stage roadmap (Foundational Learning → Capstone Project → Micro-Credential Verification → Targeted Application) tailored around missing skills. |

---

## 6. Technology Stack

### Frontend (`frontend/`)
- **React** `19.2.8` & **React DOM** `19.2.8`
- **TypeScript** `~6.0.2`
- **Vite** `8.2.2` (`@vitejs/plugin-react` `6.1.0`)
- **Tailwind CSS** `4.3.3` (`@tailwindcss/vite`)
- **Axios** `1.20.0` (API client with JWT request interceptor)
- **Lucide React** `1.35.0` (icons)
- **Canvas Confetti** `1.9.4` (assessment pass celebrations)
- **clsx** `2.1.1` & **tailwind-merge** `3.6.0`
- **oxlint** `1.79.0` (linter)
- **Custom History API Router** (`RouterContext.tsx` — no `react-router-dom`)

### Backend (`backend/`)
- **Node.js** + **Express** `5.2.1` (`type: "module"`)
- **TypeScript** `5.7.3` + **tsx** `4.23.12`
- **MongoDB** via **Mongoose** `9.10.1`
- **jsonwebtoken** `9.0.3` (JWT auth)
- **bcryptjs** `3.0.3` (password hashing)
- **Nodemailer** `10.0.0` (SMTP HTML emails)
- **CORS** `2.8.6`, **dotenv** `17.4.2`, **uuid** `14.0.2`
- **Anthropic Messages API** (optional, via native `fetch` in `mockInterviewAI.service.ts`)
- *(Note: `zod` `4.5.2` is present in `backend/package.json` dependencies, though controllers currently perform manual validation.)*

---

## 7. System Architecture

```mermaid
flowchart LR
    User["Browser (Candidate / Recruiter / Admin)"]
    FE["Frontend SPA\nReact 19 + Vite + Tailwind v4\n(Vercel / localhost:3000)"]
    API["Backend REST API\nExpress 5 + TypeScript\n(Render / localhost:5001)"]
    DB[("MongoDB\nMongoose 9\n(Atlas M0 / Local)")]
    Claude["Anthropic Claude API\n(Optional — Mock Interviews)\nFallback: Heuristic Engine"]
    SMTP["SMTP Server\nNodemailer\n(Optional — Emails)"]

    User --> FE
    FE -->|"HTTPS / JSON + Bearer JWT\n(VITE_API_URL or Vite /api proxy)"| API
    API --> DB
    API -.->|"If ANTHROPIC_API_KEY set"| Claude
    API -.->|"If SMTP_* configured"| SMTP
```

### Routing Overview
The frontend uses a custom History API router (`frontend/src/context/RouterContext.tsx`) with `window.location.pathname`, `pushState`, and `popstate`:
- **Public:** `/`, `/home`, `/jobs`, `/jobs/:jobId`, `/assessments`, `/roadmap`, `/portfolio`, `/interview`, `/verify`, `/verify/:badgeCode`, `/login`, `/register`
- **Candidate:** `/candidate`, `/candidate/dashboard`, `/candidate-dashboard`, `/candidate/profile`, `/candidate/skills`, `/candidate/assessments`, `/candidate/roadmap`, `/candidate/jobs`, `/candidate/jobs/:jobId`, `/candidate/applications`, `/candidate/saved-jobs`, `/candidate/portfolio`, `/candidate/resumes`, `/candidate/interview-prep`, `/candidate/mock-interview`, `/candidate/interviews`, `/candidate/notifications`, `/candidate/settings`
- **Recruiter:** `/recruiter`, `/recruiter/dashboard`, `/recruiter/company`, `/recruiter/jobs`, `/recruiter/jobs/create`, `/recruiter/jobs/edit/:id`, `/recruiter/applications`, `/recruiter/candidates`, `/recruiter/candidates/:candidateId`, `/recruiter/shortlisted`, `/recruiter/interviews`, `/recruiter/messages`, `/recruiter/notifications`, `/recruiter/settings`
- **Admin:** `/admin/login`, `/admin`, `/admin/dashboard`, `/admin/users`, `/admin/recruiters`, `/admin/companies`, `/admin/jobs`, `/admin/applications`, `/admin/skills`, `/admin/assessments`, `/admin/badges`, `/admin/reports`, `/admin/analytics`, `/admin/activity-logs`, `/admin/settings`

---

## 8. Project Directory Structure

```text
SkillBridge/
├── .gitignore
├── package.json                        # Root helper scripts (dev:backend, dev:frontend, build, seed)
├── package-lock.json
├── PROJECT_CONTEXT.md                  # Internal project notes (older snapshot)
├── README.md
│
├── backend/
│   ├── .env.example                    # Safe placeholder env template
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── server.ts                   # Express app bootstrap, CORS, /api/health, DB init & seed
│       ├── db/
│       │   ├── mongoose.ts             # MongoDB connection helper (safe host/db logging)
│       │   └── seed.ts                 # Idempotent seeding for skills, assessments, settings, badge templates
│       ├── routes/
│       │   └── api.routes.ts           # All REST route bindings
│       ├── middleware/
│       │   ├── auth.middleware.ts      # JWT auth, optional auth, and role guard middleware
│       │   ├── audit.middleware.ts     # Async audit log writer (AuditLog model)
│       │   └── rateLimit.middleware.ts # In-memory rate-limit helper (currently not mounted)
│       ├── controllers/
│       │   ├── admin.controller.ts
│       │   ├── application.controller.ts
│       │   ├── assessment.controller.ts
│       │   ├── auth.controller.ts
│       │   ├── candidateProfile.controller.ts
│       │   ├── job.controller.ts
│       │   ├── match.controller.ts
│       │   ├── mockInterview.controller.ts
│       │   ├── platform.controller.ts
│       │   ├── portfolio.controller.ts
│       │   └── roadmap.controller.ts
│       ├── models/                     # 25 Mongoose models (listed in Section 9)
│       ├── services/
│       │   ├── ai.service.ts           # Rule-based roadmap & interview helper
│       │   ├── email.service.ts        # Nodemailer HTML email sender
│       │   ├── matching.service.ts     # Deterministic explainable Job-Fit algorithm
│       │   ├── mockInterviewAI.service.ts # Anthropic API + heuristic fallback
│       │   └── notify.service.ts       # In-app Notification creator
│       └── scripts/
│           └── create-admin.ts         # CLI script to bootstrap an admin account
│
└── frontend/
    ├── .env.example                    # Safe placeholder env template (VITE_API_URL)
    ├── index.html                      # Loads Google Fonts (Plus Jakarta Sans, Inter, Space Grotesk)
    ├── package.json
    ├── vercel.json                     # SPA rewrite rule for deep links on Vercel
    ├── vite.config.ts                  # Dev server on port 3000 with /api proxy -> :5001
    ├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
    └── src/
        ├── main.tsx
        ├── index.css                   # Global indigo-periwinkle design tokens & utility harmonization
        ├── App.tsx                     # Role-based routing shell
        ├── context/
        │   ├── AuthContext.tsx
        │   ├── LanguageContext.tsx     # i18n (en, hi, ta, kn, ml)
        │   └── RouterContext.tsx       # Custom History API router
        ├── i18n/
        │   └── translations.ts
        ├── services/
        │   └── api.ts                  # Axios client (VITE_API_URL || '/api')
        ├── types/
        │   └── index.ts
        ├── components/                 # 12 shared components
        │   ├── ApplicantPipelineATS.tsx
        │   ├── AssessmentQuiz.tsx
        │   ├── Footer.tsx
        │   ├── JobCard.tsx
        │   ├── JobFitExplanationModal.tsx
        │   ├── MockInterviewRoom.tsx   # Legacy component (unused by main App routes)
        │   ├── Navbar.tsx
        │   ├── PageHeader.tsx
        │   ├── PortfolioEditor.tsx
        │   ├── SkillBridgeLogo.tsx
        │   ├── SkillRoadmapView.tsx
        │   └── VerifiableBadgeCard.tsx
        └── pages/
            ├── LandingPage.tsx, LoginPage.tsx, RegisterPage.tsx
            ├── JobsExplorerPage.tsx, SkillAssessmentsPage.tsx
            ├── RoadmapPage.tsx, PortfolioPage.tsx, PublicBadgeVerifyPage.tsx
            ├── MockInterviewPage.tsx   # Legacy wrapper (unused by main App routes)
            ├── candidate/              # CandidateLayout + 16 views
            ├── recruiter/              # RecruiterLayout + 12 views
            └── admin/                  # AdminLayout + AdminLoginPage + 13 views
```

---

## 9. Database Architecture & Mongoose Models

SkillBridge uses **MongoDB** through **Mongoose 9** (`backend/src/models/`). The application defines **25 Mongoose models**:

| Domain | Models |
|---|---|
| **Identity & Access** | `User` *(with embedded `profile` & `candidate_settings` subdocuments)*, `PasswordReset`, `AuditLog` |
| **Recruitment & Jobs** | `Company`, `Job`, `Application`, `ApplicationEvent`, `SavedJob`, `ScheduledInterview` |
| **Skills & Credentials** | `SkillTaxonomy`, `CandidateSkill`, `Assessment`, `AssessmentAttempt`, `Badge`, `BadgeTemplate` |
| **Career Development** | `Roadmap`, `Portfolio`, `Resume`, `MockInterview`, `InterviewPrepProgress` |
| **Communication & Governance** | `Conversation`, `Message`, `Notification`, `Report`, `PlatformSetting` |

---

## 10. API Documentation

All API routes are mounted under **`/api`** in `backend/src/server.ts` and defined in `backend/src/routes/api.routes.ts`.

### System Health
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns `{ status: "ok", service, timestamp, version, db: "MongoDB" }` |

### Authentication & Profile
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a `job_seeker` or `employer` account |
| `POST` | `/api/auth/login` | Public | Authenticate with email/password; returns JWT |
| `GET` | `/api/auth/me` | JWT | Fetch authenticated user, profile/company, and active badges |
| `PUT` | `/api/auth/profile` | JWT | Update basic profile fields and skills list |

### Jobs, Matching & Public Verification
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/jobs` | Optional JWT | List jobs (includes fit scores when authenticated) |
| `GET` | `/api/jobs/recommendations` | JWT | Ranked job recommendations with fit explanations |
| `GET` | `/api/jobs/:id` | Optional JWT | Job detail with fit explanation & application state |
| `GET` | `/api/jobs/:jobId/match-explanation` | JWT | Detailed Job-Fit score breakdown |
| `POST` | `/api/jobs` | `employer`/`admin` | Create a job posting |
| `GET` | `/api/employer/my-jobs` | `employer`/`admin` | List employer's posted jobs |
| `GET` | `/api/badges/verify/:badgeCode` | Public | Publicly verify a digital badge and HMAC signature |
| `GET` | `/api/skills/taxonomy` | Public | List standardized skills taxonomy |
| `POST` | `/api/skills/taxonomy` | `admin` | Add a skill to taxonomy (compatibility endpoint) |

### Assessments, Badges, Roadmaps, Portfolio & Mock Interviews
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/assessments` | Public | List available assessments |
| `GET` | `/api/assessments/:id` | JWT | Fetch assessment with questions |
| `POST` | `/api/assessments/:id/submit` | JWT | Grade attempt and issue badge on pass |
| `GET` | `/api/badges/my` | JWT | Get authenticated user's badges |
| `POST` | `/api/roadmap/generate` | JWT | Generate 4-stage skill-gap roadmap |
| `GET` | `/api/roadmap/my` | JWT | Fetch user's saved roadmaps |
| `PUT` | `/api/roadmap/:id/step` | JWT | Toggle roadmap step completion |
| `POST` | `/api/mock-interview/start` | `job_seeker`/`admin` | Start AI mock interview session |
| `POST` | `/api/mock-interview/:id/answer` | `job_seeker`/`admin` | Submit and evaluate an answer |
| `POST` | `/api/mock-interview/:id/complete` | `job_seeker`/`admin` | Complete session and generate summary feedback |
| `GET` | `/api/mock-interview/history` | `job_seeker`/`admin` | List past interview sessions |
| `GET` | `/api/mock-interview/:id` | JWT | Get session details |
| `DELETE` | `/api/mock-interview/:id` | `job_seeker`/`admin` | Delete interview session |
| `GET` | `/api/portfolio/my` | JWT | Get own portfolio projects |
| `GET` | `/api/portfolio/user/:userId` | JWT | Get a user's portfolio projects |
| `POST` | `/api/portfolio` | JWT | Create portfolio project |
| `DELETE` | `/api/portfolio/:id` | JWT | Delete portfolio project |

### Applications & Notifications
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/applications/apply` | `job_seeker` | Apply to a job (computes & stores `fit_score`) |
| `GET` | `/api/applications/my` | `job_seeker` | List candidate's applications |
| `GET` | `/api/applications/job/:jobId` | `employer`/`admin` | List applicants for a job |
| `PUT` | `/api/applications/:id/status` | `employer`/`admin` | Update application status (+ optional email notification) |
| `GET` | `/api/applications/:id/timeline` | JWT | Application status event history |
| `POST` | `/api/applications/:id/withdraw` | `job_seeker` | Withdraw an application |
| `GET` | `/api/notifications` | JWT | Get user's notifications |
| `PUT` | `/api/notifications/:id/read` | JWT | Mark one notification as read |
| `PUT` | `/api/notifications/read-all` | JWT | Mark all notifications as read |
| `POST` | `/api/reports` | JWT | Submit a user/content report |

### Candidate Workspace (`/api/candidate/*`)
- `GET /candidate/dashboard`
- `GET/PUT /candidate/profile`
- `GET/POST /candidate/skills`, `PUT /candidate/skills/:id/proficiency`, `DELETE /candidate/skills/:id`
- `GET/POST /candidate/saved-jobs`, `DELETE /candidate/saved-jobs/:jobId`
- `GET/POST /candidate/resumes`, `PUT /candidate/resumes/:id/primary`, `DELETE /candidate/resumes/:id`
- `GET/PUT /candidate/settings`
- `GET /candidate/interview-prep/progress`, `POST /candidate/interview-prep/toggle`
- `GET /candidate/interviews`

### Recruiter Workspace (`/api/recruiter/*`)
- `GET /recruiter/dashboard`
- `GET/PUT /recruiter/company`
- `GET/POST /recruiter/jobs`, `PUT/DELETE /recruiter/jobs/:id`, `PUT /recruiter/jobs/:id/status`
- `GET /recruiter/applications`
- `GET /recruiter/candidates`, `GET /recruiter/candidates/:candidateId`
- `POST /recruiter/shortlist`, `GET /recruiter/shortlisted`
- `GET/POST /recruiter/interviews`, `PUT /recruiter/interviews/:id`
- `GET /recruiter/conversations`, `GET /recruiter/messages/:id`, `POST /recruiter/messages` *(shared with `job_seeker` & `admin`)*

### Admin Portal (`/api/admin/*`, requires `admin` role)
- `GET /admin/dashboard`
- `GET /admin/users`, `PUT /admin/users/:id/status`, `DELETE /admin/users/:id`
- `GET /admin/recruiters`
- `GET /admin/companies`, `PUT /admin/companies/:id/verify`
- `GET /admin/jobs`, `PUT /admin/jobs/:id/moderate`
- `GET /admin/applications`
- `GET/POST /admin/skills`, `PUT/DELETE /admin/skills/:id`
- `GET/POST /admin/assessments`, `DELETE /admin/assessments/:id`
- `GET/POST /admin/badges`, `DELETE /admin/badges/:id`
- `GET /admin/reports`, `PUT /admin/reports/:id`
- `GET /admin/analytics`
- `GET /admin/audit-logs`
- `GET/PUT /admin/settings`

---

## 11. Authentication, Authorization & Security

- **Password Hashing:** `bcryptjs` (salt rounds: `10` on registration, `12` in `create-admin.ts`).
- **Tokens:** Signed JWTs (`expiresIn: '7d'`) passed via `Authorization: Bearer <token>` and stored client-side in `localStorage` under `skillbridge_token`.
- **Role-Based Access Control:** `requireRole(['job_seeker' | 'employer' | 'admin'])` protects workspace and admin endpoints; frontend shells also guard route rendering by role.
- **Credential Signing:** Digital badges generate HMAC-SHA256 hashes using `BADGE_SECRET_KEY`.
- **Audit Logging:** `logAuditEvent` records auth, profile, job, application, badge, and admin actions into MongoDB (`AuditLog`).
- **Safe DB Logging:** `backend/src/db/mongoose.ts` prints only the MongoDB `host/pathname`, never credentials.

---

## 12. Prerequisites

- **Node.js** 18+ (tested in this workspace with modern Node/npm)
- **npm** 9+ *(use `npm.cmd` on Windows PowerShell if script execution policy blocks `npm.ps1`)*
- **MongoDB** (local MongoDB Community Server **or** a free MongoDB Atlas M0 cluster)
- **Git**

---

## 13. Local Setup Instructions

```bash
# 1. Clone the repository
git clone https://github.com/akashnls/SkillBridge.git
cd SkillBridge

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

Copy the environment template for the backend (and optionally frontend):

```bash
# macOS / Linux
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Windows PowerShell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Edit `backend/.env` with your MongoDB URI and strong secrets (see Section 14).

---

## 14. Environment Variables

### Backend (`backend/.env` — see `backend/.env.example`)

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `PORT` | No | `5000` (example sets `5001`) | Express server port |
| `NODE_ENV` | No | `development` | Controls error message verbosity |
| `MONGODB_URI` | Yes (prod) | `mongodb://localhost:27017/skillbridge` | MongoDB connection string |
| `JWT_SECRET` | Yes (prod) | fallback dev string | Secret for signing/verifying JWT tokens |
| `BADGE_SECRET_KEY` | Yes (prod) | fallback dev string | HMAC-SHA256 key for badge verification hashes |
| `ANTHROPIC_API_KEY` | No | unset | Enables Claude API in Mock Interviews *(also accepts `CLAUDE_API_KEY`)* |
| `SMTP_HOST` | No | `smtp.gmail.com` | SMTP server host for Nodemailer |
| `SMTP_PORT` | No | `587` | SMTP server port |
| `SMTP_USER` | No | unset | SMTP username |
| `SMTP_PASS` | No | unset | SMTP password / app password |
| `SMTP_FROM_NAME` | No | `SkillBridge` | Sender display name |
| `SMTP_FROM_EMAIL` | No | `SMTP_USER` or fallback | Sender email address |

### Frontend (`frontend/.env` — see `frontend/.env.example`)

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `VITE_API_URL` | Yes (prod) | `/api` | Backend base URL including `/api` (e.g. `https://skillbridge-api.onrender.com/api`) |

---

## 15. Database Seeding & Admin Bootstrap

### Automatic / Manual Seeding
When the backend starts, `seedDatabase()` (`backend/src/db/seed.ts`) checks `SkillTaxonomy.countDocuments()`. If empty, it automatically seeds:
- **18 Skills Taxonomy entries** (`React`, `Node.js`, `JavaScript`, `TypeScript`, `Python`, `SQL`, etc.)
- **4 Skill Assessments** (`React`, `Python`, `SQL`, `Node.js`)
- **5 Default Platform Settings**
- **3 Badge Templates** (`Python Practitioner`, `React Developer`, `SQL Analyst`)

You can also run it standalone:
```bash
cd backend
npm run seed
```

### Creating an Administrator Account
No admin account is seeded automatically. Run the bootstrap script with a password of **at least 12 characters**:

**macOS / Linux:**
```bash
cd backend
ADMIN_EMAIL="admin@skillbridge.org" \
ADMIN_PASSWORD="YourStrongPassword123!" \
ADMIN_NAME="SkillBridge Admin" \
npm run create-admin
```

**Windows PowerShell:**
```powershell
cd backend
$env:ADMIN_EMAIL="admin@skillbridge.org"
$env:ADMIN_PASSWORD="YourStrongPassword123!"
$env:ADMIN_NAME="SkillBridge Admin"
npm.cmd run create-admin
```

---

## 16. Running the Application

Open **two terminals** from the project root:

**Terminal 1 — Backend API (`http://localhost:5001`):**
```bash
cd backend
npm run dev
# Health check: http://localhost:5001/api/health
```

**Terminal 2 — Frontend SPA (`http://localhost:3000`):**
```bash
cd frontend
npm run dev
```

*(Vite proxies `/api/*` requests to `http://localhost:5001` during local development.)*

### Production Build Commands
```bash
# Root shortcut (builds backend then frontend)
npm run build

# Or individually:
cd backend && npm run build && npm start
cd frontend && npm run build && npm run preview
```

---

## 17. Verification & Testing Status

- **Backend TypeScript build:** `cd backend && npm run build` (`tsc`) — passes cleanly.
- **Frontend production build:** `cd frontend && npm run build` (`tsc -b && vite build`) — passes cleanly.
- **Frontend linting:** `cd frontend && npm run lint` (`oxlint`) — passes with **0 errors** (pre-existing warnings exist in component hooks/unused imports).
- **Automated unit / integration / E2E tests:** Not yet configured in this repository (`package.json` has no `test` script in either workspace).
- **Note on root `backend/package.json`:** `allowScripts` retains an unused `"better-sqlite3@13.0.3": true` entry from before the MongoDB migration; the app does **not** install or use SQLite.

---

## 18. Screenshots

Actual screenshots are not committed to the repository yet. Add captures here once finalized:

| View | Placeholder |
|---|---|
| Landing Page | `docs/screenshots/landing.png` *(to be added)* |
| Candidate Dashboard & Job-Fit Modal | `docs/screenshots/candidate-dashboard.png` *(to be added)* |
| AI Mock Interview Simulator | `docs/screenshots/mock-interview.png` *(to be added)* |
| Recruiter ATS & Messaging | `docs/screenshots/recruiter-workspace.png` *(to be added)* |
| Admin Governance Console | `docs/screenshots/admin-console.png` *(to be added)* |

---

## 19. Deployment Guide (Free Tier Stack)

SkillBridge is pre-configured for free deployment across **MongoDB Atlas + Render + Vercel**:

1. **Database — MongoDB Atlas (Free M0):**
   - Create an M0 cluster, add a database user, allow network access (`0.0.0.0/0` for Render dynamic IPs), and copy the `mongodb+srv://.../skillbridge?...` URI.
2. **Backend — Render (Free Web Service):**
   - Connect `akashnls/SkillBridge`.
   - Root Directory: `backend` | Build Command: `npm install && npm run build` | Start Command: `npm start` | Health Check: `/api/health`.
   - Set env vars: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `BADGE_SECRET_KEY`, and optionally `ANTHROPIC_API_KEY` and `SMTP_*`.
   - *(Render's free tier sleeps after inactivity; the first request after idle takes ~30–50s to wake.)*
3. **Frontend — Vercel (Free Hobby):**
   - Import `akashnls/SkillBridge`.
   - Root Directory: `frontend` | Framework: `Vite` | Build Command: `npm run build` | Output Directory: `dist`.
   - Set env var: `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
   - SPA deep-link rewrites are already configured in `frontend/vercel.json`.
4. **Admin Bootstrap on Atlas:**
   - Run `npm run create-admin` once locally with `MONGODB_URI` pointing to your Atlas connection string.

---

## 20. Security Considerations

- **Always set `JWT_SECRET` and `BADGE_SECRET_KEY` in production** — the code currently has hardcoded development fallback strings if those environment variables are omitted.
- **CORS is currently wide open (`origin: '*'`)** in `backend/src/server.ts`; restrict it to your deployed frontend domain before serving sensitive production traffic.
- **Rate limiting is not yet mounted** — `backend/src/middleware/rateLimit.middleware.ts` exists but needs to be applied to auth and write routes.
- **Demo Admin Placeholder:** `AdminLoginPage.tsx` still displays a "Fill Platform Admin Demo Account" button with `admin@skillbridge.org` / `admin123`, even though no admin account is seeded and `create-admin.ts` enforces a 12-character minimum password. Remove or disable that helper before public production use.
- **Never commit `.env`, API keys, or database credentials** — `.gitignore` excludes `.env*` local variants, `node_modules/`, and `dist/`.

---

## 21. Current Limitations & Future Enhancements

### Current Limitations
- No automated test suite (Jest/Vitest/Playwright) yet.
- `zod` is installed in `backend/package.json` but not wired into request validation middleware.
- `auth.controller.ts` contains `forgotPassword`, `resetPassword`, `logout`, and `adminLogin` methods that are not currently exposed in `api.routes.ts`.
- `frontend/src/services/api.ts` includes client methods for `/auth/biometric/*`, but backend WebAuthn endpoints are not implemented.
- Legacy UI files (`MockInterviewPage.tsx`, `MockInterviewRoom.tsx`, `CandidateInterviewPrepView.tsx`) remain in the repo even though `App.tsx` routes those paths to `CandidateMockInterviewView.tsx`.
- In-app messaging is REST-based (polling/reload on navigation) rather than WebSockets.
- Large single-file modules (`platform.controller.ts`, `CandidateMockInterviewView.tsx`, `CandidateProfileView.tsx`, `PostJobView.tsx`) and a single ~898 kB frontend bundle could be split further.
- Resume storage saves metadata/text in MongoDB rather than binary file uploads to object storage (S3/Cloudinary).
- `PROJECT_CONTEXT.md` reflects an earlier SQLite-era snapshot and should be considered historical.

### Planned / Future Enhancements
- Route-level `rateLimit` and `zod` schema validation across all endpoints.
- WebSocket / Socket.IO real-time messaging and notifications.
- Cloud object storage (S3/R2/Cloudinary) for PDF resume uploads and portfolio media.
- Automated unit, API integration, and E2E testing pipelines (GitHub Actions CI).
- Route-based code splitting (`React.lazy` + `Suspense`) to shrink initial JS bundle size.
- Full password reset email flow (wiring `forgotPassword` / `resetPassword` to Nodemailer).
- Semantic embedding-based job matching alongside the deterministic skill-fit engine.

---

## 22. Author & Repository

- **Author:** Akash SV
- **GitHub Profile:** [https://github.com/akashnls](https://github.com/akashnls)
- **Repository:** [https://github.com/akashnls/SkillBridge](https://github.com/akashnls/SkillBridge)

*Developed as an MCA academic & portfolio project. A formal open-source license can be added when ready for public distribution.*
