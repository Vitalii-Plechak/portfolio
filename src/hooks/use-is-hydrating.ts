import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

export function useIsHydrating() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => false,
    () => true,
  );
}
