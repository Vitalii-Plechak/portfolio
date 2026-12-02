import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { INLINE_MARKS_CONVERTERS, PARAGRAPH_CONVERTERS } from "@/components/ui/inline-marks-converters";
import { SectionTitle } from "@/components/ui/section-title";
import { getHomePage } from "@/lib/get-home-page";
import { cn } from "@/lib/utils";

import { getCaseStudies } from "./get-case-studies";

const READABLE_WIDTH_CLASS = "max-w-[58%] max-[900px]:max-w-none";

export async function CaseStudies() {
  const [{ caseStudies: tab }, caseStudies] = await Promise.all([getHomePage(), getCaseStudies()]);
  const { titleLead, titleEmphasis, lede, finishedProjectCount, countNote } = tab;

  return (
    <section
      id="case-studies"
      aria-labelledby="case-studies-title"
      className="relative min-h-svh overflow-clip pt-35 pb-[74svh] max-[900px]:flex max-[900px]:flex-col
        max-[900px]:pb-27.5"
    >
      <div className="relative z-4 mx-auto w-content">
        <SectionTitle
          id="case-studies-title"
          lead={titleLead}
          emphasis={titleEmphasis}
          className={READABLE_WIDTH_CLASS}
        />
        <div className={cn("mt-12 grid gap-14", READABLE_WIDTH_CLASS)}>
          <p className="max-w-[30ch] text-xl/normal text-ink-soft">{lede}</p>
          {caseStudies.map(({ id, title, titleHighlight, slug, excerpt }) => (
            <article key={id} className="border-t-[1.5px] border-ink pt-6.5">
              <h3
                className="font-display text-[clamp(34px,3.4vw,52px)] leading-none font-bold tracking-[-0.025em]
                  [font-variation-settings:'wdth'_80]"
              >
                {title}{" "}
                {titleHighlight && (
                  <span className="animate-title-pop [--pop-color:var(--accent)]">{titleHighlight}</span>
                )}
              </h3>
              <div
                className="mt-6.5 grid grid-cols-2 gap-6.5 text-[17px]/[1.55] text-ink-soft max-[900px]:grid-cols-1
                  [&_span.font-bold]:font-semibold [&_span.font-bold]:text-ink"
              >
                <RichText data={excerpt} converters={PARAGRAPH_CONVERTERS} disableContainer />
              </div>
              <Link
                href={`/case-studies/${slug}`}
                className={cn(
                  buttonVariants(),
                  `mt-7.5 h-auto min-h-13 gap-3 rounded-none bg-ink px-6.5 pl-[calc(26px+var(--slant)/2)] text-[17px]
                  font-bold text-ground [clip-path:polygon(var(--slant)_0,100%_0,100%_100%,0_100%)]
                  hover:-translate-y-0.5 hover:bg-accent hover:text-graphite`,
                )}
              >
                Read the case study
              </Link>
            </article>
          ))}
        </div>
      </div>
      <p
        className="absolute bottom-[15svh] left-[calc((100%-var(--container-content))/2)] z-4 max-w-[17ch] font-serif
          text-[clamp(30px,2.7vw,46px)]/[1.02] font-semibold text-ink italic max-[900px]:static max-[900px]:order-1
          max-[900px]:mx-4 max-[900px]:mt-12 max-[900px]:max-w-none"
      >
        <span className="sr-only">{finishedProjectCount} </span>
        <RichText data={countNote} converters={INLINE_MARKS_CONVERTERS} disableContainer />
      </p>
      <p
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-10svh] left-[calc(var(--glass-left)-0.3em)] z-1 m-0
          font-display text-[min(100svh,58vw)]/[0.8] font-extrabold tracking-[-0.04em] whitespace-nowrap text-spark
          [font-variation-settings:'wdth'_75,'opsz'_96] max-[900px]:relative max-[900px]:bottom-auto
          max-[900px]:left-auto max-[900px]:order-2 max-[900px]:-mr-[2vw] max-[900px]:-mb-[6vw] max-[900px]:self-end
          max-[900px]:text-[80vw] dark:[text-shadow:0_0_120px_rgb(95_211_243/0.25)]"
      >
        {finishedProjectCount}
      </p>
    </section>
  );
}
