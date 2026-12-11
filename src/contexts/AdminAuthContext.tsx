import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export type AdminAuthStatus =
  | 'loading'
  | 'unconfigured'
  | 'unauthenticated'
  | 'unauthorized'
  | 'authorized';

interface AdminAuthContextValue {
  status: AdminAuthStatus;
  user: User | null;
  session: Session | null;
  errorMessage: string | null;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshAuthorization: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [status, setStatus] = useState<AdminAuthStatus>(
    isSupabaseConfigured ? 'loading' : 'unconfigured',
  );
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Authorization check via backend-enforced public.is_admin() + admin_users RLS
  const verifyAdminAuthorization = useCallback(async (currentSession: Session | null) => {
    if (!supabase || !isSupabaseConfigured) {
      setStatus('unconfigured');
      return;
    }

    if (!currentSession?.user) {
      setSession(null);
      setUser(null);
      setStatus('unauthenticated');
      return;
    }

    setSession(currentSession);
    setUser(currentSession.user);

    try {
      const { data: isAdmin, error: rpcError } = await supabase.rpc('is_admin');
      if (rpcError || isAdmin !== true) {
        setStatus('unauthorized');
        setErrorMessage(
          rpcError
            ? 'Unable to verify administrator permissions.'
            : 'This account is not authorized to access the CMS.',
        );
        return;
      }

      // Double-check admin_users row is readable under RLS
      const { data: adminRow, error: rowError } = await supabase
        .from('admin_users')
        .select('id, role')
        .eq('user_id', currentSession.user.id)
        .maybeSingle();

      if (rowError || !adminRow) {
        setStatus('unauthorized');
        setErrorMessage('Administrator record not found.');
        return;
      }

      setErrorMessage(null);
      setStatus('authorized');
    } catch {
      setStatus('unauthorized');
      setErrorMessage('Failed to verify administrator session.');
    }
  }, []);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setStatus('unconfigured');
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;
      if (error) {
        setStatus('unauthenticated');
        setErrorMessage('Your session expired. Please sign in again.');
        return;
      }
      verifyAdminAuthorization(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
        setErrorMessage(null);
        setStatus('unauthenticated');
        return;
      }
      verifyAdminAuthorization(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [verifyAdminAuthorization]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (!supabase || !isSupabaseConfigured) {
        return {
          ok: false,
          error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local.',
        };
      }

      setErrorMessage(null);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        return { ok: false, error: error.message };
      }

      await verifyAdminAuthorization(data.session);
      return { ok: true };
    },
    [verifyAdminAuthorization],
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setErrorMessage(null);
    setStatus('unauthenticated');
  }, []);

  const refreshAuthorization = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    await verifyAdminAuthorization(data.session);
  }, [verifyAdminAuthorization]);

  return (
    <AdminAuthContext.Provider
      value={{
        status,
        user,
        session,
        errorMessage,
        signIn,
        signOut,
        refreshAuthorization,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
