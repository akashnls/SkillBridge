import React, { useState, useEffect } from 'react';
import { 
  Video, 
  Calendar, 
  Clock, 
  MapPin, 
  ExternalLink, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Users, 
  Plus, 
  Eye,
  FileText,
  PhoneCall
} from 'lucide-react';
import { recruiterAPI } from '../../services/api';
import { useRouter } from '../../context/RouterContext';

export const InterviewManagementView: React.FC = () => {
  const { navigate } = useRouter();
  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [rescheduleModal, setRescheduleModal] = useState<any | null>(null);
  const [newDateTime, setNewDateTime] = useState('');
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      setLoading(true);
      const res = await recruiterAPI.getInterviews();
      setInterviews(res.data?.interviews || []);
    } catch (err: any) {
      console.error('Failed to load interviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (interviewId: number | string, status: string, scheduledAt?: string) => {
    try {
      setActionLoading(Number(interviewId) || 0);
      const dateParts = scheduledAt ? scheduledAt.split('T') : [];
      await recruiterAPI.updateInterviewStatus(interviewId, {
        status: status as any,
        interview_date: dateParts[0] || undefined,
        interview_time: dateParts[1]?.slice(0, 5) || undefined
      });
      setInterviews(prev => prev.map(inv => 
        String(inv.id) === String(interviewId) ? { ...inv, status: status as any } : inv
      ));
      if (rescheduleModal) setRescheduleModal(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update interview');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredInterviews = interviews.filter(inv => {
    if (statusFilter === 'all') return true;
    return inv.status === statusFilter;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Completed
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            Cancelled
          </span>
        );
      case 'rescheduled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
            Rescheduled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
            Scheduled
          </span>
        );
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Interviews & Screenings</h1>
          <p className="text-slate-500 text-sm mt-1">
            Track upcoming video rounds, manage schedules, and keep candidate communications synchronized.
          </p>
        </div>

        <button
          onClick={() => navigate('/recruiter/applications')}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Schedule From Pipeline
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        {['all', 'scheduled', 'completed', 'rescheduled', 'cancelled'].map(tab => (
          <button
            key={tab}
            onClick={() => setStatusFilter(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
              statusFilter === tab
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Interviews List */}
      {loading ? (
        <div className="p-12 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : filteredInterviews.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">No interviews found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are no interview sessions under this filter. Go to candidate applications to schedule an interview.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredInterviews.map(inv => {
            const dateObj = new Date(inv.scheduled_at);
            const isVideo = inv.interview_type === 'video' || !inv.interview_type;

            return (
              <div
                key={inv.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition p-5 md:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                {/* Info */}
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm">
                      {inv.candidate_name ? inv.candidate_name[0].toUpperCase() : 'C'}
                    </div>
                    <div>
                      <h3
                        onClick={() => navigate(`/recruiter/candidates/${inv.candidate_id}`)}
                        className="font-bold text-slate-900 hover:text-indigo-600 cursor-pointer text-base"
                      >
                        {inv.candidate_name}
                      </h3>
                      <span className="text-xs text-slate-500">
                        Candidate for <strong className="text-slate-700">{inv.job_title}</strong>
                      </span>
                    </div>
                    {getStatusBadge(inv.status)}
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center gap-4 flex-wrap text-xs text-slate-600 font-medium">
                    <span className="flex items-center gap-1.5 text-indigo-900 font-semibold bg-indigo-50/70 px-2.5 py-1 rounded-lg">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                      {dateObj.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at {dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {inv.duration_minutes || 45} mins
                    </span>
                    <span className="capitalize flex items-center gap-1">
                      {isVideo ? <Video className="w-3.5 h-3.5 text-slate-400" /> : <PhoneCall className="w-3.5 h-3.5 text-slate-400" />}
                      {inv.interview_type || 'Video'}
                    </span>
                  </div>

                  {inv.meeting_link && (
                    <div className="text-xs text-slate-600 flex items-center gap-2 pt-1">
                      <span className="text-slate-400">Meeting:</span>
                      <a
                        href={inv.meeting_link.startsWith('http') ? inv.meeting_link : `https://${inv.meeting_link}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center gap-1 underline"
                      >
                        {inv.meeting_link}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}

                  {inv.interviewer_notes && (
                    <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <strong>Notes:</strong> {inv.interviewer_notes}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  {inv.meeting_link && inv.status === 'scheduled' && (
                    <a
                      href={inv.meeting_link.startsWith('http') ? inv.meeting_link : `https://${inv.meeting_link}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition flex items-center gap-1.5"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Join Call
                    </a>
                  )}

                  {inv.status === 'scheduled' && (
                    <>
                      <button
                        onClick={() => handleUpdateStatus(inv.id, 'completed')}
                        className="px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-700 text-xs font-semibold transition"
                      >
                        Mark Completed
                      </button>

                      <button
                        onClick={() => {
                          setRescheduleModal(inv);
                          setNewDateTime(inv.scheduled_at ? inv.scheduled_at.slice(0, 16) : '');
                        }}
                        className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition"
                      >
                        Reschedule
                      </button>

                      <button
                        onClick={() => handleUpdateStatus(inv.id, 'cancelled')}
                        className="p-2 rounded-xl border border-rose-100 hover:bg-rose-50 text-rose-600 transition"
                        title="Cancel Interview"
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Reschedule Interview</h3>
            <p className="text-xs text-slate-500">
              Select a new date and time for <strong>{rescheduleModal.candidate_name}</strong>.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">New Date & Time *</label>
              <input
                type="datetime-local"
                value={newDateTime}
                onChange={e => setNewDateTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900"
              />
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setRescheduleModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                disabled={!newDateTime}
                onClick={() => handleUpdateStatus(rescheduleModal.id, 'rescheduled', newDateTime)}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow disabled:opacity-50"
              >
                Save New Time
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default InterviewManagementView;
