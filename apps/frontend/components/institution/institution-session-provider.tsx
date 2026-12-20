"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePollar } from "@pollar/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { InstitutionOnboardingProgress } from "@/lib/onboarding-steps";
import {
  openSession,
  toInstitutionAccount,
  toOnboardingProgress,
  type InstitutionAccount,
  type UserSession,
} from "@/lib/session";

export interface InstitutionSession {
  userId: string;
  progress: InstitutionOnboardingProgress;
}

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
  logout: () => void;
}

const InstitutionSessionContext =
  createContext<InstitutionSessionContextValue | null>(null);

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

  const institution = user?.institution ?? null;
  const account = useMemo<InstitutionAccount | null>(
    () => (institution ? toInstitutionAccount(institution) : null),
    [institution],
  );
  const session = useMemo<InstitutionSession | null>(
    () =>
      user && institution
        ? {
            userId: institution.id,
            progress: toOnboardingProgress(user, institution),
          }
        : null,
    [user, institution],
  );

  const ready =
    restored && (!isAuthenticated || query.isSuccess || query.isError);
  const error = isAuthenticated ? (query.error?.message ?? null) : null;

  const retry = useCallback(() => void refetch(), [refetch]);

  const setUser = useCallback(
    (next: UserSession) => queryClient.setQueryData(["session", pollarUserId], next),
    [queryClient, pollarUserId],
  );

  // Al salir se borra todo lo leído: la siguiente cuenta empieza de cero.
  const logout = useCallback(() => {
    void getClient()
      .logout()
      .finally(() => queryClient.clear());
  }, [getClient, queryClient]);

  const value = useMemo(
    () => ({
      ready,
      user,
      account,
      session,
      error,
      retry,
      setUser,
      logout,
    }),
    [
      ready,
      user,
      account,
      session,
      error,
      retry,
      setUser,
      logout,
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
