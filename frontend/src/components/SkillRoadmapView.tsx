import React, { useState } from 'react';
import { Roadmap, RoadmapStage } from '../types/index.js';
import { roadmapAPI } from '../services/api.js';
import {
  Compass,
  CheckCircle2,
  Circle,
  BookOpen,
  FolderGit2,
  Award,
  Send,
  ExternalLink,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';

interface SkillRoadmapViewProps {
  roadmap: Roadmap;
  onUpdate?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const SkillRoadmapView: React.FC<SkillRoadmapViewProps> = ({ roadmap, onUpdate, onNavigateTab }) => {
  const { t } = useLanguage();
  const [expandedStage, setExpandedStage] = useState<number | null>(1);
  const [stages, setStages] = useState<RoadmapStage[]>(roadmap.stages || []);
  const [progress, setProgress] = useState(roadmap.overall_progress || 0);

  const handleToggleItem = async (itemId: string, currentCompleted: boolean) => {
    try {
      const newStatus = !currentCompleted;
      const res = await roadmapAPI.toggleStepItem(roadmap.id, itemId, newStatus);
      if (res.data.success) {
        setProgress(res.data.overall_progress);
        setStages(res.data.stages);
        if (onUpdate) onUpdate();
      }
    } catch (e) {
      console.error('Failed to toggle item', e);
    }
  };

  const getStageIcon = (stageNum: number) => {
    switch (stageNum) {
      case 1:
        return <BookOpen className="w-5 h-5 text-[#0B5CFF]" />;
      case 2:
        return <FolderGit2 className="w-5 h-5 text-cyan-600" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-500" />;
      case 4:
        return <Send className="w-5 h-5 text-emerald-600" />;
      default:
        return <Compass className="w-5 h-5 text-[#0B5CFF]" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-[#0B5CFF] border border-blue-200">
              Personalized Pathway
            </span>
            <span className="text-xs text-slate-500">
              Target: <strong className="text-slate-800">{roadmap.target_role}</strong>
            </span>
          </div>
          <h3 className="text-lg font-bold text-slate-900">4-Step Sequential Upskilling Roadmap</h3>
        </div>

        {/* Overall Progress Widget */}
        <div className="flex items-center gap-3 bg-[#F8FAFC] p-3 rounded-xl border border-slate-200 min-w-[200px]">
          <div className="flex-1">
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-500">Total Progress</span>
              <span className="text-emerald-700 font-bold">{progress}%</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#0B5CFF] h-full transition-all duration-500 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* AI Coaching Advice */}
      {roadmap.ai_coaching_advice && (
        <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#0B5CFF] shrink-0 mt-0.5" />
          <div className="text-xs text-slate-700">
            <span className="font-bold text-[#0B5CFF] block mb-0.5">AI Career Coach Advice</span>
            <p className="leading-relaxed">{roadmap.ai_coaching_advice}</p>
          </div>
        </div>
      )}

      {/* 4 Stages Timeline */}
      <div className="space-y-4">
        {stages.map((stage) => {
          const isExpanded = expandedStage === stage.stage_number;
          const completedCount = stage.items.filter(i => i.completed).length;
          const allCompleted = completedCount === stage.items.length && stage.items.length > 0;

          return (
            <div
              key={stage.stage_number}
              className={`rounded-2xl border transition-all overflow-hidden ${
                allCompleted
                  ? 'bg-emerald-50/40 border-emerald-200'
                  : isExpanded
                  ? 'bg-[#F8FAFC] border-blue-200 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              {/* Stage Header */}
              <button
                onClick={() => setExpandedStage(isExpanded ? null : stage.stage_number)}
                className="w-full p-4 flex items-center justify-between text-left transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                      allCompleted
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                        : 'bg-white border-slate-200 text-slate-700 shadow-xs'
                    }`}
                  >
                    {allCompleted ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : getStageIcon(stage.stage_number)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span>{stage.stage_name}</span>
                      {allCompleted && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">
                          Completed
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">{stage.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500 hidden sm:block">
                    {completedCount} / {stage.items.length} Tasks
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Items List */}
              {isExpanded && (
                <div className="p-4 pt-0 border-t border-slate-100 space-y-3 mt-2">
                  {stage.items.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 text-xs transition-all ${
                        item.completed
                          ? 'bg-slate-50 border-slate-200 text-slate-400'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-blue-200 shadow-xs'
                      }`}
                    >
                      <div className="flex items-start gap-3 flex-1">
                        <button
                          onClick={() => handleToggleItem(item.id, item.completed)}
                          className="mt-0.5 text-slate-400 hover:text-[#0B5CFF] transition-colors"
                        >
                          {item.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-400 hover:text-[#0B5CFF]" />
                          )}
                        </button>
                        <div>
                          <p className={`font-bold ${item.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                            {item.title}
                          </p>
                          <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">{item.description}</p>
                          <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-500">
                            <span>⏱️ ~{item.estimated_hours} Hours</span>
                            <span className="capitalize font-semibold text-[#0B5CFF]">Type: {item.type}</span>
                          </div>
                        </div>
                      </div>

                      {/* Action trigger */}
                      {item.link_or_action && (
                        <div className="shrink-0">
                          {item.link_or_action.startsWith('/') ? (
                            <button
                              onClick={() => onNavigateTab && onNavigateTab(item.link_or_action!.substring(1))}
                              className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0B5CFF] text-[11px] font-bold border border-blue-200 flex items-center gap-1 transition-all"
                            >
                              <span>Open</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          ) : (
                            <a
                              href={item.link_or_action}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-bold border border-slate-200 flex items-center gap-1 transition-all shadow-xs"
                            >
                              <span>Learn</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
