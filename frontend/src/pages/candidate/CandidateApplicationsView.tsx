import React, { useState, useEffect } from 'react';
import { useRouter } from '../../context/RouterContext.js';
import { applicationsAPI, Application } from '../../services/api.js';
import {
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  XCircle,
  Briefcase,
  ChevronRight,
  Filter,
  Eye,
  ArrowUpRight
} from 'lucide-react';

export const CandidateApplicationsView: React.FC = () => {
  const { navigate } = useRouter();
  const [applications, setApplications] = useState<any[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const res = await applicationsAPI.getMyApplications();
      if (res.data?.success) {
        setApplications(res.data.applications || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (applicationId: string) => {
    if (!window.confirm('Are you sure you want to withdraw this application? This action cannot be undone.')) return;
    try {
      await applicationsAPI.withdraw(applicationId);
      setApplications(prev => prev.map(a => a.id === applicationId ? { ...a, status: 'rejected' } : a));
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'applied':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30 flex items-center gap-1">
            <Send className="w-3 h-3" />
            Applied
          </span>
        );
      case 'under_review':
      case 'reviewing':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Under Review
          </span>
        );
      case 'shortlisted':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-500/15 text-teal-300 border border-teal-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Shortlisted
          </span>
        );
      case 'interview':
      case 'interviewing':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Interview Invited
          </span>
        );
      case 'selected':
      case 'hired':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Selected / Hired
          </span>
        );
      case 'rejected':
      case 'withdrawn':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30 flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            {status === 'withdrawn' ? 'Withdrawn' : 'Not Selected'}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-300">
            {status}
          </span>
        );
    }
  };

  const filteredApps = applications.filter(app => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'under_review') return app.status === 'under_review' || app.status === 'reviewing';
    return app.status === activeFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-950/70 p-6 sm:p-8 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Send className="w-7 h-7 text-teal-400" />
            <span>Job Applications</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Track real-time status changes and interview invitations across all your active submissions.
          </p>
        </div>
        <button
          onClick={() => navigate('/candidate/jobs')}
          className="px-4 py-2 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-teal-500/20 self-start md:self-auto cursor-pointer"
        >
          <Briefcase className="w-4 h-4" />
          <span>Browse More Jobs</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3 text-xs font-semibold">
        {[
          { key: 'all', label: 'All Applications', count: applications.length },
          { key: 'applied', label: 'Applied', count: applications.filter(a => a.status === 'applied').length },
          { key: 'under_review', label: 'Under Review', count: applications.filter(a => a.status === 'under_review' || a.status === 'reviewing').length },
          { key: 'shortlisted', label: 'Shortlisted', count: applications.filter(a => a.status === 'shortlisted').length },
          { key: 'interview', label: 'Interviews', count: applications.filter(a => a.status === 'interview' || a.status === 'interviewing').length },
          { key: 'selected', label: 'Selected', count: applications.filter(a => a.status === 'selected' || a.status === 'hired').length },
          { key: 'rejected', label: 'Archived', count: applications.filter(a => a.status === 'rejected').length },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveFilter(tab.key)}
            className={`px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeFilter === tab.key
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-900 border border-slate-800">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Applications List */}
      {filteredApps.length === 0 ? (
        <div className="p-12 bg-slate-950/60 rounded-2xl border border-slate-800 text-center space-y-3">
          <Briefcase className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No Applications in this Category</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Ready to find your next opportunity? Explore recommended jobs tailored to your skills.
          </p>
          <button
            onClick={() => navigate('/candidate/jobs')}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold"
          >
            Explore Jobs
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="p-5 bg-slate-950/70 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-base font-bold text-white">{app.job_title}</h3>
                    <span className="text-slate-400">•</span>
                    <span className="text-xs font-semibold text-slate-300">{app.company_name}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span>Applied on {new Date(app.created_at).toLocaleDateString()}</span>
                    {app.fit_score !== undefined && (
                      <span className="text-teal-400 font-bold">Fit Score: {app.fit_score}%</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-center">
                  {getStatusBadge(app.status)}

                  <button
                    onClick={() => navigate(`/candidate/jobs/${app.job_id}`)}
                    className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
                    title="View Job Details"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>

                  {app.status === 'applied' && (
                    <button
                      onClick={() => handleWithdraw(app.id)}
                      className="px-2.5 py-1 text-xs text-slate-400 hover:text-rose-400 transition-colors"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </div>

              {/* Progress Pipeline Visualization */}
              <div className="pt-3 border-t border-slate-800/80">
                <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                  <div className={`p-1.5 rounded-lg font-semibold ${
                    ['applied', 'under_review', 'shortlisted', 'interview', 'selected'].includes(app.status)
                      ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                      : 'bg-slate-900 text-slate-400'
                  }`}>
                    1. Applied
                  </div>
                  <div className={`p-1.5 rounded-lg font-semibold ${
                    ['under_review', 'shortlisted', 'interview', 'selected'].includes(app.status)
                      ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                      : 'bg-slate-900 text-slate-400'
                  }`}>
                    2. Under Review
                  </div>
                  <div className={`p-1.5 rounded-lg font-semibold ${
                    ['shortlisted', 'interview', 'selected'].includes(app.status)
                      ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                      : 'bg-slate-900 text-slate-400'
                  }`}>
                    3. Shortlisted
                  </div>
                  <div className={`p-1.5 rounded-lg font-semibold ${
                    ['interview', 'selected'].includes(app.status)
                      ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                      : 'bg-slate-900 text-slate-400'
                  }`}>
                    4. Interview
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
