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

    const phoneViewport = window.matchMedia(PHONE_QUERY);
    let lift = 0;

    return subscribeToScrollFrame(() => {
      const stopElement = document.querySelector(STOP_SELECTOR);
      const restingBottom = canvas.getBoundingClientRect().bottom - lift;
      const liftLimit =
        stopElement && !phoneViewport.matches ? stopElement.getBoundingClientRect().top - MIN_GAP_PX : Infinity;

      lift = Math.min(0, liftLimit - restingBottom);
      canvas.style.setProperty("--character-lift", `${lift.toFixed(1)}px`);
    });
  }, [canvasRef]);
}
