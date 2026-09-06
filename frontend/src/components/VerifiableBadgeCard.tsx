import React from 'react';
import { VerifiableBadge } from '../types/index.js';
import { Award, ShieldCheck, ExternalLink, Copy, Check } from 'lucide-react';
import { useState } from 'react';

interface VerifiableBadgeCardProps {
  badge: VerifiableBadge;
  onVerifyClick?: (badgeCode: string) => void;
}

export const VerifiableBadgeCard: React.FC<VerifiableBadgeCardProps> = ({ badge, onVerifyClick }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    const url = `${window.location.origin}/verify/${badge.badge_code}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 relative overflow-hidden group hover:border-blue-300 transition-all hover:shadow-md hover:shadow-blue-500/5 shadow-xs">
      {/* Decorative Glow */}
      <div className="absolute -top-12 -right-12 w-28 h-28 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all" />

      {/* Top Badge Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#0B5CFF] shadow-xs">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-600">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Micro-Credential</span>
            </div>
            <h4 className="text-base font-bold text-slate-900">{badge.skill_name}</h4>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0B5CFF] border border-blue-200">
          {badge.score_percentage}% Score
        </span>
      </div>

      {/* Metadata */}
      <div className="space-y-2 mb-4 text-xs text-slate-500">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span>Proficiency Tier:</span>
          <span className="font-semibold text-slate-800">{badge.level}</span>
        </div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span>Badge Identifier:</span>
          <code className="font-mono text-[11px] text-[#0B5CFF] bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 font-bold">
            {badge.badge_code}
          </code>
        </div>
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <span>Issued Date:</span>
          <span className="text-slate-700">
            {new Date(badge.issued_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-0.5">SHA-256 Signature Hash:</span>
          <p className="font-mono text-[9px] text-slate-500 truncate bg-[#F8FAFC] p-1.5 rounded border border-slate-200">
            {badge.verification_hash}
          </p>
        </div>
      </div>

      {/* Verification Actions */}
      <div className="flex items-center gap-2 pt-1">
        <button
          onClick={() => {
            if (onVerifyClick) onVerifyClick(badge.badge_code);
            else window.open(`/verify/${badge.badge_code}`, '_blank');
          }}
          className="flex-1 px-3 py-2 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] text-xs font-bold text-white transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20"
        >
          <ExternalLink className="w-3.5 h-3.5 text-white" />
          <span>Verify Credential</span>
        </button>

        <button
          onClick={handleCopyLink}
          title="Copy Verification Link"
          className="p-2 rounded-xl bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-all border border-slate-200 shadow-xs"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};
