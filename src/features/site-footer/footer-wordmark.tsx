"use client";

import { useEffect, useRef } from "react";

export function FooterWordmark({ fullName }: { fullName: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    let isCancelled = false;
    let unmount: (() => void) | undefined;
    const approachObserver = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        approachObserver.disconnect();
        const { mountWordmark } = await import("./wordmark-matrix");
        const cleanup = await mountWordmark(canvas, fullName);

        if (isCancelled) {
          cleanup();
        } else {
          unmount = cleanup;
        }
      },
      { rootMargin: "100% 0px" },
    );

    approachObserver.observe(canvas);

    return () => {
      isCancelled = true;
      approachObserver.disconnect();
      unmount?.();
    };
  }, [fullName]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 block size-full cursor-crosshair font-display"
    />
  );
}
