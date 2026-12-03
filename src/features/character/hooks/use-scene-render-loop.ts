import { useEffect, type RefObject } from "react";

import type { CharacterScene } from "../character-scene";

const MAX_FRAME_SECONDS = 0.05;

export function useSceneRenderLoop(
  scene: CharacterScene | null,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  isPaused: boolean,
) {
  useEffect(() => {
    const canvas = canvasRef.current;

    if (!scene || !canvas || isPaused) {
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
  }, [scene, canvasRef, isPaused]);
}
