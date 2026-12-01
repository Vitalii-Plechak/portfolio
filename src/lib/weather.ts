import "server-only";

import { BASE_LOCATION } from "./base-location";

export type WeatherKind = "clear" | "clouds" | "rain" | "snow" | "fog";

export type Weather = {
  temperatureCelsius: number;
  wmoCode: number;
  isDay: boolean;
  kind: WeatherKind;
  description: string;
};

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const REQUEST_TIMEOUT_MS = 5000;

const KINDS_BY_CODE_RANGE: readonly { firstCode: number; lastCode: number; kind: WeatherKind }[] = [
  { firstCode: 0, lastCode: 1, kind: "clear" },
  { firstCode: 2, lastCode: 3, kind: "clouds" },
  { firstCode: 4, lastCode: 12, kind: "fog" },
  { firstCode: 13, lastCode: 29, kind: "clouds" },
  { firstCode: 30, lastCode: 35, kind: "fog" },
  { firstCode: 36, lastCode: 39, kind: "snow" },
  { firstCode: 40, lastCode: 49, kind: "fog" },
  { firstCode: 50, lastCode: 67, kind: "rain" },
  { firstCode: 68, lastCode: 79, kind: "snow" },
  { firstCode: 80, lastCode: 82, kind: "rain" },
  { firstCode: 83, lastCode: 88, kind: "snow" },
  { firstCode: 89, lastCode: 99, kind: "rain" },
];

const DESCRIPTIONS_BY_WMO_CODE: Record<number, string> = {
  2: "partly cloudy",
  3: "overcast",
  45: "fog",
  48: "freezing fog",
  51: "light drizzle",
  53: "drizzle",
  55: "heavy drizzle",
  56: "light freezing drizzle",
  57: "freezing drizzle",
  61: "light rain",
  63: "rain",
  65: "heavy rain",
  66: "light freezing rain",
  67: "freezing rain",
  71: "light snow",
  73: "snow",
  75: "heavy snow",
  77: "snow grains",
  80: "light showers",
  81: "showers",
  82: "heavy showers",
  85: "light snow showers",
  86: "snow showers",
  95: "thunderstorm",
  96: "thunderstorm with hail",
  99: "thunderstorm with heavy hail",
};

const WORDS_BY_KIND: Record<WeatherKind, string> = {
  clear: "clear",
  clouds: "cloudy",
  rain: "rainy",
  snow: "snowy",
  fog: "foggy",
};

function toKind(wmoCode: number): WeatherKind | undefined {
  return KINDS_BY_CODE_RANGE.find(({ firstCode, lastCode }) => wmoCode >= firstCode && wmoCode <= lastCode)?.kind;
}

function toDescription(wmoCode: number, isDay: boolean, kind: WeatherKind) {
  if (wmoCode === 0) {
    return isDay ? "sunny" : "clear";
  }

  if (wmoCode === 1) {
    return isDay ? "mainly sunny" : "mainly clear";
  }

  return DESCRIPTIONS_BY_WMO_CODE[wmoCode] ?? WORDS_BY_KIND[kind];
}

function parseWeather(body: unknown): Weather | null {
  const current = (body as { current?: Record<string, unknown> } | null)?.current;
  const temperatureCelsius = current?.temperature_2m;
  const wmoCode = current?.weather_code;
  const isDayFlag = current?.is_day;

  if (typeof temperatureCelsius !== "number" || typeof wmoCode !== "number" || typeof isDayFlag !== "number") {
    return null;
  }

  const kind = toKind(wmoCode);

  if (!kind) {
    return null;
  }

  const isDay = isDayFlag === 1;

  return { temperatureCelsius, wmoCode, isDay, kind, description: toDescription(wmoCode, isDay, kind) };
}

export async function fetchBaseWeather(): Promise<Weather | null> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set("latitude", String(BASE_LOCATION.latitude));
  url.searchParams.set("longitude", String(BASE_LOCATION.longitude));
  url.searchParams.set("current", "temperature_2m,weather_code,is_day");

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });

    if (!response.ok) {
      throw new Error(`Open-Meteo answered with status ${response.status}`);
    }

    const weather = parseWeather(await response.json());

    if (!weather) {
      throw new Error("Open-Meteo answered with an unexpected response shape");
    }

    return weather;
  } catch (error) {
    console.error("Base location weather request failed", error);
    return null;
  }
}
