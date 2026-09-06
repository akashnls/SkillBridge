import React from 'react';
import { JobFitExplanation } from '../types/index.js';
import {
  X,
  Sparkles,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  FolderGit2,
  TrendingUp,
  ArrowRight,
  Award
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';

interface JobFitExplanationModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobTitle: string;
  companyName: string;
  fitData: JobFitExplanation;
  onGenerateRoadmap: () => void;
  onApply: () => void;
  hasApplied?: boolean;
}

export const JobFitExplanationModal: React.FC<JobFitExplanationModalProps> = ({
  isOpen,
  onClose,
  jobTitle,
  companyName,
  fitData,
  onGenerateRoadmap,
  onApply,
  hasApplied
}) => {
  const { t } = useLanguage();
  if (!isOpen) return null;

  const score = fitData.overall_percentage;
  const scoreColor =
    score >= 80
      ? 'text-emerald-800 border-emerald-200 bg-emerald-50'
      : score >= 60
      ? 'text-[#0B5CFF] border-blue-200 bg-blue-50'
      : 'text-amber-800 border-amber-200 bg-amber-50';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-100 flex items-start justify-between bg-slate-50/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-[#0B5CFF] border border-blue-200 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#0B5CFF]" /> Explainable AI Job-Fit
              </span>
              <span className="text-xs text-slate-500">• {companyName}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">{jobTitle}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-200 transition-colors shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Top Score Banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${scoreColor}`}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider opacity-85">Computed Compatibility Score</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-3xl font-black">{score}%</span>
                <span className="text-xs font-medium">({fitData.confidence_level} Confidence)</span>
              </div>
            </div>
            <div className="text-right text-xs space-y-1">
              <div className="flex items-center gap-1.5 justify-end text-emerald-700 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>+{fitData.verified_badge_bonus}% Verified Badge Bonus</span>
              </div>
              {fitData.practical_portfolio_bonus > 0 && (
                <div className="flex items-center gap-1.5 justify-end text-cyan-700 font-semibold">
                  <FolderGit2 className="w-3.5 h-3.5" />
                  <span>+{fitData.practical_portfolio_bonus}% Practical Portfolio Proof</span>
                </div>
              )}
            </div>
          </div>

          {/* AI Narrative Breakdown */}
          <div className="bg-[#F8FAFC] p-4 rounded-xl border border-slate-200">
            <h4 className="text-xs font-bold text-[#0B5CFF] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#0B5CFF]" /> AI Compatibility Diagnosis
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">{fitData.ai_explanation}</p>
          </div>

          {/* Matched Skills */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-emerald-600" /> Matched Skills ({fitData.matched_skills.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {fitData.matched_skills.map((skill, idx) => (
                <div
                  key={idx}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 ${
                    skill.is_verified
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  {skill.is_verified ? (
                    <Award className="w-3.5 h-3.5 text-amber-500" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{skill.name}</span>
                  {skill.is_verified && (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">
                      {skill.score}% Verified
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Missing Skills */}
          {fitData.missing_skills.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" /> Missing Competencies ({fitData.missing_skills.length})
              </h4>
              <div className="flex flex-wrap gap-2">
                {fitData.missing_skills.map((skill, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 ${
                      skill.importance === 'required'
                        ? 'bg-rose-50 border-rose-200 text-rose-700'
                        : 'bg-amber-50 border-amber-200 text-amber-700'
                    }`}
                  >
                    <span>{skill.name}</span>
                    <span className="text-[10px] uppercase font-bold opacity-75">
                      ({skill.importance})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Practical Portfolio Evidence */}
          {fitData.portfolio_evidence.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <FolderGit2 className="w-4 h-4 text-cyan-600" /> Practical Portfolio Proofs
              </h4>
              <div className="space-y-2">
                {fitData.portfolio_evidence.map((port, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <p className="font-semibold text-slate-800">{port.project_title}</p>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Demonstrates applied usage of: {port.matched_skills.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/60 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              onGenerateRoadmap();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
          >
            <TrendingUp className="w-4 h-4" />
            <span>{t('btn_generate_roadmap')}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-all shadow-xs"
            >
              Close
            </button>
            <button
              onClick={() => {
                onApply();
                onClose();
              }}
              disabled={hasApplied}
              className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                hasApplied
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  : 'bg-[#0B5CFF] hover:bg-[#004CE6] text-white shadow-md shadow-blue-500/20'
              }`}
            >
              <span>{hasApplied ? t('btn_already_applied') : t('btn_apply_now')}</span>
              {!hasApplied && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
