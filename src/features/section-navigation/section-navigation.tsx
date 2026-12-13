"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";

import { useActiveSection } from "@/hooks/use-active-section";
import { useIsHydrating } from "@/hooks/use-is-hydrating";
import {
  ELEVATION_PROFILE_AREA_PATH,
  ELEVATION_PROFILE_LINE_PATH,
  ELEVATION_PROFILE_VIEW_BOX,
} from "@/lib/elevation-profile";
import { createMagnifiedProfilePaths } from "./magnify-profile";
import { measureScrollableHeight, scrollToProgress } from "@/lib/scroll";
import { subscribeToScrollFrame } from "@/lib/scroll-frame";
import { SECTIONS } from "@/lib/sections";
import { cn } from "@/lib/utils";

const MAGNIFICATION_PEAK = 0.2;
const MAGNIFICATION_RADIUS_PX = 100;
const BASE_LABEL_OPACITY = 0.7;

const PROFILE_EASING = 0.2;
const PROFILE_SETTLED_DISTANCE = 0.002;

const PROFILE_LAYER = "absolute inset-x-0 top-0 h-8.5 w-full overflow-visible";

export function SectionNavigation() {
  const pathname = usePathname();
  const isHydrating = useIsHydrating();

  return !isHydrating && pathname === "/" ? <SectionNavigationBar /> : null;
}

function SectionNavigationBar() {
  const activeSectionId = useActiveSection();
  const navigationRef = useRef<HTMLElement>(null);
  const walkedProfileRef = useRef<SVGSVGElement>(null);
  const positionMarkerRef = useRef<HTMLDivElement>(null);
  const profileMagnification = useRef({ center: 0, spread: 0.1, strength: 0, targetStrength: 0, frame: 0 });

  useEffect(() => {
    const navigation = navigationRef.current;

    if (!navigation) {
      return;
    }

    const pageResizeObserver = new ResizeObserver(() => {
      const scrollableHeight = measureScrollableHeight();

      navigation.querySelectorAll("a").forEach((link) => {
        const sectionTop = document.getElementById(link.hash.slice(1))?.offsetTop ?? 0;

        link.style.left = `${(Math.min(sectionTop / scrollableHeight, 1) * 100).toFixed(2)}%`;
      });

      navigation.dataset.ready = "";
    });

    pageResizeObserver.observe(document.body);

    const unsubscribeFromScroll = subscribeToScrollFrame(({ progress }) => {
      walkedProfileRef.current?.style.setProperty("clip-path", `inset(0 ${(1 - progress) * 100}% 0 0)`);
      positionMarkerRef.current?.style.setProperty("transform", `translateX(${progress * 100}%)`);
    });

    const magnification = profileMagnification.current;

    return () => {
      cancelAnimationFrame(magnification.frame);
      pageResizeObserver.disconnect();
      unsubscribeFromScroll();
    };
  }, []);

  function scrollToPointer(event: MouseEvent<HTMLElement>) {
    if (event.target instanceof Element && event.target.closest("a")) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();

    scrollToProgress((event.clientX - bounds.left) / bounds.width);
  }

  function paintProfile() {
    const { center, spread, strength } = profileMagnification.current;
    const { linePath, areaPath } = createMagnifiedProfilePaths(center, spread, strength);

    navigationRef.current?.querySelectorAll("[data-profile-line]").forEach((path) => path.setAttribute("d", linePath));
    navigationRef.current?.querySelector("[data-profile-area]")?.setAttribute("d", areaPath);
  }

  function easeProfile() {
    const magnification = profileMagnification.current;
    const remaining = magnification.targetStrength - magnification.strength;
    const settled = Math.abs(remaining) < PROFILE_SETTLED_DISTANCE;

    magnification.strength = settled
      ? magnification.targetStrength
      : magnification.strength + remaining * PROFILE_EASING;
    magnification.frame = settled ? 0 : requestAnimationFrame(easeProfile);
    paintProfile();
  }

  function magnifyProfile(event: PointerEvent<HTMLElement>, targetStrength: number) {
    const magnification = profileMagnification.current;
    const bounds = event.currentTarget.getBoundingClientRect();

    magnification.center = (event.clientX - bounds.left) / bounds.width;
    magnification.spread = MAGNIFICATION_RADIUS_PX / bounds.width;
    magnification.targetStrength = targetStrength;

    if (!magnification.frame) {
      magnification.frame = requestAnimationFrame(easeProfile);
    }
  }

  function magnifyAroundPointer(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") {
      return;
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      magnifyProfile(event, 1);
    }

    event.currentTarget.querySelectorAll("a").forEach((link) => {
      const bounds = link.getBoundingClientRect();
      const distance = Math.abs(event.clientX - (bounds.left + bounds.width / 2));
      const proximity = Math.exp(-((distance / MAGNIFICATION_RADIUS_PX) ** 2));

      link.style.setProperty("--magnify", (1 + MAGNIFICATION_PEAK * proximity).toFixed(3));
      link.style.setProperty("--emphasis", (BASE_LABEL_OPACITY + (1 - BASE_LABEL_OPACITY) * proximity).toFixed(3));
    });
  }

  function resetMagnification(event: PointerEvent<HTMLElement>) {
    magnifyProfile(event, 0);

    event.currentTarget.querySelectorAll("a").forEach((link) => {
      link.style.removeProperty("--magnify");
      link.style.removeProperty("--emphasis");
    });
  }

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          `pointer-events-none fixed inset-x-0 bottom-0 z-44 h-24 glass-band
          mask-[linear-gradient(transparent,black_35%)]`,
          "transition-[background-color,opacity] duration-700 motion-reduce:transition-none",
          "in-data-theme-switching:transition-none",
          activeSectionId === "experience" && "opacity-0",
        )}
      />
      <nav
        ref={navigationRef}
        aria-label="Page sections"
        onClick={scrollToPointer}
        onPointerMove={magnifyAroundPointer}
        onPointerLeave={resetMagnification}
        className={cn(
          `fixed inset-x-0 bottom-3.5 z-45 mx-auto h-13 w-content cursor-pointer text-ink
          not-data-ready:pointer-events-none not-data-ready:animate-pulse`,
          "transition-colors duration-700 in-data-theme-switching:transition-none motion-reduce:transition-none",
          activeSectionId === "experience" && "text-shirt",
        )}
      >
        <svg
          viewBox={ELEVATION_PROFILE_VIEW_BOX}
          preserveAspectRatio="none"
          aria-hidden="true"
          className={PROFILE_LAYER}
        >
          <path data-profile-area d={ELEVATION_PROFILE_AREA_PATH} className="fill-current opacity-12" />
          <path
            data-profile-line
            d={ELEVATION_PROFILE_LINE_PATH}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-current stroke-[1.5] opacity-55"
          />
        </svg>
        <svg
          ref={walkedProfileRef}
          viewBox={ELEVATION_PROFILE_VIEW_BOX}
          preserveAspectRatio="none"
          aria-hidden="true"
          className={cn(PROFILE_LAYER, "[clip-path:inset(0_100%_0_0)]")}
        >
          <path
            data-profile-line
            d={ELEVATION_PROFILE_LINE_PATH}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-accent stroke-[2.5]"
          />
        </svg>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-4.5 h-[1.5px] bg-current opacity-55" />
        <div
          ref={positionMarkerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-4.5 h-11.5"
        >
          <span
            className="absolute inset-y-0 left-0 w-0.5 -translate-x-px bg-accent after:absolute after:-top-1.5
              after:-left-1.25 after:size-3 after:bg-accent after:[clip-path:polygon(4px_0,100%_0,100%_100%,0_100%)]"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-4.5 not-in-data-ready:invisible">
          {SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={id === activeSectionId || undefined}
              className="absolute bottom-0 origin-bottom -translate-x-1/2 scale-(--magnify) text-xs/none font-semibold
                whitespace-nowrap opacity-(--emphasis,0.7) transition-[opacity,scale] duration-150 ease-out
                before:absolute before:bottom-4 before:left-1/2 before:h-1.75 before:w-[1.5px] before:bg-current
                hover:opacity-100 aria-current:opacity-100 motion-reduce:scale-100 max-md:not-aria-current:text-[0px]"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}
