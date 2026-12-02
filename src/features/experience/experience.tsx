import Link from "next/link";

import { SectionTitle } from "@/components/ui/section-title";
import { getBaseWeather } from "@/lib/get-base-weather";
import { getHomePage } from "@/lib/get-home-page";

import "./experience-scene.css";
import { getPositions } from "./get-positions";
import { getVisitorCount } from "./get-visitor-count";
import { SceneLayers } from "./scene-layers";
import { TimelineScene } from "./timeline-scene";

export async function Experience() {
  const [{ experience }, stops, visitorCount] = await Promise.all([getHomePage(), getPositions(), getVisitorCount()]);
  const forecast = getBaseWeather();
  const timelineEnd = { title: experience.endTitle, text: experience.endText };

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      style={{ "--stop-count": stops.length } as React.CSSProperties}
      className="h-[calc((var(--stop-count)+1)*60svh)]"
    >
      <div className="experience-scene sticky top-0 z-6 h-dvh overflow-hidden">
        {stops.length > 0 && (
          <TimelineScene stops={stops} timelineEnd={timelineEnd} forecast={forecast}>
            <SceneLayers stops={stops} visitorCount={visitorCount} />
          </TimelineScene>
        )}
        <SectionTitle
          id="experience-title"
          lead={experience.titleLead}
          emphasis={experience.titleEmphasis}
          className="absolute top-27 left-[calc((100%-var(--container-content))/2)] z-6 max-w-140 max-[900px]:top-20
            max-[900px]:text-[40px]"
        />
      </div>
      <ol className="sr-only">
        {stops.map(({ id, role, company, period, summary, companySlug }) => (
          <li key={id}>
            {role}, {company}, {period}. {summary}
            {companySlug && <Link href={`/companies/${companySlug}`}>Projects at {company}</Link>}
          </li>
        ))}
        <li>
          {timelineEnd.title} {timelineEnd.text}
        </li>
      </ol>
    </section>
  );
}
