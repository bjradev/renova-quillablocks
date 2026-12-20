"use client";

import { InstitutionFileCard } from "@/components/institution/institution-file-card";
import {
  downloadInstitutionTemplate,
  formatTemplateSize,
  getTemplateSizeBytes,
} from "@/lib/institution-template-file";
import {
  getTemplateFileName,
  type InstitutionTemplate,
} from "@/lib/institution-templates";

export function InstitutionTemplateCard({
  template,
}: {
  template: InstitutionTemplate;
}) {
  const fileName = getTemplateFileName(template);
  const size = formatTemplateSize(getTemplateSizeBytes(template));

  return (
    <InstitutionFileCard
      fileName={fileName}
      meta={`${size} · ${template.utility}`}
      onDownload={() => downloadInstitutionTemplate(template)}
    />
  );
}
