"use client";

import { useMemo, useState } from "react";
import { SearchField } from "@/components/base/search-field/search-field";
import { PillTab, PillTabList } from "@/components/base/tabs/pill-tab";
import { InstitutionTemplateCard } from "@/components/institution/institution-template-card";
import { InstitutionTemplateFolder } from "@/components/institution/institution-template-folder";
import {
  formatTemplateSize,
  getTemplateSizeBytes,
} from "@/lib/institution-template-file";
import {
  INSTITUTION_TEMPLATES,
  TEMPLATE_GROUPS,
  matchesTemplateQuery,
  type TemplateFormat,
} from "@/lib/institution-templates";

const FORMAT_FILTERS: Array<{ id: "all" | TemplateFormat; label: string }> = [
  { id: "all", label: "Todas" },
  { id: "pdf", label: "PDF" },
  { id: "csv", label: "Hojas" },
];

const FOLDER_GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(min(100%,168px),1fr))] gap-3";
const FILE_GRID =
  "grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-3";

export function InstitutionTemplateLibrary() {
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState<"all" | TemplateFormat>("all");
  const [group, setGroup] = useState<string | null>(null);
  const normalizedQuery = query.trim().toLowerCase();

  const folders = useMemo(
    () =>
      TEMPLATE_GROUPS.map((name) => {
        const templates = INSTITUTION_TEMPLATES.filter(
          (template) => template.group === name,
        );
        const bytes = templates.reduce(
          (sum, template) => sum + getTemplateSizeBytes(template),
          0,
        );
        return {
          name,
          count: templates.length,
          meta: `${templates.length} archivos · ${formatTemplateSize(bytes)}`,
        };
      }),
    [],
  );

  const visible = useMemo(
    () =>
      INSTITUTION_TEMPLATES.filter((template) => {
        if (group && template.group !== group) return false;
        if (format !== "all" && template.format !== format) return false;
        if (!normalizedQuery) return true;
        return matchesTemplateQuery(template, normalizedQuery);
      }),
    [format, group, normalizedQuery],
  );

  return (
    <div className="flex w-full flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-headline-semibold text-text-primary">Carpetas</h2>
        <ul className={FOLDER_GRID}>
          {folders.map((folder) => (
            <li key={folder.name} className="min-w-0">
              <InstitutionTemplateFolder
                name={folder.name}
                meta={folder.meta}
                selected={group === folder.name}
                onSelect={() =>
                  setGroup((current) =>
                    current === folder.name ? null : folder.name,
                  )
                }
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-headline-semibold text-text-primary">
          {group ?? "Todas las plantillas"}
        </h2>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <PillTabList
            aria-label="Filtrar por tipo de archivo"
            className="flex w-full flex-wrap lg:w-auto"
          >
            {FORMAT_FILTERS.map((item) => (
              <PillTab
                key={item.id}
                variant="gray"
                isSelected={format === item.id}
                onSelect={() => setFormat(item.id)}
              >
                {item.label}
              </PillTab>
            ))}
          </PillTabList>
          <SearchField
            aria-label="Buscar plantillas"
            placeholder="Buscar plantillas..."
            clearLabel="Limpiar búsqueda"
            value={query}
            onChange={setQuery}
            className="w-full lg:max-w-72"
          />
        </div>
        {visible.length === 0 ? (
          <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
            <p className="text-body-regular text-text-secondary">
              Ninguna plantilla coincide con los filtros.
            </p>
          </section>
        ) : (
          <ul className={FILE_GRID}>
            {visible.map((template) => (
              <li key={template.id} className="min-w-0">
                <InstitutionTemplateCard template={template} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
