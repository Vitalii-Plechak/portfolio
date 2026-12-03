"use client";

import { useEffect, useRef } from "react";

import { isReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

import "./shooting-star-field.css";

const MIN_DELAY_MS = 2600;
const MAX_DELAY_MS = 7400;
const MIN_HEADING_DEGREES = 18;
const HEADING_SPREAD_DEGREES = 22;
const MIN_DISTANCE_PX = 260;
const DISTANCE_SPREAD_PX = 340;

function randomBetween(minimum: number, spread: number) {
  return minimum + Math.random() * spread;
}

function createShootingStar() {
  const heading = randomBetween(MIN_HEADING_DEGREES, HEADING_SPREAD_DEGREES);
  const angle = Math.random() < 0.5 ? heading : 180 - heading;
  const radians = (angle * Math.PI) / 180;
  const distance = randomBetween(MIN_DISTANCE_PX, DISTANCE_SPREAD_PX);
  const star = document.createElement("span");

  star.className = "shooting-star";
  star.style.setProperty("--star-left", `${randomBetween(12, 76).toFixed(1)}%`);
  star.style.setProperty("--star-top", `${randomBetween(4, 34).toFixed(1)}%`);
  star.style.setProperty("--star-angle", `${angle.toFixed(1)}deg`);
  star.style.setProperty("--star-travel-x", `${(Math.cos(radians) * distance).toFixed(0)}px`);
  star.style.setProperty("--star-travel-y", `${(Math.sin(radians) * distance).toFixed(0)}px`);
  star.addEventListener("animationend", () => star.remove());

  return star;
}

export function ShootingStarField({ active, className }: { active: boolean; className?: string }) {
  const fieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || isReducedMotion()) {
      return;
    }

    const field = fieldRef.current;
    let timeoutId: ReturnType<typeof setTimeout>;

    function scheduleNext() {
      timeoutId = setTimeout(
        () => {
          if (!document.hidden) {
            field?.append(createShootingStar());
          }

          scheduleNext();
        },
        randomBetween(MIN_DELAY_MS, MAX_DELAY_MS - MIN_DELAY_MS),
      );
    }

    scheduleNext();

    return () => {
      clearTimeout(timeoutId);
      field?.replaceChildren();
    };
  }, [active]);

  return <div ref={fieldRef} aria-hidden="true" className={cn("pointer-events-none", className)} />;
}
