import { describe, expect, it } from "vitest";

import { sampleRidge } from "./ridge-profile";

const OPTIONS = { seed: 21, baseline: 0.6, amplitude: 0.42, frequency: 6 };

describe("sampleRidge", () => {
  it("gives the same points for the same seed", () => {
    expect(sampleRidge(OPTIONS)).toEqual(sampleRidge(OPTIONS));
  });

  it("gives other points for another seed", () => {
    expect(sampleRidge({ ...OPTIONS, seed: 44 })).not.toEqual(sampleRidge(OPTIONS));
  });

  it("spans the whole width and stays above the baseline", () => {
    const points = sampleRidge(OPTIONS);

    expect(points[0][0]).toBe(0);
    expect(points.at(-1)?.[0]).toBe(1000);
    expect(points.every(([, y]) => y <= OPTIONS.baseline * 1000)).toBe(true);
  });
});
