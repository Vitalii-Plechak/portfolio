import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CompanyPage } from "@/features/companies/company-page";
import { getCompany, getCompanySlugs } from "@/features/companies/get-company";

export const instant = false;

const PLACEHOLDER_SLUG = "not-found";

export async function generateStaticParams() {
  const slugs = await getCompanySlugs();
  return (slugs.length > 0 ? slugs : [PLACEHOLDER_SLUG]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/companies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompany(slug);

  return company
    ? {
        title: `${company.company} projects`,
        description: company.summary,
        alternates: {
          canonical: `/companies/${slug}`,
          types: { "text/markdown": `/companies/${slug}.md` },
        },
      }
    : { title: "Page not found" };
}

export default async function CompanyRoute({ params }: PageProps<"/companies/[slug]">) {
  const { slug } = await params;
  const company = await getCompany(slug);

  if (!company) {
    notFound();
  }

  return <CompanyPage {...company} slug={slug} />;
}
