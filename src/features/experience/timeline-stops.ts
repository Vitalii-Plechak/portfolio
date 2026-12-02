import type { Position } from "@/payload-types";

export const TIMELINE_POSITION_FIELDS = {
  company: true,
  role: true,
  summary: true,
  startDate: true,
  endDate: true,
} as const;

type TimelinePosition = Pick<Position, "id" | keyof typeof TIMELINE_POSITION_FIELDS>;

export type TimelineEnd = { title: string; text: string };

export type TimelineStop = ReturnType<typeof toTimelineStops>[number];

const MONTH_FORMAT = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

function formatMonth(date: string) {
  return MONTH_FORMAT.format(new Date(date));
}

export function toTimelineStops(positions: TimelinePosition[]) {
  return positions
    .toSorted((first, second) => Date.parse(first.startDate) - Date.parse(second.startDate))
    .map(({ id, company, role, summary, startDate, endDate }) => ({
      id,
      company,
      role,
      summary,
      period: `${formatMonth(startDate)} – ${endDate ? formatMonth(endDate) : "Present"}`,
      startYear: new Date(startDate).getUTCFullYear(),
      isCurrent: !endDate,
    }));
}
