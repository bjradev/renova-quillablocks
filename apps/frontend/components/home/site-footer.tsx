import Link from "next/link";
import { ProductCredit } from "@/components/brand/product-credit";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { Divider } from "@/components/base/divider/divider";
import { LinkButton } from "@/components/base/buttons/link-button";
import { cx } from "@/utils/cx";

const footerLinkClass = cx(
  "text-body-medium text-text-secondary underline-offset-3 transition-colors duration-150 hover:underline active:text-text-primary",
  "rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
);

export function SiteFooter() {
  return (
    <footer className="border-t border-separator-border bg-background-primary-default">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col items-start gap-3 sm:col-span-2">
            <RenovaLogo variant="full" size="lg" />
            <p className="max-w-md text-body-regular text-text-secondary">
              Donaciones protegidas para organizaciones comunitarias del Atlántico,
              acompañadas y verificadas con el Sello Renova.
            </p>
          </div>

          <div className="flex flex-col items-start gap-2.5">
            <span className="text-body-semibold text-text-primary">Donar</span>
            <Link href="/#campanas" className={footerLinkClass}>
              Campañas activas
            </Link>
            <Link href="/campanas" className={footerLinkClass}>
              Todas las campañas
            </Link>
            <Link href="/donaciones" className={footerLinkClass}>
              Mis donaciones
            </Link>
            <Link href="/#inicio" className={footerLinkClass}>
              Impacto ambiental
            </Link>
            <Link href="/renova" className={footerLinkClass}>
              Aportes de Renova
            </Link>
          </div>

          <div className="flex flex-col items-start gap-2.5">
            <span className="text-body-semibold text-text-primary">Organizaciones</span>
            <Link href="/organizaciones" className={footerLinkClass}>
              Cómo obtener el Sello Renova
            </Link>
            <LinkButton href="/registro" variant="secondary" size="small">
              Postular organización
            </LinkButton>
            <LinkButton href="/iniciar-sesion" variant="secondary" size="small">
              Iniciar sesión
            </LinkButton>
          </div>
        </div>

        <Divider />

        <div className="flex flex-col items-start justify-between gap-2 text-caption-1-regular text-text-tertiary sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Renova · Donaciones para el medio ambiente.</span>
          <span>Todas las campañas cuentan con capacitación y verificación Sello Renova.</span>
        </div>
        <ProductCredit />
      </div>
    </footer>
  );
}
