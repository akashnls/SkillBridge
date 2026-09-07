import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  CheckCheck, 
  Briefcase, 
  ShieldCheck, 
  Calendar, 
  MessageSquare, 
  AlertTriangle,
  Clock
} from 'lucide-react';
import { notificationsAPI } from '../../services/api';
import { PlatformNotification } from '../../types';

export const RecruiterNotificationsView: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<PlatformNotification[]>([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationsAPI.getAll();
      setNotifications(res.data?.notifications || []);
    } catch (err: any) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: string | number) => {
    try {
      await notificationsAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => String(n.id) === String(id) ? { ...n, is_read: 1, read: true } : n));
    } catch (err: any) {
      console.error('Failed to mark read:', err);
    }
  };

  const markAllRead = async () => {
    try {
      await notificationsAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1, read: true })));
    } catch (err: any) {
      console.error('Failed to mark all read:', err);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'application':
      case 'job':
        return <Briefcase className="w-5 h-5 text-indigo-600" />;
      case 'verification':
        return <ShieldCheck className="w-5 h-5 text-emerald-600" />;
      case 'interview':
        return <Calendar className="w-5 h-5 text-amber-600" />;
      case 'message':
        return <MessageSquare className="w-5 h-5 text-purple-600" />;
      default:
        return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Notifications</h1>
          <p className="text-slate-500 text-sm mt-1">
            Stay updated on new candidate applications, admin moderation reviews, and scheduled interviews.
          </p>
        </div>

        {notifications.some(n => !n.is_read && !n.read) && (
          <button
            onClick={markAllRead}
            className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition flex items-center gap-1.5 shadow-sm"
          >
            <CheckCheck className="w-4 h-4 text-slate-500" />
            Mark all as read
          </button>
        )}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="p-12 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Bell className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">No notifications yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Candidate applications, interview updates, and system alerts will appear here.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
          {notifications.map(n => {
            const isRead = !!n.read || Number(n.is_read) === 1;
            return (
              <div
                key={n.id}
                onClick={() => !isRead && markAsRead(n.id)}
                className={`p-5 flex items-start justify-between gap-4 transition cursor-pointer ${
                  !isRead ? 'bg-indigo-50/40' : 'hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs shrink-0 mt-0.5">
                    {getNotificationIcon(n.type)}
                  </div>
                  <div className="space-y-1">
                    <h4 className={`text-sm ${!isRead ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                      {n.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {n.body || n.message}
                    </p>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 pt-1">
                      <Clock className="w-3 h-3" />
                      {new Date(n.created_at || Date.now()).toLocaleString()}
                    </span>
                  </div>
                </div>

                {!isRead && (
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 shrink-0 mt-2"></span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default RecruiterNotificationsView;
