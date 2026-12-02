import { useEffect, type RefObject } from "react";

import { isReducedMotion } from "@/lib/reduced-motion";

const POINTER_IDLE_MS = 2500;
const POINTER_FOLLOW_RATE = 22;
const DRIFT_RETURN_RATE = 2.6;
const MAX_FRAME_SECONDS = 0.1;

type LightPosition = {
  x: number;
  y: number;
};

const DRIFT_CENTER = { x: 0.5, y: 0.62 };
const DRIFT_REACH = { x: 0.42, y: 0.16 };
const DRIFT_FREQUENCY = { x: 0.45, y: 0.7 };
const DRIFT_PHASE_Y = 0.8;

function driftTarget(seconds: number): LightPosition {
  return {
    x: DRIFT_CENTER.x + DRIFT_REACH.x * Math.sin(seconds * DRIFT_FREQUENCY.x),
    y: DRIFT_CENTER.y + DRIFT_REACH.y * Math.sin(seconds * DRIFT_FREQUENCY.y + DRIFT_PHASE_Y),
  };
}

export function useGlassLight(paneRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const pane = paneRef.current;

    if (!pane || isReducedMotion()) {
      return;
    }

    const pointer = { x: 0.5, y: 0.6, movedAt: -Infinity };
    let light: LightPosition | null = null;
    let previousFrameAt: number | null = null;
    let frameRequest = 0;
    let paneWidth = pane.clientWidth;
    let paneHeight = pane.clientHeight;

    const releasePointer = () => {
      pointer.movedAt = -Infinity;
    };

    const followPointer = (event: PointerEvent) => {
      const bounds = pane.getBoundingClientRect();
      const isInsidePane =
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom;

      if (!isInsidePane) {
        releasePointer();

        return;
      }

      pointer.x = (event.clientX - bounds.left) / bounds.width;
      pointer.y = (event.clientY - bounds.top) / bounds.height;
      pointer.movedAt = event.timeStamp;
    };

    const drawFrame = (frameAt: number) => {
      const isFollowingPointer = frameAt - pointer.movedAt <= POINTER_IDLE_MS;
      const target = isFollowingPointer ? pointer : driftTarget(frameAt / 1000);
      const elapsedSeconds = previousFrameAt === null ? 0 : (frameAt - previousFrameAt) / 1000;
      const rate = isFollowingPointer ? POINTER_FOLLOW_RATE : DRIFT_RETURN_RATE;
      const blend = 1 - Math.exp(-rate * Math.min(elapsedSeconds, MAX_FRAME_SECONDS));

      previousFrameAt = frameAt;
      light = light
        ? { x: light.x + (target.x - light.x) * blend, y: light.y + (target.y - light.y) * blend }
        : { x: target.x, y: target.y };
      pane.style.setProperty("--glass-x", `${(light.x * paneWidth).toFixed(1)}px`);
      pane.style.setProperty("--glass-y", `${(light.y * paneHeight).toFixed(1)}px`);
      frameRequest = requestAnimationFrame(drawFrame);
    };

    const startLoop = () => {
      if (frameRequest) {
        return;
      }

      window.addEventListener("pointermove", followPointer, { passive: true });
      document.documentElement.addEventListener("pointerleave", releasePointer);
      frameRequest = requestAnimationFrame(drawFrame);
    };

    const stopLoop = () => {
      window.removeEventListener("pointermove", followPointer);
      document.documentElement.removeEventListener("pointerleave", releasePointer);
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
      previousFrameAt = null;
    };

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        startLoop();
      } else {
        stopLoop();
      }
    });
    const sizeObserver = new ResizeObserver(([entry]) => {
      paneWidth = entry.contentRect.width;
      paneHeight = entry.contentRect.height;
    });

    visibilityObserver.observe(pane);
    sizeObserver.observe(pane);

    return () => {
      visibilityObserver.disconnect();
      sizeObserver.disconnect();
      stopLoop();
    };
  }, [paneRef]);
}
