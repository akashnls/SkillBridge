import React, { useState, useEffect } from 'react';
import { AlertTriangle, Search, Eye, CheckCircle2, XCircle, Lock, MessageSquare } from 'lucide-react';
import { adminAPI, reportsAPI } from '../../services/api';

export const AdminReportsView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectReport, setInspectReport] = useState<any | null>(null);
  const [adminNote, setAdminNote] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => { fetchReports(); }, []);
  const fetchReports = async () => { try { setLoading(true); const res = await adminAPI.getReports(); setReports(res.data?.reports || []); } catch (e) { console.error(e); } finally { setLoading(false); } };

  const handleResolve = async (id: number, resolution: string, note?: string) => {
    try {
      setActionLoading(id);
      await adminAPI.resolveReport(id, { status: resolution, admin_note: note });
      setReports(prev => prev.map(r => r.id === id ? { ...r, status: resolution, admin_note: note } : r));
      setInspectReport(null);
    } catch (err: any) { alert(err.response?.data?.message || 'Failed to resolve report'); } finally { setActionLoading(null); }
  };

  const filtered = reports.filter(r => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (searchQuery) { const q = searchQuery.toLowerCase(); return (r.reason || '').toLowerCase().includes(q) || (r.reporter_name || '').toLowerCase().includes(q); }
    return true;
  });

  const getStatusBadge = (status: string) => {
    const m: Record<string, string> = { pending: 'text-amber-400 bg-amber-500/10 border-amber-500/20', investigating: 'text-blue-400 bg-blue-500/10 border-blue-500/20', resolved: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', rejected: 'text-slate-400 bg-slate-500/10 border-slate-500/20' };
    return <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${m[status] || m.pending}`}>{status}</span>;
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = { fake_job: 'text-rose-300 bg-rose-500/10', fake_company: 'text-orange-300 bg-orange-500/10', spam: 'text-amber-300 bg-amber-500/10', fraud: 'text-red-300 bg-red-500/10', abusive: 'text-purple-300 bg-purple-500/10', inappropriate: 'text-pink-300 bg-pink-500/10' };
    return <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${colors[type] || 'text-slate-300 bg-slate-500/10'}`}>{(type || 'report').replace('_', ' ')}</span>;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Trust & Safety Reports</h1>
        <p className="text-slate-400 text-xs md:text-sm mt-1">Review user-submitted flags for fake jobs, fraudulent companies, spam, and abusive content.</p>
      </div>

      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1"><Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" /><input type="text" placeholder="Search by reason or reporter..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500" /></div>
        <div className="flex items-center gap-2">{['all', 'pending', 'investigating', 'resolved', 'rejected'].map(tab => (<button key={tab} onClick={() => setStatusFilter(tab)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition ${statusFilter === tab ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}>{tab}</button>))}</div>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>
      ) : filtered.length === 0 ? (
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-2"><AlertTriangle className="w-8 h-8 mx-auto text-slate-600" /><p className="text-sm font-semibold text-white">No reports in this category</p></div>
      ) : (
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                <tr><th className="px-6 py-4">Report</th><th className="px-6 py-4">Type</th><th className="px-6 py-4">Target</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Filed</th><th className="px-6 py-4 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map(r => (
                  <tr key={r.id} className="hover:bg-slate-900/40 transition">
                    <td className="px-6 py-4"><span className="font-bold text-white block">{r.reason || 'Flagged Content'}</span><span className="text-[11px] text-slate-500">by {r.reporter_name || 'User #' + r.reporter_id}</span></td>
                    <td className="px-6 py-4">{getTypeBadge(r.target_type)}</td>
                    <td className="px-6 py-4 text-slate-400">{r.target_type} #{r.target_id}</td>
                    <td className="px-6 py-4">{getStatusBadge(r.status || 'pending')}</td>
                    <td className="px-6 py-4 text-slate-500">{new Date(r.created_at || Date.now()).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setInspectReport(r); setAdminNote(r.admin_note || ''); }} className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"><Eye className="w-4 h-4" /></button>
                        {r.status !== 'resolved' && <button onClick={() => handleResolve(r.id, 'resolved')} className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition"><CheckCircle2 className="w-4 h-4" /></button>}
                        {r.status !== 'rejected' && <button onClick={() => handleResolve(r.id, 'rejected')} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition"><XCircle className="w-4 h-4" /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {inspectReport && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3"><h3 className="font-bold text-white text-base">Report Investigation</h3><button onClick={() => setInspectReport(null)} className="text-slate-400 hover:text-white">✕</button></div>
            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-900"><span className="text-slate-500">Reason:</span><span className="text-white font-semibold">{inspectReport.reason}</span></div>
              <div className="flex justify-between py-1 border-b border-slate-900"><span className="text-slate-500">Description:</span><span className="text-white">{inspectReport.description || 'No details provided'}</span></div>
              <div className="flex justify-between py-1 border-b border-slate-900"><span className="text-slate-500">Target:</span><span className="text-white capitalize">{inspectReport.target_type} #{inspectReport.target_id}</span></div>
              <div className="flex justify-between py-1 border-b border-slate-900"><span className="text-slate-500">Reporter:</span><span className="text-white">{inspectReport.reporter_name || 'User #' + inspectReport.reporter_id}</span></div>
              <div className="flex justify-between py-1"><span className="text-slate-500">Status:</span>{getStatusBadge(inspectReport.status || 'pending')}</div>
            </div>
            <div><label className="block text-xs font-semibold text-slate-300 mb-1">Admin Investigation Note</label><textarea rows={2} value={adminNote} onChange={e => setAdminNote(e.target.value)} placeholder="Document findings, actions taken, etc." className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white" /></div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button onClick={() => handleResolve(inspectReport.id, 'investigating', adminNote)} className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">Mark Investigating</button>
              <button onClick={() => handleResolve(inspectReport.id, 'resolved', adminNote)} className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">Resolve</button>
              <button onClick={() => handleResolve(inspectReport.id, 'rejected', adminNote)} className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminReportsView;
