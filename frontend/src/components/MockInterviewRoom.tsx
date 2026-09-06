import React, { useState, useEffect } from 'react';
import { interviewAPI } from '../services/api.js';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  Award,
  CheckCircle2,
  Bot,
  User,
  BrainCircuit
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';

export const MockInterviewRoom: React.FC = () => {
  const { t } = useLanguage();
  const [selectedRole, setSelectedRole] = useState('Full Stack Web Developer');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Intermediate');
  const [started, setStarted] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);

  const [userAnswerText, setUserAnswerText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);

  const [evaluating, setEvaluating] = useState(false);
  const [currentEvaluation, setCurrentEvaluation] = useState<any>(null);
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'ai' | 'user'; text: string; evaluation?: any }>>([]);
  const [sessionCompleted, setSessionCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setSpeechSupported(true);
    }
  }, []);

  const startSession = async () => {
    try {
      setLoadingQuestions(true);
      const res = await interviewAPI.getQuestions(selectedRole, selectedDifficulty);
      if (res.data.success && res.data.questions.length > 0) {
        setQuestions(res.data.questions);
        setStarted(true);
        setCurrentQIndex(0);
        setChatHistory([
          {
            role: 'ai',
            text: `Welcome to your AI Mock Interview for the ${selectedRole} position (${selectedDifficulty} level). Let's begin with your first question:\n\n"${res.data.questions[0].question}"`
          }
        ]);
        speakText(res.data.questions[0].question);
      }
    } catch (e) {
      console.error('Failed to start interview', e);
    } finally {
      setLoadingQuestions(false);
    }
  };

  const speakText = (text: string) => {
    if (!ttsEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const toggleSpeechRecognition = () => {
    if (!speechSupported) {
      alert('Speech Recognition is not supported in this browser. Please type your answer.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    if (isRecording) {
      setIsRecording(false);
      recognition.stop();
      return;
    }

    setIsRecording(true);
    recognition.start();

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setUserAnswerText(prev => (prev ? `${prev} ${transcript}` : transcript));
      setIsRecording(false);
    };

    recognition.onerror = () => {
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };
  };

  const handleEvaluateAnswer = async () => {
    if (!userAnswerText.trim() || evaluating) return;
    const currentQ = questions[currentQIndex];
    setEvaluating(true);

    try {
      const res = await interviewAPI.evaluateAnswer(currentQ.question, userAnswerText, currentQ.expected_keywords);
      if (res.data.success) {
        const evalData = res.data.evaluation;
        setCurrentEvaluation(evalData);

        const newHistory = [
          ...chatHistory,
          { role: 'user' as const, text: userAnswerText, evaluation: evalData }
        ];

        setChatHistory(newHistory);
        setUserAnswerText('');

        if (currentQIndex < questions.length - 1) {
          const nextIdx = currentQIndex + 1;
          const nextQ = questions[nextIdx];
          setTimeout(() => {
            setCurrentQIndex(nextIdx);
            setChatHistory(prev => [
              ...prev,
              { role: 'ai', text: `Great answer! Here is Question ${nextIdx + 1}:\n\n"${nextQ.question}"` }
            ]);
            speakText(nextQ.question);
          }, 2000);
        } else {
          setSessionCompleted(true);
        }
      }
    } catch (e) {
      console.error('Evaluation failed', e);
    } finally {
      setEvaluating(false);
    }
  };

  const handleSaveSession = async () => {
    setSaving(true);
    try {
      const allScores = chatHistory
        .filter(c => c.evaluation)
        .map(c => c.evaluation.overall_score);
      const avgScore = allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 80;

      await interviewAPI.saveSession({
        target_role: selectedRole,
        difficulty: selectedDifficulty,
        overall_score: avgScore,
        feedback: currentEvaluation || {},
        conversation_log: chatHistory
      });
      setSaveSuccess(true);
    } catch (e) {
      console.error('Failed to save session', e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Session Header / Setup - Zoom Bonsai style */}
      {!started ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 p-3 mx-auto flex items-center justify-center text-[#0B5CFF] shadow-xs">
            <BrainCircuit className="w-9 h-9" />
          </div>

          <div className="max-w-xl mx-auto">
            <h2 className="text-2xl font-extrabold text-slate-900">{t('interview_title')}</h2>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">{t('interview_subtitle')}</p>
          </div>

          {/* Configuration Form */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto text-left">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Target Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
              >
                <option>Full Stack Web Developer</option>
                <option>Frontend Engineer (React)</option>
                <option>Backend Engineer (Python/Node)</option>
                <option>Junior Data Analyst</option>
                <option>AI / Machine Learning Engineer</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Difficulty Tier
              </label>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
              >
                <option>Junior / Entry-Level</option>
                <option>Intermediate</option>
                <option>Senior / Staff Level</option>
              </select>
            </div>
          </div>

          <button
            onClick={startSession}
            disabled={loadingQuestions}
            className="px-8 py-3.5 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] text-white text-sm font-bold shadow-md shadow-blue-500/20 transition-all inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-white" />
            <span>{loadingQuestions ? 'Preparing Interview Room...' : 'Start AI Interview Session'}</span>
          </button>
        </div>
      ) : (
        /* Active Interview Simulator */
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs flex flex-col">
          {/* Top Status Bar */}
          <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-[#0B5CFF]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">{selectedRole} Interview Room</p>
                <p className="text-[10px] text-slate-500">
                  Question {currentQIndex + 1} of {questions.length} • {selectedDifficulty}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setTtsEnabled(!ttsEnabled)}
                title="Toggle AI Speech"
                className={`p-2 rounded-xl text-xs border transition-all ${
                  ttsEnabled ? 'bg-blue-50 border-blue-200 text-[#0B5CFF]' : 'bg-white border-slate-200 text-slate-400'
                }`}
              >
                {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setStarted(false)}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs"
              >
                End Session
              </button>
            </div>
          </div>

          {/* Chat Transcript Area */}
          <div className="p-6 space-y-4 max-h-[420px] overflow-y-auto bg-[#F8FAFC]">
            {chatHistory.map((item, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {item.role === 'ai' && (
                  <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-200 text-[#0B5CFF] flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-xl p-4 rounded-2xl text-xs leading-relaxed ${
                    item.role === 'user'
                      ? 'bg-[#0B5CFF] text-white rounded-br-none shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none shadow-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{item.text}</p>
                </div>
                {item.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 text-[#0B5CFF] flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Real-Time AI Scorecard (if last evaluation available) */}
          {currentEvaluation && (
            <div className="p-4 bg-blue-50/40 border-t border-b border-blue-100 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0B5CFF] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#0B5CFF]" /> AI Real-Time Feedback
                </span>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {currentEvaluation.overall_score}% Evaluation Score
                </span>
              </div>

              {/* 4 Metrics Progress */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <span className="text-[10px] text-slate-500 uppercase block font-medium">Clarity</span>
                  <span className="text-sm font-bold text-slate-900">{currentEvaluation.clarity_score}%</span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <span className="text-[10px] text-slate-500 uppercase block font-medium">Technical Depth</span>
                  <span className="text-sm font-bold text-[#0B5CFF]">
                    {currentEvaluation.technical_relevance_score}%
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <span className="text-[10px] text-slate-500 uppercase block font-medium">Completeness</span>
                  <span className="text-sm font-bold text-cyan-700">{currentEvaluation.completeness_score}%</span>
                </div>
                <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-xs">
                  <span className="text-[10px] text-slate-500 uppercase block font-medium">STAR Method</span>
                  <span className="text-sm font-bold text-amber-700">{currentEvaluation.star_alignment_score}%</span>
                </div>
              </div>

              {/* Coaching Tip */}
              <p className="text-[11px] text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200">
                💡 <strong className="text-[#0B5CFF]">Coaching Tip:</strong> {currentEvaluation.actionable_tip}
              </p>
            </div>
          )}

          {/* User Input Controls */}
          {!sessionCompleted ? (
            <div className="p-4 bg-white border-t border-slate-200 space-y-3">
              <textarea
                value={userAnswerText}
                onChange={(e) => setUserAnswerText(e.target.value)}
                placeholder="Type your structured answer here, or click the mic button to speak..."
                rows={3}
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white resize-none"
              />

              <div className="flex items-center justify-between">
                <button
                  onClick={toggleSpeechRecognition}
                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all ${
                    isRecording
                      ? 'bg-rose-600 text-white border-rose-500 animate-pulse'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 shadow-xs'
                  }`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-rose-500" />}
                  <span>{isRecording ? 'Listening... Click to Stop' : t('btn_record_voice')}</span>
                </button>

                <button
                  onClick={handleEvaluateAnswer}
                  disabled={evaluating || !userAnswerText.trim()}
                  className="px-6 py-2 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5 text-white" />
                  <span>{evaluating ? 'Analyzing Speech & Content...' : t('btn_submit_answer')}</span>
                </button>
              </div>
            </div>
          ) : (
            /* Completed Session Card */
            <div className="p-6 bg-slate-50/80 border-t border-slate-200 text-center space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">Mock Interview Practice Completed!</h4>
                <p className="text-xs text-slate-500 mt-1">
                  You have successfully answered all role-specific simulation questions.
                </p>
              </div>

              <div className="flex justify-center gap-3">
                <button
                  onClick={handleSaveSession}
                  disabled={saving || saveSuccess}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{saveSuccess ? 'Session Saved to Profile!' : saving ? 'Saving...' : 'Save Session Record'}</span>
                </button>
                <button
                  onClick={() => setStarted(false)}
                  className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs"
                >
                  New Session
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
