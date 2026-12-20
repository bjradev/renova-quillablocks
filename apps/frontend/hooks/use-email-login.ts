"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuthState } from "@pollar/core";
import { usePollar } from "@pollar/react";

const ERROR_MESSAGE: Partial<Record<string, string>> = {
  EMAIL_CODE_INVALID: "El código no es correcto. Revísalo e inténtalo de nuevo.",
  EMAIL_CODE_EXPIRED: "El código venció. Pide uno nuevo.",
  EMAIL_SEND_FAILED: "No pudimos enviar el código. Revisa el correo.",
  LOGIN_TIMEOUT: "Pasó mucho tiempo. Vuelve a intentarlo.",
};

const SENDING_STEPS: AuthState["step"][] = [
  "creating_session",
  "entering_email",
  "sending_email",
];
const CODE_STEPS: AuthState["step"][] = [
  "entering_code",
  "verifying_email_code",
  "authenticating",
  "authenticated",
];

/** Inicio de sesión con un código enviado al correo. Pollar crea la wallet la primera vez. */
export function useEmailLogin() {
  const { getClient } = usePollar();
  const [auth, setAuth] = useState<AuthState>({ step: "idle" });
  const [started, setStarted] = useState(false);

  useEffect(() => getClient().onAuthStateChange(setAuth), [getClient]);

  const start = useCallback(
    (email: string) => {
      setStarted(true);
      getClient().login({ provider: "email", email });
    },
    [getClient],
  );
  const verify = useCallback(
    (code: string) => getClient().verifyEmailCode(code),
    [getClient],
  );
  const cancel = useCallback(() => {
    setStarted(false);
    getClient().cancelLogin();
  }, [getClient]);

  const failedOnCode =
    auth.step === "error" &&
    (auth.errorCode === "EMAIL_CODE_INVALID" ||
      auth.errorCode === "EMAIL_CODE_EXPIRED" ||
      auth.errorCode === "EMAIL_VERIFY_FAILED");

  const authenticated = started && auth.step === "authenticated";

  return {
    start,
    verify,
    cancel,
    sending: started && SENDING_STEPS.includes(auth.step),
    verifying:
      auth.step === "verifying_email_code" ||
      auth.step === "authenticating" ||
      authenticated,
    awaitingCode: started && (CODE_STEPS.includes(auth.step) || failedOnCode),
    authenticated,
    error:
      started && auth.step === "error"
        ? (ERROR_MESSAGE[auth.errorCode] ??
          "No pudimos iniciar sesión. Inténtalo de nuevo.")
        : null,
  };
}
