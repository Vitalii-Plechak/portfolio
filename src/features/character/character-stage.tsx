import { CharacterCanvas } from "./character-canvas";
import "./character-stage.css";

const ORB_CLASS = `character-orb absolute top-[calc(13.5svh_-_min(14vw,25svh))] left-1/2 flex aspect-square
  w-[min(28vw,50svh)] -translate-x-1/2 scale-60 items-center justify-between rounded-full
  bg-(image:--orb-ground) px-[7%] opacity-0 shadow-(--orb-glow) max-md:hidden`;
const ORB_LETTER_CLASS = `font-display text-display leading-none font-extralight tracking-normal text-(--orb-ink)
  uppercase [font-variation-settings:'wdth'_100,'opsz'_96]`;
const SKELETON_CLASS = `character-skeleton absolute inset-0 animate-[skeleton-pulse_2.4s_ease-in-out_infinite]
  bg-ink opacity-0 transition-opacity duration-500 [mask:center/contain_no-repeat]`;

export function CharacterStage() {
  return (
    <div className="contents motion-reduce:hidden max-md:h-[86svh] motion-safe:max-md:block">
      <div className="character-stage pointer-events-none fixed top-24 right-0 z-5 h-[calc(100svh_-_12rem)] w-[50vw]">
        <div aria-hidden="true" className={ORB_CLASS}>
          <span className={ORB_LETTER_CLASS}>H</span>
          <span className={ORB_LETTER_CLASS}>i</span>
        </div>
        <div aria-hidden="true" className={SKELETON_CLASS} />
        <CharacterCanvas />
      </div>
    </div>
  );
}
