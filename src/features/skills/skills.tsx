import { FOLD_BOX, FOLD_PATH } from "@/components/ui/brand-mark";
import { getHomePage } from "@/lib/get-home-page";

import { LensWall } from "./lens-wall";

export async function Skills({ children }: { children?: React.ReactNode }) {
  const { skills } = await getHomePage();
  const { titleLead, titleEmphasis, standards, toolsIntro, toolGroups } = skills;
  const namedToolGroups = toolGroups.map(({ id, name, stackTools }) => ({
    id,
    name,
    toolNames: stackTools.flatMap((stackTool) => (typeof stackTool === "object" ? [stackTool.name] : [])),
  }));
  const allToolNames = [...new Set(namedToolGroups.flatMap(({ toolNames }) => toolNames))];

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="mx-auto grid min-h-svh w-content gap-12 pt-35 pb-37.5 max-[900px]:pt-0 md:grid-cols-2"
    >
      {children}
      <div className="md:col-start-2">
        <h2
          id="skills-title"
          className="font-display text-[clamp(44px,5vw,80px)] leading-[0.95] font-bold tracking-[-0.03em] uppercase
            [font-variation-settings:'wdth'_80,'opsz'_72]"
        >
          <span
            className="mb-[0.12em] block text-[0.56em] leading-[1.08] font-light tracking-[0.01em]
              [font-variation-settings:'wdth'_100,'opsz'_48]"
          >
            {titleLead}
          </span>
          <span
            className="block animate-title-pop text-[1.12em] leading-[0.86] font-extrabold tracking-[-0.02em]
              [font-variation-settings:'wdth'_75,'opsz'_96]"
          >
            {titleEmphasis}
          </span>
        </h2>
        <ul className="mt-10">
          {standards.map(({ id, name, summary }) => (
            <li key={id} className="grid grid-cols-[34px_1fr] gap-4 border-t border-line py-4.5 last:border-b">
              <svg
                viewBox={`${FOLD_BOX.x} ${FOLD_BOX.y} ${FOLD_BOX.width} ${FOLD_BOX.height}`}
                aria-hidden="true"
                focusable="false"
                className="mt-0.5 h-10 w-5.5 origin-bottom animate-leaf-grow fill-accent"
              >
                <path d={FOLD_PATH} />
              </svg>
              <div>
                <strong className="font-display text-[21px] leading-tight font-bold [font-stretch:90%]">{name}</strong>
                <p className="mt-1 text-[17px] leading-normal text-ink-soft">{summary}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-11 font-display text-[22px] leading-tight font-semibold">{toolsIntro}</p>
        <LensWall toolNames={allToolNames} />
        <ul className="sr-only">
          {namedToolGroups.map(({ id, name, toolNames }) => (
            <li key={id}>
              {name}: {toolNames.join(", ")}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
