import { useEffect, useRef } from "react";

import type { SectionId } from "@/lib/sections";

import type { CharacterScene } from "../character-scene";

export function useContactWave(scene: CharacterScene | null, sectionId: SectionId) {
  const hasWaved = useRef(false);

  useEffect(() => {
    if (scene && sectionId === "contact" && !hasWaved.current) {
      hasWaved.current = true;
      scene.wave();
    }
  }, [scene, sectionId]);
}
