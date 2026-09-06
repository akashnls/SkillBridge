import React, { useState, useEffect } from 'react';
import { Roadmap } from '../types/index.js';
import { roadmapAPI } from '../services/api.js';
import { SkillRoadmapView } from '../components/SkillRoadmapView.js';
import { Compass, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';

interface RoadmapPageProps {
  onNavigateTab?: (tab: string) => void;
}

export const RoadmapPage: React.FC<RoadmapPageProps> = ({ onNavigateTab }) => {
  const { t } = useLanguage();
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [loading, setLoading] = useState(true);
  const [targetRoleInput, setTargetRoleInput] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadRoadmaps();
  }, []);

  const loadRoadmaps = async () => {
    try {
      setLoading(true);
      const res = await roadmapAPI.getMyRoadmaps();
      if (res.data.success) {
        setRoadmaps(res.data.roadmaps);
      }
    } catch (e) {
      console.error('Failed to load roadmaps', e);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRoleInput.trim() || generating) return;
    setGenerating(true);
    try {
      const res = await roadmapAPI.generateRoadmap(targetRoleInput);
      if (res.data.success) {
        setTargetRoleInput('');
        await loadRoadmaps();
      }
    } catch (e) {
      console.error('Failed to generate roadmap', e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner - Zoom Bonsai style */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Personalized Skill Gap Roadmaps
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">{t('roadmap_title')}</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">{t('roadmap_subtitle')}</p>
        </div>

        {/* Generate Custom Roadmap Form */}
        <form onSubmit={handleGenerate} className="flex items-center gap-2 w-full md:w-auto">
          <input
            type="text"
            placeholder="e.g. AI Prompt Engineer, Cloud DevOps..."
            value={targetRoleInput}
            onChange={e => setTargetRoleInput(e.target.value)}
            className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0B5CFF] focus:bg-white min-w-[240px]"
          />
          <button
            type="submit"
            disabled={generating || !targetRoleInput.trim()}
            className="px-4 py-2 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 shrink-0 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{generating ? 'Generating...' : 'Generate Pathway'}</span>
          </button>
        </form>
      </div>

      {/* 4-Step Methodology Concept Card */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0B5CFF] flex items-center justify-center font-bold">
            1
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">{t('stage_1')}</p>
            <p className="text-[11px] text-slate-500">Targeted syntax & theory</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center font-bold">
            2
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">{t('stage_2')}</p>
            <p className="text-[11px] text-slate-500">Real capstone repo</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            3
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">{t('stage_3')}</p>
            <p className="text-[11px] text-slate-500">Verifiable quiz test</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center gap-3 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            4
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">{t('stage_4')}</p>
            <p className="text-[11px] text-slate-500">High-fit application</p>
          </div>
        </div>
      </div>

      {/* Roadmaps List */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 text-xs">Loading personal pathways...</div>
      ) : roadmaps.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
          <Compass className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No Learning Pathways Generated Yet</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Pick a target role or click "Explain AI Match" on any job opening to automatically generate a personalized 4-step upskilling roadmap.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {roadmaps.map((rm) => (
            <SkillRoadmapView
              key={rm.id}
              roadmap={rm}
              onUpdate={loadRoadmaps}
              onNavigateTab={onNavigateTab}
            />
          ))}
        </div>
      )}
    </div>
  );
};
