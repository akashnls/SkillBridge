/**
 * Mock Interview AI Service
 * Clean abstraction with heuristic fallback and optional external AI provider.
 */

export interface InterviewQuestion {
  id: string;
  question: string;
  skill_focus: string;
  expected_keywords: string[];
  difficulty: string;
  follow_up: boolean;
}

export interface AnswerEvaluation {
  score: number;
  technical_knowledge: number;
  communication: number;
  problem_solving: number;
  answer_relevance: number;
  confidence: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
}

export interface SessionFeedback {
  overall_score: number;
  category_scores: {
    technical_knowledge: number;
    communication: number;
    problem_solving: number;
    answer_relevance: number;
    confidence: number;
  };
  strengths: string[];
  areas_to_improve: string[];
  recommendations: string[];
}

export interface CandidateContext {
  name: string;
  skills: string[];
  experience_years: number;
  headline?: string;
  education?: string;
  portfolio_projects?: Array<{ title: string; skills_used: string[]; description: string }>;
  badges?: Array<{ skill_name: string; level: string; score_percentage: number }>;
}

export interface JobContext {
  title: string;
  description: string;
  required_skills: Array<{ skill: string; weight?: number }>;
  preferred_skills: string[];
  experience_level: string;
  responsibilities?: string;
}

// ===========================
// Role-specific question banks
// ===========================

const ROLE_QUESTIONS: Record<string, Array<{
  question: string;
  skill_focus: string;
  keywords: string[];
  difficulty: string;
  types: string[];
}>> = {
  'full stack developer': [
    { question: 'Can you explain the difference between server-side rendering and client-side rendering? When would you choose each approach?', skill_focus: 'Web Architecture', keywords: ['SSR', 'CSR', 'SEO', 'performance', 'hydration', 'Next.js'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'How do you handle state management in a complex web application? Walk me through your approach.', skill_focus: 'State Management', keywords: ['Redux', 'Context', 'Zustand', 'global state', 'local state', 'caching'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'Describe your approach to designing a RESTful API. What principles do you follow?', skill_focus: 'API Design', keywords: ['REST', 'endpoints', 'HTTP methods', 'status codes', 'versioning', 'authentication'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'How do you ensure security in a full-stack application? What are the most critical vulnerabilities you guard against?', skill_focus: 'Security', keywords: ['XSS', 'CSRF', 'SQL injection', 'authentication', 'authorization', 'OWASP'], difficulty: 'Advanced', types: ['Technical'] },
    { question: 'Tell me about a challenging bug you encountered in production. How did you debug and resolve it?', skill_focus: 'Problem Solving', keywords: ['debugging', 'logs', 'reproduction', 'root cause', 'fix', 'testing'], difficulty: 'Intermediate', types: ['Behavioral', 'Technical'] },
    { question: 'How do you optimize database queries for performance in a web application?', skill_focus: 'Database Optimization', keywords: ['indexing', 'query plan', 'N+1', 'caching', 'normalization', 'pagination'], difficulty: 'Advanced', types: ['Technical'] },
  ],
  'frontend developer': [
    { question: 'How do you approach responsive design and ensure your applications work across different devices?', skill_focus: 'Responsive Design', keywords: ['media queries', 'flexbox', 'grid', 'mobile-first', 'breakpoints', 'viewport'], difficulty: 'Beginner', types: ['Technical'] },
    { question: 'Explain the virtual DOM and how frameworks like React use it for efficient rendering.', skill_focus: 'React/Framework Knowledge', keywords: ['virtual DOM', 'diffing', 'reconciliation', 'render', 'performance', 'component'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'How do you handle accessibility (a11y) in your frontend applications?', skill_focus: 'Accessibility', keywords: ['ARIA', 'screen reader', 'keyboard navigation', 'contrast', 'semantic HTML', 'WCAG'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'What strategies do you use for optimizing frontend performance and reducing load times?', skill_focus: 'Performance', keywords: ['lazy loading', 'code splitting', 'caching', 'minification', 'CDN', 'bundle size'], difficulty: 'Advanced', types: ['Technical'] },
    { question: 'Describe a UI/UX challenge you faced and how you solved it.', skill_focus: 'Problem Solving', keywords: ['user research', 'iteration', 'feedback', 'usability', 'A/B testing', 'design'], difficulty: 'Intermediate', types: ['Behavioral'] },
  ],
  'backend developer': [
    { question: 'How do you design a database schema for a complex application? Walk me through your process.', skill_focus: 'Database Design', keywords: ['normalization', 'relationships', 'indexes', 'constraints', 'migration', 'ERD'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'Explain the concept of microservices. When would you choose microservices over a monolith?', skill_focus: 'Architecture', keywords: ['microservices', 'monolith', 'scaling', 'deployment', 'communication', 'API gateway'], difficulty: 'Advanced', types: ['Technical'] },
    { question: 'How do you implement authentication and authorization in a backend system?', skill_focus: 'Security', keywords: ['JWT', 'OAuth', 'session', 'RBAC', 'middleware', 'encryption'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'Describe how you would handle high traffic and scaling challenges in a backend service.', skill_focus: 'Scalability', keywords: ['load balancing', 'caching', 'horizontal scaling', 'database replication', 'queue', 'CDN'], difficulty: 'Advanced', types: ['Technical'] },
    { question: 'What is your approach to error handling and logging in production systems?', skill_focus: 'Reliability', keywords: ['try-catch', 'logging', 'monitoring', 'alerting', 'graceful degradation', 'retry'], difficulty: 'Intermediate', types: ['Technical'] },
  ],
  'python developer': [
    { question: 'Explain the difference between lists, tuples, and sets in Python. When would you use each?', skill_focus: 'Python Fundamentals', keywords: ['list', 'tuple', 'set', 'mutable', 'immutable', 'hashable', 'performance'], difficulty: 'Beginner', types: ['Technical'] },
    { question: 'How do decorators work in Python? Can you give a practical example?', skill_focus: 'Python Advanced', keywords: ['decorator', 'wrapper', 'closure', '@', 'functools', 'higher-order function'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'Describe your experience with Python web frameworks. Compare Flask and Django.', skill_focus: 'Web Frameworks', keywords: ['Flask', 'Django', 'routing', 'ORM', 'middleware', 'template'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'How do you handle concurrency and parallelism in Python?', skill_focus: 'Concurrency', keywords: ['threading', 'asyncio', 'multiprocessing', 'GIL', 'async/await', 'concurrent.futures'], difficulty: 'Advanced', types: ['Technical'] },
    { question: 'What testing strategies do you use for Python applications?', skill_focus: 'Testing', keywords: ['pytest', 'unittest', 'mock', 'fixture', 'coverage', 'TDD'], difficulty: 'Intermediate', types: ['Technical'] },
  ],
  'java developer': [
    { question: 'Explain the key principles of object-oriented programming and how Java implements them.', skill_focus: 'OOP', keywords: ['encapsulation', 'inheritance', 'polymorphism', 'abstraction', 'interface', 'class'], difficulty: 'Beginner', types: ['Technical'] },
    { question: 'How does the Java garbage collector work? What are the different types?', skill_focus: 'JVM', keywords: ['garbage collector', 'heap', 'GC algorithms', 'memory management', 'G1', 'young/old generation'], difficulty: 'Advanced', types: ['Technical'] },
    { question: 'Describe the Spring Boot framework and its key features.', skill_focus: 'Spring', keywords: ['Spring Boot', 'dependency injection', 'auto-configuration', 'REST', 'JPA', 'annotations'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'How do you handle multi-threading and concurrency in Java?', skill_focus: 'Concurrency', keywords: ['Thread', 'Runnable', 'synchronized', 'ExecutorService', 'CompletableFuture', 'concurrent collections'], difficulty: 'Advanced', types: ['Technical'] },
    { question: 'What design patterns do you commonly use in Java development?', skill_focus: 'Design Patterns', keywords: ['Singleton', 'Factory', 'Observer', 'Strategy', 'Builder', 'MVC'], difficulty: 'Intermediate', types: ['Technical'] },
  ],
  'software engineer': [
    { question: 'How do you approach system design for a large-scale application?', skill_focus: 'System Design', keywords: ['requirements', 'architecture', 'scalability', 'trade-offs', 'CAP theorem', 'load balancing'], difficulty: 'Advanced', types: ['Technical'] },
    { question: 'Explain the CI/CD pipeline you have worked with. How does it improve development?', skill_focus: 'DevOps', keywords: ['CI/CD', 'pipeline', 'automated testing', 'deployment', 'Docker', 'GitHub Actions'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'How do you write clean, maintainable code? What principles do you follow?', skill_focus: 'Code Quality', keywords: ['SOLID', 'DRY', 'KISS', 'refactoring', 'code review', 'documentation'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'Describe a time when you had to make a significant architectural decision. What factors did you consider?', skill_focus: 'Decision Making', keywords: ['trade-offs', 'requirements', 'scalability', 'cost', 'team', 'timeline'], difficulty: 'Advanced', types: ['Behavioral'] },
    { question: 'How do you approach debugging a performance bottleneck in production?', skill_focus: 'Performance', keywords: ['profiling', 'monitoring', 'bottleneck', 'optimization', 'metrics', 'APM'], difficulty: 'Advanced', types: ['Technical'] },
  ],
  'data analyst': [
    { question: 'How would you handle missing data and outliers in a large dataset?', skill_focus: 'Data Cleaning', keywords: ['imputation', 'outliers', 'distribution', 'Pandas', 'validation', 'transformation'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'How would you optimize a slow-running SQL query with multiple joins?', skill_focus: 'SQL Optimization', keywords: ['indexing', 'execution plan', 'joins', 'aggregation', 'partitioning', 'subquery'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'Describe a data visualization or report that influenced a business decision.', skill_focus: 'Business Impact', keywords: ['KPIs', 'stakeholders', 'visualization', 'actionable insights', 'dashboard', 'metrics'], difficulty: 'Intermediate', types: ['Behavioral'] },
    { question: 'What statistical methods do you commonly use in your analysis?', skill_focus: 'Statistics', keywords: ['regression', 'hypothesis testing', 'correlation', 'distribution', 'significance', 'sampling'], difficulty: 'Intermediate', types: ['Technical'] },
    { question: 'How do you ensure data quality and integrity in your analysis pipeline?', skill_focus: 'Data Quality', keywords: ['validation', 'consistency', 'completeness', 'deduplication', 'schema', 'testing'], difficulty: 'Intermediate', types: ['Technical'] },
  ],
};

const HR_QUESTIONS = [
  { question: 'Tell me about yourself and what motivates you in your career.', skill_focus: 'Self-Awareness', keywords: ['passion', 'growth', 'goals', 'experience', 'motivation', 'values'], difficulty: 'Beginner', types: ['HR'] },
  { question: 'Where do you see yourself in 5 years?', skill_focus: 'Career Planning', keywords: ['growth', 'leadership', 'skills', 'contribution', 'goals', 'learning'], difficulty: 'Beginner', types: ['HR'] },
  { question: 'Why do you want to work at this company?', skill_focus: 'Company Research', keywords: ['culture', 'mission', 'product', 'growth', 'team', 'values'], difficulty: 'Beginner', types: ['HR'] },
  { question: 'What are your salary expectations?', skill_focus: 'Negotiation', keywords: ['market rate', 'research', 'value', 'benefits', 'growth', 'flexibility'], difficulty: 'Intermediate', types: ['HR'] },
  { question: 'What is your greatest strength and how has it helped you professionally?', skill_focus: 'Self-Assessment', keywords: ['strength', 'example', 'impact', 'team', 'results', 'growth'], difficulty: 'Beginner', types: ['HR'] },
];

const BEHAVIORAL_QUESTIONS = [
  { question: 'Tell me about a time you faced a conflict with a team member. How did you resolve it?', skill_focus: 'Conflict Resolution', keywords: ['conflict', 'communication', 'compromise', 'empathy', 'resolution', 'outcome'], difficulty: 'Intermediate', types: ['Behavioral'] },
  { question: 'Describe a situation where you had to meet a tight deadline. How did you manage your time?', skill_focus: 'Time Management', keywords: ['prioritization', 'deadline', 'planning', 'delegation', 'focus', 'delivered'], difficulty: 'Intermediate', types: ['Behavioral'] },
  { question: 'Tell me about a project that failed. What did you learn from it?', skill_focus: 'Learning from Failure', keywords: ['failure', 'lesson', 'improvement', 'reflection', 'change', 'growth'], difficulty: 'Advanced', types: ['Behavioral'] },
  { question: 'Describe a time when you went above and beyond your job responsibilities.', skill_focus: 'Initiative', keywords: ['initiative', 'proactive', 'impact', 'recognition', 'team', 'results'], difficulty: 'Intermediate', types: ['Behavioral'] },
  { question: 'How do you handle feedback, especially when it is critical?', skill_focus: 'Receptiveness', keywords: ['feedback', 'constructive', 'improvement', 'openness', 'action', 'growth'], difficulty: 'Beginner', types: ['Behavioral'] },
];


export class MockInterviewAIService {
  /**
   * Generate an opening greeting message for the interview.
   */
  static generateGreeting(role: string, type: string, difficulty: string, candidateName: string): string {
    return `Hello ${candidateName}! I'm your AI interview coach for today. We'll be doing a ${difficulty.toLowerCase()} level ${type.toLowerCase()} interview for the ${role} role. I'll ask you one question at a time, evaluate your answer, and then ask a follow-up or move to the next topic. Take your time to think before answering. Let's begin!`;
  }

  /**
   * Select questions based on role, type, difficulty, and optionally job context.
   */
  static selectQuestions(
    role: string,
    type: string,
    difficulty: string,
    numQuestions: number,
    jobContext?: JobContext | null,
    candidateContext?: CandidateContext | null
  ): InterviewQuestion[] {
    const roleKey = role.toLowerCase();
    let pool: Array<{ question: string; skill_focus: string; keywords: string[]; difficulty: string; types: string[] }> = [];

    // Add role-specific questions
    const rolePool = ROLE_QUESTIONS[roleKey] || ROLE_QUESTIONS['software engineer'] || [];
    pool.push(...rolePool);

    // Add type-specific questions
    if (type === 'HR' || type === 'Job-specific') pool.push(...HR_QUESTIONS);
    if (type === 'Behavioral') pool.push(...BEHAVIORAL_QUESTIONS);
    if (type === 'Technical' || type === 'Coding') {
      // role pool already has technical questions
    }

    // If job context provided, generate job-specific questions
    if (jobContext) {
      const reqSkills = jobContext.required_skills.map(s => typeof s === 'string' ? s : s.skill);
      for (const skill of reqSkills.slice(0, 3)) {
        pool.push({
          question: `Can you describe your experience with ${skill}? How have you used it in a real project?`,
          skill_focus: skill,
          keywords: [skill.toLowerCase(), 'project', 'experience', 'implementation', 'challenge'],
          difficulty,
          types: ['Technical', 'Job-specific'],
        });
      }
      if (jobContext.responsibilities) {
        pool.push({
          question: `This role requires ${jobContext.responsibilities.substring(0, 100)}... How does your experience prepare you for these responsibilities?`,
          skill_focus: 'Role Fit',
          keywords: ['experience', 'prepared', 'skills', 'contribution', 'similar'],
          difficulty,
          types: ['Job-specific'],
        });
      }
    }

    // If candidate has portfolio, add personalized question
    if (candidateContext?.portfolio_projects?.length) {
      const project = candidateContext.portfolio_projects[0];
      pool.push({
        question: `I see you have a project called "${project.title}". Can you walk me through the technical challenges you faced building it and how you solved them?`,
        skill_focus: 'Project Deep-Dive',
        keywords: [...project.skills_used.map(s => s.toLowerCase()), 'challenge', 'solution', 'architecture'],
        difficulty: 'Intermediate',
        types: ['Technical', 'Behavioral'],
      });
    }

    // Filter by type if specific
    if (type !== 'Job-specific') {
      const typeFiltered = pool.filter(q => q.types.includes(type));
      if (typeFiltered.length >= numQuestions) {
        pool = typeFiltered;
      }
    }

    // Filter by difficulty
    const difficultyOrder = ['Beginner', 'Intermediate', 'Advanced'];
    const diffIdx = difficultyOrder.indexOf(difficulty);
    const allowedDiffs = difficultyOrder.slice(0, diffIdx + 1);
    const diffFiltered = pool.filter(q => allowedDiffs.includes(q.difficulty));
    if (diffFiltered.length >= Math.min(numQuestions, 3)) {
      pool = diffFiltered;
    }

    // Shuffle and pick
    const shuffled = pool.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, numQuestions);

    return selected.map((q, idx) => ({
      id: `q-${idx + 1}`,
      question: q.question,
      skill_focus: q.skill_focus,
      expected_keywords: q.keywords,
      difficulty: q.difficulty,
      follow_up: false,
    }));
  }

  /**
   * Generate a follow-up question based on the previous answer.
   */
  static generateFollowUp(
    previousQuestion: string,
    previousAnswer: string,
    skillFocus: string,
    role: string
  ): InterviewQuestion | null {
    const answerLower = previousAnswer.toLowerCase();
    const wordCount = previousAnswer.trim().split(/\s+/).length;

    // If answer was too short, ask for elaboration
    if (wordCount < 20) {
      return {
        id: `followup-${Date.now()}`,
        question: `Can you elaborate on that? I'd like to hear more specific details about your experience with ${skillFocus}.`,
        skill_focus: skillFocus,
        expected_keywords: [skillFocus.toLowerCase(), 'specific', 'example', 'detail'],
        difficulty: 'Intermediate',
        follow_up: true,
      };
    }

    // If mentioned a project, ask about challenges
    if (answerLower.includes('project') || answerLower.includes('built') || answerLower.includes('developed')) {
      return {
        id: `followup-${Date.now()}`,
        question: `That sounds interesting! What was the most challenging part of that project, and how did you overcome it?`,
        skill_focus: 'Problem Solving',
        expected_keywords: ['challenge', 'solution', 'approach', 'overcome', 'learned'],
        difficulty: 'Intermediate',
        follow_up: true,
      };
    }

    // If mentioned a technology, dig deeper
    const techKeywords = ['react', 'python', 'node', 'flask', 'django', 'mongodb', 'sql', 'aws', 'docker', 'kubernetes', 'java', 'spring'];
    const mentionedTech = techKeywords.find(t => answerLower.includes(t));
    if (mentionedTech) {
      return {
        id: `followup-${Date.now()}`,
        question: `You mentioned ${mentionedTech}. Can you explain a specific problem you solved using it and what alternatives you considered?`,
        skill_focus: mentionedTech,
        expected_keywords: [mentionedTech, 'problem', 'solution', 'alternatives', 'trade-offs'],
        difficulty: 'Advanced',
        follow_up: true,
      };
    }

    return null; // No follow-up needed
  }

  /**
   * Evaluate a candidate's answer to an interview question.
   */
  static evaluateAnswer(
    question: string,
    answer: string,
    expectedKeywords: string[] = [],
    difficulty: string = 'Intermediate'
  ): AnswerEvaluation {
    const text = answer.trim();
    const lower = text.toLowerCase();
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    const sentenceCount = text.split(/[.!?]+/).filter(s => s.trim()).length;

    // Base scores by difficulty
    const diffMultiplier = difficulty === 'Advanced' ? 0.85 : difficulty === 'Beginner' ? 1.1 : 1.0;

    // Communication score — based on length, structure, sentence variety
    let communication = 60;
    if (wordCount >= 30 && wordCount <= 300) communication = 75;
    if (wordCount >= 50 && wordCount <= 200) communication = 85;
    if (sentenceCount >= 3 && sentenceCount <= 10) communication += 5;
    if (wordCount < 15) communication = 35;
    if (wordCount > 300) communication = 70; // verbose

    // Technical Knowledge — keyword matching
    let matchedKeywords = 0;
    for (const kw of expectedKeywords) {
      if (lower.includes(kw.toLowerCase())) matchedKeywords++;
    }
    let technical = 55;
    if (expectedKeywords.length > 0) {
      const ratio = matchedKeywords / expectedKeywords.length;
      technical = Math.round(55 + ratio * 40);
    }

    // Problem Solving — STAR method markers
    const starMarkers = ['situation', 'when', 'task', 'responsible', 'action', 'decided', 'implemented', 'result', 'achieved', 'outcome', 'measured', 'impact', 'improved'];
    let starCount = 0;
    for (const marker of starMarkers) {
      if (lower.includes(marker)) starCount++;
    }
    let problemSolving = 55 + Math.min(starCount * 5, 35);

    // Answer Relevance — check if answer addresses the question
    const questionWords = question.toLowerCase().split(/\s+/).filter(w => w.length > 4);
    let relevanceHits = 0;
    for (const qw of questionWords) {
      if (lower.includes(qw)) relevanceHits++;
    }
    let answerRelevance = 60;
    if (questionWords.length > 0) {
      const relevanceRatio = relevanceHits / questionWords.length;
      answerRelevance = Math.round(60 + relevanceRatio * 30);
    }

    // Confidence — measured by assertive language
    const confidentMarkers = ['i believe', 'i think', 'in my experience', 'i have', 'i successfully', 'i led', 'i designed', 'i implemented', 'my approach', 'i would'];
    const hedgingMarkers = ['maybe', 'perhaps', 'i guess', "i'm not sure", 'possibly', 'kind of', 'sort of'];
    let confidence = 65;
    for (const cm of confidentMarkers) { if (lower.includes(cm)) confidence += 4; }
    for (const hm of hedgingMarkers) { if (lower.includes(hm)) confidence -= 5; }

    // Apply difficulty multiplier
    technical = Math.round(technical * diffMultiplier);
    problemSolving = Math.round(problemSolving * diffMultiplier);

    // Clamp all scores
    const clamp = (v: number) => Math.min(Math.max(Math.round(v), 20), 98);
    technical = clamp(technical);
    communication = clamp(communication);
    problemSolving = clamp(problemSolving);
    answerRelevance = clamp(answerRelevance);
    confidence = clamp(confidence);

    const score = Math.round((technical + communication + problemSolving + answerRelevance + confidence) / 5);

    // Generate feedback
    const strengths: string[] = [];
    const improvements: string[] = [];

    if (wordCount >= 30) strengths.push('Provided detailed response with good depth.');
    if (matchedKeywords >= 2) strengths.push('Demonstrated relevant technical knowledge with appropriate terminology.');
    if (starCount >= 3) strengths.push('Used a structured approach with clear situation-action-result flow.');
    if (confidence >= 70) strengths.push('Communicated with confidence and assertiveness.');
    if (answerRelevance >= 75) strengths.push('Answer was directly relevant to the question asked.');

    if (wordCount < 30) improvements.push('Provide more detailed answers with specific examples and metrics.');
    if (matchedKeywords < 2) improvements.push('Include more technical terminology and specific tools/frameworks in your answer.');
    if (starCount < 2) improvements.push('Structure answers using the STAR method: Situation → Task → Action → Result.');
    if (confidence < 60) improvements.push('Use more assertive language — replace hedging words with confident statements.');
    if (answerRelevance < 65) improvements.push('Focus more directly on what the question is asking before expanding.');

    if (strengths.length === 0) strengths.push('Shows willingness to engage with the question.');
    if (improvements.length === 0) improvements.push('Continue refining your delivery for even more impact.');

    const feedback = score >= 80
      ? `Excellent answer! You demonstrated strong understanding of ${expectedKeywords.slice(0, 2).join(' and ') || 'the topic'} with practical depth.`
      : score >= 60
        ? `Good answer with room for improvement. Try to include more specific examples and quantifiable results.`
        : `Your answer needs more depth. Focus on providing concrete examples and using the STAR method for structure.`;

    return {
      score: Math.max(score, 25),
      technical_knowledge: technical,
      communication,
      problem_solving: problemSolving,
      answer_relevance: answerRelevance,
      confidence,
      feedback,
      strengths,
      improvements,
    };
  }

  /**
   * Generate overall session feedback from all Q&A pairs.
   */
  static generateSessionFeedback(
    qaList: Array<{ question: string; answer: string; evaluation: AnswerEvaluation }>,
    role: string
  ): SessionFeedback {
    if (qaList.length === 0) {
      return {
        overall_score: 0,
        category_scores: { technical_knowledge: 0, communication: 0, problem_solving: 0, answer_relevance: 0, confidence: 0 },
        strengths: ['No answers were provided.'],
        areas_to_improve: ['Complete at least a few questions to receive feedback.'],
        recommendations: [],
      };
    }

    const avg = (arr: number[]) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);

    const category_scores = {
      technical_knowledge: avg(qaList.map(q => q.evaluation.technical_knowledge)),
      communication: avg(qaList.map(q => q.evaluation.communication)),
      problem_solving: avg(qaList.map(q => q.evaluation.problem_solving)),
      answer_relevance: avg(qaList.map(q => q.evaluation.answer_relevance)),
      confidence: avg(qaList.map(q => q.evaluation.confidence)),
    };

    const overall_score = avg(Object.values(category_scores));

    // Aggregate strengths/improvements (deduplicate)
    const allStrengths = new Set<string>();
    const allImprovements = new Set<string>();
    qaList.forEach(q => {
      q.evaluation.strengths.forEach(s => allStrengths.add(s));
      q.evaluation.improvements.forEach(i => allImprovements.add(i));
    });

    // Generate recommendations based on weak areas
    const recommendations: string[] = [];
    if (category_scores.technical_knowledge < 65) {
      recommendations.push(`Strengthen your technical foundations for the ${role} role. Practice explaining core concepts clearly.`);
    }
    if (category_scores.communication < 65) {
      recommendations.push('Practice structuring your answers with clear beginning, middle, and conclusion.');
    }
    if (category_scores.problem_solving < 65) {
      recommendations.push('Work on articulating your problem-solving approach step by step using real examples.');
    }
    if (category_scores.answer_relevance < 65) {
      recommendations.push('Before answering, take a moment to identify exactly what the question is asking.');
    }
    if (category_scores.confidence < 65) {
      recommendations.push('Build confidence by practicing answers out loud and eliminating filler words.');
    }
    if (recommendations.length === 0) {
      recommendations.push('Keep practicing to maintain your strong interview skills!');
    }

    return {
      overall_score,
      category_scores,
      strengths: Array.from(allStrengths).slice(0, 5),
      areas_to_improve: Array.from(allImprovements).slice(0, 5),
      recommendations,
    };
  }

  /**
   * Calculate number of questions based on duration.
   */
  static questionsForDuration(durationMinutes: number): number {
    if (durationMinutes <= 10) return 4;
    if (durationMinutes <= 20) return 6;
    return 8;
  }
}
