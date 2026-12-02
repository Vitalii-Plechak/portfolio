import type { SectionId } from "@/lib/sections";

export const PORTRAIT_ALT = "Illustrated portrait of the developer";

export type Outfit = "casual" | "hiking";

type StageLighting = {
  skyColor: string;
  bounceColor: string;
  ambientIntensity: number;
  keyColor: string;
  keyIntensity: number;
  rimColor: string;
  rimIntensity: number;
  sparkColor: string;
};

export const STAGE_LIGHTING = {
  light: {
    skyColor: "#f4f1e8",
    bounceColor: "#1f5f4a",
    ambientIntensity: 1.6,
    keyColor: "#fff4e6",
    keyIntensity: 2.4,
    rimColor: "#9ad8bd",
    rimIntensity: 1.6,
    sparkColor: "#fd550a",
  },
  dark: {
    skyColor: "#cfe2f0",
    bounceColor: "#0b2a33",
    ambientIntensity: 1.25,
    keyColor: "#e2ecff",
    keyIntensity: 2.1,
    rimColor: "#5fd3f3",
    rimIntensity: 3.4,
    sparkColor: "#5fd3f3",
  },
} satisfies Record<string, StageLighting>;

export type StageTheme = keyof typeof STAGE_LIGHTING;

const CASUAL_SECTION_IDS: ReadonlySet<SectionId> = new Set(["hero", "experience", "case-studies", "contact"]);

export function outfitForSection(sectionId: SectionId): Outfit {
  return CASUAL_SECTION_IDS.has(sectionId) ? "casual" : "hiking";
}

const CREST_COLOR = "#e0f354";

export function smearTintFor(sectionId: SectionId, theme: StageTheme) {
  return sectionId === "hero" ? CREST_COLOR : STAGE_LIGHTING[theme].sparkColor;
}
