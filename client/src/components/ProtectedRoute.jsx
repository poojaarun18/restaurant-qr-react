import { useState } from 'react';
import { Lock, Loader2, ChefHat, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Navbar } from './Navbar';

export function ProtectedRoute({ requiredRole = 'kitchen', children }) {
  const { token, role, verifying, login } = useAuth();
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const hasAccess =
    Boolean(token) &&
    (requiredRole === 'kitchen' ? role === 'kitchen' || role === 'admin' : role === 'admin');

  if (verifying) {
    return (
      <div className="min-h-screen text-zinc-100">
        <Navbar subtitle={requiredRole === 'admin' ? 'Admin Glass Console' : 'Kitchen Glass Display'} />
        <div className="flex h-[65vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-ember-500" />
        </div>
      </div>
    );
  }

  if (hasAccess) {
    return children;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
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

  const isAdmin = requiredRole === 'admin';

  return (
    <div className="min-h-screen text-zinc-100">
      <Navbar subtitle={isAdmin ? 'Admin Glass Console' : 'Kitchen Glass Display'} />

      <div className="relative mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-24">
        {/* Ambient glow behind glass login card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-ember-500/25 via-amber-400/20 to-emerald-500/15 blur-3xl"
        />

        <div className="glass-panel relative overflow-hidden p-7 sm:p-9">
          <div className="mb-6 flex items-center gap-3.5">
            <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-amber-400/30 bg-gradient-to-br from-ember-500/25 to-amber-500/10 p-3 text-amber-300 shadow-inner">
              {isAdmin ? <ShieldCheck className="h-7 w-7" /> : <ChefHat className="h-7 w-7" />}
            </div>
            <div>
              <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300/90">
                <Sparkles className="h-3 w-3" />
                Staff Access
              </div>
              <h1 className="text-xl font-extrabold text-white">
                {isAdmin ? 'Admin Glass Dashboard' : 'Kitchen Glass Dashboard'}
              </h1>
              <p className="text-xs text-zinc-400">
                Sign in with your {isAdmin ? 'admin' : 'kitchen'} password.
              </p>
            </div>
          </div>

          {role && !hasAccess && (
            <div className="mb-4 rounded-xl border border-amber-400/40 bg-amber-500/15 p-3 text-xs text-amber-200">
              Currently signed in as <strong>{role}</strong>. Please enter the{' '}
              <strong>{requiredRole}</strong> password to continue.
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="staff-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400"
              >
                {isAdmin ? 'Admin Password' : 'Kitchen Password'}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="staff-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter staff password..."
                  className="glass-input w-full py-3 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-ember-500 to-amber-500 py-3.5 text-sm font-bold text-white shadow-xl shadow-ember-500/25 hover:from-ember-600 hover:to-amber-600 transition-all disabled:opacity-60"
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
          </form>
        </div>
      </div>
    </div>
  );
}
