import { CharacterCanvas } from "./character-canvas";
import "./character-stage.css";

export function CharacterStage() {
  return (
    <div className="character-track">
      <div className="character-stage">
        <div aria-hidden="true" className="character-orb">
          <span>H</span>
          <span>i</span>
        </div>
        <div aria-hidden="true" className="character-skeleton" />
        <CharacterCanvas />
      </div>
    </div>
  );
}
