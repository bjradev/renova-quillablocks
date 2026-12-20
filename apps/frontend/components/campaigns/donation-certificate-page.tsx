"use client";

import { RiArrowLeftLine, RiPrinterLine } from "@remixicon/react";
import { Button, ButtonLink } from "@/components/base/buttons/button";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { DonorLogin } from "@/components/campaigns/donor-login";
import { LoadError } from "@/components/campaigns/load-error";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useMyDonations } from "@/hooks/use-campaigns";
import { usePageReady } from "@/hooks/use-page-ready";
import type { UserDonation } from "@/lib/campaign-api";
import { formatCurrencyCop } from "@/lib/campaigns";
import { formatCurrencyUsdc } from "@/lib/institution-wallet";
import { getDocumentTypeLabel } from "@/lib/schemas/responsible-schema";

const DATE = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "long",
  timeZone: "America/Bogota",
});

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-t border-separator-border pt-3">
      <dt className="text-caption-1-medium text-text-secondary">{label}</dt>
      <dd className="text-body-medium break-all text-text-primary">{value}</dd>
    </div>
  );
}

function Certificate({
  donation,
  certificate,
}: {
  donation: UserDonation;
  certificate: NonNullable<UserDonation["certificate"]>;
}) {
  const { campaign } = donation;
  return (
    <article className="flex flex-col gap-8 rounded-3xl border border-border-button-default bg-background-primary-default p-6 sm:p-10 print:rounded-none print:border-0 print:p-0">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <RenovaLogo variant="full" size="lg" />
        <p className="text-body-medium text-text-secondary tabular-nums">
          N.º {String(certificate.number).padStart(6, "0")}
        </p>
      </header>
      <div className="flex flex-col gap-3">
        <h1 className="text-title-1-medium text-text-primary">
          Certificado de donación
        </h1>
        <p className="text-body-regular text-text-primary">
          Reciclando Sonrisas, a través de Renova, certifica que <strong>{certificate.holderName}</strong>, con{" "}
          {getDocumentTypeLabel(certificate.holderDocumentType)}{" "}
          {certificate.holderDocumentNumber}, donó{" "}
          <strong>{formatCurrencyCop(donation.amountCop)}</strong> a la campaña “
          {campaign.title}” de {campaign.institution.name}.
        </p>
      </div>
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2">
        <Row
          label="Fecha de la donación"
          value={DATE.format(
            new Date(donation.confirmedAt ?? donation.createdAt),
          )}
        />
        <Row
          label="Fecha del certificado"
          value={DATE.format(new Date(certificate.issuedAt))}
        />
        <Row
          label="Valor entregado"
          value={`${formatCurrencyCop(donation.amountCop)} (${formatCurrencyUsdc(donation.amountUsdc)})`}
        />
        <Row
          label="Organización con Sello Renova"
          value={campaign.institution.name}
        />
        <Row
          label="Transacción en la red Stellar"
          value={donation.txHash ?? ""}
        />
        {campaign.escrow ? (
          <Row
            label="Fondo protegido de la campaña"
            value={campaign.escrow.contractId}
          />
        ) : null}
      </dl>
      <p className="text-caption-1-regular text-text-secondary">
        Cualquiera puede comprobar esta donación en el explorador de Stellar con
        la transacción. Se hizo en la red de prueba, así que este certificado no
        sirve para trámites tributarios.
      </p>
    </article>
  );
}

/** Solo lo ve quien donó. Se guarda como PDF desde el navegador. */
export function DonationCertificatePage({
  donationId,
}: {
  donationId: string;
}) {
  const { ready, user } = useInstitutionSession();
  const pageReady = usePageReady(ready);
  const query = useMyDonations();
  const donation = query.data?.find((item) => item.id === donationId);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 bg-background-full px-4 py-6 sm:px-6 sm:py-10 print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <ButtonLink
          href="/donaciones"
          variant="secondary"
          size="small"
          leadingIcon={RiArrowLeftLine}
        >
          Mis donaciones
        </ButtonLink>
        {donation?.certificate ? (
          <Button
            size="small"
            leadingIcon={RiPrinterLine}
            onClick={() => window.print()}
          >
            Guardar o imprimir
          </Button>
        ) : null}
      </div>
      {!pageReady || (user && query.isPending) ? (
        <div
          aria-busy
          className="h-96 rounded-3xl bg-background-secondary-default"
        />
      ) : !user ? (
        <section className="w-full max-w-md rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <DonorLogin />
        </section>
      ) : query.error ? (
        <LoadError
          message={query.error.message}
          onRetry={() => void query.refetch()}
        />
      ) : donation?.certificate ? (
        <Certificate donation={donation} certificate={donation.certificate} />
      ) : (
        <p className="text-body-regular text-text-secondary">
          No encontramos ese certificado en tus donaciones.
        </p>
      )}
    </main>
  );
}
