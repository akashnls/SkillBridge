import React from 'react';
import { useLanguage } from '../context/LanguageContext.js';
import { useAuth } from '../context/AuthContext.js';
import {
  Sparkles,
  Award,
  Compass,
  Mic,
  FolderGit2,
  Languages,
  ArrowRight,
  Building2
} from 'lucide-react';

interface LandingPageProps {
  onNavigateTab: (tab: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateTab }) => {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <div className="space-y-16 py-6">
      {/* Hero Section - Zoom Bonsai styling */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-blue-50/70 via-white to-slate-50/50 border border-slate-200/90 p-8 sm:p-14 text-center shadow-xs">
        {/* Subtle Background Glows */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-72 h-72 bg-sky-400/10 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/80 text-[#0B5CFF] text-xs font-bold animate-in fade-in">
            <Sparkles className="w-4 h-4 text-[#0B5CFF]" />
            <span>AI-Powered Job & Skill Matching Platform</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {t('hero_title')}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            {t('hero_subtitle')}
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => onNavigateTab('jobs')}
              className="px-7 py-3.5 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 transition-all hover:scale-102"
            >
              <span>{t('hero_cta_candidate')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigateTab(user?.role === 'employer' ? 'employer' : 'login')}
              className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-xs transition-all flex items-center gap-2"
            >
              <Building2 className="w-4 h-4 text-slate-500" />
              <span>{t('hero_cta_employer')}</span>
            </button>
          </div>
        </div>

        {/* Live Platform Impact Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-8 border-t border-slate-200/80 text-center bg-white/80 backdrop-blur-xs rounded-2xl p-4 shadow-xs">
          <div className="p-3">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">42%</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{t('stat_unemployment_reduced')}</p>
          </div>
          <div className="p-3">
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">1,240+</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{t('stat_verified_badges')}</p>
          </div>
          <div className="p-3">
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">89.4%</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{t('stat_avg_job_fit')}</p>
          </div>
          <div className="p-3">
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0B5CFF]">3,800+</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{t('stat_active_learners')}</p>
          </div>
        </div>
      </section>

      {/* Core Innovation Modules Grid */}
      <section className="space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            How SkillBridge Solves Youth Unemployment
          </h2>
          <p className="text-xs text-slate-500 mt-1.5">
            Moving beyond resume keywords to verifiable competence, transparent AI explanations, and guided upskilling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div
            onClick={() => onNavigateTab('jobs')}
            className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-500/5 transition-all cursor-pointer group space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#0B5CFF] group-hover:scale-110 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0B5CFF] transition-colors">
              {t('feature_1_title')}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">{t('feature_1_desc')}</p>
          </div>

          {/* Card 2 */}
          <div
            onClick={() => onNavigateTab('roadmap')}
            className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-500/5 transition-all cursor-pointer group space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
              {t('feature_2_title')}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">{t('feature_2_desc')}</p>
          </div>

          {/* Card 3 */}
          <div
            onClick={() => onNavigateTab('assessments')}
            className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-amber-300 hover:shadow-lg hover:shadow-amber-500/5 transition-all cursor-pointer group space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
              {t('feature_3_title')}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">{t('feature_3_desc')}</p>
          </div>

          {/* Card 4 */}
          <div
            onClick={() => onNavigateTab('interview')}
            className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-rose-300 hover:shadow-lg hover:shadow-rose-500/5 transition-all cursor-pointer group space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 group-hover:scale-110 transition-transform">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-rose-600 transition-colors">
              {t('feature_4_title')}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">{t('feature_4_desc')}</p>
          </div>

          {/* Card 5 */}
          <div
            onClick={() => onNavigateTab('portfolio')}
            className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-cyan-300 hover:shadow-lg hover:shadow-cyan-500/5 transition-all cursor-pointer group space-y-3"
          >
            <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600 group-hover:scale-110 transition-transform">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-cyan-600 transition-colors">
              {t('feature_5_title')}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">{t('feature_5_desc')}</p>
          </div>

          {/* Card 6 */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-purple-300 hover:shadow-lg hover:shadow-purple-500/5 transition-all space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
              <Languages className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">{t('feature_6_title')}</h3>
            <p className="text-xs text-slate-500 leading-relaxed">{t('feature_6_desc')}</p>
          </div>
        </div>
      </section>

      {/* Quick Test Drive Banner */}
      <section className="bg-gradient-to-r from-blue-600 via-[#0B5CFF] to-indigo-600 rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg shadow-blue-500/15 text-white">
        <div className="space-y-1.5 text-center md:text-left">
          <h3 className="text-xl font-bold text-white">Ready to test your skills and earn verified badges?</h3>
          <p className="text-xs text-blue-100 max-w-lg">
            Take a 10-minute skill assessment and immediately verify your score with employers.
          </p>
        </div>
        <button
          onClick={() => onNavigateTab('assessments')}
          className="px-6 py-3 rounded-xl bg-white hover:bg-blue-50 text-slate-900 text-xs font-black shadow-md transition-all shrink-0 flex items-center gap-2"
        >
          <span>Take a Skill Assessment</span>
          <ArrowRight className="w-4 h-4 text-[#0B5CFF]" />
        </button>
      </section>
    </div>
  );
};
