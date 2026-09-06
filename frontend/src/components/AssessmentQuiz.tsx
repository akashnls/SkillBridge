import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Assessment } from '../types/index.js';
import { assessmentsAPI } from '../services/api.js';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  ShieldCheck,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';

interface AssessmentQuizProps {
  assessmentId: string;
  onClose: () => void;
  onBadgeEarned?: () => void;
}

export const AssessmentQuiz: React.FC<AssessmentQuizProps> = ({ assessmentId, onClose, onBadgeEarned }) => {
  const { t } = useLanguage();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(900); // 15 mins in seconds
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    loadAssessment();
  }, [assessmentId]);

  useEffect(() => {
    if (submitted || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submitted, timeLeft]);

  const loadAssessment = async () => {
    try {
      setLoading(true);
      const res = await assessmentsAPI.getAssessmentById(assessmentId);
      if (res.data.success) {
        setAssessment(res.data.assessment);
        setTimeLeft((res.data.assessment.duration_minutes || 15) * 60);
      }
    } catch (e) {
      console.error('Failed to load assessment', e);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmit = async () => {
    if (!assessment || submitted || submitting) return;
    setSubmitting(true);
    try {
      const answersPayload = Object.entries(answers).map(([qid, optIdx]) => ({
        question_id: qid,
        selected_index: optIdx
      }));

      const res = await assessmentsAPI.submitAssessment(assessmentId, answersPayload);
      if (res.data.success) {
        setResult(res.data.result);
        setSubmitted(true);

        if (res.data.result.passed) {
          confetti({
            particleCount: 120,
            spread: 80,
            origin: { y: 0.6 }
          });
          if (onBadgeEarned) onBadgeEarned();
        }
      }
    } catch (e) {
      console.error('Failed to submit assessment', e);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
        <div className="bg-white border border-slate-200 p-8 rounded-2xl text-center shadow-xl">
          <div className="w-10 h-10 border-4 border-[#0B5CFF] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">Loading Micro-Credential Assessment...</p>
        </div>
      </div>
    );
  }

  if (!assessment || !assessment.questions || assessment.questions.length === 0) {
    return null;
  }

  const currentQ = assessment.questions[currentIdx];
  const progressPercent = ((currentIdx + 1) / assessment.questions.length) * 100;
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center">
              <Award className="w-5 h-5 text-[#0B5CFF]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#0B5CFF] uppercase tracking-wider">
                  {assessment.skill_name} Micro-Credential
                </span>
                <span className="text-xs text-slate-500">• Pass: {assessment.pass_percentage}%</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{assessment.title}</h3>
            </div>
          </div>

          {!submitted ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>{formatTime(timeLeft)}</span>
            </div>
          ) : (
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200 shadow-xs"
            >
              Close
            </button>
          )}
        </div>

        {/* Progress Bar */}
        {!submitted && (
          <div className="w-full bg-slate-100 h-1.5">
            <div
              className="bg-[#0B5CFF] h-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {!submitted ? (
            <div className="space-y-6">
              {/* Question Stepper Indicator */}
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Question <strong className="text-slate-900">{currentIdx + 1}</strong> of{' '}
                  <strong className="text-slate-900">{assessment.questions.length}</strong>
                </span>
                <span>
                  Answered: <strong className="text-[#0B5CFF]">{answeredCount}</strong> / {assessment.questions.length}
                </span>
              </div>

              {/* Question Text */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200">
                <h4 className="text-base font-bold text-slate-900 leading-relaxed">{currentQ.question}</h4>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {currentQ.options.map((opt, optIdx) => {
                  const isSelected = answers[currentQ.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectOption(currentQ.id, optIdx)}
                      className={`w-full text-left p-4 rounded-xl border text-xs font-medium transition-all flex items-start gap-3 ${
                        isSelected
                          ? 'bg-blue-50 border-[#0B5CFF] text-slate-900 shadow-sm ring-1 ring-[#0B5CFF]'
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 shadow-xs'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold mt-0.5 shrink-0 ${
                          isSelected ? 'bg-[#0B5CFF] border-[#0B5CFF] text-white' : 'border-slate-300 text-slate-500'
                        }`}
                      >
                        {String.fromCharCode(65 + optIdx)}
                      </div>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Results Screen */
            <div className="space-y-6 animate-in zoom-in-95">
              {/* Result Banner */}
              <div
                className={`p-6 rounded-2xl border text-center ${
                  result.passed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center bg-white border border-slate-200 shadow-md">
                  {result.passed ? (
                    <Award className="w-8 h-8 text-amber-500 animate-bounce" />
                  ) : (
                    <XCircle className="w-8 h-8 text-rose-500" />
                  )}
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 mb-1">
                  {result.passed ? '🎉 Congratulations! Assessment Passed!' : 'Assessment Not Passed'}
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto mb-4 leading-relaxed">
                  {result.passed
                    ? `You scored ${result.score_percentage}% (Required: ${result.pass_percentage}%). A tamper-proof digital micro-credential badge has been cryptographically generated and added to your profile!`
                    : `You scored ${result.score_percentage}% (Required: ${result.pass_percentage}%). Review the questions below, practice via the Skill Gap Roadmap, and re-attempt.`}
                </p>

                <div className="inline-flex items-center gap-6 px-6 py-2.5 rounded-xl bg-white border border-slate-200 shadow-xs text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-semibold">Your Score</span>
                    <span className="text-lg font-black text-slate-900">{result.score_percentage}%</span>
                  </div>
                  <div className="h-6 w-px bg-slate-200" />
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-semibold">Correct</span>
                    <span className="text-lg font-black text-emerald-700">
                      {result.correct_count} / {result.total_questions}
                    </span>
                  </div>
                  {result.badge && (
                    <>
                      <div className="h-6 w-px bg-slate-200" />
                      <div>
                        <span className="text-slate-500 block text-[10px] uppercase font-semibold">Badge Code</span>
                        <span className="text-xs font-mono font-bold text-amber-700">{result.badge.badge_code}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Question Breakdown */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                  Detailed Answer Breakdown
                </h4>
                <div className="space-y-3">
                  {result.breakdown.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl border text-xs space-y-2 ${
                        item.is_correct
                          ? 'bg-emerald-50/50 border-emerald-200'
                          : 'bg-rose-50/50 border-rose-200'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {item.is_correct ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="font-bold text-slate-900">
                            {idx + 1}. {item.question}
                          </p>
                          <p className="text-slate-500 text-[11px] mt-1">
                            Your answer:{' '}
                            <span className={item.is_correct ? 'text-emerald-700 font-semibold' : 'text-rose-700 line-through'}>
                              {item.user_selected >= 0 ? item.options[item.user_selected] : 'None (Skipped)'}
                            </span>
                          </p>
                          {!item.is_correct && (
                            <p className="text-emerald-700 text-[11px] font-semibold mt-0.5">
                              Correct answer: {item.options[item.correct_index]}
                            </p>
                          )}
                          <p className="text-blue-900 text-[11px] mt-1.5 bg-white p-2.5 rounded-lg border border-slate-200">
                            💡 {item.explanation}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
          {!submitted ? (
            <>
              <button
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-40 text-xs font-semibold text-slate-700 border border-slate-200 shadow-xs flex items-center gap-1.5 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <div className="flex items-center gap-2">
                {currentIdx < assessment.questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIdx(prev => Math.min(assessment.questions!.length - 1, prev + 1))}
                    className="px-5 py-2 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition-all"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{submitting ? 'Evaluating...' : 'Submit & Verify Badge'}</span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="w-full flex items-center justify-end">
              <button
                onClick={onClose}
                className="px-6 py-2 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
