"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { BrandMark } from "@/components/ui/brand-mark";
import {
  ELEVATION_PROFILE_AREA_PATH,
  ELEVATION_PROFILE_LINE_PATH,
  ELEVATION_PROFILE_VIEW_BOX,
} from "@/lib/elevation-profile";

const PROFILE_COMPLETION_TIMING: KeyframeAnimationOptions = { duration: 350, easing: "ease-out", fill: "forwards" };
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

function markPageLoaded() {
  document.documentElement.dataset.loaded = "";
}

async function playExit(loader: HTMLElement, profile: SVGSVGElement) {
  await waitForWindowLoad();

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    await profile.animate([{ clipPath: "inset(0)" }], PROFILE_COMPLETION_TIMING).finished;
  }

  await loader.animate([{ opacity: 0 }], FADE_OUT_TIMING).finished;
}

export function PageLoader() {
  const isHydrating = useIsHydrating();
  const [isVisible, setIsVisible] = useState(isHydrating);
  const loaderRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const loader = loaderRef.current;
    const profile = profileRef.current;

    if (!loader || !profile) {
      markPageLoaded();

      return;
    }

    playExit(loader, profile)
      .catch(reportError)
      .finally(() => {
        markPageLoaded();
        setIsVisible(false);
      });
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      ref={loaderRef}
      aria-hidden="true"
      className="fixed inset-0 z-60 flex animate-fallback-exit flex-col items-center justify-center gap-10 bg-shirt
        text-fold not-dark:mark-graphite dark:bg-[#0a1216] dark:text-fold-light noscript:hidden"
    >
      <BrandMark className="h-auto w-[min(44vw,13rem)]" />
      <svg
        ref={profileRef}
        viewBox={ELEVATION_PROFILE_VIEW_BOX}
        preserveAspectRatio="none"
        className="aspect-100/13 min-h-11 w-[min(72vw,720px)] animate-load-progress overflow-visible
          motion-reduce:invisible"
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
