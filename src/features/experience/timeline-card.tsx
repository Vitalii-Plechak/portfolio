import Link from "next/link";

import type { TimelineEnd, TimelineStop } from "./timeline-stops";

const TITLE_CLASS =
  "font-display text-[32px] leading-none font-bold tracking-[-0.02em] [font-variation-settings:'wdth'_80] max-[900px]:text-2xl";
const ACCENT_CLASS = "mt-2 text-base/[1.3] font-semibold text-(--card-accent)";
const NOTE_CLASS = "mt-3 text-[17px]/normal text-(--card-text) max-[900px]:text-[15px]";

export function TimelineCard({ stop, timelineEnd }: { stop?: TimelineStop; timelineEnd: TimelineEnd }) {
  return (
    <div
      className="absolute top-27 right-0 z-6 w-[min(430px,100%)] bg-(--card-ground) pt-6.5 pr-7 pb-7 pl-9
        text-(--card-ink) shadow-(--card-edge) [backdrop-filter:var(--card-backdrop)]
        [clip-path:polygon(22px_0,100%_0,100%_100%,0_100%)] max-[900px]:top-44 max-[900px]:w-full max-[900px]:pt-4.5
        max-[900px]:pr-5 max-[900px]:pb-5 max-[900px]:pl-7.5"
    >
      {stop ? (
        <>
          <h3 className={TITLE_CLASS}>{stop.role}</h3>
          <p className={ACCENT_CLASS}>
            {stop.company} · {stop.period}
          </p>
          <p className={NOTE_CLASS}>{stop.summary}</p>
          {stop.companySlug && (
            <Link
              href={`/companies/${stop.companySlug}`}
              tabIndex={-1}
              className="mt-3.5 inline-block text-[15px]/none font-bold underline"
            >
              See the projects
            </Link>
          )}
        </>
      ) : (
        <>
          <h3 className={TITLE_CLASS}>{timelineEnd.title}</h3>
          <p className={NOTE_CLASS}>{timelineEnd.text}</p>
          <a href="#contact" tabIndex={-1} className="mt-3.5 inline-block text-[15px]/none font-bold underline">
            Get in touch
          </a>
        </>
      )}
    </div>
  );
}
