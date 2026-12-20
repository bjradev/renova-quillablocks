"use client";

import { useState } from "react";
import Link from "next/link";
import { RiLinksLine } from "@remixicon/react";
import { PrivateFileButton } from "@/components/admin/private-file-button";
import { Avatar } from "@/components/base/avatar/avatar";
import { Pagination } from "@/components/base/pagination/pagination";
import { LoadError } from "@/components/campaigns/load-error";
import { TransactionLink } from "@/components/campaigns/transaction-link";
import { useSealHistory } from "@/hooks/use-admin";
import type { SealHistoryEvent } from "@/lib/admin-api";
import { formatCurrencyCop } from "@/lib/campaigns";
import { getInitials } from "@/lib/session";
import { getContractUrl } from "@/lib/stellar-links";

const ACTION_LABEL: Record<string, string> = {
  "institution.registered": "Organización registrada",
  "profile.saved": "Datos del responsable guardados",
  "kyc.approved": "Identidad verificada",
  "kyc.pending": "Identidad en revisión",
  "kyc.rejected": "Identidad rechazada",
  "kyc.expired": "Verificación de identidad vencida",
  "quiz.passed": "Evaluación de fondos aprobada",
  "quiz.failed": "Evaluación de fondos no aprobada",
  "training.completed": "Fortalecimiento completo",
  "seal.requested": "Sello solicitado",
  "seal.approved": "Sello otorgado",
  "seal.changes_requested": "Solicitud de sello devuelta",
  "seal.revoked": "Sello retirado",
  "seal.restored": "Sello devuelto",
  "institution.suspended": "Organización suspendida",
  "institution.reactivated": "Organización reactivada",
  "seal.credential": "Sello publicado en la red",
  "campaign.created": "Campaña creada",
  "campaign.submitted": "Campaña enviada a revisión",
  "campaign.approved": "Campaña aprobada",
  "campaign.changes_requested": "Campaña devuelta",
  "campaign.rejected": "Campaña rechazada",
  "campaign.finished": "Recaudo cerrado",
  "campaign.deleted": "Campaña eliminada",
  "donation.confirmed": "Donación confirmada",
  "evidence.submitted": "Evidencia enviada",
  "evidence.approved": "Evidencia aprobada",
  "evidence.changes_requested": "Ajustes pedidos a la evidencia",
  "evidence.published": "Archivo visible para donantes",
  "evidence.hidden": "Archivo oculto para donantes",
  "milestone.released": "Pago liberado",
  "certificate.issued": "Certificado emitido",
  "chain.deploy": "Fondo protegido creado en la red",
  "chain.submit_evidence": "Evidencia registrada en la red",
  "chain.approve": "Evidencia aprobada en la red",
  "chain.release": "Pago liberado en la red",
};

const DATE_TIME = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
});

function actionLabel(item: SealHistoryEvent) {
  return ACTION_LABEL[item.action] ?? item.action;
}

function eventDetail(detail: string | null) {
  if (!detail) return null;
  const amount = /^(\d+) COP$/.exec(detail);
  return amount ? formatCurrencyCop(Number(amount[1])) : detail;
}

function actorInitials(email: string | null) {
  if (!email) return "RN";
  return getInitials(email.split("@")[0]?.replace(/[._-]/g, " ") ?? email);
}

function HistoryItem({
  item,
  last,
}: {
  item: SealHistoryEvent;
  last: boolean;
}) {
  const detail = eventDetail(item.detail);
  const files = item.files ?? [];
  const hideSubject =
    files.length === 1 && item.subject === files[0]?.name;
  return (
    <li className="flex gap-3">
      <div className="flex w-8 shrink-0 flex-col items-center">
        <Avatar
          size="md"
          color={item.actorEmail ? "neutral" : "lime"}
          initials={actorInitials(item.actorEmail)}
          aria-hidden
        />
        {last ? null : (
          <span className="mt-1 w-px flex-1 bg-separator-border" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="min-w-0 text-body-medium text-text-primary">
            {actionLabel(item)}
          </p>
          <time
            dateTime={item.occurredAt}
            className="text-caption-1-medium whitespace-nowrap text-text-secondary"
          >
            {DATE_TIME.format(new Date(item.occurredAt))}
          </time>
        </div>
        <p className="text-caption-1-medium break-words text-text-secondary">
          {item.actorEmail ?? "Renova"}
          {item.subject && !hideSubject ? ` · ${item.subject}` : ""}
        </p>
        {detail ? (
          <p className="text-body-regular break-words text-text-secondary">
            {detail}
          </p>
        ) : null}
        {files.length > 0 ? (
          <ul className="mt-1 grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-2">
            {files.map((file) => (
              <li key={file.id} className="min-w-0">
                <PrivateFileButton file={file} />
              </li>
            ))}
          </ul>
        ) : null}
        {item.txHash || item.contractId ? (
          <div className="flex flex-wrap items-center gap-3">
            {item.txHash ? (
              <TransactionLink
                hash={item.txHash}
                label={`${item.txHash.slice(0, 8)}…${item.txHash.slice(-6)}`}
              />
            ) : null}
            {item.contractId ? (
              <Link
                href={getContractUrl(item.contractId)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-fit items-center gap-1 rounded-sm text-caption-1-semibold whitespace-nowrap text-accent-600 underline-offset-3 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                Contrato
                <RiLinksLine className="size-3.5 shrink-0" aria-hidden />
                <span className="sr-only">(se abre en otra pestaña)</span>
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

export function SealHistory({ applicationId }: { applicationId: string }) {
  const [page, setPage] = useState(1);
  const query = useSealHistory(applicationId, page);
  const { data, error, refetch } = query;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-headline-semibold text-text-primary">
          Historial de la organización
        </h2>
        <p className="text-body-regular text-text-secondary">
          Auditoría, fechas del proceso y registros que quedaron en Stellar.
        </p>
      </div>
      {error ? (
        <LoadError message={error.message} onRetry={() => void refetch()} />
      ) : !data ? (
        <div
          aria-busy
          className="h-40 rounded-2xl bg-background-secondary-default"
        />
      ) : data.items.length === 0 ? (
        <p className="text-body-regular text-text-secondary">
          Todavía no hay registros de esta organización.
        </p>
      ) : (
        <>
          <p className="text-caption-1-medium text-text-secondary">
            {data.total.toLocaleString("es-CO")}{" "}
            {data.total === 1 ? "registro" : "registros"}
          </p>
          <ol className="flex flex-col">
            {data.items.map((item, index) => (
              <HistoryItem
                key={item.id}
                item={item}
                last={index === data.items.length - 1}
              />
            ))}
          </ol>
          {totalPages > 1 ? (
            <Pagination
              page={page}
              totalPages={totalPages}
              onChange={setPage}
              aria-label="Páginas del historial"
            />
          ) : null}
        </>
      )}
    </section>
  );
}
