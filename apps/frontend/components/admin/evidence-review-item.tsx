"use client";

import { useState } from "react";
import Link from "next/link";
import { usePollar } from "@pollar/react";
import {
  RiExternalLinkLine,
  RiFileCheckLine,
  RiFlagLine,
  RiMoneyDollarCircleLine,
  RiTimeLine,
} from "@remixicon/react";
import {
  StatCards,
  type Stat,
} from "@/components/application/dashboard/stat-cards";
import { EvidencePlayer } from "@/components/admin/evidence-player";
import { ReviewNotesForm } from "@/components/admin/review-notes-form";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { TransactionLink } from "@/components/campaigns/transaction-link";
import { useRefreshCampaigns } from "@/hooks/use-campaigns";
import {
  useChainTransaction,
  type ChainStep,
} from "@/hooks/use-chain-transaction";
import {
  isEvidencePending,
  prepareMilestonePayment,
  requestEvidenceChanges,
  type EvidenceReview,
} from "@/lib/admin-api";
import { formatCurrencyCop } from "@/lib/campaigns";
import {
  formatCurrencyUsdc,
  formatWalletMovementDate,
} from "@/lib/institution-wallet";
import { getContractUrl } from "@/lib/stellar-links";

type Signature = "approve" | "release";

const STEP_LABEL: Record<Signature, Record<ChainStep, string>> = {
  approve: {
    preparing: "Preparando la aprobación",
    signing: "Firma 1 de 2: aprobar",
    confirming: "Confirmando la aprobación",
  },
  release: {
    preparing: "Preparando el pago",
    signing: "Firma el pago",
    confirming: "Confirmando el pago",
  },
};

/**
 * Trustless Work pide dos firmas: aprobar la evidencia y liberar el pago. Se piden
 * seguidas, y si la segunda falla el entregable queda en la cola para terminar.
 */
export function EvidenceReviewItem({ item }: { item: EvidenceReview }) {
  const { getClient } = usePollar();
  const refresh = useRefreshCampaigns();
  const { run, step } = useChainTransaction();
  const [signature, setSignature] = useState<Signature | null>(null);
  const [returning, setReturning] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const approved = item.status === "approved";
  const released = item.status === "released";
  const pendingReview = isEvidencePending(item);
  const registered = released || approved || Boolean(item.evidenceTxHash);
  const amount = formatCurrencyCop(item.amountCop);

  async function pay() {
    if (signature) return;
    setError(null);
    setWaiting(false);
    const pending: Signature[] = approved
      ? ["release"]
      : ["approve", "release"];
    try {
      for (const next of pending) {
        setSignature(next);
        const result = await run(() =>
          prepareMilestonePayment(getClient(), item.id),
        );
        if (result === "pending") {
          setWaiting(true);
          break;
        }
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "No pudimos liberar el pago.",
      );
    } finally {
      await refresh();
      setSignature(null);
    }
  }

  const stats: Stat[] = [
    {
      icon: RiMoneyDollarCircleLine,
      label: "Pago",
      value: amount,
      delta: formatCurrencyUsdc(item.amountUsdc),
      deltaColor: "neutral",
    },
    {
      icon: RiFlagLine,
      label: "Entregable",
      value: `${item.position} de ${item.milestonesCount}`,
      delta: item.campaignTitle,
      deltaColor: "neutral",
    },
    {
      icon: RiFileCheckLine,
      label: "Archivos",
      value: String(item.files.length),
      delta: `${item.files.filter((file) => file.isPublic).length} visibles`,
      deltaColor: "neutral",
    },
    {
      icon: RiTimeLine,
      label: "Enviado",
      value: formatWalletMovementDate(item.submittedAt),
      delta: item.institutionName,
      deltaColor: "neutral",
    },
  ];

  return (
    <article className="flex flex-col gap-6">
      {!pendingReview || (returning && !approved) ? null : (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {!approved ? (
            <Button
              size="small"
              variant="secondary"
              disabled={signature !== null}
              onClick={() => setReturning(true)}
            >
              Pedir ajustes
            </Button>
          ) : null}
          <Button
            size="small"
            disabled={!registered}
            leadingIcon={signature ? ButtonSpinner : undefined}
            aria-busy={signature !== null || undefined}
            onClick={() => void pay()}
          >
            {signature
              ? STEP_LABEL[signature][step ?? "preparing"]
              : approved
                ? `Liberar ${amount}`
                : `Aprobar y pagar ${amount}`}
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h1 className="text-title-1-medium text-text-primary">
            {item.milestoneTitle}
          </h1>
          <p className="text-body-regular text-text-secondary">
            {item.campaignTitle} · {item.institutionName}
          </p>
          <p className="text-body-regular text-text-secondary">
            Entregable {item.position} de {item.milestonesCount} · enviado el{" "}
            {formatWalletMovementDate(item.submittedAt)}
          </p>
        </div>
        <Chip
          variant="caption"
          color={
            released
              ? "lime"
              : approved
                ? "blue"
                : item.status === "changes_requested"
                  ? "orange"
                  : "yellow"
          }
        >
          {released
            ? "Pagado"
            : approved
              ? "Aprobada, falta pagar"
              : item.status === "changes_requested"
                ? "Ajustes pedidos"
                : "Por revisar"}
        </Chip>
      </div>

      <StatCards stats={stats} columns={4} />

      <div className="flex flex-wrap items-center gap-3">
        {item.evidenceTxHash ? (
          <TransactionLink
            hash={item.evidenceTxHash}
            label="Evidencia en la red"
          />
        ) : null}
        {item.approveTxHash ? (
          <TransactionLink hash={item.approveTxHash} label="Aprobación en la red" />
        ) : null}
        {item.releaseTxHash ? (
          <TransactionLink hash={item.releaseTxHash} label="Pago en la red" />
        ) : null}
        <Link
          href={getContractUrl(item.contractId)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex w-fit items-center gap-1 rounded-sm text-caption-1-semibold text-accent-600 underline-offset-3 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          Ver fondo protegido
          <RiExternalLinkLine className="size-3.5 shrink-0" aria-hidden />
        </Link>
      </div>

      {item.message ? (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-headline-semibold text-text-primary">
            Qué se hizo en este entregable
          </h2>
          <p className="text-body-regular wrap-break-word text-text-secondary">
            {item.message}
          </p>
        </section>
      ) : null}
      {item.reviewNotes ? (
        <section className="flex flex-col gap-1.5">
          <h2 className="text-headline-semibold text-text-primary">
            Ajustes pedidos
          </h2>
          <p className="rounded-2xl bg-background-secondary-default p-3.5 text-body-regular text-text-primary">
            {item.reviewNotes}
          </p>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-headline-semibold text-text-primary">
          Archivos de soporte
        </h2>
        <EvidencePlayer files={item.files} />
      </section>

      {!registered ? (
        <p className="text-body-medium text-text-primary">
          La organización todavía no registra esta evidencia en la red. Cuando lo
          haga podrás aprobarla.
        </p>
      ) : null}
      {waiting ? (
        <p className="text-body-medium text-text-primary" role="status">
          La red está tardando. Actualiza la página en un minuto.
        </p>
      ) : null}
      {error ? <FormAlert message={error} /> : null}

      {!pendingReview ? null : returning && !approved ? (
        <ReviewNotesForm
          label="Qué debe corregir la organización"
          placeholder="Ej. La factura no se lee. Sube una foto más clara."
          submitLabel="Pedir ajustes"
          onCancel={() => setReturning(false)}
          onSubmit={async ({ notes }) => {
            await requestEvidenceChanges(getClient(), item.id, notes);
            await refresh();
          }}
        />
      ) : null}
    </article>
  );
}
