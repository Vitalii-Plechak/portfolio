import { useEffect } from "react";

import type { SectionId } from "@/lib/sections";

import { outfitForSection, smearTintFor, type StageTheme } from "../character-config";
import type { CharacterScene } from "../character-scene";

export function useSceneAppearance(scene: CharacterScene | null, sectionId: SectionId, stageTheme: StageTheme) {
  useEffect(() => {
    scene?.light(stageTheme);
  }, [scene, stageTheme]);

  useEffect(() => {
    scene?.tint(smearTintFor(sectionId, stageTheme));
  }, [scene, sectionId, stageTheme]);

  useEffect(() => {
    if (sectionId === "contact") {
      scene?.flare();
    }
  }, [scene, sectionId]);

  useEffect(() => {
    scene?.wear(outfitForSection(sectionId));
  }, [scene, sectionId]);
}
