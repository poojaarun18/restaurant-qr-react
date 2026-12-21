import { useEffect, useState } from 'react';
import { Lock, Mail, KeyRound, Loader2, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiFetch } from '../api/client';
import { BrandLogo } from './BrandLogo';

const SITE_TOKEN_KEY = 'saffron_site_token';

export function SiteAuthGate({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(SITE_TOKEN_KEY) || '');
  const [verifying, setVerifying] = useState(Boolean(sessionStorage.getItem(SITE_TOKEN_KEY)));

  const [mode, setMode] = useState('login'); // 'login' | 'forgot' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!token) {
        setVerifying(false);
        return;
      }
      try {
        await apiFetch('/site-auth/me', { token });
      } catch {
        if (!active) return;
        sessionStorage.removeItem(SITE_TOKEN_KEY);
        setToken('');
      } finally {
        if (active) setVerifying(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch('/site-auth/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      sessionStorage.setItem(SITE_TOKEN_KEY, res.token);
      setToken(res.token);
      setPassword('');
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch('/site-auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      });
      setNotice(res.message || 'Verification code sent to your email.');
      setMode('reset');
    } catch (err) {
      setError(err.message || 'Could not send reset code.');
    } finally {
      setBusy(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch('/site-auth/reset-password', {
        method: 'POST',
        body: { code: code.trim(), newPassword },
      });
      setNotice(res.message || 'Password updated. Please sign in.');
      setCode('');
      setNewPassword('');
      setPassword('');
      setMode('login');
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setBusy(false);
    }
  }

  if (verifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] text-[#2C1D14]">
        <Loader2 className="h-8 w-8 animate-spin text-[#6E1D1B]" />
      </div>
    );
  }

  if (token) {
    return children;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-4 py-12 text-[#2C1D14]">
      <div className="w-full max-w-md rounded-3xl border border-[#DFD4C4] bg-white p-8 shadow-xl space-y-6">
        <div className="flex flex-col items-center text-center gap-2">
          <BrandLogo size={54} />
          <h1 className="font-['Playfair_Display'] text-3xl font-bold text-[#2C1D14]">
            Saffron &amp; Ember
          </h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8B5A2B]">
            {mode === 'login'
              ? 'Website Login Required'
              : mode === 'forgot'
                ? 'Forgot Password'
                : 'Reset Website Password'}
          </p>
        </div>

        {notice && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-700/30 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C4638]">
                Username / Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B5A2B]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="poojaarun18a@gmail.com"
                  className="glass-input w-full py-3 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C4638]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B5A2B]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="glass-input w-full py-3 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6E1D1B] py-3.5 text-sm font-bold text-[#FAF3E8] hover:bg-[#5A1614] disabled:opacity-60 transition-colors"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In to Website'}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setNotice(null);
                  setMode('forgot');
                }}
                className="text-xs font-bold text-[#8B5A2B] hover:text-[#6E1D1B] hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <p className="text-xs leading-relaxed text-[#5C4638]">
              Enter your registered website email. We will send a 6-digit verification code to your
              inbox to reset the password.
            </p>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C4638]">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B5A2B]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="poojaarun18a@gmail.com"
                  className="glass-input w-full py-3 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D9A441] py-3.5 text-sm font-bold text-[#2C1D14] hover:bg-[#C69232] disabled:opacity-60 transition-colors"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send Verification Code'}
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setNotice(null);
                setMode('login');
              }}
              className="flex w-full items-center justify-center gap-1.5 text-xs font-bold text-[#5C4638] hover:text-[#2C1D14]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C4638]">
                6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B5A2B]" />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  className="glass-input w-full py-3 pl-10 pr-4 text-center font-mono text-base tracking-[0.3em]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C4638]">
                New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B5A2B]" />
                <input
                  type="password"
                  required
                  minLength={4}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="glass-input w-full py-3 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6E1D1B] py-3.5 text-sm font-bold text-[#FAF3E8] hover:bg-[#5A1614] disabled:opacity-60 transition-colors"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Password'}
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setNotice(null);
                setMode('login');
              }}
              className="flex w-full items-center justify-center gap-1.5 text-xs font-bold text-[#5C4638] hover:text-[#2C1D14]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
