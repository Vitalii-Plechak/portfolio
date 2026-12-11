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
    depth: 1,
    select: {
      title: true,
      excerpt: true,
      content: true,
      position: true,
      project: true,
      createdAt: true,
      updatedAt: true,
    },
    populate: {
      positions: { company: true, slug: true, role: true, startDate: true, endDate: true },
      projects: { industry: true, role: true, startDate: true, endDate: true },
    },
  });
  const [caseStudy] = docs;
  const position = caseStudy?.position;

  if (!caseStudy || typeof position !== "object") {
    return null;
  }

  const { title, excerpt, content, project, createdAt, updatedAt } = caseStudy;
  const populatedProject = typeof project === "object" ? project : null;
  const { role, startDate, endDate } = populatedProject ?? position;

  return {
    title,
    excerpt,
    content,
    industry: populatedProject?.industry,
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
