import React, { useState, useEffect } from 'react';
import { useRouter } from '../../context/RouterContext.js';
import { jobsAPI, candidateAPI, applicationsAPI, Job, JobFitExplanation, CandidateResumeItem } from '../../services/api.js';
import {
  Briefcase,
  Building2,
  MapPin,
  DollarSign,
  Clock,
  Bookmark,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Calendar,
  FileText,
  ShieldCheck,
  Zap,
  X
} from 'lucide-react';

interface CandidateJobDetailViewProps {
  jobId: string;
}

export const CandidateJobDetailView: React.FC<CandidateJobDetailViewProps> = ({ jobId }) => {
  const { navigate } = useRouter();
  const [job, setJob] = useState<any | null>(null);
  const [fit, setFit] = useState<JobFitExplanation | null>(null);
  const [hasApplied, setHasApplied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [resumes, setResumes] = useState<CandidateResumeItem[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [coverLetter, setCoverLetter] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applying, setApplying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadJobDetails();
  }, [jobId]);

  const loadJobDetails = async () => {
    try {
      setLoading(true);
      const [resJob, resFit, resSaved, resResumes, resApps] = await Promise.all([
        jobsAPI.getJobById(jobId),
        jobsAPI.getMatchExplanation(jobId).catch(() => ({ data: { success: false, match: null } })),
        candidateAPI.getSavedJobs().catch(() => ({ data: { success: false, saved_jobs: [] } })),
        candidateAPI.getResumes().catch(() => ({ data: { success: false, resumes: [] } })),
        applicationsAPI.getMyApplications().catch(() => ({ data: { success: false, applications: [] } }))
      ]);

      if (resJob.data?.success) {
        setJob(resJob.data.job);
      }
      if (resFit.data?.success && resFit.data.match) {
        setFit(resFit.data.match);
      }
      if (resSaved.data?.success && resSaved.data.saved_jobs) {
        const saved = resSaved.data.saved_jobs.some((j: any) => j.id === jobId);
        setIsSaved(saved);
      }
      if (resResumes.data?.success && resResumes.data.resumes) {
        setResumes(resResumes.data.resumes);
        const primary = resResumes.data.resumes.find(r => r.is_primary === 1) || resResumes.data.resumes[0];
        if (primary) setSelectedResumeId(primary.id);
      }
      if (resApps.data?.success && resApps.data.applications) {
        const alreadyApplied = resApps.data.applications.some((a: any) => a.job_id === jobId);
        setHasApplied(alreadyApplied);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToggle = async () => {
    try {
      if (isSaved) {
        await candidateAPI.unsaveJob(jobId);
        setIsSaved(false);
      } else {
        await candidateAPI.saveJob(jobId);
        setIsSaved(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setApplying(true);
      const res = await applicationsAPI.apply(jobId, coverLetter);
      if (res.data?.success) {
        setHasApplied(true);
        setShowApplyModal(false);
        alert('Application submitted successfully!');
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const startMockInterviewForThisJob = () => {
    // Navigate to mock interview with job_id pre-filled in query
    navigate(`/candidate/mock-interview?job_id=${jobId}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[450px]">
        <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="p-8 bg-slate-950/60 rounded-2xl border border-rose-500/30 text-center max-w-lg mx-auto">
        <AlertCircle className="w-10 h-10 text-rose-400 mx-auto mb-2" />
        <h3 className="text-base font-bold text-white mb-2">{error || 'Job Not Found'}</h3>
        <button
          onClick={() => navigate('/candidate/jobs')}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold"
        >
          Back to Jobs
        </button>
      </div>
    );
  }

  const matchPercent = fit?.overall_percentage || 75;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back Button */}
      <button
        onClick={() => navigate('/candidate/jobs')}
        className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Jobs</span>
      </button>

      {/* Main Job Header Card */}
      <div className="bg-slate-950/70 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-black bg-teal-500/20 text-teal-300 border border-teal-500/30">
                {matchPercent}% Match
              </span>
              <span className="px-2.5 py-0.5 rounded text-xs bg-slate-900 text-slate-300 border border-slate-800">
                {job.work_mode || 'Remote'}
              </span>
              <span className="px-2.5 py-0.5 rounded text-xs bg-slate-900 text-slate-300 border border-slate-800">
                {job.job_type || 'Full-time'}
              </span>
              <span className="px-2.5 py-0.5 rounded text-xs bg-slate-900 text-slate-300 border border-slate-800">
                {job.experience_level || 'Mid-Level'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white">{job.title}</h1>
            <p className="text-sm font-semibold text-slate-300 flex items-center gap-2 mt-1.5">
              <Building2 className="w-4 h-4 text-slate-400" />
              <span>{job.company_name}</span>
              <span>•</span>
              <MapPin className="w-4 h-4 text-slate-400" />
              <span>{job.location || 'Remote'}</span>
            </p>

            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-300 font-medium">
              <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                <DollarSign className="w-4 h-4 text-teal-400" />
                <span>{job.salary_range || 'Competitive'}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Posted {new Date(job.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            {hasApplied ? (
              <div className="px-6 py-2.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Applied</span>
              </div>
            ) : (
              <button
                onClick={() => setShowApplyModal(true)}
                className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-teal-500/20 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Apply Now</span>
              </button>
            )}

            <button
              onClick={handleSaveToggle}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white hover:border-slate-700'
              }`}
            >
              <Bookmark className="w-4 h-4 fill-current" />
              <span>{isSaved ? 'Saved Job' : 'Save Job'}</span>
            </button>

            {/* Practice with AI Mock Interview for this job */}
            <button
              onClick={startMockInterviewForThisJob}
              className="px-4 py-2 bg-gradient-to-r from-indigo-950 to-slate-900 hover:bg-slate-850 text-indigo-300 border border-indigo-500/40 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              title="Generate tailored AI interview questions for this specific role"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>Practice for This Job</span>
            </button>
          </div>
        </div>

        {/* Real Job-Match Explanation Breakdown */}
        {fit && (
          <div className="mt-6 pt-6 border-t border-slate-800">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Candidate Skill Match Breakdown:
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Matching Skills */}
              <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl space-y-2">
                <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Matching Skills ({fit.matched_skills.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {fit.matched_skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center gap-1"
                    >
                      <span>✓ {s.name}</span>
                      {s.is_verified && <span className="text-[10px] text-teal-400 font-bold">[Verified]</span>}
                    </span>
                  ))}
                  {fit.matched_skills.length === 0 && (
                    <span className="text-xs text-slate-400">No matching skills detected.</span>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="p-4 bg-amber-950/20 border border-amber-500/20 rounded-xl space-y-2">
                <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>Missing Skills ({fit.missing_skills.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {fit.missing_skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-amber-500/10 text-amber-300 border border-amber-500/20"
                    >
                      {s.name} ({s.importance})
                    </span>
                  ))}
                  {fit.missing_skills.length === 0 && (
                    <span className="text-xs text-emerald-400">You have all required skills!</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Description & Responsibilities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-950/70 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h2 className="text-base font-bold text-white">Job Description</h2>
            <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {job.description || 'No description provided.'}
            </div>

            {job.responsibilities && (
              <div className="pt-4 border-t border-slate-800 space-y-2">
                <h3 className="text-sm font-bold text-white">Key Responsibilities</h3>
                <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {job.responsibilities}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Info Card */}
        <div className="space-y-6">
          <div className="bg-slate-950/70 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white">Role Overview</h2>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400">Employment Type</span>
                <p className="font-semibold text-white mt-0.5">{job.job_type || 'Full-time'}</p>
              </div>
              <div>
                <span className="text-slate-400">Work Mode</span>
                <p className="font-semibold text-white mt-0.5">{job.work_mode || 'Remote'}</p>
              </div>
              <div>
                <span className="text-slate-400">Experience Level</span>
                <p className="font-semibold text-white mt-0.5">{job.experience_level || 'Mid-Level'}</p>
              </div>
              <div>
                <span className="text-slate-400">Salary Range</span>
                <p className="font-semibold text-teal-400 mt-0.5">{job.salary_range || 'Competitive'}</p>
              </div>
              <div>
                <span className="text-slate-400">Location</span>
                <p className="font-semibold text-white mt-0.5">{job.location || 'Remote'}</p>
              </div>
              {job.application_deadline && (
                <div>
                  <span className="text-slate-400">Application Deadline</span>
                  <p className="font-semibold text-white mt-0.5">
                    {new Date(job.application_deadline).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 relative shadow-2xl">
            <button
              onClick={() => setShowApplyModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-lg font-black text-white">Apply for {job.title}</h2>
              <p className="text-xs text-slate-400 mt-1">at {job.company_name}</p>
            </div>

            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Resume
                </label>
                {resumes.length > 0 ? (
                  <select
                    value={selectedResumeId}
                    onChange={(e) => setSelectedResumeId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-teal-500"
                  >
                    {resumes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.file_name} {r.is_primary ? '(Primary)' : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-400">
                    <span>No resumes uploaded. </span>
                    <button
                      type="button"
                      onClick={() => navigate('/candidate/resumes')}
                      className="text-teal-400 hover:underline font-semibold"
                    >
                      Upload a resume
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Cover Letter / Note to Recruiter (Optional)
                </label>
                <textarea
                  rows={4}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Explain why you are a great fit for this position..."
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-teal-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applying}
                  className="px-5 py-2 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold disabled:opacity-50 flex items-center gap-1.5 shadow-md shadow-teal-500/20 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{applying ? 'Submitting...' : 'Submit Application'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
