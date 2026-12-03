"use client";

import { useTheme } from "next-themes";
import { useId, type MouseEvent } from "react";
import { flushSync } from "react-dom";

import { isReducedMotion } from "@/lib/reduced-motion";

function createThemeRevealAnimation(root: HTMLElement): KeyframeAnimationOptions {
  return {
    duration: 760,
    easing: getComputedStyle(root).getPropertyValue("--ease-emphasized").trim(),
    pseudoElement: "::view-transition-new(root)",
  };
}

function isIosWebKit() {
  return CSS.supports("-webkit-touch-callout", "none");
}

function revealTheme(applyTheme: () => void, origin: Element) {
  const root = document.documentElement;
  const endThemeSwitch = () => delete root.dataset.themeSwitching;

  root.dataset.themeSwitching = "";

  if (!document.startViewTransition || isReducedMotion() || isIosWebKit()) {
    applyTheme();
    requestAnimationFrame(() => requestAnimationFrame(endThemeSwitch));
    return;
  }

  const bounds = origin.getBoundingClientRect();
  const centreX = bounds.left + bounds.width / 2;
  const centreY = bounds.top + bounds.height / 2;
  const radius = Math.hypot(Math.max(centreX, innerWidth - centreX), Math.max(centreY, innerHeight - centreY));
  const transition = document.startViewTransition(applyTheme);

  transition.ready.then(() =>
    root.animate(
      {
        clipPath: [`circle(0 at ${centreX}px ${centreY}px)`, `circle(${radius}px at ${centreX}px ${centreY}px)`],
      },
      createThemeRevealAnimation(root),
    ),
  );
  transition.finished.finally(endThemeSwitch);
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const moonShadowMaskId = useId();

  function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";

    revealTheme(() => flushSync(() => setTheme(nextTheme)), event.currentTarget);
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="group inline-flex cursor-pointer items-center gap-2 px-1 py-2.5 text-small leading-none font-semibold
        max-md:min-h-11 max-md:min-w-11 max-md:justify-center"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-4.5 transition-[rotate] duration-450 ease-overshoot group-hover:-rotate-24 group-active:scale-85
          motion-reduce:transition-none dark:-rotate-18 dark:group-hover:-rotate-42"
      >
        <mask id={moonShadowMaskId}>
          <rect width="24" height="24" fill="white" />
          <circle
            cx="19"
            cy="6"
            r="8"
            fill="black"
            className="translate-x-3 -translate-y-3 transition-[translate] duration-450 motion-reduce:transition-none
              dark:translate-0"
          />
        </mask>
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="currentColor"
          mask={`url(#${moonShadowMaskId})`}
          className="origin-center scale-55 transition-[scale] duration-450 motion-reduce:transition-none
            dark:scale-100"
        />
        <path
          d="M12 1.5V4M12 20v2.5M1.5 12H4M20 12h2.5M4.6 4.6l1.7 1.7M17.7 17.7l1.7 1.7M4.6 19.4l1.7-1.7M17.7 6.3l1.7-1.7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="origin-center transition-[scale,opacity] duration-450 motion-reduce:transition-none dark:scale-0
            dark:opacity-0"
        />
      </svg>
      <span className="max-md:sr-only">
        <span className="dark:hidden">
          Light mode<span className="sr-only">, switch to dark mode</span>
        </span>
        <span className="hidden dark:inline">
          Dark mode<span className="sr-only">, switch to light mode</span>
        </span>
      </span>
    </button>
  );
}
