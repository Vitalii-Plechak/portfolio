import type { Where } from "payload";

import type { Position } from "@/payload-types";

export const HAS_COMPANY_PAGE: Where = {
  or: [{ "projects.id": { exists: true } }, { "caseStudies.id": { exists: true } }, { content: { exists: true } }],
};

export function hasCompanyPage({
  projects,
  caseStudies,
  content,
}: Pick<Position, "projects" | "caseStudies" | "content">) {
  return Boolean(projects?.docs?.length || caseStudies?.docs?.length || content);
}
