import { formatPeriod } from "@/lib/format-period";
import type { CaseStudy, Position, Project } from "@/payload-types";

type CompanyCaseStudy = Pick<CaseStudy, "slug" | "title">;

type CompanyProject = Pick<Project, "id" | "name" | "startDate" | "endDate" | "industry" | "role" | "workItems"> & {
  stackTools?: (number | { name: string })[] | null;
  caseStudy?: { docs?: (number | { slug?: string | null })[] } | null;
};

type CompanyPosition = Pick<Position, "company" | "role" | "excerpt" | "content" | "startDate" | "endDate"> & {
  projects?: { docs?: (number | CompanyProject)[] } | null;
  caseStudies?: { docs?: (number | CompanyCaseStudy)[] } | null;
};

function toTime(date?: string | null) {
  return date ? Date.parse(date) : 0;
}

function isPopulated<Doc extends object>(doc: number | Doc): doc is Doc {
  return typeof doc === "object";
}

export type CompanyPageModel = ReturnType<typeof toCompanyPageModel>;

export function toCompanyPageModel({
  company,
  role,
  excerpt,
  content,
  startDate,
  endDate,
  projects,
  caseStudies,
}: CompanyPosition) {
  return {
    company,
    role,
    excerpt,
    content,
    period: formatPeriod(startDate, endDate),
    caseStudies: (caseStudies?.docs ?? [])
      .filter(isPopulated)
      .flatMap(({ slug, title }) => (slug ? [{ slug, title }] : [])),
    projects: (projects?.docs ?? [])
      .filter(isPopulated)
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
