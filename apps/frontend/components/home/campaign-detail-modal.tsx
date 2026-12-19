"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import {
  RiCheckLine,
  RiCheckboxCircleLine,
  RiGroupLine,
  RiHeart3Line,
  RiLeafLine,
  RiMapPin2Line,
  RiTimeLine,
  RiVerifiedBadgeFill,
} from "@remixicon/react";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Chip } from "@/components/base/badges/chip";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { ProgressBar } from "@/components/base/progress/progress";
import {
  formatCurrencyUsd,
  getFundingPercentage,
  type Campaign,
} from "@/lib/campaigns";
import { cx } from "@/utils/cx";

const DONATION_PRESETS = [15, 35, 75, 150] as const;

export interface CampaignDetailModalProps {
  campaign: Campaign | null;
  onClose: () => void;
}

export function CampaignDetailModal({
  campaign,
  onClose,
}: CampaignDetailModalProps) {
  const [selectedAmount, setSelectedAmount] = useState<number>(35);
  const [donated, setDonated] = useState(false);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setDonated(false);
      onClose();
    }
  };

  if (!campaign) return null;

  const percentage = getFundingPercentage(campaign.raisedUsd, campaign.goalUsd);

  return (
    <Modal isOpen onOpenChange={handleOpenChange} size="lg">
      {({ close }) => (
        <>
          <ModalHeader
            title={campaign.title}
            description={campaign.institution.verifiedAt}
            closeLabel="Cerrar detalle de campaña"
          />

          <ModalBody className="flex flex-col gap-5">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border-button-default bg-background-secondary-default">
              <img
                src={campaign.imageUrl}
                alt={campaign.imageAlt}
                className="size-full object-cover"
              />
              <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default/90 px-3 py-1 text-caption-1-semibold text-text-primary backdrop-blur-md">
                  <RiMapPin2Line className="size-3.5 text-accent-600" aria-hidden />
                  {campaign.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default/90 px-3 py-1 text-caption-1-semibold text-text-primary backdrop-blur-md">
                  <RiLeafLine className="size-3.5 text-accent-600" aria-hidden />
                  {campaign.impactHighlight}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-3.5">
              <div className="flex items-center gap-2.5">
                <Avatar
                  size="md"
                  color={campaign.institution.avatarColor}
                  initials={campaign.institution.initials}
                />
                <div className="flex flex-col">
                  <span className="inline-flex items-center gap-1.5 text-body-semibold text-text-primary">
                    {campaign.institution.name}
                    <RiVerifiedBadgeFill
                      className="size-4 text-accent-600"
                      aria-label="Sello Renova"
                    />
                  </span>
                  <span className="text-caption-1-regular text-text-secondary">
                    {campaign.institution.verifiedAt}
                  </span>
                </div>
              </div>
              <Chip variant="caption" color="lime">
                Sello Renova
              </Chip>
            </div>

            <p className="text-body-regular text-text-secondary">{campaign.summary}</p>

            <div className="flex flex-col gap-2.5 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
              <span className="text-body-semibold text-text-primary">
                ¿Qué logra tu donación en este territorio?
              </span>
              <ul className="flex flex-col gap-2">
                {campaign.impactMilestones.map((milestone) => (
                  <li
                    key={milestone}
                    className="flex items-start gap-2 text-body-regular text-text-secondary"
                  >
                    <RiCheckboxCircleLine
                      className="mt-0.5 size-4 shrink-0 text-accent-600"
                      aria-hidden
                    />
                    <span>{milestone}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-4">
              <ProgressBar
                label="Avance de la meta"
                value={percentage}
                size="lg"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 text-body-medium">
                <span className="text-text-primary tabular-nums">
                  {formatCurrencyUsd(campaign.raisedUsd)} recaudados de{" "}
                  {formatCurrencyUsd(campaign.goalUsd)}
                </span>
                <div className="flex items-center gap-4 text-caption-1-medium text-text-secondary tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <RiGroupLine className="size-3.5" aria-hidden />
                    {campaign.donorsCount} donantes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <RiTimeLine className="size-3.5" aria-hidden />
                    {campaign.daysLeft} días restantes
                  </span>
                </div>
              </div>
            </div>

            {donated ? (
              <div className="flex items-center gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-button-ghost-background text-button-ghost-foreground">
                  <RiCheckLine className="size-5" aria-hidden />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-body-semibold text-text-primary">
                    Aporte de {formatCurrencyUsd(selectedAmount)} preparado
                  </span>
                  <span className="text-caption-1-regular text-text-secondary">
                    Próximamente conectarás tu método de pago para completar la donación a{" "}
                    {campaign.institution.name}.
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <span className="text-body-medium text-text-primary">
                  Elige tu aporte para esta causa (USD)
                </span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {DONATION_PRESETS.map((amount) => {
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
                        {formatCurrencyUsd(amount)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </ModalBody>

          <ModalFooter>
            <Button variant="secondary" onClick={close}>
              Cerrar
            </Button>
            {donated ? (
              <Button onClick={close}>Entendido</Button>
            ) : (
              <Button
                variant="primary"
                leadingIcon={RiHeart3Line}
                onClick={() => setDonated(true)}
              >
                Donar {formatCurrencyUsd(selectedAmount)}
              </Button>
            )}
          </ModalFooter>
        </>
      )}
    </Modal>
  );
}
