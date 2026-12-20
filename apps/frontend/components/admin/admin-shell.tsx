"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  RiBuilding2Line,
  RiDashboardLine,
  RiFileCheckLine,
  RiHeart3Line,
  RiMegaphoneLine,
  RiMenuLine,
} from "@remixicon/react";
import {
  DashboardSidebar,
  type DashboardNavItem,
} from "@/components/application/dashboard/dashboard-sidebar";
import { SessionError } from "@/components/auth/session-error";
import { Button } from "@/components/base/buttons/button";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelShellLoading } from "@/components/loading/panel-shell-loading";
import { useEvidence, useSealApplications } from "@/hooks/use-admin";
import { useReviewCampaigns } from "@/hooks/use-campaigns";
import {
  isCampaignPendingReview,
  isEvidencePending,
  isSealPending,
} from "@/lib/admin-api";
import { getHomePath } from "@/lib/session";

/** Panel del equipo de Renova. El backend vuelve a exigir el permiso en cada llamada. */
export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { ready, user, error, retry, logout } = useInstitutionSession();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const seals = useSealApplications().data?.filter(isSealPending).length;
  const campaigns = useReviewCampaigns().data?.filter(
    isCampaignPendingReview,
  ).length;
  const evidence = useEvidence().data?.filter(isEvidencePending).length;

  const allowed = Boolean(user?.isSuperAdmin);
  useEffect(() => {
    if (!ready || allowed || error) return;
    router.replace(user ? getHomePath(user) : "/iniciar-sesion");
  }, [ready, allowed, error, user, router]);

  if (error) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center p-4">
        <SessionError message={error} onRetry={retry} onLogout={logout} />
      </main>
    );
  }
  if (!allowed) return <PanelShellLoading />;

  const items: DashboardNavItem[] = [
    {
      key: "resumen",
      label: "Resumen",
      icon: RiDashboardLine,
      href: "/admin",
    },
    {
      key: "evidencias",
      label: "Evidencias y pagos",
      icon: RiFileCheckLine,
      href: "/admin/evidencias",
      badge: evidence || undefined,
    },
    {
      key: "revision",
      label: "Campañas",
      icon: RiMegaphoneLine,
      href: "/admin/campanas",
      badge: campaigns || undefined,
    },
    {
      key: "organizaciones",
      label: "Organizaciones",
      icon: RiBuilding2Line,
      href: "/admin/organizaciones",
      badge: seals || undefined,
    },
    {
      key: "aportes",
      label: "Aportes de Renova",
      icon: RiHeart3Line,
      href: "/admin/aportes",
    },
  ];
  const selected =
    items.find(
      (item) =>
        pathname === item.href ||
        (item.href !== "/admin" && pathname.startsWith(`${item.href}/`)),
    )?.key ?? "";
  const brand = (collapsed: boolean) => (
    <Link
      href="/admin"
      aria-label="Renova - Equipo"
      className="inline-flex h-8 items-center justify-center rounded-2lg outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
    >
      <RenovaLogo variant={collapsed ? "mark" : "full"} size="lg" />
    </Link>
  );
  const sidebar = {
    brand,
    items,
    selected,
    supportHref: "/admin",
  };

  return (
    <div className="flex min-h-screen bg-background-full">
      <div className="sticky top-0 hidden h-screen p-3 lg:block">
        <DashboardSidebar {...sidebar} />
      </div>

      {menuPath === pathname ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Cerrar menú"
            className="absolute inset-0 bg-background-full/70"
            onClick={() => setMenuPath(null)}
          />
          <div className="relative h-full w-[min(100%,280px)] p-3">
            <DashboardSidebar
              mobile
              {...sidebar}
              onClose={() => setMenuPath(null)}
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
            onClick={() => setMenuPath(pathname)}
          />
          <p className="text-body-medium text-text-primary">Equipo Renova</p>
        </header>
        <main className="flex min-w-0 flex-1 flex-col p-4 sm:p-6">
          <div className="flex w-full flex-1 flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
