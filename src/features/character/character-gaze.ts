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
const BLINK_GAP_SECONDS = { min: 2.4, max: 5.6 };
const IDLE_SMILE = { resting: 0.15, lookBoost: 0.2, pulseBoost: 0.3 };
const SMILE_PULSE_SECONDS = 2.4;
const FIRST_SMILE_PULSE_SECONDS = 6;
const SMILE_PULSE_GAP_SECONDS = { min: 8, max: 15 };
const SMILE_SQUINT_RATIO = 0.15;
const SMILE_BROW_RAISE_RATIO = 0.2;
const NOD_SECONDS = 0.9;
const NOD_DIPS = 2;
const NOD_PITCH_RADIANS = -0.16;
const FACE_MORPHS = ["blink_L", "blink_R", "lidLookDown", "smile", "browUp"] as const;
const IDENTITY = new Quaternion();
const headTurn = new Quaternion();
const neckTurn = new Quaternion();
const nodTurn = new Quaternion();
const eyeTurn = new Quaternion();
const worldEyeTurn = new Quaternion();
const parentRotation = new Quaternion();
const eyeLocalTurn = new Quaternion();
const turnAngles = new Euler();
const NO_LOOK = { x: 0, y: 0 };

type FaceMorph = (typeof FACE_MORPHS)[number];

type FaceMesh = {
  influences: number[];
  mixerInfluences: number[];
  morphIndices: Partial<Record<FaceMorph, number>>;
};

type Swell = {
  seconds: number;
  firstAt: number;
  measureGap: () => number;
};

function findFaceMesh(node: Object3D): FaceMesh | null {
  const { morphTargetDictionary, morphTargetInfluences } = node as Partial<{
    morphTargetDictionary: Record<string, number>;
    morphTargetInfluences: number[];
  }>;

  if (!morphTargetDictionary || !morphTargetInfluences) {
    return null;
  }

  const morphIndices = Object.fromEntries(
    FACE_MORPHS.flatMap((morph) => (morph in morphTargetDictionary ? [[morph, morphTargetDictionary[morph]]] : [])),
  );

  return Object.keys(morphIndices).length > 0
    ? { influences: morphTargetInfluences, mixerInfluences: [...morphTargetInfluences], morphIndices }
    : null;
}

function createSwell({ seconds, firstAt, measureGap }: Swell) {
  let startedAt = -1;
  let nextAt = firstAt;

  return function measure(elapsedSeconds: number) {
    if (startedAt < 0 && elapsedSeconds >= nextAt) {
      startedAt = elapsedSeconds;
    }

    if (startedAt < 0) {
      return 0;
    }

    const progress = (elapsedSeconds - startedAt) / seconds;

    if (progress < 1) {
      return Math.sin(progress * Math.PI);
    }

    startedAt = -1;
    nextAt = elapsedSeconds + measureGap();

    return 0;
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

  const mixerPoses = [head, neck, ...eyes].flatMap((node) => (node ? { node, pose: node.quaternion.clone() } : []));
  const pointer = { x: 0, y: 0, movedAt: -Infinity };
  const look = { x: 0, y: 0 };
  const measureBlink = createSwell({
    seconds: BLINK_SECONDS,
    firstAt: FIRST_BLINK_SECONDS,
    measureGap: () =>
      Math.random() < DOUBLE_BLINK_CHANCE
        ? DOUBLE_BLINK_GAP_SECONDS
        : MathUtils.randFloat(BLINK_GAP_SECONDS.min, BLINK_GAP_SECONDS.max),
  });
  const measureSmilePulse = createSwell({
    seconds: SMILE_PULSE_SECONDS,
    firstAt: FIRST_SMILE_PULSE_SECONDS,
    measureGap: () => MathUtils.randFloat(SMILE_PULSE_GAP_SECONDS.min, SMILE_PULSE_GAP_SECONDS.max),
  });
  let elapsedSeconds = 0;
  let nodStartedAt = -Infinity;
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

  function measureNodProgress() {
    return (elapsedSeconds - nodStartedAt) / NOD_SECONDS;
  }

  function nodHead() {
    const progress = measureNodProgress();

    if (progress >= 1) {
      return;
    }

    const dip = Math.sin(progress * NOD_DIPS * Math.PI) ** 2 * (1 - progress);
    nodTurn.setFromEuler(turnAngles.set(dip * NOD_PITCH_RADIANS, 0, 0));
    head?.quaternion.multiply(nodTurn);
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

  function raiseMorph(morph: FaceMorph, amount: number) {
    for (const { influences, morphIndices } of faceMeshes) {
      const index = morphIndices[morph];

      if (index !== undefined) {
        influences[index] = Math.max(influences[index], amount);
      }
    }
  }

  function readMorph(morph: FaceMorph) {
    return faceMeshes.reduce((peak, { influences, morphIndices }) => {
      const index = morphIndices[morph];

      return index === undefined ? peak : Math.max(peak, influences[index]);
    }, 0);
  }

  function smile() {
    const idleSmile =
      IDLE_SMILE.resting +
      Math.hypot(look.x, look.y) * IDLE_SMILE.lookBoost +
      measureSmilePulse(elapsedSeconds) * IDLE_SMILE.pulseBoost;
    raiseMorph("smile", Math.min(idleSmile, 1));
    const smileAmount = readMorph("smile");
    raiseMorph("browUp", smileAmount * SMILE_BROW_RAISE_RATIO);

    return smileAmount;
  }

  function closeLids(smileAmount: number) {
    const lidAmount = Math.max(measureBlink(elapsedSeconds), smileAmount * SMILE_SQUINT_RATIO);
    raiseMorph("blink_L", lidAmount);
    raiseMorph("blink_R", lidAmount);
    raiseMorph("lidLookDown", Math.max(look.y, 0) * LID_LOOK_DOWN_RATIO);
  }

  function rememberMixerPose() {
    for (const { node, pose } of mixerPoses) {
      pose.copy(node.quaternion);
    }

    for (const { influences, mixerInfluences } of faceMeshes) {
      influences.forEach((influence, index) => {
        mixerInfluences[index] = influence;
      });
    }
  }

  return {
    startFollowing() {
      isFollowing = true;
    },
    nod() {
      if (measureNodProgress() >= 1) {
        nodStartedAt = elapsedSeconds;
      }
    },
    restore() {
      for (const { node, pose } of mixerPoses) {
        node.quaternion.copy(pose);
      }

      for (const { influences, mixerInfluences } of faceMeshes) {
        mixerInfluences.forEach((influence, index) => {
          influences[index] = influence;
        });
      }
    },
    apply(deltaSeconds: number) {
      elapsedSeconds += deltaSeconds;
      rememberMixerPose();

      if (isFollowing) {
        easeLook(deltaSeconds);
        turnHeadAndNeck();
      }

      nodHead();
      turnEyes();

      closeLids(smile());
    },
    dispose() {
      window.removeEventListener("pointermove", trackPointer);
      document.documentElement.removeEventListener("pointerleave", forgetPointer);
    },
  };
}
