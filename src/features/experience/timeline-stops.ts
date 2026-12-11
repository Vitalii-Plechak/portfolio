import { formatPeriod } from "@/lib/format-period";
import { hasCompanyPage } from "@/lib/has-company-page";
import type { Position } from "@/payload-types";

export const TIMELINE_POSITION_FIELDS = {
  company: true,
  role: true,
  excerpt: true,
  content: true,
  startDate: true,
  endDate: true,
  slug: true,
  projects: true,
  caseStudies: true,
} as const;

type TimelinePosition = Pick<Position, "id" | keyof typeof TIMELINE_POSITION_FIELDS>;

export type TimelineEnd = { title: string; text: string };

export type TimelineStop = ReturnType<typeof toTimelineStops>[number];

export function toTimelineStops(positions: TimelinePosition[]) {
  return positions
    .toSorted((first, second) => Date.parse(first.startDate) - Date.parse(second.startDate))
    .map(({ id, company, role, excerpt, content, startDate, endDate, slug, projects, caseStudies }) => ({
      id,
      companySlug: hasCompanyPage({ projects, caseStudies, content }) ? slug : undefined,
      company,
      role,
      excerpt,
      period: formatPeriod(startDate, endDate),
      startYear: new Date(startDate).getUTCFullYear(),
      isCurrent: !endDate,
    }));
}
