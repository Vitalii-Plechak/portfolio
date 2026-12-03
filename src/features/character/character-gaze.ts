import { Euler, MathUtils, Object3D, Quaternion } from "three";

const POINTER_IDLE_MILLISECONDS = 2500;
const FOLLOW_EASING_RATE = 5;
const RETURN_EASING_RATE = 1.8;
const EYE_YAW_RANGE = 0.38;
const EYE_PITCH_RANGE = 0.22;
const EYE_DIVERGENCE_RADIANS = 0.12;
const EYE_RESTING_PITCH_RADIANS = 0.05;
const HEAD_TURN_RANGE = { yaw: 0.5, pitch: -0.22 };
const NECK_SHARE = 0.55;
const HEAD_SHARE = 0.35;
const HEAD_HEIGHT_RATIO = 0.16;
const POINTER_REACH = { x: 0.5, y: 0.6 };
const LID_LOOK_DOWN_RATIO = 0.6;
const BLINK_SECONDS = 0.16;
const FIRST_BLINK_SECONDS = 1.5;
const DOUBLE_BLINK_CHANCE = 0.2;
const DOUBLE_BLINK_GAP_SECONDS = 0.12;
const BLINK_GAP_SECONDS = { min: 2.4, spread: 3.2 };
const IDENTITY = new Quaternion();
const headTurn = new Quaternion();
const neckTurn = new Quaternion();
const eyeTurn = new Quaternion();
const worldEyeTurn = new Quaternion();
const parentRotation = new Quaternion();
const eyeLocalTurn = new Quaternion();
const turnAngles = new Euler();
const NO_LOOK = { x: 0, y: 0 };

type FaceMesh = {
  influences: number[];
  blinkLeft: number;
  blinkRight: number;
  lidLookDown: number;
};

function findFaceMesh(node: Object3D): FaceMesh | null {
  const { morphTargetDictionary, morphTargetInfluences } = node as Partial<{
    morphTargetDictionary: Record<string, number>;
    morphTargetInfluences: number[];
  }>;

  if (!morphTargetDictionary || !morphTargetInfluences || !("blink_L" in morphTargetDictionary)) {
    return null;
  }

  return {
    influences: morphTargetInfluences,
    blinkLeft: morphTargetDictionary.blink_L,
    blinkRight: morphTargetDictionary.blink_R,
    lidLookDown: morphTargetDictionary.lidLookDown ?? -1,
  };
}

export function createGaze(model: Object3D, canvas: HTMLCanvasElement) {
  const head = model.getObjectByName("head");
  const neck = model.getObjectByName("neck");
  const eyes = ["eyeL", "eyeR"].flatMap((name) => model.getObjectByName(name) ?? []);
  const eyeDivergences = [EYE_DIVERGENCE_RADIANS, -EYE_DIVERGENCE_RADIANS].map((yaw) =>
    new Quaternion().setFromEuler(new Euler(EYE_RESTING_PITCH_RADIANS, yaw, 0)),
  );
  const faceMeshes: FaceMesh[] = [];
  model.traverse((node) => {
    const faceMesh = findFaceMesh(node);

    if (faceMesh) {
      faceMeshes.push(faceMesh);
    }
  });

  const rests = [head, neck, ...eyes].flatMap((node) => (node ? { node, rest: node.quaternion.clone() } : []));
  const pointer = { x: 0, y: 0, movedAt: -Infinity };
  const look = { x: 0, y: 0 };
  const blink = { nextAt: FIRST_BLINK_SECONDS, startedAt: -1 };
  let elapsedSeconds = 0;
  let isFollowing = false;

  function trackPointer(event: PointerEvent) {
    if (event.pointerType === "touch") {
      return;
    }

    const bounds = canvas.getBoundingClientRect();
    const headX = bounds.left + bounds.width / 2;
    const headY = bounds.top + bounds.height * HEAD_HEIGHT_RATIO;
    pointer.x = MathUtils.clamp((event.clientX - headX) / (window.innerWidth * POINTER_REACH.x), -1, 1);
    pointer.y = MathUtils.clamp((event.clientY - headY) / (window.innerHeight * POINTER_REACH.y), -1, 1);
    pointer.movedAt = performance.now();
  }

  function forgetPointer() {
    pointer.movedAt = -Infinity;
  }

  window.addEventListener("pointermove", trackPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", forgetPointer);

  function easeLook(deltaSeconds: number) {
    const isPointerIdle = performance.now() - pointer.movedAt > POINTER_IDLE_MILLISECONDS;
    const easing = Math.min(deltaSeconds * (isPointerIdle ? RETURN_EASING_RATE : FOLLOW_EASING_RATE), 1);
    const target = isPointerIdle ? NO_LOOK : pointer;
    look.x += (target.x - look.x) * easing;
    look.y += (target.y - look.y) * easing;
  }

  function turnHeadAndNeck() {
    headTurn.setFromEuler(turnAngles.set(look.y * HEAD_TURN_RANGE.pitch, look.x * HEAD_TURN_RANGE.yaw, 0));
    neckTurn.copy(headTurn).slerp(IDENTITY, NECK_SHARE);
    headTurn.slerp(IDENTITY, HEAD_SHARE);
    neck?.quaternion.multiply(neckTurn);
    head?.quaternion.multiply(headTurn);
  }

  function turnEyes() {
    eyeTurn.setFromEuler(turnAngles.set(look.y * EYE_PITCH_RANGE, look.x * EYE_YAW_RANGE, 0));

    eyes.forEach((eye, index) => {
      worldEyeTurn.copy(eyeTurn).multiply(eyeDivergences[index]);
      eye.parent?.updateWorldMatrix(true, false);
      eye.parent?.getWorldQuaternion(parentRotation);
      eyeLocalTurn.copy(parentRotation).invert().multiply(worldEyeTurn).multiply(parentRotation);
      eye.quaternion.premultiply(eyeLocalTurn);
    });
  }

  function measureBlink() {
    if (blink.startedAt < 0 && elapsedSeconds >= blink.nextAt) {
      blink.startedAt = elapsedSeconds;
    }

    if (blink.startedAt < 0) {
      return 0;
    }

    const progress = (elapsedSeconds - blink.startedAt) / BLINK_SECONDS;

    if (progress < 1) {
      return Math.sin(progress * Math.PI);
    }

    const isDoubleBlink = Math.random() < DOUBLE_BLINK_CHANCE;
    blink.startedAt = -1;
    blink.nextAt =
      elapsedSeconds +
      (isDoubleBlink ? DOUBLE_BLINK_GAP_SECONDS : BLINK_GAP_SECONDS.min + Math.random() * BLINK_GAP_SECONDS.spread);

    return 0;
  }

  function blendLids(blinkAmount: number, lookDownAmount: number, blend: (current: number, amount: number) => number) {
    for (const { influences, blinkLeft, blinkRight, lidLookDown } of faceMeshes) {
      influences[blinkLeft] = blend(influences[blinkLeft], blinkAmount);
      influences[blinkRight] = blend(influences[blinkRight], blinkAmount);

      if (lidLookDown >= 0) {
        influences[lidLookDown] = blend(influences[lidLookDown], lookDownAmount);
      }
    }
  }

  function closeLids() {
    blendLids(measureBlink(), Math.max(look.y, 0) * LID_LOOK_DOWN_RATIO, Math.max);
  }

  return {
    startFollowing() {
      isFollowing = true;
    },
    restore() {
      for (const { node, rest } of rests) {
        node.quaternion.copy(rest);
      }

      blendLids(0, 0, (_current, amount) => amount);
    },
    apply(deltaSeconds: number) {
      elapsedSeconds += deltaSeconds;

      if (isFollowing) {
        easeLook(deltaSeconds);
        turnHeadAndNeck();
      }

      turnEyes();

      closeLids();
    },
    dispose() {
      window.removeEventListener("pointermove", trackPointer);
      document.documentElement.removeEventListener("pointerleave", forgetPointer);
    },
  };
}
