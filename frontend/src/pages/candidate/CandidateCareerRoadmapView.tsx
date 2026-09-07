import React, { useState, useEffect } from 'react';
import { Roadmap } from '../../types/index.js';
import { roadmapAPI, candidateAPI } from '../../services/api.js';
import { SkillRoadmapView } from '../../components/SkillRoadmapView.js';
import {
  Compass,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
  ArrowRight,
  BookOpen,
  Award,
  Layers
} from 'lucide-react';
import { useRouter } from '../../context/RouterContext.js';

const TARGET_ROLES = [
  'Full Stack Developer',
  'Backend Developer',
  'Frontend Developer',
  'Python Developer',
  'Java Developer',
  'Software Engineer',
  'Data Analyst'
];

export const CandidateCareerRoadmapView: React.FC = () => {
  const { navigate } = useRouter();
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [loading, setLoading] = useState(true);
  const [targetRoleInput, setTargetRoleInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [userSkills, setUserSkills] = useState<string[]>([]);
  const [activeRoadmapId, setActiveRoadmapId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resRoadmaps, resSkills] = await Promise.all([
        roadmapAPI.getMyRoadmaps().catch(() => ({ data: { success: false, roadmaps: [] } })),
        candidateAPI.getSkills().catch(() => ({ data: { success: false, skills: [] } }))
      ]);

      if (resRoadmaps.data?.success) {
        setRoadmaps(resRoadmaps.data.roadmaps);
        if (resRoadmaps.data.roadmaps.length > 0 && !activeRoadmapId) {
          setActiveRoadmapId(resRoadmaps.data.roadmaps[0].id);
        }
      }
      if (resSkills.data?.success && resSkills.data.skills) {
        setUserSkills(resSkills.data.skills.map((s: any) => s.skill_name.toLowerCase()));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRole = async (roleName: string) => {
    if (generating) return;
    setGenerating(true);
    try {
      const res = await roadmapAPI.generateRoadmap(roleName);
      if (res.data?.success && res.data.roadmap) {
        await loadData();
        setActiveRoadmapId(res.data.roadmap.id);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to generate roadmap');
    } finally {
      setGenerating(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (targetRoleInput.trim()) {
      handleGenerateRole(targetRoleInput.trim());
      setTargetRoleInput('');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
      </div>
    );
  }

  const selectedRoadmap = roadmaps.find(r => r.id === activeRoadmapId) || roadmaps[0];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header Banner */}
      <div className="bg-slate-950/70 rounded-2xl border border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
              Personalized Career Accelerator
            </span>
            <span className="text-xs text-slate-400">Deterministic Skill Gap Bridges</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Career Goal & Skill Roadmap
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Select your target dream role to reveal all missing skills, project milestones, verified assessments, and recommended next steps.
          </p>
        </div>

        {/* Custom Role Input */}
        <form onSubmit={handleCustomSubmit} className="flex items-center gap-2 w-full md:w-auto">
          <input
            type="text"
            placeholder="Custom role (e.g. AI Engineer)..."
            value={targetRoleInput}
            onChange={(e) => setTargetRoleInput(e.target.value)}
            className="px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-teal-500 min-w-[200px]"
          />
          <button
            type="submit"
            disabled={generating || !targetRoleInput.trim()}
            className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md shadow-teal-600/20 flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{generating ? 'Generating...' : 'Generate'}</span>
          </button>
        </form>
      </div>

      {/* Target Role Selector Chips */}
      <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2">
        <div className="text-xs font-semibold text-slate-400">Popular Career Goals:</div>
        <div className="flex flex-wrap gap-2">
          {TARGET_ROLES.map((role) => {
            const hasRoadmap = roadmaps.some(r => r.target_role.toLowerCase() === role.toLowerCase());
            return (
              <button
                key={role}
                onClick={() => {
                  const existing = roadmaps.find(r => r.target_role.toLowerCase() === role.toLowerCase());
                  if (existing) {
                    setActiveRoadmapId(existing.id);
                  } else {
                    handleGenerateRole(role);
                  }
                }}
                disabled={generating}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedRoadmap?.target_role.toLowerCase() === role.toLowerCase()
                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm'
                    : hasRoadmap
                      ? 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-700'
                      : 'bg-slate-900/60 text-slate-400 border border-slate-850 hover:text-white hover:border-slate-700'
                }`}
              >
                <span>{role}</span>
                {hasRoadmap && <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Roadmap View */}
      {selectedRoadmap ? (
        <div className="space-y-6">
          {/* Active Roadmap Overview */}
          <div className="bg-slate-950/70 p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-semibold text-slate-400">Active Career Target:</span>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-teal-500/20 text-teal-300">
                  {selectedRoadmap.target_role}
                </span>
              </div>
              <h2 className="text-xl font-bold text-white">Your Path to Becoming a {selectedRoadmap.target_role}</h2>
              <p className="text-xs text-slate-400 mt-1">Complete the stages below to bridge your missing skills and verify competencies.</p>
            </div>

            <div className="flex items-center gap-4 bg-slate-900 p-3.5 rounded-xl border border-slate-800">
              <div>
                <div className="text-[11px] text-slate-400">Roadmap Progress</div>
                <div className="text-2xl font-black text-teal-400">{selectedRoadmap.overall_progress || 0}%</div>
              </div>
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center relative">
                <div
                  className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-xs font-bold text-white"
                >
                  {selectedRoadmap.overall_progress || 0}%
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Skill Roadmap component */}
          <SkillRoadmapView
            roadmap={selectedRoadmap}
            onUpdate={loadData}
            onNavigateTab={(tab) => {
              if (tab === 'assessments') navigate('/candidate/assessments');
              if (tab === 'portfolio') navigate('/candidate/portfolio');
              if (tab === 'jobs') navigate('/candidate/jobs');
            }}
          />
        </div>
      ) : (
        <div className="p-12 bg-slate-950/60 rounded-2xl border border-slate-800 text-center space-y-4">
          <Compass className="w-12 h-12 text-teal-400 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Career Roadmap Generated Yet</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Choose a target role above (e.g. Full Stack Developer or Python Developer) to generate your personalized career plan.
          </p>
          <button
            onClick={() => handleGenerateRole('Full Stack Developer')}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold cursor-pointer"
          >
            Generate Full Stack Developer Roadmap
          </button>
        </div>
      )}
    </div>
  );
};
