"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

import "./reeded-glass.css";
import { useGlassLight } from "./use-glass-light";

const INITIAL_STRIP_COUNT = 30;

export function ReededGlass({ count }: { count: string }) {
  const assemblyRef = useRef<HTMLDivElement>(null);
  const plainCountRef = useRef<HTMLParagraphElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const [stripCount, setStripCount] = useState(INITIAL_STRIP_COUNT);
  useGlassLight(paneRef);

  useEffect(() => {
    const assembly = assemblyRef.current;
    const plainCount = plainCountRef.current;
    const pane = paneRef.current;

    const countText = plainCount?.firstChild;

    if (!assembly || !countText || !pane) {
      return;
    }

    const measureFirstDigit = () => {
      const digit = document.createRange();
      digit.setStart(countText, 0);
      digit.setEnd(countText, 1);
      assembly.style.setProperty("--digit-width", `${digit.getBoundingClientRect().width.toFixed(1)}px`);
    };
    const fitStrips = () => {
      const stripWidth = parseFloat(getComputedStyle(pane).getPropertyValue("--strip"));
      setStripCount(Math.ceil(pane.clientWidth / stripWidth));
    };

    measureFirstDigit();
    document.fonts.ready.then(measureFirstDigit);
    const assemblyObserver = new ResizeObserver(measureFirstDigit);
    const paneObserver = new ResizeObserver(fitStrips);
    assemblyObserver.observe(assembly);
    paneObserver.observe(pane);

    return () => {
      assemblyObserver.disconnect();
      paneObserver.disconnect();
    };
  }, []);

  return (
    <div ref={assemblyRef} aria-hidden="true" className="reeded-glass-assembly">
      <p ref={plainCountRef} data-character-stop="" className="reeded-glass-count reeded-glass-plain-count">
        {count}
      </p>
      <div ref={paneRef} className="reeded-glass-pane">
        {Array.from({ length: stripCount }, (_, index) => (
          <div key={index} className="reeded-glass-strip" style={{ "--index": index } as CSSProperties}>
            <div className="reeded-glass-scene">
              <span className="reeded-glass-glow" />
              <span className="reeded-glass-count">{count}</span>
            </div>
          </div>
        ))}
        <span className="reeded-glass-sheen" />
      </div>
    </div>
  );
}
