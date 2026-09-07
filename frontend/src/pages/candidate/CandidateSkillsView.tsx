import React, { useState, useEffect } from 'react';
import { useRouter } from '../../context/RouterContext.js';
import { candidateAPI, CandidateSkillItem } from '../../services/api.js';
import {
  Award,
  CheckCircle2,
  Plus,
  Trash2,
  TrendingUp,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';

export const CandidateSkillsView: React.FC = () => {
  const { navigate } = useRouter();
  const [skills, setSkills] = useState<CandidateSkillItem[]>([]);
  const [badges, setBadges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [newSkillName, setNewSkillName] = useState('');
  const [newProficiency, setNewProficiency] = useState<'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'>('Intermediate');
  const [newCategory, setNewCategory] = useState('Technical');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    try {
      setLoading(true);
      const res = await candidateAPI.getSkills();
      if (res.data?.success) {
        setSkills(res.data.skills || []);
        setBadges(res.data.badges || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load skills');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    try {
      setSubmitting(true);
      const res = await candidateAPI.addSkill({
        skill_name: newSkillName.trim(),
        proficiency: newProficiency,
        category: newCategory
      });
      if (res.data?.success) {
        setNewSkillName('');
        await loadSkills();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add skill');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProficiency = async (id: string, proficiency: string) => {
    try {
      await candidateAPI.updateSkillProficiency(id, proficiency);
      setSkills(prev => prev.map(s => s.id === id ? { ...s, proficiency: proficiency as any } : s));
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveSkill = async (id: string) => {
    if (!window.confirm('Are you sure you want to remove this skill?')) return;
    try {
      await candidateAPI.removeSkill(id);
      setSkills(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Popular in-demand skills for suggestions
  const inDemandSuggestions = ['Python', 'React', 'Node.js', 'TypeScript', 'SQL', 'Docker', 'AWS', 'MongoDB', 'Git'];
  const missingSuggestions = inDemandSuggestions.filter(
    s => !skills.some(userSkill => userSkill.skill_name.toLowerCase() === s.toLowerCase())
  );

  const verifiedCount = skills.filter(s => s.is_verified === 1).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="bg-slate-950/70 p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-teal-400" />
            <span>Skills & Verification</span>
          </h1>
          <p className="text-sm text-slate-400">
            Showcase your technical competencies and prove proficiency with cryptographically verified badges.
          </p>
        </div>
        <button
          onClick={() => navigate('/candidate/assessments')}
          className="px-4 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-teal-500/20 transition-all cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-300" />
          <span>Take Skill Assessment</span>
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400">Total Skills</span>
          <div className="text-2xl font-black text-white mt-1">{skills.length}</div>
          <span className="text-[11px] text-slate-400">In your profile</span>
        </div>
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400">Verified Skills</span>
          <div className="text-2xl font-black text-teal-400 mt-1">{verifiedCount}</div>
          <span className="text-[11px] text-teal-400/80">Backed by assessments</span>
        </div>
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
          <span className="text-xs text-slate-400">Earned Badges</span>
          <div className="text-2xl font-black text-amber-300 mt-1">{badges.length}</div>
          <span className="text-[11px] text-slate-400">Verifiable credentials</span>
        </div>
      </div>

      {/* Add New Skill Card */}
      <div className="bg-slate-950/70 p-6 rounded-2xl border border-slate-800">
        <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4 text-teal-400" />
          <span>Add New Skill</span>
        </h2>
        <form onSubmit={handleAddSkill} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Skill name (e.g. Python, React, PostgreSQL)..."
              className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <select
              value={newProficiency}
              onChange={(e) => setNewProficiency(e.target.value as any)}
              className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-teal-500"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>
          <div>
            <button
              type="submit"
              disabled={submitting || !newSkillName.trim()}
              className="w-full py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{submitting ? 'Adding...' : 'Add Skill'}</span>
            </button>
          </div>
        </form>

        {/* In-Demand Suggestions */}
        {missingSuggestions.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <span className="text-[11px] text-slate-400 mr-2">💡 In-demand suggestions:</span>
            <div className="inline-flex flex-wrap gap-1.5 mt-1">
              {missingSuggestions.slice(0, 5).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setNewSkillName(s)}
                  className="px-2 py-0.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 rounded-md transition-colors"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Skills List Table */}
      <div className="bg-slate-950/70 rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">Your Skills & Proficiency</h2>
          <span className="text-xs text-slate-400">{skills.length} skills recorded</span>
        </div>

        {skills.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            <p>No skills added yet. Add your technical skills above to get accurate job matches!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {skills.map((skill) => {
              const isVerified = skill.is_verified === 1;
              return (
                <div
                  key={skill.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${isVerified ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20' : 'bg-slate-800/80 text-slate-400'}`}>
                      {isVerified ? <ShieldCheck className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">{skill.skill_name}</span>
                        {isVerified ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-800 text-slate-400 border border-slate-700">
                            Self-reported
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {isVerified && skill.badge_code ? `Badge: ${skill.badge_code}` : 'Take assessment to verify'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    {/* Proficiency dropdown */}
                    <select
                      value={skill.proficiency}
                      onChange={(e) => handleUpdateProficiency(skill.id, e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                      <option value="Expert">Expert</option>
                    </select>

                    {/* Verify Action if not verified */}
                    {!isVerified && (
                      <button
                        onClick={() => navigate('/candidate/assessments')}
                        className="px-3 py-1.5 bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/30 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Zap className="w-3 h-3 text-amber-300" />
                        <span>Verify</span>
                      </button>
                    )}

                    {/* Delete button */}
                    <button
                      onClick={() => handleRemoveSkill(skill.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      title="Remove skill"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Skill Gap Analysis Box */}
      <div className="p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/60 rounded-2xl border border-indigo-500/30">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              <span>Target Role Skill Gap Analysis</span>
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Want to see exactly what skills you need for your target career role? Use our Career Roadmap tool to calculate your complete roadmap and next steps.
            </p>
          </div>
          <button
            onClick={() => navigate('/candidate/roadmap')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-all shrink-0 cursor-pointer"
          >
            <span>Open Roadmap</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
