"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { RiMenuLine } from "@remixicon/react";
import { DashboardSidebar } from "@/components/application/dashboard/dashboard-sidebar";
import { Button } from "@/components/base/buttons/button";
import {
  getInstitutionNavKey,
  INSTITUTION_NAV_ITEMS,
} from "@/components/institution/institution-nav";
import { InstitutionCalendarPanel } from "@/components/institution/institution-calendar-panel";
import { InstitutionSeal } from "@/components/institution/institution-seal";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";

export function InstitutionShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { ready, account } = useInstitutionSession();
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const selected = getInstitutionNavKey(pathname);
  const mobileOpen = mobileOpenPath === pathname;

  useEffect(() => {
    if (ready && !account) router.replace("/iniciar-sesion");
  }, [ready, account, router]);

  if (!ready || !account) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-full">
        <p className="text-body-regular text-text-secondary">Cargando panel…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background-full">
        <div className="sticky top-0 hidden h-screen p-3 lg:block">
          <DashboardSidebar
            items={INSTITUTION_NAV_ITEMS}
            selected={selected}
            supportHref="/panel"
          />
        </div>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Cerrar menú"
              className="absolute inset-0 bg-background-full/70"
              onClick={() => setMobileOpenPath(null)}
            />
            <div className="relative h-full w-[min(100%,280px)] p-3">
              <DashboardSidebar
                mobile
                items={INSTITUTION_NAV_ITEMS}
                selected={selected}
                supportHref="/panel"
                onClose={() => setMobileOpenPath(null)}
              />
            </div>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-3 border-b border-separator-border px-4 py-3 lg:hidden">
            <Button
              variant="secondary"
              size="small"
              iconOnly
              leadingIcon={RiMenuLine}
              aria-label="Abrir menú"
              onClick={() => setMobileOpenPath(pathname)}
            />
            <p className="flex min-w-0 items-center gap-1 text-body-medium text-text-primary">
              <span className="truncate">{account.name}</span>
              {account.status === "approved" ? <InstitutionSeal /> : null}
            </p>
          </header>
          <main className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
            <div className="flex w-full flex-1 flex-col">{children}</div>
          </main>
        </div>

        <aside className="sticky top-0 hidden h-screen w-[360px] shrink-0 p-3 lg:block">
          <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default shadow-sidebar">
            <InstitutionCalendarPanel />
          </div>
        </aside>
    </div>
  );
}
