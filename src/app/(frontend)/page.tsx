import { CharacterPortrait } from "@/features/character/character-portrait";
import { CharacterStage } from "@/features/character/character-stage";
import { Experience } from "@/features/experience/experience";
import { Hero } from "@/features/hero/hero";
import { PageLoader } from "@/features/page-loader/page-loader";
import { SectionNavigation } from "@/features/section-navigation/section-navigation";
import { Skills } from "@/features/skills/skills";
import { SECTIONS } from "@/lib/sections";

export default function HomePage() {
  return (
    <>
      <PageLoader />
      <Hero>
        <CharacterPortrait outfit="casual" />
      </Hero>
      <Skills>
        <CharacterStage />
        <CharacterPortrait outfit="hiking" />
      </Skills>
      <Experience />
      {SECTIONS.filter(({ id }) => id === "case-studies" || id === "contact").map(({ id, label }) => (
        <section key={id} id={id} className="mx-auto grid min-h-svh w-content place-items-center">
          <h2 className="font-display text-6xl font-bold">{label}</h2>
        </section>
      ))}
      <SectionNavigation />
    </>
  );
}
