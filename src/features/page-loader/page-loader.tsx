"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

import { BrandMark } from "@/components/ui/brand-mark";
import {
  ELEVATION_PROFILE_AREA_PATH,
  ELEVATION_PROFILE_LINE_PATH,
  ELEVATION_PROFILE_VIEW_BOX,
} from "@/lib/elevation-profile";
import { clearPageLoaded, markPageLoaded, restorePageLoaded } from "@/lib/page-loaded";
import { isReducedMotion } from "@/lib/reduced-motion";

const FADE_OUT_TIMING: KeyframeAnimationOptions = { duration: 200, easing: "ease", fill: "forwards" };

const subscribeToNothing = () => () => {};

function useIsHydrating() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => false,
    () => true,
  );
}

function waitForWindowLoad() {
  return new Promise<void>((resolve) => {
    if (document.readyState === "complete") {
      resolve();

      return;
    }

    window.addEventListener("load", () => resolve(), { once: true });
  });
}

async function playExit(loader: HTMLElement, mark: HTMLElement, profile: SVGSVGElement, signal: AbortSignal) {
  const pageLoaded = waitForWindowLoad();

  if (isReducedMotion()) {
    await pageLoaded;
    await loader.animate([{ opacity: 0 }], FADE_OUT_TIMING).finished;

    return;
  }

  const { playLoaderSequence } = await import("./loader-sequence");

  await playLoaderSequence({ loader, mark, profile, pageLoaded, signal });
}

export function PageLoader() {
  const isHydrating = useIsHydrating();
  const [isVisible, setIsVisible] = useState(isHydrating);
  const loaderRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    restorePageLoaded();

    return clearPageLoaded;
  }, []);

  useEffect(() => {
    const loader = loaderRef.current;
    const mark = markRef.current;
    const profile = profileRef.current;

    if (!loader || !mark || !profile) {
      markPageLoaded();

      return;
    }

    const controller = new AbortController();

    playExit(loader, mark, profile, controller.signal)
      .catch(reportError)
      .finally(() => {
        if (controller.signal.aborted) {
          return;
        }

        markPageLoaded();
        setIsVisible(false);
      });

    return () => controller.abort();
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      ref={loaderRef}
      aria-hidden="true"
      className="fixed inset-0 z-60 flex animate-fallback-exit flex-col items-center justify-center gap-10 bg-shirt
        text-fold dark:bg-[#0a1216] dark:text-fold-light noscript:hidden"
    >
      <div
        ref={markRef}
        className="relative z-10 w-[min(44vw,13rem)] opacity-20 not-dark:mark-graphite motion-reduce:opacity-100"
      >
        <BrandMark className="block h-auto w-full" />
      </div>
      <svg
        ref={profileRef}
        viewBox={ELEVATION_PROFILE_VIEW_BOX}
        preserveAspectRatio="none"
        className="aspect-100/13 min-h-11 w-[min(72vw,45rem)] animate-load-progress overflow-visible
          motion-reduce:hidden"
      >
        <path d={ELEVATION_PROFILE_AREA_PATH} className="fill-current opacity-8" />
        <path
          d={ELEVATION_PROFILE_LINE_PATH}
          vectorEffect="non-scaling-stroke"
          className="fill-none stroke-current stroke-2"
        />
      </svg>
    </div>
  );
}
