"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  ViewTransition,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { RiMenuLine } from "@remixicon/react";
import { DashboardSidebar } from "@/components/application/dashboard/dashboard-sidebar";
import { Button } from "@/components/base/buttons/button";
import { ProductCredit } from "@/components/brand/product-credit";
import { RenovaLogo } from "@/components/brand/renova-logo";
import {
  getInstitutionNavKey,
  INSTITUTION_NAV_ITEMS,
} from "@/components/institution/institution-nav";
import { InstitutionSeal } from "@/components/institution/institution-seal";
import { InstitutionSidePanel } from "@/components/institution/institution-side-panel";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { InstitutionWalletSheet } from "@/components/institution/institution-wallet-sheet";
import { PanelShellLoading } from "@/components/loading/panel-shell-loading";
import { useInstitutionCampaigns } from "@/hooks/use-campaign-store";
import {
  copToUsdc,
  formatCurrencyUsdc,
  summarizeInstitutionWallet,
} from "@/lib/institution-wallet";

function isBoneyardBuild() {
  return (
    typeof window !== "undefined" &&
    Boolean((window as Window & { __BONEYARD_BUILD?: boolean }).__BONEYARD_BUILD)
  );
}

function subscribeDesktop(listener: () => void) {
  const query = window.matchMedia("(min-width: 1024px)");
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

function desktopSnapshot() {
  return window.matchMedia("(min-width: 1024px)").matches;
}

export function InstitutionShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { ready, account } = useInstitutionSession();
  const institutionCampaigns = useInstitutionCampaigns(account?.id ?? "");
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [walletOpenPath, setWalletOpenPath] = useState<string | null>(null);
  const selected = getInstitutionNavKey(pathname);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    desktopSnapshot,
    () => true,
  );
  const mobileOpen = mobileOpenPath === pathname;
  const walletOpen = walletOpenPath === pathname && !isDesktop;
  const buildMode = isBoneyardBuild();
  const approved = account?.status === "approved";
  const wallet = summarizeInstitutionWallet(
    Boolean(approved),
    approved ? institutionCampaigns : [],
  );

  useEffect(() => {
    if (buildMode) return;
    if (ready && !account) router.replace("/iniciar-sesion");
  }, [buildMode, ready, account, router]);

  if (!buildMode && (!ready || !account)) {
    return <PanelShellLoading />;
  }

  const renderSidebarBrand = (collapsed: boolean) => (
    <Link
      href="/panel"
      aria-label="Renova - Panel"
      className="inline-flex h-8 items-center justify-center rounded-2lg outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
    >
      <RenovaLogo variant={collapsed ? "mark" : "full"} size="lg" />
    </Link>
  );

  return (
    <>
      {buildMode ? (
        <div aria-hidden className="fixed inset-0">
          <PanelShellLoading />
        </div>
      ) : null}
      <div className="relative z-10 flex min-h-screen bg-background-full">
        <div className="sticky top-0 hidden h-screen p-3 lg:block">
          <DashboardSidebar
            brand={renderSidebarBrand}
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
                brand={renderSidebarBrand}
                items={INSTITUTION_NAV_ITEMS}
                selected={selected}
                supportHref="/panel"
                onClose={() => setMobileOpenPath(null)}
              />
            </div>
          </div>
        ) : null}

        {walletOpen ? (
          <InstitutionWalletSheet onClose={() => setWalletOpenPath(null)} />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center gap-3 border-b border-separator-border px-4 py-3 lg:hidden">
            <Button
              variant="secondary"
              size="small"
              iconOnly
              leadingIcon={RiMenuLine}
              aria-label="Abrir menú"
              onClick={() => {
                setWalletOpenPath(null);
                setMobileOpenPath(pathname);
              }}
            />
            <p className="flex min-w-0 flex-1 items-center gap-1 text-body-medium text-text-primary">
              <span className="truncate">{account?.name ?? "Organización"}</span>
              {account?.status === "approved" ? <InstitutionSeal /> : null}
            </p>
            <Button
              variant="secondary"
              size="small"
              aria-label={`Ver billetera, disponible ${formatCurrencyUsdc(copToUsdc(wallet.availableCop))}`}
              onClick={() => {
                setMobileOpenPath(null);
                setWalletOpenPath(pathname);
              }}
            >
              {formatCurrencyUsdc(copToUsdc(wallet.availableCop))}
            </Button>
          </header>
          <main className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
            <ViewTransition default="panel-page">
              <div className="flex w-full flex-1 flex-col">{children}</div>
            </ViewTransition>
          </main>
          <footer className="px-4 pb-4 sm:px-6 sm:pb-5">
            <ProductCredit className="justify-center" />
          </footer>
        </div>

        <aside className="sticky top-0 hidden h-screen w-[360px] shrink-0 p-3 lg:block">
          <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default p-[5px] shadow-sidebar">
            {isDesktop ? <InstitutionSidePanel /> : null}
          </div>
        </aside>
      </div>
    </>
  );
}
