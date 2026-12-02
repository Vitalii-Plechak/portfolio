import { useEffect, useState, type RefObject } from "react";

import { waitForPageLoaded } from "@/lib/page-loaded";
import { isReducedMotion } from "@/lib/reduced-motion";

import type { CharacterScene } from "../character-scene";

export function useCharacterScene(canvasRef: RefObject<HTMLCanvasElement | null>) {
  const [scene, setScene] = useState<CharacterScene | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || isReducedMotion()) {
      return;
    }

    const controller = new AbortController();
    let createdScene: CharacterScene | null = null;

    async function mountScene(target: HTMLCanvasElement) {
      await waitForPageLoaded(controller.signal);
      const { createCharacterScene } = await import("../character-scene");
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
  }, [canvasRef]);

  return scene;
}
