# SkillBridge — Complete Project Context for AI Planning

> **Purpose of this document:** This is a comprehensive technical overview of the SkillBridge project. Copy-paste this to any AI assistant for planning, debugging, feature development, or architectural discussions.

---

## 1. Project Summary

**SkillBridge** is a full-stack AI-powered job and skill matching platform that connects **job seekers (candidates)**, **employers (recruiters)**, and **administrators**. It focuses on **skill-based assessment, job matching, career roadmaps, portfolios, mock interviews, and recruitment workflows** rather than traditional resume-only hiring.

**Status:** 🚧 Active Development (Academic/Portfolio Project)
**Author:** Akash SV — [github.com/akashnls](https://github.com/akashnls)
**Repo:** [github.com/akashnls/SkillBridge](https://github.com/akashnls/SkillBridge)

---

## 2. Technology Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.8 | UI framework |
| TypeScript | ~6.0.2 | Type safety |
| Vite | 8.2.2 | Build tool & dev server |
| Tailwind CSS | 4.3.3 | Styling (via `@tailwindcss/vite` plugin) |
| Axios | 1.20.0 | HTTP client |
| Lucide React | 1.35.0 | Icons |
| Canvas Confetti | 1.9.4 | Celebration animations |
| clsx + tailwind-merge | latest | Conditional class utilities |
| oxlint | 1.79.0 | Linter |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Node.js | 26.4+ | Runtime |
| Express | 5.2.1 | Web framework |
| TypeScript | 5.7.3 | Type safety |
| SQLite (better-sqlite3) | 13.0.3 | Database |
| JWT (jsonwebtoken) | 9.0.3 | Authentication |
| bcryptjs | 3.0.3 | Password hashing |
| Zod | 4.5.2 | Request validation |
| Nodemailer | 10.0.0 | Email service |
| UUID | 14.0.2 | ID generation |
| tsx | 4.23.12 | TypeScript execution (dev) |
| dotenvx/dotenv | 17.4.2 | Environment variables |

### Database
- **SQLite** via `better-sqlite3` with WAL mode enabled
- Database file: `backend/data/skillbridge.db`
- Auto-initialized and seeded on server start

---

## 3. Project Architecture & File Structure

```
SkillBridge/
├── package.json                          # Root workspace scripts
├── README.md
├── .gitignore
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env                              # Environment config (PORT, SMTP settings)
│   ├── data/
│   │   └── skillbridge.db                # SQLite database file
│   ├── dist/                             # Compiled JS output
│   └── src/
│       ├── server.ts                     # Express app entry point
│       ├── controllers/
│       │   ├── admin.controller.ts       # Admin audit logs & skills taxonomy
│       │   ├── application.controller.ts # Job applications (apply, list, update status)
│       │   ├── assessment.controller.ts  # Skill assessments & badge verification
│       │   ├── auth.controller.ts        # Register, login, profile, biometric auth
│       │   ├── candidateProfile.controller.ts  # Full candidate workspace CRUD
│       │   ├── interview.controller.ts   # Legacy interview Q&A
│       │   ├── job.controller.ts         # Job CRUD & listing
│       │   ├── match.controller.ts       # Job-fit explanations & recommendations
│       │   ├── mockInterview.controller.ts  # AI mock interview engine
│       │   ├── platform.controller.ts    # Mega-controller: recruiter, admin, notifications, messaging, reports (75KB)
│       │   ├── portfolio.controller.ts   # Portfolio CRUD
│       │   └── roadmap.controller.ts     # Skill gap roadmap generation
│       ├── db/
│       │   ├── database.ts              # Schema definition & migrations
│       │   └── seed.ts                  # Seed data (users, jobs, assessments, etc.)
│       ├── middleware/
│       │   ├── auth.middleware.ts        # JWT auth + role-based access control
│       │   ├── audit.middleware.ts       # Audit logging middleware
│       │   └── rateLimit.middleware.ts   # Rate limiting
│       ├── services/
│       │   ├── ai.service.ts            # AI-related service logic
│       │   ├── email.service.ts         # Nodemailer email service
│       │   ├── matching.service.ts      # Deterministic skill matching algorithm
│       │   ├── mockInterviewAI.service.ts  # AI mock interview logic
│       │   └── notify.service.ts        # In-app notification service
│       └── routes/
│           └── api.routes.ts            # All API route definitions
│
└── frontend/
    ├── package.json
    ├── vite.config.ts                   # Vite config (port 3000, proxy /api → backend)
    ├── index.html
    ├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
    ├── public/
    └── src/
        ├── main.tsx                     # React entry point
        ├── App.tsx                      # Main app with custom routing (no react-router)
        ├── App.css                      # App-level styles
        ├── index.css                    # Global Tailwind CSS imports
        ├── assets/
        │   └── hero.png                # Landing page hero image
        ├── types/
        │   └── index.ts                # All TypeScript interfaces & types (577 lines)
        ├── services/
        │   └── api.ts                  # Axios-based API client with all endpoint functions
        ├── context/
        │   ├── AuthContext.tsx          # Auth state, login/register/logout, token management
        │   ├── LanguageContext.tsx      # i18n language switching
        │   └── RouterContext.tsx        # Custom hash-based router (no react-router-dom)
        ├── i18n/
        │   └── translations.ts         # Multi-language translations (en, hi, ta, kn, ml)
        ├── components/
        │   ├── Navbar.tsx              # Top navigation bar
        │   ├── Footer.tsx              # Footer
        │   ├── SkillBridgeLogo.tsx     # Brand logo component
        │   ├── JobCard.tsx             # Job listing card
        │   ├── AssessmentQuiz.tsx      # Quiz-taking component
        │   ├── JobFitExplanationModal.tsx  # Job-fit analysis modal
        │   ├── MockInterviewRoom.tsx   # Interview room UI
        │   ├── PortfolioEditor.tsx     # Portfolio project editor
        │   ├── SkillRoadmapView.tsx    # Roadmap visualization
        │   ├── VerifiableBadgeCard.tsx # Digital badge display
        │   └── ApplicantPipelineATS.tsx  # ATS pipeline board
        ├── pages/
        │   ├── LandingPage.tsx         # Public landing page
        │   ├── LoginPage.tsx           # Login form
        │   ├── RegisterPage.tsx        # Registration form
        │   ├── JobsExplorerPage.tsx    # Public job explorer
        │   ├── SkillAssessmentsPage.tsx  # Assessment catalog
        │   ├── RoadmapPage.tsx         # Roadmap generation page
        │   ├── MockInterviewPage.tsx   # Mock interview entry
        │   ├── PortfolioPage.tsx       # Portfolio entry
        │   ├── CandidateDashboard.tsx  # Legacy candidate dashboard
        │   ├── EmployerDashboard.tsx   # Legacy employer dashboard
        │   ├── AdminDashboard.tsx      # Legacy admin dashboard
        │   ├── PublicBadgeVerifyPage.tsx  # Public badge verification
        │   ├── candidate/             # Candidate workspace (17 views)
        │   │   ├── CandidateLayout.tsx
        │   │   ├── CandidateDashboardView.tsx
        │   │   ├── CandidateProfileView.tsx
        │   │   ├── CandidateSkillsView.tsx
        │   │   ├── CandidateAssessmentsView.tsx
        │   │   ├── CandidateCareerRoadmapView.tsx
        │   │   ├── CandidateJobsView.tsx
        │   │   ├── CandidateJobDetailView.tsx
        │   │   ├── CandidateApplicationsView.tsx
        │   │   ├── CandidateSavedJobsView.tsx
        │   │   ├── CandidatePortfolioView.tsx
        │   │   ├── CandidateResumeView.tsx
        │   │   ├── CandidateInterviewPrepView.tsx
        │   │   ├── CandidateMockInterviewView.tsx (43KB — largest component)
        │   │   ├── CandidateInterviewsView.tsx
        │   │   ├── CandidateNotificationsView.tsx
        │   │   └── CandidateSettingsView.tsx
        │   ├── recruiter/             # Recruiter workspace (13 views)
        │   │   ├── RecruiterLayout.tsx
        │   │   ├── RecruiterDashboardView.tsx
        │   │   ├── CompanyProfileView.tsx
        │   │   ├── PostJobView.tsx (32KB — complex form)
        │   │   ├── MyJobsView.tsx
        │   │   ├── RecruiterApplicationsView.tsx
        │   │   ├── CandidateSearchView.tsx
        │   │   ├── CandidateProfileDetailView.tsx
        │   │   ├── ShortlistedCandidatesView.tsx
        │   │   ├── InterviewManagementView.tsx
        │   │   ├── RecruiterMessagingView.tsx
        │   │   ├── RecruiterNotificationsView.tsx
        │   │   └── RecruiterSettingsView.tsx
        │   └── admin/                 # Admin portal (15 views)
        │       ├── AdminLayout.tsx
        │       ├── AdminLoginPage.tsx
        │       ├── AdminDashboardView.tsx
        │       ├── AdminUsersView.tsx
        │       ├── AdminRecruitersView.tsx
        │       ├── AdminCompaniesView.tsx
        │       ├── AdminJobsModerationView.tsx
        │       ├── AdminApplicationsView.tsx
        │       ├── AdminSkillsView.tsx
        │       ├── AdminAssessmentsView.tsx
        │       ├── AdminBadgesView.tsx
        │       ├── AdminReportsView.tsx
        │       ├── AdminAnalyticsView.tsx
        │       ├── AdminActivityLogsView.tsx
        │       └── AdminSettingsView.tsx
```

---

## 4. Database Schema (SQLite)

### Core Tables

| Table | Purpose | Key Columns |
|---|---|---|
| `users` | All users (candidates, employers, admins) | id, name, email, password_hash, role (`job_seeker`/`employer`/`admin`), status, biometric fields |
| `profiles` | Candidate profile details | user_id (FK→users), headline, bio, location, skills (JSON), experience_years, education, education_entries (JSON), experience_entries (JSON), certifications (JSON), achievements (JSON), soft_skills (JSON), internships (JSON), privacy_settings, job_preferences, notification_prefs |
| `companies` | Employer company info | id, user_id (FK→users), name, industry, website, description, location, company_size, founded_year, verification_status, benefits (JSON), social_links (JSON) |
| `jobs` | Job listings | id, employer_id (FK→users), company_name, title, description, location, job_type, experience_level, salary_range, required_skills (JSON with weights), preferred_skills (JSON), status, work_mode, moderation_status, views_count |
| `skills_taxonomy` | Platform-wide skill catalog | id, name, category, description, synonyms (JSON), difficulty_level, aliases, is_active |

### Assessment & Credentials

| Table | Purpose | Key Columns |
|---|---|---|
| `assessments` | Skill assessment definitions | id, skill_name, title, category, duration_minutes, pass_percentage, questions (JSON) |
| `assessment_attempts` | User assessment submissions | id, assessment_id, user_id, score_percentage, passed, skill_level, time_taken_seconds |
| `badges` | Earned digital credentials | id, badge_code, user_id, skill_name, assessment_id, score_percentage, level, verification_hash, status |
| `badge_templates` | Badge template definitions | id, name, skill_name, level, description, criteria, icon, is_active |

### Application & Recruitment Pipeline

| Table | Purpose | Key Columns |
|---|---|---|
| `applications` | Job applications | id, job_id, user_id, fit_score, fit_score_breakdown (JSON), status (`Applied`→`Under Review`→`Shortlisted`→`Interviewing`→`Offered`/`Rejected`), cover_letter |
| `application_events` | Application status timeline | id, application_id, status, actor_id, note, created_at |
| `scheduled_interviews` | Recruiter-scheduled interviews | id, application_id, job_id, candidate_id, recruiter_id, date, time, type, meeting_link, location, status |
| `candidate_skills` | Individual candidate skills | id, user_id, skill_name, category, proficiency (`Beginner`/`Intermediate`/`Advanced`/`Expert`), is_verified, source |
| `saved_jobs` | Candidate bookmarked jobs | user_id, job_id |

### Career Development

| Table | Purpose | Key Columns |
|---|---|---|
| `roadmaps` | Skill-gap career roadmaps | id, user_id, target_role, target_job_id, overall_progress, stages (JSON with 4 stages), ai_coaching_advice |
| `portfolios` | Non-traditional portfolio projects | id, user_id, title, description, problem_solved, skills_used (JSON), github_url, live_demo_url |
| `mock_interviews` | AI mock interview sessions | id, user_id, target_role, difficulty, overall_score, feedback (JSON), conversation_log (JSON), interview_type, status, category_scores (JSON) |
| `resumes` | Uploaded resumes | id, user_id, file_name, content_text, is_primary, score, suggestions |
| `interview_prep_progress` | Interview preparation tracking | user_id, question_id, category, is_completed, notes |

### Platform & Communication

| Table | Purpose | Key Columns |
|---|---|---|
| `notifications` | In-app notifications | id, user_id, type, title, body, link, is_read |
| `conversations` | Messaging threads | id, participant_a, participant_b, last_message_at |
| `messages` | Individual messages | id, conversation_id, sender_id, body |
| `reports` | User-submitted reports | id, reporter_id, target_type, target_id, reason, status, admin_note |
| `audit_logs` | Admin audit trail | id, user_id, action, category, ip_address, details (JSON) |
| `candidate_settings` | Candidate preferences | user_id, job_preferences (JSON), notification_preferences (JSON), privacy_preferences (JSON) |
| `password_resets` | Password reset tokens | id, user_id, token_hash, expires_at, used |
| `platform_settings` | Admin platform settings | key, value (e.g., job_approval_required, feature_messaging) |

---

## 5. API Endpoints (All under `/api/`)

### Authentication (`/api/auth/`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Register new user |
| POST | `/auth/login` | No | Login with email/password |
| GET | `/auth/me` | JWT | Get current user profile |
| PUT | `/auth/profile` | JWT | Update user profile |
| POST | `/auth/biometric/register` | JWT | Register biometric credential |
| POST | `/auth/biometric/login` | No | Login with biometric |

### Jobs & Matching
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/jobs` | Optional | Any | List all jobs (fit scores if authenticated) |
| GET | `/jobs/:id` | Optional | Any | Get job details |
| POST | `/jobs` | JWT | employer/admin | Create a job |
| GET | `/jobs/recommendations` | JWT | Any | Get recommended jobs |
| GET | `/jobs/:jobId/match-explanation` | JWT | Any | Get job-fit explanation |
| GET | `/employer/my-jobs` | JWT | employer/admin | Get employer's posted jobs |

### Assessments & Badges
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/assessments` | No | List all assessments |
| GET | `/assessments/:id` | JWT | Get assessment with questions |
| POST | `/assessments/:id/submit` | JWT | Submit assessment answers |
| GET | `/badges/my` | JWT | Get earned badges |
| GET | `/badges/verify/:badgeCode` | No | Public badge verification |

### Skill Roadmaps
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/roadmap/generate` | JWT | Generate personalized roadmap |
| GET | `/roadmap/my` | JWT | Get user's roadmaps |
| PUT | `/roadmap/:id/step` | JWT | Toggle roadmap step completion |

### Mock Interviews (AI Engine)
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| POST | `/mock-interview/start` | JWT | job_seeker/admin | Start new interview session |
| POST | `/mock-interview/:id/answer` | JWT | job_seeker/admin | Submit answer to question |
| POST | `/mock-interview/:id/complete` | JWT | job_seeker/admin | Complete interview & get results |
| GET | `/mock-interview/history` | JWT | job_seeker/admin | Get interview history |
| GET | `/mock-interview/:id` | JWT | Any | Get specific session |
| DELETE | `/mock-interview/:id` | JWT | job_seeker/admin | Delete session |

### Legacy Interview
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/interview/questions` | JWT | Get interview questions |
| POST | `/interview/evaluate` | JWT | Evaluate response |
| POST | `/interview/save` | JWT | Save session |
| GET | `/interview/history` | JWT | Get history |

### Portfolio
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/portfolio/my` | JWT | Get own portfolios |
| GET | `/portfolio/user/:userId` | JWT | Get user's portfolios |
| POST | `/portfolio` | JWT | Create portfolio project |
| DELETE | `/portfolio/:id` | JWT | Delete portfolio project |

### Applications & ATS Pipeline
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| POST | `/applications/apply` | JWT | job_seeker | Apply to a job |
| GET | `/applications/my` | JWT | job_seeker | Get candidate's applications |
| GET | `/applications/job/:jobId` | JWT | employer/admin | Get job's applicants |
| PUT | `/applications/:id/status` | JWT | employer/admin | Update application status |
| GET | `/applications/:id/timeline` | JWT | Any | Get application event timeline |
| POST | `/applications/:id/withdraw` | JWT | job_seeker | Withdraw application |

### Candidate Workspace (`/api/candidate/`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/candidate/dashboard` | JWT | Dashboard data (stats, recommendations) |
| GET/PUT | `/candidate/profile` | JWT | Get/update detailed profile |
| GET/POST/PUT/DELETE | `/candidate/skills[/:id]` | JWT | Manage skills & proficiency |
| GET/POST/DELETE | `/candidate/saved-jobs[/:jobId]` | JWT | Save/unsave jobs |
| GET/POST/PUT/DELETE | `/candidate/resumes[/:id]` | JWT | Resume management |
| GET/PUT | `/candidate/settings` | JWT | Candidate preferences |
| GET/POST | `/candidate/interview-prep/*` | JWT | Interview preparation tracking |

### Recruiter Workspace (`/api/recruiter/`)
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/recruiter/dashboard` | JWT | employer | Dashboard stats |
| GET/PUT | `/recruiter/company` | JWT | employer | Company profile |
| GET/POST/PUT/DELETE | `/recruiter/jobs[/:id]` | JWT | employer | Job management |
| PUT | `/recruiter/jobs/:id/status` | JWT | employer | Open/close job |
| GET | `/recruiter/applications` | JWT | employer | All applications |
| GET | `/recruiter/candidates[/:id]` | JWT | employer | Search & view candidates |
| POST/GET | `/recruiter/shortlist[ed]` | JWT | employer | Shortlist candidates |
| POST/GET/PUT | `/recruiter/interviews[/:id]` | JWT | employer | Interview scheduling |
| GET/POST | `/recruiter/conversations`, `/messages[/:id]` | JWT | employer/job_seeker | Messaging |

### Admin Portal (`/api/admin/`)
| Method | Endpoint | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/admin/dashboard` | JWT | admin | Platform-wide statistics |
| GET/PUT/DELETE | `/admin/users[/:id]` | JWT | admin | User management |
| GET | `/admin/recruiters` | JWT | admin | Recruiter list |
| GET/PUT | `/admin/companies[/:id/verify]` | JWT | admin | Company verification |
| GET/PUT | `/admin/jobs[/:id/moderate]` | JWT | admin | Job moderation |
| GET | `/admin/applications` | JWT | admin | All applications |
| GET/POST/PUT/DELETE | `/admin/skills[/:id]` | JWT | admin | Skills taxonomy CRUD |
| GET/POST/DELETE | `/admin/assessments[/:id]` | JWT | admin | Assessment management |
| GET/POST/DELETE | `/admin/badges[/:id]` | JWT | admin | Badge template management |
| GET/PUT | `/admin/reports[/:id]` | JWT | admin | Report resolution |
| GET | `/admin/analytics` | JWT | admin | Platform analytics |
| GET | `/admin/audit-logs` | JWT | admin | Audit trail |
| GET/PUT | `/admin/settings` | JWT | admin | Platform settings |

### Notifications & Misc
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/notifications` | JWT | Get user notifications |
| PUT | `/notifications/:id/read` | JWT | Mark notification read |
| PUT | `/notifications/read-all` | JWT | Mark all read |
| POST | `/reports` | JWT | Submit a report |
| GET/POST | `/skills/taxonomy` | Optional | Skills taxonomy |

---

## 6. Frontend Routing (Hash-based, Custom Router)

The app uses a **custom hash-based router** (`RouterContext.tsx`) — no `react-router-dom`.

### Public Routes
| Route | Page |
|---|---|
| `/` or `/home` | Landing Page |
| `/jobs` | Jobs Explorer |
| `/jobs/:jobId` | Job Detail |
| `/assessments` | Skill Assessments Catalog |
| `/login` | Login |
| `/register` | Register |
| `/verify/:badgeCode` | Public Badge Verification |

### Candidate Routes (requires `job_seeker` role)
| Route | View |
|---|---|
| `/candidate/dashboard` | Dashboard (stats, recommendations, badges) |
| `/candidate/profile` | Profile editor (education, experience, skills) |
| `/candidate/skills` | Skills management with proficiency levels |
| `/candidate/assessments` | Take assessments & view history |
| `/candidate/roadmap` | Career roadmap builder |
| `/candidate/jobs` | Job search & browse |
| `/candidate/jobs/:jobId` | Job detail with fit explanation |
| `/candidate/applications` | Application tracker |
| `/candidate/saved-jobs` | Bookmarked jobs |
| `/candidate/portfolio` | Portfolio project manager |
| `/candidate/resumes` | Resume upload & management |
| `/candidate/interview-prep` | Interview preparation checklist |
| `/candidate/mock-interview` | AI mock interview simulator |
| `/candidate/interviews` | Scheduled interviews |
| `/candidate/notifications` | Notification center |
| `/candidate/settings` | Job preferences, privacy, notifications |

### Recruiter Routes (requires `employer` role)
| Route | View |
|---|---|
| `/recruiter/dashboard` | Dashboard (stats, pipeline, performance) |
| `/recruiter/company` | Company profile editor |
| `/recruiter/jobs` | My posted jobs |
| `/recruiter/jobs/create` | Post new job |
| `/recruiter/jobs/edit/:id` | Edit existing job |
| `/recruiter/applications` | All applications with ATS pipeline |
| `/recruiter/candidates` | Candidate search |
| `/recruiter/candidates/:id` | Candidate detail view |
| `/recruiter/shortlisted` | Shortlisted candidates |
| `/recruiter/interviews` | Interview scheduler |
| `/recruiter/messages` | Messaging |
| `/recruiter/notifications` | Notifications |
| `/recruiter/settings` | Account settings |

### Admin Routes (requires `admin` role)
| Route | View |
|---|---|
| `/admin/login` | Admin login |
| `/admin/dashboard` | Platform-wide stats & funnel |
| `/admin/users` | User management (activate/suspend/delete) |
| `/admin/recruiters` | Recruiter list |
| `/admin/companies` | Company verification |
| `/admin/jobs` | Job moderation (approve/reject) |
| `/admin/applications` | Application overview |
| `/admin/skills` | Skills taxonomy CRUD |
| `/admin/assessments` | Assessment management |
| `/admin/badges` | Badge template management |
| `/admin/reports` | User reports & resolution |
| `/admin/analytics` | Platform analytics |
| `/admin/activity-logs` | Audit trail viewer |
| `/admin/settings` | Platform feature toggles |

---

## 7. Authentication & Security

- **JWT-based auth** with 7-day token expiry
- **Role-based access control** with 3 roles: `job_seeker`, `employer`, `admin`
- **Password hashing** with bcryptjs
- **Biometric auth support** (WebAuthn-style credential registration)
- **Rate limiting** middleware
- **Audit logging** middleware for admin-tracked actions
- **CORS** configured for all origins (`*`)
- Token stored in `localStorage` as `skillbridge_token`

---

## 8. Key Business Logic

### Skill Matching Algorithm (`matching.service.ts`)
- Deterministic scoring: required skills (weighted), preferred skills, experience, education, location
- Badges boost score (verified skills bonus)
- Portfolio evidence matching
- Generates `fit_score` and `fit_score_breakdown` on application

### Application Pipeline States
```
Applied → Under Review → Shortlisted → Interviewing → Offered / Rejected
```

### Mock Interview AI (`mockInterviewAI.service.ts`)
- Generates role-specific interview questions
- Evaluates answers on: technical knowledge, communication, problem-solving, relevance, confidence
- Produces overall score + category breakdowns + recommendations

### Roadmap Generation (`roadmap.controller.ts`)
- 4-stage career development path:
  1. Skill Gap Identification
  2. Learning/Improvement
  3. Assessment/Verification
  4. Job Application

---

## 9. Internationalization (i18n)

Supported languages: **English (en)**, **Hindi (hi)**, **Tamil (ta)**, **Kannada (kn)**, **Malayalam (ml)**

Translations defined in `frontend/src/i18n/translations.ts` (36KB file).

---

## 10. User Roles & Seeded Data

### Default Seeded Users (from `seed.ts`)
The database seeds demo users, jobs, assessments, and skills on first run. Users have pre-hashed passwords for demo purposes.

### User Roles
| Role | Internal Value | Access |
|---|---|---|
| Job Seeker / Candidate | `job_seeker` | Candidate workspace, public pages |
| Employer / Recruiter | `employer` | Recruiter workspace |
| Admin | `admin` | Admin portal, full platform access |

---

## 11. Running the Project

### Prerequisites
- Node.js 18+, npm 9+

### Commands (from root)
```bash
# Install dependencies
cd backend && npm install
cd frontend && npm install

# Start backend (default port 5001 on macOS, 5000 on Windows)
npm run dev:backend

# Start frontend (port 3000)
npm run dev:frontend

# Seed database
npm run seed

# Build
npm run build
```

### Environment Variables (`backend/.env`)
```env
PORT=5001                      # Backend port (5001 for macOS, 5000 for Windows)
SMTP_HOST=smtp.gmail.com       # Email service
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM_NAME=SkillBridge
SMTP_FROM_EMAIL=noreply@skillbridge.com
```

### Vite Dev Server Proxy
Frontend proxies `/api/*` requests to the backend:
```ts
// frontend/vite.config.ts
proxy: {
  '/api': {
    target: 'http://localhost:5001',
    changeOrigin: true
  }
}
```

---

## 12. Key Architectural Notes

1. **No React Router** — Uses a custom hash-based router (`RouterContext.tsx`). Navigation via `navigate('/path')` and `useRouter()` hook.
2. **No ORM** — Direct SQL queries via `better-sqlite3`'s synchronous API.
3. **Single routes file** — All 170+ API routes in one `api.routes.ts`.
4. **Mega-controller pattern** — `platform.controller.ts` (75KB) handles recruiter workspace, admin portal, messaging, notifications, reporting. This is a refactoring candidate.
5. **JSON-in-SQLite** — Complex data (skills, questions, breakdowns) stored as JSON strings in TEXT columns.
6. **Schema migrations** — Handled via `migrateSchema()` function using `ALTER TABLE ADD COLUMN IF NOT EXISTS` pattern.
7. **Cross-platform** — Developed on both macOS and Windows. Port 5000 conflicts with AirPlay on macOS (use 5001).
8. **Frontend API client** — Single `api.ts` file with all Axios functions organized by domain.

---

## 13. Notable File Sizes (Complexity Indicators)

| File | Size | Notes |
|---|---|---|
| `platform.controller.ts` | 75KB | Largest backend file, handles many domains |
| `CandidateMockInterviewView.tsx` | 43KB | Complex interview UI |
| `CandidateProfileView.tsx` | 39KB | Rich profile editor |
| `i18n/translations.ts` | 36KB | 5-language translation strings |
| `PostJobView.tsx` | 33KB | Complex job posting form |
| `mockInterviewAI.service.ts` | 29KB | AI interview engine |
| `seed.ts` | 28KB | Database seed data |
| `RecruiterApplicationsView.tsx` | 27KB | ATS pipeline view |
| `candidateProfile.controller.ts` | 26KB | Candidate workspace API |
| `api.ts` (frontend) | 19KB | All API client functions |
