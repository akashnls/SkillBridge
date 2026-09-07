import React, { useState, useEffect } from 'react';
import { useRouter } from '../../context/RouterContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { candidateAPI, CandidateDashboardData } from '../../services/api.js';
import {
  CheckCircle2,
  AlertCircle,
  Briefcase,
  FileCheck,
  Award,
  Sparkles,
  Calendar,
  ChevronRight,
  TrendingUp,
  Bookmark,
  ArrowUpRight,
  Clock,
  MapPin,
  DollarSign
} from 'lucide-react';

export const CandidateDashboardView: React.FC = () => {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [data, setData] = useState<CandidateDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await candidateAPI.getDashboard();
      if (res.data?.success && res.data?.dashboard) {
        setData(res.data.dashboard);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveJob = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (data?.saved_job_ids.includes(jobId)) {
        await candidateAPI.unsaveJob(jobId);
        setData(prev => prev ? { ...prev, saved_job_ids: prev.saved_job_ids.filter(id => id !== jobId) } : null);
      } else {
        await candidateAPI.saveJob(jobId);
        setData(prev => prev ? { ...prev, saved_job_ids: [...prev.saved_job_ids, jobId] } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[450px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Loading your candidate workspace...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-slate-950/60 rounded-2xl border border-rose-500/30 text-center">
        <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-2" />
        <p className="text-slate-200 font-semibold mb-2">{error || 'Unable to load dashboard'}</p>
        <button
          onClick={loadDashboard}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { application_stats, profile_completion, missing_fields, recommended_jobs, upcoming_interviews, badges } = data;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-teal-950/80 via-slate-950 to-indigo-950/80 border border-slate-800 p-6 sm:p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                Verified Candidate
              </span>
              <span className="text-slate-400 text-xs">Ready for Opportunities</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {user?.name?.split(' ')[0] || 'Candidate'}! 👋
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Track your applications, take AI mock interviews, verify in-demand skills, and apply to high-match roles.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate('/candidate/mock-interview')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-teal-500/20 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>AI Mock Interview</span>
            </button>
            <button
              onClick={() => navigate('/candidate/jobs')}
              className="px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-colors cursor-pointer"
            >
              Explore Jobs
            </button>
          </div>
        </div>

        {/* Profile Completion Callout */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-xl">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-300">Profile Strength</span>
              <span className="font-bold text-teal-400">{profile_completion}%</span>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-teal-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${profile_completion}%` }}
              />
            </div>
            {missing_fields && missing_fields.length > 0 && (
              <p className="text-[11px] text-slate-400 mt-1.5">
                Add <span className="text-slate-300 font-medium">{missing_fields.slice(0, 3).join(', ')}</span> to reach 100% and get 2.4x more recruiter views.
              </p>
            )}
          </div>
          <button
            onClick={() => navigate('/candidate/profile')}
            className="text-xs font-semibold text-teal-400 hover:text-teal-300 flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>Complete Profile</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Applications</span>
            <FileCheck className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white">{application_stats.total}</div>
          <span className="text-[10px] text-slate-400">Total submitted</span>
        </div>

        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Under Review</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300">{application_stats.under_review}</div>
          <span className="text-[10px] text-slate-400">In ATS pipeline</span>
        </div>

        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Shortlisted</span>
            <TrendingUp className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-2xl font-black text-teal-300">{application_stats.shortlisted}</div>
          <span className="text-[10px] text-slate-400">Passed initial screen</span>
        </div>

        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Interviews</span>
            <Calendar className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-indigo-300">{application_stats.interview}</div>
          <span className="text-[10px] text-slate-400">Scheduled / Invited</span>
        </div>

        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Verified Badges</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">{badges.length}</div>
          <span className="text-[10px] text-slate-400">Earned micro-credentials</span>
        </div>

        <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium">Saved Jobs</span>
            <Bookmark className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-white">{data.saved_job_ids?.length || 0}</div>
          <span className="text-[10px] text-slate-400">For later review</span>
        </div>
      </div>

      {/* Main Grid: Recommended Jobs & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recommended Jobs (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-teal-400" />
                <span>Recommended Jobs for You</span>
              </h2>
              <p className="text-xs text-slate-400">Calculated using deterministic skill-matching against your verified profile</p>
            </div>
            <button
              onClick={() => navigate('/candidate/jobs')}
              className="text-xs font-semibold text-teal-400 hover:text-teal-300 flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recommended_jobs.length === 0 ? (
            <div className="p-8 bg-slate-950/60 rounded-2xl border border-slate-800 text-center">
              <p className="text-slate-400 text-sm">No active job recommendations found. Try adding more skills to your profile!</p>
              <button
                onClick={() => navigate('/candidate/skills')}
                className="mt-3 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Add Skills
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recommended_jobs.map((job) => {
                const isSaved = data.saved_job_ids?.includes(job.id);
                return (
                  <div
                    key={job.id}
                    onClick={() => navigate(`/candidate/jobs/${job.id}`)}
                    className="p-5 bg-slate-950/70 rounded-2xl border border-slate-800/80 hover:border-teal-500/50 hover:bg-slate-950 transition-all cursor-pointer flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-bold text-white group-hover:text-teal-300 transition-colors truncate">
                            {job.title}
                          </h3>
                          <p className="text-xs text-slate-400 truncate">{job.company_name}</p>
                        </div>
                        <button
                          onClick={(e) => handleSaveJob(job.id, e)}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            isSaved
                              ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                              : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white'
                          }`}
                          title={isSaved ? 'Remove from saved' : 'Save job'}
                        >
                          <Bookmark className="w-4 h-4 fill-current" />
                        </button>
                      </div>

                      {/* Match badge */}
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                          {job.match_score}% Match
                        </span>
                        <span className="text-[11px] text-slate-400">{job.work_mode || 'Remote'}</span>
                      </div>

                      {/* Matching Skills */}
                      <div className="space-y-1 mb-3">
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">Matching Skills:</div>
                        <div className="flex flex-wrap gap-1">
                          {job.matched_skills && job.matched_skills.slice(0, 3).map((s: any, idx: number) => (
                            <span key={idx} className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                              ✓ {s.name}
                            </span>
                          ))}
                          {job.missing_skills && job.missing_skills.length > 0 && (
                            <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 border border-slate-700">
                              +{job.missing_skills.length} missing
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                      <span>{job.salary_range || 'Competitive'}</span>
                      <span className="text-teal-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5 font-semibold">
                        Details <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Upcoming Interviews & Badges */}
        <div className="space-y-6">
          {/* Upcoming Interviews Card */}
          <div className="p-5 bg-slate-950/70 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <span>Upcoming Interviews</span>
              </h3>
              <button
                onClick={() => navigate('/candidate/interviews')}
                className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                Schedule
              </button>
            </div>

            {upcoming_interviews && upcoming_interviews.length > 0 ? (
              <div className="space-y-3">
                {upcoming_interviews.map((item) => (
                  <div key={item.id} className="p-3 bg-slate-900 rounded-xl border border-slate-800">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-white">{item.job_title}</h4>
                        <p className="text-[11px] text-slate-400">{item.company_name}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                        {item.interview_type || 'Video'}
                      </span>
                    </div>
                    <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-3">
                      <span>📅 {item.interview_date}</span>
                      <span>⏰ {item.interview_time}</span>
                    </div>
                    {item.meeting_link && (
                      <a
                        href={item.meeting_link}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2.5 inline-block text-xs font-semibold text-teal-400 hover:underline"
                      >
                        Join Meeting →
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs">
                <p>No interviews scheduled currently.</p>
                <p className="text-[11px] text-slate-400 mt-1">Keep applying to jobs to get interview invites!</p>
              </div>
            )}
          </div>

          {/* AI Mock Interview Promotion */}
          <div className="p-5 bg-gradient-to-br from-indigo-950/60 to-slate-950 rounded-2xl border border-indigo-500/30">
            <div className="flex items-center gap-2 mb-2 text-amber-300 text-xs font-bold">
              <Sparkles className="w-4 h-4" />
              <span>AI Mock Interview Simulator</span>
            </div>
            <p className="text-xs text-slate-300 mb-3 leading-relaxed">
              Practice real questions tailored to your tech stack. Get instant score breakdowns and personalized feedback.
            </p>
            <button
              onClick={() => navigate('/candidate/mock-interview')}
              className="w-full py-2 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-teal-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Start Mock Interview</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Verified Badges Section */}
          <div className="p-5 bg-slate-950/70 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400" />
                <span>Verified Badges</span>
              </h3>
              <button
                onClick={() => navigate('/candidate/assessments')}
                className="text-[11px] font-semibold text-teal-400 hover:text-teal-300 cursor-pointer"
              >
                Assessments
              </button>
            </div>

            {badges && badges.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {badges.map((b) => (
                  <div key={b.id} className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 text-center">
                    <div className="text-2xl mb-1">🏅</div>
                    <div className="text-xs font-bold text-white truncate">{b.skill_name}</div>
                    <div className="text-[10px] text-teal-400">{b.level || 'Intermediate'}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-slate-400 text-xs">
                <p>No verified badges yet.</p>
                <button
                  onClick={() => navigate('/candidate/assessments')}
                  className="mt-2 text-xs font-semibold text-teal-400 hover:underline cursor-pointer"
                >
                  Take an assessment to earn badges →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
