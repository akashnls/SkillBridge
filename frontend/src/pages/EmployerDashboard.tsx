import React, { useState } from 'react';
import { ApplicantPipelineATS } from '../components/ApplicantPipelineATS.js';
import { jobsAPI } from '../services/api.js';
import { X, Building2, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';

export const EmployerDashboard: React.FC = () => {
  const { t } = useLanguage();
  const [postJobModalOpen, setPostJobModalOpen] = useState(false);
  const [posting, setPosting] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Bengaluru / Remote');
  const [jobType, setJobType] = useState('Full-time');
  const [expLevel, setExpLevel] = useState('Junior / 1-2 Years');
  const [salaryRange, setSalaryRange] = useState('₹7,00,000 - ₹10,00,000 / year');
  const [reqSkillsInput, setReqSkillsInput] = useState('');
  const [prefSkillsInput, setPrefSkillsInput] = useState('');
  const [postSuccess, setPostSuccess] = useState(false);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !reqSkillsInput) return;
    setPosting(true);

    try {
      const requiredSkills = reqSkillsInput
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .map(s => ({ skill: s, weight: 1.0 }));

      const preferredSkills = prefSkillsInput
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

      const res = await jobsAPI.createJob({
        title,
        description,
        location,
        job_type: jobType,
        experience_level: expLevel,
        salary_range: salaryRange,
        required_skills: requiredSkills,
        preferred_skills: preferredSkills
      });

      if (res.data.success) {
        setPostSuccess(true);
        setTimeout(() => {
          setPostSuccess(false);
          setPostJobModalOpen(false);
          window.location.reload();
        }, 1500);
      }
    } catch (e) {
      console.error('Failed to post job', e);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="space-y-6">
      <ApplicantPipelineATS onPostJobClick={() => setPostJobModalOpen(true)} />

      {/* Post Job Modal - Zoom Bonsai style */}
      {postJobModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-slate-200 w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#0B5CFF]" />
                <span>Post New Skill-First Job Opening</span>
              </h3>
              <button
                onClick={() => setPostJobModalOpen(false)}
                className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-400 hover:text-slate-700 border border-slate-200 shadow-xs"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {postSuccess ? (
              <div className="p-8 text-center text-emerald-600 space-y-2">
                <CheckCircle2 className="w-12 h-12 mx-auto" />
                <h4 className="text-base font-bold text-slate-900">Job Opening Published!</h4>
                <p className="text-xs text-slate-500">
                  SkillBridge AI matching engine is now calculating Job-Fit scores for relevant candidates.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreateJob} className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Full Stack Engineer (React & Python)"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Job Description & Responsibilities *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe core project goals, stack expectations, and collaboration style..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Location</label>
                    <input
                      type="text"
                      value={location}
                      onChange={e => setLocation(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Salary Range</label>
                    <input
                      type="text"
                      value={salaryRange}
                      onChange={e => setSalaryRange(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Job Type</label>
                    <select
                      value={jobType}
                      onChange={e => setJobType(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                    >
                      <option>Full-time</option>
                      <option>Part-time</option>
                      <option>Contract</option>
                      <option>Remote</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Experience Level</label>
                    <select
                      value={expLevel}
                      onChange={e => setExpLevel(e.target.value)}
                      className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                    >
                      <option>Entry-Level / 0-2 Yrs</option>
                      <option>Junior / 1-2 Years</option>
                      <option>Mid-Level / 3-5 Years</option>
                      <option>Senior / 5+ Years</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Required Skills (Comma-separated) *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. React, TypeScript, Node.js, REST APIs"
                    value={reqSkillsInput}
                    onChange={e => setReqSkillsInput(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Preferred Skills (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Docker, AWS, GraphQL"
                    value={prefSkillsInput}
                    onChange={e => setPrefSkillsInput(e.target.value)}
                    className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setPostJobModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-semibold border border-slate-200 shadow-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={posting}
                    className="px-5 py-2 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] text-white font-bold shadow-md shadow-blue-500/20 transition-all"
                  >
                    {posting ? 'Posting...' : 'Publish Job'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
