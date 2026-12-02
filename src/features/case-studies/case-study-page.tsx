import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";

import { SubpageTheme } from "@/components/ui/subpage-theme";

import { formatPeriod } from "@/lib/format-period";

import type { getCaseStudy } from "./get-case-study";

type CaseStudy = NonNullable<Awaited<ReturnType<typeof getCaseStudy>>>;

const EYEBROW_CLASS = "text-base font-bold tracking-[0.12em] uppercase";
const LINK_CLASS = "font-bold underline underline-offset-4 hover:text-accent";

export function CaseStudyPage({
  title,
  titleHighlight,
  content,
  company,
  companySlug,
  industry,
  role,
  startDate,
  endDate,
}: CaseStudy) {
  const companyHref = `/companies/${companySlug}`;

  return (
    <article className="mx-auto w-content pt-35 pb-27.5">
      <SubpageTheme />
      <header>
        <Link href={companyHref} className={LINK_CLASS}>
          Back to {company}
        </Link>
        <p className={`${EYEBROW_CLASS} mt-10`}>Case study</p>
        <h1
          className="max-w-[58rem] font-display text-[clamp(44px,5vw,80px)] leading-[0.95] font-bold tracking-[-0.03em]
            [font-variation-settings:'wdth'_80,'opsz'_72]"
        >
          {title} {titleHighlight && <span className="text-accent">{titleHighlight}</span>}
        </h1>
        <p className="mt-4 text-xl/normal text-ink-soft">
          {company} · {industry} · {formatPeriod(startDate, endDate)} · {role}
        </p>
      </header>
      <RichText
        data={content}
        className="mt-14 max-w-[44rem] text-[19px]/[1.65] [&_a]:underline [&_a]:underline-offset-4
          [&_a:hover]:text-accent [&_h2]:mt-12 [&_h2]:mb-4 [&_h2]:font-display [&_h2]:text-[clamp(28px,2.6vw,40px)]
          [&_h2]:leading-[1.05] [&_h2]:font-bold [&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-2xl [&_h3]:font-bold [&_li]:mt-1.5
          [&_ol]:my-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_ul]:my-5 [&_ul]:list-disc [&_ul]:pl-6"
      />
      <footer className="mt-16 flex flex-wrap gap-x-10 gap-y-4 border-t-[1.5px] border-ink pt-6.5">
        <Link href="/#contact" className={LINK_CLASS}>
          Book a call
        </Link>
        <Link href={companyHref} className={LINK_CLASS}>
          Back to {company}
        </Link>
      </footer>
    </article>
  );
}
