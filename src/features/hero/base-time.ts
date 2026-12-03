import { BASE_LOCATION } from "@/lib/base-location";

const MILLISECONDS_PER_HOUR = 3_600_000;

const baseTimeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export function formatBaseTime(now: Date) {
  return baseTimeFormat.format(new Date(now.getTime() + BASE_LOCATION.utcOffsetHours * MILLISECONDS_PER_HOUR));
}

export function describeDifferenceToBase(now: Date) {
  const visitorUtcOffsetHours = -now.getTimezoneOffset() / 60;
  const difference = visitorUtcOffsetHours - BASE_LOCATION.utcOffsetHours;

  if (difference === 0) {
    return `Same time as ${BASE_LOCATION.name}`;
  }

  return `${Math.abs(difference)} h ${difference > 0 ? "ahead of" : "behind"} ${BASE_LOCATION.name}`;
}
