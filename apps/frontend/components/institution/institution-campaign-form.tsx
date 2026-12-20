"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePollar } from "@pollar/react";
import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { LoadError } from "@/components/campaigns/load-error";
import { InstitutionCampaignMoneyStep } from "@/components/institution/institution-campaign-money-step";
import { InstitutionCampaignProjectStep } from "@/components/institution/institution-campaign-project-step";
import { InstitutionCampaignResultsStep } from "@/components/institution/institution-campaign-results-step";
import { InstitutionCampaignReviewStep } from "@/components/institution/institution-campaign-review-step";
import { InstitutionCampaignStepper } from "@/components/institution/institution-campaign-stepper";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelCampaignFormLoading } from "@/components/loading/panel-campaign-form-loading";
import {
  useInstitutionCampaign,
  useRefreshCampaigns,
} from "@/hooks/use-campaigns";
import { usePageReady } from "@/hooks/use-page-ready";
import { saveCampaignDraft, submitCampaign } from "@/lib/campaign-api";
import {
  CAMPAIGN_WIZARD_STEPS,
  campaignToDraft,
  emptyCampaignDraft,
  resumeCampaignStepIndex,
  validateCampaignStep,
  type CampaignDraft,
  type CampaignWizardStepId,
} from "@/lib/campaigns";

export function InstitutionCampaignForm({ draftId }: { draftId?: string }) {
  const router = useRouter();
  const { ready, account } = useInstitutionSession();
  const { getClient } = usePollar();
  const refreshCampaigns = useRefreshCampaigns();
  const {
    campaign: requestedCampaign,
    ready: campaignsReady,
    error: loadError,
    refetch,
  } = useInstitutionCampaign(draftId);
  const pageReady = usePageReady(ready && campaignsReady);
  const loadKey =
    campaignsReady && !loadError && account
      ? `${account.id}:${draftId ?? "new"}`
      : null;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<CampaignDraft>(emptyCampaignDraft);
  const [savedId, setSavedId] = useState<string | undefined>(draftId);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"save" | "submit" | null>(null);

  if (loadKey && loadedKey !== loadKey && account) {
    const promotingNewDraft =
      loadedKey === `${account.id}:new` &&
      Boolean(draftId) &&
      savedId === draftId;
    setLoadedKey(loadKey);
    if (!promotingNewDraft) {
      const canResume =
        requestedCampaign &&
        requestedCampaign.institutionId === account.id &&
        requestedCampaign.status === "draft";
      const nextDraft = canResume
        ? campaignToDraft(requestedCampaign)
        : emptyCampaignDraft();
      setDraft(nextDraft);
      setSavedId(canResume ? requestedCampaign.id : undefined);
      setStepIndex(
        canResume
          ? resumeCampaignStepIndex(nextDraft, requestedCampaign.wizardStep)
          : 0,
      );
    }
  }

  const step = CAMPAIGN_WIZARD_STEPS[stepIndex];

  if (!account) return <PanelCampaignFormLoading loading />;

  if (account.status !== "approved") {
    return (
      <PanelCampaignFormLoading loading={!pageReady}>
        <InstitutionLockedNotice
          title="Campañas bloqueadas"
          description="Cuando Renova apruebe tu organización y otorgue el Sello Renova, podrás crear campañas."
          href="/panel"
          action="Volver a la guía"
        />
      </PanelCampaignFormLoading>
    );
  }

  if (loadError) {
    return <LoadError message={loadError} onRetry={() => void refetch()} />;
  }

  function update<K extends keyof CampaignDraft>(
    key: K,
    value: CampaignDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  async function persistDraft(
    wizardStep: CampaignWizardStepId = step?.id ?? "project",
  ) {
    const id = await saveCampaignDraft(getClient(), draft, wizardStep, savedId);
    setSavedId(id);
    await refreshCampaigns();
    if (draftId !== id) router.replace(`/panel/campanas/nueva?draft=${id}`);
    return id;
  }

  async function handleSave() {
    if (pending) return;
    setPending("save");
    try {
      await persistDraft();
      setError(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar el borrador.",
      );
    } finally {
      setPending(null);
    }
  }

  async function handleContinue() {
    if (pending || !step) return;
    const message = validateCampaignStep(step.id, draft);
    if (message) {
      setError(message);
      return;
    }
    setPending("save");
    try {
      const nextIndex = Math.min(
        stepIndex + 1,
        CAMPAIGN_WIZARD_STEPS.length - 1,
      );
      await persistDraft(CAMPAIGN_WIZARD_STEPS[nextIndex]?.id ?? "review");
      setStepIndex(nextIndex);
      setError(null);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo guardar el avance.",
      );
    } finally {
      setPending(null);
    }
  }

  async function handleSubmit() {
    if (pending) return;
    const message = validateCampaignStep("review", draft);
    if (message) {
      setError(message);
      return;
    }
    setPending("submit");
    try {
      const id = await persistDraft("review");
      await submitCampaign(getClient(), id);
      await refreshCampaigns();
      router.push(`/panel/campanas/${id}`);
    } catch (cause) {
      setPending(null);
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo enviar la campaña.",
      );
    }
  }

  function goToStep(nextIndex: number) {
    const bounded = Math.max(
      0,
      Math.min(nextIndex, CAMPAIGN_WIZARD_STEPS.length - 1),
    );
    setStepIndex(bounded);
    setError(null);
  }

  return (
    <PanelCampaignFormLoading loading={!pageReady || loadedKey === null}>
      <form
        noValidate
        className="flex w-full flex-col gap-7"
        onSubmit={(event) => {
          event.preventDefault();
          if (step?.id === "review") void handleSubmit();
          else void handleContinue();
        }}
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-semibold text-text-primary">
            Nueva campaña
          </h1>
          <p className="text-body-regular text-text-secondary">
            Te guiamos paso a paso. Al final, el equipo de Renova revisa la
            solicitud antes de publicarla.
          </p>
        </div>

        <InstitutionCampaignStepper
          steps={CAMPAIGN_WIZARD_STEPS}
          stepIndex={stepIndex}
          disabled={Boolean(pending)}
          onSelectStep={goToStep}
        />

        {step?.id === "project" ? (
          <InstitutionCampaignProjectStep draft={draft} onChange={update} />
        ) : null}
        {step?.id === "money" ? (
          <InstitutionCampaignMoneyStep draft={draft} onChange={update} />
        ) : null}
        {step?.id === "results" ? (
          <InstitutionCampaignResultsStep draft={draft} onChange={update} />
        ) : null}
        {step?.id === "review" ? (
          <InstitutionCampaignReviewStep
            draft={draft}
            onEditStep={(stepId) => {
              const target = CAMPAIGN_WIZARD_STEPS.findIndex(
                (item) => item.id === stepId,
              );
              if (target >= 0) goToStep(target);
            }}
          />
        ) : null}

        {error ? <FormAlert message={error} /> : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-separator-border pt-5">
          <div className="flex flex-wrap items-center gap-2">
            {stepIndex > 0 ? (
              <Button
                type="button"
                variant="secondary"
                leadingIcon={RiArrowLeftLine}
                disabled={Boolean(pending)}
                onClick={() => goToStep(stepIndex - 1)}
              >
                Atrás
              </Button>
            ) : null}
            <Button
              type="button"
              variant="secondary"
              disabled={Boolean(pending)}
              onClick={() => void handleSave()}
            >
              Guardar borrador
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={Boolean(pending)}
              onClick={() => router.push("/panel/campanas")}
            >
              Salir
            </Button>
          </div>

          <Button
            type="submit"
            leadingIcon={pending ? ButtonSpinner : undefined}
            trailingIcon={
              !pending && step?.id !== "review" ? RiArrowRightLine : undefined
            }
            aria-busy={pending ? true : undefined}
          >
            {pending === "submit"
              ? "Enviando a revisión"
              : pending === "save"
                ? "Guardando"
                : step?.id === "review"
                  ? "Enviar a revisión de Renova"
                  : "Continuar"}
          </Button>
        </div>
      </form>
    </PanelCampaignFormLoading>
  );
}
