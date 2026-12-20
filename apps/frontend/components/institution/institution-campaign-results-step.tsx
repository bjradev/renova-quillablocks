"use client";

import { InstitutionCampaignMoneyFields } from "@/components/institution/institution-campaign-money-fields";
import { sumAmountCop, type CampaignDraft } from "@/lib/campaigns";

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
    <InstitutionCampaignMoneyFields
      title="Qué van a entregar y cuánto libera"
      description="Escribe entregables que se puedan comprobar con fotos o facturas, en orden. Cuando Renova aprueba la evidencia de uno, se libera su pago. No pongas nombres de personas: quedan escritos en la blockchain."
      addLabel="Agregar entregable"
      itemLabel="Entregable"
      amountLabel="Pago"
      titlePlaceholder="Ej. Tambores comprados y entregados al grupo"
      items={draft.paymentMilestones}
      goalCop={sumAmountCop(draft.budgetItems)}
      onChange={(paymentMilestones) =>
        onChange("paymentMilestones", paymentMilestones)
      }
    />
  );
}
