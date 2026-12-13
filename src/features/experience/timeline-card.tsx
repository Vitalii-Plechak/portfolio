import Link from "next/link";

import { cn } from "@/lib/utils";

import type { TimelineEnd, TimelineStop } from "./timeline-stops";

const TITLE_CLASS = "text-h4 leading-none [font-variation-settings:'wdth'_80]";
const ACCENT_CLASS = "mt-2 leading-snug font-semibold text-(--card-accent)";
const NOTE_CLASS = "mt-3 text-(--card-text)";
const LINK_CLASS = "mt-3.5 inline-block text-small leading-none font-bold underline";
const FOCUSED_LINK_CLASS = "outline-2 outline-offset-4 outline-(--card-accent)";

export type CardFocus = "stop" | "link";

export function TimelineCard({
  stop,
  timelineEnd,
  focus,
  onCompanyOpen,
}: {
  stop?: TimelineStop;
  timelineEnd: TimelineEnd;
  focus: CardFocus | null;
  onCompanyOpen: (companySlug: string) => void;
}) {
  const companySlug = stop?.companySlug;
  const linkClassName = cn(LINK_CLASS, focus === "link" && FOCUSED_LINK_CLASS);

  return (
    <div
      data-focused={focus === "stop" || undefined}
      className="slanted absolute top-27 right-0 z-6 w-full pt-6.5 pr-7 pb-7 pl-9 text-(--card-ink)
        [--focus-color:var(--card-accent)] [--slant:22px] before:bg-(--card-ground) before:shadow-(--card-edge)
        before:backdrop-blur-md max-md:top-44 max-md:pt-4.5 max-md:pr-5 max-md:pb-5 max-md:pl-7.5 md:max-w-108"
    >
      {stop ? (
        <>
          <h3 className={TITLE_CLASS}>{stop.role}</h3>
          <p className={ACCENT_CLASS}>
            {stop.company} · {stop.period}
          </p>
          {stop.excerpt && <p className={NOTE_CLASS}>{stop.excerpt}</p>}
          {companySlug && (
            <Link
              href={`/companies/${companySlug}`}
              tabIndex={-1}
              onClick={() => onCompanyOpen(companySlug)}
              className={linkClassName}
            >
              Read more
            </Link>
          )}
        </>
      ) : (
        <>
          <h3 className={TITLE_CLASS}>{timelineEnd.title}</h3>
          <p className={NOTE_CLASS}>{timelineEnd.text}</p>
          <a href="#contact" tabIndex={-1} className={linkClassName}>
            Get in touch
          </a>
        </>
      )}
    </div>
  );
}
