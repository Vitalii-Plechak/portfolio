"use client";

import { useEffect, useRef } from "react";

import { stopPopping, markVisitOnce, useVisitorCount } from "./visitor-count-store";

const POP_DURATION_MS = 420;

function useFlagBehavior(isPopping: boolean) {
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && markVisitOnce(), {
      threshold: 1,
    });
    observer.observe(labelRef.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isPopping) {
      return;
    }
    const timeout = setTimeout(stopPopping, POP_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [isPopping]);

  return labelRef;
}

export function VisitorCountLabel({ total: serverTotal }: { total: number }) {
  const { total = serverTotal, isPopping } = useVisitorCount();
  const labelRef = useFlagBehavior(isPopping);

  return (
    <span ref={labelRef} data-popping={isPopping || undefined} className="scene-flag-label grid">
      <strong>{total.toLocaleString("en-CA")}</strong>
      <small>hikers reached the end</small>
    </span>
  );
}
