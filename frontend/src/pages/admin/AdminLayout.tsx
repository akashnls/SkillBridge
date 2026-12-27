import React, { useState } from 'react';
import { 
  Shield, 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  Building2, 
  CheckSquare, 
  Layers, 
  BookOpen, 
  Award, 
  AlertTriangle, 
  BarChart3, 
  Activity, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  ChevronRight, 
  Bell, 
  FileSpreadsheet,
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from '../../context/RouterContext';

interface AdminLayoutProps {
  children: React.ReactNode;
  activeKey?: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children, activeKey }) => {
  const { user, logout } = useAuth();
  const { path, navigate } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { key: 'dashboard', label: 'Overview', icon: LayoutDashboard, path: '/admin/dashboard' },
    { key: 'users', label: 'User Directory', icon: Users, path: '/admin/users' },
    { key: 'recruiters', label: 'Recruiter Roster', icon: Briefcase, path: '/admin/recruiters' },
    { key: 'companies', label: 'Company Verification', icon: Building2, path: '/admin/companies' },
    { key: 'jobs', label: 'Job Moderation', icon: CheckSquare, path: '/admin/jobs' },
    { key: 'applications', label: 'All Applications', icon: FileSpreadsheet, path: '/admin/applications' },
    { key: 'skills', label: 'Skill Taxonomy', icon: Layers, path: '/admin/skills' },
    { key: 'assessments', label: 'Assessments', icon: BookOpen, path: '/admin/assessments' },
    { key: 'badges', label: 'Badge Templates', icon: Award, path: '/admin/badges' },
    { key: 'reports', label: 'Reports & Flagged', icon: AlertTriangle, path: '/admin/reports' },
    { key: 'analytics', label: 'Platform Analytics', icon: BarChart3, path: '/admin/analytics' },
    { key: 'activity-logs', label: 'Audit Activity Logs', icon: Activity, path: '/admin/activity-logs' },
    { key: 'settings', label: 'System Settings', icon: Settings, path: '/admin/settings' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isCurrent = (itemPath: string) => path.startsWith(itemPath);

  return (
    <div className="min-h-screen bg-[#110E20] text-[#D6D4F2] flex flex-col md:flex-row font-sans">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-[#141129] border-b border-[#C9C7FF]/12 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#A7A5F0] to-[#3E3786] flex items-center justify-center text-white border border-[#C9C7FF]/30">
            <Shield className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm text-white uppercase tracking-wide">Admin Console</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg text-[#D6D4F2] hover:text-white hover:bg-[#A7A5F0]/12"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#141129] border-r border-[#C9C7FF]/12 flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 md:static ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Brand Header */}
          <div className="p-6 border-b border-[#C9C7FF]/12 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5A51A2] to-[#26215E] border border-[#C9C7FF]/30 flex items-center justify-center text-white shadow-[0_8px_20px_rgba(8,6,24,0.45)]">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-sm tracking-wide text-white uppercase block">SkillBridge</span>
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#C9C7FF] font-bold">Platform Governance</span>
              </div>
            </div>
            {mobileMenuOpen && (
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="md:hidden text-[#A9A6CE] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Navigation Items */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = isCurrent(item.path);

              return (
                <button
                  key={item.key}
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#3E3786] to-[#5A51A2] text-white font-bold border border-[#C9C7FF]/28 shadow-[0_8px_18px_rgba(8,6,24,0.42)]'
                      : 'text-[#A9A6CE] hover:text-white hover:bg-[#A7A5F0]/10 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-[#8885B3]'}`} />
                    <span>{item.label}</span>
                  </div>
                  {active && <ChevronRight className="w-3.5 h-3.5 text-white" />}
                </button>
              );
            })}
          </div>

          {/* Admin User Footer */}
          <div className="p-4 border-t border-[#C9C7FF]/12 bg-[#110E20]/70 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#A7A5F0]/18 border border-[#A7A5F0]/35 text-[#E8E6FF] font-bold flex items-center justify-center text-xs">
                {user?.name ? user.name[0].toUpperCase() : 'A'}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold text-white block truncate">{user?.name || 'Administrator'}</span>
                <span className="text-[10px] text-[#A9A6CE] block truncate">{user?.email || 'admin@skillbridge.org'}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => navigate('/')}
                className="flex-1 py-1.5 px-2.5 rounded-full bg-[#A7A5F0]/10 hover:bg-[#A7A5F0]/18 text-[#D6D4F2] hover:text-white text-[11px] font-medium transition flex items-center justify-center gap-1.5 border border-[#C9C7FF]/16 cursor-pointer"
                title="View Public App"
              >
                <Globe className="w-3.5 h-3.5" />
                Public App
              </button>
              <button
                onClick={handleLogout}
                className="py-1.5 px-3 rounded-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/30 text-rose-300 text-[11px] font-medium transition flex items-center justify-center gap-1 cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                Exit
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile drawer */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-[#080612]/80 backdrop-blur-sm md:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        {/* Top Desktop Bar */}
        <header className="hidden md:flex h-16 bg-[#141129]/85 backdrop-blur-xl border-b border-[#C9C7FF]/12 items-center justify-between px-8 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.75)]"></span>
            <span className="text-xs font-semibold text-[#D6D4F2]">
              System Health: <strong className="text-emerald-300">100% Operational</strong>
            </span>
            <span className="text-[#8885B3] text-xs">•</span>
            <span className="text-xs text-[#A9A6CE]">Database Engine: SQLite WAL</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs font-mono bg-[#A7A5F0]/12 text-[#E8E6FF] px-3 py-1 rounded-full border border-[#A7A5F0]/28">
              Role: SUPER_ADMIN
            </span>
          </div>
        </header>

        {/* Page Children Container */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-transparent">
          {children}
        </main>
      </div>
    </div>
  );
};
export default AdminLayout;



