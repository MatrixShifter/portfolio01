import React, { useState } from 'react';
import { Lock, LogOut, ShieldAlert, ArrowLeft, Database } from 'lucide-react';
import { useAdminAuth } from '../contexts/AdminAuthContext';

interface AdminLoginProps {
  onExitAdmin: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onExitAdmin }) => {
  const { status, user, errorMessage, signIn, signOut } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!email.trim() || !password) {
      setLocalError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);

    if (!result.ok && result.error) {
      setLocalError(result.error);
    }
  };

  if (status === 'unconfigured') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b] px-4 text-zinc-100">
        <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-7 shadow-2xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400">
            <Database size={20} />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-white">
            Supabase Configuration Required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Admin authentication requires a live Supabase project. Create{' '}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-200">
              .env.local
            </code>{' '}
            with{' '}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-200">
              VITE_SUPABASE_URL
            </code>{' '}
            and{' '}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-200">
              VITE_SUPABASE_ANON_KEY
            </code>
            , then apply the Phase 2 migrations and provision an admin user.
          </p>
          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
          >
            <ArrowLeft size={15} />
            <span>Back to Portfolio</span>
          </button>
        </div>
      </div>
    );
  }

  if (status === 'unauthorized') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b] px-4 text-zinc-100">
        <div className="w-full max-w-md rounded-2xl border border-red-900/50 bg-zinc-950 p-7 shadow-2xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400">
            <ShieldAlert size={20} />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-white">
            Unauthorized Access
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            Signed in as{' '}
            <span className="font-medium text-zinc-200">{user?.email}</span>,
            but this account is not registered in{' '}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 text-zinc-200">
              public.admin_users
            </code>
            .
          </p>
          {errorMessage && (
            <p className="mt-2 text-xs text-red-400">{errorMessage}</p>
          )}
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={signOut}
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              <ArrowLeft size={15} />
              <span>Back to Portfolio</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09090b] px-4 text-zinc-100">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-7 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-white">
              <Lock size={18} />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-white">
                Portfolio CMS
              </h1>
              <p className="text-xs text-zinc-400">Private Administrator Access</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onExitAdmin}
            className="text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            View Site
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-500 focus:outline-none"
            />
          </div>

          {(localError || errorMessage) && (
            <div
              role="alert"
              className="rounded-lg border border-red-900/60 bg-red-950/40 px-3.5 py-2.5 text-xs text-red-300"
            >
              {localError || errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};
