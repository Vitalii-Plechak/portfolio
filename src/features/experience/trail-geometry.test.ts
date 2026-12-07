import { describe, expect, it } from "vitest";

import {
  FLAG_WORLD,
  getStopProgress,
  getStopWorld,
  getTimelineState,
  getTrailY,
  TRAIL_END,
  TRAIL_START,
} from "./trail-geometry";

describe("getTrailY", () => {
  it("puts the trail start on the ground line", () => {
    expect(getTrailY(TRAIL_START)).toBeCloseTo(880);
  });

  it("puts the trail end at the top of the climb", () => {
    expect(getTrailY(TRAIL_END)).toBeCloseTo(420);
  });

  it("stays flat outside the trail", () => {
    expect(getTrailY(0)).toBe(getTrailY(TRAIL_START));
    expect(getTrailY(1)).toBe(getTrailY(TRAIL_END));
  });
});

describe("getStopWorld", () => {
  it("spaces the stops at equal distances along the trail", () => {
    const worlds = [0, 1, 2, 3].map((index) => getStopWorld(index, 4));
    const gaps = worlds.slice(1).map((world, index) => world - worlds[index]);

    expect(worlds[0]).toBe(TRAIL_START);
    expect(gaps.every((gap) => Math.abs(gap - gaps[0]) < 1e-9)).toBe(true);
  });

  it("places the finish flag after the trail end", () => {
    expect(FLAG_WORLD).toBeGreaterThan(TRAIL_END);
  });
});

describe("getTimelineState", () => {
  it("starts at the first stop", () => {
    expect(getTimelineState(0, 5)).toEqual({ world: TRAIL_START, stopIndex: 0 });
  });

  it("changes the stop when the avatar reaches the next marker", () => {
    expect(getTimelineState(1 / 6 - 0.01, 5).stopIndex).toBe(0);
    expect(getTimelineState(1 / 6, 5).stopIndex).toBe(1);
  });

  it("reaches the timeline end after the last stop", () => {
    expect(getTimelineState(4 / 6, 5).stopIndex).toBe(4);
    expect(getTimelineState(5 / 6, 5)).toEqual({ world: TRAIL_END, stopIndex: 5 });
  });

  it("keeps the avatar at the trail end during the dwell segment", () => {
    expect(getTimelineState(1, 5)).toEqual({ world: TRAIL_END, stopIndex: 5 });
  });
});

describe("getStopProgress", () => {
  it("returns the progress where each stop starts", () => {
    const stopIndexes = [0, 1, 2, 3, 4, 5];

    expect(stopIndexes.map((index) => getTimelineState(getStopProgress(index, 5), 5).stopIndex)).toEqual(stopIndexes);
  });
});
