import React, { useState } from 'react';
import { Menu, X, ChevronDown, LayoutDashboard, LogOut, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useRouter } from '../context/RouterContext.js';
import { SkillBridgeLogo } from './SkillBridgeLogo.js';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const { navigate } = useRouter();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const workspace = () => setActiveTab(user?.role === 'job_seeker' ? 'candidate-dashboard' : 'employer');

  const handleNavigate = (path: string, tab: string) => {
    setActiveTab(tab);
    navigate(path);
    setOpen(false);
  };

  const link = (label: string, tab: string) => (
    <button
      key={tab}
      onClick={() => {
        setActiveTab(tab);
        setOpen(false);
      }}
      className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
        activeTab === tab
          ? 'bg-white/10 text-white border border-white/15 shadow-sm'
          : 'text-[#9CA3A1] hover:text-white hover:bg-white/[0.04]'
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="sticky top-3 z-50 mx-3 rounded-full border border-white/[0.08] bg-[#121412]/85 shadow-2xl shadow-black/80 backdrop-blur-xl sm:mx-6">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button onClick={() => { setActiveTab('home'); navigate('/'); }} className="flex items-center gap-2.5 group">
          <SkillBridgeLogo size="md" />
          <span className="text-xl font-extrabold tracking-tight text-white group-hover:text-white/90 transition">SkillBridge</span>
        </button>

        {user ? (
          <>
            {/* Authenticated Desktop Nav */}
            <nav className="hidden items-center gap-1.5 md:flex">
              {link('Jobs', 'jobs')}
              <button
                onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                className="rounded-full px-4 py-1.5 text-sm font-medium text-[#9CA3A1] hover:text-white hover:bg-white/[0.04] transition"
              >
                How It Works
              </button>
              <button
                onClick={() => document.getElementById('recruiters')?.scrollIntoView({ behavior: 'smooth' })}
                className="rounded-full px-4 py-1.5 text-sm font-medium text-[#9CA3A1] hover:text-white hover:bg-white/[0.04] transition"
              >
                For Recruiters
              </button>
            </nav>

            <div className="hidden items-center gap-2 md:flex">
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm font-semibold text-white hover:bg-white/[0.08] transition"
                >
                  <img
                    src={user.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                    alt=""
                    className="h-6 w-6 rounded-full ring-1 ring-[#B6FF3B]/50"
                  />
                  <span>{user.name.split(' ')[0]}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#9CA3A1]" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-white/10 bg-[#16181A] p-1.5 shadow-2xl backdrop-blur-xl">
                    <button
                      onClick={workspace}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-[#9CA3A1] hover:text-white hover:bg-white/[0.06] transition"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#B6FF3B]" />
                      Open workspace
                    </button>
                    <button
                      onClick={logout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-rose-400 hover:bg-rose-500/10 transition"
                    >
                      <LogOut className="h-4 w-4" />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Public (Logged-Out) Desktop Nav: Exactly Jobs -> Login -> Get Started */
          <div className="hidden items-center gap-4 md:flex">
            <button
              onClick={() => handleNavigate('/jobs', 'jobs')}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                activeTab === 'jobs'
                  ? 'bg-white/10 text-white border border-white/15 font-semibold shadow-sm'
                  : 'text-[#9CA3A1] hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              Jobs
            </button>
            <button
              onClick={() => handleNavigate('/login', 'login')}
              className="px-3 py-1.5 text-sm font-medium text-[#9CA3A1] hover:text-white transition"
            >
              Log in
            </button>
            <button
              onClick={() => handleNavigate('/register', 'register')}
              className="sb-btn-primary px-4 py-2 text-sm font-bold shadow-[0_0_20px_rgba(182,255,59,0.35)]"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <button
          aria-label="Toggle navigation"
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-[#9CA3A1] hover:text-white md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-white/[0.08] px-4 py-4 rounded-b-2xl bg-[#121412]/95 backdrop-blur-xl md:hidden">
          {user ? (
            <nav className="flex flex-col gap-1.5">
              {link('Jobs', 'jobs')}
              <button
                onClick={() => {
                  setActiveTab('home');
                  setTimeout(() => document.getElementById('how-it-works')?.scrollIntoView(), 0);
                  setOpen(false);
                }}
                className="rounded-xl px-3 py-2 text-left text-sm font-medium text-[#9CA3A1] hover:text-white"
              >
                How It Works
              </button>
              <button
                onClick={workspace}
                className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-[#B6FF3B] hover:bg-[#B6FF3B]/10"
              >
                Open workspace
              </button>
              <button
                onClick={logout}
                className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-400 hover:bg-rose-500/10"
              >
                Log out
              </button>
            </nav>
          ) : (
            /* Public (Logged-Out) Mobile Nav */
            <nav className="flex flex-col gap-2">
              <button
                onClick={() => handleNavigate('/jobs', 'jobs')}
                className={`rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                  activeTab === 'jobs' ? 'bg-white/10 text-white font-semibold' : 'text-[#9CA3A1] hover:text-white'
                }`}
              >
                Jobs
              </button>
              <button
                onClick={() => handleNavigate('/login', 'login')}
                className="rounded-xl px-3 py-2 text-left text-sm font-medium text-[#9CA3A1] hover:text-white"
              >
                Log in
              </button>
              <button
                onClick={() => handleNavigate('/register', 'register')}
                className="sb-btn-primary justify-center px-4 py-2 text-sm font-bold mt-1"
              >
                Get Started <ArrowRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </div>
      )}
    </header>
  );
};


