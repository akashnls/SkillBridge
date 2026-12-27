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

  const link = (label: string, tab: string) => {
    const isActive = activeTab === tab;
    return (
      <button
        key={tab}
        onClick={() => {
          setActiveTab(tab);
          setOpen(false);
        }}
        className={`relative px-4 py-1.5 text-sm transition cursor-pointer ${
          isActive
            ? 'text-white font-bold'
            : 'text-[#D6D4F2]/80 font-medium hover:text-white'
        }`}
      >
        <span>{label}</span>
        {isActive && (
          <span className="cc-dot absolute left-1/2 -translate-x-1/2 -bottom-0.5 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.75)]" />
        )}
      </button>
    );
  };

  return (
    <header className="cc-public-nav sticky top-3 z-50 mx-3 rounded-full backdrop-blur-xl sm:mx-6">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => { setActiveTab('home'); navigate('/'); }}
          className="flex items-center gap-2.5 group cursor-pointer"
        >
          <SkillBridgeLogo size="md" />
          <span className="text-lg font-extrabold tracking-wide text-white uppercase group-hover:text-[#C9C7FF] transition">
            Skill<span className="font-medium text-[#D6D4F2]">Bridge</span>
          </span>
        </button>

        {user ? (
          <>
            {/* Authenticated Desktop Nav */}
            <nav className="hidden items-center gap-2 md:flex">
              {link('Jobs', 'jobs')}
              <button
                onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-4 py-1.5 text-sm font-medium text-[#D6D4F2]/80 hover:text-white transition cursor-pointer"
              >
                How It Works
              </button>
              <button
                onClick={() => document.getElementById('recruiters')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-4 py-1.5 text-sm font-medium text-[#D6D4F2]/80 hover:text-white transition cursor-pointer"
              >
                For Recruiters
              </button>
            </nav>

            <div className="hidden items-center gap-2 md:flex">
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2.5 rounded-full border border-[#C9C7FF]/20 bg-[#12111D]/65 px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#1E1B33] transition cursor-pointer"
                >
                  <img
                    src={user.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${user.name}`}
                    alt=""
                    className="h-6 w-6 rounded-full ring-1 ring-[#A7A5F0]/60"
                  />
                  <span>{user.name.split(' ')[0]}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#A9A6CE]" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-[#C9C7FF]/20 bg-[#191536] p-1.5 shadow-2xl backdrop-blur-xl">
                    <button
                      onClick={workspace}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-[#D6D4F2] hover:text-white hover:bg-[#A7A5F0]/12 transition cursor-pointer"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#A7A5F0]" />
                      Open workspace
                    </button>
                    <button
                      onClick={logout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-rose-300 hover:bg-rose-500/15 transition cursor-pointer"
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
          /* Public (Logged-Out) Desktop Nav: Jobs -> Login -> Get Started */
          <div className="hidden items-center gap-5 md:flex">
            <button
              onClick={() => handleNavigate('/jobs', 'jobs')}
              className={`relative px-3 py-1.5 text-sm transition cursor-pointer ${
                activeTab === 'jobs'
                  ? 'text-white font-bold'
                  : 'text-[#D6D4F2]/85 font-medium hover:text-white'
              }`}
            >
              <span>Jobs</span>
              {activeTab === 'jobs' && (
                <span className="cc-dot absolute left-1/2 -translate-x-1/2 -bottom-0.5 h-1.5 w-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.75)]" />
              )}
            </button>
            <button
              onClick={() => handleNavigate('/login', 'login')}
              className="px-3 py-1.5 text-sm font-medium text-[#D6D4F2]/90 hover:text-white transition cursor-pointer"
            >
              Log in
            </button>
            <button
              onClick={() => handleNavigate('/register', 'register')}
              className="sb-btn-primary px-5 py-2 text-sm font-bold"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <button
          aria-label="Toggle navigation"
          onClick={() => setOpen(!open)}
          className="rounded-xl p-2 text-[#D6D4F2] hover:text-white hover:bg-[#A7A5F0]/12 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="border-t border-[#C9C7FF]/15 px-4 py-4 rounded-b-2xl bg-[#181433]/96 backdrop-blur-xl md:hidden">
          {user ? (
            <nav className="flex flex-col gap-1.5">
              <button
                onClick={() => { setActiveTab('jobs'); setOpen(false); }}
                className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                  activeTab === 'jobs' ? 'bg-[#A7A5F0]/18 text-white font-bold' : 'text-[#D6D4F2] hover:text-white hover:bg-[#A7A5F0]/10'
                }`}
              >
                Jobs
              </button>
              <button
                onClick={() => {
                  setActiveTab('home');
                  setTimeout(() => document.getElementById('how-it-works')?.scrollIntoView(), 0);
                  setOpen(false);
                }}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#D6D4F2] hover:text-white hover:bg-[#A7A5F0]/10"
              >
                How It Works
              </button>
              <button
                onClick={workspace}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#C9C7FF] hover:bg-[#A7A5F0]/15"
              >
                Open workspace
              </button>
              <button
                onClick={logout}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-rose-300 hover:bg-rose-500/15"
              >
                Log out
              </button>
            </nav>
          ) : (
            <nav className="flex flex-col gap-2">
              <button
                onClick={() => handleNavigate('/jobs', 'jobs')}
                className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                  activeTab === 'jobs' ? 'bg-[#A7A5F0]/18 text-white font-bold' : 'text-[#D6D4F2] hover:text-white hover:bg-[#A7A5F0]/10'
                }`}
              >
                Jobs
              </button>
              <button
                onClick={() => handleNavigate('/login', 'login')}
                className="rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#D6D4F2] hover:text-white hover:bg-[#A7A5F0]/10"
              >
                Log in
              </button>
              <button
                onClick={() => handleNavigate('/register', 'register')}
                className="sb-btn-primary justify-center px-4 py-2.5 text-sm font-bold mt-1"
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
