import React, { useState, useEffect } from 'react';
import { candidateAPI, CandidateResumeItem } from '../../services/api.js';
import {
  FileText,
  Upload,
  Trash2,
  CheckCircle2,
  Star,
  Download,
  Eye,
  Plus,
  AlertCircle,
  X
} from 'lucide-react';

export const CandidateResumeView: React.FC = () => {
  const [resumes, setResumes] = useState<CandidateResumeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewResume, setPreviewResume] = useState<CandidateResumeItem | null>(null);
  const [fileName, setFileName] = useState('');
  const [contentText, setContentText] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      setLoading(true);
      const res = await candidateAPI.getResumes();
      if (res.data?.success) {
        setResumes(res.data.resumes || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load resumes');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim()) {
      alert('Resume file name is required');
      return;
    }

    try {
      setSubmitting(true);
      const res = await candidateAPI.uploadResume({
        file_name: fileName.trim(),
        content_text: contentText.trim(),
        is_primary: isPrimary
      });
      if (res.data?.success) {
        setShowUploadModal(false);
        setFileName('');
        setContentText('');
        setIsPrimary(false);
        await loadResumes();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to upload resume');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetPrimary = async (id: string) => {
    try {
      await candidateAPI.setPrimaryResume(id);
      setResumes(prev => prev.map(r => ({ ...r, is_primary: r.id === id ? 1 : 0 })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this resume?')) return;
    try {
      await candidateAPI.deleteResume(id);
      setResumes(prev => prev.filter(r => r.id !== id));
      if (previewResume?.id === id) setPreviewResume(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = (resume: CandidateResumeItem) => {
    const element = document.createElement('a');
    const file = new Blob([resume.content_text || 'No text content'], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = resume.file_name.endsWith('.txt') ? resume.file_name : `${resume.file_name}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Simulates reading a local file and setting fileName and content
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setContentText(text);
      }
    };
    reader.readAsText(file);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-slate-950/70 p-6 sm:p-8 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-teal-400" />
            <span>Resume Manager</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Upload and manage tailored versions of your resume for job applications.
          </p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="px-4 py-2.5 bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-teal-500/20 self-start md:self-auto transition-all cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Resume</span>
        </button>
      </div>

      {/* Resumes List */}
      {resumes.length === 0 ? (
        <div className="p-12 bg-slate-950/60 rounded-2xl border border-slate-800 text-center space-y-3">
          <FileText className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No Resumes Uploaded Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Upload your resume so you can attach it directly to recruiter applications with a single click.
          </p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
          >
            Upload Resume Now
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="p-5 bg-slate-950/70 rounded-2xl border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-teal-400">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white">{resume.file_name}</h3>
                    {resume.is_primary === 1 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center gap-1">
                        <Star className="w-3 h-3 fill-current text-amber-400" />
                        Primary Resume
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Uploaded on {new Date(resume.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center">
                {resume.content_text && (
                  <button
                    onClick={() => setPreviewResume(resume)}
                    className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
                    title="Preview text"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => handleDownload(resume)}
                  className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
                  title="Download"
                >
                  <Download className="w-4 h-4" />
                </button>

                {resume.is_primary !== 1 && (
                  <button
                    onClick={() => handleSetPrimary(resume.id)}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Set as Primary
                  </button>
                )}

                <button
                  onClick={() => handleDelete(resume.id)}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  title="Delete resume"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 relative shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-400" />
                <span>{previewResume.file_name}</span>
              </h2>
              <button
                onClick={() => setPreviewResume(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
              {previewResume.content_text || 'No text content available for this resume.'}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setPreviewResume(null)}
                className="px-4 py-2 bg-slate-800 text-slate-200 rounded-xl text-xs font-semibold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 relative shadow-2xl">
            <button
              onClick={() => setShowUploadModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-lg font-black text-white">Upload New Resume</h2>
              <p className="text-xs text-slate-400 mt-1">Select a local resume file or paste text content</p>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select File from Computer
                </label>
                <input
                  type="file"
                  accept=".txt,.pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-teal-400 hover:file:bg-slate-700 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Resume Name / Title *</label>
                <input
                  type="text"
                  required
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="e.g. Alex_Johnson_Resume_2026.pdf"
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Resume Text Content (Optional - used for ATS parsing & search)
                </label>
                <textarea
                  rows={5}
                  value={contentText}
                  onChange={(e) => setContentText(e.target.value)}
                  placeholder="Paste your plain text resume content here for optimal search matching..."
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-teal-500 font-mono resize-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="primaryCheck"
                  checked={isPrimary}
                  onChange={(e) => setIsPrimary(e.target.checked)}
                  className="rounded border-slate-800 text-teal-500 focus:ring-0"
                />
                <label htmlFor="primaryCheck" className="text-xs text-slate-300 cursor-pointer">
                  Set as Primary Resume for one-click job applications
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-slate-300 rounded-xl text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !fileName.trim()}
                  className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Uploading...' : 'Save Resume'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
