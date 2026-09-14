import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db/database.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import {
  MockInterviewAIService,
  CandidateContext,
  JobContext,
  InterviewQuestion,
  AnswerEvaluation
} from '../services/mockInterviewAI.service.js';
import { createNotification } from '../services/notify.service.js';
import { logAuditEvent } from '../middleware/audit.middleware.js';

function parseJson<T>(raw: any, fallback: T): T {
  try {
    if (!raw) return fallback;
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return fallback;
  }
}

export class MockInterviewController {
  /**
   * Start a new Mock Interview session
   */
  static startSession(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const {
      role = 'Full Stack Developer',
      interview_type = 'Technical',
      difficulty = 'Intermediate',
      duration_minutes = 20,
      job_id = null
    } = req.body;

    // Fetch user & profile for personalization
    const user = db.prepare('SELECT name FROM users WHERE id = ?').get(userId) as any;
    const profile = db.prepare('SELECT headline, skills, education, experience_years FROM profiles WHERE user_id = ?').get(userId) as any;
    const portfolios = db.prepare('SELECT title as project_title, skills_used, description FROM portfolios WHERE user_id = ?').all(userId) as any[];
    const badges = db.prepare("SELECT skill_name, level, score_percentage FROM badges WHERE user_id = ? AND status = 'active'").all(userId) as any[];

    const candidateContext: CandidateContext = {
      name: user?.name || 'Candidate',
      skills: parseJson(profile?.skills, []),
      experience_years: profile?.experience_years || 0,
      headline: profile?.headline,
      education: profile?.education,
      portfolio_projects: portfolios.map(p => ({
        title: p.project_title,
        skills_used: parseJson(p.skills_used, []),
        description: p.description || ''
      })),
      badges
    };

    // If practicing for a specific job, fetch job details
    let jobContext: JobContext | null = null;
    let jobTitle = '';
    if (job_id) {
      const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(job_id) as any;
      if (job) {
        jobTitle = job.title;
        jobContext = {
          title: job.title,
          description: job.description || '',
          required_skills: parseJson(job.required_skills, []),
          preferred_skills: parseJson(job.preferred_skills, []),
          experience_level: job.experience_level || 'Mid-Level',
          responsibilities: job.responsibilities || ''
        };
      }
    }

    const targetRole = jobTitle || role;
    const numQuestions = MockInterviewAIService.questionsForDuration(Number(duration_minutes));
    const questions = MockInterviewAIService.selectQuestions(
      targetRole,
      interview_type,
      difficulty,
      numQuestions,
      jobContext,
      candidateContext
    );

    const greeting = MockInterviewAIService.generateGreeting(
      targetRole,
      interview_type,
      difficulty,
      user?.name || 'there'
    );

    const sessionId = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO mock_interviews (
        id, user_id, target_role, role, job_id, interview_type, difficulty, duration_minutes,
        questions, answers, overall_score, category_scores, feedback,
        strengths, areas_to_improve, recommendations, status, conversation_log, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, '', '[]', '[]', '[]', 'in_progress', '[]', ?)
    `).run(
      sessionId,
      userId,
      targetRole,
      targetRole,
      job_id || null,
      interview_type,
      difficulty,
      Number(duration_minutes),
      JSON.stringify(questions),
      JSON.stringify([]),
      JSON.stringify({}),
      now
    );

    res.status(201).json({
      success: true,
      session: {
        id: sessionId,
        role: targetRole,
        job_id,
        interview_type,
        difficulty,
        duration_minutes: Number(duration_minutes),
        greeting,
        total_questions: questions.length,
        current_question_index: 0,
        current_question: questions[0],
        status: 'in_progress'
      }
    });
  }

  /**
   * Submit an answer to the current question
   */
  static submitAnswer(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const sessionId = String(req.params.id);
    const { answer, question_id } = req.body;

    if (!answer || !answer.trim()) {
      res.status(400).json({ success: false, message: 'Answer cannot be empty' });
      return;
    }

    const session = db.prepare('SELECT * FROM mock_interviews WHERE id = ? AND user_id = ?').get(sessionId, userId) as any;
    if (!session) {
      res.status(404).json({ success: false, message: 'Mock interview session not found' });
      return;
    }

    if (session.status === 'completed') {
      res.status(400).json({ success: false, message: 'This interview session is already completed' });
      return;
    }

    const questions: InterviewQuestion[] = parseJson(session.questions, []);
    const answers: Array<{
      question_id: string;
      question: string;
      answer: string;
      evaluation: AnswerEvaluation;
      answered_at: string;
    }> = parseJson(session.answers, []);

    // Find current question
    let currentQuestion = questions.find(q => q.id === question_id);
    if (!currentQuestion) {
      currentQuestion = questions[answers.length] || questions[0];
    }

    // Evaluate answer with AI engine
    const evaluation = MockInterviewAIService.evaluateAnswer(
      currentQuestion.question,
      answer,
      currentQuestion.expected_keywords || [],
      session.difficulty || 'Intermediate'
    );

    // Save answer & evaluation
    answers.push({
      question_id: currentQuestion.id,
      question: currentQuestion.question,
      answer,
      evaluation,
      answered_at: new Date().toISOString()
    });

    let nextQuestion: InterviewQuestion | null = null;
    let isComplete = false;

    // Check if we should inject a follow-up question
    const alreadyHadFollowUp = questions.some(q => q.follow_up);
    let followUp: InterviewQuestion | null = null;

    if (!alreadyHadFollowUp && answers.length < questions.length) {
      followUp = MockInterviewAIService.generateFollowUp(
        currentQuestion.question,
        answer,
        currentQuestion.skill_focus,
        session.role
      );
    }

    if (followUp) {
      // Insert follow-up immediately after the current question index
      const insertIndex = answers.length;
      questions.splice(insertIndex, 0, followUp);
      nextQuestion = followUp;
    } else {
      // Look for next question
      const answeredIds = new Set(answers.map(a => a.question_id));
      nextQuestion = questions.find(q => !answeredIds.has(q.id)) || null;
    }

    if (!nextQuestion) {
      isComplete = true;
    }

    // Update database
    db.prepare('UPDATE mock_interviews SET questions = ?, answers = ? WHERE id = ?').run(
      JSON.stringify(questions),
      JSON.stringify(answers),
      sessionId
    );

    if (isComplete) {
      // Auto-complete the session
      MockInterviewController.finalizeSession(sessionId, userId, res, req.ip);
      return;
    }

    const nextIndex = answers.length;

    res.json({
      success: true,
      evaluation,
      next_question: nextQuestion,
      current_question_index: nextIndex,
      total_questions: questions.length,
      is_complete: false
    });
  }

  /**
   * Complete the session and calculate overall feedback
   */
  static completeSession(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const sessionId = String(req.params.id);
    MockInterviewController.finalizeSession(sessionId, userId, res, req.ip);
  }

  private static finalizeSession(sessionId: string, userId: string, res: Response, ipAddress?: string | string[]): void {
    const session = db.prepare('SELECT * FROM mock_interviews WHERE id = ? AND user_id = ?').get(sessionId, userId) as any;
    if (!session) {
      res.status(404).json({ success: false, message: 'Session not found' });
      return;
    }

    const answers: Array<{
      question_id: string;
      question: string;
      answer: string;
      evaluation: AnswerEvaluation;
    }> = parseJson(session.answers, []);

    const qaList = answers.map(a => ({
      question: a.question,
      answer: a.answer,
      evaluation: a.evaluation
    }));

    const feedback = MockInterviewAIService.generateSessionFeedback(qaList, session.role);
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE mock_interviews
      SET overall_score = ?,
          category_scores = ?,
          feedback = ?,
          strengths = ?,
          areas_to_improve = ?,
          recommendations = ?,
          status = 'completed',
          completed_at = ?
      WHERE id = ?
    `).run(
      feedback.overall_score,
      JSON.stringify(feedback.category_scores),
      `Completed ${session.interview_type} mock interview for ${session.role}. Overall performance: ${feedback.overall_score}/100.`,
      JSON.stringify(feedback.strengths),
      JSON.stringify(feedback.areas_to_improve),
      JSON.stringify(feedback.recommendations),
      now,
      sessionId
    );

    // Notify candidate
    createNotification(
      userId,
      'assessment_completed',
      'AI Mock Interview Completed',
      `You scored ${feedback.overall_score}/100 on your ${session.role} mock interview!`,
      `/candidate/mock-interview/history`
    );

    // Log audit event (matching legacy interview.controller.ts saveSession)
    const targetRole = session.role || session.target_role || 'General Role';
    logAuditEvent(userId, 'MOCK_INTERVIEW_COMPLETED', 'AUTH', ipAddress || '127.0.0.1', {
      interviewId: sessionId,
      target_role: targetRole,
      overall_score: feedback.overall_score
    });

    const updated = db.prepare('SELECT * FROM mock_interviews WHERE id = ?').get(sessionId) as any;

    res.json({
      success: true,
      message: 'Interview session completed successfully',
      is_complete: true,
      session: {
        ...updated,
        questions: parseJson(updated.questions, []),
        answers: parseJson(updated.answers, []),
        category_scores: parseJson(updated.category_scores, {}),
        strengths: parseJson(updated.strengths, []),
        areas_to_improve: parseJson(updated.areas_to_improve, []),
        recommendations: parseJson(updated.recommendations, [])
      }
    });
  }

  /**
   * Get single session by ID
   */
  static getSession(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const sessionId = String(req.params.id);

    const session = db.prepare('SELECT * FROM mock_interviews WHERE id = ?').get(sessionId) as any;
    if (!session) {
      res.status(404).json({ success: false, message: 'Session not found' });
      return;
    }

    // Privacy check: candidate can only view their own session
    // Recruiters/employers only allowed if candidate opted to share or if user is admin
    if (session.user_id !== userId && req.user!.role !== 'admin') {
      res.status(403).json({ success: false, message: 'Access denied to this mock interview' });
      return;
    }

    res.json({
      success: true,
      session: {
        ...session,
        questions: parseJson(session.questions, []),
        answers: parseJson(session.answers, []),
        category_scores: parseJson(session.category_scores, {}),
        strengths: parseJson(session.strengths, []),
        areas_to_improve: parseJson(session.areas_to_improve, []),
        recommendations: parseJson(session.recommendations, [])
      }
    });
  }

  /**
   * Get history of mock interviews for current user
   */
  static getHistory(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const rows = db.prepare(`
      SELECT id, role, job_id, interview_type, difficulty, duration_minutes,
             overall_score, category_scores, feedback, status, created_at, completed_at
      FROM mock_interviews
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(userId) as any[];

    const history = rows.map(r => ({
      ...r,
      category_scores: parseJson(r.category_scores, {})
    }));

    res.json({ success: true, history });
  }

  /**
   * Delete a mock interview session
   */
  static deleteSession(req: AuthRequest, res: Response): void {
    const userId = req.user!.id;
    const sessionId = String(req.params.id);

    db.prepare('DELETE FROM mock_interviews WHERE id = ? AND user_id = ?').run(sessionId, userId);
    res.json({ success: true, message: 'Mock interview session deleted' });
  }
}
