"use client";

import { useTheme } from "next-themes";

import { ShootingStarField } from "@/components/ui/shooting-star-field";
import { useActiveSection } from "@/hooks/use-active-section";
import type { SectionId } from "@/lib/sections";

import "./night-sky.css";

const SECTIONS_WITH_SHOOTING_STARS: readonly SectionId[] = ["skills", "case-studies", "contact"];
const LAYER = "absolute transition-opacity duration-900 ease-standard";

export function NightSky() {
  const { resolvedTheme } = useTheme();
  const activeSectionId = useActiveSection();
  const shootingStarsActive = resolvedTheme === "dark" && SECTIONS_WITH_SHOOTING_STARS.includes(activeSectionId);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-1 hidden overflow-hidden dark:block">
      <span className={`${LAYER} night-sky-stars inset-0`} />
      <span className={`${LAYER} night-sky-aurora`} />
      <ShootingStarField active={shootingStarsActive} className="absolute inset-0" />
    </div>
  );
}
