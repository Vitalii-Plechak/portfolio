import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchBaseWeather } from "./weather";

vi.mock("server-only", () => ({}));

const RECORDED_RESPONSE = {
  latitude: 51.05,
  longitude: -114.0625,
  generationtime_ms: 0.04,
  utc_offset_seconds: 0,
  timezone: "GMT",
  timezone_abbreviation: "GMT",
  elevation: 1076,
  current_units: { time: "iso8601", interval: "seconds", temperature_2m: "°C", weather_code: "wmo code", is_day: "" },
  current: { time: "2026-12-01T18:15", interval: 900, temperature_2m: -4.1, weather_code: 71, is_day: 1 },
};

function stubFetch(body: unknown, init?: ResponseInit) {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(body), init)));
}

describe("fetchBaseWeather", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("returns the temperature, kind, and description of the recorded response", async () => {
    stubFetch(RECORDED_RESPONSE);

    expect(await fetchBaseWeather()).toEqual({
      temperatureCelsius: -4.1,
      wmoCode: 71,
      isDay: true,
      kind: "snow",
      description: "light snow",
    });
  });

  it.each([
    [0, "clear"],
    [1, "mainly clear"],
  ])("describes code %i as %s at night", async (weatherCode, description) => {
    stubFetch({ current: { ...RECORDED_RESPONSE.current, weather_code: weatherCode, is_day: 0 } });

    expect(await fetchBaseWeather()).toMatchObject({ kind: "clear", description });
  });

  it("returns null for a bad status", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubFetch({}, { status: 500 });

    expect(await fetchBaseWeather()).toBeNull();
  });

  it("returns null for a response with a missing field", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubFetch({ current: { temperature_2m: -4.1, is_day: 1 } });

    expect(await fetchBaseWeather()).toBeNull();
  });
});
