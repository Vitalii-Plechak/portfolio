import { useEffect, useState, type RefObject } from "react";

import { waitForPageLoaded } from "@/lib/page-loaded";
import { isReducedMotion } from "@/lib/reduced-motion";

import type { CharacterScene } from "../character-scene";

const scenesByCanvas = new WeakMap<HTMLCanvasElement, CharacterScene>();

export function useCharacterScene(canvasRef: RefObject<HTMLCanvasElement | null>) {
  const [scene, setScene] = useState<CharacterScene | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas || isReducedMotion()) {
      return;
    }

    const controller = new AbortController();

    async function mountScene(target: HTMLCanvasElement) {
      const existingScene = scenesByCanvas.get(target);

      if (existingScene) {
        setScene(existingScene);

        return;
      }

      await waitForPageLoaded(controller.signal);
      const { createCharacterScene } = await import("../character-scene");
      const createdScene = await createCharacterScene(target);

      if (controller.signal.aborted) {
        createdScene.dispose();

        return;
      }

      createdScene.wave();
      scenesByCanvas.set(target, createdScene);
      setScene(createdScene);
    }

    mountScene(canvas).catch((error) => {
      reportError(error);
      document.documentElement.dataset.characterFallback = "";
    });

    return () => {
      controller.abort();

      if (!canvas.isConnected) {
        scenesByCanvas.get(canvas)?.dispose();
        scenesByCanvas.delete(canvas);
      }
    };
  }, [canvasRef]);

  return scene;
}
