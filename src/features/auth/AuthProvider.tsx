import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { fetchMembership, type Membership } from '@/features/company/api';
import { fetchProfile, type Profile } from '@/features/profile/api';
import { isLanguage, setLanguage } from '@/lib/i18n';
import { supabase } from '@/lib/supabase';

type Account = { profile: Profile | null; membership: Membership | null };

export type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'error' }
  | { status: 'signedIn'; userId: string; profile: Profile | null; membership: Membership | null };

type AuthContextValue = AuthState & {
  /** Reloads profile and membership (e.g. after creating the company). Throws if it fails. */
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // undefined = session not read yet, null = signed out.
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  // Profile + membership, remembered together with the user they belong to.
  const [loaded, setLoaded] = useState<{ userId: string; account: Account | 'error' } | null>(null);
  const currentUserId = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const latestLoad = useRef(0);
  const load = useCallback(async (id: string) => {
    const request = ++latestLoad.current;
    // Outdated: the user changed, or a newer load started (a slow answer must not undo newer data).
    const outdated = () => currentUserId.current !== id || request !== latestLoad.current;
    try {
      const [profile, membership] = await Promise.all([fetchProfile(id), fetchMembership(id)]);
      if (outdated()) return;
      if (profile && isLanguage(profile.language)) await setLanguage(profile.language);
      setLoaded({ userId: id, account: { profile, membership } });
    } catch (error) {
      if (outdated()) return;
      // A failed reload keeps what was already loaded; only a failed first load is an error screen.
      setLoaded((previous) =>
        previous?.userId === id && previous.account !== 'error'
          ? previous
          : { userId: id, account: 'error' },
      );
      throw error;
    }
  }, []);

  useEffect(() => {
    currentUserId.current = userId;
    if (userId) load(userId).catch(() => {}); // shown by the error screen
  }, [userId, load]);

  const refresh = useCallback(async () => {
    if (currentUserId.current) await load(currentUserId.current);
  }, [load]);

  const value = useMemo<AuthContextValue>(() => {
    if (userId === undefined) return { status: 'loading', refresh };
    if (userId === null) return { status: 'signedOut', refresh };
    if (!loaded || loaded.userId !== userId) return { status: 'loading', refresh };
    if (loaded.account === 'error') return { status: 'error', refresh };
    return { status: 'signedIn', userId, ...loaded.account, refresh };
  }, [userId, loaded, refresh]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}

/** For screens in the app area, where the user always has a company. */
export function useCompanyId() {
  const { membership } = useSignedIn();
  if (!membership) throw new Error('useCompanyId used without a company');
  return membership.company_id;
}

/** For screens that are only reachable when signed in. */
export function useSignedIn() {
  const auth = useAuth();
  if (auth.status !== 'signedIn') throw new Error('useSignedIn used while not signed in');
  return auth;
}
