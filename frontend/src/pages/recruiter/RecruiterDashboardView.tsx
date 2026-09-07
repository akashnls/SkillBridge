import React, { useState, useEffect } from 'react';
import { recruiterAPI, applicationsAPI } from '../../services/api.js';
import { useRouter } from '../../context/RouterContext.js';
import {
  Briefcase,
  Users,
  CheckCircle,
  Calendar,
  Award,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Clock,
  Eye,
  XCircle,
  UserCheck,
  Building2,
  ExternalLink
} from 'lucide-react';

export const RecruiterDashboardView: React.FC = () => {
  const { navigate } = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await recruiterAPI.getDashboard();
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load recruiter dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShortlist = async (appId: string, candidateName: string) => {
    try {
      await recruiterAPI.shortlistCandidate(appId);
      setActionMessage(`Candidate ${candidateName} moved to Shortlisted!`);
      setTimeout(() => setActionMessage(null), 3000);
      loadDashboard();
    } catch (e) {
      console.error(e);
    }
  };

  const handleReject = async (appId: string) => {
    try {
      await applicationsAPI.updateStatus(appId, 'Rejected');
      setActionMessage('Application marked as Rejected.');
      setTimeout(() => setActionMessage(null), 3000);
      loadDashboard();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400 text-xs animate-pulse">
        Loading real-time recruitment metrics from database...
      </div>
    );
  }

  const stats = data?.stats || {
    total_jobs: 0,
    active_jobs: 0,
    applications: 0,
    shortlisted: 0,
    interviews: 0,
    hired: 0
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {actionMessage && (
        <div className="p-3 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 text-indigo-200 text-xs flex items-center justify-between animate-in fade-in">
          <span>{actionMessage}</span>
          <button onClick={() => setActionMessage(null)} className="text-slate-400 hover:text-white text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Top Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/80 via-slate-900 to-purple-950/80 border border-indigo-500/20 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-500/40 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Live Recruitment Pipeline
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Recruiter Command Center</h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Real-time candidate metrics, deterministic SkillBridge match scores, and interview pipelines retrieved directly from the database.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/recruiter/jobs/create')}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
          >
            <span>Post New Opening</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigate('/recruiter/candidates')}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all"
          >
            Find Candidates
          </button>
        </div>
      </div>

      {/* Statistics Cards (Real Database Counts) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Total Jobs</span>
            <Briefcase className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-black text-white">{stats.total_jobs}</p>
          <span className="text-[10px] text-slate-500">Created openings</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Active Jobs</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{stats.active_jobs}</p>
          <span className="text-[10px] text-slate-500">Open to applications</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Applications</span>
            <Users className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-black text-cyan-400">{stats.applications}</p>
          <span className="text-[10px] text-slate-500">Total received</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Shortlisted</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{stats.shortlisted}</p>
          <span className="text-[10px] text-slate-500">Qualified talent</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Interviews</span>
            <Calendar className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-purple-400">{stats.interviews}</p>
          <span className="text-[10px] text-slate-500">Scheduled rounds</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Hired</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{stats.hired}</p>
          <span className="text-[10px] text-slate-500">Offers accepted</span>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Applications */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                <span>Recent Candidate Applications</span>
              </h2>
              <p className="text-xs text-slate-400">Latest submissions evaluated against required & preferred competencies</p>
            </div>
            <button
              onClick={() => navigate('/recruiter/applications')}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>View All Applications</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {(!data?.recent_applications || data.recent_applications.length === 0) ? (
              <div className="p-8 rounded-2xl bg-slate-950/40 border border-slate-800/80 text-center text-slate-500 text-xs">
                No candidate applications received yet. Once job seekers apply, they will appear here with transparent match scores.
              </div>
            ) : (
              data.recent_applications.map((app: any) => {
                const score = app.match_percentage ?? Math.round(app.fit_score || 75);
                const scoreBadgeColor =
                  score >= 80
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : score >= 60
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/30';

                return (
                  <div
                    key={app.id}
                    className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={app.candidate_avatar || 'https://api.dicebear.com/7.x/initials/svg?seed=' + app.candidate_name}
                          alt={app.candidate_name}
                          className="w-10 h-10 rounded-xl bg-slate-800 ring-1 ring-slate-700 object-cover"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-white">{app.candidate_name}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${scoreBadgeColor}`}>
                              {score}% Match
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300">
                              {app.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            Applied for <span className="text-indigo-300 font-semibold">{app.job_title}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 self-end sm:self-auto text-xs text-slate-500">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{new Date(app.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Candidate Skills tags */}
                    {app.candidate_skills && app.candidate_skills.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="text-[11px] text-slate-400">Skills:</span>
                        {app.candidate_skills.slice(0, 5).map((skill: string) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded-lg bg-slate-800/80 text-slate-300 text-[11px] border border-slate-700/60"
                          >
                            {skill}
                          </span>
                        ))}
                        {app.candidate_skills.length > 5 && (
                          <span className="text-[11px] text-slate-500">+{app.candidate_skills.length - 5} more</span>
                        )}
                      </div>
                    )}

                    {/* Quick Action Buttons */}
                    <div className="pt-2 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2">
                      <button
                        onClick={() => navigate(`/recruiter/candidates/${app.user_id}`)}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Profile</span>
                      </button>

                      <div className="flex items-center gap-2">
                        {app.status !== 'Shortlisted' && (
                          <button
                            onClick={() => handleShortlist(app.id, app.candidate_name)}
                            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-semibold flex items-center gap-1 transition-colors"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Shortlist</span>
                          </button>
                        )}

                        <button
                          onClick={() => navigate(`/recruiter/interviews?candidate=${app.user_id}&job=${app.job_id}&app=${app.id}`)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1 shadow-xs transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Schedule Interview</span>
                        </button>

                        {app.status !== 'Rejected' && (
                          <button
                            onClick={() => handleReject(app.id)}
                            className="px-2.5 py-1.5 rounded-xl hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 text-xs font-semibold transition-colors"
                            title="Reject Candidate"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 1 Col: Job Performance Breakdown */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Job Performance</span>
            </h2>
            <button
              onClick={() => navigate('/recruiter/jobs')}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>Manage Jobs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {(!data?.job_performance || data.job_performance.length === 0) ? (
              <div className="p-8 rounded-2xl bg-slate-950/40 border border-slate-800/80 text-center text-slate-500 text-xs">
                No jobs posted yet. Click "Post Job" to list your first vacancy and attract verified talent.
              </div>
            ) : (
              data.job_performance.map((job: any) => (
                <div
                  key={job.id}
                  onClick={() => navigate(`/recruiter/applications?job=${job.id}`)}
                  className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-indigo-500/50 cursor-pointer transition-all space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-white group-hover:text-indigo-300 transition-colors">
                        {job.title}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          job.status === 'open' || job.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          {job.status.toUpperCase()}
                        </span>
                        {job.moderation_status !== 'approved' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Mod: {job.moderation_status}
                          </span>
                        )}
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                  </div>

                  {/* Performance stats row */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-center">
                    <div className="p-2 rounded-xl bg-slate-900/80">
                      <p className="text-xs text-slate-400">Applications</p>
                      <p className="text-sm font-bold text-white mt-0.5">{job.total_applications}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-900/80">
                      <p className="text-xs text-slate-400">Shortlisted</p>
                      <p className="text-sm font-bold text-amber-400 mt-0.5">{job.shortlisted_count}</p>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-900/80">
                      <p className="text-xs text-slate-400">Interviews</p>
                      <p className="text-sm font-bold text-purple-400 mt-0.5">{job.interviews_count}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
