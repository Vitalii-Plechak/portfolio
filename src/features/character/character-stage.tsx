import Image from "next/image";

import "./character-stage.css";

const PORTRAIT_ALT = "Illustrated portrait of the developer";
const PORTRAIT_SIZE = { width: 1100, height: 2200 };

export function CharacterStage() {
  return (
    <div className="character-track">
      <div className="character-stage">
        <Image
          src="/character/casual-portrait.webp"
          alt={PORTRAIT_ALT}
          loading="eager"
          className="character-portrait character-portrait--casual"
          {...PORTRAIT_SIZE}
        />
        <Image
          src="/character/hiking-portrait.webp"
          alt={PORTRAIT_ALT}
          loading="eager"
          className="character-portrait character-portrait--hiking"
          {...PORTRAIT_SIZE}
        />
      </div>
    </div>
  );
}
