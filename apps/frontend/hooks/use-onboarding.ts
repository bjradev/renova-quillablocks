"use client";

import { useCallback } from "react";
import { usePollar } from "@pollar/react";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { gradeFinanceQuiz, requestSeal, saveWatchedVideo } from "@/lib/onboarding";

const NO_VIDEOS: string[] = [];

/** Acciones de la ruta de habilitación. Todo queda guardado en Renova. */
export function useOnboarding() {
  const { getClient } = usePollar();
  const { user, setUser } = useInstitutionSession();

  const submitQuiz = useCallback(
    async (answers: Record<string, string>) => {
      const result = await gradeFinanceQuiz(getClient(), answers);
      setUser(result.session);
      return result.wrongQuestionIds;
    },
    [getClient, setUser],
  );

  const completeVideo = useCallback(
    async (videoId: string) => {
      const next = await saveWatchedVideo(getClient(), videoId);
      setUser(next);
      return next.institution?.watchedVideoIds ?? NO_VIDEOS;
    },
    [getClient, setUser],
  );

  const submitSeal = useCallback(async () => {
    setUser(await requestSeal(getClient()));
  }, [getClient, setUser]);

  return {
    watchedVideoIds: user?.institution?.watchedVideoIds ?? NO_VIDEOS,
    submitQuiz,
    completeVideo,
    submitSeal,
  };
}
