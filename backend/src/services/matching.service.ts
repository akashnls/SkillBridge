import { db } from '../db/database.js';

export interface SkillMatchResult {
  name: string;
  is_verified: boolean;
  badge_code?: string;
  score?: number;
  level?: string;
}

export interface MissingSkill {
  name: string;
  importance: 'required' | 'preferred';
}

export interface PortfolioEvidence {
  project_title: string;
  matched_skills: string[];
  live_demo_url?: string;
  github_url?: string;
}

export interface FitScoreExplanation {
  overall_percentage: number;
  matched_skills: SkillMatchResult[];
  missing_skills: MissingSkill[];
  portfolio_evidence: PortfolioEvidence[];
  ai_explanation: string;
  confidence_level: 'High' | 'Medium' | 'Low';
  verified_badge_bonus: number;
  practical_portfolio_bonus: number;
}

export function computeJobFitScore(userId: string, jobId: string): FitScoreExplanation {
  // 1. Fetch user profile, skills, badges, portfolios
  const profileRow = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as any;
  const badgesRows = db.prepare("SELECT * FROM badges WHERE user_id = ? AND status = 'active'").all(userId) as any[];
  const portfolioRows = db.prepare('SELECT * FROM portfolios WHERE user_id = ?').all(userId) as any[];
  const jobRow = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId) as any;

  if (!jobRow) {
    throw new Error('Job not found');
  }

  const userClaimedSkills: string[] = profileRow?.skills ? JSON.parse(profileRow.skills) : [];
  const requiredSkillsList: { skill: string; weight: number }[] = JSON.parse(jobRow.required_skills || '[]');
  const preferredSkillsList: string[] = JSON.parse(jobRow.preferred_skills || '[]');

  // Create lookup maps
  const claimedSkillsLower = new Set(userClaimedSkills.map(s => s.trim().toLowerCase()));
  const verifiedBadgesMap = new Map<string, any>();
  badgesRows.forEach(b => {
    verifiedBadgesMap.set(b.skill_name.trim().toLowerCase(), b);
  });

  const matchedSkills: SkillMatchResult[] = [];
  const missingSkills: MissingSkill[] = [];
  let totalRequiredWeight = 0;
  let earnedRequiredWeight = 0;
  let verifiedBonusPoints = 0;

  // Process required skills
  for (const req of requiredSkillsList) {
    const skillNameLower = req.skill.trim().toLowerCase();
    const weight = req.weight || 1.0;
    totalRequiredWeight += weight;

    const isClaimed = claimedSkillsLower.has(skillNameLower);
    const badge = verifiedBadgesMap.get(skillNameLower);

    if (isClaimed || badge) {
      if (badge) {
        // Full score + verified credential multiplier
        earnedRequiredWeight += weight;
        verifiedBonusPoints += 5; // Extra bonus for verified credential
        matchedSkills.push({
          name: req.skill,
          is_verified: true,
          badge_code: badge.badge_code,
          score: badge.score_percentage,
          level: badge.level
        });
      } else {
        earnedRequiredWeight += weight * 0.85; // Unverified self-reported skill
        matchedSkills.push({
          name: req.skill,
          is_verified: false
        });
      }
    } else {
      missingSkills.push({
        name: req.skill,
        importance: 'required'
      });
    }
  }

  // Process preferred skills
  let earnedPreferredCount = 0;
  for (const pref of preferredSkillsList) {
    const prefNameLower = pref.trim().toLowerCase();
    const isClaimed = claimedSkillsLower.has(prefNameLower);
    const badge = verifiedBadgesMap.get(prefNameLower);

    if (isClaimed || badge) {
      earnedPreferredCount++;
      if (badge) {
        verifiedBonusPoints += 3;
        matchedSkills.push({
          name: pref,
          is_verified: true,
          badge_code: badge.badge_code,
          score: badge.score_percentage,
          level: badge.level
        });
      } else {
        matchedSkills.push({
          name: pref,
          is_verified: false
        });
      }
    } else {
      missingSkills.push({
        name: pref,
        importance: 'preferred'
      });
    }
  }

  // Check practical portfolio evidence
  const portfolioEvidence: PortfolioEvidence[] = [];
  let practicalPortfolioBonus = 0;

  portfolioRows.forEach(port => {
    const portSkills: string[] = port.skills_used ? JSON.parse(port.skills_used) : [];
    const matchedInProject = portSkills.filter(ps =>
      requiredSkillsList.some(r => r.skill.toLowerCase() === ps.toLowerCase()) ||
      preferredSkillsList.some(p => p.toLowerCase() === ps.toLowerCase())
    );

    if (matchedInProject.length > 0) {
      portfolioEvidence.push({
        project_title: port.title,
        matched_skills: matchedInProject,
        live_demo_url: port.live_demo_url,
        github_url: port.github_url
      });
      practicalPortfolioBonus += 4;
    }
  });

  practicalPortfolioBonus = Math.min(practicalPortfolioBonus, 12); // cap portfolio bonus at 12%
  verifiedBonusPoints = Math.min(verifiedBonusPoints, 15); // cap verified bonus at 15%

  // Compute Base Raw Percentage
  const baseReqPercentage = totalRequiredWeight > 0 ? (earnedRequiredWeight / totalRequiredWeight) * 75 : 0;
  const prefPercentage = preferredSkillsList.length > 0 ? (earnedPreferredCount / preferredSkillsList.length) * 15 : 10;

  let totalScore = baseReqPercentage + prefPercentage + verifiedBonusPoints + practicalPortfolioBonus;
  totalScore = Math.min(Math.max(Math.round(totalScore * 10) / 10, 10), 99.5);

  let confidenceLevel: 'High' | 'Medium' | 'Low' = 'Low';
  if (matchedSkills.filter(s => s.is_verified).length >= 2 || portfolioEvidence.length >= 2) {
    confidenceLevel = 'High';
  } else if (matchedSkills.length >= 2) {
    confidenceLevel = 'Medium';
  }

  // Synthesize explainable AI narrative
  const verifiedCount = matchedSkills.filter(s => s.is_verified).length;
  const missingReqCount = missingSkills.filter(s => s.importance === 'required').length;

  let aiExplanation = '';
  if (totalScore >= 80) {
    aiExplanation = `Outstanding candidate compatibility (${totalScore}%). Candidate demonstrates ${matchedSkills.length} matching competencies, with ${verifiedCount} backed by tamper-proof digital micro-credentials. `;
    if (portfolioEvidence.length > 0) {
      aiExplanation += `Practical project evidence (${portfolioEvidence.map(p => `"${p.project_title}"`).join(', ')}) provides empirical proof of applied competency. `;
    }
    if (missingSkills.length > 0) {
      aiExplanation += `Minor skill gaps identified: ${missingSkills.map(m => m.name).join(', ')}. Recommend 1-click Skill Gap Roadmap to reach 100% readiness.`;
    }
  } else if (totalScore >= 55) {
    aiExplanation = `Moderate candidate compatibility (${totalScore}%). Demonstrates solid foundation in ${matchedSkills.map(s => s.name).slice(0, 3).join(', ')}. `;
    if (missingReqCount > 0) {
      aiExplanation += `Key missing requirements include ${missingSkills.filter(m => m.importance === 'required').map(m => m.name).join(', ')}. `;
    }
    aiExplanation += `Candidate can boost this score by upskilling via the personalized 4-step roadmap and completing micro-credential assessments.`;
  } else {
    aiExplanation = `Emerging candidate profile (${totalScore}%). Demonstrates preliminary interest but lacks several core required proficiencies (${missingSkills.slice(0, 3).map(m => m.name).join(', ')}). Immediate enrollment in a guided learning roadmap is recommended.`;
  }

  return {
    overall_percentage: totalScore,
    matched_skills: matchedSkills,
    missing_skills: missingSkills,
    portfolio_evidence: portfolioEvidence,
    ai_explanation: aiExplanation,
    confidence_level: confidenceLevel,
    verified_badge_bonus: verifiedBonusPoints,
    practical_portfolio_bonus: practicalPortfolioBonus
  };
}

export interface DeterministicMatchResult {
  overall_percentage: number;
  skill_match_percentage: number;
  breakdown: {
    required_skills: { score: number; max: number; matched: string[]; missing: string[] };
    preferred_skills: { score: number; max: number; matched: string[]; missing: string[] };
    experience: { score: number; max: number; candidate_years: number; expected: string };
    education: { score: number; max: number; candidate_edu: string; expected: string };
    location_preference: { score: number; max: number; match_detail: string };
  };
  matched_skills: string[];
  missing_skills: string[];
  verified_skills: string[];
}

export function computeDeterministicMatch(userId: string, jobId: string): DeterministicMatchResult {
  const profile = db.prepare('SELECT * FROM profiles WHERE user_id = ?').get(userId) as any;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as any;
  const badges = db.prepare("SELECT * FROM badges WHERE user_id = ? AND status = 'active'").all(userId) as any[];
  const candidateSkillsRows = db.prepare('SELECT skill_name FROM candidate_skills WHERE user_id = ?').all(userId) as any[];
  const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(jobId) as any;

  if (!job) {
    throw new Error('Job not found');
  }

  // 1. Gather all candidate skills
  const claimedSkills: string[] = profile?.skills ? JSON.parse(profile.skills) : [];
  const verifiedBadgeSkillNames = badges.map(b => b.skill_name.trim());
  const skillSet = new Set<string>();
  claimedSkills.forEach(s => skillSet.add(s.trim().toLowerCase()));
  candidateSkillsRows.forEach(r => skillSet.add(r.skill_name.trim().toLowerCase()));
  verifiedBadgeSkillNames.forEach(s => skillSet.add(s.toLowerCase()));

  // 2. Parse Job Requirements
  const rawReq: any[] = JSON.parse(job.required_skills || '[]');
  const reqSkills: string[] = rawReq.map(r => typeof r === 'string' ? r : r.skill).filter(Boolean);
  const rawPref: string[] = JSON.parse(job.preferred_skills || '[]');
  const prefSkills: string[] = Array.isArray(rawPref) ? rawPref.filter(Boolean) : [];

  // Required Skills Match (50%)
  const matchedRequired: string[] = [];
  const missingRequired: string[] = [];
  reqSkills.forEach(req => {
    const lower = req.trim().toLowerCase();
    const hasMatch = Array.from(skillSet).some(s => s === lower || s.includes(lower) || lower.includes(s));
    if (hasMatch) {
      matchedRequired.push(req);
    } else {
      missingRequired.push(req);
    }
  });

  const reqScore = reqSkills.length > 0 ? Math.round((matchedRequired.length / reqSkills.length) * 50 * 10) / 10 : 50;

  // Preferred Skills Match (20%)
  const matchedPreferred: string[] = [];
  const missingPreferred: string[] = [];
  prefSkills.forEach(pref => {
    const lower = pref.trim().toLowerCase();
    const hasMatch = Array.from(skillSet).some(s => s === lower || s.includes(lower) || lower.includes(s));
    if (hasMatch) {
      matchedPreferred.push(pref);
    } else {
      missingPreferred.push(pref);
    }
  });

  const prefScore = prefSkills.length > 0 ? Math.round((matchedPreferred.length / prefSkills.length) * 20 * 10) / 10 : 20;

  // Experience Match (15%)
  const expYears = Number(profile?.experience_years || 0);
  let expectedExpYears = 1;
  const expLvl = (job.experience_level || '').toLowerCase();
  if (expLvl.includes('entry') || expLvl.includes('0-1')) expectedExpYears = 0;
  else if (expLvl.includes('junior') || expLvl.includes('1-2') || expLvl.includes('1-3')) expectedExpYears = 1.5;
  else if (expLvl.includes('mid') || expLvl.includes('3-5')) expectedExpYears = 3;
  else if (expLvl.includes('senior') || expLvl.includes('5+')) expectedExpYears = 5;

  let expScore = 15;
  if (expectedExpYears > 0) {
    if (expYears >= expectedExpYears) {
      expScore = 15;
    } else {
      expScore = Math.max(5, Math.round((expYears / expectedExpYears) * 15 * 10) / 10);
    }
  }

  // Education Match (10%)
  const candEdu = (profile?.education || '').toLowerCase();
  const jobEduReq = (job.education_requirement || '').toLowerCase();
  let eduScore = 10;
  if (jobEduReq && !candEdu.includes('degree') && !candEdu.includes('b.') && !candEdu.includes('m.') && !candEdu.includes('bachelor')) {
    eduScore = 7;
  }

  // Location / Work Preference Match (5%)
  const candLoc = (profile?.location || profile?.preferred_location || '').toLowerCase();
  const candPref = (profile?.work_preference || '').toLowerCase();
  const jobLoc = (job.location || '').toLowerCase();
  const jobWorkMode = (job.work_mode || 'hybrid').toLowerCase();

  let locScore = 5;
  const isRemoteFriendly = jobWorkMode.includes('remote') || jobLoc.includes('remote');
  const locationMatch = candLoc && jobLoc && (candLoc.includes(jobLoc) || jobLoc.includes(candLoc));
  const workModeMatch = candPref ? candPref.includes(jobWorkMode) : true;

  if (isRemoteFriendly) {
    locScore = 5;
  } else if (locationMatch && workModeMatch) {
    locScore = 5;
  } else if (locationMatch || workModeMatch) {
    locScore = 3.5;
  } else {
    locScore = 2.5;
  }

  const overall = Math.min(100, Math.round((reqScore + prefScore + expScore + eduScore + locScore) * 10) / 10);
  const totalSkillCount = reqSkills.length + prefSkills.length;
  const totalMatchedSkills = matchedRequired.length + matchedPreferred.length;
  const skillMatchPct = totalSkillCount > 0 ? Math.round((totalMatchedSkills / totalSkillCount) * 100) : 100;

  return {
    overall_percentage: overall,
    skill_match_percentage: skillMatchPct,
    breakdown: {
      required_skills: {
        score: reqScore,
        max: 50,
        matched: matchedRequired,
        missing: missingRequired
      },
      preferred_skills: {
        score: prefScore,
        max: 20,
        matched: matchedPreferred,
        missing: missingPreferred
      },
      experience: {
        score: expScore,
        max: 15,
        candidate_years: expYears,
        expected: job.experience_level || 'Not specified'
      },
      education: {
        score: eduScore,
        max: 10,
        candidate_edu: profile?.education || 'Standard qualifications',
        expected: job.education_requirement || 'Any technical background'
      },
      location_preference: {
        score: locScore,
        max: 5,
        match_detail: isRemoteFriendly ? 'Remote position compatible' : locationMatch ? 'Location match' : 'Relocation / Remote discussion needed'
      }
    },
    matched_skills: [...matchedRequired, ...matchedPreferred],
    missing_skills: [...missingRequired, ...missingPreferred],
    verified_skills: verifiedBadgeSkillNames.filter(v => [...matchedRequired, ...matchedPreferred].some(m => m.toLowerCase() === v.toLowerCase()))
  };
}
