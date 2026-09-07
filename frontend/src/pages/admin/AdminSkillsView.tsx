import React, { useState, useEffect } from 'react';
import { Layers, Plus, Edit3, Trash2, Search, CheckCircle2, XCircle, Tag } from 'lucide-react';
import { adminAPI } from '../../services/api';

const SKILL_CATEGORIES = ['Programming Languages', 'Frontend', 'Backend', 'Databases', 'Cloud', 'DevOps', 'Data Science', 'AI/ML', 'Tools', 'Soft Skills', 'Other'];

export const AdminSkillsView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [skills, setSkills] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<any | null>(null);
  const [formData, setFormData] = useState({ name: '', category: 'Programming Languages', description: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { fetchSkills(); }, []);

  const fetchSkills = async () => {
    try { setLoading(true); const res = await adminAPI.getSkills(); setSkills(res.data?.skills || []); } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSave = async () => {
    if (!formData.name.trim()) return;
    setSaving(true);
    try {
      if (editingSkill) {
        await adminAPI.updateSkill(editingSkill.id, formData);
        setSkills(prev => prev.map(s => s.id === editingSkill.id ? { ...s, ...formData } : s));
      } else {
        const res = await adminAPI.createSkill(formData);
        const newSkill = res.data?.skill || { id: Date.now(), ...formData };
        setSkills(prev => [...prev, newSkill]);
      }
      setCreateOpen(false); setEditingSkill(null); setFormData({ name: '', category: 'Programming Languages', description: '' });
    } catch (err: any) { alert(err.response?.data?.message || 'Failed to save skill'); } finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this skill from the platform taxonomy?')) return;
    try { await adminAPI.deleteSkill(id); setSkills(prev => prev.filter(s => s.id !== id)); } catch (err: any) { alert(err.response?.data?.message || 'Failed to delete'); }
  };

  const openEdit = (skill: any) => { setEditingSkill(skill); setFormData({ name: skill.name, category: skill.category || 'Other', description: skill.description || '' }); setCreateOpen(true); };
  const openCreate = () => { setEditingSkill(null); setFormData({ name: '', category: 'Programming Languages', description: '' }); setCreateOpen(true); };

  const filtered = skills.filter(s => {
    if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
    if (searchQuery) return (s.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    return true;
  });

  const grouped = SKILL_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = filtered.filter(s => s.category === cat);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">Skill Taxonomy Management</h1>
          <p className="text-slate-400 text-xs md:text-sm mt-1">Define, categorize, and curate the platform-wide technical competency catalog used in matching and assessments.</p>
        </div>
        <button onClick={openCreate} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-2 shadow self-start sm:self-auto"><Plus className="w-4 h-4" />Add Skill</button>
      </div>

      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1"><Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" /><input type="text" placeholder="Search skill name..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500" /></div>
        <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:ring-2 focus:ring-emerald-500">
          <option value="all">All Categories ({skills.length})</option>
          {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>
      ) : filtered.length === 0 ? (
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-2"><Layers className="w-8 h-8 mx-auto text-slate-600" /><p className="text-sm font-semibold text-white">No skills found</p></div>
      ) : (
        <div className="space-y-6">
          {SKILL_CATEGORIES.map(cat => {
            const catSkills = grouped[cat];
            if (!catSkills || catSkills.length === 0) return null;
            return (
              <div key={cat} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2"><Tag className="w-4 h-4 text-emerald-400" />{cat} <span className="text-slate-500 font-normal">({catSkills.length})</span></h3>
                <div className="flex flex-wrap gap-2">
                  {catSkills.map((s: any) => (
                    <div key={s.id} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-medium group hover:border-emerald-600/50 transition">
                      <span>{s.name}</span>
                      <button onClick={() => openEdit(s)} className="text-slate-500 hover:text-emerald-400 transition opacity-0 group-hover:opacity-100"><Edit3 className="w-3 h-3" /></button>
                      <button onClick={() => handleDelete(s.id)} className="text-slate-500 hover:text-rose-400 transition opacity-0 group-hover:opacity-100"><Trash2 className="w-3 h-3" /></button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-white text-base">{editingSkill ? 'Edit Skill' : 'Create New Skill'}</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Skill Name *</label>
              <input type="text" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Kubernetes, FastAPI, Figma..." className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Category *</label>
              <select value={formData.category} onChange={e => setFormData(p => ({ ...p, category: e.target.value }))} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white">
                {SKILL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Description (optional)</label>
              <textarea rows={2} value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white" />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button onClick={() => setCreateOpen(false)} className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-slate-400 text-xs font-semibold">Cancel</button>
              <button disabled={!formData.name.trim() || saving} onClick={handleSave} className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition disabled:opacity-50">{saving ? 'Saving...' : editingSkill ? 'Update Skill' : 'Create Skill'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminSkillsView;
