import { getStopWorld, getTrailY, LAYER_SIZE, TRAIL_END } from "./trail-geometry";

export type AvatarJoint =
  "torso" | "nearThigh" | "nearKnee" | "farThigh" | "farKnee" | "nearArm" | "farArm" | "headlamp";

export type AvatarPose = Record<AvatarJoint, number>;

const STRIDE_LENGTH = 360;
const THIGH_SWING_DEGREES = 26;
const KNEE_BEND_DEGREES = 38;
const ARM_SWING_DEGREES = 18;
const LEAN_PER_SLOPE_DEGREE = 0.45;
const MAX_LEAN_DEGREES = 18;
const SLOPE_SAMPLE_HALF_WIDTH = 0.015;
const REST_BLEND_WORLD = 0.012;

function getSlopeDegrees(world: number, verticalScale: number) {
  const rise = getTrailY(world - SLOPE_SAMPLE_HALF_WIDTH) - getTrailY(world + SLOPE_SAMPLE_HALF_WIDTH);

  return (Math.atan2(rise * verticalScale, SLOPE_SAMPLE_HALF_WIDTH * 2 * LAYER_SIZE) * 180) / Math.PI;
}

function getSwingWeight(world: number, stopCount: number) {
  const restWorlds = [...Array.from({ length: stopCount }, (_, index) => getStopWorld(index, stopCount)), TRAIL_END];
  const distanceToRest = Math.min(...restWorlds.map((restWorld) => Math.abs(world - restWorld)));

  return Math.min(distanceToRest / REST_BLEND_WORLD, 1);
}

export function getAvatarPose({
  world,
  layerWidth,
  layerHeight,
  stopCount,
}: {
  world: number;
  layerWidth: number;
  layerHeight: number;
  stopCount: number;
}): AvatarPose {
  const strideAngle = ((world * layerWidth) / STRIDE_LENGTH) * 2 * Math.PI;
  const weight = getSwingWeight(world, stopCount);
  const swing = Math.sin(strideAngle) * weight;
  const nearBend = Math.max(0, Math.cos(strideAngle)) * weight;
  const farBend = Math.max(0, -Math.cos(strideAngle)) * weight;
  const lean = Math.min(Math.max(getSlopeDegrees(world, 1) * LEAN_PER_SLOPE_DEGREE, 0), MAX_LEAN_DEGREES);
  const screenSlope = getSlopeDegrees(world, layerHeight / layerWidth);

  return {
    torso: lean,
    nearThigh: -swing * THIGH_SWING_DEGREES,
    nearKnee: nearBend * KNEE_BEND_DEGREES,
    farThigh: swing * THIGH_SWING_DEGREES,
    farKnee: farBend * KNEE_BEND_DEGREES,
    nearArm: swing * ARM_SWING_DEGREES,
    farArm: -swing * ARM_SWING_DEGREES,
    headlamp: -screenSlope - lean,
  };
}
