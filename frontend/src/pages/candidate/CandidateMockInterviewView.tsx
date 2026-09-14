import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from '../../context/RouterContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { PageHeader } from '../../components/PageHeader.js';
import {
  mockInterviewAPI,
  jobsAPI,
  candidateAPI,
  MockInterviewSession,
  MockInterviewQuestion,
  MockInterviewAnswerEvaluation
} from '../../services/api.js';
import {
  Sparkles,
  Bot,
  User,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Send,
  ArrowRight,
  Clock,
  Award,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  History,
  Briefcase,
  Play,
  ChevronRight,
  BarChart2,
  Trash2,
  Volume2
} from 'lucide-react';

const POPULAR_ROLES = [
  'Full Stack Developer',
  'Backend Developer',
  'Frontend Developer',
  'Python Developer',
  'Java Developer',
  'Software Engineer',
  'Data Analyst'
];

export const CandidateMockInterviewView: React.FC = () => {
  const { navigate, queryParams } = useRouter();
  const { user } = useAuth();

  // Phase: 'setup' | 'interview' | 'results' | 'history'
  const [phase, setPhase] = useState<'setup' | 'interview' | 'results' | 'history'>('setup');

  // Setup options
  const [role, setRole] = useState(POPULAR_ROLES[0]);
  const [customRole, setCustomRole] = useState('');
  const [interviewType, setInterviewType] = useState('Technical');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(queryParams.job_id || null);
  const [availableJobs, setAvailableJobs] = useState<any[]>([]);

  // Live Interview State
  const [activeSession, setActiveSession] = useState<any | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<MockInterviewQuestion | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [starting, setStarting] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'ai' | 'candidate'; text: string; time: string; evaluation?: any }>>([]);

  // Results State
  const [finalSession, setFinalSession] = useState<MockInterviewSession | null>(null);

  // History State
  const [historyList, setHistoryList] = useState<MockInterviewSession[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // Speech to Text & Media stream
  const [isRecording, setIsRecording] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);

  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // Load available jobs for the specific job selector
    jobsAPI.getJobs().then(res => {
      if (res.data?.success && res.data.jobs) {
        setAvailableJobs(res.data.jobs);
      }
    }).catch(() => {});

    // If navigated with job_id, auto-select it
    if (queryParams.job_id) {
      setSelectedJobId(queryParams.job_id);
    }
  }, [queryParams]);

  useEffect(() => {
    if (phase === 'history') {
      loadHistory();
    }
  }, [phase]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, evaluating]);

  // Handle Speech Recognition setup if supported
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setCandidateAnswer(prev => prev ? `${prev} ${transcript}` : transcript);
        }
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition error', e);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. Please type your answer.');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const toggleCamera = async () => {
    if (isCameraOn) {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(t => t.stop());
        mediaStreamRef.current = null;
      }
      setIsCameraOn(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCameraOn(true);
      } catch (err) {
        alert('Could not access camera. Please check browser permissions.');
      }
    }
  };

  // Start Interview
  const handleStartInterview = async () => {
    try {
      setStarting(true);
      const targetRole = customRole.trim() || role;
      const res = await mockInterviewAPI.start({
        role: targetRole,
        interview_type: interviewType,
        difficulty,
        duration_minutes: durationMinutes,
        job_id: selectedJobId || null
      });

      if (res.data?.success && res.data.session) {
        const session = res.data.session;
        setActiveSession(session);
        setCurrentQuestion(session.current_question);
        setCurrentQuestionIndex(0);
        setTotalQuestions(session.total_questions);

        const initialMessages: Array<{ sender: 'ai' | 'candidate'; text: string; time: string }> = [
          {
            sender: 'ai',
            text: session.greeting || `Welcome! I'm your AI Interviewer. Let's begin the interview for the ${session.role} position.`,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          },
          {
            sender: 'ai',
            text: session.current_question.question,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ];

        setChatMessages(initialMessages);
        setPhase('interview');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to start mock interview');
    } finally {
      setStarting(false);
    }
  };

  // Submit Answer
  const handleSubmitAnswer = async () => {
    if (!candidateAnswer.trim() || evaluating || !activeSession || !currentQuestion) return;

    const answerText = candidateAnswer.trim();
    setCandidateAnswer('');
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }

    // Append candidate message immediately
    const userMsg = {
      sender: 'candidate' as const,
      text: answerText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, userMsg]);

    try {
      setEvaluating(true);
      const res = await mockInterviewAPI.submitAnswer(activeSession.id, {
        answer: answerText,
        question_id: currentQuestion.id
      });

      if (res.data?.success) {
        const { evaluation, next_question, is_complete, current_question_index, session } = res.data;

        // Add AI feedback message
        const feedbackMsg = {
          sender: 'ai' as const,
          text: evaluation.feedback || 'Thank you for your response.',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          evaluation
        };

        if (is_complete || !next_question) {
          setChatMessages(prev => [...prev, feedbackMsg]);
          // Fetch final session details
          const completeRes = await mockInterviewAPI.getSession(activeSession.id);
          if (completeRes.data?.success) {
            setFinalSession(completeRes.data.session);
            setPhase('results');
          }
        } else {
          // Add follow-up or next question
          const nextQuestionMsg = {
            sender: 'ai' as const,
            text: next_question.question,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };

          setChatMessages(prev => [...prev, feedbackMsg, nextQuestionMsg]);
          setCurrentQuestion(next_question);
          setCurrentQuestionIndex(current_question_index || (currentQuestionIndex + 1));
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to evaluate answer');
    } finally {
      setEvaluating(false);
    }
  };

  const loadHistory = async () => {
    try {
      setHistoryLoading(true);
      const res = await mockInterviewAPI.getHistory();
      if (res.data?.success) {
        setHistoryList(res.data.history || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleViewPastSession = async (sessionId: string) => {
    try {
      const res = await mockInterviewAPI.getSession(sessionId);
      if (res.data?.success && res.data.session) {
        setFinalSession(res.data.session);
        setPhase('results');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to load past session');
    }
  };

  const handleDeleteHistorySession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Delete this mock interview record?')) return;
    try {
      await mockInterviewAPI.deleteSession(sessionId);
      setHistoryList(prev => prev.filter(h => h.id !== sessionId));
    } catch (err) {
      console.error(err);
    }
  };

  // Text-to-speech for AI question
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // ==========================================
  // RENDER: SETUP PHASE
  // ==========================================
  if (phase === 'setup') {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <PageHeader
          badge="AI INTERVIEW SIMULATOR"
          badgeSubtext="Conversational Practice & Evaluation"
          icon={<Sparkles className="w-6 h-6" />}
          title="AI Mock Interview"
          subtitle="Simulate realistic interviews with our adaptive AI coach. Questions personalize to your portfolio projects, target role, and verified skills."
          actions={
            <button
              onClick={() => setPhase('history')}
              className="sb-btn-secondary px-4 py-2 text-xs font-semibold"
            >
              <History className="w-4 h-4 text-[#B6FF3B]" />
              <span>Past Interviews</span>
            </button>
          }
        />

        {/* Setup Configuration Form */}
        <div className="bg-[#f5f0e8]/70 p-6 sm:p-8 rounded-2xl border border-[#4a4636] space-y-6">
          {/* Practice for Specific Job (Optional) */}
          <div className="p-4 bg-[#f5f0e8] rounded-xl border border-[#4a4636] space-y-2">
            <label className="block text-xs font-bold text-[#9a8e7a]">
              Practice for a Specific Job Opportunity (Optional)
            </label>
            <p className="text-[11px] text-[#9a8e7a]">
              Select a job to automatically feed its required skills, tech stack, and responsibilities into the AI question generator.
            </p>
            <select
              value={selectedJobId || ''}
              onChange={(e) => setSelectedJobId(e.target.value || null)}
              className="w-full px-3.5 py-2.5 bg-[#f5f0e8] border border-[#4a4636] rounded-xl text-xs text-[#f0ebe0] focus:outline-none focus:border-[#4a5e2f]"
            >
              <option value="">-- General Practice (Choose Role Below) --</option>
              {availableJobs.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.title} at {j.company_name} ({j.location})
                </option>
              ))}
            </select>
          </div>

          {/* Role Selection */}
          {!selectedJobId && (
            <div>
              <label className="block text-xs font-bold text-[#9a8e7a] mb-2">
                Select Target Career Role
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {POPULAR_ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRole(r);
                      setCustomRole('');
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      role === r && !customRole
                        ? 'bg-[#4a5e2f]/20 text-[#4a5e2f] border border-[#4a5e2f]/40 shadow-sm'
                        : 'bg-[#f5f0e8] text-[#b5aa96] border border-[#4a4636] hover:border-[#4a4636]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={customRole}
                onChange={(e) => setCustomRole(e.target.value)}
                placeholder="Or specify custom role (e.g. Cloud Security Architect)..."
                className="w-full px-3.5 py-2.5 bg-[#f5f0e8] border border-[#4a4636] rounded-xl text-xs text-[#2c2a1e] placeholder-[#9a8e7a] focus:outline-none focus:border-[#4a5e2f]"
              />
            </div>
          )}

          {/* Interview Type Selection */}
          <div>
            <label className="block text-xs font-bold text-[#9a8e7a] mb-2">
              Interview Format / Focus
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { type: 'Technical', desc: 'System design, code logic, & architecture' },
                { type: 'HR', desc: 'Background, motivation, & compensation' },
                { type: 'Behavioral', desc: 'STAR method, conflict, & ownership' },
                { type: 'Coding', desc: 'Data structures & algorithmic trade-offs' }
              ].map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setInterviewType(item.type)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    interviewType === item.type
                      ? 'bg-[#4a5e2f]/20 text-[#4a5e2f] border-[#4a5e2f]/40 shadow-sm'
                      : 'bg-[#f5f0e8] text-[#b5aa96] border border-[#4a4636] hover:border-[#4a4636]'
                  }`}
                >
                  <span className="block text-xs font-bold text-[#f0ebe0] mb-1">{item.type}</span>
                  <span className="text-[11px] text-[#9a8e7a] leading-tight block">{item.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty & Duration Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#9a8e7a] mb-2">
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Beginner', 'Intermediate', 'Advanced'].map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`py-2 text-center rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      difficulty === diff
                        ? 'bg-[#4a5e2f]/20 text-[#4a5e2f] border border-[#4a5e2f]/40 font-bold'
                        : 'bg-[#f5f0e8] text-[#9a8e7a] border border-[#4a4636] hover:text-[#f0ebe0]'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#9a8e7a] mb-2">
                Duration & Questions
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { min: 10, qs: '4 Questions' },
                  { min: 20, qs: '6 Questions' },
                  { min: 30, qs: '8 Questions' }
                ].map((dur) => (
                  <button
                    key={dur.min}
                    type="button"
                    onClick={() => setDurationMinutes(dur.min)}
                    className={`py-1.5 px-2 text-center rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      durationMinutes === dur.min
                        ? 'bg-[#4a5e2f]/20 text-[#4a5e2f] border border-[#4a5e2f]/40 font-bold'
                        : 'bg-[#f5f0e8] text-[#9a8e7a] border border-[#4a4636] hover:text-[#f0ebe0]'
                    }`}
                  >
                    <span className="block">{dur.min} mins</span>
                    <span className="text-[10px] text-[#9a8e7a]">{dur.qs}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Start CTA */}
          <div className="pt-4 border-t border-[#4a4636] flex justify-end">
            <button
              onClick={handleStartInterview}
              disabled={starting}
              className="px-6 py-3 bg-gradient-to-r from-[#4a5e2f] to-[#4a5e2f] hover:from-[#4a5e2f] hover:to-[#4a5e2f] text-[#f0ebe0] rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-[#4a5e2f]/20 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{starting ? 'Preparing Session...' : 'Start Interview'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: LIVE INTERVIEW PHASE
  // ==========================================
  if (phase === 'interview') {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        {/* Session Top Bar */}
        <div className="bg-[#f5f0e8]/80 p-4 rounded-2xl border border-[#4a4636] flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#4a5e2f]/20 text-[#4a5e2f] border border-[#4a5e2f]/30 flex items-center justify-center font-bold">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#f0ebe0]">{activeSession?.role}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#f5f0e8] text-[#4a5e2f] border border-[#4a4636]">
                  {activeSession?.interview_type}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#f5f0e8] text-[#4a5e2f] border border-[#4a4636]">
                  {activeSession?.difficulty}
                </span>
              </div>
              <span className="text-[11px] text-[#9a8e7a]">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Camera feed toggle */}
            <button
              onClick={toggleCamera}
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isCameraOn
                  ? 'bg-[#4a5e2f]/20 text-[#4a5e2f] border-[#4a5e2f]/30'
                  : 'bg-[#f5f0e8] text-[#9a8e7a] border-[#4a4636] hover:text-[#f0ebe0]'
              }`}
              title="Toggle self camera view for interview pressure"
            >
              {isCameraOn ? <Video className="w-4 h-4 text-[#4a5e2f]" /> : <VideoOff className="w-4 h-4" />}
              <span className="hidden sm:inline">{isCameraOn ? 'Cam On' : 'Cam Off'}</span>
            </button>

            {/* Finish session early */}
            <button
              onClick={() => {
                if (window.confirm('Finish the interview now and generate your final score report?')) {
                  mockInterviewAPI.complete(activeSession.id).then(res => {
                    if (res.data?.success) {
                      setFinalSession(res.data.session);
                      setPhase('results');
                    }
                  });
                }
              }}
              className="px-3 py-1.5 bg-[#f5f0e8] hover:bg-[#3a3828] text-[#b5aa96] border border-[#4a4636] rounded-xl text-xs font-semibold cursor-pointer"
            >
              Finish Early
            </button>
          </div>
        </div>

        {/* Camera Mirror PIP if turned on */}
        {isCameraOn && (
          <div className="relative w-44 h-32 rounded-2xl overflow-hidden border border-[#4a5e2f]/30 shadow-xl ml-auto bg-black">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
            <span className="absolute bottom-1 left-2 text-[9px] font-bold bg-black/60 px-1.5 py-0.5 rounded text-[#4a5e2f]">
              Live Feed
            </span>
          </div>
        )}

        {/* Chat Conversation History */}
        <div className="bg-[#f5f0e8]/70 p-5 rounded-2xl border border-[#4a4636] min-h-[380px] max-h-[520px] overflow-y-auto space-y-4 shadow-inner">
          {chatMessages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${msg.sender === 'candidate' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-[#4a5e2f]/20 text-[#4a5e2f] border border-[#4a5e2f]/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'candidate'
                    ? 'bg-gradient-to-r from-[#4a5e2f] to-[#4a5e2f] text-[#f0ebe0] rounded-tr-none shadow-md shadow-[#4a5e2f]/10'
                    : 'bg-[#f5f0e8] text-[#9a8e7a] border border-[#4a4636] rounded-tl-none space-y-2'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-1 text-[10px] text-[#9a8e7a]">
                  <span className="font-bold uppercase tracking-wider">
                    {msg.sender === 'ai' ? 'AI Interviewer' : 'You'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span>{msg.time}</span>
                    {msg.sender === 'ai' && (
                      <button
                        onClick={() => speakText(msg.text)}
                        className="text-[#9a8e7a] hover:text-[#4a5e2f] p-0.5"
                        title="Listen to question"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="whitespace-pre-line">{msg.text}</p>

                {/* Inline Evaluation Score Badge if present */}
                {msg.evaluation && (
                  <div className="mt-2 pt-2 border-t border-[#4a4636] flex items-center justify-between text-[11px]">
                    <span className="text-[#9a8e7a] font-medium">Answer Evaluation:</span>
                    <span className="px-2 py-0.5 rounded-full font-bold bg-[#4a5e2f]/20 text-[#4a5e2f] border border-[#4a5e2f]/30">
                      Score: {msg.evaluation.score}/100
                    </span>
                  </div>
                )}
              </div>

              {msg.sender === 'candidate' && (
                <div className="w-8 h-8 rounded-xl bg-[#3a3828] text-[#b5aa96] border border-[#4a4636] flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {evaluating && (
            <div className="flex items-center gap-2.5 text-xs text-[#4a5e2f] bg-[#f5f0e8]/60 p-3 rounded-xl border border-[#4a4636] w-fit">
              <div className="w-4 h-4 border-2 border-[#4a5e2f]/30 border-t-[#4a5e2f] rounded-full animate-spin" />
              <span>AI is evaluating your response and preparing next question...</span>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {/* Input Bar */}
        <div className="bg-[#f5f0e8]/80 p-4 rounded-2xl border border-[#4a4636] shadow-xl space-y-3">
          <textarea
            rows={3}
            value={candidateAnswer}
            onChange={(e) => setCandidateAnswer(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmitAnswer();
              }
            }}
            placeholder="Type your structured answer here (or click the microphone to speak)..."
            className="w-full px-4 py-3 bg-[#f5f0e8] border border-[#4a4636] rounded-xl text-xs sm:text-sm text-[#2c2a1e] placeholder-[#9a8e7a] focus:outline-none focus:border-[#4a5e2f] resize-none leading-relaxed"
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleRecording}
                className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isRecording
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                    : 'bg-[#f5f0e8] text-[#9a8e7a] border-[#4a4636] hover:text-[#f0ebe0]'
                }`}
                title="Speak to dictate your answer"
              >
                {isRecording ? <Mic className="w-4 h-4 text-rose-400" /> : <MicOff className="w-4 h-4" />}
                <span className="hidden sm:inline">{isRecording ? 'Listening...' : 'Voice Dictation'}</span>
              </button>
              <span className="text-[11px] text-[#9a8e7a] hidden md:inline">Press Enter to submit</span>
            </div>

            <button
              onClick={handleSubmitAnswer}
              disabled={evaluating || !candidateAnswer.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-[#4a5e2f] to-[#4a5e2f] hover:from-[#4a5e2f] hover:to-[#4a5e2f] text-[#f0ebe0] rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-[#4a5e2f]/20 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Answer</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: RESULTS PHASE
  // ==========================================
  if (phase === 'results' && finalSession) {
    const scores = finalSession.category_scores || {
      technical_knowledge: 80,
      communication: 78,
      problem_solving: 82,
      answer_relevance: 80,
      confidence: 75
    };

    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Results Header Card */}
        <PageHeader
          badge="EVALUATION REPORT"
          badgeSubtext={`${finalSession.interview_type} • ${finalSession.difficulty}`}
          title={`${finalSession.role} Mock Interview Results`}
          subtitle={`Completed on ${new Date(finalSession.completed_at || finalSession.created_at).toLocaleDateString()}`}
          actions={
            <div className="flex items-center gap-4 bg-white/[0.04] p-4 rounded-2xl border border-white/[0.08] shrink-0 shadow-lg">
              <div>
                <div className="text-[11px] text-[#9CA3A1] font-semibold">Overall Performance</div>
                <div className="text-3xl font-black text-[#B6FF3B]">{finalSession.overall_score} / 100</div>
              </div>
              <div className="w-14 h-14 rounded-full bg-[#B6FF3B]/10 border border-[#B6FF3B]/30 flex items-center justify-center shadow-[0_0_15px_rgba(182,255,59,0.2)]">
                <Award className="w-7 h-7 text-[#B6FF3B]" />
              </div>
            </div>
          }
        />

        {/* Category Scores Breakdown Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'Technical Knowledge', val: scores.technical_knowledge, color: 'text-[#4a5e2f]' },
            { label: 'Communication', val: scores.communication, color: 'text-[#4a5e2f]' },
            { label: 'Problem Solving', val: scores.problem_solving, color: 'text-[#b45309]' },
            { label: 'Answer Relevance', val: scores.answer_relevance, color: 'text-[#3d6b35]' },
            { label: 'Confidence', val: scores.confidence, color: 'text-[#6b7f47]' }
          ].map((cat, idx) => (
            <div key={idx} className="p-4 bg-[#f5f0e8]/70 rounded-xl border border-[#4a4636] text-center">
              <span className="text-[11px] text-[#9a8e7a] block mb-1">{cat.label}</span>
              <span className={`text-2xl font-black ${cat.color}`}>{cat.val}</span>
              <span className="text-[10px] text-[#9a8e7a] block mt-0.5">/ 100</span>
            </div>
          ))}
        </div>

        {/* Strengths, Areas to Improve, Recommendations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Strengths */}
          <div className="p-5 bg-[#3d6b35]/20 border border-[#3d6b35]/30 rounded-2xl space-y-3">
            <h3 className="text-sm font-bold text-[#3d6b35] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Key Strengths</span>
            </h3>
            <ul className="space-y-2 text-xs text-[#b5aa96]">
              {finalSession.strengths && finalSession.strengths.length > 0 ? (
                finalSession.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#3d6b35] font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))
              ) : (
                <li>Strong engagement across all questions.</li>
              )}
            </ul>
          </div>

          {/* Areas to Improve */}
          <div className="p-5 bg-[#b45309]/20 border border-[#b45309]/30 rounded-2xl space-y-3">
            <h3 className="text-sm font-bold text-[#b45309] flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" />
              <span>Areas to Improve</span>
            </h3>
            <ul className="space-y-2 text-xs text-[#b5aa96]">
              {finalSession.areas_to_improve && finalSession.areas_to_improve.length > 0 ? (
                finalSession.areas_to_improve.map((imp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#b45309] font-bold">•</span>
                    <span>{imp}</span>
                  </li>
                ))
              ) : (
                <li>Refine answer delivery and conciseness.</li>
              )}
            </ul>
          </div>

          {/* Recommendations */}
          <div className="p-5 bg-[#4a5e2f]/20 border border-[#4a5e2f]/30 rounded-2xl space-y-3">
            <h3 className="text-sm font-bold text-[#4a5e2f] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Recommended Topics</span>
            </h3>
            <ul className="space-y-2 text-xs text-[#b5aa96]">
              {finalSession.recommendations && finalSession.recommendations.length > 0 ? (
                finalSession.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-[#4a5e2f] font-bold">•</span>
                    <span>{rec}</span>
                  </li>
                ))
              ) : (
                <li>Continue regular practice to maintain interview confidence.</li>
              )}
            </ul>
          </div>
        </div>

        {/* Q&A Detailed Review */}
        {finalSession.answers && finalSession.answers.length > 0 && (
          <div className="bg-[#f5f0e8]/70 p-6 rounded-2xl border border-[#4a4636] space-y-4">
            <h3 className="text-base font-bold text-[#f0ebe0] flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[#4a5e2f]" />
              <span>Question-by-Question Review</span>
            </h3>

            <div className="space-y-4 divide-y divide-[#d5cec3]">
              {finalSession.answers.map((qa, idx) => (
                <div key={idx} className="pt-4 first:pt-0 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-xs font-bold text-[#f0ebe0] flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#f5f0e8] text-[#4a5e2f] border border-[#4a4636]">
                        Q{idx + 1}
                      </span>
                      <span>{qa.question}</span>
                    </h4>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#4a5e2f]/20 text-[#4a5e2f] shrink-0">
                      Score: {qa.evaluation?.score}/100
                    </span>
                  </div>

                  <div className="p-3 bg-[#f5f0e8] rounded-xl border border-[#4a4636] text-xs text-[#b5aa96] space-y-1">
                    <span className="text-[10px] text-[#9a8e7a] uppercase font-semibold">Your Answer:</span>
                    <p className="italic">{qa.answer}</p>
                  </div>

                  {qa.evaluation?.feedback && (
                    <div className="p-3 bg-[#4a5e2f]/30 rounded-xl border border-[#4a5e2f]/20 text-xs text-[#4a5e2f]">
                      <span className="font-bold">AI Coach Feedback: </span>
                      <span>{qa.evaluation.feedback}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#4a4636]">
          <button
            onClick={() => setPhase('history')}
            className="px-4 py-2 bg-[#f5f0e8] hover:bg-[#3a3828] text-[#b5aa96] border border-[#4a4636] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <History className="w-4 h-4" />
            <span>View All Past Sessions</span>
          </button>

          <button
            onClick={() => setPhase('setup')}
            className="px-5 py-2.5 bg-gradient-to-r from-[#4a5e2f] to-[#4a5e2f] hover:from-[#4a5e2f] hover:to-[#4a5e2f] text-[#f0ebe0] rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-[#4a5e2f]/20 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Practice Another Interview</span>
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: HISTORY PHASE
  // ==========================================
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <PageHeader
        badge="PRACTICE HISTORY"
        badgeSubtext="Performance Records & Diagnostics"
        icon={<History className="w-6 h-6" />}
        title="Mock Interview History"
        subtitle="Review past evaluation scores, feedback, and question answers."
        actions={
          <button
            onClick={() => setPhase('setup')}
            className="sb-btn-primary px-4 py-2.5 text-xs font-bold shadow-[0_0_15px_rgba(182,255,59,0.3)]"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>New Mock Interview</span>
          </button>
        }
      />

      {historyLoading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="w-10 h-10 border-4 border-[#4a5e2f]/20 border-t-[#4a5e2f] rounded-full animate-spin" />
        </div>
      ) : historyList.length === 0 ? (
        <div className="p-12 bg-[#f5f0e8]/60 rounded-2xl border border-[#4a4636] text-center space-y-3">
          <Sparkles className="w-12 h-12 text-[#9a8e7a] mx-auto" />
          <h3 className="text-base font-bold text-[#f0ebe0]">No Mock Interviews Taken Yet</h3>
          <p className="text-xs text-[#9a8e7a] max-w-sm mx-auto">
            Take your first AI mock interview to test your knowledge and get immediate score diagnostics.
          </p>
          <button
            onClick={() => setPhase('setup')}
            className="px-4 py-2 bg-[#4a5e2f] hover:bg-[#4a5e2f] text-[#f0ebe0] rounded-xl text-xs font-semibold cursor-pointer"
          >
            Start First Session
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {historyList.map((item) => (
            <div
              key={item.id}
              onClick={() => handleViewPastSession(item.id)}
              className="p-5 bg-[#f5f0e8]/70 rounded-2xl border border-[#4a4636] hover:border-[#4a5e2f]/50 hover:bg-[#f5f0e8] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-bold text-[#f0ebe0] group-hover:text-[#4a5e2f] transition-colors">
                    {item.role}
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#f5f0e8] text-[#4a5e2f] border border-[#4a4636]">
                    {item.interview_type}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#f5f0e8] text-[#4a5e2f] border border-[#4a4636]">
                    {item.difficulty}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-[#9a8e7a]">
                  <span>{new Date(item.created_at).toLocaleDateString()}</span>
                  <span>•</span>
                  <span>{item.duration_minutes || 20} mins</span>
                  <span>•</span>
                  <span className={item.status === 'completed' ? 'text-[#3d6b35]' : 'text-[#b45309]'}>
                    {item.status === 'completed' ? 'Completed' : 'In Progress'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                <div className="text-right">
                  <span className="text-[10px] text-[#9a8e7a] uppercase font-semibold">Overall Score</span>
                  <div className="text-xl font-black text-[#4a5e2f]">{item.overall_score} / 100</div>
                </div>

                <button
                  onClick={(e) => handleDeleteHistorySession(item.id, e)}
                  className="p-2 text-[#9a8e7a] hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  title="Delete session"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <ChevronRight className="w-5 h-5 text-[#9a8e7a] group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


