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
      <div className="bg-[#16181A] border border-white/[0.08] rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 bg-radial from-[#B6FF3B]/10 to-transparent blur-2xl" />

        <div className="text-center space-y-2">
          <h2 className="text-2xl font-extrabold text-white">{t('nav_register')}</h2>
          <p className="text-xs text-[#9CA3A1]">
            Join SkillBridge for verified skill matching and fair job opportunities.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Role Toggle */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9CA3A1] text-center">
            Choose Your Account Type
          </label>
          <div className="grid grid-cols-2 gap-2 bg-[#111312] p-1.5 rounded-2xl border border-white/10">
            <button
              type="button"
              onClick={() => setRole('job_seeker')}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                role === 'job_seeker'
                  ? 'bg-[#B6FF3B] text-[#0B0D0C] shadow-[0_0_12px_rgba(182,255,59,0.3)] font-bold'
                  : 'text-[#9CA3A1] hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Job Seeker</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('employer')}
              className={`py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                role === 'employer'
                  ? 'bg-[#B6FF3B] text-[#0B0D0C] shadow-[0_0_12px_rgba(182,255,59,0.3)] font-bold'
                  : 'text-[#9CA3A1] hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Employer</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-white mb-1.5">Full Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Ramesh Chandra"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-[#111312] border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-[#6B7280] focus:outline-none focus:border-[#B6FF3B]"
            />
          </div>

          <div>
            <label className="block font-bold text-white mb-1.5">Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#9CA3A1] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-[#111312] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-[#6B7280] focus:outline-none focus:border-[#B6FF3B]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-white mb-1.5">Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#9CA3A1] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#111312] border border-white/10 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-[#6B7280] focus:outline-none focus:border-[#B6FF3B]"
              />
            </div>
          </div>

          {role === 'job_seeker' ? (
            <div>
              <label className="block font-bold text-white mb-1.5">Preferred Interface Language</label>
              <select
                value={preferredLang}
                onChange={e => setPreferredLang(e.target.value as SupportedLanguage)}
                className="w-full bg-[#111312] border border-white/10 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-[#B6FF3B]"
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
                  className="w-full bg-[#111312] border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-[#6B7280] focus:outline-none focus:border-[#B6FF3B]"
                />
              </div>

              <div>
                <label className="block font-bold text-white mb-1.5">Industry Sector</label>
                <input
                  type="text"
                  placeholder="e.g. Technology, Finance, Healthcare"
                  value={companyIndustry}
                  onChange={e => setCompanyIndustry(e.target.value)}
                  className="w-full bg-[#111312] border border-white/10 rounded-xl px-3 py-2.5 text-white placeholder-[#6B7280] focus:outline-none focus:border-[#B6FF3B]"
                />
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="sb-btn-primary w-full py-3 text-sm font-bold shadow-[0_0_20px_rgba(182,255,59,0.35)] flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-white/[0.08] text-center text-[11px] text-[#9CA3A1]">
          Already have an account?{' '}
          <button
            onClick={() => onNavigateTab('login')}
            className="text-[#B6FF3B] hover:underline font-bold"
          >
            Log In here
          </button>
        </div>
      </div>
    </div>
  );
};


