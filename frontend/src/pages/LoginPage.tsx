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
      <div className="bg-[#16181A] border border-white/[0.08] rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 bg-radial from-[#B6FF3B]/10 to-transparent blur-2xl" />

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#B6FF3B]/10 border border-[#B6FF3B]/30 flex items-center justify-center mx-auto text-[#B6FF3B] shadow-[0_0_15px_rgba(182,255,59,0.2)]">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">{t('nav_login')}</h2>
          <p className="text-xs text-[#9CA3A1]">Access your verified skill profile or employer dashboard.</p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleStandardLogin} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-white mb-1.5">Email Address</label>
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
            <label className="block font-bold text-white mb-1.5">Password</label>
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

          <button
            type="submit"
            disabled={loading}
            className="sb-btn-primary w-full py-3 text-sm font-bold shadow-[0_0_20px_rgba(182,255,59,0.35)] flex items-center justify-center gap-2"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In with Password'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-2 border-t border-white/[0.08] text-center text-[11px] text-[#9CA3A1]">
          Don't have an account?{' '}
          <button
            onClick={() => onNavigateTab('register')}
            className="text-[#B6FF3B] hover:underline font-bold"
          >
            Sign Up here
          </button>
        </div>
      </div>
    </div>
  );
};


