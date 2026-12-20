"use client";

import { RiAddLine, RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { InstitutionCampaignMoneyFields } from "@/components/institution/institution-campaign-money-fields";
import type { CampaignDraft } from "@/lib/campaigns";

export function InstitutionCampaignResultsStep({
  draft,
  onChange,
}: {
  draft: CampaignDraft;
  onChange: <K extends keyof CampaignDraft>(
    key: K,
    value: CampaignDraft[K],
  ) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-headline-semibold text-text-primary">
              Qué van a lograr
            </h2>
            <p className="text-body-regular text-text-secondary">
              Resultados que se puedan ver al terminar, como árboles sembrados o
              familias capacitadas.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="small"
            leadingIcon={RiAddLine}
            onClick={() => onChange("deliverables", [...draft.deliverables, ""])}
          >
            Agregar resultado
          </Button>
        </div>
        {draft.deliverables.map((item, index) => (
          <div
            key={`deliverable-${index}`}
            className="grid gap-3 sm:grid-cols-[1fr_auto]"
          >
            <Input
              aria-label={`Resultado ${index + 1}`}
              placeholder="Ej. 12.000 plántulas sembradas"
              value={item}
              onChange={(value) => {
                const next = [...draft.deliverables];
                next[index] = value;
                onChange("deliverables", next);
              }}
            />
            <Button
              type="button"
              variant="ghost"
              iconOnly
              leadingIcon={RiDeleteBinLine}
              aria-label={`Quitar resultado ${index + 1}`}
              disabled={draft.deliverables.length === 1}
              onClick={() =>
                onChange(
                  "deliverables",
                  draft.deliverables.filter((_, itemIndex) => itemIndex !== index),
                )
              }
            />
          </div>
        ))}
      </section>
      <InstitutionCampaignMoneyFields
        title="Cuándo se entrega el dinero"
        description="El dinero se libera por etapas. La suma de esas etapas debe ser igual a lo que necesitan."
        addLabel="Agregar momento"
        itemLabel="Momento de pago"
        titlePlaceholder="Ej. Arranque de la siembra"
        items={draft.paymentMilestones}
        goalCop={draft.goalCop}
        onChange={(paymentMilestones) =>
          onChange("paymentMilestones", paymentMilestones)
        }
      />
    </div>
  );
}
