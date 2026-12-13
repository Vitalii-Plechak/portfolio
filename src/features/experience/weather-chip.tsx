"use client";

import { getNextWeatherChoice, WEATHER_CHOICE_LABELS, type WeatherChoice } from "./weather-effects";

export function WeatherChip({
  choice,
  onChange,
}: {
  choice: WeatherChoice;
  onChange: (choice: WeatherChoice) => void;
}) {
  const nextChoice = getNextWeatherChoice(choice);
  const nextLabel =
    nextChoice === "live" ? WEATHER_CHOICE_LABELS.live : WEATHER_CHOICE_LABELS[nextChoice].toLowerCase();

  return (
    <button
      type="button"
      aria-label={`${WEATHER_CHOICE_LABELS[choice]}, switch to ${nextLabel}`}
      onClick={() => onChange(nextChoice)}
      className="slanted absolute right-content-edge bottom-24 z-6 cursor-pointer px-5 py-2.5 pl-6 text-small
        leading-none font-bold text-(--card-ink) [--focus-color:var(--color-shirt)] [--slant:10px]
        before:bg-(--card-ground) before:shadow-(--card-edge) before:backdrop-blur-md
        dark:[--focus-color:var(--color-glacier)]"
    >
      {WEATHER_CHOICE_LABELS[choice]}
    </button>
  );
}
