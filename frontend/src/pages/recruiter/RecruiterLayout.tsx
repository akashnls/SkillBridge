import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { useRouter } from '../../context/RouterContext.js';
import { SkillBridgeLogo } from '../../components/SkillBridgeLogo.js';
import {
  LayoutDashboard,
  Building2,
  PlusCircle,
  Briefcase,
  Users,
  Search,
  BookmarkCheck,
  Calendar,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Menu,
  X,
  Sparkles
} from 'lucide-react';

interface RecruiterLayoutProps {
  children: React.ReactNode;
  activePath: string;
}

export const RecruiterLayout: React.FC<RecruiterLayoutProps> = ({ children, activePath }) => {
  const { user, logout } = useAuth();
  const { navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', path: '/recruiter/dashboard', icon: LayoutDashboard },
    { label: 'Company Profile', path: '/recruiter/company', icon: Building2 },
    { label: 'Post Job', path: '/recruiter/jobs/create', icon: PlusCircle, badge: 'New' },
    { label: 'My Jobs', path: '/recruiter/jobs', icon: Briefcase },
    { label: 'Applications', path: '/recruiter/applications', icon: Users },
    { label: 'Candidates', path: '/recruiter/candidates', icon: Search },
    { label: 'Shortlisted', path: '/recruiter/shortlisted', icon: BookmarkCheck },
    { label: 'Interviews', path: '/recruiter/interviews', icon: Calendar },
    { label: 'Messages', path: '/recruiter/messages', icon: MessageSquare },
    { label: 'Notifications', path: '/recruiter/notifications', icon: Bell },
    { label: 'Settings', path: '/recruiter/settings', icon: Settings }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col antialiased font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/recruiter/dashboard')}>
            <SkillBridgeLogo size="md" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-white tracking-tight">SkillBridge</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Recruiter Workspace
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">Talent Acquisition & ATS Pipeline</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/recruiter/jobs/create')}
            className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Post Job</span>
          </button>

          <button
            onClick={() => navigate('/recruiter/notifications')}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700 relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 ring-2 ring-slate-900" />
          </button>

          {/* Recruiter Profile pill */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
            <img
              src={user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=' + (user?.name || 'Recruiter')}
              alt={user?.name}
              className="w-8 h-8 rounded-full bg-slate-800 ring-1 ring-indigo-500/40 object-cover"
            />
            <div className="hidden lg:block text-left">
              <p className="text-xs font-semibold text-white leading-tight">{user?.name}</p>
              <p className="text-[10px] text-indigo-300 capitalize">Recruiter / Employer</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Shell */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`fixed md:sticky top-[57px] bottom-0 z-30 w-64 bg-slate-950/80 backdrop-blur-md border-r border-slate-800/80 flex flex-col justify-between py-5 px-3 transition-transform duration-200 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <div className="space-y-1">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Recruitment Suite
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePath === item.path || (item.path !== '/recruiter/dashboard' && activePath.startsWith(item.path));
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 font-bold border border-indigo-500/30 shadow-xs'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-500/40">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-800/80 space-y-2">
            <div className="px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div className="truncate">
                <span className="text-white font-medium block truncate">{user?.company?.name || 'Recruiter Portal'}</span>
                <span className="text-[10px] text-emerald-400">Verified Recruiter Access</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout Workspace</span>
            </button>
          </div>
        </aside>

        {/* Workspace Canvas */}
        <main className="flex-1 overflow-y-auto bg-slate-900/95 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
