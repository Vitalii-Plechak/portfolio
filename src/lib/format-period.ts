const MONTH_FORMAT = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

function formatMonth(date: string) {
  return MONTH_FORMAT.format(new Date(date));
}

export function formatPeriod(startDate: string, endDate?: string | null) {
  return `${formatMonth(startDate)} – ${endDate ? formatMonth(endDate) : "Present"}`;
}
