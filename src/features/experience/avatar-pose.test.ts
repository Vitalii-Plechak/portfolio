import { describe, expect, it } from "vitest";

import { getAvatarPose } from "./avatar-pose";
import { getStopWorld, TRAIL_END } from "./trail-geometry";

const LAYER_WIDTH = 11520;
const LAYER_HEIGHT = 1049;
const STOP_COUNT = 4;
const LIMBS = ["nearThigh", "nearKnee", "farThigh", "farKnee", "nearArm", "farArm"] as const;
const MID_STRIDE_WORLD = getStopWorld(1, STOP_COUNT) + 0.0337;

function poseAt(world: number) {
  return getAvatarPose({ world, layerWidth: LAYER_WIDTH, layerHeight: LAYER_HEIGHT, stopCount: STOP_COUNT });
}

describe("getAvatarPose", () => {
  it("rests the limbs at a stop", () => {
    const pose = poseAt(getStopWorld(2, STOP_COUNT));

    expect(LIMBS.map((limb) => Math.abs(pose[limb]))).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it("rests the limbs at the timeline end", () => {
    const pose = poseAt(TRAIL_END);

    expect(LIMBS.map((limb) => Math.abs(pose[limb]))).toEqual([0, 0, 0, 0, 0, 0]);
  });

  it("swings the limbs between stops", () => {
    const pose = poseAt(MID_STRIDE_WORLD);

    expect(Math.abs(pose.nearThigh)).toBeGreaterThan(1);
    expect(Math.abs(pose.nearArm)).toBeGreaterThan(1);
  });

  it("swings the far limbs half a stride after the near limbs", () => {
    const pose = poseAt(MID_STRIDE_WORLD);

    expect(pose.farThigh).toBeCloseTo(-pose.nearThigh);
    expect(pose.farArm).toBeCloseTo(-pose.nearArm);
  });

  it("swings the arm against the leg on the same side", () => {
    const pose = poseAt(MID_STRIDE_WORLD);

    expect(Math.sign(pose.nearArm)).toBe(-Math.sign(pose.nearThigh));
  });

  it("returns the same pose for the same distance", () => {
    expect(poseAt(MID_STRIDE_WORLD)).toEqual(poseAt(MID_STRIDE_WORLD));
  });

  it("keeps the torso lean within the limit", () => {
    const leans = Array.from({ length: 200 }, (_, index) => poseAt(index / 199).torso);

    expect(Math.max(...leans)).toBeLessThanOrEqual(18);
    expect(Math.min(...leans)).toBeGreaterThanOrEqual(0);
  });

  it("leans the torso on the climb", () => {
    expect(Math.max(...Array.from({ length: 200 }, (_, index) => poseAt(index / 199).torso))).toBeGreaterThan(3);
  });

  it("aims the headlamp up the trail on the climb", () => {
    const poses = Array.from({ length: 200 }, (_, index) => poseAt(index / 199));
    const steepestPose = poses.reduce((steepest, pose) => (pose.torso > steepest.torso ? pose : steepest));

    expect(steepestPose.torso + steepestPose.headlamp).toBeLessThan(0);
  });
});
