import Image from "next/image";

import { PORTRAIT_ALT } from "./character-config";
import type { Outfit } from "./character-config";
import "./character-portrait.css";

const PORTRAIT_SIZE = { width: 1100, height: 2200 };

export function CharacterPortrait({ outfit }: { outfit: Outfit }) {
  return (
    <Image
      src={`/character/${outfit}-portrait.webp`}
      alt={PORTRAIT_ALT}
      className={`character-portrait character-portrait--${outfit}`}
      {...PORTRAIT_SIZE}
    />
  );
}
