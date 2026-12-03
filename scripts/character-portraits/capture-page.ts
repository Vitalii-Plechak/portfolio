import { createCharacterScene } from "@/features/character/character-scene";
import type { Outfit } from "@/features/character/character-config";

const PORTRAIT_WIDTH_PX = 1100;
const PORTRAIT_HEIGHT_PX = 2200;
const PORTRAIT_QUALITY = 0.9;

declare global {
  interface Window {
    captureCharacterPortrait: (outfit: Outfit) => Promise<string>;
  }
}

async function captureCharacterPortrait(outfit: Outfit) {
  const canvas = document.createElement("canvas");
  canvas.style.width = `${PORTRAIT_WIDTH_PX}px`;
  canvas.style.height = `${PORTRAIT_HEIGHT_PX}px`;
  document.body.append(canvas);
  const scene = await createCharacterScene(canvas);

  try {
    scene.light("light");
    scene.wear(outfit);
    scene.resize();
    scene.render(0);

    return canvas.toDataURL("image/webp", PORTRAIT_QUALITY);
  } finally {
    scene.dispose();
    canvas.remove();
  }
}

window.captureCharacterPortrait = captureCharacterPortrait;
