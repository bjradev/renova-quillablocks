"use client";

import { RiArrowRightLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { InstitutionOnboarding } from "@/components/institution/institution-onboarding";
import { InstitutionProfileCard } from "@/components/institution/institution-profile-card";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";

const APPROVED_SHORTCUTS = [
  {
    href: "/panel/campanas",
    title: "Campañas",
    description: "Carga y da seguimiento a tus campañas ambientales.",
  },
  {
    href: "/panel/plantillas",
    title: "Plantillas",
    description: "Parte de estructuras de meta, presupuesto e hitos de pago.",
  },
  {
    href: "/panel/fortalecimiento",
    title: "Fortalecimiento",
    description: "Consulta los módulos de marketing, proyectos y contabilidad.",
  },
] as const;

export function InstitutionHome() {
  const { account } = useInstitutionSession();
  if (!account) return null;

  const approved = account.status === "approved";

  return (
    <div className="flex w-full flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Inicio</h1>
        <p className="text-body-regular text-text-secondary">
          {approved
            ? "Tu institución ya puede operar campañas con Sello Renova."
            : "Completa la aprobación para habilitar campañas y plantillas."}
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        {approved ? (
          <section className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="text-title-2-medium text-text-primary">
                Siguiente paso
              </h2>
              <p className="text-body-regular text-text-secondary">
                Entra a la sección que necesitas para operar tu cuenta.
              </p>
            </div>
            <ul className="grid gap-3 md:grid-cols-3">
              {APPROVED_SHORTCUTS.map((item) => (
                <li
                  key={item.href}
                  className="flex flex-col justify-between gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5"
                >
                  <div className="flex flex-col gap-1">
                    <h3 className="text-headline-semibold text-text-primary">
                      {item.title}
                    </h3>
                    <p className="text-body-regular text-text-secondary">
                      {item.description}
                    </p>
                  </div>
                  <ButtonLink
                    href={item.href}
                    variant="secondary"
                    size="small"
                    trailingIcon={RiArrowRightLine}
                    className="w-fit"
                  >
                    Abrir
                  </ButtonLink>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <InstitutionOnboarding />
        )}

        <InstitutionProfileCard />
      </div>
    </div>
  );
}
