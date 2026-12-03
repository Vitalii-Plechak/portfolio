export function latestDate(dates: (string | null | undefined)[]) {
  const timestamps = dates.flatMap((date) => (date ? [Date.parse(date)] : []));

  return new Date(Math.max(...timestamps)).toISOString();
}
