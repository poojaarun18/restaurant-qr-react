import { useState } from 'react';
import {
  Lock,
  Mail,
  KeyRound,
  Loader2,
  ChefHat,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Navbar } from './Navbar';

export function ProtectedRoute({ requiredRole = 'kitchen', children }) {
  const { token, role, verifying, login } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'forgot' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const hasAccess =
    Boolean(token) &&
    (requiredRole === 'kitchen' ? role === 'kitchen' || role === 'admin' : role === 'admin');

  if (verifying) {
    return (
      <div className="min-h-screen text-[#2C1D14]">
        <Navbar subtitle={requiredRole === 'admin' ? 'Admin Console' : 'Kitchen Display'} />
        <div className="flex h-[65vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#6E1D1B]" />
        </div>
      </div>
    );
  }

  if (hasAccess) {
    return children;
  }

  const isAdmin = requiredRole === 'admin';

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await login(requiredRole, password);
      setPassword('');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSendOtp(e) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await apiFetch('/site-auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      });
      setNotice(res.message || 'A 6-digit verification code has been sent to your email.');
      setMode('reset');
    } catch (err) {
      setError(err.message || 'Could not send verification code.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      const res = await apiFetch('/site-auth/reset-password', {
        method: 'POST',
        body: { code: code.trim(), newPassword },
      });
      setNotice(res.message || 'Password updated successfully. Please sign in.');
      setCode('');
      setNewPassword('');
      setPassword('');
      setMode('login');
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen text-[#2C1D14]">
      <Navbar subtitle={isAdmin ? 'Admin Console' : 'Kitchen Display'} />

      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-20">
        <div className="glass-panel p-7 sm:p-9 space-y-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DFD4C4] bg-white text-[#6E1D1B]">
              {isAdmin ? <ShieldCheck className="h-6 w-6" /> : <ChefHat className="h-6 w-6" />}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#2C1D14]">
                {isAdmin
                  ? mode === 'login'
                    ? 'Admin Login'
                    : mode === 'forgot'
                      ? 'Forgot Password'
                      : 'Reset Admin Password'
                  : 'Kitchen Dashboard Login'}
              </h1>
              <p className="text-xs text-[#5C4638]">
                {isAdmin
                  ? 'Sign in with your admin username and password.'
                  : 'Enter your kitchen password to continue.'}
              </p>
            </div>
          </div>

          {role && !hasAccess && (
            <div className="rounded-xl border border-amber-600/35 bg-amber-50 p-3 text-xs text-amber-800">
              Currently signed in as <strong>{role}</strong>. Please enter the{' '}
              <strong>{requiredRole}</strong> password to continue.
            </div>
          )}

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
            <form onSubmit={handleSubmit} className="space-y-4">
              {isAdmin && (
                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5C4638]"
                  >
                    Username / Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B5A2B]" />
                    <input
                      id="admin-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="poojaarun18a@gmail.com"
                      className="glass-input w-full py-3 pl-10 pr-4 text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="staff-password"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5C4638]"
                >
                  {isAdmin ? 'Admin Password' : 'Kitchen Password'}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B5A2B]" />
                  <input
                    id="staff-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password..."
                    className="glass-input w-full py-3 pl-10 pr-4 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6E1D1B] py-3.5 text-sm font-bold text-[#FAF3E8] hover:bg-[#5A1614] transition-colors disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Unlocking Dashboard...
                  </>
                ) : (
                  `Unlock ${isAdmin ? 'Admin Dashboard' : 'Kitchen Dashboard'}`
                )}
              </button>

              {isAdmin && (
                <div className="text-center pt-1">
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
              )}
            </form>
          )}

          {isAdmin && mode === 'forgot' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <p className="text-xs leading-relaxed text-[#5C4638]">
                Enter your registered admin email. We will send a 6-digit verification code to your
                inbox.
              </p>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5C4638]">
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
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D9A441] py-3.5 text-sm font-bold text-[#2C1D14] hover:bg-[#C69232] disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send Verification Code'}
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
                Back to Admin Login
              </button>
            </form>
          )}

          {isAdmin && mode === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5C4638]">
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
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5C4638]">
                  New Admin Password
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
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6E1D1B] py-3.5 text-sm font-bold text-[#FAF3E8] hover:bg-[#5A1614] disabled:opacity-60"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Update Admin Password'}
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
                Back to Admin Login
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
