"use client";

import Image from "next/image";
import { ButtonLink } from "@/components/base/buttons/button";
import { InstitutionSeal } from "@/components/institution/institution-seal";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";

export function InstitutionWelcomeBanner() {
  const { account } = useInstitutionSession();
  if (!account) return null;

  const approved = account.status === "approved";

  return (
    <section className="relative isolate min-h-52 overflow-hidden rounded-3xl sm:min-h-60">
      <Image
        src="/hero-panel.jpg"
        alt=""
        fill
        priority
        sizes="(max-width: 1024px) 100vw, calc(100vw - 280px)"
        className="object-cover object-[center_30%] animate-banner-ken"
      />
      <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/50 to-black/20" />

      <div className="relative flex min-h-52 flex-col justify-end gap-4 p-5 sm:min-h-60 sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="flex max-w-xl flex-col gap-2">
          <p className="text-caption-1-semibold text-text-white/80">Bienvenida</p>
          <h1 className="flex flex-wrap items-center gap-2 text-title-1-medium text-text-white">
            <span>{account.name}</span>
            {approved ? <InstitutionSeal className="size-5" /> : null}
          </h1>
          <p className="text-body-regular text-text-white/85">
            {approved
              ? "Tus campañas ya pueden recibir donaciones con Sello Renova."
              : "Completa la guía para publicar campañas con Sello Renova."}
          </p>
        </div>

        {approved ? (
          <ButtonLink href="/panel/campanas" variant="secondary" className="w-fit shrink-0">
            Ver campañas
          </ButtonLink>
        ) : null}
      </div>
    </section>
  );
}
