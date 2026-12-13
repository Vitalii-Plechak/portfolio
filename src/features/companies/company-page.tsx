import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";

import { INLINE_MARKS_CONVERTERS } from "@/components/ui/inline-marks-converters";

import { joinDetails } from "@/lib/join-details";
import { getExperienceStopId } from "@/lib/sections";

import type { CompanyPageModel } from "./company-page-model";

const EYEBROW_CLASS = "text-label uppercase";
const LINK_CLASS = "font-bold underline underline-offset-4 hover:text-accent";
const CARD_CLASS = "border-t-2 border-ink pt-6.5";
const CARD_TITLE_CLASS = "[font-variation-settings:'wdth'_80]";

function CaseStudyLink({ slug, titleId }: { slug: string; titleId: string }) {
  const linkId = `${titleId}-link`;

  return (
    <Link
      id={linkId}
      href={`/case-studies/${slug}`}
      aria-labelledby={`${linkId} ${titleId}`}
      className={`${LINK_CLASS} mt-6 inline-block`}
    >
      Read the case study
    </Link>
  );
}

export function CompanyPage({
  slug,
  company,
  role,
  period,
  content,
  caseStudies,
  projects,
}: CompanyPageModel & { slug: string }) {
  return (
    <article className="mx-auto w-content pt-35 pb-27.5">
      <header>
        <Link href={`/#${getExperienceStopId(slug)}`} className={LINK_CLASS}>
          Back to experience
        </Link>
        <p className={`${EYEBROW_CLASS} mt-10`}>Company</p>
        <h1 className="uppercase [font-variation-settings:'wdth'_80,'opsz'_72]">{company}</h1>
        <p className="mt-4 text-xl/normal text-ink-soft">
          {role} · {period}
        </p>
      </header>
      {content && <RichText data={content} className="rich-text mt-14 max-w-176" />}
      {caseStudies.length > 0 && (
        <ul className="mt-14 grid max-w-232 gap-14">
          {caseStudies.map(({ slug: caseStudySlug, title }) => (
            <li key={caseStudySlug} className={CARD_CLASS}>
              <p className={EYEBROW_CLASS}>Case study</p>
              <h2 id={`case-study-${caseStudySlug}-title`} className={`mt-3 ${CARD_TITLE_CLASS}`}>
                <RichText data={title} converters={INLINE_MARKS_CONVERTERS} disableContainer />
              </h2>
              <CaseStudyLink slug={caseStudySlug} titleId={`case-study-${caseStudySlug}-title`} />
            </li>
          ))}
        </ul>
      )}
      {projects.length > 0 && (
        <ol className="mt-14 grid max-w-232 gap-14">
          {projects.map(({ id, name, period, industry, role, workItems, stackTools, caseStudySlug }) => (
            <li key={id} className={CARD_CLASS}>
              <h2 id={`project-${id}-title`} className={CARD_TITLE_CLASS}>
                {name}
              </h2>
              <p className="mt-3 text-ink-soft">{joinDetails([period, industry, role])}</p>
              <ul className="mt-5 list-disc space-y-1 pl-5">
                {workItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <ul className="mt-5 flex flex-wrap gap-2 text-small leading-none font-semibold">
                {stackTools.map((tool) => (
                  <li key={tool} className="border border-ink px-3 py-2">
                    {tool}
                  </li>
                ))}
              </ul>
              {caseStudySlug && <CaseStudyLink slug={caseStudySlug} titleId={`project-${id}-title`} />}
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
