import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_DIR = path.resolve(__dirname, '../../data');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const DB_PATH = path.join(DB_DIR, 'skillbridge.db');
export const db = new Database(DB_PATH);

// Enable WAL mode for high concurrency & performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('job_seeker', 'employer', 'admin')),
      avatar_url TEXT,
      biometric_enabled INTEGER DEFAULT 0,
      biometric_credential_id TEXT,
      biometric_public_key TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY,
      headline TEXT,
      bio TEXT,
      location TEXT,
      skills TEXT DEFAULT '[]', -- JSON array of strings
      experience_years REAL DEFAULT 0,
      education TEXT,
      preferred_language TEXT DEFAULT 'en',
      resume_text TEXT,
      github_url TEXT,
      linkedin_url TEXT,
      portfolio_website TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS companies (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      industry TEXT NOT NULL,
      website TEXT,
      description TEXT,
      location TEXT,
      logo_url TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS skills_taxonomy (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      synonyms TEXT DEFAULT '[]', -- JSON array
      difficulty_level TEXT DEFAULT 'Intermediate'
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id TEXT PRIMARY KEY,
      employer_id TEXT NOT NULL,
      company_name TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      job_type TEXT NOT NULL,
      experience_level TEXT NOT NULL,
      salary_range TEXT NOT NULL,
      required_skills TEXT NOT NULL, -- JSON array of { skill: string, weight: number }
      preferred_skills TEXT DEFAULT '[]', -- JSON array of strings
      status TEXT DEFAULT 'open',
      created_at TEXT NOT NULL,
      FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assessments (
      id TEXT PRIMARY KEY,
      skill_name TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      pass_percentage INTEGER DEFAULT 70,
      questions TEXT NOT NULL -- JSON array of { id, question, options: string[], correct_index: number, explanation: string }
    );

    CREATE TABLE IF NOT EXISTS badges (
      id TEXT PRIMARY KEY,
      badge_code TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL,
      skill_name TEXT NOT NULL,
      assessment_id TEXT NOT NULL,
      score_percentage REAL NOT NULL,
      level TEXT NOT NULL,
      issued_at TEXT NOT NULL,
      verification_hash TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS portfolios (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      problem_solved TEXT,
      skills_used TEXT NOT NULL, -- JSON array
      github_url TEXT,
      live_demo_url TEXT,
      screenshot_url TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      job_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      fit_score REAL NOT NULL,
      fit_score_breakdown TEXT NOT NULL, -- JSON object
      status TEXT DEFAULT 'Applied' CHECK(status IN ('Applied', 'Under Review', 'Shortlisted', 'Interviewing', 'Offered', 'Rejected')),
      cover_letter TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS roadmaps (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      target_role TEXT NOT NULL,
      target_job_id TEXT,
      overall_progress REAL DEFAULT 0,
      stages TEXT NOT NULL, -- JSON array of 4 stages
      ai_coaching_advice TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mock_interviews (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      target_role TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      overall_score REAL NOT NULL,
      feedback TEXT NOT NULL, -- JSON object
      conversation_log TEXT NOT NULL, -- JSON array
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      action TEXT NOT NULL,
      category TEXT NOT NULL,
      ip_address TEXT,
      details TEXT, -- JSON object
      timestamp TEXT NOT NULL
    );
  `);

  console.log('✅ SQLite Database schema initialized successfully at', DB_PATH);
  migrateSchema();
}

function tableHasColumn(table: string, column: string): boolean {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as Array<{ name: string }>;
  return cols.some((c) => c.name === column);
}

function addColumn(table: string, column: string, definition: string) {
  if (!tableHasColumn(table, column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export function migrateSchema() {
  addColumn('users', 'status', "TEXT DEFAULT 'active'");
  addColumn('users', 'phone', 'TEXT');
  addColumn('users', 'account_deleted', 'INTEGER DEFAULT 0');

  addColumn('profiles', 'phone', 'TEXT');
  addColumn('profiles', 'career_objective', 'TEXT');
  addColumn('profiles', 'preferred_job_role', 'TEXT');
  addColumn('profiles', 'preferred_location', 'TEXT');
  addColumn('profiles', 'preferred_locations', "TEXT DEFAULT '[]'");
  addColumn('profiles', 'work_preference', 'TEXT');
  addColumn('profiles', 'expected_salary', 'TEXT');
  addColumn('profiles', 'education_entries', "TEXT DEFAULT '[]'");
  addColumn('profiles', 'experience_entries', "TEXT DEFAULT '[]'");
  addColumn('profiles', 'certifications', "TEXT DEFAULT '[]'");
  addColumn('profiles', 'achievements', "TEXT DEFAULT '[]'");
  addColumn('profiles', 'languages', "TEXT DEFAULT '[]'");
  addColumn('profiles', 'privacy_settings', "TEXT DEFAULT '{}'");
  addColumn('profiles', 'job_preferences', "TEXT DEFAULT '{}'");
  addColumn('profiles', 'notification_prefs', "TEXT DEFAULT '{}'");
  addColumn('profiles', 'profile_views', 'INTEGER DEFAULT 0');

  addColumn('companies', 'company_size', 'TEXT');
  addColumn('companies', 'founded_year', 'TEXT');
  addColumn('companies', 'benefits', "TEXT DEFAULT '[]'");
  addColumn('companies', 'social_links', "TEXT DEFAULT '{}'");
  addColumn('companies', 'verification_status', "TEXT DEFAULT 'pending'");
  addColumn('companies', 'status', "TEXT DEFAULT 'active'");
  addColumn('companies', 'email', 'TEXT');
  addColumn('companies', 'phone', 'TEXT');
  addColumn('companies', 'culture_text', 'TEXT');
  addColumn('companies', 'rejection_reason', 'TEXT');

  addColumn('jobs', 'work_mode', "TEXT DEFAULT 'Hybrid'");
  addColumn('jobs', 'education_requirement', 'TEXT');
  addColumn('jobs', 'openings', 'INTEGER DEFAULT 1');
  addColumn('jobs', 'application_deadline', 'TEXT');
  addColumn('jobs', 'responsibilities', 'TEXT');
  addColumn('jobs', 'benefits_text', 'TEXT');
  addColumn('jobs', 'moderation_status', "TEXT DEFAULT 'approved'");
  addColumn('jobs', 'rejection_reason', 'TEXT');
  addColumn('jobs', 'views_count', 'INTEGER DEFAULT 0');
  addColumn('jobs', 'company_id', 'TEXT');

  addColumn('applications', 'additional_info', 'TEXT');
  addColumn('applications', 'resume_id', 'TEXT');

  addColumn('scheduled_interviews', 'location', 'TEXT');
  addColumn('reports', 'admin_note', 'TEXT');

  addColumn('portfolios', 'role_on_project', 'TEXT');
  addColumn('portfolios', 'duration', 'TEXT');
  addColumn('portfolios', 'project_status', "TEXT DEFAULT 'completed'");
  addColumn('portfolios', 'sort_order', 'INTEGER DEFAULT 0');

  addColumn('skills_taxonomy', 'aliases', "TEXT DEFAULT '[]'");
  addColumn('skills_taxonomy', 'is_active', 'INTEGER DEFAULT 1');

  // Enhanced mock_interviews columns
  addColumn('mock_interviews', 'role', 'TEXT');
  addColumn('mock_interviews', 'job_id', 'TEXT');
  addColumn('mock_interviews', 'interview_type', "TEXT DEFAULT 'Technical'");
  addColumn('mock_interviews', 'status', "TEXT DEFAULT 'completed'");
  addColumn('mock_interviews', 'completed_at', 'TEXT');
  addColumn('mock_interviews', 'recommendations', "TEXT DEFAULT '[]'");
  addColumn('mock_interviews', 'duration_minutes', 'INTEGER DEFAULT 20');
  addColumn('mock_interviews', 'category_scores', "TEXT DEFAULT '{}'");
  addColumn('mock_interviews', 'questions', "TEXT DEFAULT '[]'");
  addColumn('mock_interviews', 'answers', "TEXT DEFAULT '[]'");
  addColumn('mock_interviews', 'strengths', "TEXT DEFAULT '[]'");
  addColumn('mock_interviews', 'areas_to_improve', "TEXT DEFAULT '[]'");

  // Profiles: soft_skills and internships
  addColumn('profiles', 'soft_skills', "TEXT DEFAULT '[]'");
  addColumn('profiles', 'internships', "TEXT DEFAULT '[]'");

  db.exec(`
    CREATE TABLE IF NOT EXISTS candidate_skills (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      skill_name TEXT NOT NULL,
      category TEXT,
      proficiency TEXT DEFAULT 'Beginner',
      is_verified INTEGER DEFAULT 0,
      source TEXT DEFAULT 'self',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS saved_jobs (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      job_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, job_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      link TEXT,
      is_read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      participant_a TEXT NOT NULL,
      participant_b TEXT NOT NULL,
      last_message_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS scheduled_interviews (
      id TEXT PRIMARY KEY,
      application_id TEXT,
      job_id TEXT NOT NULL,
      candidate_id TEXT NOT NULL,
      recruiter_id TEXT NOT NULL,
      interview_date TEXT NOT NULL,
      interview_time TEXT NOT NULL,
      interview_type TEXT DEFAULT 'Video',
      meeting_link TEXT,
      notes TEXT,
      status TEXT DEFAULT 'scheduled',
      created_at TEXT NOT NULL,
      FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
      FOREIGN KEY (candidate_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (recruiter_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      reporter_id TEXT,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      reason TEXT NOT NULL,
      details TEXT,
      status TEXT DEFAULT 'open',
      created_at TEXT NOT NULL,
      resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS assessment_attempts (
      id TEXT PRIMARY KEY,
      assessment_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      started_at TEXT NOT NULL,
      submitted_at TEXT,
      score_percentage REAL,
      correct_count INTEGER,
      incorrect_count INTEGER,
      time_taken_seconds INTEGER,
      passed INTEGER,
      skill_level TEXT,
      FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS application_events (
      id TEXT PRIMARY KEY,
      application_id TEXT NOT NULL,
      status TEXT NOT NULL,
      actor_id TEXT,
      note TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS resumes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      file_name TEXT NOT NULL,
      content_text TEXT,
      is_primary INTEGER DEFAULT 0,
      score INTEGER,
      suggestions TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS badge_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      skill_name TEXT NOT NULL,
      level TEXT NOT NULL,
      description TEXT,
      criteria TEXT,
      icon TEXT,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS interview_prep_progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      category TEXT NOT NULL,
      is_completed INTEGER DEFAULT 0,
      notes TEXT,
      updated_at TEXT NOT NULL,
      UNIQUE(user_id, question_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS candidate_settings (
      user_id TEXT PRIMARY KEY,
      job_preferences TEXT DEFAULT '{}',
      notification_preferences TEXT DEFAULT '{}',
      privacy_preferences TEXT DEFAULT '{}',
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const settingCount = (db.prepare('SELECT COUNT(*) as c FROM platform_settings').get() as { c: number }).c;
  if (settingCount === 0) {
    const insert = db.prepare('INSERT INTO platform_settings (key, value) VALUES (?, ?)');
    insert.run('job_approval_required', '0');
    insert.run('company_verification_required', '1');
    insert.run('feature_messaging', '1');
    insert.run('feature_interviews', '1');
    insert.run('default_language', 'en');
  }

  const tmplCount = (db.prepare('SELECT COUNT(*) as c FROM badge_templates').get() as { c: number }).c;
  if (tmplCount === 0) {
    const insertT = db.prepare(`
      INSERT INTO badge_templates (id, name, skill_name, level, description, criteria, icon, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertT.run('bt-python', 'Python Practitioner', 'Python', 'Intermediate', 'Verified Python assessment badge', 'Score >= passing threshold', '🐍');
    insertT.run('bt-react', 'React Developer', 'React', 'Intermediate', 'Verified React assessment badge', 'Score >= passing threshold', '⚛️');
    insertT.run('bt-sql', 'SQL Analyst', 'SQL', 'Intermediate', 'Verified SQL assessment badge', 'Score >= passing threshold', '🗃️');
  }
}
