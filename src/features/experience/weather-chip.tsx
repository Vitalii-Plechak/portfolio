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
      className="absolute right-[calc((100%-var(--container-content))/2)] bottom-24 z-6 cursor-pointer
        bg-(--card-ground) px-5 py-2.5 pl-6 text-sm/none font-bold text-(--card-ink) shadow-(--card-edge)
        [backdrop-filter:var(--card-backdrop)] [clip-path:polygon(10px_0,100%_0,100%_100%,0_100%)]
        max-[900px]:right-auto max-[900px]:left-1/2 max-[900px]:-translate-x-1/2"
    >
      {WEATHER_CHOICE_LABELS[choice]}
    </button>
  );
}
