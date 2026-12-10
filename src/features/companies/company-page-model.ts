import { formatPeriod } from "@/lib/format-period";
import type { Position, Project } from "@/payload-types";

type CompanyProject = Pick<Project, "id" | "name" | "startDate" | "endDate" | "industry" | "role" | "workItems"> & {
  stackTools?: (number | { name: string })[] | null;
  caseStudy?: { docs?: (number | { slug?: string | null })[] } | null;
};

type CompanyPosition = Pick<Position, "company" | "role" | "excerpt" | "content" | "startDate" | "endDate"> & {
  projects?: { docs?: (number | CompanyProject)[] } | null;
};

function toTime(date?: string | null) {
  return date ? Date.parse(date) : 0;
}

function isPopulated<Doc extends object>(doc: number | Doc): doc is Doc {
  return typeof doc === "object";
}

export type CompanyPageModel = NonNullable<ReturnType<typeof toCompanyPageModel>>;

export function toCompanyPageModel({ company, role, excerpt, content, startDate, endDate, projects }: CompanyPosition) {
  const docs = (projects?.docs ?? []).filter(isPopulated);

  if (docs.length === 0 && !content) {
    return null;
  }

  return {
    company,
    role,
    excerpt,
    content,
    period: formatPeriod(startDate, endDate),
    projects: docs
      .toSorted((first, second) => toTime(second.startDate) - toTime(first.startDate))
      .map((project) => ({
        id: project.id,
        name: project.name,
        period: project.startDate ? formatPeriod(project.startDate, project.endDate) : undefined,
        industry: project.industry,
        role: project.role,
        workItems: project.workItems.map(({ text }) => text),
        stackTools: (project.stackTools ?? []).filter(isPopulated).map(({ name }) => name),
        caseStudySlug: project.caseStudy?.docs?.filter(isPopulated)[0]?.slug ?? undefined,
      })),
  };
}
