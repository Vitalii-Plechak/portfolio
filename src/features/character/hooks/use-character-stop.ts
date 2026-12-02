import { useEffect, type RefObject } from "react";

import { subscribeToScrollFrame } from "@/lib/scroll-frame";

const STOP_SELECTOR = "[data-character-stop]";
const MIN_GAP_PX = 40;
const PHONE_QUERY = "(max-width: 900px)";

export function useCharacterStop(canvasRef: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const stage = canvas.parentElement;
    const phoneViewport = window.matchMedia(PHONE_QUERY);

    if (!stage) {
      return;
    }

    return subscribeToScrollFrame(() => {
      const stopElement = document.querySelector(STOP_SELECTOR);
      const liftLimit =
        stopElement && !phoneViewport.matches ? stopElement.getBoundingClientRect().top - MIN_GAP_PX : Infinity;
      const lift = Math.min(0, liftLimit - stage.getBoundingClientRect().bottom);

      canvas.style.setProperty("--character-lift", `${lift.toFixed(1)}px`);
    });
  }, [canvasRef]);
}
