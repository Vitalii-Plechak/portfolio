"use client";

import { Fragment, useEffect, useRef, useState } from "react";

import { isReducedMotion } from "@/lib/reduced-motion";

import "./lens-wall.css";

type Point = { x: number; y: number };

const POINTER_FOLLOW_RATE = 22;
const DRIFT_RETURN_RATE = 2.6;
const MAX_FRAME_SECONDS = 0.1;
const RADIUS_RATE = 8;
const POINTER_IDLE_MILLISECONDS = 2000;
const BELOW_MD_QUERY = "(width < 48rem)";
const NARROW_REST_RADIUS = 56;
const REST_RADIUS = 80;
const HOVER_RADIUS = 120;

function restRadius() {
  return window.matchMedia(BELOW_MD_QUERY).matches ? NARROW_REST_RADIUS : REST_RADIUS;
}

function driftPoint(seconds: number, wall: HTMLElement): Point {
  return {
    x: (0.5 + 0.38 * Math.sin(seconds * 0.55)) * wall.clientWidth,
    y: (0.5 + 0.32 * Math.sin(seconds * 0.9 + 1.3)) * wall.clientHeight,
  };
}

function ToolNames({ toolNames }: { toolNames: string[] }) {
  return toolNames.map((toolName) => (
    <Fragment key={toolName}>
      <span>{toolName}</span>{" "}
    </Fragment>
  ));
}

export function LensWall({ toolNames }: { toolNames: string[] }) {
  const wallRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<Point | null>(null);
  const idleTimeoutRef = useRef(0);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    const wall = wallRef.current;

    if (!wall || isReducedMotion() || isRevealed) {
      return;
    }

    let position: Point | null = null;
    let radius = restRadius();
    let previousFrameAt: number | null = null;
    let frameRequest = 0;

    const lensWall = wall;

    function drawFrame(frameAt: number) {
      const pointer = pointerRef.current;
      const elapsedSeconds = previousFrameAt === null ? 0 : (frameAt - previousFrameAt) / 1000;
      const frameSeconds = Math.min(elapsedSeconds, MAX_FRAME_SECONDS);
      const radiusBlend = 1 - Math.exp(-RADIUS_RATE * frameSeconds);
      const positionBlend = 1 - Math.exp(-(pointer ? POINTER_FOLLOW_RATE : DRIFT_RETURN_RATE) * frameSeconds);

      radius += ((pointer ? HOVER_RADIUS : restRadius()) - radius) * radiusBlend;

      const target = pointer ?? driftPoint(frameAt / 1000, lensWall);

      position = position
        ? {
            x: position.x + (target.x - position.x) * positionBlend,
            y: position.y + (target.y - position.y) * positionBlend,
          }
        : target;
      previousFrameAt = frameAt;
      lensWall.style.setProperty("--lens-x", `${position.x}px`);
      lensWall.style.setProperty("--lens-y", `${position.y}px`);
      lensWall.style.setProperty("--lens-radius", `${radius}px`);
      frameRequest = requestAnimationFrame(drawFrame);
    }

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frameRequest);
      previousFrameAt = null;

      if (entry.isIntersecting) {
        frameRequest = requestAnimationFrame(drawFrame);
      }
    });

    visibilityObserver.observe(wall);

    return () => {
      visibilityObserver.disconnect();
      cancelAnimationFrame(frameRequest);
      clearTimeout(idleTimeoutRef.current);
    };
  }, [isRevealed]);

  return (
    <div
      ref={wallRef}
      aria-hidden="true"
      data-revealed={isRevealed || undefined}
      onClick={() => setIsRevealed(true)}
      onPointerMove={(event) => {
        if (event.pointerType === "touch") {
          return;
        }

        const bounds = event.currentTarget.getBoundingClientRect();
        pointerRef.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
        clearTimeout(idleTimeoutRef.current);
        idleTimeoutRef.current = window.setTimeout(() => {
          pointerRef.current = null;
        }, POINTER_IDLE_MILLISECONDS);
      }}
      onPointerLeave={() => {
        pointerRef.current = null;
      }}
      className="lens-wall relative mt-4.5 select-none"
    >
      <p className="lens-layer lens-blur">
        <ToolNames toolNames={toolNames} />
      </p>
      <p className="lens-layer lens-sharp">
        <ToolNames toolNames={toolNames} />
      </p>
      <span className="lens-ring" />
    </div>
  );
}
