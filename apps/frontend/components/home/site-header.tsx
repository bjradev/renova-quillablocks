"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  RiBuilding2Line,
  RiDashboardLine,
  RiLoginBoxLine,
  RiLogoutBoxRLine,
} from "@remixicon/react";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { cx } from "@/utils/cx";

export function SiteHeader() {
  const pathname = usePathname();
  const { user, account, logout } = useInstitutionSession();
  const isCampaignsPage = pathname === "/campanas";
  const isInstitutionsPage = pathname === "/organizaciones";

  return (
    <header className="sticky top-0 z-40 border-b border-separator-border bg-background-full/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center gap-6">
          <Link
            href="/"
            aria-label="Renova - Inicio"
            className={cx(
              "inline-flex shrink-0 items-center rounded-2lg py-0.5 outline-none",
              "focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            )}
          >
            <RenovaLogo variant="responsive" size="lg" />
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
            <Link
              href="/campanas"
              className={cx(
                "rounded-2lg px-3 py-1.5 text-body-medium transition-colors duration-150",
                "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                isCampaignsPage
                  ? "bg-background-secondary-default text-text-primary"
                  : "text-text-secondary hover:bg-background-secondary-default hover:text-text-primary",
              )}
            >
              Explorar campañas
            </Link>
            <Link
              href="/organizaciones"
              className={cx(
                "rounded-2lg px-3 py-1.5 text-body-medium transition-colors duration-150",
                "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                isInstitutionsPage
                  ? "bg-background-secondary-default text-text-primary"
                  : "text-text-secondary hover:bg-background-secondary-default hover:text-text-primary",
              )}
            >
              Para organizaciones
            </Link>
          </nav>
        </div>

        <div className="flex min-w-0 items-center justify-end gap-1.5 sm:gap-2.5">
          <Link
            href={isInstitutionsPage ? "/campanas" : "/organizaciones"}
            className={cx(
              "hidden rounded-2lg px-2.5 py-1.5 text-caption-1-semibold text-text-secondary transition-colors duration-150 hover:bg-background-secondary-default hover:text-text-primary sm:inline-flex md:hidden",
              "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            )}
          >
            {isInstitutionsPage ? "Campañas" : "Organizaciones"}
          </Link>

          {user ? (
            <Link
              href="/donaciones"
              className={cx(
                "hidden rounded-2lg px-3 py-1.5 text-body-medium transition-colors duration-150 lg:inline-flex",
                "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                pathname === "/donaciones"
                  ? "bg-background-secondary-default text-text-primary"
                  : "text-text-secondary hover:bg-background-secondary-default hover:text-text-primary",
              )}
            >
              Mis donaciones
            </Link>
          ) : null}

          <ThemeToggle appearance="segmented" size="small" />

          {user || account ? (
            <>
              <Button
                variant="secondary"
                size="small"
                leadingIcon={RiLogoutBoxRLine}
                onClick={logout}
                className="hidden sm:inline-flex"
              >
                Cerrar sesión
              </Button>
              <Button
                variant="secondary"
                size="small"
                iconOnly
                leadingIcon={RiLogoutBoxRLine}
                aria-label="Cerrar sesión"
                onClick={logout}
                className="sm:hidden"
              />
            </>
          ) : (
            <>
              <ButtonLink
                href="/iniciar-sesion"
                variant="secondary"
                size="small"
                leadingIcon={RiLoginBoxLine}
                className="hidden sm:inline-flex"
              >
                Iniciar sesión
              </ButtonLink>
              <ButtonLink
                href="/iniciar-sesion"
                variant="secondary"
                size="small"
                iconOnly
                leadingIcon={RiLoginBoxLine}
                aria-label="Iniciar sesión"
                className="sm:hidden"
              />
            </>
          )}

          {account ? (
            <ButtonLink
              href="/panel"
              variant="primary"
              size="small"
              leadingIcon={RiDashboardLine}
            >
              Mi panel
            </ButtonLink>
          ) : (
            <ButtonLink
              href="/registro"
              variant="primary"
              size="small"
              leadingIcon={RiBuilding2Line}
            >
              <span className="hidden sm:inline">Registrar organización</span>
              <span className="sm:hidden">Postular</span>
            </ButtonLink>
          )}
        </div>
      </div>
    </header>
  );
}
