import { convertLexicalToPlaintext } from "@payloadcms/richtext-lexical/plaintext";
import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";

import { CaseStudyPage } from "@/features/case-studies/case-study-page";
import { getCaseStudy, getCaseStudySlugs } from "@/features/case-studies/get-case-study";

export const instant = false;

const PLACEHOLDER_SLUG = "not-found";

export async function generateStaticParams() {
  const slugs = await getCaseStudySlugs();
  return (slugs.length > 0 ? slugs : [PLACEHOLDER_SLUG]).map((slug) => ({ slug }));
}

export async function generateMetadata(
  { params }: PageProps<"/case-studies/[slug]">,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = await getCaseStudy(slug);
  const { openGraph, twitter } = await parent;

  return caseStudy
    ? {
        title: convertLexicalToPlaintext({ data: caseStudy.title }),
        description: convertLexicalToPlaintext({ data: caseStudy.excerpt }),
        alternates: {
          canonical: `/case-studies/${slug}`,
          types: { "text/markdown": `/case-studies/${slug}.md` },
        },
        openGraph: { type: "article", siteName: openGraph?.siteName, images: openGraph?.images },
        twitter: { card: twitter?.card, images: twitter?.images },
      }
    : { title: "Page not found" };
}

export default async function CaseStudyRoute({ params }: PageProps<"/case-studies/[slug]">) {
  const { slug } = await params;
  const caseStudy = await getCaseStudy(slug);

  if (!caseStudy) {
    notFound();
  }

  return <CaseStudyPage {...caseStudy} />;
}
