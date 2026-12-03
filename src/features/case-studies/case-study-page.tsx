import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";

import { JsonLd } from "@/components/ui/json-ld";
import { SubpageTheme } from "@/components/ui/subpage-theme";

import { formatPeriod } from "@/lib/format-period";
import { getPersonStructuredData } from "@/lib/get-person-structured-data";
import { toPlainLine } from "@/lib/to-plain-line";

import type { getCaseStudy } from "./get-case-study";

type CaseStudy = NonNullable<Awaited<ReturnType<typeof getCaseStudy>>>;

const EYEBROW_CLASS = "text-label uppercase";
const LINK_CLASS = "font-bold underline underline-offset-4 hover:text-accent";

export async function CaseStudyPage({
  title,
  titleHighlight,
  excerpt,
  content,
  company,
  companySlug,
  industry,
  role,
  startDate,
  endDate,
  createdAt,
  updatedAt,
}: CaseStudy) {
  const companyHref = `/companies/${companySlug}`;
  const jsonLd = {
    "@type": "Article",
    headline: title,
    description: toPlainLine(excerpt),
    datePublished: createdAt,
    dateModified: updatedAt,
    author: await getPersonStructuredData(),
  };

  return (
    <article className="mx-auto w-content pt-35 pb-27.5">
      <SubpageTheme />
      <JsonLd data={jsonLd} />
      <header>
        <Link href={companyHref} className={LINK_CLASS}>
          Back to {company}
        </Link>
        <p className={`${EYEBROW_CLASS} mt-10`}>Case study</p>
        <h1 className="max-w-232 [font-variation-settings:'wdth'_80,'opsz'_72]">
          {title} {titleHighlight && <span className="text-accent">{titleHighlight}</span>}
        </h1>
        <p className="mt-4 text-lead text-ink-soft">
          {company} · {industry} · {formatPeriod(startDate, endDate)} · {role}
        </p>
      </header>
      <RichText data={content} className="rich-text mt-14 max-w-176" />
      <footer className="mt-16 flex flex-wrap gap-x-10 gap-y-4 border-t-2 border-ink pt-6.5">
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
