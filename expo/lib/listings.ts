import { useCallback, useEffect, useSyncExternalStore } from "react";

import { listTradelines, type ListTradelinesOutput } from "./api.gen";
import { isBackendAvailable } from "./lovable-api";

export type Tradeline = ListTradelinesOutput["tradelines"][number];
type State = { status: "loading" | "ready" | "failed" | "unavailable"; tradelines: Tradeline[] };

let state: State = { status: "loading", tradelines: [] };
let started = false;
const listeners = new Set<() => void>();

function set(next: State) {
  state = next;
  listeners.forEach((listener) => listener());
}

async function load() {
  if (!isBackendAvailable()) return set({ status: "unavailable", tradelines: [] });
  // Listings already on screen stay there while they refresh.
  if (!state.tradelines.length) set({ status: "loading", tradelines: [] });
  try {
    const { tradelines } = await listTradelines();
    set({ status: "ready", tradelines });
  } catch {
    if (!state.tradelines.length) set({ status: "failed", tradelines: [] });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const snapshot = () => state;

export function useListings() {
  const current = useSyncExternalStore(subscribe, snapshot, snapshot);
  useEffect(() => {
    if (started) return;
    started = true;
    void load();
  }, []);
  const reload = useCallback(() => load(), []);
  return { ...current, reload };
}
