import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useRouter } from '../context/RouterContext.js';
import { SupportedLanguage } from '../types/index.js';
import {
  User,
  Building2,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

interface RegisterPageProps {
  onNavigateTab: (tab: string) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigateTab }) => {
  const { user, register } = useAuth();
  const { navigate } = useRouter();
  const { t, languageNames } = useLanguage();

  const [role, setRole] = useState<'job_seeker' | 'employer'>('job_seeker');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLang, setPreferredLang] = useState<SupportedLanguage>('en');
  const [companyName, setCompanyName] = useState('');
  const [companyIndustry, setCompanyIndustry] = useState('Technology');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      if (user.role === 'employer') {
        navigate('/recruiter/dashboard');
      } else if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/candidate/dashboard');
      }
    }
  }, [user]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await register({
        name,
        email,
        password,
        role,
        preferred_language: preferredLang,
        company_name: role === 'employer' ? companyName : undefined,
        company_industry: role === 'employer' ? companyIndustry : undefined
      });
      if (role === 'employer') {
        navigate('/recruiter/dashboard');
      } else {
        navigate('/candidate/dashboard');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-10 px-4 space-y-6">
      <div className="cc-hero-surface p-8 space-y-6">
        <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#A7A5F0]/22 blur-2xl" />

        <div className="relative z-10 text-center space-y-2">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">{t('nav_register')}</h2>
          <p className="text-xs text-[#E3E1F8]/85">
            Join SkillBridge for verified skill matching and fair job opportunities.
          </p>
        </div>

        {error && (
          <div className="relative z-10 p-3 rounded-xl bg-rose-500/18 border border-rose-300/35 text-xs text-rose-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
            <span>{error}</span>
          </div>
        )}

        {/* Role Toggle */}
        <div className="relative z-10 space-y-2">
          <label className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#EAE8FF] text-center">
            Choose Your Account Type
          </label>
          <div className="grid grid-cols-2 gap-2 bg-[#141129]/75 p-1.5 rounded-full border border-[#C9C7FF]/20">
            <button
              type="button"
              onClick={() => setRole('job_seeker')}
              className={`py-2.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === 'job_seeker'
                  ? 'bg-[#A7A5F0] text-[#110E20] shadow-md'
                  : 'text-[#D6D4F2]/85 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Job Seeker</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('employer')}
              className={`py-2.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === 'employer'
                  ? 'bg-[#A7A5F0] text-[#110E20] shadow-md'
                  : 'text-[#D6D4F2]/85 hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Employer</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleRegister} className="relative z-10 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-white mb-1.5">Full Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Ramesh Chandra"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full rounded-xl px-3 py-2.5 text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-white mb-1.5">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A9A6CE] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full rounded-xl pl-9 pr-3 py-2.5 text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-white mb-1.5">Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A9A6CE] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-xl pl-9 pr-3 py-2.5 text-white"
              />
            </div>
          </div>

          {role === 'job_seeker' ? (
            <div>
              <label className="block font-bold text-white mb-1.5">Preferred Interface Language</label>
              <select
                value={preferredLang}
                onChange={e => setPreferredLang(e.target.value as SupportedLanguage)}
                className="w-full rounded-xl px-3 py-2.5 text-white"
              >
                {(Object.keys(languageNames) as SupportedLanguage[]).map(l => (
                  <option key={l} value={l}>
                    {languageNames[l].flag} {languageNames[l].native} ({languageNames[l].label})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <>
              <div>
                <label className="block font-bold text-white mb-1.5">Company / Organization Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CloudScale Innovations"
                  value={companyName}
                  onChange={e => setCompanyName(e.target.value)}
                  className="w-full rounded-xl px-3 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-white mb-1.5">Industry Sector</label>
                <input
                  type="text"
                  placeholder="e.g. Technology, Finance, Healthcare"
                  value={companyIndustry}
                  onChange={e => setCompanyIndustry(e.target.value)}
                  className="w-full rounded-xl px-3 py-2.5 text-white"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="sb-btn-primary w-full py-3 text-sm font-bold flex items-center justify-center gap-2 mt-2"
          >
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative z-10 pt-3 border-t border-[#C9C7FF]/18 text-center text-[11px] text-[#E3E1F8]/85">
          Already have an account?{' '}
          <button
            onClick={() => onNavigateTab('login')}
            className="text-white hover:text-[#C9C7FF] hover:underline font-bold cursor-pointer"
          >
            Log In here
          </button>
        </div>
      </div>
    </div>
  );
};


