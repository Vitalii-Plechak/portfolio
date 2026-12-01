"use client";

import { useEffect, useRef, type MouseEvent } from "react";

import { useActiveSection } from "@/hooks/use-active-section";
import { createLinePath, ELEVATION_PROFILE, ELEVATION_PROFILE_BOX } from "@/lib/elevation-profile";
import { SECTIONS } from "@/lib/sections";
import { cn } from "@/lib/utils";

const { width: BOX_WIDTH, height: BOX_HEIGHT } = ELEVATION_PROFILE_BOX;
const PROFILE_VIEW_BOX = `0 0 ${BOX_WIDTH} ${BOX_HEIGHT}`;
const PROFILE_LINE_PATH = createLinePath(ELEVATION_PROFILE);
const PROFILE_AREA_PATH = `${PROFILE_LINE_PATH} L${BOX_WIDTH} ${BOX_HEIGHT} L0 ${BOX_HEIGHT} Z`;
const PROFILE_LAYER = "absolute inset-x-0 top-0 h-8.5 w-full overflow-visible";
const HIDDEN_WITHOUT_SCROLL_TIMELINE = "not-supports-[animation-timeline:scroll()]:hidden";

function measureScrollableHeight() {
  return Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
}

export function SectionNavigation() {
  const activeSectionId = useActiveSection();
  const navigationRef = useRef<HTMLElement>(null);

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
    });

    pageResizeObserver.observe(document.body);

    return () => pageResizeObserver.disconnect();
  }, []);

  function scrollToPointer(event: MouseEvent<HTMLElement>) {
    if (event.target instanceof Element && event.target.closest("a")) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();

    window.scrollTo({ top: ((event.clientX - bounds.left) / bounds.width) * measureScrollableHeight() });
  }

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          `pointer-events-none fixed inset-x-0 bottom-0 z-44 h-21 bg-ground
          mask-[linear-gradient(transparent,black_34%)]`,
          "transition-[background-color,opacity] duration-700 ease-[ease] motion-reduce:transition-none",
          "in-data-theme-switching:transition-none",
          activeSectionId === "experience" && "opacity-0",
        )}
      />
      <nav
        ref={navigationRef}
        aria-label="Page sections"
        onClick={scrollToPointer}
        className="fixed inset-x-0 bottom-3.5 z-45 mx-auto h-13 w-content cursor-pointer text-ink"
      >
        <svg viewBox={PROFILE_VIEW_BOX} preserveAspectRatio="none" aria-hidden="true" className={PROFILE_LAYER}>
          <path d={PROFILE_AREA_PATH} className="fill-current opacity-12" />
          <path
            d={PROFILE_LINE_PATH}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-current stroke-[1.5] opacity-55"
          />
        </svg>
        <svg
          viewBox={PROFILE_VIEW_BOX}
          preserveAspectRatio="none"
          aria-hidden="true"
          className={cn(PROFILE_LAYER, "animate-scroll-reveal", HIDDEN_WITHOUT_SCROLL_TIMELINE)}
        >
          <path
            d={PROFILE_LINE_PATH}
            vectorEffect="non-scaling-stroke"
            className="fill-none stroke-accent stroke-[2.5]"
          />
        </svg>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-4.5 h-[1.5px] bg-current opacity-55" />
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-4.5 h-11.5 animate-scroll-slide",
            HIDDEN_WITHOUT_SCROLL_TIMELINE,
          )}
        >
          <span
            className="absolute inset-y-0 left-0 w-0.5 -translate-x-px bg-accent after:absolute after:-top-1.5
              after:-left-1.25 after:size-3 after:bg-accent after:[clip-path:polygon(4px_0,100%_0,100%_100%,0_100%)]"
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-4.5">
          {SECTIONS.map(({ id, label }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={id === activeSectionId || undefined}
              className="absolute bottom-0 -translate-x-1/2 text-xs/none font-semibold whitespace-nowrap opacity-70
                transition-opacity duration-200 before:absolute before:bottom-4 before:left-1/2 before:h-1.75
                before:w-[1.5px] before:bg-current hover:opacity-100 aria-[current=true]:opacity-100
                max-[900px]:not-aria-[current=true]:text-[0px]"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}
