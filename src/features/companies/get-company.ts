import { cacheTag } from "next/cache";

import { getPayloadClient } from "@/lib/payload-client";

import { toCompanyPageModel } from "./company-page-model";

export async function getCompany(slug: string) {
  "use cache";
  cacheTag("positions", "projects", "case-studies", "stack-tools");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "positions",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    joins: { projects: { limit: 0 } },
    select: { company: true, role: true, summary: true, startDate: true, endDate: true, projects: true },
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
      "case-studies": { slug: true },
    },
  });

  return docs[0] ? toCompanyPageModel(docs[0]) : null;
}

export async function getCompanySlugs() {
  "use cache";
  cacheTag("positions", "projects");

  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "positions",
    where: { "projects.id": { exists: true } },
    depth: 0,
    pagination: false,
    select: { slug: true },
  });

  return docs.map(({ slug }) => slug);
}
