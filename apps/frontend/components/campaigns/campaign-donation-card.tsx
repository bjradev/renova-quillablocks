"use client";

import { useState } from "react";
import {
  RiCheckLine,
  RiGroupLine,
  RiHeart3Line,
  RiShieldCheckLine,
  RiTimeLine,
} from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { ProgressBar } from "@/components/base/progress/progress";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { CopAmount } from "@/components/institution/cop-amount";
import { donateToCampaign } from "@/lib/campaign-store";
import {
  canDonateToCampaign,
  DONATION_PRESETS_COP,
  formatCurrencyCop,
  getCampaignRemainingCop,
  getFundingPercentage,
  parseCopInput,
  validateDonationAmount,
  type Campaign,
} from "@/lib/campaigns";
import { waitForPaint } from "@/lib/wait-for-paint";
import { cx } from "@/utils/cx";

export interface CampaignDonationCardProps {
  campaign: Campaign;
  onClose: () => void;
  className?: string;
}

function defaultPresetFor(remainingCop: number): number | null {
  if (DONATION_PRESETS_COP[1] <= remainingCop) return DONATION_PRESETS_COP[1];
  return DONATION_PRESETS_COP.find((amount) => amount <= remainingCop) ?? null;
}

export function CampaignDonationCard({
  campaign,
  onClose,
  className,
}: CampaignDonationCardProps) {
  const remainingCop = getCampaignRemainingCop(campaign);
  const initialPreset = defaultPresetFor(remainingCop);

  const [selectedPreset, setSelectedPreset] = useState<number>(
    initialPreset ?? DONATION_PRESETS_COP[0],
  );
  const [customMode, setCustomMode] = useState(initialPreset === null);
  const [customInput, setCustomInput] = useState(
    initialPreset === null && remainingCop > 0
      ? remainingCop.toLocaleString("es-CO")
      : "",
  );
  const [donatedAmount, setDonatedAmount] = useState<number | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const percentage = getFundingPercentage(campaign.raisedCop, campaign.goalCop);
  const canDonate = canDonateToCampaign(campaign);
  const activeAmount = customMode ? parseCopInput(customInput) : selectedPreset;
  const amountError =
    activeAmount > 0 ? validateDonationAmount(campaign, activeAmount) : null;
  const exceedsRemaining = activeAmount > remainingCop && remainingCop > 0;
  const visibleError = amountError ?? submitError;

  async function handleDonate() {
    if (pending) return;
    const validationError = validateDonationAmount(campaign, activeAmount);
    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    setPending(true);
    try {
      await waitForPaint();
      donateToCampaign(campaign.id, activeAmount);
      setDonatedAmount(activeAmount);
      setSubmitError(null);
    } catch (cause) {
      setSubmitError(
        cause instanceof Error
          ? cause.message
          : "No se pudo registrar el aporte.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <aside
      aria-label="Aportar a esta campaña"
      className={cx(
        "flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-4 shadow-card sm:p-5",
        className,
      )}
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col">
            <span className="text-title-2-semibold text-text-primary tabular-nums">
              <CopAmount amount={campaign.raisedCop} />
            </span>
            <span className="text-caption-1-regular text-text-secondary tabular-nums">
              de <CopAmount amount={campaign.goalCop} />
            </span>
          </div>
          <Chip
            variant="bold"
            color={canDonate ? "lime" : "gray"}
            className="shrink-0 tabular-nums"
          >
            {percentage}%
          </Chip>
        </div>

        <ProgressBar
          aria-label={`Avance de la meta: ${percentage}%`}
          value={percentage}
          showValueLabel={false}
          size="md"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-caption-1-medium text-text-secondary tabular-nums">
          <span className="inline-flex items-center gap-1">
            <RiGroupLine className="size-3.5" aria-hidden />
            {campaign.donorsCount}{" "}
            {campaign.donorsCount === 1 ? "donante" : "donantes"}
          </span>
          {canDonate ? (
            <span className="inline-flex items-center gap-1">
              <RiTimeLine className="size-3.5" aria-hidden />
              {campaign.daysLeft}{" "}
              {campaign.daysLeft === 1 ? "día restante" : "días restantes"}
            </span>
          ) : (
            <span>
              {remainingCop <= 0 && campaign.status === "active"
                ? "Meta completada"
                : "Campaña finalizada"}
            </span>
          )}
        </div>
      </div>

      {donatedAmount ? (
        <div className="flex flex-col gap-3 rounded-2xl bg-background-secondary-default p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-button-ghost-background text-button-ghost-foreground">
              <RiCheckLine className="size-5" aria-hidden />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-body-semibold text-text-primary">
                ¡Gracias por tu aporte!
              </span>
              <span className="text-caption-1-regular text-text-secondary">
                Registramos {formatCurrencyCop(donatedAmount)} para{" "}
                {campaign.institution.name}.
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              className="w-full justify-center"
              onClick={onClose}
            >
              Listo
            </Button>
            {canDonate ? (
              <Button
                variant="secondary"
                size="small"
                className="w-full justify-center"
                onClick={() => {
                  const nextPreset = defaultPresetFor(remainingCop);
                  if (nextPreset !== null) {
                    setCustomMode(false);
                    setSelectedPreset(nextPreset);
                  } else {
                    setCustomMode(true);
                    setCustomInput(remainingCop.toLocaleString("es-CO"));
                  }
                  setDonatedAmount(null);
                  setSubmitError(null);
                }}
              >
                Hacer otro aporte
              </Button>
            ) : null}
          </div>
        </div>
      ) : canDonate ? (
        <div className="flex flex-col gap-3 border-t border-separator-border pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-body-semibold text-text-primary">
              Elige tu aporte
            </span>
            <span className="text-caption-1-medium text-text-tertiary">COP</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {DONATION_PRESETS_COP.map((amount) => {
              const disabled = amount > remainingCop;
              const selected = !customMode && selectedPreset === amount && !disabled;
              return (
                <button
                  key={amount}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  onClick={() => {
                    setCustomMode(false);
                    setSelectedPreset(amount);
                    setSubmitError(null);
                  }}
                  className={cx(
                    "rounded-2lg border px-3 py-2.5 text-body-semibold tabular-nums transition-colors duration-150",
                    "outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                    disabled
                      ? "cursor-not-allowed border-border-button-default bg-background-secondary-default text-text-tertiary opacity-55"
                      : selected
                        ? "cursor-pointer border-accent-500 bg-button-ghost-background text-button-ghost-foreground"
                        : "cursor-pointer border-border-button-default bg-background-primary-default text-text-primary hover:bg-background-primary-hover",
                  )}
                >
                  {formatCurrencyCop(amount)}
                </button>
              );
            })}
          </div>

          {customMode ? (
            <div className="flex flex-col gap-1.5">
              <Input
                aria-label="Otro monto en pesos colombianos"
                size="small"
                inputMode="numeric"
                placeholder={`Hasta ${remainingCop.toLocaleString("es-CO")}`}
                value={customInput}
                isInvalid={Boolean(visibleError)}
                hint={
                  <>
                    Faltan <CopAmount amount={remainingCop} /> para completar la
                    meta.
                  </>
                }
                errorMessage={visibleError ?? undefined}
                onChange={(value) => {
                  const digits = parseCopInput(value);
                  setCustomInput(
                    digits > 0 ? digits.toLocaleString("es-CO") : "",
                  );
                  setSubmitError(null);
                }}
                leadingAddon={
                  <span className="text-body-medium text-text-secondary">$</span>
                }
              />
              {exceedsRemaining ? (
                <button
                  type="button"
                  onClick={() => {
                    setCustomInput(remainingCop.toLocaleString("es-CO"));
                    setSubmitError(null);
                  }}
                  className="w-fit cursor-pointer rounded-sm text-caption-1-semibold text-accent-600 underline-offset-3 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  Ajustar al faltante (<CopAmount amount={remainingCop} />)
                </button>
              ) : null}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setCustomMode(true);
                setSubmitError(null);
              }}
              className="w-fit cursor-pointer self-start rounded-sm text-caption-1-semibold text-text-secondary underline-offset-3 transition-colors duration-150 hover:text-text-primary hover:underline outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              Ingresar otro monto
            </button>
          )}

          {!customMode && visibleError ? (
            <p className="text-caption-1-medium text-text-error-primary" role="alert">
              {visibleError}
            </p>
          ) : null}

          <Button
            variant="primary"
            className="w-full justify-center"
            leadingIcon={pending ? ButtonSpinner : RiHeart3Line}
            aria-busy={pending || undefined}
            disabled={activeAmount <= 0 || Boolean(amountError)}
            onClick={() => void handleDonate()}
          >
            {pending
              ? "Registrando aporte"
              : activeAmount > 0 && !amountError
                ? `Donar ${formatCurrencyCop(activeAmount)}`
                : "Ingresa un monto válido"}
          </Button>

          <p className="inline-flex items-center justify-center gap-1.5 text-center text-caption-1-regular text-text-tertiary">
            <RiShieldCheckLine
              className="size-3.5 shrink-0 text-accent-600"
              aria-hidden
            />
            Respaldado por Sello Renova
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 border-t border-separator-border pt-4">
          <p className="text-body-regular text-text-secondary">
            {remainingCop <= 0 && campaign.status === "active"
              ? "Esta campaña ya completó el 100% de su meta presupuestada."
              : "Esta campaña cerró su recaudo y ya no recibe donaciones."}
            {campaign.evidence.length > 0
              ? " Puedes revisar la evidencia de cierre en la galería."
              : ""}
          </p>
          <Button
            variant="secondary"
            className="w-full justify-center"
            onClick={onClose}
          >
            Cerrar
          </Button>
        </div>
      )}
    </aside>
  );
}
