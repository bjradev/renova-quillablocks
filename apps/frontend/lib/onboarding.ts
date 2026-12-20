import type { PollarClient } from "@pollar/core";
import { postToApi, putToApi } from "@/lib/api";
import type { ResponsibleValues } from "@/lib/schemas/responsible-schema";
import type { KycStatus, UserSession } from "@/lib/session";

export const FINANCE_QUIZ_ID = "finance";

export function saveResponsible(client: PollarClient, values: ResponsibleValues) {
  return putToApi<UserSession>(client, "/onboarding/profile", values);
}

export function saveKycStatus(
  client: PollarClient,
  kyc: { status: KycStatus; providerId?: string; expiresAt?: string },
) {
  return putToApi<UserSession>(client, "/onboarding/kyc", kyc);
}

export function gradeFinanceQuiz(
  client: PollarClient,
  answers: Record<string, string>,
) {
  return postToApi<{
    passed: boolean;
    wrongQuestionIds: string[];
    session: UserSession;
  }>(client, "/onboarding/quiz", { quizId: FINANCE_QUIZ_ID, answers });
}

export function saveWatchedVideo(client: PollarClient, videoId: string) {
  return putToApi<UserSession>(
    client,
    `/onboarding/videos/${encodeURIComponent(videoId)}`,
  );
}

export function requestSeal(client: PollarClient) {
  return postToApi<UserSession>(client, "/onboarding/seal-application");
}
