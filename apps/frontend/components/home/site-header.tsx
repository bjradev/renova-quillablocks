"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiBuilding2Line, RiLoginBoxLine } from "@remixicon/react";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { Button } from "@/components/base/buttons/button";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { cx } from "@/utils/cx";

export interface SiteHeaderProps {
  onOpenAuth: (mode: "login" | "register") => void;
}

export function SiteHeader({ onOpenAuth }: SiteHeaderProps) {
  const pathname = usePathname();
  const isInstitutionsPage = pathname === "/instituciones";

  return (
    <header className="sticky top-0 z-40 border-b border-separator-border bg-background-full/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link
            href="/"
            aria-label="Renova - Inicio"
            className={cx(
              "inline-flex items-center rounded-2lg py-0.5 outline-none",
              "focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            )}
          >
            <RenovaLogo variant="responsive" size="md" />
          </Link>

          <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
            <Link
              href="/#campanas"
              className={cx(
                "rounded-2lg px-3 py-1.5 text-body-medium transition-colors duration-150",
                "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                !isInstitutionsPage
                  ? "bg-background-secondary-default text-text-primary"
                  : "text-text-secondary hover:bg-background-secondary-default hover:text-text-primary",
              )}
            >
              Explorar campañas
            </Link>
            <Link
              href="/instituciones"
              className={cx(
                "rounded-2lg px-3 py-1.5 text-body-medium transition-colors duration-150",
                "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                isInstitutionsPage
                  ? "bg-background-secondary-default text-text-primary"
                  : "text-text-secondary hover:bg-background-secondary-default hover:text-text-primary",
              )}
            >
              Para instituciones
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            href={isInstitutionsPage ? "/#campanas" : "/instituciones"}
            className={cx(
              "inline-flex rounded-2lg px-2.5 py-1.5 text-caption-1-semibold text-text-secondary transition-colors duration-150 hover:bg-background-secondary-default hover:text-text-primary md:hidden",
              "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
            )}
          >
            {isInstitutionsPage ? "Campañas" : "Instituciones"}
          </Link>

          <ThemeToggle appearance="segmented" size="small" />

          <Button
            variant="secondary"
            size="small"
            leadingIcon={RiLoginBoxLine}
            onClick={() => onOpenAuth("login")}
            className="hidden sm:inline-flex"
          >
            Iniciar sesión
          </Button>
          <Button
            variant="secondary"
            size="small"
            iconOnly
            leadingIcon={RiLoginBoxLine}
            aria-label="Iniciar sesión de institución"
            onClick={() => onOpenAuth("login")}
            className="sm:hidden"
          />

          <Button
            variant="primary"
            size="small"
            leadingIcon={RiBuilding2Line}
            onClick={() => onOpenAuth("register")}
          >
            <span className="hidden sm:inline">Registrar institución</span>
            <span className="sm:hidden">Postular</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
