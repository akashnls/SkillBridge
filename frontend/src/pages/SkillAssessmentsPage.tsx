import React, { useState, useEffect } from 'react';
import { Assessment, VerifiableBadge } from '../types/index.js';
import { assessmentsAPI } from '../services/api.js';
import { AssessmentQuiz } from '../components/AssessmentQuiz.js';
import { VerifiableBadgeCard } from '../components/VerifiableBadgeCard.js';
import {
  Award,
  ShieldCheck,
  Clock,
  CheckCircle2,
  ArrowRight,
  Zap,
  BookOpen
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';

export const SkillAssessmentsPage: React.FC = () => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [badges, setBadges] = useState<VerifiableBadge[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await assessmentsAPI.getAssessments();
      if (res.data.success) {
        setAssessments(res.data.assessments);
      }

      if (user && user.role === 'job_seeker') {
        const badgeRes = await assessmentsAPI.getMyBadges();
        if (badgeRes.data.success) {
          setBadges(badgeRes.data.badges);
        }
      }
    } catch (e) {
      console.error('Failed to load assessments', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      {/* Header Banner - Zoom Bonsai style */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-[#0B5CFF] border border-blue-200">
              Verifiable Micro-Credentialing Engine
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">{t('assessments_title')}</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">{t('assessments_subtitle')}</p>
        </div>

        <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-200 text-xs space-y-1">
          <div className="flex items-center gap-2 text-[#0B5CFF] font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Cryptographic Proof</span>
          </div>
          <p className="text-[11px] text-slate-600">
            Earned badges receive a unique SHA-256 hash verifiable by employers.
          </p>
        </div>
      </div>

      {/* User's Earned Badges Section */}
      {user && user.role === 'job_seeker' && badges.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Your Earned Micro-Credentials ({badges.length})</span>
            </h3>
            <span className="text-xs text-emerald-800 font-semibold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              +{badges.length * 5}% Job-Fit Bonus Active
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {badges.map((badge) => (
              <VerifiableBadgeCard key={badge.id} badge={badge} />
            ))}
          </div>
        </div>
      )}

      {/* Available Assessments Grid */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Zap className="w-5 h-5 text-[#0B5CFF]" />
          <span>Available Skill Certifications</span>
        </h3>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-xs">Loading skill assessment directory...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {assessments.map((asm) => {
              const alreadyEarned = badges.some(b => b.skill_name.toLowerCase() === asm.skill_name.toLowerCase());
              return (
                <div
                  key={asm.id}
                  className={`p-6 rounded-2xl border transition-all flex flex-col justify-between bg-white ${
                    alreadyEarned
                      ? 'border-emerald-300 shadow-xs'
                      : 'border-slate-200 hover:border-blue-300 hover:shadow-md hover:shadow-blue-500/5'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-[#0B5CFF] border border-blue-200">
                        {asm.category}
                      </span>
                      {alreadyEarned && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Badge Earned
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-bold text-slate-900 mb-2">{asm.title}</h4>
                    <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                      Evaluate fundamental concepts, debugging proficiency, and architecture principles for{' '}
                      <strong className="text-slate-800">{asm.skill_name}</strong>.
                    </p>

                    <div className="flex items-center gap-4 text-xs text-slate-500 border-t border-slate-100 pt-3 mb-4">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {asm.duration_minutes} Mins
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5 text-slate-400" />
                        {asm.total_questions} Questions
                      </span>
                      <span>Pass: {asm.pass_percentage}%</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveQuizId(asm.id)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      alreadyEarned
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                        : 'bg-[#0B5CFF] hover:bg-[#004CE6] text-white shadow-md shadow-blue-500/20'
                    }`}
                  >
                    <span>{alreadyEarned ? 'Retake Assessment' : t('btn_start_assessment')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Quiz Modal */}
      {activeQuizId && (
        <AssessmentQuiz
          assessmentId={activeQuizId}
          onClose={() => setActiveQuizId(null)}
          onBadgeEarned={loadData}
        />
      )}
    </div>
  );
};
