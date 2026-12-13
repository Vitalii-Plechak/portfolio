import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { INLINE_MARKS_CONVERTERS, PARAGRAPH_CONVERTERS } from "@/components/ui/inline-marks-converters";
import { SectionTitle } from "@/components/ui/section-title";
import { getHomePage } from "@/lib/get-home-page";
import { cn } from "@/lib/utils";

import { getCaseStudies } from "./get-case-studies";
import { ReededGlass } from "./reeded-glass";

const READABLE_WIDTH_CLASS = "md:max-w-3/5";

export async function CaseStudies() {
  const [{ caseStudies: tab }, caseStudies] = await Promise.all([getHomePage(), getCaseStudies()]);
  const { title: sectionTitle, lede, finishedProjectCount, countNote } = tab;

  return (
    <section
      id="case-studies"
      aria-labelledby="case-studies-title"
      className="relative min-h-svh overflow-clip pt-35 pb-27.5 max-md:flex max-md:flex-col
        md:min-h-[calc(90svh+min(80svh,46.4vw)-3.5rem)] md:pb-[65svh]"
    >
      <div className="relative z-4 mx-auto w-content">
        <SectionTitle id="case-studies-title" title={sectionTitle} className={READABLE_WIDTH_CLASS} />
        <div className={cn("mt-12 grid gap-14", READABLE_WIDTH_CLASS)}>
          <p className="text-lead text-ink-soft">{lede}</p>
          {caseStudies.map(({ id, title, slug, excerpt }) => (
            <article key={id} className="border-t-2 border-ink pt-6.5">
              <h3
                id={`case-study-${id}-title`}
                className="text-h2 leading-none [font-variation-settings:'wdth'_80] [&_span.font-bold]:animate-title-pop
                  [&_span.font-bold]:[--pop-color:var(--accent)]"
              >
                <RichText data={title} converters={INLINE_MARKS_CONVERTERS} disableContainer />
              </h3>
              <div
                className="mt-6.5 space-y-6.5 text-ink-soft [&_span.font-bold]:font-semibold
                  [&_span.font-bold]:text-ink"
              >
                <RichText data={excerpt} converters={PARAGRAPH_CONVERTERS} disableContainer />
              </div>
              <Link
                id={`case-study-${id}-link`}
                href={`/case-studies/${slug}`}
                aria-labelledby={`case-study-${id}-link case-study-${id}-title`}
                className={buttonVariants({ className: "mt-7.5" })}
              >
                Read the case study
              </Link>
            </article>
          ))}
        </div>
      </div>
      <p
        className="absolute bottom-[15svh] left-content-edge z-4 max-w-[17ch] font-serif text-h3 font-semibold
          tracking-normal text-ink italic max-md:static max-md:order-1 max-md:mx-4 max-md:mt-12 max-md:max-w-none"
      >
        <span className="sr-only">{finishedProjectCount} </span>
        <RichText data={countNote} converters={INLINE_MARKS_CONVERTERS} disableContainer />
      </p>
      <ReededGlass count={finishedProjectCount} />
    </section>
  );
}
