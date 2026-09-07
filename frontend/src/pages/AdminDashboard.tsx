import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api.js';
import { AuditLog } from '../types/index.js';
import {
  ShieldCheck,
  AlertTriangle,
  Plus
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.js';

export const AdminDashboard: React.FC = () => {
  const { t } = useLanguage();
  const [stats, setStats] = useState<any>(null);
  const [mismatchData, setMismatchData] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [taxonomy, setTaxonomy] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'analytics' | 'audit' | 'taxonomy'>('analytics');

  // Taxonomy Form
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCat, setNewSkillCat] = useState('Frontend');
  const [newSkillDiff, setNewSkillDiff] = useState('Intermediate');
  const [addingSkill, setAddingSkill] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [analyticsRes, taxRes, auditRes] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getSkillsTaxonomy(),
        adminAPI.getAuditLogs()
      ]);

      if (analyticsRes.data.success) {
        const anyData = analyticsRes.data as any;
        setStats(anyData.stats || anyData.user_analytics);
        setMismatchData(anyData.skillMismatchComparison || anyData.skill_analytics || []);
      }
      if (taxRes.data.success) setTaxonomy(taxRes.data.skills);
      if (auditRes.data.success) setAuditLogs(auditRes.data.logs);
    } catch (e) {
      console.error('Failed to load admin data', e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    setAddingSkill(true);
    try {
      await adminAPI.addSkillTaxonomy({
        name: newSkillName,
        category: newSkillCat,
        difficulty_level: newSkillDiff
      });
      setNewSkillName('');
      const taxRes = await adminAPI.getSkillsTaxonomy();
      if (taxRes.data.success) setTaxonomy(taxRes.data.skills);
    } catch (e) {
      console.error('Failed to add skill', e);
    } finally {
      setAddingSkill(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Admin Header - Zoom Bonsai style */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-[#0B5CFF] border border-blue-200">
              Platform Governance & Analytics
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">{t('nav_admin')}</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
            Monitor macro skill supply-demand mismatch metrics, manage standardized taxonomy, and inspect cryptographic audit logs.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-[#F8FAFC] p-1.5 rounded-2xl border border-slate-200">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'analytics'
                ? 'bg-[#0B5CFF] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Mismatch Analytics
          </button>
          <button
            onClick={() => setActiveTab('taxonomy')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'taxonomy'
                ? 'bg-[#0B5CFF] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Skill Taxonomy
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'audit'
                ? 'bg-[#0B5CFF] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Security Audit Logs
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading platform intelligence...</div>
      ) : (
        <>
          {/* TAB 1: Macro Analytics & Skill Mismatch Comparison */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Macro Impact Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-xs">
                  <span className="text-xs text-slate-500 font-semibold uppercase">Total Users</span>
                  <p className="text-2xl font-black text-slate-900">{stats?.totalUsers || 6}</p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-xs">
                  <span className="text-xs text-slate-500 font-semibold uppercase">Active Job Postings</span>
                  <p className="text-2xl font-black text-[#0B5CFF]">{stats?.totalJobs || 4}</p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-xs">
                  <span className="text-xs text-slate-500 font-semibold uppercase">Micro-Credentials Issued</span>
                  <p className="text-2xl font-black text-amber-600">{stats?.totalBadgesIssued || 3}</p>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-slate-200 space-y-1 shadow-xs">
                  <span className="text-xs text-slate-500 font-semibold uppercase">Skill Mismatch Reduction</span>
                  <p className="text-2xl font-black text-emerald-700">{stats?.skillMismatchReductionRate || '42%'}</p>
                </div>
              </div>

              {/* Macro Skill Supply Gap Heatmap Table */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                      <span>Labour Market Skill Supply vs Demand Gap</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Identifies specific technical competencies with high employer demand but low candidate credential verification.
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-500 font-bold uppercase text-[10px]">
                        <th className="pb-3">Competency / Skill</th>
                        <th className="pb-3">Market Demand Frequency</th>
                        <th className="pb-3">Verified Candidate Supply</th>
                        <th className="pb-3">Supply Gap Index</th>
                        <th className="pb-3">Recommended Intervention</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {mismatchData.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 font-bold text-slate-900 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-[#0B5CFF]" />
                            <span>{item.skill}</span>
                          </td>
                          <td className="py-3.5 text-[#0B5CFF] font-semibold">{item.demand_frequency} Postings</td>
                          <td className="py-3.5 text-emerald-700 font-semibold">
                            {item.verified_candidates} Certified Badges
                          </td>
                          <td className="py-3.5">
                            <div className="flex items-center gap-2">
                              <div className="w-24 bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div
                                  className="bg-amber-500 h-full rounded-full"
                                  style={{ width: `${Math.min(item.supply_gap * 25, 100)}%` }}
                                />
                              </div>
                              <span className="font-bold text-amber-700">{item.supply_gap} units</span>
                            </div>
                          </td>
                          <td className="py-3.5 text-slate-700">
                            {item.supply_gap > 2 ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                Priority Roadmap Promotion
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                                Healthy Supply Equilibrium
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Standardized Skills Taxonomy Management */}
          {activeTab === 'taxonomy' && (
            <div className="space-y-6">
              {/* Add Skill Form */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#0B5CFF]" />
                  <span>Add Standardized Skill to Global Taxonomy</span>
                </h3>

                <form onSubmit={handleAddSkill} className="flex flex-wrap items-center gap-3 text-xs">
                  <input
                    type="text"
                    required
                    placeholder="Skill name (e.g. Next.js, LangChain, PyTorch)"
                    value={newSkillName}
                    onChange={e => setNewSkillName(e.target.value)}
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-[#0B5CFF] focus:bg-white min-w-[240px]"
                  />

                  <select
                    value={newSkillCat}
                    onChange={e => setNewSkillCat(e.target.value)}
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                  >
                    <option>Frontend</option>
                    <option>Backend</option>
                    <option>Data Science</option>
                    <option>AI/ML</option>
                    <option>DevOps</option>
                    <option>Design</option>
                    <option>Soft Skills</option>
                  </select>

                  <select
                    value={newSkillDiff}
                    onChange={e => setNewSkillDiff(e.target.value)}
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>

                  <button
                    type="submit"
                    disabled={addingSkill}
                    className="px-5 py-2 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] text-white font-bold shadow-md shadow-blue-500/20 transition-all"
                  >
                    {addingSkill ? 'Saving...' : 'Add Competency'}
                  </button>
                </form>
              </div>

              {/* Taxonomy List */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
                <h3 className="text-base font-bold text-slate-900 mb-4">
                  Standardized Skill Taxonomy Directory ({taxonomy.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {taxonomy.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{s.name}</span>
                        <span className="text-[10px] bg-blue-50 text-[#0B5CFF] px-1.5 py-0.5 rounded border border-blue-100 font-medium">
                          {s.category}
                        </span>
                      </div>
                      <p className="text-slate-500 text-[11px] mt-1 line-clamp-1">{s.description || 'Standard technical skill'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Security & Cryptographic Audit Logs */}
          {activeTab === 'audit' && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <span>Security & Micro-Credential Audit Logs</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Immutable event log of badge issuances, WebAuthn biometric registrations, and auth attempts.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-500 font-bold uppercase text-[10px]">
                      <th className="pb-3">Timestamp</th>
                      <th className="pb-3">Action</th>
                      <th className="pb-3">Category</th>
                      <th className="pb-3">User ID</th>
                      <th className="pb-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 text-slate-500 font-mono text-[11px]">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3 font-bold text-slate-900">{log.action}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.category === 'BADGE_ISSUED'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : log.category === 'AUTH'
                                ? 'bg-blue-50 text-[#0B5CFF] border border-blue-200'
                                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            }`}
                          >
                            {log.category}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-slate-500 text-[11px]">{log.user_id || 'Anonymous'}</td>
                        <td className="py-3 text-slate-600 font-mono text-[10px] max-w-xs truncate">
                          {JSON.stringify(log.details)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
