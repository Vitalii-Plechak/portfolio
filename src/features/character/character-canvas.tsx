"use client";

import { useTheme } from "next-themes";
import { useRef } from "react";

import { useActiveSection } from "@/hooks/use-active-section";

import { useCharacterScene } from "./hooks/use-character-scene";
import { useFocusTargetNod } from "./hooks/use-focus-target-nod";
import { useCharacterStop } from "./hooks/use-character-stop";
import { useContactWave } from "./hooks/use-contact-wave";
import { useSceneAppearance } from "./hooks/use-scene-appearance";
import { useSceneRenderLoop } from "./hooks/use-scene-render-loop";
import { useSceneViewport } from "./hooks/use-scene-viewport";

const FADED_OUT_SECTION_ID = "experience";

export function CharacterCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const activeSectionId = useActiveSection();
  const stageTheme = resolvedTheme === "dark" ? "dark" : "light";
  const scene = useCharacterScene(canvasRef);

  useCharacterStop(canvasRef);
  useSceneAppearance(scene, activeSectionId, stageTheme);
  useContactWave(scene, activeSectionId);
  useFocusTargetNod(scene);
  useSceneViewport(scene, canvasRef);
  useSceneRenderLoop(scene, canvasRef, activeSectionId === FADED_OUT_SECTION_ID);

  return <canvas ref={canvasRef} aria-hidden="true" data-ready={scene ? "" : undefined} className="character-canvas" />;
}
