import { formatPeriod } from "@/lib/format-period";
import type { Position, Project } from "@/payload-types";

type CompanyProject = Pick<Project, "id" | "name" | "startDate" | "endDate" | "industry" | "role" | "workItems"> & {
  stackTools?: (number | { name: string })[] | null;
  caseStudy?: { docs?: (number | { slug?: string | null })[] } | null;
};

type CompanyPosition = Pick<Position, "company" | "role" | "summary" | "startDate" | "endDate"> & {
  projects?: { docs?: (number | CompanyProject)[] } | null;
};

function isPopulated<Doc extends object>(doc: number | Doc): doc is Doc {
  return typeof doc === "object";
}

export type CompanyPageModel = NonNullable<ReturnType<typeof toCompanyPageModel>>;

export function toCompanyPageModel({ company, role, summary, startDate, endDate, projects }: CompanyPosition) {
  const docs = (projects?.docs ?? []).filter(isPopulated);

  if (docs.length === 0) {
    return null;
  }

  return {
    company,
    role,
    summary,
    period: formatPeriod(startDate, endDate),
    projects: docs
      .toSorted((first, second) => Date.parse(second.startDate) - Date.parse(first.startDate))
      .map((project) => ({
        id: project.id,
        name: project.name,
        period: formatPeriod(project.startDate, project.endDate),
        industry: project.industry,
        role: project.role,
        workItems: project.workItems.map(({ text }) => text),
        stackTools: (project.stackTools ?? []).filter(isPopulated).map(({ name }) => name),
        caseStudySlug: project.caseStudy?.docs?.filter(isPopulated)[0]?.slug ?? undefined,
      })),
  };
}
