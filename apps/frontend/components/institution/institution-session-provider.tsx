"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  clearInstitutionSession,
  createSessionForAccount,
  findMockInstitution,
  getInstitutionSessionSnapshot,
  getMockInstitutionById,
  subscribeInstitutionSession,
  writeInstitutionSession,
  type InstitutionOnboardingProgress,
  type InstitutionSession,
  type MockInstitutionAccount,
} from "@/lib/mock-session";

interface InstitutionSessionContextValue {
  ready: boolean;
  account: MockInstitutionAccount | null;
  session: InstitutionSession | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  updateProgress: (patch: Partial<InstitutionOnboardingProgress>) => void;
}

const InstitutionSessionContext =
  createContext<InstitutionSessionContextValue | null>(null);

function parseSession(raw: string | null): InstitutionSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as InstitutionSession;
    if (!parsed.userId || !getMockInstitutionById(parsed.userId)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function InstitutionSessionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const raw = useSyncExternalStore(
    subscribeInstitutionSession,
    getInstitutionSessionSnapshot,
    () => null,
  );
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const session = parseSession(raw);
  const account = session ? (getMockInstitutionById(session.userId) ?? null) : null;

  const login = useCallback((email: string, password: string) => {
    const nextAccount = findMockInstitution(email, password);
    if (!nextAccount) return false;
    writeInstitutionSession(createSessionForAccount(nextAccount));
    return true;
  }, []);

  const logout = useCallback(() => {
    clearInstitutionSession();
  }, []);

  const updateProgress = useCallback(
    (patch: Partial<InstitutionOnboardingProgress>) => {
      if (!session) return;
      writeInstitutionSession({
        ...session,
        progress: { ...session.progress, ...patch },
      });
    },
    [session],
  );

  const value = useMemo(
    () => ({
      ready,
      account,
      session,
      login,
      logout,
      updateProgress,
    }),
    [ready, account, session, login, logout, updateProgress],
  );

  return (
    <InstitutionSessionContext.Provider value={value}>
      {children}
    </InstitutionSessionContext.Provider>
  );
}

export function useInstitutionSession() {
  const context = useContext(InstitutionSessionContext);
  if (!context) {
    throw new Error("useInstitutionSession must be used within InstitutionSessionProvider");
  }
  return context;
}
