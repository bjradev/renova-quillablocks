"use client";

import { useState } from "react";
import type { Key } from "react-aria-components";
import { Button } from "@/components/base/buttons/button";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { InstitutionLockedNotice } from "@/components/institution/institution-locked-notice";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { InstitutionStrengtheningCurriculum } from "@/components/institution/institution-strengthening-curriculum";
import { InstitutionStrengtheningSeal } from "@/components/institution/institution-strengthening-seal";
import { InstitutionVideoPlayer } from "@/components/institution/institution-video-player";
import { PanelStrengtheningLoading } from "@/components/loading/panel-strengthening-loading";
import { useOnboarding } from "@/hooks/use-onboarding";
import { usePageReady } from "@/hooks/use-page-ready";
import {
  getStrengtheningVideo,
  STRENGTHENING_VIDEO_IDS,
  STRENGTHENING_VIDEO_SRC,
  STRENGTHENING_VIDEOS,
} from "@/lib/institution-strengthening";

export function InstitutionStrengthening() {
  const { ready, account, session } = useInstitutionSession();
  const { watchedVideoIds, completeVideo } = useOnboarding();
  const pageReady = usePageReady(ready);
  // Video terminado que no se pudo guardar, para reintentar sin volver a verlo.
  const [unsavedId, setUnsavedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedId, setSelectedId] = useState(STRENGTHENING_VIDEO_IDS[0] ?? "v00");
  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(
    () => new Set(["intro"]),
  );

  const completed = Boolean(session?.progress.strengtheningCompleted);
  const watched = completed ? STRENGTHENING_VIDEO_IDS : watchedVideoIds;
  const selected = getStrengtheningVideo(selectedId) ?? STRENGTHENING_VIDEOS[0];
  const watchedCount = watched.length;
  const percent = Math.round((watchedCount / STRENGTHENING_VIDEOS.length) * 100);

  if (!account || !session) return <PanelStrengtheningLoading loading />;

  const financeReady = session.progress.financePassed;
  const approved = account.status === "approved";

  const openVideo = (videoId: string) => {
    setSelectedId(videoId);
    const video = getStrengtheningVideo(videoId);
    if (!video) return;
    setExpandedKeys((current) => {
      if (current.has(video.moduleId)) return current;
      const next = new Set(current);
      next.add(video.moduleId);
      return next;
    });
  };

  const handleCompleted = async (videoId: string) => {
    if (watched.includes(videoId)) return;
    setSaving(true);
    try {
      const nextWatched = await completeVideo(videoId);
      setUnsavedId(null);
      const upcoming = STRENGTHENING_VIDEO_IDS.find(
        (id) => !nextWatched.includes(id),
      );
      if (upcoming) openVideo(upcoming);
    } catch {
      setUnsavedId(videoId);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PanelStrengtheningLoading loading={!pageReady}>
      <div className="flex w-full min-w-0 flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-medium text-text-primary">Fortalecimiento</h1>
          <p className="text-body-regular text-text-secondary">
            Prepara tu organización para obtener el Sello Renova.
          </p>
        </div>

        <InstitutionStrengtheningSeal
          approved={approved}
          sealSubmitted={session.progress.sealSubmitted}
          completed={completed}
          watchedCount={watchedCount}
          totalVideos={STRENGTHENING_VIDEOS.length}
          percent={percent}
        />

        {!financeReady ? (
          <InstitutionLockedNotice
            title="Primero completa la evaluación de fondos"
            description="El fortalecimiento se abre cuando demuestras conocimientos de finanzas y gestión de donaciones."
            href="/panel"
            action="Ir al onboarding"
          />
        ) : (
          <>
            <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)]">
              {selected ? (
                <section className="flex min-w-0 flex-col gap-3">
                  <InstitutionVideoPlayer
                    key={selected.id}
                    src={STRENGTHENING_VIDEO_SRC}
                    title={`${selected.code}. ${selected.title}`}
                    completed={watched.includes(selected.id)}
                    onCompleted={() => void handleCompleted(selected.id)}
                  />
                  {unsavedId ? (
                    <div
                      role="alert"
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-button-default bg-background-secondary-default p-4"
                    >
                      <p className="text-body-regular text-text-error-primary">
                        No pudimos guardar el video que terminaste.
                      </p>
                      <Button
                        size="small"
                        leadingIcon={saving ? ButtonSpinner : undefined}
                        aria-busy={saving || undefined}
                        onClick={() => {
                          if (!saving) void handleCompleted(unsavedId);
                        }}
                      >
                        Reintentar
                      </Button>
                    </div>
                  ) : null}
                  <div className="flex flex-col gap-1">
                    <h2 className="text-headline-semibold text-text-primary">
                      {selected.code}. {selected.title}
                    </h2>
                    <p className="text-body-regular text-text-secondary">
                      {selected.summary}
                    </p>
                  </div>
                </section>
              ) : null}

              <InstitutionStrengtheningCurriculum
                selectedId={selected?.id ?? "v00"}
                watched={watched}
                expandedKeys={expandedKeys}
                onExpandedChange={setExpandedKeys}
                onSelect={openVideo}
              />
            </div>
          </>
        )}
      </div>
    </PanelStrengtheningLoading>
  );
}
