"use client";

import { useEffect, type ReactNode } from "react";
import { PollarProvider } from "@pollar/react";
import "@pollar/react/styles.css";

// Fuera del componente: Pollar reutiliza el mismo cliente mientras el objeto no cambie.
const POLLAR_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY ?? "",
  stellarNetwork: "testnet" as const,
};

/**
 * Las ventanas de Pollar (confirmar una firma, verificar identidad) pueden abrirse
 * encima de nuestros modales. Esta marca le dice a React Aria que son una capa superior:
 * reciben foco y clics, y tocarlas no cierra el modal de abajo.
 */
function usePollarTopLayer() {
  useEffect(() => {
    const mark = (root: ParentNode) =>
      root
        .querySelectorAll(".pollar-overlay:not([data-react-aria-top-layer])")
        .forEach((overlay) => {
          overlay.setAttribute("data-react-aria-top-layer", "true");
          // Pollar no mueve el foco: sin esto, el teclado se queda en el modal de abajo.
          requestAnimationFrame(() => {
            if (!overlay.contains(document.activeElement)) {
              overlay.querySelector<HTMLElement>("button, input")?.focus();
            }
          });
        });
    mark(document);
    const observer = new MutationObserver(() => mark(document));
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
}

export default function PollarClientProvider({
  children,
}: {
  children: ReactNode;
}) {
  usePollarTopLayer();
  return <PollarProvider client={POLLAR_CONFIG}>{children}</PollarProvider>;
}
