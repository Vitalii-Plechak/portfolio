import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";

import { joinDetails } from "@/lib/join-details";
import { getExperienceStopId } from "@/lib/sections";

import type { CompanyPageModel } from "./company-page-model";

const EYEBROW_CLASS = "text-label uppercase";
const LINK_CLASS = "font-bold underline underline-offset-4 hover:text-accent";

export function CompanyPage({ slug, company, role, period, content, projects }: CompanyPageModel & { slug: string }) {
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
      {projects.length > 0 && (
        <ol className="mt-14 grid max-w-232 gap-14">
          {projects.map(({ id, name, period, industry, role, workItems, stackTools, caseStudySlug }) => (
            <li key={id} className="border-t-2 border-ink pt-6.5">
              <h2 className="[font-variation-settings:'wdth'_80]">{name}</h2>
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
              {caseStudySlug && (
                <Link href={`/case-studies/${caseStudySlug}`} className={`${LINK_CLASS} mt-6 inline-block`}>
                  Read the case study
                </Link>
              )}
            </li>
          ))}
        </ol>
      )}
    </article>
  );
}
