"use client";

import { useSyncExternalStore } from "react";
import {
  getPointsStoreSnapshot,
  listInstitutionRedemptions,
  subscribePointsStore,
} from "@/lib/points-store";
import type { PointsRedemption } from "@/lib/institution-points";

export function useInstitutionRedemptions(
  institutionId: string,
): PointsRedemption[] {
  const snapshot = useSyncExternalStore(
    subscribePointsStore,
    getPointsStoreSnapshot,
    () => null,
  );
  return listInstitutionRedemptions(institutionId, snapshot);
}
