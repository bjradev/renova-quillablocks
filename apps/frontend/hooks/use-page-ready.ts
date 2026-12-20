"use client";

import { useSyncExternalStore } from "react";

export function usePageReady(dataReady = true) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  return mounted && dataReady;
}
