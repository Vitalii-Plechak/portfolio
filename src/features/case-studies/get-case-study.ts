import { cacheTag } from "next/cache";

import { formatPeriod } from "@/lib/format-period";
import { getPayloadClient } from "@/lib/payload-client";

export async function getCaseStudy(slug: string) {
  "use cache";
  cacheTag("case-studies", "projects", "positions");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "case-studies",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    select: {
      title: true,
      titleHighlight: true,
      excerpt: true,
      content: true,
      project: true,
      createdAt: true,
      updatedAt: true,
    },
    populate: {
      projects: { industry: true, role: true, startDate: true, endDate: true, position: true },
      positions: { company: true, slug: true },
    },
  });
  const [caseStudy] = docs;
  const project = caseStudy?.project;
  const position = typeof project === "object" ? project.position : null;

  if (!caseStudy || typeof project !== "object" || typeof position !== "object" || position === null) {
    return null;
  }

  const { title, titleHighlight, excerpt, content, createdAt, updatedAt } = caseStudy;
  const { industry, role, startDate, endDate } = project;

  return {
    title,
    titleHighlight,
    excerpt,
    content,
    industry,
    role,
    period: startDate ? formatPeriod(startDate, endDate) : undefined,
    createdAt,
    updatedAt,
    company: position.company,
    companySlug: position.slug,
  };
}

export async function getCaseStudySlugs() {
  "use cache";
  cacheTag("case-studies");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "case-studies",
    depth: 0,
    pagination: false,
    select: { slug: true },
  });

  return docs.map(({ slug }) => slug);
}

export async function getCaseStudySitemapEntries() {
  "use cache";
  cacheTag("case-studies");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "case-studies",
    depth: 0,
    pagination: false,
    select: { slug: true, updatedAt: true },
  });

  return docs.flatMap(({ slug, updatedAt }) => (slug ? [{ slug, lastModified: updatedAt }] : []));
}
