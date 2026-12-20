"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { InstitutionCampaignDocumentsStep } from "@/components/institution/institution-campaign-documents-step";
import { InstitutionCampaignMoneyStep } from "@/components/institution/institution-campaign-money-step";
import { InstitutionCampaignProjectStep } from "@/components/institution/institution-campaign-project-step";
import { InstitutionCampaignResultsStep } from "@/components/institution/institution-campaign-results-step";
import { InstitutionCampaignReviewStep } from "@/components/institution/institution-campaign-review-step";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelCampaignFormLoading } from "@/components/loading/panel-campaign-form-loading";
import { useCampaign, useCampaignStoreReady } from "@/hooks/use-campaign-store";
import { usePageReady } from "@/hooks/use-page-ready";
import {
  saveCampaignDraft,
  submitCampaignForReview,
} from "@/lib/campaign-store";
import {
  CAMPAIGN_WIZARD_STEPS,
  campaignToDraft,
  emptyCampaignDraft,
  resumeCampaignStepIndex,
  validateCampaignStep,
  type CampaignDraft,
  type CampaignWizardStepId,
} from "@/lib/campaigns";
import { waitForPaint } from "@/lib/wait-for-paint";
import { cx } from "@/utils/cx";

export function InstitutionCampaignForm({
  draftId,
}: {
  draftId?: string;
}) {
  const router = useRouter();
  const { ready, account } = useInstitutionSession();
  const storeReady = useCampaignStoreReady();
  const pageReady = usePageReady(ready && storeReady);
  const requestedCampaign = useCampaign(draftId ?? "");
  const loadKey =
    storeReady && account ? `${account.id}:${draftId ?? "new"}` : null;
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

  const institution = account;

  function update<K extends keyof CampaignDraft>(key: K, value: CampaignDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  async function persistDraft(
    wizardStep: CampaignWizardStepId = step?.id ?? "project",
  ) {
    const campaign = saveCampaignDraft(
      {
        id: institution.id,
        name: institution.name,
        initials: institution.initials,
        avatarColor: "lime",
        verifiedAt: "Sello Renova · Verificada 2026",
      },
      draft,
      savedId,
      wizardStep,
    );
    setSavedId(campaign.id);
    if (draftId !== campaign.id) {
      router.replace(`/panel/campanas/nueva?draft=${campaign.id}`);
    }
    return campaign;
  }

  async function handleSave() {
    if (pending) return;
    setPending("save");
    try {
      await waitForPaint();
      await persistDraft();
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo guardar el borrador.");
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
      await waitForPaint();
      const nextIndex = Math.min(
        stepIndex + 1,
        CAMPAIGN_WIZARD_STEPS.length - 1,
      );
      await persistDraft(CAMPAIGN_WIZARD_STEPS[nextIndex]?.id ?? "review");
      setStepIndex(nextIndex);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo guardar el avance.");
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
      await waitForPaint();
      const campaign = submitCampaignForReview(
        {
          id: institution.id,
          name: institution.name,
          initials: institution.initials,
          avatarColor: "lime",
          verifiedAt: "Sello Renova · Verificada 2026",
        },
        draft,
        savedId,
      );
      router.push(`/panel/campanas/${campaign.id}`);
    } catch (cause) {
      setPending(null);
      setError(
        cause instanceof Error ? cause.message : "No se pudo enviar la campaña.",
      );
    }
  }

  return (
    <PanelCampaignFormLoading loading={!pageReady || loadedKey === null}>
      <form
        noValidate
        className="flex w-full flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (step?.id === "review") void handleSubmit();
          else void handleContinue();
        }}
      >
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-medium text-text-primary">Nueva campaña</h1>
          <p className="text-body-regular text-text-secondary">
            Te guiamos paso a paso. Al final, el equipo de Renova revisa la
            solicitud antes de publicarla.
          </p>
        </div>

        <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-caption-1-semibold text-text-secondary">
                Paso {stepIndex + 1} de {CAMPAIGN_WIZARD_STEPS.length}
              </p>
              <h2 className="text-title-2-medium text-text-primary">
                {step?.title}
              </h2>
              <p className="text-body-regular text-text-secondary">
                {step?.description}
              </p>
            </div>
          </div>
          <div className="flex gap-1" aria-hidden>
            {CAMPAIGN_WIZARD_STEPS.map((item, index) => (
              <span
                key={item.id}
                className={cx(
                  "h-1.5 flex-1 rounded-full",
                  index <= stepIndex
                    ? "bg-accent-600"
                    : "bg-background-tertiary-default",
                )}
              />
            ))}
          </div>
        </section>

        {step?.id === "project" ? (
          <InstitutionCampaignProjectStep draft={draft} onChange={update} />
        ) : null}
        {step?.id === "money" ? (
          <InstitutionCampaignMoneyStep draft={draft} onChange={update} />
        ) : null}
        {step?.id === "results" ? (
          <InstitutionCampaignResultsStep draft={draft} onChange={update} />
        ) : null}
        {step?.id === "documents" ? (
          <InstitutionCampaignDocumentsStep
            draft={draft}
            onChange={(supportingDocuments) =>
              update("supportingDocuments", supportingDocuments)
            }
          />
        ) : null}
        {step?.id === "review" ? (
          <InstitutionCampaignReviewStep draft={draft} />
        ) : null}

        {error ? (
          <p className="text-body-regular text-text-error-primary" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap gap-3">
          {stepIndex > 0 ? (
            <Button
              type="button"
              variant="secondary"
              disabled={Boolean(pending)}
              onClick={() => {
                const nextIndex = Math.max(stepIndex - 1, 0);
                setStepIndex(nextIndex);
                setError(null);
                if (savedId) {
                  void persistDraft(
                    CAMPAIGN_WIZARD_STEPS[nextIndex]?.id ?? "project",
                  );
                }
              }}
            >
              Atrás
            </Button>
          ) : null}
          <Button
            type="submit"
            leadingIcon={pending ? ButtonSpinner : undefined}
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
      </form>
    </PanelCampaignFormLoading>
  );
}
