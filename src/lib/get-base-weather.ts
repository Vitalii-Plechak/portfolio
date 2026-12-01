import { cacheLife } from "next/cache";

import { fetchBaseWeather } from "./weather";

export async function getBaseWeather() {
  "use cache";

  const weather = await fetchBaseWeather();

  if (weather) {
    cacheLife({ stale: 900, revalidate: 900, expire: 3600 });
  } else {
    cacheLife({ stale: 0, revalidate: 30, expire: 60 });
  }

  return weather;
}
