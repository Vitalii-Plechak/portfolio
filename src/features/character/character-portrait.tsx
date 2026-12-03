import Image from "next/image";

import { PORTRAIT_ALT } from "./character-config";
import type { Outfit } from "./character-config";

const PORTRAIT_SIZE = { width: 1100, height: 2200 };
const PORTRAIT_CLASS =
  "hidden h-[70svh] w-auto justify-self-center object-contain in-data-character-fallback:block max-md:h-[46svh] motion-reduce:block";
const OUTFIT_CLASS: Record<Outfit, string> = {
  casual: "absolute bottom-0 left-1/2 -translate-x-1/2 max-md:static max-md:mx-auto max-md:translate-x-0",
  hiking: "",
};

export function CharacterPortrait({ outfit }: { outfit: Outfit }) {
  return (
    <Image
      src={`/character/${outfit}-portrait.webp`}
      alt={PORTRAIT_ALT}
      className={`${PORTRAIT_CLASS} ${OUTFIT_CLASS[outfit]}`}
      {...PORTRAIT_SIZE}
    />
  );
}
