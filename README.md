# 🚀 SkillBridge — AI-Powered Job & Skill Matching Platform

> **SkillBridge is a full-stack career and recruitment platform that connects job seekers, employers, and administrators through skill-based assessment, job matching, career roadmaps, portfolios, and recruitment workflows.**

SkillBridge is designed to reduce the gap between **what candidates know and what employers need**. Instead of relying only on traditional resumes and academic qualifications, the platform focuses on **skills, assessments, projects, job fit, career development, and employability**.

---

## 📌 Project Overview

SkillBridge provides a unified platform for three major user groups:

* 👨‍💻 **Candidates / Job Seekers** — Build profiles, manage skills, take assessments, explore jobs, create portfolios, follow learning roadmaps, and apply for jobs.
* 🏢 **Employers / Recruiters** — Create job listings, review applicants, evaluate candidate profiles, and manage recruitment pipelines.
* 🛡️ **Administrators** — Manage platform data, users, jobs, skills, assessments, badges, and system-level activities.

The platform combines **skill assessment + job discovery + career development + recruitment management** into a single application.

---

## ✨ Key Features

### 👨‍💻 Candidate Features

* User registration and authentication
* Candidate profile management
* Skill management
* Skill assessments and quizzes
* Job exploration and search
* Job application workflow
* Job-fit explanations
* Personalized skill roadmaps
* Portfolio creation and editing
* Project-based candidate profiles
* Mock interview experience
* Digital skill badges
* Public badge verification
* Candidate dashboard
* Application tracking

---

### 🏢 Employer & Recruiter Features

* Employer registration and authentication
* Employer dashboard
* Job posting and management
* Candidate discovery
* Applicant management
* Applicant pipeline / ATS
* Candidate profile review
* Skill-based candidate evaluation
* Application status management
* Recruitment workflow management
* Employer notifications

---

### 🛡️ Admin Features

* Admin dashboard
* Platform management
* User management
* Job management
* Skill management
* Assessment management
* Badge management
* Platform statistics
* Audit logging
* Administrative controls

---

### 🎯 Skill Assessment

Candidates can evaluate their knowledge through structured assessments.

The assessment system supports:

* Skill-based quizzes
* Question management
* Score calculation
* Assessment results
* Candidate skill evaluation
* Assessment history

---

### 🧭 Skill Roadmaps

SkillBridge helps candidates move from their current skill level toward their target career.

A typical development path can include:

```text
Current Skills
      ↓
Skill Gap Identification
      ↓
Learning / Improvement
      ↓
Assessment
      ↓
Portfolio / Project
      ↓
Job Application
```

---

### 💼 Job Matching & Job Fit

SkillBridge focuses on matching candidates with opportunities based on their skills and qualifications.

Candidates can:

* Explore available jobs
* View job requirements
* Compare their skills with job requirements
* Understand job-fit information
* Apply for suitable positions

Employers can evaluate applicants through their profiles, skills, assessments, and application information.

---

### 📁 Portfolio System

Candidates can showcase practical experience through project-based portfolios.

Portfolio information can include:

* Project title
* Project description
* Technologies used
* Skills demonstrated
* Project links
* Supporting information

This allows candidates to demonstrate **what they can build**, rather than relying only on a traditional resume.

---

### 🏆 Digital Skill Badges

SkillBridge includes a digital badge system for demonstrating verified skills.

Candidates can earn badges based on completed assessments or platform activities.

The platform also provides a **public verification page**, allowing a badge to be checked without requiring a user to log in.

Example:

```text
/verify/<badge-id>
```

---

### 🎤 Mock Interview

The platform provides a mock interview experience to help candidates prepare for recruitment.

Candidates can practice:

* Interview questions
* Technical questions
* Behavioral questions
* Interview responses
* Interview preparation

---

### 📧 Email & Notification Services

The updated backend includes dedicated services for:

* Email communication
* Application-related notifications
* Platform notifications
* Recruiter/candidate communication workflows

Email functionality is implemented using **Nodemailer**.

---

### 🔐 Security

SkillBridge includes several backend security mechanisms, including:

* Password hashing with bcrypt
* JWT-based authentication
* Role-based access control
* Request validation
* Rate limiting
* Audit logging
* Environment-based configuration
* Secure API middleware

The backend uses dedicated middleware for security and request protection.

---

## 🛠️ Technology Stack

### Frontend

* **React 19**
* **TypeScript**
* **Vite**
* **Tailwind CSS**
* **Axios**
* **Lucide React**
* **Canvas Confetti**

The frontend is organized into reusable components, pages, contexts, and supporting utilities.

### Backend

* **Node.js**
* **Express 5**
* **TypeScript**
* **SQLite**
* **better-sqlite3**
* **JWT**
* **bcryptjs**
* **Zod**
* **Nodemailer**
* **CORS**
* **dotenv**
* **UUID**
* **tsx**

The backend provides development, build, start, and database-seeding scripts.

### Database

**SQLite** is used as the application's relational database through `better-sqlite3`. The backend initializes and seeds the database when the server starts.

---

## 🏗️ Project Architecture

```text
SkillBridge/
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── application.controller.ts
│   │   │   ├── assessment.controller.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── job.controller.ts
│   │   │   └── platform.controller.ts
│   │   │
│   │   ├── db/
│   │   │   └── database.ts
│   │   │
│   │   ├── middleware/
│   │   │   ├── audit.middleware.ts
│   │   │   └── rateLimit.middleware.ts
│   │   │
│   │   ├── services/
│   │   │   ├── email.service.ts
│   │   │   └── notify.service.ts
│   │   │
│   │   ├── routes/
│   │   └── server.ts
│   │
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── App.tsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── package-lock.json
│
├── package.json
├── .gitignore
└── README.md
```

---

# 🚀 Getting Started

## Prerequisites

Make sure the following are installed:

* **Node.js 18+**
* **npm 9+**
* Git

Check your versions:

```bash
node --version
npm --version
git --version
```

---

## 1. Clone the Repository

```bash
git clone https://github.com/akashnls/SkillBridge.git
cd SkillBridge
```

---

## 2. Install Backend Dependencies

```bash
cd backend
npm install
```

Start the backend:

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

Health-check endpoint:

```text
http://localhost:5000/api/health
```

The backend initializes the SQLite database and seeds initial data when the server starts.

---

## 3. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

Start the frontend:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

---

# 🔄 Running Frontend & Backend

You need two terminals during development.

### Terminal 1 — Backend

```bash
cd SkillBridge/backend
npm run dev
```

### Terminal 2 — Frontend

```bash
cd SkillBridge/frontend
npm run dev
```

---

# 📦 Available Backend Commands

Inside `backend`:

```bash
npm run dev
```

Starts the development server.

```bash
npm run build
```

Builds the TypeScript backend.

```bash
npm start
```

Starts the compiled backend.

```bash
npm run seed
```

Seeds the database.

These commands are defined in the current backend `package.json`.

---

# 📦 Available Frontend Commands

Inside `frontend`:

```bash
npm run dev
```

Starts the Vite development server.

```bash
npm run build
```

Creates the production frontend build.

```bash
npm run lint
```

Runs the frontend linter.

```bash
npm run preview
```

Previews the production build locally.

---

# 🔑 Environment Configuration

Create an environment file inside the backend directory:

```text
backend/.env
```

Example:

```env
PORT=5000
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

If email functionality is enabled, configure the required SMTP settings according to your email provider.

> **Never commit real passwords, API keys, JWT secrets, SMTP credentials, or other sensitive information to GitHub.**

---

# 🔌 API

The backend exposes REST APIs through the Express server.

Main API areas include:

```text
/api/auth
/api/jobs
/api/applications
/api/assessments
/api/platform
```

The backend also provides:

```text
GET /api/health
```

for checking whether the API server is running.

---

# 👥 User Roles

| Role            | Main Responsibilities                                                |
| --------------- | -------------------------------------------------------------------- |
| 👨‍💻 Candidate | Profile, skills, assessments, jobs, applications, portfolio, roadmap |
| 🏢 Employer     | Jobs, candidates, applications, recruitment pipeline                 |
| 🛡️ Admin       | Platform administration, users, jobs, skills, assessments            |

---

# 🔄 Main User Workflow

```text
                    SkillBridge
                        │
          ┌─────────────┼─────────────┐
          ↓             ↓             ↓
      Candidate      Employer       Admin
          │             │             │
          ↓             ↓             ↓
     Build Profile   Post Jobs    Manage Platform
          │             │
          ↓             ↓
      Add Skills    Review Candidates
          │             │
          ↓             ↓
     Take Assessment → Applications
          │             │
          ↓             ↓
     Skill Analysis → ATS Pipeline
          │
          ↓
      Roadmap
          │
          ↓
      Portfolio
          │
          ↓
     Job Application
```

---

# 🎯 Project Goals

SkillBridge aims to:

* Reduce skill mismatch between candidates and employers
* Make recruitment more skill-focused
* Help candidates identify areas for improvement
* Provide structured career development
* Encourage project-based portfolios
* Improve interview preparation
* Simplify employer candidate management
* Provide a centralized recruitment ecosystem

---

# 🔮 Future Improvements

Potential future enhancements include:

* AI-powered resume analysis
* Advanced semantic job matching
* Real-time chat between candidates and recruiters
* Video interview integration
* Advanced analytics and reporting
* Production email infrastructure
* Cloud database deployment
* Cloud storage for resumes and portfolios
* Mobile application
* Production deployment
* Automated testing and CI/CD
* Advanced recommendation engine

---

# 📊 Current Project Status

**Status:** 🚧 Active Development

SkillBridge currently provides a functional full-stack foundation containing:

* React frontend
* Express/TypeScript backend
* SQLite database
* Authentication
* Candidate workflows
* Employer workflows
* Admin dashboard
* Assessments
* Job management
* Applications
* Portfolios
* Roadmaps
* Digital badges
* Mock interview functionality
* ATS-style applicant pipeline
* Email and notification services
* Security middleware
* Rate limiting
* Audit logging

---

# 👨‍💻 Author

**Akash SV**

GitHub:
https://github.com/akashnls

Project:
https://github.com/akashnls/SkillBridge

---

# 📄 License

This project is currently developed as an academic / portfolio project.

License terms can be added when the project is prepared for public open-source distribution.
