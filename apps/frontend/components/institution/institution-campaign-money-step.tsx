"use client";

import { Input } from "@/components/base/input/input";
import { InstitutionCampaignMoneyFields } from "@/components/institution/institution-campaign-money-fields";
import { parseCopInput, type CampaignDraft } from "@/lib/campaigns";

export function InstitutionCampaignMoneyStep({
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
      <section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Cuánto dinero necesitan"
            hint="Escribe el valor en pesos, sin puntos ni signos."
            placeholder="Ej. 8000000"
            isRequired
            inputMode="numeric"
            value={draft.goalCop ? String(draft.goalCop) : ""}
            onChange={(value) => onChange("goalCop", parseCopInput(value))}
          />
          <Input
            label="Días para reunir el dinero"
            hint="Cuántos días estará abierta la campaña."
            placeholder="Ej. 30"
            isRequired
            inputMode="numeric"
            value={String(draft.daysLeft)}
            onChange={(value) => onChange("daysLeft", parseCopInput(value))}
          />
        </div>
      </section>
      <InstitutionCampaignMoneyFields
        title="En qué se va a usar el dinero"
        description="Cada línea es un uso concreto, como plántulas, jornales o transporte."
        addLabel="Agregar uso"
        itemLabel="Uso del dinero"
        titlePlaceholder="Ej. Plántulas de mangle"
        items={draft.budgetItems}
        goalCop={draft.goalCop}
        onChange={(budgetItems) => onChange("budgetItems", budgetItems)}
      />
    </div>
  );
}
