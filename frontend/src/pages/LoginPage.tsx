import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useRouter } from '../context/RouterContext.js';
import {
  Lock,
  Mail,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

interface LoginPageProps {
  onNavigateTab: (tab: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigateTab }) => {
  const { user, login } = useAuth();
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
      navigate('/candidate/dashboard');
    }
  };

  useEffect(() => {
    if (user) {
      redirectByRole(user);
    }
  }, [user]);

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

  return (
    <div className="max-w-md mx-auto py-12 px-4 space-y-6">
      <div className="cc-hero-surface p-8 space-y-6">
        {/* Subtle decorative halftone accent */}
        <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#A7A5F0]/22 blur-2xl" />

        <div className="relative z-10 text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-[#12111D]/70 border border-[#C9C7FF]/30 flex items-center justify-center mx-auto text-[#C9C7FF] shadow-[0_10px_24px_rgba(8,6,22,0.45)]">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">{t('nav_login')}</h2>
          <p className="text-xs text-[#E3E1F8]/85">Access your verified skill profile or employer dashboard.</p>
        </div>

        {error && (
          <div className="relative z-10 p-3 rounded-xl bg-rose-500/18 border border-rose-300/35 text-xs text-rose-100 flex items-center gap-2 backdrop-blur-sm">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleStandardLogin} className="relative z-10 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-white mb-1.5">Email Address</label>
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
            <label className="block font-bold text-white mb-1.5">Password</label>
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

          <button
            type="submit"
            disabled={loading}
            className="sb-btn-primary w-full py-3 text-sm font-bold flex items-center justify-center gap-2 mt-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In with Password'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative z-10 pt-3 border-t border-[#C9C7FF]/18 text-center text-[11px] text-[#E3E1F8]/85">
          Don't have an account?{' '}
          <button
            onClick={() => onNavigateTab('register')}
            className="text-white hover:text-[#C9C7FF] hover:underline font-bold cursor-pointer"
          >
            Sign Up here
          </button>
        </div>
      </div>
    </div>
  );
};


