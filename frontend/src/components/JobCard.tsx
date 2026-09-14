import React, { useState } from 'react';
import { Job, JobFitExplanation } from '../types/index.js';
import {
  Building2,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import { useRouter } from '../context/RouterContext.js';
import { jobsAPI, applicationsAPI, roadmapAPI } from '../services/api.js';
import { JobFitExplanationModal } from './JobFitExplanationModal.js';

interface JobCardProps {
  job: Job;
  onAppliedSuccess?: () => void;
  onNavigateToRoadmap?: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onAppliedSuccess, onNavigateToRoadmap }) => {
  const { t } = useLanguage();
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingExplanation, setLoadingExplanation] = useState(false);
  const [explanationData, setExplanationData] = useState<JobFitExplanation | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [applying, setApplying] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const fitScore = job.user_fit_score;

  const scoreColor =
    fitScore && fitScore >= 80
      ? 'border-[#B6FF3B]/30 bg-[#B6FF3B]/10 text-[#B6FF3B] shadow-[0_0_12px_rgba(182,255,59,0.25)]'
      : fitScore && fitScore >= 60
      ? 'border-[#B6FF3B]/20 bg-[#B6FF3B]/5 text-[#B6FF3B]'
      : 'border-amber-500/30 bg-amber-500/10 text-amber-400';

  const handleOpenExplanation = async () => {
    if (!user) return;
    setLoadingExplanation(true);
    try {
      const res = await jobsAPI.getMatchExplanation(job.id);
      if (res.data.success) {
        setExplanationData(res.data.match);
        setModalOpen(true);
      }
    } catch (e) {
      console.error('Failed to get match explanation', e);
    } finally {
      setLoadingExplanation(false);
    }
  };

  const handleApply = async () => {
    if (!user) return;
    setApplying(true);
    try {
      const res = await applicationsAPI.apply(job.id, 'Applied directly via SkillBridge AI-verified profile');
      if (res.data.success) {
        setHasApplied(true);
        setFeedbackMsg('Application submitted with verified score!');
        setTimeout(() => setFeedbackMsg(null), 4000);
        if (onAppliedSuccess) onAppliedSuccess();
      }
    } catch (e: any) {
      setFeedbackMsg(e.response?.data?.message || 'Application already submitted.');
      setTimeout(() => setFeedbackMsg(null), 4000);
    } finally {
      setApplying(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    try {
      await roadmapAPI.generateRoadmap(job.title, job.id);
      if (onNavigateToRoadmap) onNavigateToRoadmap();
    } catch (e) {
      console.error('Failed to generate roadmap', e);
    }
  };

  return (
    <>
      <div className="bg-[#16181A] rounded-2xl border border-white/[0.08] p-5 hover:border-[#B6FF3B]/40 transition-all hover:shadow-[0_0_25px_-5px_rgba(182,255,59,0.15)] flex flex-col justify-between relative group">
        <div>
          {/* Header Row */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9CA3A1] mb-1">
                <Building2 className="w-3.5 h-3.5 text-[#B6FF3B]" />
                <span className="font-semibold text-white">{job.company_name}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#9CA3A1]" />
                  {job.location}
                </span>
              </div>
              <h3 className="text-base font-bold text-white group-hover:text-[#B6FF3B] transition-colors">
                {job.title}
              </h3>
            </div>

            {/* AI Fit Score Badge */}
            {user && user.role === 'job_seeker' && fitScore !== null && fitScore !== undefined && (
              <button
                onClick={handleOpenExplanation}
                title="Click to view explainable AI match breakdown"
                className={`flex flex-col items-center px-3 py-1.5 rounded-xl border font-bold transition-transform hover:scale-105 shadow-xs ${scoreColor}`}
              >
                <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider opacity-90">
                  <Sparkles className="w-3 h-3" />
                  <span>Job-Fit</span>
                </div>
                <span className="text-lg font-black">{fitScore}%</span>
              </button>
            )}
          </div>

          {/* Description Snippet */}
          <p className="text-xs text-[#9CA3A1] line-clamp-2 leading-relaxed mb-4">
            {job.description}
          </p>

          {/* Key Skill Tags */}
          <div className="mb-4">
            <div className="flex flex-wrap gap-1.5">
              {job.required_skills.map((req, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.04] text-[#9CA3A1] border border-white/10"
                >
                  {req.skill}
                </span>
              ))}
              {job.preferred_skills.slice(0, 2).map((pref, idx) => (
                <span
                  key={`p-${idx}`}
                  className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.02] text-[#6B7280] border border-white/[0.06]"
                >
                  +{pref}
                </span>
              ))}
            </div>
          </div>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-[#9CA3A1] border-t border-white/[0.08] pt-3 mb-4">
            <span className="font-bold text-[#B6FF3B]">{job.salary_range}</span>
            <span className="flex items-center gap-1 text-[#9CA3A1]">
              <Clock className="w-3.5 h-3.5 text-[#9CA3A1]" />
              {job.job_type}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/[0.04] text-[10px] font-medium text-[#9CA3A1] border border-white/10">
              {job.experience_level}
            </span>
          </div>

          {feedbackMsg && (
            <div className="mb-3 text-xs text-[#B6FF3B] bg-[#B6FF3B]/10 border border-[#B6FF3B]/30 p-2.5 rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#B6FF3B] shrink-0" />
              <span>{feedbackMsg}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2">
          {user && user.role === 'job_seeker' && (
            <button
              onClick={handleOpenExplanation}
              disabled={loadingExplanation}
              className="flex-1 px-3 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white text-xs font-semibold border border-white/10 transition-all flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B6FF3B]" />
              <span>{loadingExplanation ? 'Analyzing...' : t('btn_explain_match')}</span>
            </button>
          )}

          {user && user.role === 'job_seeker' && (
            <button
              onClick={handleApply}
              disabled={applying || hasApplied}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                hasApplied
                  ? 'bg-white/[0.04] text-[#6B7280] border border-white/10 cursor-not-allowed'
                  : 'sb-btn-primary shadow-[0_0_15px_rgba(182,255,59,0.3)]'
              }`}
            >
              <span>{hasApplied ? t('btn_already_applied') : t('btn_apply_now')}</span>
              {!hasApplied && <ArrowRight className="w-3.5 h-3.5" />}
            </button>
          )}

          {!user && (
            <button
              onClick={() => navigate('/login')}
              className="sb-btn-primary w-full py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(182,255,59,0.3)]"
            >
              <span>Log in to compute AI Match</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {explanationData && (
        <JobFitExplanationModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          jobTitle={job.title}
          companyName={job.company_name}
          fitData={explanationData}
          onGenerateRoadmap={handleGenerateRoadmap}
          onApply={handleApply}
          hasApplied={hasApplied}
        />
      )}
    </>
  );
};


