import type { MetadataRoute } from "next";

import { getCaseStudySitemapEntries } from "@/features/case-studies/get-case-study";
import { getCompanySitemapEntries } from "@/features/companies/get-company";
import { env } from "@/lib/env";
import { getHomePage } from "@/lib/get-home-page";
import { latestDate } from "@/lib/latest-date";

const HOME_PRIORITY = 1;
const CASE_STUDY_PRIORITY = 0.8;
const COMPANY_PRIORITY = 0.7;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [homePage, companies, caseStudies] = await Promise.all([
    getHomePage(),
    getCompanySitemapEntries(),
    getCaseStudySitemapEntries(),
  ]);
  const pages: MetadataRoute.Sitemap = [
    ...companies.map(({ slug, lastModified }) => ({
      url: `${env.siteOrigin}/companies/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: COMPANY_PRIORITY,
    })),
    ...caseStudies.map(({ slug, lastModified }) => ({
      url: `${env.siteOrigin}/case-studies/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: CASE_STUDY_PRIORITY,
    })),
  ];
  const homeLastModified = latestDate([homePage.updatedAt, ...pages.map(({ lastModified }) => String(lastModified))]);

  return [
    { url: env.siteOrigin, lastModified: homeLastModified, changeFrequency: "weekly", priority: HOME_PRIORITY },
    ...pages,
  ];
}
