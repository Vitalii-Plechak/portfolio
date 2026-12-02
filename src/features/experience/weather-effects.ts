import type { WeatherKind } from "@/lib/weather";

export type WeatherChoice = "live" | WeatherKind;

export const WEATHER_EFFECTS = {
  clear: { clouds: "none", precipitation: "none", hasFog: false },
  clouds: { clouds: "scattered", precipitation: "none", hasFog: false },
  rain: { clouds: "overcast", precipitation: "rain", hasFog: false },
  snow: { clouds: "overcast", precipitation: "snow", hasFog: false },
  fog: { clouds: "scattered", precipitation: "none", hasFog: true },
} as const satisfies Record<
  WeatherKind,
  { clouds: "none" | "scattered" | "overcast"; precipitation: "none" | "rain" | "snow"; hasFog: boolean }
>;

export const WEATHER_CHOICES: readonly WeatherChoice[] = ["live", "clear", "clouds", "rain", "snow", "fog"];

export const WEATHER_CHOICE_LABELS: Record<WeatherChoice, string> = {
  live: "Live Calgary weather",
  clear: "Clear",
  clouds: "Clouds",
  rain: "Rain",
  snow: "Snow",
  fog: "Fog",
};

export function getNextWeatherChoice(choice: WeatherChoice) {
  return WEATHER_CHOICES[(WEATHER_CHOICES.indexOf(choice) + 1) % WEATHER_CHOICES.length];
}
