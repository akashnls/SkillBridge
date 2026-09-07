import React, { useState, useEffect } from 'react';
import { useRouter } from '../../context/RouterContext.js';
import { candidateAPI, Job } from '../../services/api.js';
import {
  Bookmark,
  Briefcase,
  Trash2,
  ArrowUpRight,
  DollarSign,
  MapPin,
  Building2,
  Calendar,
  Send
} from 'lucide-react';

export const CandidateSavedJobsView: React.FC = () => {
  const { navigate } = useRouter();
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSavedJobs();
  }, []);

  const loadSavedJobs = async () => {
    try {
      setLoading(true);
      const res = await candidateAPI.getSavedJobs();
      if (res.data?.success) {
        setSavedJobs(res.data.saved_jobs || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load saved jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await candidateAPI.unsaveJob(jobId);
      setSavedJobs(prev => prev.filter(j => j.id !== jobId));
    } catch (err) {
      console.error(err);
    }
  };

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
            <Bookmark className="w-7 h-7 text-rose-400" />
            <span>Saved Jobs</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Keep track of job openings you want to review or apply for later.
          </p>
        </div>
        <button
          onClick={() => navigate('/candidate/jobs')}
          className="px-4 py-2 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-md shadow-teal-500/20 cursor-pointer"
        >
          <Briefcase className="w-4 h-4" />
          <span>Discover More Jobs</span>
        </button>
      </div>

      {savedJobs.length === 0 ? (
        <div className="p-12 bg-slate-950/60 rounded-2xl border border-slate-800 text-center space-y-3">
          <Bookmark className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No Saved Jobs Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Browse job opportunities and click the bookmark icon on any card to save it here for later.
          </p>
          <button
            onClick={() => navigate('/candidate/jobs')}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
          >
            Browse Jobs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedJobs.map((job) => (
            <div
              key={job.id}
              onClick={() => navigate(`/candidate/jobs/${job.id}`)}
              className="p-5 bg-slate-950/70 rounded-2xl border border-slate-800 hover:border-teal-500/50 hover:bg-slate-950 transition-all flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-white group-hover:text-teal-300 transition-colors truncate">
                      {job.title}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{job.company_name}</span>
                    </p>
                  </div>
                  <button
                    onClick={(e) => handleRemove(job.id, e)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title="Remove from saved"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-teal-500/20 text-teal-300 border border-teal-500/30">
                    {job.match_score || 80}% Match
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] bg-slate-900 text-slate-300 border border-slate-800">
                    {job.location || 'Remote'}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] bg-slate-900 text-slate-300 border border-slate-800">
                    {job.work_mode || 'Remote'}
                  </span>
                </div>

                {job.matched_skills && job.matched_skills.length > 0 && (
                  <div className="mb-3">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Top Matching Skills:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {job.matched_skills.slice(0, 3).map((s: any, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                          ✓ {s.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-1 font-semibold text-slate-200">
                  <DollarSign className="w-3.5 h-3.5 text-teal-400" />
                  <span>{job.salary_range || 'Competitive'}</span>
                </div>
                <div className="flex items-center gap-1 text-teal-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                  <span>View Details</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
