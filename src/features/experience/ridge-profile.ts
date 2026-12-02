import type { ProfilePoint } from "@/lib/elevation-profile";

import { LAYER_SIZE } from "./trail-geometry";

const LATTICE_SIZE = 512;

function createRandom(seed: number) {
  let state = seed >>> 0;

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function createValueNoise(seed: number) {
  const random = createRandom(seed);
  const lattice = Array.from({ length: LATTICE_SIZE }, random);

  return (position: number) => {
    const index = Math.floor(position);
    const fraction = position - index;
    const eased = fraction * fraction * (3 - 2 * fraction);
    const left = lattice[((index % LATTICE_SIZE) + LATTICE_SIZE) % LATTICE_SIZE];
    const right = lattice[(((index + 1) % LATTICE_SIZE) + LATTICE_SIZE) % LATTICE_SIZE];

    return left + (right - left) * eased;
  };
}

export function sampleRidge({
  seed,
  baseline,
  amplitude,
  frequency,
  sharpness = 1.4,
  sampleCount = 300,
}: {
  seed: number;
  baseline: number;
  amplitude: number;
  frequency: number;
  sharpness?: number;
  sampleCount?: number;
}): ProfilePoint[] {
  const noise = createValueNoise(seed);

  return Array.from({ length: sampleCount + 1 }, (_, index) => {
    const position = (index / sampleCount) * frequency;
    const octaves = noise(position) * 0.62 + noise(position * 2.3 + 11) * 0.26 + noise(position * 5.1 + 37) * 0.12;

    return [(index / sampleCount) * LAYER_SIZE, (baseline - octaves ** sharpness * amplitude) * LAYER_SIZE];
  });
}
