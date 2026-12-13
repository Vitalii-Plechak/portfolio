import { RichText } from "@payloadcms/richtext-lexical/react";
import Link from "next/link";

import { INLINE_MARKS_CONVERTERS } from "@/components/ui/inline-marks-converters";
import { JsonLd } from "@/components/ui/json-ld";

import { joinDetails } from "@/lib/join-details";
import { getPersonStructuredData } from "@/lib/get-person-structured-data";
import { toPlainLine } from "@/lib/to-plain-line";

import type { getCaseStudy } from "./get-case-study";

type CaseStudy = NonNullable<Awaited<ReturnType<typeof getCaseStudy>>>;

const EYEBROW_CLASS = "text-label uppercase";
const LINK_CLASS = "font-bold underline underline-offset-4 hover:text-accent";

export async function CaseStudyPage({
  title,
  excerpt,
  content,
  company,
  companySlug,
  industry,
  role,
  period,
  createdAt,
  updatedAt,
}: CaseStudy) {
  const companyHref = `/companies/${companySlug}`;
  const jsonLd = {
    "@type": "Article",
    headline: toPlainLine(title),
    description: toPlainLine(excerpt),
    datePublished: createdAt,
    dateModified: updatedAt,
    author: await getPersonStructuredData(),
  };

  return (
    <article className="mx-auto w-content pt-35 pb-27.5">
      <JsonLd data={jsonLd} />
      <header>
        <Link href={companyHref} className={LINK_CLASS}>
          Back to {company}
        </Link>
        <p className={`${EYEBROW_CLASS} mt-10`}>Case study</p>
        <h1 className="max-w-232 [font-variation-settings:'wdth'_80,'opsz'_72]">
          <RichText data={title} converters={INLINE_MARKS_CONVERTERS} disableContainer />
        </h1>
        <p className="mt-4 text-lead text-ink-soft">{joinDetails([company, industry, period, role])}</p>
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
