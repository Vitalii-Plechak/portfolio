import { FOLD_BOX, FOLD_PATH } from "@/components/ui/brand-mark";
import { SectionTitle } from "@/components/ui/section-title";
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
        <SectionTitle
          id="skills-title"
          lead={titleLead}
          emphasis={titleEmphasis}
          emphasisClassName="animate-title-pop"
        />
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
