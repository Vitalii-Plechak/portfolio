"use client";

import { useEffect, useRef } from "react";

const OBSERVED_STATES = [
  { attribute: "footerNear", rootMargin: "0px" },
  { attribute: "headerOnFooter", rootMargin: "0px 0px -33% 0px" },
] as const;

export function FooterState() {
  const markerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const footer = markerRef.current?.parentElement;

    if (!footer) {
      return;
    }

    const root = document.documentElement;
    const observers = OBSERVED_STATES.map(({ attribute, rootMargin }) => {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.at(-1)?.isIntersecting) {
            root.dataset[attribute] = "";
          } else {
            delete root.dataset[attribute];
          }
        },
        { rootMargin },
      );

      observer.observe(footer);
      return observer;
    });

    return () => {
      observers.forEach((observer) => observer.disconnect());
      OBSERVED_STATES.forEach(({ attribute }) => delete root.dataset[attribute]);
    };
  }, []);

  return <span ref={markerRef} hidden />;
}
