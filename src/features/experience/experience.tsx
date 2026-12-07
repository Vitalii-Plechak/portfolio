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
      <div className="experience-scene sticky top-0 z-6 h-dvh overflow-clip">
        <SectionTitle
          id="experience-title"
          lead={experience.titleLead}
          emphasis={experience.titleEmphasis}
          className="absolute top-27 left-content-edge z-7 max-w-140 max-md:top-20"
        />
        {stops.length > 0 && (
          <TimelineScene stops={stops} timelineEnd={timelineEnd} forecast={forecast}>
            <SceneLayers stops={stops} visitorCount={visitorCount} />
          </TimelineScene>
        )}
      </div>
    </section>
  );
}
