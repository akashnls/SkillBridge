import React, { useState, useEffect } from 'react';
import { useRouter } from '../../context/RouterContext.js';
import { notificationsAPI, PlatformNotification } from '../../services/api.js';
import {
  Bell,
  CheckCircle2,
  Calendar,
  Award,
  Send,
  Sparkles,
  MessageSquare,
  Clock,
  ArrowRight,
  CheckCheck
} from 'lucide-react';

export const CandidateNotificationsView: React.FC = () => {
  const { navigate } = useRouter();
  const [notifications, setNotifications] = useState<PlatformNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationsAPI.getAll();
      if (res.data?.success) {
        setNotifications(res.data.notifications || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string, link?: string) => {
    try {
      await notificationsAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
      if (link) {
        navigate(link);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error(err);
    }
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'interview_scheduled':
      case 'interview_rescheduled':
        return <Calendar className="w-5 h-5 text-indigo-400" />;
      case 'shortlisted':
      case 'badge_earned':
      case 'assessment_completed':
        return <Award className="w-5 h-5 text-amber-400" />;
      case 'application_submitted':
      case 'application_status':
        return <Send className="w-5 h-5 text-teal-400" />;
      case 'message':
        return <MessageSquare className="w-5 h-5 text-blue-400" />;
      default:
        return <Bell className="w-5 h-5 text-teal-400" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-10 h-10 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-slate-950/70 p-6 sm:p-8 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Bell className="w-7 h-7 text-teal-400" />
            <span>Notifications</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Real-time updates regarding application progress, interview schedules, and skill badges.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-850 text-teal-300 border border-teal-500/30 rounded-xl text-xs font-semibold flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All as Read ({unreadCount})</span>
          </button>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="p-12 bg-slate-950/60 rounded-2xl border border-slate-800 text-center space-y-3">
          <Bell className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No Notifications Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You will be notified as soon as recruiters review your application, schedule interviews, or when badges are awarded.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleMarkAsRead(notif.id, notif.link)}
              className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 cursor-pointer ${
                notif.is_read
                  ? 'bg-slate-950/50 border-slate-800/80 hover:bg-slate-900/50'
                  : 'bg-slate-950/90 border-teal-500/40 shadow-sm hover:border-teal-500/60'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 shrink-0 mt-0.5">
                  {getNotifIcon(notif.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-sm font-bold ${notif.is_read ? 'text-slate-200' : 'text-white'}`}>
                      {notif.title}
                    </h3>
                    {!notif.is_read && (
                      <span className="w-2 h-2 rounded-full bg-teal-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{notif.body}</p>
                  <span className="text-[11px] text-slate-400 mt-2 block">
                    {new Date(notif.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              {notif.link && (
                <div className="text-teal-400 p-1 shrink-0 self-center">
                  <ArrowRight className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
