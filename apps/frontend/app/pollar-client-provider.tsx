"use client";

import type { ReactNode } from "react";
import { PollarProvider } from "@pollar/react";
import "@pollar/react/styles.css";

// Fuera del componente: Pollar reutiliza el mismo cliente mientras el objeto no cambie.
const POLLAR_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY ?? "",
  stellarNetwork: "testnet" as const,
};

export default function PollarClientProvider({
  children,
}: {
  children: ReactNode;
}) {
  return <PollarProvider client={POLLAR_CONFIG}>{children}</PollarProvider>;
}
