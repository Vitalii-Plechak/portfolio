"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

import { measureScrollableHeight, scrollToProgress } from "@/lib/scroll";
import { readScrollFrame, subscribeToScrollFrame } from "@/lib/scroll-frame";
import { cn } from "@/lib/utils";

const MIN_THUMB_HEIGHT = 48;
const IDLE_HIDE_DELAY = 1100;

type ThumbDrag = { startY: number; startScrollY: number };

function measureThumb(track: HTMLElement) {
  const viewportShare = window.innerHeight / document.documentElement.scrollHeight;
  const thumbHeight = Math.max(viewportShare * track.clientHeight, MIN_THUMB_HEIGHT);

  return { thumbHeight, travel: track.clientHeight - thumbHeight };
}

function placeThumbRail(thumbRail: HTMLElement, progress: number) {
  thumbRail.style.transform = `translateY(${progress * 100}%)`;
}

export function Scrollbar() {
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRailRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [thumbDrag, setThumbDrag] = useState<ThumbDrag | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const thumbRail = thumbRailRef.current;

    if (!track || !thumbRail || !track.checkVisibility()) {
      return;
    }

    let idleTimer = 0;

    let lastScrollY = window.scrollY;

    function revealDuringScroll() {
      setIsScrolling(true);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setIsScrolling(false), IDLE_HIDE_DELAY);
    }

    const sizeObserver = new ResizeObserver(() => {
      track.hidden = document.documentElement.scrollHeight <= window.innerHeight;
      track.style.setProperty("--thumb-height", `${measureThumb(track).thumbHeight.toFixed(1)}px`);
      placeThumbRail(thumbRail!, readScrollFrame().progress);
    });

    sizeObserver.observe(document.body);
    sizeObserver.observe(track);
    const unsubscribeFromScroll = subscribeToScrollFrame(({ scrollY, progress }) => {
      placeThumbRail(thumbRail!, progress);

      if (scrollY !== lastScrollY) {
        lastScrollY = scrollY;
        revealDuringScroll();
      }
    });

    return () => {
      sizeObserver.disconnect();
      unsubscribeFromScroll();
      window.clearTimeout(idleTimer);
    };
  }, []);

  function jumpToPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) {
      return;
    }

    const { thumbHeight, travel } = measureThumb(event.currentTarget);
    const thumbTop = event.clientY - event.currentTarget.getBoundingClientRect().top - thumbHeight / 2;

    scrollToProgress(thumbTop / travel);
  }

  function startThumbDrag(event: PointerEvent<HTMLSpanElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setThumbDrag({ startY: event.clientY, startScrollY: window.scrollY });
  }

  function dragThumb(event: PointerEvent<HTMLSpanElement>) {
    if (!thumbDrag || !trackRef.current) {
      return;
    }

    const scrollPerPixel = measureScrollableHeight() / measureThumb(trackRef.current).travel;

    window.scrollTo({
      top: thumbDrag.startScrollY + (event.clientY - thumbDrag.startY) * scrollPerPixel,
      behavior: "instant",
    });
  }

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      onPointerDown={jumpToPointer}
      className={cn(
        `group fixed inset-y-2 right-0 z-50 w-4.5 touch-none opacity-0 transition-opacity duration-450
        not-supports-[animation-timeline:scroll()]:hidden not-pointer-fine:hidden hover:opacity-100
        motion-reduce:transition-none`,
        (isScrolling || thumbDrag) && "opacity-100",
      )}
    >
      <div ref={thumbRailRef} className="pointer-events-none absolute inset-x-0 top-0 bottom-(--thumb-height)">
        <span
          onPointerDown={startThumbDrag}
          onPointerMove={dragThumb}
          onLostPointerCapture={() => setThumbDrag(null)}
          className={cn(
            `pointer-events-auto absolute top-0 right-1.25 h-(--thumb-height) w-1 cursor-grab bg-ink opacity-50
            transition-[width,opacity,background-color] duration-200
            [clip-path:polygon(0_4px,100%_0,100%_calc(100%-4px),0_100%)] group-hover:w-2 group-hover:bg-accent
            group-hover:opacity-100 in-data-theme-switching:transition-none motion-reduce:transition-none`,
            thumbDrag && "w-2 cursor-grabbing bg-accent opacity-100",
          )}
        />
      </div>
    </div>
  );
}
