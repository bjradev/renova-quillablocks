"use client";

import { FormSection } from "@/components/base/form/form-section";
import { Input } from "@/components/base/input/input";
import { InstitutionCampaignMoneyFields } from "@/components/institution/institution-campaign-money-fields";
import { InstitutionDocumentUpload } from "@/components/institution/institution-document-upload";
import {
  CAMPAIGN_DOCUMENT_KIND_LABEL,
  parseCopInput,
  type CampaignDraft,
} from "@/lib/campaigns";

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
    <div className="flex flex-col gap-7">
      <InstitutionCampaignMoneyFields
        title="En qué se va a usar el dinero"
        description="Cada línea es un uso concreto. La suma es la meta de la campaña."
        addLabel="Agregar uso"
        itemLabel="Uso del dinero"
        amountLabel="Monto"
        titlePlaceholder="Ej. Tambores"
        items={draft.budgetItems}
        onChange={(budgetItems) => onChange("budgetItems", budgetItems)}
      />

      <FormSection
        divided
        title={CAMPAIGN_DOCUMENT_KIND_LABEL.budget_support}
        description="Muestran de dónde salen los montos. Sube al menos un archivo."
      >
        <InstitutionDocumentUpload
          files={draft.supportingDocuments}
          onAdd={(file) =>
            onChange("supportingDocuments", [
              ...draft.supportingDocuments,
              { ...file, kind: "budget_support" },
            ])
          }
          onRemove={(id) =>
            onChange(
              "supportingDocuments",
              draft.supportingDocuments.filter((item) => item.id !== id),
            )
          }
        />
      </FormSection>

      <FormSection
        divided
        title="Plazo"
        description="Cuánto tiempo estará abierta la campaña para recibir donaciones."
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Input
            label="Días para reunir el dinero"
            hint="Se cuentan desde que Renova publique la campaña."
            placeholder="30"
            isRequired
            inputMode="numeric"
            trailingAddon={
              <span className="select-none text-caption-1-medium text-text-secondary">
                días
              </span>
            }
            inputClassName="tabular-nums"
            value={draft.daysLeft ? String(draft.daysLeft) : ""}
            onChange={(value) => onChange("daysLeft", parseCopInput(value))}
          />
        </div>
      </FormSection>
    </div>
  );
}
