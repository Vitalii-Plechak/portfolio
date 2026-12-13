import { createLinePath, ELEVATION_PROFILE, type ProfilePoint } from "@/lib/elevation-profile";

export const LAYER_SIZE = 1000;
export const TRAIL_START = 0.1;
export const TRAIL_END = 0.9;
export const AVATAR_SCREEN_ANCHOR = 0.35;

const GROUND_Y = 880;
const CLIMB_SPAN = 460;
const STOP_PROGRESS_TOLERANCE = 1e-9;

const PROFILE_TOP = Math.min(...ELEVATION_PROFILE.map(([, y]) => y));
const PROFILE_BOTTOM = Math.max(...ELEVATION_PROFILE.map(([, y]) => y));

export const TRAIL_POINTS: ProfilePoint[] = ELEVATION_PROFILE.map(([, y], index, profile) => [
  (TRAIL_START + (index / (profile.length - 1)) * (TRAIL_END - TRAIL_START)) * LAYER_SIZE,
  GROUND_Y - ((PROFILE_BOTTOM - y) / (PROFILE_BOTTOM - PROFILE_TOP)) * CLIMB_SPAN,
]);

export const SLOPE_POINTS: ProfilePoint[] = [
  [0, TRAIL_POINTS[0][1]],
  ...TRAIL_POINTS,
  [LAYER_SIZE, TRAIL_POINTS[TRAIL_POINTS.length - 1][1]],
];

export function createAreaPath(points: readonly ProfilePoint[]) {
  return `${createLinePath(points)} L${LAYER_SIZE} ${LAYER_SIZE} L0 ${LAYER_SIZE} Z`;
}

export function getTrailY(world: number) {
  const trailFraction = Math.min(Math.max((world - TRAIL_START) / (TRAIL_END - TRAIL_START), 0), 1);
  const position = trailFraction * (TRAIL_POINTS.length - 1);
  const lowerIndex = Math.min(Math.floor(position), TRAIL_POINTS.length - 2);
  const [, lowerY] = TRAIL_POINTS[lowerIndex];
  const [, upperY] = TRAIL_POINTS[lowerIndex + 1];

  return lowerY + (upperY - lowerY) * (position - lowerIndex);
}

export function getTrailPlacement(world: number) {
  return {
    left: `${(world * 100).toFixed(3)}%`,
    top: `${((getTrailY(world) / LAYER_SIZE) * 100).toFixed(3)}%`,
  };
}

export function getStopWorld(index: number, stopCount: number) {
  return TRAIL_START + (index / stopCount) * (TRAIL_END - TRAIL_START);
}

export function getStopProgress(stopIndex: number, stopCount: number) {
  return stopIndex / (stopCount + 1);
}

export const FLAG_WORLD = TRAIL_END + 0.012;

export function getTimelineState(progress: number, stopCount: number) {
  const walked = Math.min((progress * (stopCount + 1)) / stopCount, 1);
  const world = TRAIL_START + (TRAIL_END - TRAIL_START) * walked;

  if (walked === 1) {
    return { world, stopIndex: stopCount };
  }

  const stopIndex = Math.floor(walked * stopCount + STOP_PROGRESS_TOLERANCE);

  return { world, stopIndex: Math.min(stopIndex, stopCount - 1) };
}

export function getFollowTransform(world: number) {
  return `translate3d(calc(${AVATAR_SCREEN_ANCHOR * 100}vw - ${(world * 100).toFixed(3)}%), 0, 0)`;
}

export function getDriftTransform(progress: number) {
  const percent = (progress * 100).toFixed(3);

  return `translate3d(calc(${percent}vw - ${percent}%), 0, 0)`;
}
