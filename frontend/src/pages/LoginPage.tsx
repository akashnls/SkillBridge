import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useRouter } from '../context/RouterContext.js';
import {
  Lock,
  Mail,
  Fingerprint,
  ArrowRight,
  AlertCircle,
  Briefcase,
  User,
  ShieldCheck
} from 'lucide-react';

interface LoginPageProps {
  onNavigateTab: (tab: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigateTab }) => {
  const { login, loginBiometric } = useAuth();
  const { navigate } = useRouter();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectByRole = (user: any) => {
    if (!user) return;
    if (user.role === 'employer') {
      navigate('/recruiter/dashboard');
    } else if (user.role === 'admin') {
      navigate('/admin/dashboard');
    } else {
      onNavigateTab('candidate-dashboard');
      navigate('/candidate-dashboard');
    }
  };

  const handleStandardLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const loggedUser = await login(email, password);
      redirectByRole(loggedUser);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const loggedUser = await loginBiometric(email);
      redirectByRole(loggedUser);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Biometric authentication failed. Ensure biometrics are enabled on your profile.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="max-w-md mx-auto py-12 px-4 space-y-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl space-y-6 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto text-[#0B5CFF] shadow-xs">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">{t('nav_login')}</h2>
          <p className="text-xs text-slate-500">Access your verified skill profile or employer dashboard.</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleStandardLogin} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#F8FAFC] border border-slate-200 rounded-xl pl-9 pr-3 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0B5CFF] focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#0B5CFF] hover:bg-[#004CE6] text-white font-bold shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In with Password'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Biometric WebAuthn Button */}
        <div className="pt-2 border-t border-slate-100 text-center space-y-3">
          <button
            type="button"
            onClick={handleBiometricLogin}
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-50 text-emerald-800 hover:text-emerald-900 font-bold border border-slate-200 shadow-xs flex items-center justify-center gap-2 transition-all"
          >
            <Fingerprint className="w-4 h-4 text-emerald-600" />
            <span>{t('biometric_login_btn')}</span>
          </button>

          <p className="text-[11px] text-slate-500">
            Don't have an account?{' '}
            <button
              onClick={() => onNavigateTab('register')}
              className="text-[#0B5CFF] hover:underline font-bold"
            >
              Sign Up here
            </button>
          </p>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-2">
              Quick Demo Accounts
            </p>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => fillDemo('arjun@example.com', 'password123')}
                className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0B5CFF] font-semibold border border-blue-200 transition text-center"
              >
                Candidate
              </button>
              <button
                type="button"
                onClick={() => fillDemo('recruiter@techcorp.io', 'password123')}
                className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold border border-indigo-200 transition text-center"
              >
                Recruiter
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@skillbridge.org', 'admin123')}
                className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold border border-emerald-200 transition text-center"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
