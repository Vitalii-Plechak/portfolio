"use client";

import { describeDifferenceToBase } from "./base-time";
import { ClockSkeleton } from "./clock-skeleton";
import { TimeText } from "./time-text";
import { useCurrentMinute } from "./use-current-minute";

export function VisitorTime() {
  const now = useCurrentMinute();

  if (!now) {
    return <ClockSkeleton className="h-3.5 w-10" />;
  }

  return <TimeText>{now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}</TimeText>;
}

export function VisitorDifference() {
  const now = useCurrentMinute();

  return now ? <span>{describeDifferenceToBase(now)}</span> : <ClockSkeleton className="h-3.5 w-28" />;
}
