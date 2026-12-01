import { getBaseWeather } from "@/lib/get-base-weather";

export async function WeatherLine() {
  const weather = await getBaseWeather();

  if (!weather) {
    return null;
  }

  return (
    <span>
      {Math.round(weather.temperatureCelsius)}°C, {weather.description}
    </span>
  );
}
