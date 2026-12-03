import Link from "next/link";

import type { TimelineEnd, TimelineStop } from "./timeline-stops";

const TITLE_CLASS = "text-h4 leading-none [font-variation-settings:'wdth'_80]";
const ACCENT_CLASS = "mt-2 leading-snug font-semibold text-(--card-accent)";
const NOTE_CLASS = "mt-3 text-(--card-text)";
const LINK_CLASS = "mt-3.5 inline-block text-small leading-none font-bold underline";

export function TimelineCard({ stop, timelineEnd }: { stop?: TimelineStop; timelineEnd: TimelineEnd }) {
  return (
    <div
      className="absolute top-27 right-0 z-6 w-full bg-(--card-ground) pt-6.5 pr-7 pb-7 pl-9 text-(--card-ink)
        shadow-(--card-edge) [backdrop-filter:var(--card-backdrop)] [clip-path:polygon(22px_0,100%_0,100%_100%,0_100%)]
        max-md:top-44 max-md:pt-4.5 max-md:pr-5 max-md:pb-5 max-md:pl-7.5 md:max-w-108"
    >
      {stop ? (
        <>
          <h3 className={TITLE_CLASS}>{stop.role}</h3>
          <p className={ACCENT_CLASS}>
            {stop.company} · {stop.period}
          </p>
          <p className={NOTE_CLASS}>{stop.summary}</p>
          {stop.companySlug && (
            <Link href={`/companies/${stop.companySlug}`} tabIndex={-1} className={LINK_CLASS}>
              See the projects
            </Link>
          )}
        </>
      ) : (
        <>
          <h3 className={TITLE_CLASS}>{timelineEnd.title}</h3>
          <p className={NOTE_CLASS}>{timelineEnd.text}</p>
          <a href="#contact" tabIndex={-1} className={LINK_CLASS}>
            Get in touch
          </a>
        </>
      )}
    </div>
  );
}
