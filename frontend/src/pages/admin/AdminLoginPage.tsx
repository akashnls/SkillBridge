import React, { useState } from 'react';
import { 
  Shield, 
  Lock, 
  Mail, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  KeyRound,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from '../../context/RouterContext';

export const AdminLoginPage: React.FC = () => {
  const { login } = useAuth();
  const { navigate } = useRouter();

  const [email, setEmail] = useState('admin@skillbridge.org');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await login(email, password);
      if (!user || user.role !== 'admin') {
        setError('Unauthorized: This portal is strictly restricted to Platform Administrators.');
        return;
      }
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid administrator credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoAdmin = () => {
    setEmail('admin@skillbridge.org');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen bg-[#110E20] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans px-4">
      {/* Background ambient indigo lighting */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#5A51A2]/25 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#3E3786]/25 rounded-full blur-3xl pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#A7A5F0] via-[#5A51A2] to-[#26215E] border border-[#C9C7FF]/35 flex items-center justify-center text-white shadow-[0_14px_32px_rgba(8,6,24,0.5)]">
            <Shield className="w-7 h-7" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-2xl font-extrabold text-white tracking-tight">
          SkillBridge Governance Console
        </h2>
        <p className="mt-1.5 text-center text-xs text-[#A9A6CE]">
          Strictly authorized personnel only. All access is cryptographically audited.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="cc-hero-surface py-8 px-6 sm:px-10 space-y-6">
          {error && (
            <div className="relative z-10 p-3.5 rounded-xl bg-rose-500/18 border border-rose-300/35 text-rose-100 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          <form className="relative z-10 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-bold text-[#EAE8FF] uppercase tracking-[0.12em] mb-1.5">
                Admin Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#A9A6CE] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-white text-sm"
                  placeholder="admin@skillbridge.org"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#EAE8FF] uppercase tracking-[0.12em] mb-1.5">
                Security Passphrase
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A9A6CE] absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl text-white text-sm"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="sb-btn-primary w-full mt-2 py-3 px-4 text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Authenticate Session</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="relative z-10 pt-4 border-t border-[#C9C7FF]/18">
            <button
              type="button"
              onClick={handleQuickDemoAdmin}
              className="sb-btn-secondary w-full py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#C9C7FF]" />
              Fill Platform Admin Demo Account
            </button>
          </div>

          <div className="relative z-10 text-center pt-1">
            <button
              onClick={() => navigate('/')}
              className="text-[11px] text-[#E3E1F8]/80 hover:text-white transition cursor-pointer"
            >
              Return to Public Platform
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminLoginPage;


