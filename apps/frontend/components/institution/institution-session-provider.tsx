"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePollar } from "@pollar/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  clearInstitutionSession,
  createSessionForAccount,
  getInstitutionSessionSnapshot,
  getMockInstitutionById,
  subscribeInstitutionSession,
  writeInstitutionSession,
  type InstitutionOnboardingProgress,
  type InstitutionSession,
  type MockInstitutionAccount,
} from "@/lib/mock-session";
import {
  openSession,
  toInstitutionAccount,
  toOnboardingProgress,
  type InstitutionAccount,
  type UserSession,
} from "@/lib/session";

export const DEMO_ACCOUNTS_ENABLED =
  process.env.NEXT_PUBLIC_DEMO_ACCOUNTS === "true";

interface InstitutionSessionContextValue {
  /** Ya se sabe si hay sesión o no. */
  ready: boolean;
  /** Persona que inició sesión con Pollar: donante, organización o equipo de Renova. */
  user: UserSession | null;
  /** Su organización, si tiene una. */
  account: InstitutionAccount | null;
  session: InstitutionSession | null;
  /** Pollar aceptó la sesión, pero el backend de Renova no respondió. */
  error: string | null;
  retry: () => void;
  setUser: (user: UserSession) => void;
  loginDemo: (account: MockInstitutionAccount) => void;
  logout: () => void;
  updateProgress: (patch: Partial<InstitutionOnboardingProgress>) => void;
}

const InstitutionSessionContext =
  createContext<InstitutionSessionContextValue | null>(null);

function parseSession(raw: string | null): InstitutionSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as InstitutionSession;
    return parsed.userId && parsed.progress ? parsed : null;
  } catch {
    return null;
  }
}

/** Une el avance guardado en Renova con el que todavía vive en el navegador. */
function mergeProgress(
  saved: InstitutionOnboardingProgress,
  local?: InstitutionOnboardingProgress,
): InstitutionOnboardingProgress {
  return {
    financePassed: saved.financePassed || Boolean(local?.financePassed),
    strengtheningCompleted:
      saved.strengtheningCompleted || Boolean(local?.strengtheningCompleted),
    sealSubmitted: saved.sealSubmitted || Boolean(local?.sealSubmitted),
  };
}

export function InstitutionSessionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const queryClient = useQueryClient();
  const {
    getClient,
    isAuthenticated,
    verified,
    wallet,
  } = usePollar();
  const [restored, setRestored] = useState(false);

  // Pollar recupera la sesión guardada de forma asíncrona al abrir la página.
  useEffect(() => {
    let active = true;
    void getClient()
      .ready()
      .catch(() => undefined)
      .then(() => {
        if (active) setRestored(true);
      });
    return () => {
      active = false;
    };
  }, [getClient]);

  // La clave incluye a la persona: otra cuenta nunca ve los datos de la anterior.
  const auth = getClient().getAuthState();
  const pollarUserId =
    auth.step === "authenticated" ? auth.session.userId : null;
  const query = useQuery({
    queryKey: ["session", pollarUserId],
    queryFn: () => openSession(getClient()),
    enabled: isAuthenticated && verified,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1,
    refetchOnWindowFocus: false,
  });
  const { refetch } = query;
  const user = isAuthenticated ? (query.data ?? null) : null;

  // La wallet puede quedar lista después del login: se guarda en cuanto aparece.
  const walletPending =
    user !== null && user.wallet === null && Boolean(wallet?.address);
  useEffect(() => {
    if (walletPending) void refetch();
  }, [walletPending, refetch]);

  const raw = useSyncExternalStore(
    subscribeInstitutionSession,
    getInstitutionSessionSnapshot,
    () => null,
  );
  const local = useMemo(() => parseSession(raw), [raw]);
  const demoAccount =
    DEMO_ACCOUNTS_ENABLED && !isAuthenticated && local
      ? (getMockInstitutionById(local.userId) ?? null)
      : null;

  const institution = user?.institution ?? null;
  const account = useMemo<InstitutionAccount | null>(
    () => (institution ? toInstitutionAccount(institution) : demoAccount),
    [institution, demoAccount],
  );
  const session = useMemo<InstitutionSession | null>(() => {
    if (!institution) return demoAccount ? local : null;
    return {
      userId: institution.id,
      progress: mergeProgress(
        toOnboardingProgress(institution),
        local?.userId === institution.id ? local.progress : undefined,
      ),
    };
  }, [institution, demoAccount, local]);

  const ready =
    restored && (!isAuthenticated || query.isSuccess || query.isError);
  const error = isAuthenticated ? (query.error?.message ?? null) : null;

  const retry = useCallback(() => void refetch(), [refetch]);

  const setUser = useCallback(
    (next: UserSession) => queryClient.setQueryData(["session", pollarUserId], next),
    [queryClient, pollarUserId],
  );

  const loginDemo = useCallback((demo: MockInstitutionAccount) => {
    writeInstitutionSession(createSessionForAccount(demo));
  }, []);

  const logout = useCallback(() => {
    clearInstitutionSession();
    void getClient()
      .logout()
      .finally(() => queryClient.removeQueries({ queryKey: ["session"] }));
  }, [getClient, queryClient]);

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
      user,
      account,
      session,
      error,
      retry,
      setUser,
      loginDemo,
      logout,
      updateProgress,
    }),
    [
      ready,
      user,
      account,
      session,
      error,
      retry,
      setUser,
      loginDemo,
      logout,
      updateProgress,
    ],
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
