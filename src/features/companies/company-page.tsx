import Link from "next/link";

import { SubpageTheme } from "@/components/ui/subpage-theme";

import type { CompanyPageModel } from "./company-page-model";

const EYEBROW_CLASS = "text-base font-bold tracking-[0.12em] uppercase";
const LINK_CLASS = "font-bold underline underline-offset-4 hover:text-accent";

export function CompanyPage({ company, role, period, projects }: CompanyPageModel) {
  return (
    <article className="mx-auto w-content pt-35 pb-27.5">
      <SubpageTheme />
      <header>
        <Link href="/#experience" className={LINK_CLASS}>
          Back to experience
        </Link>
        <p className={`${EYEBROW_CLASS} mt-10`}>Company</p>
        <h1
          className="font-display text-[clamp(44px,5vw,80px)] leading-[0.95] font-bold tracking-[-0.03em] uppercase
            [font-variation-settings:'wdth'_80,'opsz'_72]"
        >
          {company}
        </h1>
        <p className="mt-4 text-xl/normal text-ink-soft">
          {role} · {period}
        </p>
      </header>
      <ol className="mt-14 grid max-w-[58rem] gap-14">
        {projects.map(({ id, name, period, industry, role, workItems, stackTools, caseStudySlug }) => (
          <li key={id} className="border-t-[1.5px] border-ink pt-6.5">
            <h2
              className="font-display text-[clamp(34px,3.4vw,52px)] leading-none font-bold tracking-[-0.025em]
                [font-variation-settings:'wdth'_80]"
            >
              {name}
            </h2>
            <p className="mt-3 text-[17px]/normal text-ink-soft">
              {period} · {industry} · {role}
            </p>
            <ul className="mt-5 list-disc space-y-1 pl-5 text-[17px]/[1.55]">
              {workItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <ul className="mt-5 flex flex-wrap gap-2 text-[15px]/none font-semibold">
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
    </article>
  );
}
