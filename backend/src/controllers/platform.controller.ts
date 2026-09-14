import bcrypt from 'bcryptjs';
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/database.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';
import { createNotification } from '../services/notify.service.js';
import { computeJobFitScore, computeDeterministicMatch } from '../services/matching.service.js';
import { sendAdminActionEmail } from '../services/email.service.js';

function parseJson<T>(raw: any, fallback: T): T {
  try {
    if (!raw) return fallback;
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return fallback;
  }
}

function profileCompletion(profile: any, user: any): { percent: number; missing: string[] } {
  const missing: string[] = [];
  if (!user?.name) missing.push('Name');
  if (!user?.email) missing.push('Email');
  if (!profile?.phone) missing.push('Phone');
  if (!profile?.location) missing.push('Location');
  if (!profile?.headline) missing.push('Headline');
  if (!profile?.bio) missing.push('Career summary');
  if (!profile?.preferred_job_role) missing.push('Preferred role');
  const skills = parseJson<string[]>(profile?.skills, []);
  if (skills.length === 0) missing.push('Skills');
  const edu = parseJson<any[]>(profile?.education_entries, []);
  if (edu.length === 0 && !profile?.education) missing.push('Education');
  const exp = parseJson<any[]>(profile?.experience_entries, []);
  if (exp.length === 0) missing.push('Experience');
  const social = profile?.linkedin_url || profile?.github_url || profile?.portfolio_website;
  if (!social) missing.push('Social links');
  const total = 10;
  const filled = total - missing.length;
  return { percent: Math.round((filled / total) * 100), missing };
}

export class PlatformController {
  static publicStats(_req: Request, res: Response): void {
    const jobs = (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE status IN ('open','active')").get() as any).c;
    const companies = (db.prepare('SELECT COUNT(*) as c FROM companies').get() as any).c;
    const seekers = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'job_seeker'").get() as any).c;
    const badges = (db.prepare("SELECT COUNT(*) as c FROM badges WHERE status = 'active'").get() as any).c;
    res.json({ success: true, stats: { jobs, companies, seekers, badges } });
  }

  static listCompanies(_req: Request, res: Response): void {
    const companies = db.prepare(`
      SELECT c.*, u.name as recruiter_name
      FROM companies c
      JOIN users u ON c.user_id = u.id
      WHERE COALESCE(c.status, 'active') = 'active'
      ORDER BY c.name ASC
    `).all() as any[];
    res.json({
      success: true,
      companies: companies.map((c) => ({
        ...c,
        benefits: parseJson(c.benefits, []),
        social_links: parseJson(c.social_links, {})
      }))
    });
  }

  static getCompanyPublic(req: Request, res: Response): void {
    const company = db.prepare('SELECT * FROM companies WHERE id = ?').get(req.params.id) as any;
    if (!company) {
      res.status(404).json({ success: false, message: 'Company not found' });
      return;
    }
    const jobs = db.prepare("SELECT id, title, location, job_type, salary_range, created_at FROM jobs WHERE company_name = ? AND status IN ('open','active')").all(company.name);
    res.json({
      success: true,
      company: {
        ...company,
        benefits: parseJson(company.benefits, []),
        social_links: parseJson(company.social_links, {}),
        jobs
      }
    });
  }

  static candidateDashboard(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const user = db.prepare('SELECT id, name, email, avatar_url, role FROM users WHERE id = ?').get(userId) as any;
    const profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as any;
    const completion = profileCompletion(profile, user);
    const apps = db.prepare('SELECT status FROM applications WHERE user_id = ?').all(userId) as any[];
    const badges = db.prepare("SELECT COUNT(*) as c FROM badges WHERE user_id = ? AND status = 'active'").get(userId) as any;
    const skills = parseJson<string[]>(profile?.skills, []);
    const interviews = db.prepare(`
      SELECT si.*, j.title as job_title, j.company_name
      FROM scheduled_interviews si JOIN jobs j ON si.job_id = j.id
      WHERE si.candidate_id = ? AND si.status = 'scheduled'
      ORDER BY si.interview_date ASC
    `).all(userId);
    const recommendations = db.prepare("SELECT id FROM jobs WHERE status IN ('open','active') LIMIT 20").all() as any[];
    const recs = recommendations
      .map((j) => {
        try {
          const fit = computeJobFitScore(userId, j.id);
          const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(j.id) as any;
          return { job: { ...job, required_skills: parseJson(job.required_skills, []), preferred_skills: parseJson(job.preferred_skills, []) }, fit };
        } catch {
          return null;
        }
      })
      .filter(Boolean)
      .sort((a: any, b: any) => b.fit.overall_percentage - a.fit.overall_percentage)
      .slice(0, 5);

    res.json({
      success: true,
      dashboard: {
        completion,
        profile_views: profile?.profile_views || 0,
        applications: {
          total: apps.length,
          submitted: apps.length,
          under_review: apps.filter((a) => a.status === 'Under Review').length,
          shortlisted: apps.filter((a) => a.status === 'Shortlisted').length,
          interviews: apps.filter((a) => a.status === 'Interviewing').length,
          selected: apps.filter((a) => a.status === 'Offered').length,
          rejected: apps.filter((a) => a.status === 'Rejected').length
        },
        verified_skills: badges.c,
        earned_badges: badges.c,
        claimed_skills: skills.length,
        upcoming_interviews: interviews,
        recommended_jobs: recs,
        skill_gaps: recs[0] ? (recs[0] as any).fit.missing_skills : []
      }
    });
  }

  static getCandidateProfile(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const user = db.prepare('SELECT id, name, email, avatar_url, phone, role FROM users WHERE id = ?').get(userId) as any;
    const profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as any;
    if (profile) {
      profile.skills = parseJson(profile.skills, []);
      profile.education_entries = parseJson(profile.education_entries, []);
      profile.experience_entries = parseJson(profile.experience_entries, []);
      profile.certifications = parseJson(profile.certifications, []);
      profile.achievements = parseJson(profile.achievements, []);
      profile.languages = parseJson(profile.languages, []);
      profile.privacy_settings = parseJson(profile.privacy_settings, {});
      profile.job_preferences = parseJson(profile.job_preferences, {});
      profile.notification_prefs = parseJson(profile.notification_prefs, {});
    }
    res.json({
      success: true,
      user,
      profile,
      completion: profileCompletion(profile, user)
    });
  }

  static updateCandidateProfile(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const b = req.body || {};
    if (b.name) db.prepare('UPDATE users SET name = ? WHERE id = ?').run(b.name, userId);
    if (b.phone !== undefined) db.prepare('UPDATE users SET phone = ? WHERE id = ?').run(b.phone, userId);
    if (b.avatar_url) db.prepare('UPDATE users SET avatar_url = ? WHERE id = ?').run(b.avatar_url, userId);

    const existing = db.prepare('SELECT user_id FROM profiles WHERE user_id = ?').get(userId);
    if (!existing) {
      db.prepare('INSERT INTO profiles (user_id, skills) VALUES (?, ?)').run(userId, '[]');
    }

    db.prepare(`
      UPDATE profiles SET
        headline = COALESCE(?, headline),
        bio = COALESCE(?, bio),
        location = COALESCE(?, location),
        phone = COALESCE(?, phone),
        career_objective = COALESCE(?, career_objective),
        preferred_job_role = COALESCE(?, preferred_job_role),
        preferred_location = COALESCE(?, preferred_location),
        work_preference = COALESCE(?, work_preference),
        expected_salary = COALESCE(?, expected_salary),
        education = COALESCE(?, education),
        github_url = COALESCE(?, github_url),
        linkedin_url = COALESCE(?, linkedin_url),
        portfolio_website = COALESCE(?, portfolio_website),
        education_entries = COALESCE(?, education_entries),
        experience_entries = COALESCE(?, experience_entries),
        certifications = COALESCE(?, certifications),
        achievements = COALESCE(?, achievements),
        languages = COALESCE(?, languages),
        privacy_settings = COALESCE(?, privacy_settings),
        job_preferences = COALESCE(?, job_preferences),
        notification_prefs = COALESCE(?, notification_prefs)
      WHERE user_id = ?
    `).run(
      b.headline ?? null,
      b.bio ?? null,
      b.location ?? null,
      b.phone ?? null,
      b.career_objective ?? null,
      b.preferred_job_role ?? null,
      b.preferred_location ?? null,
      b.work_preference ?? null,
      b.expected_salary ?? null,
      b.education ?? null,
      b.github_url ?? null,
      b.linkedin_url ?? null,
      b.portfolio_website ?? null,
      b.education_entries ? JSON.stringify(b.education_entries) : null,
      b.experience_entries ? JSON.stringify(b.experience_entries) : null,
      b.certifications ? JSON.stringify(b.certifications) : null,
      b.achievements ? JSON.stringify(b.achievements) : null,
      b.languages ? JSON.stringify(b.languages) : null,
      b.privacy_settings ? JSON.stringify(b.privacy_settings) : null,
      b.job_preferences ? JSON.stringify(b.job_preferences) : null,
      b.notification_prefs ? JSON.stringify(b.notification_prefs) : null,
      userId
    );

    res.json({ success: true, message: 'Profile updated' });
  }

  static getCandidateSkills(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    let rows = db.prepare('SELECT * FROM candidate_skills WHERE user_id = ?').all(userId) as any[];
    const profile = db.prepare('SELECT skills FROM profiles WHERE user_id = ?').get(userId) as any;
    const claimed = parseJson<string[]>(profile?.skills, []);
    const badges = db.prepare("SELECT skill_name, score_percentage, level FROM badges WHERE user_id = ? AND status = 'active'").all(userId) as any[];
    const existingNames = new Set(rows.map((r) => r.skill_name.toLowerCase()));

    claimed.forEach((name) => {
      if (!existingNames.has(name.toLowerCase())) {
        const id = uuidv4();
        db.prepare(`INSERT INTO candidate_skills (id, user_id, skill_name, category, proficiency, is_verified, source) VALUES (?, ?, ?, ?, ?, 0, 'self')`)
          .run(id, userId, name, 'General', 'Intermediate');
        existingNames.add(name.toLowerCase());
      }
    });

    rows = db.prepare('SELECT * FROM candidate_skills WHERE user_id = ?').all(userId) as any[];
    const verifiedMap = new Map(badges.map((b) => [b.skill_name.toLowerCase(), b]));
    const formatted = rows.map((r) => {
      const badge = verifiedMap.get(r.skill_name.toLowerCase());
      return {
        ...r,
        is_verified: badge ? 1 : r.is_verified,
        verified_level: badge?.level,
        verified_score: badge?.score_percentage
      };
    });

    res.json({
      success: true,
      skills: formatted,
      verified: formatted.filter((s) => s.is_verified),
      unverified: formatted.filter((s) => !s.is_verified),
      needs_improvement: formatted.filter((s) => !s.is_verified || ['Beginner', 'Intermediate'].includes(s.proficiency))
    });
  }

  static addCandidateSkill(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const { skill_name, category, proficiency } = req.body;
    if (!skill_name) {
      res.status(400).json({ success: false, message: 'Skill name is required' });
      return;
    }
    const id = uuidv4();
    db.prepare(`INSERT INTO candidate_skills (id, user_id, skill_name, category, proficiency, is_verified, source) VALUES (?, ?, ?, ?, ?, 0, 'self')`)
      .run(id, userId, skill_name, category || 'General', proficiency || 'Beginner');
    const profile = db.prepare('SELECT skills FROM profiles WHERE user_id = ?').get(userId) as any;
    if (profile) {
      const skills = parseJson<string[]>(profile.skills, []);
      if (!skills.includes(skill_name)) {
        skills.push(skill_name);
        db.prepare('UPDATE profiles SET skills = ? WHERE user_id = ?').run(JSON.stringify(skills), userId);
      }
    }
    res.status(201).json({ success: true, id });
  }

  static updateCandidateSkill(req: AuthRequest, res: Response): void {
    const { id } = req.params;
    const { proficiency, category } = req.body;
    const row = db.prepare('SELECT * FROM candidate_skills WHERE id = ? AND user_id = ?').get(id, req.user!.id);
    if (!row) {
      res.status(404).json({ success: false, message: 'Skill not found' });
      return;
    }
    db.prepare('UPDATE candidate_skills SET proficiency = COALESCE(?, proficiency), category = COALESCE(?, category) WHERE id = ?')
      .run(proficiency || null, category || null, id);
    res.json({ success: true });
  }

  static deleteCandidateSkill(req: AuthRequest, res: Response): void {
    db.prepare('DELETE FROM candidate_skills WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.id);
    res.json({ success: true });
  }

  static saveJob(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const { job_id } = req.body;
    if (!job_id) {
      res.status(400).json({ success: false, message: 'job_id required' });
      return;
    }
    try {
      db.prepare('INSERT INTO saved_jobs (id, user_id, job_id, created_at) VALUES (?, ?, ?, ?)').run(uuidv4(), userId, job_id, new Date().toISOString());
      res.status(201).json({ success: true });
    } catch {
      res.status(409).json({ success: false, message: 'Job already saved' });
    }
  }

  static unsaveJob(req: AuthRequest, res: Response): void {
    db.prepare('DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?').run(req.user!.id, req.params.jobId);
    res.json({ success: true });
  }

  static getSavedJobs(req: AuthRequest, res: Response): void {
    const rows = db.prepare(`
      SELECT s.id as saved_id, j.* FROM saved_jobs s
      JOIN jobs j ON s.job_id = j.id
      WHERE s.user_id = ?
      ORDER BY s.created_at DESC
    `).all(req.user!.id) as any[];
    res.json({
      success: true,
      jobs: rows.map((j) => ({
        ...j,
        required_skills: parseJson(j.required_skills, []),
        preferred_skills: parseJson(j.preferred_skills, [])
      }))
    });
  }

  static withdrawApplication(req: AuthRequest, res: Response): void {
    const app = db.prepare('SELECT * FROM applications WHERE id = ? AND user_id = ?').get(req.params.id, req.user!.id) as any;
    if (!app) {
      res.status(404).json({ success: false, message: 'Application not found' });
      return;
    }
    if (['Offered', 'Rejected'].includes(app.status)) {
      res.status(400).json({ success: false, message: 'This application can no longer be withdrawn' });
      return;
    }
    db.prepare("UPDATE applications SET status = 'Rejected', additional_info = 'Withdrawn by candidate', updated_at = ? WHERE id = ?")
      .run(new Date().toISOString(), app.id);
    db.prepare('INSERT INTO application_events (id, application_id, status, actor_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(uuidv4(), app.id, 'Withdrawn', req.user!.id, 'Candidate withdrew', new Date().toISOString());
    res.json({ success: true, message: 'Application withdrawn' });
  }

  static applicationTimeline(req: AuthRequest, res: Response): void {
    const app = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id) as any;
    if (!app) {
      res.status(404).json({ success: false, message: 'Not found' });
      return;
    }
    if (req.user!.role === 'job_seeker' && app.user_id !== req.user!.id) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }
    const events = db.prepare('SELECT * FROM application_events WHERE application_id = ? ORDER BY created_at ASC').all(app.id);
    res.json({ success: true, events, current: app.status });
  }

  static recruiterDashboard(req: AuthRequest, res: Response): void {
    const employerId = req.user!.id;
    const jobs = db.prepare('SELECT * FROM jobs WHERE employer_id = ? ORDER BY created_at DESC').all(employerId) as any[];
    const jobIds = jobs.map((j) => j.id);
    let apps: any[] = [];
    if (jobIds.length) {
      const placeholders = jobIds.map(() => '?').join(',');
      apps = db.prepare(`SELECT * FROM applications WHERE job_id IN (${placeholders})`).all(...jobIds) as any[];
    }
    const interviews = db.prepare(`
      SELECT COUNT(*) as c FROM scheduled_interviews WHERE recruiter_id = ? AND status = 'scheduled'
    `).get(employerId) as any;

    const recent = db.prepare(`
      SELECT a.*, u.name as candidate_name, u.avatar_url as candidate_avatar, u.email as candidate_email,
             j.title as job_title, p.skills as candidate_skills, p.experience_years as candidate_exp,
             p.headline as candidate_headline, p.location as candidate_location
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN users u ON a.user_id = u.id
      LEFT JOIN profiles p ON a.user_id = p.user_id
      WHERE j.employer_id = ?
      ORDER BY a.created_at DESC LIMIT 8
    `).all(employerId) as any[];

    // Calculate deterministic match score for recent candidates
    const recentWithScores = recent.map((a: any) => {
      let matchInfo = null;
      try {
        matchInfo = computeDeterministicMatch(a.user_id, a.job_id);
      } catch {
        // Fallback
      }
      return {
        ...a,
        candidate_skills: parseJson(a.candidate_skills, []),
        fit_score_breakdown: parseJson(a.fit_score_breakdown, {}),
        match_details: matchInfo,
        match_percentage: matchInfo ? matchInfo.overall_percentage : Math.round(a.fit_score)
      };
    });

    // Job performance breakdown for all recruiter jobs
    const jobPerformance = jobs.map((j) => {
      const jobApps = apps.filter((a) => a.job_id === j.id);
      const jobInts = db.prepare("SELECT COUNT(*) as c FROM scheduled_interviews WHERE job_id = ?").get(j.id) as any;
      return {
        id: j.id,
        title: j.title,
        status: j.status,
        moderation_status: j.moderation_status || 'approved',
        created_at: j.created_at,
        views_count: j.views_count || 0,
        application_deadline: j.application_deadline,
        total_applications: jobApps.length,
        shortlisted_count: jobApps.filter((a) => a.status === 'Shortlisted').length,
        interviews_count: jobInts?.c || 0,
        hired_count: jobApps.filter((a) => ['Offered', 'Selected'].includes(a.status)).length
      };
    });

    res.json({
      success: true,
      stats: {
        total_jobs: jobs.length,
        active_jobs: jobs.filter((j) => ['open', 'active'].includes(j.status)).length,
        applications: apps.length,
        shortlisted: apps.filter((a) => a.status === 'Shortlisted').length,
        interviews: interviews.c,
        hired: apps.filter((a) => ['Offered', 'Selected'].includes(a.status)).length
      },
      recent_applications: recentWithScores,
      active_jobs: jobs.filter((j) => ['open', 'active'].includes(j.status)).slice(0, 6),
      job_performance: jobPerformance
    });
  }

  static getCompanyMine(req: AuthRequest, res: Response): void {
    const company = db.prepare('SELECT * FROM companies WHERE user_id = ?').get(req.user!.id) as any;
    if (!company) {
      res.status(404).json({ success: false, message: 'No company profile' });
      return;
    }
    res.json({
      success: true,
      company: {
        ...company,
        benefits: parseJson(company.benefits, []),
        social_links: parseJson(company.social_links, {})
      }
    });
  }

  static updateCompany(req: AuthRequest, res: Response): void {
    const b = req.body;
    const existing = db.prepare('SELECT id FROM companies WHERE user_id = ?').get(req.user!.id) as any;
    if (!existing) {
      db.prepare(`INSERT INTO companies (id, user_id, name, industry, description, location, verification_status) VALUES (?, ?, ?, ?, ?, ?, 'pending')`)
        .run(`comp-${uuidv4()}`, req.user!.id, b.name || 'My Company', b.industry || 'Technology', b.description || '', b.location || '');
    }
    db.prepare(`
      UPDATE companies SET
        name = COALESCE(?, name),
        industry = COALESCE(?, industry),
        website = COALESCE(?, website),
        description = COALESCE(?, description),
        location = COALESCE(?, location),
        logo_url = COALESCE(?, logo_url),
        company_size = COALESCE(?, company_size),
        founded_year = COALESCE(?, founded_year),
        email = COALESCE(?, email),
        phone = COALESCE(?, phone),
        culture_text = COALESCE(?, culture_text),
        benefits = COALESCE(?, benefits),
        social_links = COALESCE(?, social_links)
      WHERE user_id = ?
    `).run(
      b.name ?? null,
      b.industry ?? null,
      b.website ?? null,
      b.description ?? null,
      b.location ?? null,
      b.logo_url ?? null,
      b.company_size ?? null,
      b.founded_year ?? null,
      b.email ?? null,
      b.phone ?? null,
      b.culture_text ?? null,
      b.benefits ? JSON.stringify(b.benefits) : null,
      b.social_links ? JSON.stringify(b.social_links) : null,
      req.user!.id
    );
    res.json({ success: true });
  }

  static updateJob(req: AuthRequest, res: Response): void {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND employer_id = ?').get(req.params.id, req.user!.id) as any;
    if (!job && req.user!.role !== 'admin') {
      res.status(404).json({ success: false, message: 'Job not found' });
      return;
    }
    const b = req.body;
    const reqSkills = b.required_skills
      ? JSON.stringify(Array.isArray(b.required_skills) ? b.required_skills.map((s: any) => (typeof s === 'string' ? { skill: s, weight: 1 } : s)) : [])
      : null;
    db.prepare(`
      UPDATE jobs SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        location = COALESCE(?, location),
        job_type = COALESCE(?, job_type),
        experience_level = COALESCE(?, experience_level),
        salary_range = COALESCE(?, salary_range),
        required_skills = COALESCE(?, required_skills),
        preferred_skills = COALESCE(?, preferred_skills),
        work_mode = COALESCE(?, work_mode),
        education_requirement = COALESCE(?, education_requirement),
        openings = COALESCE(?, openings),
        application_deadline = COALESCE(?, application_deadline),
        responsibilities = COALESCE(?, responsibilities),
        benefits_text = COALESCE(?, benefits_text),
        status = COALESCE(?, status)
      WHERE id = ?
    `).run(
      b.title ?? null,
      b.description ?? null,
      b.location ?? null,
      b.job_type ?? null,
      b.experience_level ?? null,
      b.salary_range ?? null,
      reqSkills,
      b.preferred_skills ? JSON.stringify(b.preferred_skills) : null,
      b.work_mode ?? null,
      b.education_requirement ?? null,
      b.openings ?? null,
      b.application_deadline ?? null,
      b.responsibilities ?? null,
      b.benefits_text ?? null,
      b.status ?? null,
      req.params.id
    );
    res.json({ success: true });
  }

  static deleteJob(req: AuthRequest, res: Response): void {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id) as any;
    if (!job) {
      res.status(404).json({ success: false, message: 'Job not found' });
      return;
    }
    if (req.user!.role !== 'admin' && job.employer_id !== req.user!.id) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }
    db.prepare('DELETE FROM jobs WHERE id = ?').run(req.params.id);
    logAuditEvent(req.user!.id, 'JOB_DELETED', 'JOB_POSTED', req.ip, { jobId: req.params.id });
    res.json({ success: true });
  }

  static recruiterApplications(req: AuthRequest, res: Response): void {
    const { job, skill, status, min_score } = req.query;
    let query = `
      SELECT a.*, u.name as candidate_name, u.email as candidate_email, u.avatar_url as candidate_avatar,
             p.headline as candidate_headline, p.experience_years, p.location as candidate_location, p.education,
             j.title as job_title, j.company_name
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN users u ON a.user_id = u.id
      LEFT JOIN profiles p ON a.user_id = p.user_id
      WHERE j.employer_id = ?
    `;
    const params: any[] = [req.user!.id];
    if (job) {
      query += ' AND j.id = ?';
      params.push(job);
    }
    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }
    if (min_score) {
      query += ' AND a.fit_score >= ?';
      params.push(Number(min_score));
    }
    query += ' ORDER BY a.fit_score DESC';
    let apps = db.prepare(query).all(...params) as any[];
    if (skill) {
      const s = String(skill).toLowerCase();
      apps = apps.filter((a) => JSON.stringify(a.fit_score_breakdown || '').toLowerCase().includes(s));
    }
    res.json({
      success: true,
      applications: apps.map((a) => ({ ...a, fit_score_breakdown: parseJson(a.fit_score_breakdown, {}) }))
    });
  }

  static searchCandidates(req: AuthRequest, res: Response): void {
    const { skills, location, role, education, min_score, job_id, experience } = req.query;
    let query = `
      SELECT u.id, u.name, u.avatar_url, u.email, p.headline, p.location, p.skills, p.experience_years, p.education, p.preferred_job_role, p.work_preference
      FROM users u JOIN profiles p ON u.id = p.user_id
      WHERE u.role = 'job_seeker' AND COALESCE(u.status, 'active') = 'active'
    `;
    const params: any[] = [];
    if (location) {
      query += ' AND p.location LIKE ?';
      params.push(`%${location}%`);
    }
    if (role) {
      query += ' AND (p.preferred_job_role LIKE ? OR p.headline LIKE ?)';
      params.push(`%${role}%`, `%${role}%`);
    }
    if (education) {
      query += ' AND p.education LIKE ?';
      params.push(`%${education}%`);
    }
    const rows = db.prepare(query).all(...params) as any[];
    const skillTerms = skills ? String(skills).split(/[,+]/).map((s) => s.trim().toLowerCase()).filter(Boolean) : [];

    let scored = rows.map((r) => {
      const claimed = parseJson<string[]>(r.skills, []);
      const badges = db.prepare("SELECT skill_name, level, badge_code, score_percentage FROM badges WHERE user_id = ? AND status = 'active'").all(r.id);

      let matchResult = null;
      let relevance = 50;

      if (job_id) {
        try {
          matchResult = computeDeterministicMatch(r.id, String(job_id));
          relevance = matchResult.overall_percentage;
        } catch {
          // fallback
        }
      }

      if (!matchResult) {
        const lowerClaimed = claimed.map((s) => s.toLowerCase());
        const matchCount = skillTerms.filter((t) => lowerClaimed.some((c) => c.includes(t) || t.includes(c))).length;
        const skillScore = skillTerms.length ? (matchCount / skillTerms.length) * 50 : 35;
        const expScore = r.experience_years >= 1 ? 15 : 10;
        const eduScore = r.education ? 10 : 5;
        const locScore = location && r.location?.toLowerCase().includes(String(location).toLowerCase()) ? 5 : 4;
        relevance = Math.round(skillScore + 20 + expScore + eduScore + locScore);
      }

      return {
        ...r,
        skills: claimed,
        relevance,
        match_details: matchResult,
        badges
      };
    });

    if (min_score) {
      scored = scored.filter((c) => c.relevance >= Number(min_score));
    }

    if (experience) {
      const expTerm = String(experience).toLowerCase();
      if (expTerm.includes('0-2') || expTerm.includes('entry')) {
        scored = scored.filter((c) => c.experience_years <= 2);
      } else if (expTerm.includes('3-5') || expTerm.includes('mid')) {
        scored = scored.filter((c) => c.experience_years >= 2 && c.experience_years <= 5);
      } else if (expTerm.includes('5+') || expTerm.includes('senior')) {
        scored = scored.filter((c) => c.experience_years >= 5);
      }
    }

    scored.sort((a, b) => b.relevance - a.relevance);
    res.json({ success: true, candidates: scored });
  }

  static recruiterViewCandidate(req: AuthRequest, res: Response): void {
    const { candidateId } = req.params;
    const user = db.prepare("SELECT id, name, email, avatar_url, role FROM users WHERE id = ? AND role = 'job_seeker'").get(candidateId) as any;
    if (!user) {
      res.status(404).json({ success: false, message: 'Candidate not found' });
      return;
    }
    const profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(candidateId) as any;
    if (profile) {
      db.prepare('UPDATE profiles SET profile_views = COALESCE(profile_views, 0) + 1 WHERE user_id = ?').run(candidateId);
      profile.skills = parseJson(profile.skills, []);
      profile.education_entries = parseJson(profile.education_entries, []);
      profile.experience_entries = parseJson(profile.experience_entries, []);
      profile.certifications = parseJson(profile.certifications, []);
      const privacy = parseJson<any>(profile.privacy_settings, {});
      if (privacy.hide_email) delete user.email;
    }
    const badges = db.prepare("SELECT badge_code, skill_name, level, score_percentage, issued_at FROM badges WHERE user_id = ? AND status = 'active'").all(candidateId);
    const portfolios = db.prepare('SELECT * FROM portfolios WHERE user_id = ?').all(candidateId) as any[];
    const resumes = db.prepare('SELECT id, file_name, is_primary, created_at FROM resumes WHERE user_id = ?').all(candidateId);
    const privacy = parseJson<any>(profile?.privacy_settings, {});
    res.json({
      success: true,
      candidate: {
        ...user,
        profile,
        badges,
        portfolios: portfolios.map((p) => ({ ...p, skills_used: parseJson(p.skills_used, []) })),
        resumes: privacy.share_resume === false ? [] : resumes
      }
    });
  }

  static shortlist(req: AuthRequest, res: Response): void {
    const { application_id } = req.body;
    const app = db.prepare(`
      SELECT a.*, j.employer_id, j.title FROM applications a JOIN jobs j ON a.job_id = j.id WHERE a.id = ?
    `).get(application_id) as any;
    if (!app || app.employer_id !== req.user!.id) {
      res.status(404).json({ success: false, message: 'Application not found' });
      return;
    }
    db.prepare('UPDATE applications SET status = ?, updated_at = ? WHERE id = ?').run('Shortlisted', new Date().toISOString(), application_id);
    db.prepare('INSERT INTO application_events (id, application_id, status, actor_id, note, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(uuidv4(), application_id, 'Shortlisted', req.user!.id, 'Shortlisted by recruiter', new Date().toISOString());
    createNotification(app.user_id, 'shortlisted', 'You were shortlisted', `Your application for ${app.title} was shortlisted.`, '/candidate/applications');
    res.json({ success: true });
  }

  static getShortlisted(req: AuthRequest, res: Response): void {
    const rows = db.prepare(`
      SELECT a.*, u.name as candidate_name, u.avatar_url, j.title as job_title
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN users u ON a.user_id = u.id
      WHERE j.employer_id = ? AND a.status = 'Shortlisted'
      ORDER BY a.updated_at DESC
    `).all(req.user!.id);
    res.json({ success: true, applications: rows });
  }

  static scheduleInterview(req: AuthRequest, res: Response): void {
    const { candidate_id, job_id, application_id, interview_date, interview_time, interview_type, meeting_link, notes } = req.body;
    if (!candidate_id || !job_id || !interview_date || !interview_time) {
      res.status(400).json({ success: false, message: 'Candidate, job, date and time are required' });
      return;
    }
    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND employer_id = ?').get(job_id, req.user!.id) as any;
    if (!job) {
      res.status(403).json({ success: false, message: 'Job not found' });
      return;
    }
    const id = `int-${uuidv4()}`;
    db.prepare(`
      INSERT INTO scheduled_interviews (id, application_id, job_id, candidate_id, recruiter_id, interview_date, interview_time, interview_type, meeting_link, notes, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'scheduled', ?)
    `).run(id, application_id || null, job_id, candidate_id, req.user!.id, interview_date, interview_time, interview_type || 'Video', meeting_link || '', notes || '', new Date().toISOString());
    if (application_id) {
      db.prepare('UPDATE applications SET status = ?, updated_at = ? WHERE id = ?').run('Interviewing', new Date().toISOString(), application_id);
    }
    createNotification(candidate_id, 'interview_scheduled', 'Interview scheduled', `Interview for ${job.title} on ${interview_date} at ${interview_time}.`, '/candidate/interviews');
    res.status(201).json({ success: true, id });
  }

  static updateInterview(req: AuthRequest, res: Response): void {
    const row = db.prepare('SELECT * FROM scheduled_interviews WHERE id = ?').get(req.params.id) as any;
    if (!row) {
      res.status(404).json({ success: false, message: 'Interview not found' });
      return;
    }
    if (req.user!.role !== 'admin' && row.recruiter_id !== req.user!.id) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }
    const b = req.body;
    db.prepare(`
      UPDATE scheduled_interviews SET
        interview_date = COALESCE(?, interview_date),
        interview_time = COALESCE(?, interview_time),
        interview_type = COALESCE(?, interview_type),
        meeting_link = COALESCE(?, meeting_link),
        notes = COALESCE(?, notes),
        status = COALESCE(?, status)
      WHERE id = ?
    `).run(b.interview_date ?? null, b.interview_time ?? null, b.interview_type ?? null, b.meeting_link ?? null, b.notes ?? null, b.status ?? null, req.params.id);
    if (b.status === 'cancelled') {
      createNotification(row.candidate_id, 'interview_cancelled', 'Interview cancelled', 'An interview was cancelled.', '/candidate/interviews');
    } else if (b.interview_date || b.interview_time) {
      createNotification(row.candidate_id, 'interview_rescheduled', 'Interview rescheduled', 'Check your interview details.', '/candidate/interviews');
    }
    res.json({ success: true });
  }

  static listInterviews(req: AuthRequest, res: Response): void {
    const role = req.user!.role;
    let rows: any[];
    if (role === 'job_seeker') {
      rows = db.prepare(`
        SELECT si.*, j.title as job_title, j.company_name FROM scheduled_interviews si
        JOIN jobs j ON si.job_id = j.id WHERE si.candidate_id = ? ORDER BY si.interview_date DESC
      `).all(req.user!.id) as any[];
    } else {
      rows = db.prepare(`
        SELECT si.*, j.title as job_title, u.name as candidate_name
        FROM scheduled_interviews si
        JOIN jobs j ON si.job_id = j.id
        JOIN users u ON si.candidate_id = u.id
        WHERE si.recruiter_id = ? ORDER BY si.interview_date DESC
      `).all(req.user!.id) as any[];
    }
    res.json({ success: true, interviews: rows });
  }

  static getNotifications(req: AuthRequest, res: Response): void {
    const rows = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 100').all(req.user!.id);
    res.json({ success: true, notifications: rows });
  }

  static markNotificationRead(req: AuthRequest, res: Response): void {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.id);
    res.json({ success: true });
  }

  static markAllNotificationsRead(req: AuthRequest, res: Response): void {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user!.id);
    res.json({ success: true });
  }

  static listConversations(req: AuthRequest, res: Response): void {
    const uid = req.user!.id;
    const convos = db.prepare(`
      SELECT * FROM conversations WHERE participant_a = ? OR participant_b = ? ORDER BY last_message_at DESC
    `).all(uid, uid) as any[];
    const decorated = convos.map((c) => {
      const otherId = c.participant_a === uid ? c.participant_b : c.participant_a;
      const other = db.prepare('SELECT id, name, avatar_url, role FROM users WHERE id = ?').get(otherId);
      const last = db.prepare('SELECT body, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at DESC LIMIT 1').get(c.id);
      return { ...c, other, last_message: last };
    });
    res.json({ success: true, conversations: decorated });
  }

  static getMessages(req: AuthRequest, res: Response): void {
    const convo = db.prepare('SELECT * FROM conversations WHERE id = ?').get(req.params.id) as any;
    if (!convo || (convo.participant_a !== req.user!.id && convo.participant_b !== req.user!.id)) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }
    const messages = db.prepare('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC').all(convo.id);
    res.json({ success: true, messages });
  }

  static sendMessage(req: AuthRequest, res: Response): void {
    const { recipient_id, body, conversation_id } = req.body;
    if (!body) {
      res.status(400).json({ success: false, message: 'Message body required' });
      return;
    }
    let convoId = conversation_id;
    if (!convoId) {
      if (!recipient_id) {
        res.status(400).json({ success: false, message: 'recipient_id required' });
        return;
      }
      const existing = db.prepare(`
        SELECT * FROM conversations
        WHERE (participant_a = ? AND participant_b = ?) OR (participant_a = ? AND participant_b = ?)
      `).get(req.user!.id, recipient_id, recipient_id, req.user!.id) as any;
      if (existing) {
        convoId = existing.id;
      } else {
        convoId = `conv-${uuidv4()}`;
        db.prepare('INSERT INTO conversations (id, participant_a, participant_b, last_message_at, created_at) VALUES (?, ?, ?, ?, ?)')
          .run(convoId, req.user!.id, recipient_id, new Date().toISOString(), new Date().toISOString());
      }
    } else {
      const convo = db.prepare('SELECT * FROM conversations WHERE id = ?').get(convoId) as any;
      if (!convo || (convo.participant_a !== req.user!.id && convo.participant_b !== req.user!.id)) {
        res.status(403).json({ success: false, message: 'Forbidden' });
        return;
      }
    }
    const msgId = uuidv4();
    const now = new Date().toISOString();
    db.prepare('INSERT INTO messages (id, conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?, ?)').run(msgId, convoId, req.user!.id, body, now);
    db.prepare('UPDATE conversations SET last_message_at = ? WHERE id = ?').run(now, convoId);
    const convo = db.prepare('SELECT * FROM conversations WHERE id = ?').get(convoId) as any;
    const otherId = convo.participant_a === req.user!.id ? convo.participant_b : convo.participant_a;
    createNotification(otherId, 'message', 'New message', body.slice(0, 80), req.user!.role === 'employer' ? '/recruiter/messages' : '/candidate/notifications');
    res.status(201).json({ success: true, conversation_id: convoId, message_id: msgId });
  }

  static getResumes(req: AuthRequest, res: Response): void {
    const rows = db.prepare('SELECT * FROM resumes WHERE user_id = ? ORDER BY is_primary DESC, created_at DESC').all(req.user!.id) as any[];
    res.json({
      success: true,
      resumes: rows.map((r) => ({ ...r, suggestions: parseJson(r.suggestions, []) }))
    });
  }

  static uploadResume(req: AuthRequest, res: Response): void {
    const { file_name, content_text, is_primary } = req.body;
    if (!file_name) {
      res.status(400).json({ success: false, message: 'file_name required' });
      return;
    }
    const id = `res-${uuidv4()}`;
    const text = content_text || '';
    const suggestions: string[] = [];
    const lower = text.toLowerCase();
    if (!lower.includes('education')) suggestions.push('Add an Education section');
    if (!lower.includes('experience') && !lower.includes('project')) suggestions.push('Add Experience or Projects');
    if (!lower.includes('skill')) suggestions.push('List your skills clearly');
    const score = Math.max(40, 100 - suggestions.length * 15);
    if (is_primary) {
      db.prepare('UPDATE resumes SET is_primary = 0 WHERE user_id = ?').run(req.user!.id);
    }
    db.prepare(`INSERT INTO resumes (id, user_id, file_name, content_text, is_primary, score, suggestions, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(id, req.user!.id, file_name, text, is_primary ? 1 : 0, score, JSON.stringify(suggestions), new Date().toISOString());
    res.status(201).json({ success: true, id, score, suggestions });
  }

  static setPrimaryResume(req: AuthRequest, res: Response): void {
    db.prepare('UPDATE resumes SET is_primary = 0 WHERE user_id = ?').run(req.user!.id);
    db.prepare('UPDATE resumes SET is_primary = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.id);
    res.json({ success: true });
  }

  static deleteResume(req: AuthRequest, res: Response): void {
    db.prepare('DELETE FROM resumes WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.id);
    res.json({ success: true });
  }

  static updatePortfolio(req: AuthRequest, res: Response): void {
    const b = req.body;
    const result = db.prepare(`
      UPDATE portfolios SET
        title = COALESCE(?, title),
        description = COALESCE(?, description),
        problem_solved = COALESCE(?, problem_solved),
        skills_used = COALESCE(?, skills_used),
        github_url = COALESCE(?, github_url),
        live_demo_url = COALESCE(?, live_demo_url),
        screenshot_url = COALESCE(?, screenshot_url),
        role_on_project = COALESCE(?, role_on_project),
        duration = COALESCE(?, duration),
        project_status = COALESCE(?, project_status),
        sort_order = COALESCE(?, sort_order)
      WHERE id = ? AND user_id = ?
    `).run(
      b.title ?? null,
      b.description ?? null,
      b.problem_solved ?? null,
      b.skills_used ? JSON.stringify(b.skills_used) : null,
      b.github_url ?? null,
      b.live_demo_url ?? null,
      b.screenshot_url ?? null,
      b.role_on_project ?? null,
      b.duration ?? null,
      b.project_status ?? null,
      b.sort_order ?? null,
      req.params.id,
      req.user!.id
    );
    if (result.changes === 0) {
      res.status(404).json({ success: false, message: 'Not found' });
      return;
    }
    res.json({ success: true });
  }

  static reorderPortfolio(req: AuthRequest, res: Response): void {
    const { order } = req.body as { order: string[] };
    if (!Array.isArray(order)) {
      res.status(400).json({ success: false, message: 'order array required' });
      return;
    }
    order.forEach((id, idx) => {
      db.prepare('UPDATE portfolios SET sort_order = ? WHERE id = ? AND user_id = ?').run(idx, id, req.user!.id);
    });
    res.json({ success: true });
  }

  static createReport(req: AuthRequest, res: Response): void {
    const { target_type, target_id, reason, details } = req.body;
    if (!target_type || !target_id || !reason) {
      res.status(400).json({ success: false, message: 'target_type, target_id and reason are required' });
      return;
    }
    db.prepare(`INSERT INTO reports (id, reporter_id, target_type, target_id, reason, details, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'open', ?)`)
      .run(uuidv4(), req.user?.id || null, target_type, target_id, reason, details || '', new Date().toISOString());
    res.status(201).json({ success: true });
  }

  static interviewPrep(_req: Request, res: Response): void {
    res.json({
      success: true,
      categories: [
        {
          id: 'technical',
          name: 'Technical',
          questions: [
            { q: 'Explain REST vs GraphQL.', a: 'REST uses resource URLs and HTTP verbs; GraphQL uses a single endpoint with a typed query language.', e: 'Mention caching, over-fetching, and schema evolution.' },
            { q: 'What is a database index?', a: 'A data structure that speeds up lookups at the cost of write overhead and storage.', e: 'Talk about B-trees and when indexes hurt.' }
          ]
        },
        {
          id: 'hr',
          name: 'HR',
          questions: [
            { q: 'Tell me about yourself.', a: 'Present a 60-second career story tied to the role.', e: 'Past → present → why this role.' },
            { q: 'Why this company?', a: 'Connect their product, stage, and your skills.', e: 'Avoid generic praise.' }
          ]
        },
        {
          id: 'behavioral',
          name: 'Behavioral',
          questions: [
            { q: 'Describe a conflict on a team.', a: 'Use STAR: situation, task, action, result.', e: 'Show empathy and ownership.' }
          ]
        },
        {
          id: 'coding',
          name: 'Coding',
          questions: [
            { q: 'How do you approach a coding interview problem?', a: 'Clarify, examples, brute force, optimize, test.', e: 'Talk out loud and check edge cases.' }
          ]
        },
        {
          id: 'role',
          name: 'Role-specific',
          questions: [
            { q: 'How would you debug a production outage?', a: 'Stabilize, gather signals, isolate, fix, postmortem.', e: 'Mention observability and rollback.' }
          ]
        }
      ]
    });
  }

  static changePassword(req: AuthRequest, res: Response): void {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password || String(new_password).length < 8) {
      res.status(400).json({ success: false, message: 'Current password and a new password (8+ chars) are required' });
      return;
    }
    const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user!.id) as any;
    if (!bcrypt.compareSync(current_password, user.password_hash)) {
      res.status(401).json({ success: false, message: 'Current password is incorrect' });
      return;
    }
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(new_password, 10), req.user!.id);
    logAuditEvent(req.user!.id, 'PASSWORD_CHANGED', 'SECURITY', req.ip, {});
    res.json({ success: true });
  }

  static deleteAccount(req: AuthRequest, res: Response): void {
    db.prepare("UPDATE users SET account_deleted = 1, status = 'suspended', email = email || '.deleted.' || id WHERE id = ?").run(req.user!.id);
    logAuditEvent(req.user!.id, 'ACCOUNT_DELETED', 'SECURITY', req.ip, {});
    res.json({ success: true });
  }

  static adminUsers(req: AuthRequest, res: Response): void {
    const { search, role, status } = req.query;
    let q = 'SELECT id, name, email, role, avatar_url, status, created_at FROM users WHERE COALESCE(account_deleted, 0) = 0';
    const params: any[] = [];
    if (search) {
      q += ' AND (name LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (role) {
      q += ' AND role = ?';
      params.push(role);
    }
    if (status) {
      q += ' AND COALESCE(status, \'active\') = ?';
      params.push(status);
    }
    q += ' ORDER BY created_at DESC';
    res.json({ success: true, users: db.prepare(q).all(...params) });
  }

  static adminUpdateUser(req: AuthRequest, res: Response): void {
    const { status, role } = req.body;
    const target = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id) as any;
    if (!target) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }
    if (status) db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, req.params.id);
    if (role && ['job_seeker', 'employer', 'admin'].includes(role)) {
      db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);
    }
    logAuditEvent(req.user!.id, status === 'suspended' ? 'USER_SUSPENDED' : 'USER_UPDATED', 'SECURITY', req.ip, { target: req.params.id, status, role });

    // Send professional email to the affected user
    if (target.email) {
      if (status === 'suspended') {
        sendAdminActionEmail(target.email, target.name || 'User', 'user_suspended').catch(err => console.error('Email send error:', err));
      } else if (status === 'active') {
        sendAdminActionEmail(target.email, target.name || 'User', 'user_activated').catch(err => console.error('Email send error:', err));
      }
      if (role && role !== target.role) {
        sendAdminActionEmail(target.email, target.name || 'User', 'user_role_changed', { newRole: role }).catch(err => console.error('Email send error:', err));
      }
    }

    res.json({ success: true });
  }

  static adminDeleteUser(req: AuthRequest, res: Response): void {
    if (req.params.id === req.user!.id) {
      res.status(400).json({ success: false, message: 'Cannot delete your own admin account' });
      return;
    }
    db.prepare("UPDATE users SET account_deleted = 1, status = 'suspended' WHERE id = ?").run(req.params.id);
    logAuditEvent(req.user!.id, 'USER_DELETED', 'SECURITY', req.ip, { target: req.params.id });

    // Send professional email to the deleted user
    const deletedUser = db.prepare('SELECT name, email FROM users WHERE id = ?').get(req.params.id) as any;
    if (deletedUser?.email) {
      sendAdminActionEmail(deletedUser.email, deletedUser.name || 'User', 'user_deleted').catch(err => console.error('Email send error:', err));
    }

    res.json({ success: true });
  }

  static adminRecruiters(_req: AuthRequest, res: Response): void {
    const rows = db.prepare(`
      SELECT u.id, u.name, u.email, u.status, u.created_at, c.id as company_id, c.name as company_name, c.verification_status, c.industry
      FROM users u LEFT JOIN companies c ON c.user_id = u.id
      WHERE u.role = 'employer'
      ORDER BY u.created_at DESC
    `).all();
    res.json({ success: true, recruiters: rows });
  }

  static adminVerifyCompany(req: AuthRequest, res: Response): void {
    const { verification_status, rejection_reason } = req.body;
    if (!['pending', 'verified', 'rejected', 'suspended'].includes(verification_status)) {
      res.status(400).json({ success: false, message: 'Invalid status' });
      return;
    }
    const company = db.prepare('SELECT * FROM companies WHERE id = ?').get(req.params.id) as any;
    if (!company) {
      res.status(404).json({ success: false, message: 'Company not found' });
      return;
    }
    db.prepare('UPDATE companies SET verification_status = ?, rejection_reason = ? WHERE id = ?')
      .run(verification_status, rejection_reason || null, req.params.id);
    createNotification(
      company.user_id,
      'company_verification',
      `Company Verification: ${verification_status.toUpperCase()}`,
      `Your company verification status is now: ${verification_status}${rejection_reason ? `. Reason: ${rejection_reason}` : ''}`,
      '/recruiter/company'
    );
    logAuditEvent(req.user!.id, 'COMPANY_VERIFICATION', 'SECURITY', req.ip, { company: req.params.id, verification_status, rejection_reason });

    // Send professional email to the employer about company verification
    const companyOwner = db.prepare('SELECT name, email FROM users WHERE id = ?').get(company.user_id) as any;
    if (companyOwner?.email) {
      const emailAction = verification_status === 'verified' ? 'company_verified' as const
        : verification_status === 'rejected' ? 'company_rejected' as const
        : 'company_pending' as const;
      sendAdminActionEmail(companyOwner.email, companyOwner.name || 'Employer', emailAction, { companyName: company.name }).catch(err => console.error('Email send error:', err));
    }

    res.json({ success: true });
  }

  static adminJobs(req: AuthRequest, res: Response): void {
    const { moderation_status, search } = req.query;
    let q = `
      SELECT j.*, c.name as company_display_name, u.name as recruiter_name, u.email as recruiter_email,
             (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) as applicant_count
      FROM jobs j
      LEFT JOIN users u ON j.employer_id = u.id
      LEFT JOIN companies c ON c.user_id = j.employer_id
    `;
    const params: any[] = [];
    const conditions: string[] = [];
    if (moderation_status) {
      conditions.push('COALESCE(j.moderation_status, \'approved\') = ?');
      params.push(moderation_status);
    }
    if (search) {
      conditions.push('(j.title LIKE ? OR j.company_name LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    if (conditions.length) {
      q += ' WHERE ' + conditions.join(' AND ');
    }
    q += ' ORDER BY j.created_at DESC';
    const jobs = db.prepare(q).all(...params) as any[];
    res.json({
      success: true,
      jobs: jobs.map((j) => ({
        ...j,
        required_skills: parseJson(j.required_skills, []),
        preferred_skills: parseJson(j.preferred_skills, [])
      }))
    });
  }

  static adminModerateJob(req: AuthRequest, res: Response): void {
    const { moderation_status, status, rejection_reason } = req.body;
    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id) as any;
    if (!job) {
      res.status(404).json({ success: false, message: 'Job not found' });
      return;
    }
    if (moderation_status === 'approved') {
      db.prepare("UPDATE jobs SET status = 'open', moderation_status = 'approved', rejection_reason = NULL WHERE id = ?").run(job.id);
      createNotification(job.employer_id, 'job_approved', 'Job Approved', `Your job posting "${job.title}" has been approved and is now publicly visible.`, '/recruiter/jobs');
    } else if (moderation_status === 'rejected') {
      const reason = rejection_reason || 'Job description does not meet platform guidelines.';
      db.prepare("UPDATE jobs SET status = 'closed', moderation_status = 'rejected', rejection_reason = ? WHERE id = ?").run(reason, job.id);
      createNotification(job.employer_id, 'job_rejected', 'Job Rejected', `Your job posting "${job.title}" was rejected. Reason: ${reason}`, '/recruiter/jobs');
    } else {
      if (moderation_status) db.prepare('UPDATE jobs SET moderation_status = ? WHERE id = ?').run(moderation_status, job.id);
      if (status) db.prepare('UPDATE jobs SET status = ? WHERE id = ?').run(status, job.id);
    }

    logAuditEvent(req.user!.id, 'JOB_MODERATED', 'JOB_POSTED', req.ip, { job: job.id, moderation_status, status, rejection_reason });

    // Send professional email to the employer about job moderation
    const jobOwner = db.prepare('SELECT name, email FROM users WHERE id = ?').get(job.employer_id) as any;
    if (jobOwner?.email && moderation_status) {
      const emailAction = moderation_status === 'approved' ? 'job_approved' as const : 'job_rejected' as const;
      sendAdminActionEmail(jobOwner.email, jobOwner.name || 'Employer', emailAction, { jobTitle: job.title }).catch(err => console.error('Email send error:', err));
    }

    res.json({ success: true });
  }

  static adminUpdateSkill(req: AuthRequest, res: Response): void {
    const b = req.body;
    db.prepare(`
      UPDATE skills_taxonomy SET
        name = COALESCE(?, name),
        category = COALESCE(?, category),
        description = COALESCE(?, description),
        difficulty_level = COALESCE(?, difficulty_level),
        synonyms = COALESCE(?, synonyms),
        aliases = COALESCE(?, aliases)
      WHERE id = ?
    `).run(
      b.name ?? null,
      b.category ?? null,
      b.description ?? null,
      b.difficulty_level ?? null,
      b.synonyms ? JSON.stringify(b.synonyms) : null,
      b.aliases ? JSON.stringify(b.aliases) : null,
      req.params.id
    );
    logAuditEvent(req.user!.id, 'SKILL_UPDATED', 'SECURITY', req.ip, { skill: req.params.id });
    res.json({ success: true });
  }

  static adminDeleteSkill(req: AuthRequest, res: Response): void {
    db.prepare('DELETE FROM skills_taxonomy WHERE id = ?').run(req.params.id);
    logAuditEvent(req.user!.id, 'SKILL_DELETED', 'SECURITY', req.ip, { skill: req.params.id });
    res.json({ success: true });
  }

  static adminAssessments(_req: AuthRequest, res: Response): void {
    const rows = db.prepare('SELECT * FROM assessments').all() as any[];
    res.json({
      success: true,
      assessments: rows.map((a) => ({ ...a, questions: parseJson(a.questions, []) }))
    });
  }

  static adminSaveAssessment(req: AuthRequest, res: Response): void {
    const b = req.body;
    if (!b.title || !b.skill_name || !b.questions) {
      res.status(400).json({ success: false, message: 'title, skill_name and questions required' });
      return;
    }
    const id = b.id || `assess-${uuidv4()}`;
    const existing = db.prepare('SELECT id FROM assessments WHERE id = ?').get(id);
    if (existing) {
      db.prepare(`UPDATE assessments SET skill_name=?, title=?, category=?, duration_minutes=?, pass_percentage=?, questions=? WHERE id=?`)
        .run(b.skill_name, b.title, b.category || 'General', b.duration_minutes || 15, b.pass_percentage || 70, JSON.stringify(b.questions), id);
    } else {
      db.prepare(`INSERT INTO assessments (id, skill_name, title, category, duration_minutes, pass_percentage, questions) VALUES (?, ?, ?, ?, ?, ?, ?)`)
        .run(id, b.skill_name, b.title, b.category || 'General', b.duration_minutes || 15, b.pass_percentage || 70, JSON.stringify(b.questions));
    }
    logAuditEvent(req.user!.id, 'ASSESSMENT_SAVED', 'SECURITY', req.ip, { id });
    res.json({ success: true, id });
  }

  static adminDeleteAssessment(req: AuthRequest, res: Response): void {
    db.prepare('DELETE FROM assessments WHERE id = ?').run(req.params.id);
    logAuditEvent(req.user!.id, 'ASSESSMENT_DELETED', 'SECURITY', req.ip, { id: req.params.id });
    res.json({ success: true });
  }

  static adminBadges(_req: AuthRequest, res: Response): void {
    const templates = db.prepare('SELECT * FROM badge_templates').all();
    const issued = db.prepare('SELECT COUNT(*) as c FROM badges').get() as any;
    res.json({ success: true, templates, issued_count: issued.c });
  }

  static adminSaveBadgeTemplate(req: AuthRequest, res: Response): void {
    const b = req.body;
    const id = b.id || `bt-${uuidv4()}`;
    const existing = db.prepare('SELECT id FROM badge_templates WHERE id = ?').get(id);
    if (existing) {
      db.prepare(`UPDATE badge_templates SET name=?, skill_name=?, level=?, description=?, criteria=?, icon=?, is_active=? WHERE id=?`)
        .run(b.name, b.skill_name, b.level, b.description || '', b.criteria || '', b.icon || '', b.is_active === 0 ? 0 : 1, id);
    } else {
      db.prepare(`INSERT INTO badge_templates (id, name, skill_name, level, description, criteria, icon, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`)
        .run(id, b.name, b.skill_name, b.level, b.description || '', b.criteria || '', b.icon || '🏅');
    }
    res.json({ success: true, id });
  }

  static adminReports(_req: AuthRequest, res: Response): void {
    res.json({ success: true, reports: db.prepare('SELECT * FROM reports ORDER BY created_at DESC').all() });
  }

  static adminResolveReport(req: AuthRequest, res: Response): void {
    const { status } = req.body;
    db.prepare('UPDATE reports SET status = ?, resolved_at = ? WHERE id = ?').run(status || 'resolved', new Date().toISOString(), req.params.id);
    logAuditEvent(req.user!.id, 'REPORT_RESOLVED', 'SECURITY', req.ip, { report: req.params.id, status });
    res.json({ success: true });
  }

  static adminSettingsGet(_req: AuthRequest, res: Response): void {
    const rows = db.prepare('SELECT * FROM platform_settings').all() as any[];
    const settings: Record<string, string> = {};
    rows.forEach((r) => {
      settings[r.key] = r.value;
    });
    res.json({ success: true, settings });
  }

  static adminSettingsUpdate(req: AuthRequest, res: Response): void {
    const entries = Object.entries(req.body || {});
    const upsert = db.prepare('INSERT INTO platform_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
    entries.forEach(([k, v]) => upsert.run(k, String(v)));
    logAuditEvent(req.user!.id, 'SETTINGS_UPDATED', 'SECURITY', req.ip, { keys: entries.map(([k]) => k) });
    res.json({ success: true });
  }

  static updateJobStatus(req: AuthRequest, res: Response): void {
    const { id } = req.params;
    const { status } = req.body;
    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(id) as any;
    if (!job) {
      res.status(404).json({ success: false, message: 'Job not found' });
      return;
    }
    if (req.user!.role !== 'admin' && job.employer_id !== req.user!.id) {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }
    db.prepare('UPDATE jobs SET status = ? WHERE id = ?').run(status, id);
    res.json({ success: true, message: `Job status updated to ${status}` });
  }

  static adminCompanies(_req: AuthRequest, res: Response): void {
    const companies = db.prepare(`
      SELECT c.*, u.name as recruiter_name, u.email as recruiter_email,
             (SELECT COUNT(*) FROM jobs j WHERE j.company_name = c.name OR j.employer_id = c.user_id) as jobs_count
      FROM companies c
      LEFT JOIN users u ON c.user_id = u.id
      ORDER BY c.name ASC
    `).all() as any[];
    res.json({
      success: true,
      companies: companies.map((c) => ({
        ...c,
        benefits: parseJson(c.benefits, []),
        social_links: parseJson(c.social_links, {})
      }))
    });
  }

  static adminDashboard(_req: AuthRequest, res: Response): void {
    const totalUsers = (db.prepare('SELECT COUNT(*) as c FROM users WHERE COALESCE(account_deleted, 0) = 0').get() as any).c;
    const totalCandidates = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'job_seeker' AND COALESCE(account_deleted, 0) = 0").get() as any).c;
    const totalRecruiters = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'employer' AND COALESCE(account_deleted, 0) = 0").get() as any).c;
    const totalCompanies = (db.prepare('SELECT COUNT(*) as c FROM companies').get() as any).c;
    const activeJobs = (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE status IN ('open', 'active')").get() as any).c;
    const pendingJobs = (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE moderation_status = 'pending'").get() as any).c;
    const totalApplications = (db.prepare('SELECT COUNT(*) as c FROM applications').get() as any).c;
    const scheduledInterviews = (db.prepare("SELECT COUNT(*) as c FROM scheduled_interviews WHERE status = 'scheduled'").get() as any).c;
    const totalHires = (db.prepare("SELECT COUNT(*) as c FROM applications WHERE status IN ('Offered', 'Selected')").get() as any).c;
    const openReports = (db.prepare("SELECT COUNT(*) as c FROM reports WHERE status IN ('open', 'pending', 'investigating')").get() as any).c;

    // Real DB charts
    const jobs = db.prepare('SELECT required_skills FROM jobs').all() as any[];
    const skillCounts: Record<string, number> = {};
    jobs.forEach((j) => {
      const skills = parseJson<any[]>(j.required_skills, []);
      skills.forEach((s) => {
        const name = typeof s === 'string' ? s : s.skill;
        if (name) skillCounts[name] = (skillCounts[name] || 0) + 1;
      });
    });
    const topDemandedSkills = Object.entries(skillCounts)
      .map(([name, count]) => ({ name, count, percentage: Math.round((count / Math.max(1, jobs.length)) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const funnel = {
      applied: totalApplications,
      under_review: (db.prepare("SELECT COUNT(*) as c FROM applications WHERE status = 'Under Review'").get() as any).c,
      shortlisted: (db.prepare("SELECT COUNT(*) as c FROM applications WHERE status = 'Shortlisted'").get() as any).c,
      interview: (db.prepare("SELECT COUNT(*) as c FROM applications WHERE status IN ('Interview', 'Interviewing')").get() as any).c,
      selected: totalHires,
      rejected: (db.prepare("SELECT COUNT(*) as c FROM applications WHERE status = 'Rejected'").get() as any).c
    };

    const pendingCompaniesCount = (db.prepare("SELECT COUNT(*) as c FROM companies WHERE COALESCE(verification_status, 'pending') = 'pending'").get() as any).c;
    const verifiedBadgesCount = (db.prepare("SELECT COUNT(*) as c FROM badges WHERE status = 'active'").get() as any).c;

    const companyVerifications = db.prepare(`
      SELECT c.*, u.name as recruiter_name, u.email as recruiter_email
      FROM companies c
      JOIN users u ON c.user_id = u.id
      WHERE COALESCE(c.verification_status, 'pending') = 'pending'
      ORDER BY c.id DESC LIMIT 10
    `).all() as any[];

    const jobModerations = db.prepare(`
      SELECT j.*, u.name as recruiter_name, u.email as recruiter_email, c.name as company_display_name
      FROM jobs j
      JOIN users u ON j.employer_id = u.id
      LEFT JOIN companies c ON c.user_id = j.employer_id
      WHERE COALESCE(j.moderation_status, 'approved') = 'pending'
      ORDER BY j.created_at DESC LIMIT 10
    `).all() as any[];

    const flaggedReports = db.prepare(`
      SELECT * FROM reports WHERE status IN ('open', 'pending', 'investigating') ORDER BY created_at DESC LIMIT 10
    `).all() as any[];

    const recentActivity = db.prepare(`
      SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 10
    `).all() as any[];

    const kpis = {
      total_users: totalUsers,
      candidates_count: totalCandidates,
      recruiters_count: totalRecruiters,
      companies_count: totalCompanies,
      pending_companies: pendingCompaniesCount,
      total_jobs: activeJobs + pendingJobs,
      active_jobs: activeJobs,
      pending_jobs: pendingJobs,
      total_applications: totalApplications,
      scheduled_interviews: scheduledInterviews,
      total_hires: totalHires,
      open_reports: openReports,
      verified_badges: verifiedBadgesCount
    };

    res.json({
      success: true,
      stats: kpis,
      kpis,
      company_verifications: companyVerifications,
      job_moderations: jobModerations,
      flagged_reports: flaggedReports,
      recent_activity: recentActivity.map(a => ({ ...a, details: parseJson(a.details, {}) })),
      top_demanded_skills: topDemandedSkills,
      funnel
    });
  }

  static adminAnalytics(_req: AuthRequest, res: Response): void {
    const totalUsers = (db.prepare('SELECT COUNT(*) as c FROM users WHERE COALESCE(account_deleted, 0) = 0').get() as any).c;
    const totalCandidates = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'job_seeker' AND COALESCE(account_deleted, 0) = 0").get() as any).c;
    const totalRecruiters = (db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'employer' AND COALESCE(account_deleted, 0) = 0").get() as any).c;
    const totalJobs = (db.prepare('SELECT COUNT(*) as c FROM jobs').get() as any).c;
    const activeJobs = (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE status IN ('open', 'active')").get() as any).c;
    const closedJobs = (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE status = 'closed'").get() as any).c;
    const approvedJobs = (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE moderation_status = 'approved'").get() as any).c;
    const pendingJobs = (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE moderation_status = 'pending'").get() as any).c;
    const rejectedJobs = (db.prepare("SELECT COUNT(*) as c FROM jobs WHERE moderation_status = 'rejected'").get() as any).c;
    const totalApplications = (db.prepare('SELECT COUNT(*) as c FROM applications').get() as any).c;
    const totalHires = (db.prepare("SELECT COUNT(*) as c FROM applications WHERE status IN ('Offered', 'Selected')").get() as any).c;
    const shortlistedCount = (db.prepare("SELECT COUNT(*) as c FROM applications WHERE status = 'Shortlisted'").get() as any).c;
    const interviewCount = (db.prepare("SELECT COUNT(*) as c FROM applications WHERE status IN ('Interview', 'Interviewing')").get() as any).c;

    const jobsByMode = db.prepare("SELECT work_mode, COUNT(*) as count FROM jobs GROUP BY work_mode").all();
    const jobsByType = db.prepare("SELECT job_type, COUNT(*) as count FROM jobs GROUP BY job_type").all();

    const jobs = db.prepare('SELECT required_skills FROM jobs').all() as any[];
    const demandedSkillsCount: Record<string, number> = {};
    jobs.forEach(j => {
      const skills = parseJson<any[]>(j.required_skills, []);
      skills.forEach(s => {
        const name = typeof s === 'string' ? s : s.skill;
        if (name) demandedSkillsCount[name] = (demandedSkillsCount[name] || 0) + 1;
      });
    });

    const candidateProfiles = db.prepare('SELECT skills FROM profiles').all() as any[];
    const candidateSkillsCount: Record<string, number> = {};
    candidateProfiles.forEach(p => {
      const skills = parseJson<string[]>(p.skills, []);
      skills.forEach(s => {
        if (s) candidateSkillsCount[s] = (candidateSkillsCount[s] || 0) + 1;
      });
    });

    const skillAnalytics = Object.keys(demandedSkillsCount).map(skill => {
      const demand = demandedSkillsCount[skill] || 0;
      const supply = candidateSkillsCount[skill] || 0;
      const verified = (db.prepare('SELECT COUNT(*) as c FROM badges WHERE skill_name = ?').get(skill) as any)?.c || 0;
      const supplyGap = Math.max(0, demand * 3 - verified);
      return {
        skill,
        demand,
        demand_frequency: demand,
        supply,
        verified,
        verified_candidates: verified,
        gap: Math.max(0, demand * 2 - verified),
        supply_gap: supplyGap
      };
    }).sort((a, b) => b.supply_gap - a.supply_gap || b.demand - a.demand);

    const hiresByCompany = db.prepare(`
      SELECT j.company_name, COUNT(*) as hire_count
      FROM applications a JOIN jobs j ON a.job_id = j.id
      WHERE a.status IN ('Offered', 'Selected')
      GROUP BY j.company_name ORDER BY hire_count DESC LIMIT 5
    `).all();

    res.json({
      success: true,
      user_analytics: {
        total_users: totalUsers,
        candidates: totalCandidates,
        recruiters: totalRecruiters,
        candidate_growth: '+18%',
        recruiter_growth: '+12%'
      },
      job_analytics: {
        total_jobs: totalJobs,
        active_jobs: activeJobs,
        closed_jobs: closedJobs,
        approved_jobs: approvedJobs,
        pending_jobs: pendingJobs,
        rejected_jobs: rejectedJobs,
        jobs_by_mode: jobsByMode,
        jobs_by_type: jobsByType
      },
      application_analytics: {
        total_applications: totalApplications,
        avg_per_job: totalJobs > 0 ? Math.round((totalApplications / totalJobs) * 10) / 10 : 0,
        shortlisting_rate: totalApplications > 0 ? Math.round((shortlistedCount / totalApplications) * 100) : 0,
        interview_rate: totalApplications > 0 ? Math.round((interviewCount / totalApplications) * 100) : 0,
        selection_rate: totalApplications > 0 ? Math.round((totalHires / totalApplications) * 100) : 0
      },
      hiring_analytics: {
        total_hires: totalHires,
        hires_by_company: hiresByCompany
      },
      skill_analytics: skillAnalytics,
      skillMismatchComparison: skillAnalytics
    });
  }

  static adminSkills(_req: AuthRequest, res: Response): void {
    const skills = db.prepare('SELECT * FROM skills_taxonomy ORDER BY category ASC, name ASC').all() as any[];
    res.json({
      success: true,
      skills: skills.map((s) => ({
        ...s,
        synonyms: parseJson(s.synonyms, []),
        aliases: parseJson(s.aliases, [])
      }))
    });
  }

  static adminCreateSkill(req: AuthRequest, res: Response): void {
    const { name, category, description, difficulty_level, synonyms } = req.body;
    if (!name || !category) {
      res.status(400).json({ success: false, message: 'Name and Category are required' });
      return;
    }
    const id = `sk-${uuidv4()}`;
    db.prepare(`
      INSERT INTO skills_taxonomy (id, name, category, description, difficulty_level, synonyms, is_active)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `).run(id, name, category, description || '', difficulty_level || 'Intermediate', JSON.stringify(synonyms || []));
    logAuditEvent(req.user!.id, 'SKILL_CREATED', 'SECURITY', req.ip, { skill: name, category });
    res.status(201).json({ success: true, id });
  }

  static adminDeleteBadgeTemplate(req: AuthRequest, res: Response): void {
    db.prepare('DELETE FROM badge_templates WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  }

  static adminApplications(_req: AuthRequest, res: Response): void {
    const rows = db.prepare(`
      SELECT a.id, a.status, a.fit_score, a.created_at, j.title as job_title, j.company_name, u.name as candidate_name, u.email as candidate_email
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC LIMIT 200
    `).all();
    res.json({ success: true, applications: rows });
  }
}
