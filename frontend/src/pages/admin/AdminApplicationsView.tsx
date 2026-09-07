import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Search } from 'lucide-react';
import { adminAPI } from '../../services/api';

export const AdminApplicationsView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [apps, setApps] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => { fetchApps(); }, []);
  const fetchApps = async () => {
    try { setLoading(true); const res = await adminAPI.getApplications(); setApps(res.data?.applications || []); } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const filtered = apps.filter(a => {
    if (statusFilter !== 'all' && a.status !== statusFilter) return false;
    if (searchQuery) { const q = searchQuery.toLowerCase(); return (a.candidate_name||'').toLowerCase().includes(q) || (a.job_title||'').toLowerCase().includes(q) || (a.company_name||'').toLowerCase().includes(q); }
    return true;
  });

  const statusColor = (s: string) => {
    const m: Record<string, string> = { applied: 'text-blue-400 bg-blue-500/10 border-blue-500/20', under_review: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20', shortlisted: 'text-purple-400 bg-purple-500/10 border-purple-500/20', interview: 'text-amber-400 bg-amber-500/10 border-amber-500/20', selected: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', rejected: 'text-rose-400 bg-rose-500/10 border-rose-500/20', withdrawn: 'text-slate-400 bg-slate-500/10 border-slate-500/20' };
    return m[s] || 'text-slate-400 bg-slate-500/10 border-slate-500/20';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Platform Applications Monitor</h1>
        <p className="text-slate-400 text-xs md:text-sm mt-1">Read-only visibility into all candidate-job applications for compliance and analytics purposes.</p>
      </div>

      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1"><Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" /><input type="text" placeholder="Search candidate, job, or company..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500" /></div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:ring-2 focus:ring-emerald-500">
          <option value="all">All Statuses</option><option value="applied">Applied</option><option value="under_review">Under Review</option><option value="shortlisted">Shortlisted</option><option value="interview">Interviewing</option><option value="selected">Selected</option><option value="rejected">Rejected</option><option value="withdrawn">Withdrawn</option>
        </select>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>
      ) : filtered.length === 0 ? (
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-2"><FileSpreadsheet className="w-8 h-8 mx-auto text-slate-600" /><p className="text-sm font-semibold text-white">No applications match the filter</p></div>
      ) : (
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                <tr><th className="px-6 py-4">Candidate</th><th className="px-6 py-4">Job Requisition</th><th className="px-6 py-4">Company</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Applied</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map(a => (
                  <tr key={a.id} className="hover:bg-slate-900/40 transition">
                    <td className="px-6 py-4"><span className="font-bold text-white block">{a.candidate_name || 'Candidate #' + a.candidate_id}</span><span className="text-[11px] text-slate-500">{a.candidate_email || ''}</span></td>
                    <td className="px-6 py-4 font-semibold text-white">{a.job_title}</td>
                    <td className="px-6 py-4 text-slate-400">{a.company_name || 'Enterprise'}</td>
                    <td className="px-6 py-4"><span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${statusColor(a.status)}`}>{a.status?.replace('_', ' ')}</span></td>
                    <td className="px-6 py-4 text-slate-500">{new Date(a.created_at || Date.now()).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminApplicationsView;
