type DateValue = Date | string | null | undefined;

function toMonth(date: Date | string) {
  return new Date(date).toISOString().slice(0, 7);
}

export function validateEndMonthNotBeforeStart(endDate: DateValue, { siblingData }: { siblingData: object }) {
  const { startDate } = siblingData as { startDate?: DateValue };

  if (!endDate || !startDate) {
    return true;
  }

  if (toMonth(endDate) >= toMonth(startDate)) {
    return true;
  }

  return "The end month cannot be before the start month.";
}

export function validateHttpsUrl(value: string | null | undefined) {
  if (!value) {
    return true;
  }

  if (URL.canParse(value) && new URL(value).protocol === "https:") {
    return true;
  }

  return "Enter a full URL that starts with https://.";
}
