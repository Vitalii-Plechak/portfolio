"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ShootingStarField } from "@/components/ui/shooting-star-field";
import { useActiveSection } from "@/hooks/use-active-section";
import type { Weather } from "@/lib/weather";
import { isReducedMotion } from "@/lib/reduced-motion";
import { subscribeToScrollFrame } from "@/lib/scroll-frame";

import { createAvatarPoser } from "./avatar";
import { getAvatarPose } from "./avatar-pose";
import { TimelineCard } from "./timeline-card";
import { WeatherChip } from "./weather-chip";
import type { WeatherChoice } from "./weather-effects";
import { WeatherLayer } from "./weather-layer";
import type { TimelineEnd, TimelineStop } from "./timeline-stops";
import { getDriftTransform, getFollowTransform, getTimelineState, getTrailPlacement } from "./trail-geometry";

const NEAR_VIEWPORT_MARGIN = "100% 0px";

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
  const [stopIndex, setStopIndex] = useState(0);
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
      const bounds = section!.getBoundingClientRect();
      const layerWidth = frontLayer.offsetWidth;
      const travel = bounds.height - window.innerHeight;
      const progress = travel <= 0 ? 0 : Math.min(Math.max(-bounds.top / travel, 0), 1);
      const state = getTimelineState(progress, stops.length);

      scene!.style.setProperty("--scene-progress", progress.toFixed(3));

      layers.forEach((layer, index) => {
        const isFrontLayer = index === layers.length - 1;
        layer.style.transform =
          isFollowingAvatar || isFrontLayer ? getFollowTransform(state.world) : getDriftTransform(progress);
      });
      Object.assign(avatar!.style, getTrailPlacement(state.world));

      if (!isFollowingAvatar) {
        poseAvatar(getAvatarPose({ world: state.world, layerWidth, stopCount: stops.length }));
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

  return (
    <>
      <div ref={sceneRef} aria-hidden="true" className="absolute inset-0">
        <ShootingStarField active={isNightSceneActive} className="absolute inset-0 -z-1 hidden dark:block" />
        {children}
        <WeatherLayer forecast={forecast} choice={weatherChoice} />
        <div className="relative mx-auto h-full w-content">
          <TimelineCard stop={stops[stopIndex]} timelineEnd={timelineEnd} />
        </div>
      </div>
      <WeatherChip choice={weatherChoice} onChange={setWeatherChoice} />
    </>
  );
}
