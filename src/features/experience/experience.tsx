import { SectionTitle } from "@/components/ui/section-title";
import { getHomePage } from "@/lib/get-home-page";

import { getPositions } from "./get-positions";
import type { TimelineStop } from "./timeline-stops";

function PositionCard({ stop }: { stop: TimelineStop }) {
  return (
    <div
      className="absolute top-27 right-0 z-6 w-[min(430px,100%)] bg-shirt pt-6.5 pr-7 pb-7 pl-9 text-graphite
        [clip-path:polygon(22px_0,100%_0,100%_100%,0_100%)] max-[900px]:top-37.5 max-[900px]:w-full max-[900px]:pt-4.5
        max-[900px]:pr-5 max-[900px]:pb-5 max-[900px]:pl-7.5 dark:bg-[rgb(8_17_36/0.8)] dark:text-ice
        dark:shadow-[inset_0_1.5px_rgb(95_211_243/0.5)] dark:backdrop-blur-[14px]"
    >
      <h3
        className="font-display text-[32px] leading-none font-bold tracking-[-0.02em]
          [font-variation-settings:'wdth'_80] max-[900px]:text-2xl"
      >
        {stop.role}
      </h3>
      <p className="mt-2 text-base/[1.3] font-semibold text-fold dark:text-glacier">
        {stop.company} · {stop.period}
      </p>
      <p className="mt-3 text-[17px]/normal text-[#3b4542] max-[900px]:text-[15px] dark:text-ice/76">{stop.summary}</p>
    </div>
  );
}

export async function Experience() {
  const [{ experience }, stops] = await Promise.all([getHomePage(), getPositions()]);
  const [firstStop] = stops;

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      style={{ "--stop-count": stops.length } as React.CSSProperties}
      className="h-[calc((var(--stop-count)+1)*100svh)]"
    >
      <div
        className="sticky top-0 h-svh overflow-hidden bg-[linear-gradient(#e9ede8,#dfe5dd_60%)]
          dark:bg-[linear-gradient(#030814,#07122a_42%,#0e2446_74%,#17395e)]"
      >
        <div className="relative mx-auto h-full w-content">
          <SectionTitle
            id="experience-title"
            lead={experience.titleLead}
            emphasis={experience.titleEmphasis}
            className="absolute top-27 left-0 z-6 max-w-140 max-[900px]:top-23 max-[900px]:text-[40px]"
          />
          <div aria-hidden="true">{firstStop && <PositionCard stop={firstStop} />}</div>
        </div>
      </div>
      <ol className="sr-only">
        {stops.map(({ id, role, company, period, summary }) => (
          <li key={id}>
            {role}, {company}, {period}. {summary}
          </li>
        ))}
      </ol>
    </section>
  );
}
