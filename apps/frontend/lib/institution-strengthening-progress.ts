import { STRENGTHENING_VIDEO_IDS } from "@/lib/institution-strengthening";

const STORE_EVENT = "renova.mock.strengthening";
const EMPTY_WATCHED: string[] = [];
const snapshotCache = new Map<string, { raw: string | null; value: string[] }>();

function storeKey(institutionId: string) {
  return `renova.mock.strengthening.${institutionId}`;
}

function parseWatched(raw: string | null) {
  if (!raw) return EMPTY_WATCHED;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return EMPTY_WATCHED;
    return parsed.filter(
      (item): item is string =>
        typeof item === "string" && STRENGTHENING_VIDEO_IDS.includes(item),
    );
  } catch {
    return EMPTY_WATCHED;
  }
}

export function subscribeStrengtheningWatch(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(STORE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(STORE_EVENT, onStoreChange);
  };
}

export function getStrengtheningWatchSnapshot(institutionId: string) {
  const raw = window.localStorage.getItem(storeKey(institutionId));
  const cached = snapshotCache.get(institutionId);
  if (cached && cached.raw === raw) return cached.value;
  const value = parseWatched(raw);
  snapshotCache.set(institutionId, { raw, value });
  return value;
}

export function getStrengtheningWatchServerSnapshot() {
  return EMPTY_WATCHED;
}

export function markStrengtheningVideoWatched(
  institutionId: string,
  videoId: string,
) {
  const current = getStrengtheningWatchSnapshot(institutionId);
  if (current.includes(videoId)) return current;
  const next = [...current, videoId];
  window.localStorage.setItem(storeKey(institutionId), JSON.stringify(next));
  snapshotCache.set(institutionId, {
    raw: JSON.stringify(next),
    value: next,
  });
  window.dispatchEvent(new Event(STORE_EVENT));
  return next;
}

export function areAllStrengtheningVideosWatched(watched: string[]) {
  return STRENGTHENING_VIDEO_IDS.every((id) => watched.includes(id));
}
