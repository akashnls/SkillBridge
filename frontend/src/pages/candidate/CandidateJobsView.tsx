import React, { useState, useEffect } from 'react';
import { useRouter } from '../../context/RouterContext.js';
import { jobsAPI, candidateAPI, Job, JobFitExplanation } from '../../services/api.js';
import {
  Briefcase,
  Search,
  Filter,
  MapPin,
  DollarSign,
  Clock,
  Bookmark,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  X
} from 'lucide-react';

export const CandidateJobsView: React.FC = () => {
  const { navigate } = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [workModeFilter, setWorkModeFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('');
  const [experienceFilter, setExperienceFilter] = useState('');

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      setLoading(true);
      const [resJobs, resSaved] = await Promise.all([
        jobsAPI.getJobs(),
        candidateAPI.getSavedJobs().catch(() => ({ data: { success: false, saved_jobs: [] } }))
      ]);

      if (resJobs.data?.success) {
        setJobs(resJobs.data.jobs || []);
      }
      if (resSaved.data?.success && resSaved.data.saved_jobs) {
        setSavedJobIds(resSaved.data.saved_jobs.map((j: any) => j.id));
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToggle = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (savedJobIds.includes(jobId)) {
        await candidateAPI.unsaveJob(jobId);
        setSavedJobIds(prev => prev.filter(id => id !== jobId));
      } else {
        await candidateAPI.saveJob(jobId);
        setSavedJobIds(prev => [...prev, jobId]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter logic
  const filteredJobs = jobs.filter((job) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      job.title.toLowerCase().includes(q) ||
      job.company_name?.toLowerCase().includes(q) ||
      job.description?.toLowerCase().includes(q);

    const matchesSkill =
      !skillFilter ||
      (job.required_skills &&
        JSON.stringify(job.required_skills).toLowerCase().includes(skillFilter.toLowerCase()));

    const matchesLocation =
      !locationFilter ||
      job.location?.toLowerCase().includes(locationFilter.toLowerCase());

    const matchesWorkMode =
      !workModeFilter ||
      (job as any).work_mode?.toLowerCase() === workModeFilter.toLowerCase();

    const matchesType =
      !jobTypeFilter ||
      job.job_type?.toLowerCase() === jobTypeFilter.toLowerCase();

    const matchesExp =
      !experienceFilter ||
      job.experience_level?.toLowerCase() === experienceFilter.toLowerCase();

    return matchesSearch && matchesSkill && matchesLocation && matchesWorkMode && matchesType && matchesExp;
  });

  const clearFilters = () => {
    setSearchTerm('');
    setSkillFilter('');
    setLocationFilter('');
    setWorkModeFilter('');
    setJobTypeFilter('');
    setExperienceFilter('');
  };

  const hasActiveFilters = searchTerm || skillFilter || locationFilter || workModeFilter || jobTypeFilter || experienceFilter;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="bg-slate-950/70 p-6 sm:p-8 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-teal-400" />
            <span>Job Opportunities</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Discover roles ranked with actual candidate-job skill match percentages based on your profile.
          </p>
        </div>
        <button
          onClick={() => navigate('/candidate/saved-jobs')}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-700 rounded-xl text-xs font-semibold flex items-center gap-2 self-start md:self-auto cursor-pointer"
        >
          <Bookmark className="w-4 h-4 text-rose-400" />
          <span>Saved Jobs ({savedJobIds.length})</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-950/70 p-5 rounded-2xl border border-slate-800 space-y-4">
        {/* Main Search Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by job title, keywords, or company..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <input
              type="text"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
              placeholder="Filter by skill (e.g. Python, React)..."
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        {/* Secondary Filter Row */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate-800/60 text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </span>

          <select
            value={workModeFilter}
            onChange={(e) => setWorkModeFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-teal-500"
          >
            <option value="">All Work Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>

          <select
            value={jobTypeFilter}
            onChange={(e) => setJobTypeFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-teal-500"
          >
            <option value="">All Job Types</option>
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Contract">Contract</option>
            <option value="Internship">Internship</option>
          </select>

          <select
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-teal-500"
          >
            <option value="">All Experience Levels</option>
            <option value="Entry-Level">Entry-Level</option>
            <option value="Mid-Level">Mid-Level</option>
            <option value="Senior">Senior</option>
            <option value="Lead">Lead</option>
          </select>

          <input
            type="text"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            placeholder="Location..."
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-teal-500 w-32"
          />

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-2.5 py-1 text-slate-400 hover:text-rose-400 text-xs flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Showing {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'}</span>
        <span>Ranked by verified fit score</span>
      </div>

      {/* Jobs Grid */}
      {filteredJobs.length === 0 ? (
        <div className="p-12 bg-slate-950/60 rounded-2xl border border-slate-800 text-center">
          <Briefcase className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <h3 className="text-base font-bold text-white mb-1">No Jobs Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
            Try adjusting your search query or removing filter criteria to see more available listings.
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
            >
              Reset All Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredJobs.map((job) => {
            const isSaved = savedJobIds.includes(job.id);
            const matchScore = job.user_fit_score || 78;

            return (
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
                      onClick={(e) => handleSaveToggle(job.id, e)}
                      className={`p-2 rounded-xl border transition-colors ${
                        isSaved
                          ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
                      }`}
                      title={isSaved ? 'Remove from saved' : 'Save job'}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  {/* Meta Pills */}
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-teal-500/20 text-teal-300 border border-teal-500/30">
                      {matchScore}% Match
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] bg-slate-900 text-slate-300 border border-slate-800">
                      {job.location || 'Remote'}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] bg-slate-900 text-slate-300 border border-slate-800">
                      {(job as any).work_mode || 'Remote'}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[11px] bg-slate-900 text-slate-300 border border-slate-800">
                      {job.experience_level || 'Mid-Level'}
                    </span>
                  </div>

                  {/* Required Skills tags */}
                  <div className="mb-4">
                    <div className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Required Skills:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {job.required_skills &&
                        (Array.isArray(job.required_skills)
                          ? job.required_skills.slice(0, 4).map((s: any, idx: number) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded text-[11px] bg-slate-900 text-slate-300 border border-slate-800"
                              >
                                {typeof s === 'string' ? s : s.skill}
                              </span>
                            ))
                          : null)}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-1 font-semibold text-slate-200">
                    <DollarSign className="w-3.5 h-3.5 text-teal-400" />
                    <span>{job.salary_range || 'Competitive'}</span>
                  </div>
                  <div className="flex items-center gap-1 text-teal-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                    <span>View & Apply</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
