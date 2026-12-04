"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { HeroBackdrop } from "@/features/hero/hero-backdrop";

export default function FrontendError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    const root = document.documentElement;

    root.dataset.section = "hero";
    delete root.dataset.subpage;
  }, []);

  return (
    <div className="relative">
      <HeroBackdrop />
      <div
        className="mx-auto flex min-h-svh w-content flex-col items-center justify-center py-20 text-center
          [--accent:var(--color-crest)]"
      >
        <p
          className="text-[clamp(4rem,12vw,10rem)] leading-[0.8] font-extrabold text-crest uppercase
            [font-variation-settings:'wdth'_75,'opsz'_96] dark:[text-shadow:0_0_60px_rgb(224_243_84/0.18)]"
        >
          Error
        </p>
        <h1 className="mt-4 max-w-[16ch] text-shirt uppercase [font-variation-settings:'wdth'_75,'opsz'_96]">
          Page did not load
        </h1>
        <p
          className="mt-6 max-w-[30ch] font-serif text-[clamp(1.5rem,2.8vw,2.75rem)] leading-tight font-medium
            text-shirt italic"
        >
          A temporary error stopped the page from loading.
        </p>
        <Button type="button" onClick={reset} className="mt-10">
          Try again
        </Button>
      </div>
    </div>
  );
}
