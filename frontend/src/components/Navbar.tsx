import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { SupportedLanguage } from '../types/index.js';
import {
  Briefcase,
  Award,
  Compass,
  Mic,
  FolderGit2,
  LayoutDashboard,
  ShieldCheck,
  Languages,
  LogOut,
  Fingerprint,
  CheckCircle2,
  ChevronDown,
  User
} from 'lucide-react';

import { SkillBridgeLogo } from './SkillBridgeLogo.js';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, logout, registerBiometric } = useAuth();
  const { language, setLanguage, t, languageNames } = useLanguage();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [bioToast, setBioToast] = useState<string | null>(null);

  const handleBiometricEnable = async () => {
    try {
      const msg = await registerBiometric();
      setBioToast(msg);
      setTimeout(() => setBioToast(null), 4000);
    } catch (e: any) {
      setBioToast(e.message || 'Failed');
      setTimeout(() => setBioToast(null), 4000);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      {bioToast && (
        <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-700 text-xs px-4 py-2 text-center flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{bioToast}</span>
        </div>
      )}

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo - Unique Rounded Top-Left */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab('home')}>
            <SkillBridgeLogo size="md" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl tracking-tight text-slate-900">
                  {t('app_name')}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium hidden sm:block">Skill-First Hiring Platform</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-1.5">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'home'
                  ? 'bg-blue-50 text-[#0B5CFF] font-semibold border border-blue-200/80 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {t('nav_home')}
            </button>

            <button
              onClick={() => setActiveTab('jobs')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'jobs'
                  ? 'bg-blue-50 text-[#0B5CFF] font-semibold border border-blue-200/80 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-4 h-4 text-[#0B5CFF]" />
              <span>{t('nav_jobs')}</span>
            </button>

            {(!user || user.role === 'job_seeker') && (
              <>
                <button
                  onClick={() => setActiveTab('assessments')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'assessments'
                      ? 'bg-blue-50 text-[#0B5CFF] font-semibold border border-blue-200/80 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>{t('nav_assessments')}</span>
                </button>

                <button
                  onClick={() => setActiveTab('roadmap')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'roadmap'
                      ? 'bg-blue-50 text-[#0B5CFF] font-semibold border border-blue-200/80 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Compass className="w-4 h-4 text-emerald-600" />
                  <span>{t('nav_roadmap')}</span>
                </button>

                <button
                  onClick={() => setActiveTab('interview')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'interview'
                      ? 'bg-blue-50 text-[#0B5CFF] font-semibold border border-blue-200/80 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Mic className="w-4 h-4 text-rose-500" />
                  <span>{t('nav_interview')}</span>
                </button>

                <button
                  onClick={() => setActiveTab('portfolio')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'portfolio'
                      ? 'bg-blue-50 text-[#0B5CFF] font-semibold border border-blue-200/80 shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <FolderGit2 className="w-4 h-4 text-cyan-600" />
                  <span>{t('nav_portfolio')}</span>
                </button>
              </>
            )}

            {user && user.role === 'job_seeker' && (
              <button
                onClick={() => {
                  window.history.pushState(null, '', '/candidate/dashboard');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all bg-teal-50 text-teal-700 border border-teal-200 shadow-xs hover:bg-teal-100 cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4 text-teal-600" />
                <span>Candidate Portal</span>
              </button>
            )}

            {user && (user.role === 'employer' || user.role === 'admin') && (
              <button
                onClick={() => {
                  window.history.pushState(null, '', '/recruiter/dashboard');
                  setActiveTab('employer');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-all bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs hover:bg-indigo-100"
              >
                <LayoutDashboard className="w-4 h-4 text-indigo-600" />
                <span>Recruiter Workspace</span>
              </button>
            )}
          </nav>

          {/* Right Actions: Language Switcher & Profile */}
          <div className="flex items-center gap-2.5">
            {/* Regional Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold border border-slate-200 shadow-xs transition-all"
              >
                <Languages className="w-3.5 h-3.5 text-[#0B5CFF]" />
                <span>{languageNames[language].native}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    Choose Language
                  </div>
                  {(Object.keys(languageNames) as SupportedLanguage[]).map(langKey => (
                    <button
                      key={langKey}
                      onClick={() => {
                        setLanguage(langKey);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors ${
                        language === langKey ? 'text-[#0B5CFF] font-bold bg-blue-50/60' : 'text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span>{languageNames[langKey].flag}</span>
                        <span>{languageNames[langKey].native}</span>
                      </div>
                      <span className="text-[10px] text-slate-400">{languageNames[langKey].label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Session / Login Button */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1 pr-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition-all"
                >
                  <img
                    src={user.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=' + user.name}
                    alt={user.name}
                    className="w-7 h-7 rounded-full bg-slate-100 ring-1 ring-blue-500/30 object-cover"
                  />
                  <div className="text-left hidden sm:block">
                    <p className="text-xs font-semibold text-slate-900 leading-tight">{user.name.split(' ')[0]}</p>
                    <p className="text-[10px] text-slate-500 capitalize">{user.role.replace('_', ' ')}</p>
                  </div>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-[#0B5CFF] border border-blue-200">
                          {user.role === 'job_seeker' ? 'Candidate' : user.role === 'employer' ? 'Recruiter' : 'Admin'}
                        </span>
                        {user.biometric_enabled ? (
                          <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-medium">
                            <Fingerprint className="w-3 h-3" /> Biometrics Active
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="py-1">
                      {!user.biometric_enabled && (
                        <button
                          onClick={() => {
                            handleBiometricEnable();
                            setUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-[#0B5CFF] hover:bg-blue-50 flex items-center gap-2"
                        >
                          <Fingerprint className="w-4 h-4 text-[#0B5CFF]" />
                          <span>{t('biometric_register_btn')}</span>
                        </button>
                      )}

                      {user.role === 'job_seeker' && (
                        <button
                          onClick={() => {
                            window.history.pushState(null, '', '/candidate/dashboard');
                            window.dispatchEvent(new PopStateEvent('popstate'));
                            setUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-teal-700 hover:bg-teal-50 flex items-center gap-2 font-medium cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-teal-600" />
                          <span>Candidate Portal</span>
                        </button>
                      )}

                      {(user.role === 'employer' || user.role === 'admin') && (
                        <button
                          onClick={() => {
                            window.history.pushState(null, '', '/recruiter/dashboard');
                            setActiveTab('employer');
                            setUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-indigo-700 hover:bg-indigo-50 flex items-center gap-2 font-medium"
                        >
                          <LayoutDashboard className="w-4 h-4 text-indigo-600" />
                          <span>Recruiter Workspace</span>
                        </button>
                      )}

                      {user.role === 'admin' && (
                        <button
                          onClick={() => {
                            window.history.pushState(null, '', '/admin/dashboard');
                            setActiveTab('admin');
                            setUserMenuOpen(false);
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-emerald-700 hover:bg-emerald-50 flex items-center gap-2 font-medium"
                        >
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          <span>Admin Console</span>
                        </button>
                      )}

                      <button
                        onClick={() => {
                          logout();
                          setUserMenuOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t('nav_logout')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('register')}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-bold transition-all shadow-xs"
                >
                  {t('nav_register')}
                </button>
                <button
                  onClick={() => setActiveTab('login')}
                  className="px-4 py-2 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all"
                >
                  {t('nav_login')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
