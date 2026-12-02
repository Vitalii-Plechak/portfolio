import { useSyncExternalStore } from "react";

import { markVisitor } from "./visitor-count-mark-action";

const VISIT_MARKED_STORAGE_KEY = "visitor-counted";

type VisitorCountSnapshot = { total?: number; isPopping: boolean };

const SERVER_SNAPSHOT: VisitorCountSnapshot = { isPopping: false };

let currentSnapshot = SERVER_SNAPSHOT;
let isMarkInFlight = false;
const listeners = new Set<() => void>();

function updateSnapshot(changes: Partial<VisitorCountSnapshot>) {
  currentSnapshot = { ...currentSnapshot, ...changes };
  listeners.forEach((listener) => listener());
}

function readVisitMarkedFlag() {
  try {
    return localStorage.getItem(VISIT_MARKED_STORAGE_KEY) === "true";
  } catch {
    return undefined;
  }
}

function writeVisitMarkedFlag() {
  try {
    localStorage.setItem(VISIT_MARKED_STORAGE_KEY, "true");
  } catch {
    return;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useVisitorCount() {
  return useSyncExternalStore(
    subscribe,
    () => currentSnapshot,
    () => SERVER_SNAPSHOT,
  );
}

export async function markVisitOnce() {
  if (isMarkInFlight || readVisitMarkedFlag() !== false) {
    return;
  }
  isMarkInFlight = true;
  const newTotal = await markVisitor().finally(() => {
    isMarkInFlight = false;
  });
  if (newTotal === undefined) {
    return;
  }
  writeVisitMarkedFlag();
  updateSnapshot({ total: newTotal, isPopping: true });
}

export function stopPopping() {
  updateSnapshot({ isPopping: false });
}
