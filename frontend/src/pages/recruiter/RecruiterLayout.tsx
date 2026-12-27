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
    <div className="min-h-screen bg-[#110E20] text-[#D6D4F2] flex flex-col antialiased font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#141129]/90 backdrop-blur-xl border-b border-[#C9C7FF]/12 px-4 sm:px-6 py-3 flex items-center justify-between shadow-[0_8px_24px_rgba(6,4,18,0.38)]">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-xl bg-[#A7A5F0]/10 hover:bg-[#A7A5F0]/18 text-[#D6D4F2] hover:text-white"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/recruiter/dashboard')}>
            <SkillBridgeLogo size="md" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base text-white tracking-wide uppercase">
                  Skill<span className="font-medium text-[#D6D4F2]">Bridge</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#A7A5F0]/15 text-[#C9C7FF] border border-[#A7A5F0]/30">
                  Recruiter Workspace
                </span>
              </div>
              <p className="text-[11px] text-[#A9A6CE] hidden sm:block">Talent Acquisition & ATS Pipeline</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/recruiter/jobs/create')}
            className="hidden sm:flex sb-btn-primary px-4 py-1.5 min-h-[36px] text-xs font-bold"
          >
            <PlusCircle className="w-4 h-4 text-[#C9C7FF]" />
            <span>Post Job</span>
          </button>

          <button
            onClick={() => navigate('/recruiter/notifications')}
            className="p-2 rounded-full bg-[#A7A5F0]/10 hover:bg-[#A7A5F0]/18 text-[#D6D4F2] hover:text-white border border-[#C9C7FF]/18 relative cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#A7A5F0] ring-2 ring-[#141129]" />
          </button>

          {/* Recruiter Profile chip pill */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-[#C9C7FF]/15">
            <div className="flex items-center gap-2.5 px-3 py-1 rounded-full bg-[#A7A5F0]/10 border border-[#C9C7FF]/18">
              <img
                src={user?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=' + (user?.name || 'Recruiter')}
                alt={user?.name}
                className="w-6 h-6 rounded-full bg-[#1B1736] ring-1 ring-[#A7A5F0]/60 object-cover"
              />
              <div className="hidden lg:block text-left">
                <p className="text-xs font-semibold text-white leading-tight">{user?.name}</p>
                <p className="text-[10px] text-[#C9C7FF] capitalize">Recruiter / Employer</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg text-[#A9A6CE] hover:text-rose-300 hover:bg-rose-500/15 transition-colors cursor-pointer"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Shell */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`fixed md:sticky top-[61px] bottom-0 z-30 w-64 bg-[#141129] border-r border-[#C9C7FF]/12 flex flex-col justify-between py-5 px-3 transition-transform duration-200 ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <div className="space-y-1">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8885B3]">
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
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#3E3786] to-[#5A51A2] text-white font-bold border border-[#C9C7FF]/28 shadow-[0_8px_18px_rgba(8,6,24,0.42)]'
                      : 'text-[#A9A6CE] hover:text-white hover:bg-[#A7A5F0]/10 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#8885B3]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-[#12111D]/60 text-white' : 'bg-[#A7A5F0]/15 text-[#C9C7FF] border border-[#A7A5F0]/30'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#C9C7FF]/12 space-y-2">
            <div className="px-3 py-2.5 rounded-xl bg-[#1B1736] border border-[#C9C7FF]/14 text-[11px] text-[#A9A6CE] flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#A7A5F0] shrink-0" />
              <div className="truncate">
                <span className="text-white font-semibold block truncate">{user?.company?.name || 'Recruiter Portal'}</span>
                <span className="text-[10px] text-[#C9C7FF]">Verified Recruiter Access</span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout Workspace</span>
            </button>
          </div>
        </aside>

        {/* Workspace Canvas */}
        <main className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};



