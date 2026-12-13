export function joinDetails(details: (string | null | undefined)[]) {
  return details.filter(Boolean).join(" · ");
}
