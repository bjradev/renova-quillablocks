"use client";

import { RiDeleteBinLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { formatFileSize } from "@/components/base/file-upload/file-upload";
import { InstitutionCampaignFileUpload } from "@/components/institution/institution-campaign-file-upload";
import {
  CAMPAIGN_DOCUMENT_KIND_LABEL,
  type CampaignDocumentKind,
  type CampaignDraft,
  type CampaignDraftDocument,
} from "@/lib/campaigns";

function DocumentGroup({
  kind,
  hint,
  documents,
  onAdd,
  onRemove,
}: {
  kind: CampaignDocumentKind;
  hint: string;
  documents: CampaignDraftDocument[];
  onAdd: (file: File) => void;
  onRemove: (index: number) => void;
}) {
  const items = documents
    .map((document, index) => ({ document, index }))
    .filter(({ document }) => document.kind === kind);

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-headline-semibold text-text-primary">
          {CAMPAIGN_DOCUMENT_KIND_LABEL[kind]}
        </h2>
        <p className="text-body-regular text-text-secondary">{hint}</p>
      </div>
      <InstitutionCampaignFileUpload onUploadComplete={onAdd} />
      {items.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {items.map(({ document, index }) => (
            <li
              key={`${document.kind}-${document.name}-${index}`}
              className="flex items-center justify-between gap-3 rounded-2xl bg-background-secondary-default px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-body-medium text-text-primary">
                  {document.name}
                </p>
                <p className="text-caption-1-medium text-text-secondary">
                  {formatFileSize(document.size)}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                iconOnly
                leadingIcon={RiDeleteBinLine}
                aria-label={`Quitar ${document.name}`}
                onClick={() => onRemove(index)}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export function InstitutionCampaignDocumentsStep({
  draft,
  onChange,
}: {
  draft: CampaignDraft;
  onChange: (documents: CampaignDraftDocument[]) => void;
}) {
  function addDocument(kind: CampaignDocumentKind, file: File) {
    onChange([
      ...draft.supportingDocuments,
      { kind, name: file.name, size: file.size },
    ]);
  }

  return (
    <DocumentGroup
      kind="budget_support"
      hint="Cotizaciones o facturas que muestren de dónde salen los montos del presupuesto."
      documents={draft.supportingDocuments}
      onAdd={(file) => addDocument("budget_support", file)}
      onRemove={(index) =>
        onChange(draft.supportingDocuments.filter((_, itemIndex) => itemIndex !== index))
      }
    />
  );
}
