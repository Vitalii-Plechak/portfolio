import { useEffect } from "react";

import type { CharacterScene } from "../character-scene";

const FOCUS_TARGET_SELECTOR = "[data-focus-target]";

export function useFocusTargetNod(scene: CharacterScene | null) {
  useEffect(() => {
    if (!scene) {
      return;
    }

    const { nod } = scene;

    function nodAtFocusTarget(event: PointerEvent) {
      if (event.pointerType === "touch" || !(event.target instanceof Element)) {
        return;
      }

      const focusTarget = event.target.closest(FOCUS_TARGET_SELECTOR);
      const isEntering =
        focusTarget && !(event.relatedTarget instanceof Node && focusTarget.contains(event.relatedTarget));

      if (isEntering) {
        nod();
      }
    }

    document.addEventListener("pointerover", nodAtFocusTarget, { passive: true });

    return () => document.removeEventListener("pointerover", nodAtFocusTarget);
  }, [scene]);
}
