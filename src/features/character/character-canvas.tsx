"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

import { useActiveSection } from "@/hooks/use-active-section";
import { isReducedMotion } from "@/lib/reduced-motion";

import { outfitForSection, PORTRAIT_ALT, smearTintFor } from "./character-config";
import type { CharacterScene } from "./character-scene";
import { useCharacterStop } from "./use-character-stop";

const MAX_FRAME_SECONDS = 0.05;
const FADED_OUT_SECTION_ID = "experience";

function waitForPageLoaded(signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const root = document.documentElement;

    if ("loaded" in root.dataset) {
      resolve();

      return;
    }

    const observer = new MutationObserver(() => {
      if ("loaded" in root.dataset) {
        observer.disconnect();
        resolve();
      }
    });
    observer.observe(root, { attributes: true, attributeFilter: ["data-loaded"] });
    signal.addEventListener("abort", () => observer.disconnect());
  });
}

export function CharacterCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState<CharacterScene | null>(null);
  const hasWavedAtContact = useRef(false);
  const { resolvedTheme } = useTheme();
  const activeSectionId = useActiveSection();
  const isFadedOut = activeSectionId === FADED_OUT_SECTION_ID;

  useCharacterStop(canvasRef);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || isReducedMotion()) {
      return;
    }

    const controller = new AbortController();
    let createdScene: CharacterScene | null = null;

    async function mountScene(target: HTMLCanvasElement) {
      await waitForPageLoaded(controller.signal);
      const { createCharacterScene } = await import("./character-scene");
      createdScene = await createCharacterScene(target);

      if (controller.signal.aborted) {
        createdScene.dispose();

        return;
      }

      setScene(createdScene);
    }

    mountScene(canvas).catch((error) => {
      reportError(error);
      document.documentElement.dataset.characterFallback = "";
    });

    return () => {
      controller.abort();
      createdScene?.dispose();
    };
  }, []);

  const stageTheme = resolvedTheme === "dark" ? "dark" : "light";

  useEffect(() => {
    scene?.light(stageTheme);
  }, [scene, stageTheme]);

  useEffect(() => {
    scene?.tint(smearTintFor(activeSectionId, stageTheme));
  }, [scene, activeSectionId, stageTheme]);

  useEffect(() => {
    scene?.wear(outfitForSection(activeSectionId));
  }, [scene, activeSectionId]);

  useEffect(() => {
    if (scene && activeSectionId === "contact" && !hasWavedAtContact.current) {
      hasWavedAtContact.current = true;
      scene.wave();
    }
  }, [scene, activeSectionId]);

  useEffect(() => {
    if (!scene) {
      return;
    }

    scene.resize();
    scene.render(0);
    scene.wave();
    canvasRef.current!.dataset.ready = "";

    const resizeObserver = new ResizeObserver(() => {
      scene.resize();
      scene.render(0);
    });
    resizeObserver.observe(canvasRef.current!);

    return () => resizeObserver.disconnect();
  }, [scene]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!scene || !canvas || isFadedOut) {
      return;
    }

    let isIntersecting = false;
    let frameId = 0;
    let previousTime = 0;

    function renderFrame(now: number) {
      scene?.render(Math.min(Math.max((now - previousTime) / 1000, 0), MAX_FRAME_SECONDS));
      previousTime = now;
      frameId = requestAnimationFrame(renderFrame);
    }

    function syncLoop() {
      cancelAnimationFrame(frameId);

      if (isIntersecting && !document.hidden) {
        scene?.settle();
        previousTime = performance.now();
        frameId = requestAnimationFrame(renderFrame);
      }
    }

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isIntersecting = entry.isIntersecting;
      syncLoop();
    });
    intersectionObserver.observe(canvas);
    document.addEventListener("visibilitychange", syncLoop);

    return () => {
      cancelAnimationFrame(frameId);
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", syncLoop);
    };
  }, [scene, isFadedOut]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={PORTRAIT_ALT}

      className="character-canvas"
    />
  );
}
