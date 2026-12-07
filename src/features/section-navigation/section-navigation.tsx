"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type MouseEvent } from "react";

import { useActiveSection } from "@/hooks/use-active-section";
import {
  ELEVATION_PROFILE_AREA_PATH,
  ELEVATION_PROFILE_LINE_PATH,
  ELEVATION_PROFILE_VIEW_BOX,
} from "@/lib/elevation-profile";
import { measureScrollableHeight, scrollToProgress } from "@/lib/scroll";
import { subscribeToScrollFrame } from "@/lib/scroll-frame";
import { SECTIONS } from "@/lib/sections";
import { cn } from "@/lib/utils";

const PROFILE_LAYER = "absolute inset-x-0 top-0 h-8.5 w-full overflow-visible";

export function SectionNavigation() {
  return usePathname() === "/" ? <SectionNavigationBar /> : null;
}

function SectionNavigationBar() {
  const activeSectionId = useActiveSection();
  const navigationRef = useRef<HTMLElement>(null);
  const walkedProfileRef = useRef<SVGSVGElement>(null);
  const positionMarkerRef = useRef<HTMLDivElement>(null);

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

    return () => {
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
          <path d={ELEVATION_PROFILE_AREA_PATH} className="fill-current opacity-12" />
          <path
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
              className="absolute bottom-0 -translate-x-1/2 text-xs/none font-semibold whitespace-nowrap opacity-70
                transition-opacity duration-200 before:absolute before:bottom-4 before:left-1/2 before:h-1.75
                before:w-[1.5px] before:bg-current hover:opacity-100 aria-current:opacity-100
                max-md:not-aria-current:text-[0px]"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}
