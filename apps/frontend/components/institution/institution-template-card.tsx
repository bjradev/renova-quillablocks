"use client";

import { RiFileExcel2Line, RiFilePdf2Line } from "@remixicon/react";
import {
  downloadInstitutionTemplate,
  formatTemplateSize,
  getTemplateSizeBytes,
} from "@/lib/institution-template-file";
import {
  getTemplateFileName,
  type InstitutionTemplate,
} from "@/lib/institution-templates";
import { cx } from "@/utils/cx";

const FORMAT_TILE = {
  pdf: "bg-status-rose-background text-status-rose-text",
  csv: "bg-status-lime-background text-status-lime-text",
} as const;

export function InstitutionTemplateCard({
  template,
}: {
  template: InstitutionTemplate;
}) {
  const fileName = getTemplateFileName(template);
  const size = formatTemplateSize(getTemplateSizeBytes(template));
  const Icon = template.format === "csv" ? RiFileExcel2Line : RiFilePdf2Line;

  return (
    <button
      type="button"
      onClick={() => downloadInstitutionTemplate(template)}
      aria-label={`Descargar ${fileName}`}
      className={cx(
        "flex w-full cursor-pointer items-center gap-3 rounded-2xl",
        "border border-border-button-default bg-background-primary-default p-3 text-left",
        "outline-none transition-colors duration-150 ease",
        "hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring",
      )}
    >
      <span
        className={cx(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          FORMAT_TILE[template.format],
        )}
      >
        <Icon className="size-5 shrink-0" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="line-clamp-2 text-body-medium text-text-primary">
          {fileName}
        </span>
        <span className="line-clamp-2 text-caption-1-medium text-text-secondary">
          {size} · {template.utility}
        </span>
      </span>
    </button>
  );
}
