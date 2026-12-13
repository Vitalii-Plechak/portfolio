import {
  ELEVATION_PROFILE,
  ELEVATION_PROFILE_BOX_WIDTH,
  createAreaPath,
  createLinePath,
} from "@/lib/elevation-profile";

const LIFT_PEAK = 14;

export function createMagnifiedProfilePaths(center: number, spread: number, strength: number) {
  const points = ELEVATION_PROFILE.map(([x, y]) => {
    const proximity = Math.exp(-(((x / ELEVATION_PROFILE_BOX_WIDTH - center) / spread) ** 2));

    return [x, y - LIFT_PEAK * strength * proximity] as const;
  });
  const linePath = createLinePath(points);

  return { linePath, areaPath: createAreaPath(linePath) };
}
