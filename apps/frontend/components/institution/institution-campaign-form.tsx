"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RiAddLine, RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { Input } from "@/components/base/input/input";
import { Textarea } from "@/components/base/textarea/textarea";
import { InstitutionCampaignMoneyFields } from "@/components/institution/institution-campaign-money-fields";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { PanelCampaignFormLoading } from "@/components/loading/panel-campaign-form-loading";
import { usePageReady } from "@/hooks/use-page-ready";
import { createCampaign } from "@/lib/campaign-store";
import {
  parseCopInput,
  validateCampaignDraft,
  type CampaignDraft,
} from "@/lib/campaigns";
import { waitForPaint } from "@/lib/wait-for-paint";

const EMPTY_MONEY = { title: "", amountCop: 0 };

function emptyDraft(): CampaignDraft {
  return {
    title: "",
    summary: "",
    location: "",
    impactHighlight: "",
    imageUrl: "",
    daysLeft: 30,
    goalCop: 0,
    budgetItems: [{ ...EMPTY_MONEY }, { ...EMPTY_MONEY }],
    deliverables: [""],
    paymentMilestones: [
      { title: "Arranque", amountCop: 0 },
      { title: "Avance", amountCop: 0 },
      { title: "Cierre", amountCop: 0 },
    ],
  };
}

export function InstitutionCampaignForm() {
  const router = useRouter();
  const { ready, account } = useInstitutionSession();
  const pageReady = usePageReady(ready);
  const [draft, setDraft] = useState<CampaignDraft>(emptyDraft);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!account) return <PanelCampaignFormLoading loading />;

  if (account.status !== "approved") {
    return (
      <PanelCampaignFormLoading loading={!pageReady}>
        <InstitutionLockedNotice
          title="Campañas bloqueadas"
          description="Cuando Renova apruebe tu institución y otorgue el Sello Renova, podrás publicar campañas."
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

  async function handleSubmit() {
    if (pending) return;
    const message = validateCampaignDraft(draft);
    if (message) {
      setError(message);
      return;
    }

    setPending(true);
    try {
      await waitForPaint();
      const campaign = createCampaign(
        {
          id: institution.id,
          name: institution.name,
          initials: institution.initials,
          avatarColor: "lime",
          verifiedAt: "Sello Renova · Verificada 2026",
        },
        draft,
      );
      router.push(`/panel/campanas/${campaign.id}`);
    } catch (cause) {
      setPending(false);
      setError(cause instanceof Error ? cause.message : "No se pudo crear la campaña.");
    }
  }

  return (
    <PanelCampaignFormLoading loading={!pageReady}>
    <form
      noValidate
      className="flex w-full flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit();
      }}
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Nueva campaña</h1>
        <p className="text-body-regular text-text-secondary">
          Carga meta, presupuesto, entregables e hitos de pago. El presupuesto y
          los hitos deben sumar exactamente la meta.
        </p>
      </div>

      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <Input
          label="Título"
          isRequired
          value={draft.title}
          onChange={(value) => update("title", value)}
        />
        <Textarea
          label="Descripción"
          isRequired
          rows={4}
          value={draft.summary}
          onChange={(value) => update("summary", value)}
        />
        <Input
          label="Ubicación"
          isRequired
          value={draft.location}
          onChange={(value) => update("location", value)}
        />
        <Input
          label="Impacto esperado"
          isRequired
          value={draft.impactHighlight}
          onChange={(value) => update("impactHighlight", value)}
        />
        <Input
          label="URL de imagen"
          hint="Si la dejas vacía se usa una imagen por defecto."
          value={draft.imageUrl}
          onChange={(value) => update("imageUrl", value)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Meta de recaudo (COP)"
            isRequired
            inputMode="numeric"
            value={draft.goalCop ? String(draft.goalCop) : ""}
            onChange={(value) => update("goalCop", parseCopInput(value))}
          />
          <Input
            label="Días de recaudo"
            isRequired
            inputMode="numeric"
            value={String(draft.daysLeft)}
            onChange={(value) => update("daysLeft", parseCopInput(value))}
          />
        </div>
      </section>

      <InstitutionCampaignMoneyFields
        title="Presupuesto"
        addLabel="Agregar rubro"
        itemLabel="Concepto"
        items={draft.budgetItems}
        goalCop={draft.goalCop}
        onChange={(budgetItems) => update("budgetItems", budgetItems)}
      />

      <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-headline-semibold text-text-primary">Entregables</h2>
          <Button
            type="button"
            variant="secondary"
            size="small"
            leadingIcon={RiAddLine}
            onClick={() => update("deliverables", [...draft.deliverables, ""])}
          >
            Agregar entregable
          </Button>
        </div>
        {draft.deliverables.map((item, index) => (
          <div key={`deliverable-${index}`} className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <Input
              aria-label={`Entregable ${index + 1}`}
              placeholder="Entregable"
              value={item}
              onChange={(value) => {
                const next = [...draft.deliverables];
                next[index] = value;
                update("deliverables", next);
              }}
            />
            <Button
              type="button"
              variant="ghost"
              iconOnly
              leadingIcon={RiDeleteBinLine}
              aria-label={`Quitar entregable ${index + 1}`}
              disabled={draft.deliverables.length === 1}
              onClick={() =>
                update(
                  "deliverables",
                  draft.deliverables.filter((_, itemIndex) => itemIndex !== index),
                )
              }
            />
          </div>
        ))}
      </section>

      <InstitutionCampaignMoneyFields
        title="Hitos de pago"
        addLabel="Agregar hito"
        itemLabel="Hito"
        items={draft.paymentMilestones}
        goalCop={draft.goalCop}
        onChange={(paymentMilestones) => update("paymentMilestones", paymentMilestones)}
      />

      {error ? (
        <p className="text-body-regular text-text-error-primary" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          leadingIcon={pending ? ButtonSpinner : undefined}
          aria-busy={pending || undefined}
        >
          {pending ? "Publicando campaña" : "Publicar campaña"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={pending}
          onClick={() => router.push("/panel/campanas")}
        >
          Cancelar
        </Button>
      </div>
    </form>
    </PanelCampaignFormLoading>
  );
}
