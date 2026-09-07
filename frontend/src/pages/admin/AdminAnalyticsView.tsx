import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import {
  BarChart3,
  TrendingUp,
  Users,
  Briefcase,
  Award,
  CheckCircle2,
  PieChart,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Building2
} from 'lucide-react';

export const AdminAnalyticsView: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const res = await adminAPI.getAnalytics();
      if (res.data?.success) {
        setData(res.data);
      }
    } catch (e) {
      console.error('Failed to load platform analytics', e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400 text-xs animate-pulse">
        <RefreshCw className="w-5 h-5 animate-spin mr-2 text-emerald-400" />
        Calculating platform macro analytics from database...
      </div>
    );
  }

  const userA = data?.user_analytics || {};
  const jobA = data?.job_analytics || {};
  const appA = data?.application_analytics || {};
  const hireA = data?.hiring_analytics || {};
  const skillA: any[] = data?.skill_analytics || [];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Telemetry & Insights
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Platform Analytics & Intelligence
          </h1>
          <p className="text-slate-400 text-xs md:text-sm mt-1">
            Aggregated metrics across candidates, recruiters, jobs, supply-demand skill gaps, and hiring velocity.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="self-start sm:self-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* 1. High-Level KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Total Platform Users</span>
            <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400"><Users className="w-4 h-4" /></span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{userA.total_users || 0}</span>
            <span className="text-[11px] text-emerald-400 font-bold flex items-center">
              <ArrowUpRight className="w-3 h-3" /> {userA.candidate_growth || '+15%'}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {userA.candidates || 0} candidates • {userA.recruiters || 0} recruiters
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Active Requisitions</span>
            <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400"><Briefcase className="w-4 h-4" /></span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{jobA.active_jobs || 0}</span>
            <span className="text-[11px] text-slate-400 font-medium">of {jobA.total_jobs || 0} total</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {jobA.approved_jobs || 0} approved • {jobA.pending_jobs || 0} pending review
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Total Applications</span>
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400"><BarChart3 className="w-4 h-4" /></span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{appA.total_applications || 0}</span>
            <span className="text-[11px] text-indigo-400 font-semibold">{appA.avg_per_job || 0} per job</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {appA.shortlisting_rate || 0}% shortlisted • {appA.interview_rate || 0}% interview rate
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Successful Hires</span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400"><CheckCircle2 className="w-4 h-4" /></span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{hireA.total_hires || 0}</span>
            <span className="text-[11px] text-emerald-400 font-bold">{appA.selection_rate || 0}% conversion</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Across verified partner companies
          </p>
        </div>
      </div>

      {/* 2. Application Funnel & Hiring Rates */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-950/80 border border-slate-800/80 shadow-lg space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Recruitment Pipeline Conversion Funnel
            </h2>
            <span className="text-xs text-slate-400">Deterministic ATS Stages</span>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>1. Applied ({appA.total_applications || 0})</span>
                <span>100%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                <div className="bg-blue-500 h-full rounded-full w-full" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>2. Shortlisted by Recruiter</span>
                <span>{appA.shortlisting_rate || 0}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(5, appA.shortlisting_rate || 0)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>3. Scheduled for Interview</span>
                <span>{appA.interview_rate || 0}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(4, appA.interview_rate || 0)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>4. Selected / Offer Extended</span>
                <span>{appA.selection_rate || 0}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(3, appA.selection_rate || 0)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Top Hiring Companies */}
        <div className="p-6 rounded-3xl bg-slate-950/80 border border-slate-800/80 shadow-lg space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-indigo-400" />
            Top Hiring Employers
          </h2>
          <p className="text-xs text-slate-400">Enterprises with confirmed job offers.</p>

          <div className="space-y-3 pt-2">
            {(hireA.hires_by_company || []).length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No hire events recorded yet.</p>
            ) : (
              (hireA.hires_by_company || []).map((c: any, idx: number) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-200">{c.company_name}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {c.hire_count} hires
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 3. Skill Supply vs Demand Gap Analytics */}
      <div className="p-6 rounded-3xl bg-slate-950/80 border border-slate-800/80 shadow-lg space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-teal-400" />
              Skill Supply & Demand Macro Gaps
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live comparison between employer requisition skill requirements and verified candidate micro-credentials.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-indigo-500 inline-block" /> Job Demand</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Verified Badges</span>
          </div>
        </div>

        {skillA.length === 0 ? (
          <p className="text-xs text-slate-500 py-8 text-center">No skill requirements logged in open jobs.</p>
        ) : (
          <div className="space-y-4">
            {skillA.slice(0, 10).map((s: any, idx: number) => {
              const maxVal = Math.max(...skillA.map((x: any) => Math.max(x.demand, x.supply, x.verified, 1)));
              const demandWidth = Math.round((s.demand / maxVal) * 100);
              const verifiedWidth = Math.round((s.verified / maxVal) * 100);

              return (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/60 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white flex items-center gap-2">
                      <span>{s.skill}</span>
                      {s.gap > 0 && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Gap: {s.gap} needed
                        </span>
                      )}
                    </span>
                    <span className="text-slate-400 font-mono text-[11px]">
                      Demand: <strong className="text-indigo-400">{s.demand} jobs</strong> • Verified Badges: <strong className="text-emerald-400">{s.verified}</strong>
                    </span>
                  </div>

                  {/* Dual Bar */}
                  <div className="space-y-1">
                    <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
                      <div className="bg-indigo-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(5, demandWidth)}%` }} />
                    </div>
                    <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(3, verifiedWidth)}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnalyticsView;
