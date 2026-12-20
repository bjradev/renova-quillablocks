"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import {
  RiCheckLine,
  RiGroupLine,
  RiHeart3Line,
  RiLeafLine,
  RiMapPin2Line,
  RiTimeLine,
  RiVerifiedBadgeFill,
} from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { Chip } from "@/components/base/badges/chip";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { ProgressBar } from "@/components/base/progress/progress";
import { CampaignPlan } from "@/components/campaigns/campaign-plan";
import { useCampaign } from "@/hooks/use-campaign-store";
import { donateToCampaign } from "@/lib/campaign-store";
import {
  canDonateToCampaign,
  DONATION_PRESETS_COP,
  formatCurrencyCop,
  getFundingPercentage,
  type Campaign,
} from "@/lib/campaigns";
import { waitForPaint } from "@/lib/wait-for-paint";
import { cx } from "@/utils/cx";

export interface CampaignDetailModalProps {
  campaign: Campaign | null;
  onClose: () => void;
}

export function CampaignDetailModal({
  campaign,
  onClose,
}: CampaignDetailModalProps) {
  const liveCampaign = useCampaign(campaign?.id ?? "");
  const current = liveCampaign ?? campaign;
  const [selectedAmount, setSelectedAmount] = useState<number>(
    DONATION_PRESETS_COP[1],
  );
  const [donatedAmount, setDonatedAmount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setDonatedAmount(null);
      setError(null);
      setPending(false);
      onClose();
    }
  };

  if (!current) return null;

  const percentage = getFundingPercentage(current.raisedCop, current.goalCop);
  const canDonate = canDonateToCampaign(current);

  async function handleDonate() {
    if (!current || pending) return;
    setPending(true);
    try {
      await waitForPaint();
      donateToCampaign(current.id, selectedAmount);
      setDonatedAmount(selectedAmount);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo registrar el aporte.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal isOpen onOpenChange={handleOpenChange} size="xl">
      {({ close }) => (
        <>
          <ModalHeader
            title={current.title}
            description={current.institution.verifiedAt}
            closeLabel="Cerrar detalle de campaña"
          />

          <ModalBody className="flex flex-col gap-5">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border-button-default bg-background-secondary-default">
              <img
                src={current.imageUrl}
                alt={current.imageAlt}
                className="size-full object-cover"
              />
              <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default/90 px-3 py-1 text-caption-1-semibold text-text-primary backdrop-blur-md">
                  <RiMapPin2Line className="size-3.5 text-accent-600" aria-hidden />
                  {current.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default/90 px-3 py-1 text-caption-1-semibold text-text-primary backdrop-blur-md">
                  <RiLeafLine className="size-3.5 text-accent-600" aria-hidden />
                  {current.impactHighlight}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-3.5">
              <div className="flex items-center gap-2.5">
                <Avatar
                  size="md"
                  color={current.institution.avatarColor}
                  initials={current.institution.initials}
                />
                <div className="flex flex-col">
                  <span className="inline-flex items-center gap-1.5 text-body-semibold text-text-primary">
                    {current.institution.name}
                    <RiVerifiedBadgeFill
                      className="size-4 text-accent-600"
                      aria-label="Sello Renova"
                    />
                  </span>
                  <span className="text-caption-1-regular text-text-secondary">
                    {current.institution.verifiedAt}
                  </span>
                </div>
              </div>
              <Chip variant="caption" color="lime">
                Sello Renova
              </Chip>
            </div>

            <p className="text-body-regular text-text-secondary">{current.summary}</p>

            <CampaignPlan campaign={current} />

            <div className="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
              <ProgressBar
                label="Avance de la meta"
                value={percentage}
                size="lg"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 text-body-medium">
                <span className="text-text-primary tabular-nums">
                  {formatCurrencyCop(current.raisedCop)} recaudados de{" "}
                  {formatCurrencyCop(current.goalCop)}
                </span>
                <div className="flex items-center gap-4 text-caption-1-medium text-text-secondary tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <RiGroupLine className="size-3.5" aria-hidden />
                    {current.donorsCount} donantes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <RiTimeLine className="size-3.5" aria-hidden />
                    {current.daysLeft} días restantes
                  </span>
                </div>
              </div>
            </div>

            {donatedAmount ? (
              <div className="flex items-center gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-button-ghost-background text-button-ghost-foreground">
                  <RiCheckLine className="size-5" aria-hidden />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-body-semibold text-text-primary">
                    Aporte de {formatCurrencyCop(donatedAmount)} registrado
                  </span>
                  <span className="text-caption-1-regular text-text-secondary">
                    El recaudo de {current.institution.name} ya refleja esta donación.
                  </span>
                </div>
              </div>
            ) : canDonate ? (
              <div className="flex flex-col gap-2.5">
                <span className="text-body-medium text-text-primary">
                  Elige tu aporte para esta causa (COP)
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {DONATION_PRESETS_COP.map((amount) => {
                    const selected = selectedAmount === amount;
                    return (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => setSelectedAmount(amount)}
                        className={cx(
                          "cursor-pointer rounded-2lg border px-3 py-2 text-body-semibold tabular-nums transition-colors duration-150",
                          "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                          selected
                            ? "border-accent-500 bg-button-ghost-background text-button-ghost-foreground"
                            : "border-border-button-default bg-background-primary-default text-text-primary hover:bg-background-primary-hover",
                        )}
                      >
                        {formatCurrencyCop(amount)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-body-regular text-text-secondary">
                Esta campaña ya no recibe donaciones.
              </p>
            )}

            {error ? (
              <p className="text-body-regular text-text-error-primary" role="alert">
                {error}
              </p>
            ) : null}
          </ModalBody>

          <ModalFooter>
            <Button variant="secondary" onClick={close}>
              Cerrar
            </Button>
            {donatedAmount || !canDonate ? (
              <Button onClick={close}>Entendido</Button>
            ) : (
              <Button
                variant="primary"
                leadingIcon={pending ? ButtonSpinner : RiHeart3Line}
                aria-busy={pending || undefined}
                onClick={() => void handleDonate()}
              >
                {pending
                  ? "Registrando aporte"
                  : `Donar ${formatCurrencyCop(selectedAmount)}`}
              </Button>
            )}
          </ModalFooter>
        </>
      )}
    </Modal>
  );
}
