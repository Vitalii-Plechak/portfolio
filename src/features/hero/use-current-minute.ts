"use client";

import { useEffect, useState } from "react";

const MINUTE_MS = 60_000;
const TICK_MARGIN_MS = 50;

export function useCurrentMinute() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    function tick() {
      const current = new Date();
      setNow(current);
      timeoutId = setTimeout(tick, MINUTE_MS - (current.getTime() % MINUTE_MS) + TICK_MARGIN_MS);
    }

    tick();

    return () => clearTimeout(timeoutId);
  }, []);

  return now;
}
