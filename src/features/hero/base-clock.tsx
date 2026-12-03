"use client";

import { formatBaseTime } from "./base-time";
import { ClockSkeleton } from "./clock-skeleton";
import { TimeText } from "./time-text";
import { useCurrentMinute } from "./use-current-minute";

export function BaseClock() {
  const now = useCurrentMinute();

  return now ? <TimeText>{formatBaseTime(now)}</TimeText> : <ClockSkeleton className="h-3.5 w-10" />;
}
