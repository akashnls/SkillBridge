import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useRouter } from '../../context/RouterContext.js';
import { SkillBridgeLogo } from '../../components/SkillBridgeLogo.js';
import { notificationsAPI } from '../../services/api.js';
import {
  LayoutDashboard,
  User,
  Award,
  CheckSquare,
  Compass,
  Briefcase,
  Send,
  Bookmark,
  FolderGit2,
  FileText,
  BookOpen,
  Sparkles,
  Calendar,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface CandidateLayoutProps {
  children: React.ReactNode;
  activePath: string;
}

export const CandidateLayout: React.FC<CandidateLayoutProps> = ({ children, activePath }) => {
  const { user, logout } = useAuth();
  const { navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(0);

  useEffect(() => {
    notificationsAPI.getAll().then(res => {
      if (res.data?.notifications) {
        const unread = res.data.notifications.filter((n: any) => !n.is_read).length;
        setUnreadNotifs(unread);
      }
    }).catch(() => {});
  }, [activePath]);

  const navItems = [
    { label: 'Dashboard', path: '/candidate/dashboard', icon: LayoutDashboard },
    { label: 'Profile', path: '/candidate/profile', icon: User },
    { label: 'Skills & Badges', path: '/candidate/skills', icon: Award },
    { label: 'Skill Assessments', path: '/candidate/assessments', icon: CheckSquare },
    { label: 'Career Roadmap', path: '/candidate/roadmap', icon: Compass },
    { label: 'Jobs', path: '/candidate/jobs', icon: Briefcase },
    { label: 'Applications', path: '/candidate/applications', icon: Send },
    { label: 'Saved Jobs', path: '/candidate/saved-jobs', icon: Bookmark },
    { label: 'Portfolio', path: '/candidate/portfolio', icon: FolderGit2 },
    { label: 'Resume', path: '/candidate/resumes', icon: FileText },
    { label: 'Interview Prep', path: '/candidate/interview-prep', icon: BookOpen },
    {
      label: 'AI Mock Interview',
      path: '/candidate/mock-interview',
      icon: Sparkles,
      badge: 'AI Coach',
      highlight: true
    },
    { label: 'Interviews', path: '/candidate/interviews', icon: Calendar },
    {
      label: 'Notifications',
      path: '/candidate/notifications',
      icon: Bell,
      badgeCount: unreadNotifs > 0 ? unreadNotifs : undefined
    },
    { label: 'Settings', path: '/candidate/settings', icon: Settings }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col antialiased font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/candidate/dashboard')}>
            <SkillBridgeLogo size="md" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-white tracking-tight">SkillBridge</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  Candidate Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">Verified Skills & Career Accelerator</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick AI Mock Interview Button */}
          <button
            onClick={() => navigate('/candidate/mock-interview')}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-teal-500/20 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 animate-pulse text-amber-300" />
            <span>Practice with AI</span>
          </button>

          {/* Notifications Button */}
          <button
            onClick={() => navigate('/candidate/notifications')}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700 relative cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifs > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-teal-500 px-1 text-[10px] font-bold text-slate-950">
                {unreadNotifs > 9 ? '9+' : unreadNotifs}
              </span>
            )}
          </button>

          {/* Candidate Profile Avatar & Menu */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
            <div
              onClick={() => navigate('/candidate/profile')}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <img
                src={user?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name || 'User'}`}
                alt="Avatar"
                className="w-8 h-8 rounded-xl object-cover border border-slate-700 group-hover:border-teal-400 transition-colors"
              />
              <div className="hidden lg:block text-left">
                <p className="text-xs font-semibold text-slate-200 group-hover:text-teal-300 transition-colors truncate max-w-[120px]">
                  {user?.name || 'Job Seeker'}
                </p>
                <p className="text-[10px] text-slate-400">Candidate</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex flex-col w-64 bg-slate-950/70 border-r border-slate-800/80 p-3 justify-between shrink-0 overflow-y-auto">
          <div className="space-y-1">
            <div className="px-3 py-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              Navigation
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePath === item.path || (item.path !== '/candidate/dashboard' && activePath.startsWith(item.path));
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-500/20 to-indigo-500/10 text-teal-300 border border-teal-500/30 shadow-sm'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-teal-400' : item.highlight ? 'text-amber-400' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {item.badge}
                    </span>
                  )}
                  {item.badgeCount !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500 text-slate-950">
                      {item.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Career Tip Card */}
          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <div className="bg-gradient-to-br from-indigo-950/50 to-slate-900 p-3 rounded-xl border border-indigo-500/20">
              <div className="flex items-center gap-2 mb-1.5 text-indigo-300 font-semibold text-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Interview Ready?</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-2 leading-relaxed">
                Take an AI mock interview tailored to your target role and get instant feedback.
              </p>
              <button
                onClick={() => navigate('/candidate/mock-interview')}
                className="w-full py-1.5 px-2 bg-indigo-600/80 hover:bg-indigo-600 text-white rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>Start Practice</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Sidebar Overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative w-72 max-w-[80vw] bg-slate-950 border-r border-slate-800 p-4 flex flex-col justify-between overflow-y-auto z-10">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-3">
                  <div className="flex items-center gap-2">
                    <SkillBridgeLogo size="sm" />
                    <span className="font-bold text-sm text-white">SkillBridge</span>
                  </div>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activePath === item.path || (item.path !== '/candidate/dashboard' && activePath.startsWith(item.path));
                    return (
                      <button
                        key={item.path}
                        onClick={() => {
                          navigate(item.path);
                          setMobileOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold ${
                          isActive
                            ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                            : 'text-slate-400 hover:bg-slate-800 text-left'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300">
                            {item.badge}
                          </span>
                        )}
                        {item.badgeCount !== undefined && (
                          <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-500 text-slate-950">
                            {item.badgeCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 mt-4">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-900">
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
