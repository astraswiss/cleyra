import { Redirect, type Href } from 'expo-router';
import type { ReactNode } from 'react';

import { LoadingView } from '@/components/LoadingView';
import { useAuth, type AuthState } from '@/features/auth/AuthProvider';
import { StartupError } from '@/features/auth/StartupError';

export type Area = 'auth' | 'onboarding' | 'app';

const areaStart: Record<Area, Href> = {
  auth: '/login',
  onboarding: '/welcome',
  app: '/' as Href,
};

// THE redirect rules of the app, in one place:
// not signed in -> auth; signed in without a company -> onboarding; with a company -> app.
export function areaFor(state: AuthState): Area | null {
  if (state.status === 'signedOut') return 'auth';
  if (state.status === 'signedIn') return state.membership ? 'app' : 'onboarding';
  return null; // still loading, or loading failed
}

// Wraps each route group: renders it only for the right users, otherwise redirects.
export function AuthGate({ area, children }: { area: Area; children: ReactNode }) {
  const auth = useAuth();
  if (auth.status === 'loading') return <LoadingView />;
  if (auth.status === 'error') return <StartupError />;

  const target = areaFor(auth);
  if (target && target !== area) return <Redirect href={areaStart[target]} />;
  return children;
}
