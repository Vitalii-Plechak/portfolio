import { CaseStudies } from "@/features/case-studies/case-studies";
import { CharacterPortrait } from "@/features/character/character-portrait";
import { CharacterStage } from "@/features/character/character-stage";
import { Experience } from "@/features/experience/experience";
import { Hero } from "@/features/hero/hero";
import { PageLoader } from "@/features/page-loader/page-loader";
import { SectionNavigation } from "@/features/section-navigation/section-navigation";
import { Skills } from "@/features/skills/skills";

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
      <CaseStudies />
      <section id="contact" className="mx-auto grid min-h-svh w-content place-items-center">
        <h2 className="font-display text-6xl font-bold">Contact</h2>
      </section>
      <SectionNavigation />
    </>
  );
}
