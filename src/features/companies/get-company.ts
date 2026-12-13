import { cacheTag } from "next/cache";
import type { Where } from "payload";

import { formatPeriod } from "@/lib/format-period";
import { HAS_COMPANY_PAGE } from "@/lib/has-company-page";
import { latestDate } from "@/lib/latest-date";
import { getPayloadClient } from "@/lib/payload-client";

import { toCompanyPageModel } from "./company-page-model";

const WITHOUT_PROJECT: Where = { project: { exists: false } };

export async function getCompany(slug: string) {
  "use cache";
  cacheTag("positions", "projects", "case-studies", "stack-tools");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "positions",
    where: { and: [{ slug: { equals: slug } }, HAS_COMPANY_PAGE] },
    limit: 1,
    depth: 2,
    joins: { projects: { limit: 0 }, caseStudies: { limit: 0, sort: "_order", where: WITHOUT_PROJECT } },
    select: {
      company: true,
      role: true,
      excerpt: true,
      content: true,
      startDate: true,
      endDate: true,
      projects: true,
      caseStudies: true,
    },
    populate: {
      projects: {
        name: true,
        startDate: true,
        endDate: true,
        industry: true,
        role: true,
        workItems: true,
        stackTools: true,
        caseStudy: true,
      },
      "stack-tools": { name: true },
      "case-studies": { slug: true, title: true },
    },
  });

  return docs[0] ? toCompanyPageModel(docs[0]) : null;
}

export async function getCompanySlugs() {
  "use cache";
  cacheTag("positions", "projects", "case-studies");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "positions",
    where: HAS_COMPANY_PAGE,
    depth: 0,
    pagination: false,
    select: { slug: true },
  });

  return docs.map(({ slug }) => slug);
}

export async function getCompanySitemapEntries() {
  "use cache";
  cacheTag("positions", "projects", "case-studies");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "positions",
    where: HAS_COMPANY_PAGE,
    depth: 1,
    pagination: false,
    joins: { projects: { limit: 0 } },
    select: { slug: true, updatedAt: true, projects: true },
    populate: { projects: { updatedAt: true } },
  });

  return docs.flatMap(({ slug, updatedAt, projects }) => {
    const projectDates = (projects?.docs ?? []).flatMap((project) =>
      typeof project === "object" ? [project.updatedAt] : [],
    );

    return slug ? [{ slug, lastModified: latestDate([updatedAt, ...projectDates]) }] : [];
  });
}

export async function getCompanyLinks() {
  "use cache";
  cacheTag("positions", "projects", "case-studies");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "positions",
    where: HAS_COMPANY_PAGE,
    sort: "-startDate",
    depth: 0,
    pagination: false,
    select: { slug: true, company: true, role: true, startDate: true, endDate: true },
  });

  return docs.flatMap(({ slug, company, role, startDate, endDate }) =>
    slug ? [{ slug, company, role, period: formatPeriod(startDate, endDate) }] : [],
  );
}
