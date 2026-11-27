import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { useSignedIn } from '@/features/auth/AuthProvider';

// Answers collected across the onboarding screens; saved only at the last step.
export type Draft = {
  fullName: string;
  companyName: string;
  companyAddress: string;
};

type DraftContextValue = {
  draft: Draft;
  update: (changes: Partial<Draft>) => void;
};

const DraftContext = createContext<DraftContextValue | null>(null);

export function OnboardingDraftProvider({ children }: { children: ReactNode }) {
  const { profile } = useSignedIn();
  const [draft, setDraft] = useState<Draft>({
    fullName: profile?.full_name ?? '',
    companyName: '',
    companyAddress: '',
  });

  const value = useMemo<DraftContextValue>(
    () => ({ draft, update: (changes) => setDraft((current) => ({ ...current, ...changes })) }),
    [draft],
  );

  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
}

export function useOnboardingDraft() {
  const value = useContext(DraftContext);
  if (!value) throw new Error('useOnboardingDraft must be used inside OnboardingDraftProvider');
  return value;
}
