import { useEffect, type RefObject } from "react";

import type { CharacterScene } from "../character-scene";

export function useSceneViewport(scene: CharacterScene | null, canvasRef: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;

    if (!scene || !canvas) {
      return;
    }

    scene.resize();
    scene.render(0);
    scene.wave();
    canvas.dataset.ready = "";

    const resizeObserver = new ResizeObserver(() => {
      scene.resize();
      scene.render(0);
    });
    resizeObserver.observe(canvas);

    return () => resizeObserver.disconnect();
  }, [scene, canvasRef]);
}
