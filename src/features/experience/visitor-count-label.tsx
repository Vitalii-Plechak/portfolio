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
    <span ref={labelRef} data-popping={isPopping || undefined} className="group grid">
      <strong
        className="origin-bottom-left font-display text-2xl leading-none font-extrabold tracking-tight tabular-nums
          transition-transform duration-400 ease-overshoot [font-variation-settings:'wdth'_80]
          group-data-popping:scale-112 motion-reduce:transition-none motion-reduce:group-data-popping:scale-100"
      >
        {total.toLocaleString("en-CA")}
      </strong>
      <small className="mt-0.75 text-small leading-tight font-semibold">hikers reached the end</small>
    </span>
  );
}
