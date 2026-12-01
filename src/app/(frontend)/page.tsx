import { CharacterStage } from "@/features/character/character-stage";
import { Hero } from "@/features/hero/hero";
import { PageLoader } from "@/features/page-loader/page-loader";
import { SectionNavigation } from "@/features/section-navigation/section-navigation";
import { Skills } from "@/features/skills/skills";
import { SECTIONS } from "@/lib/sections";

export default function HomePage() {
  return (
    <>
      <PageLoader />
      <Hero />
      <Skills>
        <CharacterStage />
      </Skills>
      {SECTIONS.filter(({ id }) => id !== "hero" && id !== "skills").map(({ id, label }) => (
        <section key={id} id={id} className="mx-auto grid min-h-svh w-content place-items-center">
          <h2 className="font-display text-6xl font-bold">{label}</h2>
        </section>
      ))}
      <SectionNavigation />
    </>
  );
}
