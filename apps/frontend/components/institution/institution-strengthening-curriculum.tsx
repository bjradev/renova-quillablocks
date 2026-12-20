"use client";

import type { Key } from "react-aria-components";
import {
  RiCalculatorLine,
  RiFlagLine,
  RiFolderChartLine,
  RiMegaphoneLine,
} from "@remixicon/react";
import { Accordion, AccordionItem } from "@/components/base/accordion/accordion";
import { InstitutionStrengtheningLesson } from "@/components/institution/institution-strengthening-lesson";
import {
  getModuleVideos,
  STRENGTHENING_MODULES,
} from "@/lib/institution-strengthening";

const MODULE_ICONS = {
  intro: RiFlagLine,
  marketing: RiMegaphoneLine,
  proyectos: RiFolderChartLine,
  contabilidad: RiCalculatorLine,
} as const;

export function InstitutionStrengtheningCurriculum({
  selectedId,
  watched,
  expandedKeys,
  onExpandedChange,
  onSelect,
}: {
  selectedId: string;
  watched: string[];
  expandedKeys: Set<Key>;
  onExpandedChange: (keys: Set<Key>) => void;
  onSelect: (videoId: string) => void;
}) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <h2 className="text-headline-semibold text-text-primary">
        Contenido del curso
      </h2>
      <Accordion
        variant="separated"
        allowsMultipleExpanded
        expandedKeys={expandedKeys}
        onExpandedChange={onExpandedChange}
        className="min-w-0"
      >
        {STRENGTHENING_MODULES.map((module) => {
          const videos = getModuleVideos(module.id);
          const moduleWatched = videos.filter((video) =>
            watched.includes(video.id),
          ).length;
          const icon =
            MODULE_ICONS[module.id as keyof typeof MODULE_ICONS] ?? RiFlagLine;

          return (
            <AccordionItem
              key={module.id}
              id={module.id}
              icon={icon}
              title={module.title}
              description={`${moduleWatched} de ${videos.length} · ${module.durationLabel}`}
            >
              <ul className="flex flex-col gap-1">
                {videos.map((video) => (
                  <li key={video.id}>
                    <InstitutionStrengtheningLesson
                      video={video}
                      selected={selectedId === video.id}
                      watched={watched.includes(video.id)}
                      onSelect={() => onSelect(video.id)}
                    />
                  </li>
                ))}
              </ul>
            </AccordionItem>
          );
        })}
      </Accordion>
    </section>
  );
}
