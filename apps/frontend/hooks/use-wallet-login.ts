"use client";

import { useCallback, useEffect, useState } from "react";
import type { AuthState } from "@pollar/core";
import { usePollar } from "@pollar/react";

/** Varial es el nuevo nombre de Freighter. Pollar la registra con el nombre anterior. */
const VARIAL_ID = "freighter-native";

const PENDING_STEPS: AuthState["step"][] = [
  "creating_session",
  "connecting_wallet",
  "signing_wallet_challenge",
  "authenticating_wallet",
  "authenticating",
  "authenticated",
];

/**
 * Inicio de sesión con la wallet del navegador. La persona firma un reto que prueba
 * que la wallet es suya: no mueve dinero y la clave nunca sale de la extensión.
 */
export function useWalletLogin() {
  const { getClient } = usePollar();
  const [auth, setAuth] = useState<AuthState>({ step: "idle" });
  const [started, setStarted] = useState(false);
  const [wrongNetwork, setWrongNetwork] = useState(false);

  useEffect(
    () =>
      getClient().onAuthStateChange((next) => {
        setAuth(next);
        // La persona cambió al correo: los errores que sigan ya no son de la wallet.
        if (next.step === "sending_email") setStarted(false);
      }),
    [getClient],
  );

  const failed = started && auth.step === "error";

  // La extensión no dice por qué falló: la causa más común es estar en otra red.
  useEffect(() => {
    if (!failed) return;
    let active = true;
    const adapter = getClient().getWalletAdapter(VARIAL_ID) as
      | { getNetwork?: () => Promise<string> }
      | undefined;
    void adapter
      ?.getNetwork?.()
      .then((network) => {
        if (active) setWrongNetwork(network !== "TESTNET");
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [failed, getClient]);

  const start = useCallback(() => {
    setStarted(true);
    setWrongNetwork(false);
    getClient().login({ provider: VARIAL_ID });
  }, [getClient]);

  const cancel = useCallback(() => {
    setStarted(false);
    getClient().cancelLogin();
  }, [getClient]);

  return {
    start,
    cancel,
    pending: started && PENDING_STEPS.includes(auth.step),
    /** La wallet ya entró: solo falta cargar la cuenta. */
    entering: auth.step === "authenticated",
    signing: auth.step === "signing_wallet_challenge",
    notInstalled: started && auth.step === "wallet_not_installed",
    error: !failed
      ? null
      : wrongNetwork
        ? "Tu wallet está en otra red. Cámbiala a Testnet e inténtalo de nuevo."
        : "No pudimos conectar tu wallet. Desbloquéala y acepta la conexión.",
  };
}
