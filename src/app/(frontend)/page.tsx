import type { Metadata } from "next";

import { CaseStudies } from "@/features/case-studies/case-studies";
import { CharacterPortrait } from "@/features/character/character-portrait";
import { CharacterStage } from "@/features/character/character-stage";
import { Contact } from "@/features/contact/contact";
import { Experience } from "@/features/experience/experience";
import { Hero } from "@/features/hero/hero";
import { HomePalette } from "@/features/home-palette/home-palette";
import { NightSky } from "@/features/night-sky/night-sky";
import { PageLoader } from "@/features/page-loader/page-loader";
import { Skills } from "@/features/skills/skills";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "text/markdown": "/index.md" } },
};

export default function HomePage() {
  return (
    <>
      <HomePalette />
      <NightSky />
      <PageLoader />
      <Hero>
        <CharacterPortrait outfit="casual" />
      </Hero>
      <Skills>
        <CharacterStage />
        <CharacterPortrait outfit="hiking" />
      </Skills>
      <Experience />
      <CaseStudies />
      <Contact />
    </>
  );
}
