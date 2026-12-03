"use client";

import { Suspense, use } from "react";

import type { Weather, WeatherKind } from "@/lib/weather";

import { createRandom } from "./seeded-random";
import { WEATHER_EFFECTS, type WeatherChoice } from "./weather-effects";

const CLOUD_COUNTS = { scattered: 5, overcast: 12 } as const;
const SHEET_SIZE = 480;
const SHEET_MARK_COUNTS = { rain: 46, snow: 38 } as const;
const CLOUD_CLASS = `absolute left-(--cloud-x) rounded-full bg-(--cloud-ink) blur-md
  motion-safe:animate-[scene-cloud-drift_var(--drift-duration)_linear_var(--drift-delay)_infinite]`;
const FOG_CLASS =
  "pointer-events-none absolute inset-x-0 bottom-0 z-3 h-[36%] bg-[linear-gradient(transparent,var(--fog-ink)_60%)]";

function createClouds(count: number) {
  const random = createRandom(count * 97);

  return Array.from({ length: count }, () => {
    const driftSeconds = 90 + random() * 70;

    return {
      "--cloud-x": `${(random() * 170).toFixed(1)}vw`,
      "--drift-duration": `${driftSeconds.toFixed(1)}s`,
      "--drift-delay": `${(-random() * driftSeconds).toFixed(1)}s`,
      top: `${(random() * 70).toFixed(1)}%`,
      width: `${(14 + random() * 14).toFixed(1)}%`,
      height: `${(22 + random() * 16).toFixed(1)}%`,
    } as React.CSSProperties;
  });
}

function createSheetMarks(precipitation: "rain" | "snow") {
  const random = createRandom(precipitation === "rain" ? 7 : 19);
  const marks = Array.from({ length: SHEET_MARK_COUNTS[precipitation] }, () => {
    const x = 12 + random() * (SHEET_SIZE - 24);
    const y = 4 + random() * (SHEET_SIZE - 36);

    if (precipitation === "snow") {
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1.4 + random() * 2.2).toFixed(1)}"/>`;
    }

    const length = 14 + random() * 12;

    return `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - length * 0.2).toFixed(1)}" y2="${(y + length).toFixed(1)}"/>`;
  });
  const markStyle =
    precipitation === "rain" ? 'stroke="#fff" stroke-width="1.4" stroke-linecap="round"' : 'fill="#fff"';

  return `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${SHEET_SIZE}" height="${SHEET_SIZE}" ${markStyle}>${marks.join("")}</svg>`,
  )}")`;
}

const CLOUDS = { scattered: createClouds(CLOUD_COUNTS.scattered), overcast: createClouds(CLOUD_COUNTS.overcast) };
const SHEETS = { rain: createSheetMarks("rain"), snow: createSheetMarks("snow") };

function WeatherEffects({ kind }: { kind: WeatherKind }) {
  const { clouds, precipitation, hasFog } = WEATHER_EFFECTS[kind];

  return (
    <>
      {clouds !== "none" && (
        <div
          className="pointer-events-none absolute top-[6%] left-0 -z-1 h-[42%] w-[170%]
            translate-x-[calc(var(--scene-progress,0)*-35%)]"
        >
          {CLOUDS[clouds].map((cloud, index) => (
            <span key={index} className={CLOUD_CLASS} style={cloud} />
          ))}
        </div>
      )}
      {precipitation !== "none" && (
        <div
          data-precipitation={precipitation}
          className="scene-precipitation"
          style={{ "--sheet": SHEETS[precipitation], "--sheet-size": `${SHEET_SIZE}px` } as React.CSSProperties}
        />
      )}
      {hasFog && <div className={FOG_CLASS} />}
    </>
  );
}

function resolveKind(choice: WeatherChoice, weather: Weather | null): WeatherKind {
  return choice === "live" ? (weather?.kind ?? "clear") : choice;
}

function ForecastEffects({ forecast, choice }: { forecast: Promise<Weather | null>; choice: WeatherChoice }) {
  const weather = use(forecast);

  return <WeatherEffects kind={resolveKind(choice, weather)} />;
}

export function WeatherLayer({ forecast, choice }: { forecast: Promise<Weather | null>; choice: WeatherChoice }) {
  return (
    <Suspense fallback={<WeatherEffects kind={resolveKind(choice, null)} />}>
      <ForecastEffects forecast={forecast} choice={choice} />
    </Suspense>
  );
}
