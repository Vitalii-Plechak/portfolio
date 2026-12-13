"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";

import { ShootingStarField } from "@/components/ui/shooting-star-field";
import { useActiveSection } from "@/hooks/use-active-section";
import { isReducedMotion } from "@/lib/reduced-motion";
import { subscribeToScrollFrame } from "@/lib/scroll-frame";
import { getExperienceStopId } from "@/lib/sections";
import type { Weather } from "@/lib/weather";

import { createAvatarPoser } from "./avatar";
import { getAvatarPose } from "./avatar-pose";
import { TimelineCard, type CardFocus } from "./timeline-card";
import { WeatherChip } from "./weather-chip";
import type { WeatherChoice } from "./weather-effects";
import { WeatherLayer } from "./weather-layer";
import type { TimelineEnd, TimelineStop } from "./timeline-stops";
import {
  getDriftTransform,
  getFollowTransform,
  getStopProgress,
  getTimelineState,
  getTrailPlacement,
} from "./trail-geometry";

const NEAR_VIEWPORT_MARGIN = "100% 0px";

function getSectionProgress(section: HTMLElement) {
  const bounds = section.getBoundingClientRect();
  const travel = bounds.height - window.innerHeight;

  return travel <= 0 ? 0 : Math.min(Math.max(-bounds.top / travel, 0), 1);
}

function rememberStop(companySlug: string) {
  window.history.replaceState(null, "", `#${getExperienceStopId(companySlug)}`);
}

function scrollToStop(section: HTMLElement, stopIndex: number, stopCount: number, behavior?: ScrollBehavior) {
  const bounds = section.getBoundingClientRect();
  const travel = bounds.height - window.innerHeight;

  window.scrollTo({
    top: Math.ceil(bounds.top + window.scrollY + getStopProgress(stopIndex, stopCount) * travel),
    behavior,
  });
}

export function TimelineScene({
  stops,
  timelineEnd,
  forecast,
  children,
}: {
  stops: TimelineStop[];
  timelineEnd: TimelineEnd;
  forecast: Promise<Weather | null>;
  children: ReactNode;
}) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const isSilentFocusRef = useRef(false);
  const [stopIndex, setStopIndex] = useState(0);
  const [cardFocus, setCardFocus] = useState<CardFocus | null>(null);
  const [weatherChoice, setWeatherChoice] = useState<WeatherChoice>("live");
  const { resolvedTheme } = useTheme();
  const activeSectionId = useActiveSection();
  const isNightSceneActive = resolvedTheme === "dark" && activeSectionId === "experience";

  useEffect(() => {
    const scene = sceneRef.current;
    const section = scene?.closest("section");
    const avatar = scene?.querySelector<HTMLElement>("[data-avatar]");

    if (!scene || !section || !avatar) {
      return;
    }

    const layers = [...scene.querySelectorAll<HTMLElement>("[data-layer]")];
    const markers = [...scene.querySelectorAll<HTMLElement>("[data-marker]")];
    const frontLayer = layers[layers.length - 1];
    const isFollowingAvatar = isReducedMotion();
    const poseAvatar = createAvatarPoser(avatar);

    function render() {
      const layerWidth = frontLayer.offsetWidth;
      const layerHeight = frontLayer.offsetHeight;
      const progress = getSectionProgress(section!);
      const state = getTimelineState(progress, stops.length);

      scene!.style.setProperty("--scene-progress", progress.toFixed(3));

      layers.forEach((layer, index) => {
        const isFrontLayer = index === layers.length - 1;
        layer.style.transform =
          isFollowingAvatar || isFrontLayer ? getFollowTransform(state.world) : getDriftTransform(progress);
      });
      Object.assign(avatar!.style, getTrailPlacement(state.world));

      if (!isFollowingAvatar) {
        poseAvatar(getAvatarPose({ world: state.world, layerWidth, layerHeight, stopCount: stops.length }));
      }

      markers.forEach((marker, index) => marker.toggleAttribute("data-passed", index <= state.stopIndex));
      setStopIndex(state.stopIndex);
    }

    let unsubscribeFromScroll: (() => void) | undefined;

    function startListening() {
      unsubscribeFromScroll ??= subscribeToScrollFrame(render);
    }

    function stopListening() {
      unsubscribeFromScroll?.();
      unsubscribeFromScroll = undefined;
    }

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? startListening() : stopListening()),
      { rootMargin: NEAR_VIEWPORT_MARGIN },
    );
    visibilityObserver.observe(section);

    return () => {
      visibilityObserver.disconnect();
      stopListening();
    };
  }, [stops.length]);

  useEffect(() => {
    const section = sceneRef.current?.closest("section");
    const stopItems = [...(listRef.current?.children ?? [])] as HTMLElement[];

    if (!section) {
      return;
    }

    const chosenStopIndex = stopItems.findIndex(({ id }) => id && `#${id}` === window.location.hash);

    if (chosenStopIndex >= 0) {
      scrollToStop(section, chosenStopIndex, stops.length, "instant");
      stopItems[chosenStopIndex].focus({ preventScroll: true });
    }

    function focusVisibleStop(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest("a, button")) {
        return;
      }

      const { stopIndex } = getTimelineState(getSectionProgress(section!), stops.length);

      isSilentFocusRef.current = true;
      stopItems[stopIndex].focus({ preventScroll: true });
      isSilentFocusRef.current = false;
    }

    section.addEventListener("click", focusVisibleStop);

    return () => section.removeEventListener("click", focusVisibleStop);
  }, [stops.length]);

  function showStop(index: number, event: FocusEvent<HTMLLIElement>) {
    if (isSilentFocusRef.current || !event.target.matches(":focus-visible")) {
      return;
    }

    const section = sceneRef.current?.closest("section");
    const isStopFocused = event.target === event.currentTarget;

    setCardFocus(isStopFocused ? "stop" : "link");

    if (section && isStopFocused) {
      scrollToStop(section, index, stops.length);
    }
  }

  function clearFocus(event: FocusEvent<HTMLLIElement>) {
    const nextTarget = event.relatedTarget;

    if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) {
      return;
    }

    setCardFocus(null);
  }

  return (
    <>
      <div ref={sceneRef} aria-hidden="true" className="absolute inset-0">
        <ShootingStarField active={isNightSceneActive} className="absolute inset-0 -z-1 hidden dark:block" />
        {children}
        <WeatherLayer forecast={forecast} choice={weatherChoice} />
        <div className="relative mx-auto h-full w-content">
          <TimelineCard
            stop={stops[stopIndex]}
            timelineEnd={timelineEnd}
            focus={cardFocus}
            onCompanyOpen={rememberStop}
          />
        </div>
      </div>
      <ol ref={listRef} className="sr-only top-1/2 left-1/2">
        {stops.map(({ id, role, company, period, excerpt, companySlug }, index) => (
          <li
            key={id}
            id={companySlug ? getExperienceStopId(companySlug) : undefined}
            tabIndex={0}
            onFocus={(event) => showStop(index, event)}
            onBlur={clearFocus}
          >
            {role}, {company}, {period}. {excerpt}
            {companySlug && (
              <Link href={`/companies/${companySlug}`} onClick={() => rememberStop(companySlug)}>
                More about {company}
              </Link>
            )}
          </li>
        ))}
        <li tabIndex={0} onFocus={(event) => showStop(stops.length, event)} onBlur={clearFocus}>
          {timelineEnd.title} {timelineEnd.text} <a href="#contact">Get in touch</a>
        </li>
      </ol>
      <WeatherChip choice={weatherChoice} onChange={setWeatherChoice} />
    </>
  );
}
