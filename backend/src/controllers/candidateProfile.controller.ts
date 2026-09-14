import bcrypt from 'bcryptjs';
import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/database.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { computeJobFitScore } from '../services/matching.service.js';

function parseJson<T>(raw: any, fallback: T): T {
  try {
    if (!raw) return fallback;
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return fallback;
  }
}

function calculateProfileCompletion(profile: any, user: any): { percent: number; missing: string[] } {
  const missing: string[] = [];
  if (!user?.name) missing.push('Full Name');
  if (!user?.email) missing.push('Email');
  if (!profile?.phone) missing.push('Phone Number');
  if (!profile?.location) missing.push('Location');
  if (!profile?.headline) missing.push('Professional Headline');
  if (!profile?.bio) missing.push('Career Summary / Bio');
  if (!profile?.preferred_job_role) missing.push('Target Job Role');

  const skills = parseJson<string[]>(profile?.skills, []);
  if (!skills || skills.length === 0) missing.push('Technical Skills');

  const softSkills = parseJson<string[]>(profile?.soft_skills, []);
  if (!softSkills || softSkills.length === 0) missing.push('Soft Skills');

  const edu = parseJson<any[]>(profile?.education_entries, []);
  if (edu.length === 0 && !profile?.education) missing.push('Education');

  const exp = parseJson<any[]>(profile?.experience_entries, []);
  if (exp.length === 0 && !profile?.experience_years) missing.push('Experience');

  const social = profile?.linkedin_url || profile?.github_url || profile?.portfolio_website;
  if (!social) missing.push('Portfolio or Social Links');

  const totalCriteria = 12;
  const completedCriteria = totalCriteria - missing.length;
  const percent = Math.max(0, Math.min(100, Math.round((completedCriteria / totalCriteria) * 100)));

  return { percent, missing };
}

export class CandidateProfileController {
  /**
   * Candidate Dashboard Data
   */
  static getDashboard(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;

    const user = db.prepare('SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = ?').get(userId) as any;
    let profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as any;
    if (!profile) {
      db.prepare('INSERT INTO profiles (id, user_id, skills) VALUES (?, ?, ?)').run(uuidv4(), userId, '[]');
      profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as any;
    }

    const { percent, missing } = calculateProfileCompletion(profile, user);

    // Applications stats
    const applications = db.prepare(`
      SELECT a.*, j.title as job_title, j.company_name, j.location as job_location, j.work_mode
      FROM applications a
      JOIN jobs j ON a.job_id = j.id
      WHERE a.user_id = ?
      ORDER BY a.created_at DESC
    `).all(userId) as any[];

    const appCounts = {
      total: applications.length,
      applied: applications.filter(a => a.status === 'applied').length,
      under_review: applications.filter(a => a.status === 'under_review' || a.status === 'reviewing').length,
      shortlisted: applications.filter(a => a.status === 'shortlisted').length,
      interview: applications.filter(a => a.status === 'interview' || a.status === 'interviewing').length,
      selected: applications.filter(a => a.status === 'selected' || a.status === 'hired').length,
      rejected: applications.filter(a => a.status === 'rejected').length
    };

    // Scheduled Interviews
    const interviews = db.prepare(`
      SELECT si.*, j.title as job_title, j.company_name
      FROM scheduled_interviews si
      JOIN jobs j ON si.job_id = j.id
      WHERE si.candidate_id = ? AND si.status != 'cancelled'
      ORDER BY si.interview_date ASC, si.interview_time ASC
      LIMIT 5
    `).all(userId) as any[];

    // Badges & Skills
    const badges = db.prepare("SELECT * FROM badges WHERE user_id = ? AND status = 'active' ORDER BY issued_at DESC").all(userId) as any[];
    const assessmentAttempts = db.prepare(`
      SELECT aa.*, a.title as assessment_title, a.category
      FROM assessment_attempts aa
      JOIN assessments a ON aa.assessment_id = a.id
      WHERE aa.user_id = ?
      ORDER BY aa.started_at DESC LIMIT 5
    `).all(userId) as any[];

    const candidateSkills = db.prepare('SELECT * FROM candidate_skills WHERE user_id = ? ORDER BY skill_name ASC').all(userId) as any[];

    // Mock Interviews
    const mockInterviews = db.prepare(`
      SELECT id, target_role as role, interview_type, overall_score, status, created_at
      FROM mock_interviews
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 5
    `).all(userId) as any[];

    // Recommended jobs using actual matching
    const openJobs = db.prepare("SELECT * FROM jobs WHERE status IN ('open', 'active') ORDER BY created_at DESC LIMIT 20").all() as any[];
    const recommendedJobs = openJobs.map(job => {
      let matchScore = 0;
      let matchedSkills: any[] = [];
      let missingSkills: any[] = [];
      try {
        const fit = computeJobFitScore(userId, job.id);
        matchScore = fit.overall_percentage;
        matchedSkills = fit.matched_skills;
        missingSkills = fit.missing_skills;
      } catch {
        matchScore = 50;
      }

      return {
        ...job,
        required_skills: parseJson(job.required_skills, []),
        preferred_skills: parseJson(job.preferred_skills, []),
        benefits: parseJson(job.benefits, []),
        match_score: matchScore,
        matched_skills: matchedSkills,
        missing_skills: missingSkills
      };
    }).sort((a, b) => b.match_score - a.match_score).slice(0, 6);

    // Saved Jobs IDs
    const savedJobIds = (db.prepare('SELECT job_id FROM saved_jobs WHERE user_id = ?').all(userId) as any[]).map(r => r.job_id);

    // Calculate average fit score across applications (matching legacy calculation: mean of fit_score, fallback 88.5)
    const avgFitScore = applications.length > 0
      ? Math.round(applications.reduce((sum, a) => sum + (Number(a.fit_score) || 0), 0) / applications.length)
      : 88.5;

    // Portfolio project count
    const portfolioCount = (db.prepare('SELECT COUNT(*) as count FROM portfolios WHERE user_id = ?').get(userId) as any)?.count || 0;

    // Active roadmap count
    const roadmapCount = (db.prepare('SELECT COUNT(*) as count FROM roadmaps WHERE user_id = ?').get(userId) as any)?.count || 0;

    res.json({
      success: true,
      dashboard: {
        user,
        profile_completion: percent,
        missing_fields: missing,
        application_stats: appCounts,
        recent_applications: applications.slice(0, 5),
        upcoming_interviews: interviews,
        badges,
        recent_assessments: assessmentAttempts,
        skills_count: candidateSkills.length,
        verified_skills_count: candidateSkills.filter(s => s.is_verified === 1).length,
        mock_interviews: mockInterviews,
        recommended_jobs: recommendedJobs,
        saved_job_ids: savedJobIds,
        avg_fit_score: avgFitScore,
        portfolio_count: portfolioCount,
        roadmap_count: roadmapCount
      }
    });
  }

  /**
   * Get Candidate Profile
   */
  static getProfile(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const user = db.prepare('SELECT id, name, email, role, avatar_url, created_at FROM users WHERE id = ?').get(userId) as any;
    let profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as any;
    if (!profile) {
      db.prepare("INSERT INTO profiles (user_id, skills) VALUES (?, ?)").run(userId, '[]');
      profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as any;
    }

    const { percent, missing } = calculateProfileCompletion(profile, user);

    const prefLocations = parseJson(profile.preferred_locations, []);
    const locationsList = prefLocations.length > 0
      ? prefLocations
      : profile.preferred_location
      ? profile.preferred_location.split(',').map((s: string) => s.trim()).filter(Boolean)
      : [];

    res.json({
      success: true,
      user,
      profile: {
        ...profile,
        target_role: profile.preferred_job_role || '',
        preferred_job_role: profile.preferred_job_role || '',
        work_mode: profile.work_preference || 'Remote',
        work_preference: profile.work_preference || 'Remote',
        expected_salary: Number(profile.expected_salary) || 0,
        linkedin_url: profile.linkedin_url || '',
        github_url: profile.github_url || '',
        portfolio_url: profile.portfolio_website || '',
        portfolio_website: profile.portfolio_website || '',
        preferred_locations: locationsList,
        skills: parseJson(profile.skills, []),
        soft_skills: parseJson(profile.soft_skills, []),
        internships: parseJson(profile.internships, []),
        education_entries: parseJson(profile.education_entries, []),
        experience_entries: parseJson(profile.experience_entries, []),
        certifications: parseJson(profile.certifications, []),
        achievements: parseJson(profile.achievements, [])
      },
      profile_completion: percent,
      missing_fields: missing
    });
  }

  /**
   * Update Candidate Profile
   */
  static updateProfile(req: AuthRequest, res: Response): void {
    try {
      const userId = req.user!.id;
      const b = req.body;

      if (b.name !== undefined || b.avatar_url !== undefined) {
        if (b.name !== undefined) {
          db.prepare('UPDATE users SET name = ? WHERE id = ?').run(b.name, userId);
        }
        if (b.avatar_url !== undefined) {
          db.prepare('UPDATE users SET avatar_url = ? WHERE id = ?').run(b.avatar_url, userId);
        }
      }

      let existing = db.prepare('SELECT user_id FROM profiles WHERE user_id = ?').get(userId) as any;
      if (!existing) {
        db.prepare("INSERT INTO profiles (user_id, skills) VALUES (?, ?)").run(userId, '[]');
      }

      // Handle aliases for target_role, work_mode, portfolio_url, preferred_locations
      if (b.target_role !== undefined && b.preferred_job_role === undefined) {
        b.preferred_job_role = b.target_role;
      }
      if (b.work_mode !== undefined && b.work_preference === undefined) {
        b.work_preference = b.work_mode;
      }
      if (b.portfolio_url !== undefined && b.portfolio_website === undefined) {
        b.portfolio_website = b.portfolio_url;
      }
      if (b.preferred_locations !== undefined) {
        if (Array.isArray(b.preferred_locations)) {
          b.preferred_location = b.preferred_locations.join(', ');
        }
      } else if (b.preferred_location !== undefined && b.preferred_locations === undefined) {
        b.preferred_locations = typeof b.preferred_location === 'string'
          ? b.preferred_location.split(',').map((s: string) => s.trim()).filter(Boolean)
          : b.preferred_location;
      }

      const updates: string[] = [];
      const params: any[] = [];

      const fieldMap: Record<string, 'string' | 'json' | 'number'> = {
        phone: 'string',
        location: 'string',
        headline: 'string',
        bio: 'string',
        experience_years: 'number',
        education: 'string',
        preferred_job_role: 'string',
        preferred_location: 'string',
        expected_salary: 'number',
        work_preference: 'string',
        linkedin_url: 'string',
        github_url: 'string',
        portfolio_website: 'string',
        skills: 'json',
        soft_skills: 'json',
        internships: 'json',
        education_entries: 'json',
        experience_entries: 'json',
        certifications: 'json',
        achievements: 'json',
        preferred_locations: 'json'
      };

      for (const [key, type] of Object.entries(fieldMap)) {
        if (b[key] !== undefined) {
          updates.push(`${key} = ?`);
          if (type === 'json') {
            params.push(typeof b[key] === 'string' ? b[key] : JSON.stringify(b[key]));
          } else if (type === 'number') {
            params.push(b[key] === '' || b[key] === null ? null : Number(b[key]));
          } else {
            params.push(b[key]);
          }
        }
      }

      if (updates.length > 0) {
        params.push(userId);
        db.prepare(`UPDATE profiles SET ${updates.join(', ')} WHERE user_id = ?`).run(...params);
      }

      // Sync technical skills to candidate_skills table
      if (b.skills && Array.isArray(b.skills)) {
        const existingCandidateSkills = (db.prepare('SELECT skill_name FROM candidate_skills WHERE user_id = ?').all(userId) as any[]).map(s => s.skill_name.toLowerCase());
        const insertSkill = db.prepare(`
          INSERT INTO candidate_skills (id, user_id, skill_name, proficiency, is_verified, source)
          VALUES (?, ?, ?, 'Intermediate', 0, 'self')
        `);
        for (const skill of b.skills) {
          if (typeof skill === 'string' && !existingCandidateSkills.includes(skill.trim().toLowerCase())) {
            insertSkill.run(uuidv4(), userId, skill.trim());
          }
        }
      }

      CandidateProfileController.getProfile(req, res);
    } catch (error: any) {
      console.error('Update candidate profile error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update candidate profile'
      });
    }
  }

  /**
   * Get Candidate Skills with Badges & Verification
   */
  static getSkills(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const skills = db.prepare('SELECT * FROM candidate_skills WHERE user_id = ? ORDER BY skill_name ASC').all(userId) as any[];
    const badges = db.prepare("SELECT * FROM badges WHERE user_id = ? AND status = 'active'").all(userId) as any[];
    const verifiedSkillNames = new Set(badges.map(b => b.skill_name.toLowerCase()));

    const enriched = skills.map(s => {
      const isVerified = s.is_verified === 1 || verifiedSkillNames.has(s.skill_name.toLowerCase());
      const badge = badges.find(b => b.skill_name.toLowerCase() === s.skill_name.toLowerCase());
      return {
        ...s,
        is_verified: isVerified ? 1 : 0,
        badge_code: badge?.badge_code,
        badge_level: badge?.level || s.proficiency
      };
    });

    res.json({
      success: true,
      skills: enriched,
      badges
    });
  }

  /**
   * Add a Skill
   */
  static addSkill(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const { skill_name, proficiency, category } = req.body;

    if (!skill_name || !skill_name.trim()) {
      res.status(400).json({ success: false, message: 'Skill name is required' });
      return;
    }

    const trimmed = skill_name.trim();
    const existing = db.prepare('SELECT id FROM candidate_skills WHERE user_id = ? AND LOWER(skill_name) = LOWER(?)').get(userId, trimmed);
    if (existing) {
      res.status(400).json({ success: false, message: 'Skill already exists in your profile' });
      return;
    }

    // Check if verified by badge
    const badge = db.prepare("SELECT id, level FROM badges WHERE user_id = ? AND LOWER(skill_name) = LOWER(?) AND status = 'active'").get(userId, trimmed) as any;
    const isVerified = badge ? 1 : 0;
    const initialProficiency = proficiency || (badge?.level ?? 'Intermediate');

    const id = uuidv4();
    db.prepare(`
      INSERT INTO candidate_skills (id, user_id, skill_name, category, proficiency, is_verified, source)
      VALUES (?, ?, ?, ?, ?, ?, 'self')
    `).run(id, userId, trimmed, category || 'Technical', initialProficiency, isVerified);

    // Sync to profile skills array
    const profile = db.prepare('SELECT skills FROM profiles WHERE user_id = ?').get(userId) as any;
    const profileSkills = parseJson<string[]>(profile?.skills, []);
    if (!profileSkills.some(s => s.toLowerCase() === trimmed.toLowerCase())) {
      profileSkills.push(trimmed);
      db.prepare('UPDATE profiles SET skills = ? WHERE user_id = ?').run(JSON.stringify(profileSkills), userId);
    }

    res.status(201).json({ success: true, message: 'Skill added', skill: { id, skill_name: trimmed, proficiency: initialProficiency, is_verified: isVerified } });
  }

  /**
   * Update Skill Proficiency
   */
  static updateSkillProficiency(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const skillId = String(req.params.id);
    const { proficiency } = req.body;

    const validLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
    if (!validLevels.includes(proficiency)) {
      res.status(400).json({ success: false, message: 'Invalid proficiency level' });
      return;
    }

    db.prepare('UPDATE candidate_skills SET proficiency = ? WHERE id = ? AND user_id = ?').run(proficiency, skillId, userId);
    res.json({ success: true, message: 'Proficiency updated' });
  }

  /**
   * Remove Skill
   */
  static removeSkill(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const skillId = String(req.params.id);

    const skill = db.prepare('SELECT skill_name FROM candidate_skills WHERE id = ? AND user_id = ?').get(skillId, userId) as any;
    if (skill) {
      db.prepare('DELETE FROM candidate_skills WHERE id = ? AND user_id = ?').run(skillId, userId);

      // Remove from profile skills array
      const profile = db.prepare('SELECT skills FROM profiles WHERE user_id = ?').get(userId) as any;
      const profileSkills = parseJson<string[]>(profile?.skills, []).filter(s => s.toLowerCase() !== skill.skill_name.toLowerCase());
      db.prepare('UPDATE profiles SET skills = ? WHERE user_id = ?').run(JSON.stringify(profileSkills), userId);
    }

    res.json({ success: true, message: 'Skill removed' });
  }

  /**
   * Saved Jobs
   */
  static getSavedJobs(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const rows = db.prepare(`
      SELECT sj.id as saved_id, sj.created_at as saved_at, j.*
      FROM saved_jobs sj
      JOIN jobs j ON sj.job_id = j.id
      WHERE sj.user_id = ?
      ORDER BY sj.created_at DESC
    `).all(userId) as any[];

    const savedJobs = rows.map(job => {
      let matchScore = 0;
      let matchedSkills: any[] = [];
      let missingSkills: any[] = [];
      try {
        const fit = computeJobFitScore(userId, job.id);
        matchScore = fit.overall_percentage;
        matchedSkills = fit.matched_skills;
        missingSkills = fit.missing_skills;
      } catch {
        matchScore = 50;
      }

      return {
        ...job,
        required_skills: parseJson(job.required_skills, []),
        preferred_skills: parseJson(job.preferred_skills, []),
        benefits: parseJson(job.benefits, []),
        match_score: matchScore,
        matched_skills: matchedSkills,
        missing_skills: missingSkills
      };
    });

    res.json({ success: true, saved_jobs: savedJobs });
  }

  static saveJob(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const { job_id } = req.body;

    if (!job_id) {
      res.status(400).json({ success: false, message: 'job_id is required' });
      return;
    }

    const job = db.prepare('SELECT id FROM jobs WHERE id = ?').get(job_id);
    if (!job) {
      res.status(404).json({ success: false, message: 'Job not found' });
      return;
    }

    try {
      db.prepare('INSERT INTO saved_jobs (id, user_id, job_id, created_at) VALUES (?, ?, ?, ?)').run(
        uuidv4(),
        userId,
        job_id,
        new Date().toISOString()
      );
      res.status(201).json({ success: true, message: 'Job saved successfully' });
    } catch {
      res.json({ success: true, message: 'Job already saved' });
    }
  }

  static unsaveJob(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const jobId = String(req.params.jobId);

    db.prepare('DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?').run(userId, jobId);
    res.json({ success: true, message: 'Job removed from saved' });
  }

  /**
   * Resumes
   */
  static getResumes(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const resumes = db.prepare('SELECT * FROM resumes WHERE user_id = ? ORDER BY is_primary DESC, created_at DESC').all(userId) as any[];
    res.json({
      success: true,
      resumes: resumes.map(r => ({
        ...r,
        suggestions: parseJson(r.suggestions, [])
      }))
    });
  }

  static uploadResume(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const { file_name, content_text, is_primary } = req.body;

    if (!file_name) {
      res.status(400).json({ success: false, message: 'File name is required' });
      return;
    }

    const existingCount = (db.prepare('SELECT COUNT(*) as c FROM resumes WHERE user_id = ?').get(userId) as any).c;
    const shouldBePrimary = is_primary || existingCount === 0 ? 1 : 0;

    if (shouldBePrimary === 1) {
      db.prepare('UPDATE resumes SET is_primary = 0 WHERE user_id = ?').run(userId);
    }

    const id = uuidv4();
    db.prepare(`
      INSERT INTO resumes (id, user_id, file_name, content_text, is_primary, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, userId, file_name, content_text || '', shouldBePrimary, new Date().toISOString());

    res.status(201).json({ success: true, message: 'Resume uploaded successfully', resume_id: id });
  }

  static setPrimaryResume(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const resumeId = String(req.params.id);

    db.prepare('UPDATE resumes SET is_primary = 0 WHERE user_id = ?').run(userId);
    db.prepare('UPDATE resumes SET is_primary = 1 WHERE id = ? AND user_id = ?').run(resumeId, userId);
    res.json({ success: true, message: 'Primary resume updated' });
  }

  static deleteResume(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const resumeId = String(req.params.id);

    db.prepare('DELETE FROM resumes WHERE id = ? AND user_id = ?').run(resumeId, userId);

    // If no primary left, make the newest one primary
    const remaining = db.prepare('SELECT id FROM resumes WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').get(userId) as any;
    if (remaining) {
      const hasPrimary = db.prepare('SELECT id FROM resumes WHERE user_id = ? AND is_primary = 1').get(userId);
      if (!hasPrimary) {
        db.prepare('UPDATE resumes SET is_primary = 1 WHERE id = ?').run(remaining.id);
      }
    }

    res.json({ success: true, message: 'Resume deleted' });
  }

  /**
   * Candidate Settings
   */
  static getSettings(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const user = db.prepare('SELECT id, name, email, role, avatar_url FROM users WHERE id = ?').get(userId) as any;
    let settings = db.prepare('SELECT * FROM candidate_settings WHERE user_id = ?').get(userId) as any;

    if (!settings) {
      const defaultJobPrefs = {
        desired_roles: ['Software Engineer'],
        work_modes: ['Remote', 'Hybrid'],
        preferred_locations: ['Remote', 'Bangalore', 'New York'],
        min_salary: 0,
        currency: 'USD'
      };
      const defaultNotifPrefs = {
        email_job_alerts: true,
        email_application_updates: true,
        email_interview_invites: true,
        email_marketing: false
      };
      const defaultPrivacyPrefs = {
        profile_visibility: 'public', // 'public' | 'recruiters_only' | 'private'
        resume_visibility: 'applied_only', // 'public' | 'applied_only'
        share_mock_interview_scores: false
      };

      db.prepare(`
        INSERT INTO candidate_settings (user_id, job_preferences, notification_preferences, privacy_preferences, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        userId,
        JSON.stringify(defaultJobPrefs),
        JSON.stringify(defaultNotifPrefs),
        JSON.stringify(defaultPrivacyPrefs),
        new Date().toISOString()
      );
      settings = db.prepare('SELECT * FROM candidate_settings WHERE user_id = ?').get(userId) as any;
    }

    res.json({
      success: true,
      user,
      settings: {
        job_preferences: parseJson(settings?.job_preferences, {}),
        notification_preferences: parseJson(settings?.notification_preferences, {}),
        privacy_preferences: parseJson(settings?.privacy_preferences, {})
      }
    });
  }

  static updateSettings(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const { job_preferences, notification_preferences, privacy_preferences, new_password, current_password, name } = req.body;

    if (name) {
      db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, userId);
    }

    // Password change
    if (new_password) {
      if (!current_password) {
        res.status(400).json({ success: false, message: 'Current password is required to set a new password' });
        return;
      }
      const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(userId) as any;
      if (!user || !bcrypt.compareSync(current_password, user.password_hash)) {
        res.status(400).json({ success: false, message: 'Current password is incorrect' });
        return;
      }
      const newHash = bcrypt.hashSync(new_password, 10);
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, userId);
    }

    const updates: string[] = ['updated_at = ?'];
    const params: any[] = [new Date().toISOString()];

    if (job_preferences !== undefined) {
      updates.push('job_preferences = ?');
      params.push(typeof job_preferences === 'string' ? job_preferences : JSON.stringify(job_preferences));
    }
    if (notification_preferences !== undefined) {
      updates.push('notification_preferences = ?');
      params.push(typeof notification_preferences === 'string' ? notification_preferences : JSON.stringify(notification_preferences));
    }
    if (privacy_preferences !== undefined) {
      updates.push('privacy_preferences = ?');
      params.push(typeof privacy_preferences === 'string' ? privacy_preferences : JSON.stringify(privacy_preferences));
    }

    params.push(userId);
    db.prepare(`UPDATE candidate_settings SET ${updates.join(', ')} WHERE user_id = ?`).run(...params);

    CandidateProfileController.getSettings(req, res);
  }

  /**
   * Interview Prep Progress Tracking
   */
  static getInterviewPrepProgress(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const progress = db.prepare('SELECT * FROM interview_prep_progress WHERE user_id = ?').all(userId) as any[];
    res.json({ success: true, progress });
  }

  static toggleInterviewPrepQuestion(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const { question_id, category, is_completed, notes } = req.body;

    if (!question_id || !category) {
      res.status(400).json({ success: false, message: 'question_id and category are required' });
      return;
    }

    const existing = db.prepare('SELECT id, is_completed FROM interview_prep_progress WHERE user_id = ? AND question_id = ?').get(userId, question_id) as any;
    const now = new Date().toISOString();

    if (existing) {
      const nextCompleted = is_completed !== undefined ? (is_completed ? 1 : 0) : (existing.is_completed ? 0 : 1);
      db.prepare(`
        UPDATE interview_prep_progress
        SET is_completed = ?, notes = COALESCE(?, notes), updated_at = ?
        WHERE id = ?
      `).run(nextCompleted, notes || null, now, existing.id);
      res.json({ success: true, is_completed: nextCompleted === 1 });
    } else {
      const id = uuidv4();
      const completed = is_completed ? 1 : 1;
      db.prepare(`
        INSERT INTO interview_prep_progress (id, user_id, question_id, category, is_completed, notes, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(id, userId, question_id, category, completed, notes || '', now);
      res.json({ success: true, is_completed: completed === 1 });
    }
  }
}
