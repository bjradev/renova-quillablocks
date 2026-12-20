import type { Metadata } from "next";
import { Inter } from "next/font/google";
import PollarClientProvider from "./pollar-client-provider";
import QueryProvider from "./query-provider";
import { InstitutionSessionProvider } from "@/components/institution/institution-session-provider";
import "@/bones/registry";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Renova · Donaciones Ambientales Verificadas",
  description:
    "Explora y apoya campañas ambientales publicadas por organizaciones aprobadas por el equipo de Renova.",
  icons: {
    icon: "/standalone-renova.png",
    shortcut: "/standalone-renova.png",
    apple: "/standalone-renova.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={inter.variable}>
      <body>
        <QueryProvider>
          <PollarClientProvider>
            <InstitutionSessionProvider>{children}</InstitutionSessionProvider>
          </PollarClientProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
