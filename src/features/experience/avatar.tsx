import type { AvatarJoint, AvatarPose } from "./avatar-pose";
import { getTrailPlacement, TRAIL_START } from "./trail-geometry";

type Side = "near" | "far";

type Point = { x: number; y: number };

const HIP: Point = { x: 21, y: 41 };
const KNEE: Point = { x: 21, y: 54 };
const SHOULDER: Point = { x: 22, y: 20 };
const ELBOW: Point = { x: 23, y: 29 };
const HAND: Point = { x: 29, y: 33 };
const POLE_TIP: Point = { x: 36, y: 68 };
const LAMP: Point = { x: 28.6, y: 4.4 };

const JOINT_PIVOTS: Record<AvatarJoint, Point> = {
  torso: HIP,
  nearThigh: HIP,
  nearKnee: KNEE,
  farThigh: HIP,
  farKnee: KNEE,
  nearArm: SHOULDER,
  farArm: SHOULDER,
  headlamp: LAMP,
};

const SIDE_COLORS: Record<
  Side,
  { pants: string; cuff: string; boot: string; sleeve: string; wrist: string; pole: string }
> = {
  near: {
    pants: "#1f2224",
    cuff: "#34383b",
    boot: "#7a4a28",
    sleeve: "#4a5d3a",
    wrist: "#2f3c25",
    pole: "#1c2321",
  },
  far: {
    pants: "#15171a",
    cuff: "#26292c",
    boot: "#5a3820",
    sleeve: "#3a4a2e",
    wrist: "#242e1c",
    pole: "#2e3835",
  },
};

function Leg({ side }: { side: Side }) {
  const { pants, cuff, boot } = SIDE_COLORS[side];

  return (
    <g data-joint={`${side}Thigh`}>
      <line x1={HIP.x} y1={HIP.y} x2={KNEE.x} y2={KNEE.y} stroke={pants} strokeWidth="6.4" strokeLinecap="round" />
      <g data-joint={`${side}Knee`}>
        <line x1={KNEE.x} y1={KNEE.y} x2="21" y2="62" stroke={pants} strokeWidth="5.4" strokeLinecap="round" />
        <rect x="18.2" y="60.6" width="5.6" height="2.2" rx="0.8" fill={cuff} />
        <path d="M18.4 62.6 h5 v3.4 q3.4 0.4 4.2 2.6 v0.9 h-9.2 z" fill={boot} />
        <path d="M18.4 62.6 h5 v1.4 h-5 z" fill="#2a1a10" opacity="0.35" />
        <path d="M21.2 64.4 l2 0.5 M20.6 66.2 l2.2 0.5" stroke="#1c120b" strokeWidth="0.6" strokeLinecap="round" />
        <rect x="17.4" y="68.6" width="10.6" height="1.4" rx="0.7" fill="#22150d" />
      </g>
    </g>
  );
}

function Arm({ side }: { side: Side }) {
  const { sleeve, wrist, pole } = SIDE_COLORS[side];

  return (
    <g data-joint={`${side}Arm`}>
      <line
        x1={HAND.x}
        y1={HAND.y}
        x2={POLE_TIP.x}
        y2={POLE_TIP.y}
        stroke={pole}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <polyline
        points={`${SHOULDER.x},${SHOULDER.y} ${ELBOW.x},${ELBOW.y} ${HAND.x - 1.2},${HAND.y - 1}`}
        fill="none"
        stroke={sleeve}
        strokeWidth="4.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1={HAND.x - 2} y1={HAND.y - 1.8} x2={HAND.x - 0.6} y2={HAND.y - 0.4} stroke={wrist} strokeWidth="5" />
      <circle cx={HAND.x} cy={HAND.y} r="2.3" fill="#e9c4a0" />
    </g>
  );
}

function Head() {
  return (
    <g>
      <rect x="19.6" y="12.5" width="4.6" height="5" fill="#d9ae88" />
      <path d="M19 16 l3.2 3.4 l3.2 -3.4 z" fill="#1f2326" />
      <ellipse cx="22" cy="8.6" rx="5.6" ry="6.4" fill="#e9c4a0" />
      <path d="M26.6 8.6 q2 1.2 0.6 2.8 q-0.8 0.3 -1.4 -0.3 z" fill="#e9c4a0" />
      <ellipse cx="19.4" cy="9.4" rx="1.2" ry="1.8" fill="#d9ae88" />
      <path
        d="M16 8.8 c-1 -6.6 4 -8.8 8.4 -7.6 c3.2 0.8 4.2 3.4 3.8 5.6 c-1.4 -1.8 -3.6 -2.6 -6 -2.4 c-2.6 0.2 -3.8 1.6 -4.4 4.6 z"
        fill="#2b1d16"
      />
      <circle cx="25" cy="8.2" r="0.85" fill="#241a15" />
      <line x1="23.4" y1="6.2" x2="26.2" y2="6.4" stroke="#2b1d16" strokeWidth="0.9" strokeLinecap="round" />
      <line x1="24.4" y1="12" x2="26" y2="12" stroke="#b98a68" strokeWidth="0.6" strokeLinecap="round" />
      <Headlamp />
    </g>
  );
}

function Headlamp() {
  return (
    <g className="scene-headlamp">
      <defs>
        <radialGradient id="headlamp-beam" cx={LAMP.x} cy={LAMP.y} r="140" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff3d1" stopOpacity="0.5" />
          <stop offset="0.6" stopColor="#fff3d1" stopOpacity="0.2" />
          <stop offset="1" stopColor="#fff3d1" stopOpacity="0" />
        </radialGradient>
        <filter id="headlamp-soften" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <g data-joint="headlamp" fill="url(#headlamp-beam)" filter="url(#headlamp-soften)">
        <path d={`M${LAMP.x} ${LAMP.y} L136 70 H62 z`} />
        <path d={`M${LAMP.x} ${LAMP.y} L114 70 H84 z`} />
        <ellipse cx="99" cy="70" rx="38" ry="3" />
      </g>
      <path d="M16.4 6.4 q5 -2.4 10.8 -2.2" fill="none" stroke="#1c2321" strokeWidth="1.3" strokeLinecap="round" />
      <rect x="26" y="2.9" width="2.8" height="2.8" rx="0.7" fill="#2e3835" />
      <circle cx={LAMP.x} cy={LAMP.y} r="1" fill="#fff8e4" />
    </g>
  );
}

function Torso() {
  return (
    <g>
      <rect x="5.6" y="17.5" width="11" height="23.5" rx="3.2" fill="#2f3d63" />
      <rect x="5.6" y="17.5" width="3.2" height="23.5" rx="1.6" fill="#3b4b78" />
      <rect x="4.6" y="21" width="2.6" height="9" rx="1.2" fill="#263252" />
      <path d="M15 17 q6.5 -1.6 13 0 l1.6 24.4 h-16.6 z" fill="#4a5d3a" />
      <path d="M13.4 38.6 h16.6 l0.2 2.8 h-16.8 z" fill="#3b4a2f" />
      <line x1="26.4" y1="19" x2="26.8" y2="40" stroke="#c4cac2" strokeWidth="0.8" />
      <path d="M21 24 v6 M24 24 v6" stroke="#2c3a22" strokeWidth="0.6" strokeLinecap="round" />
      <path d="M19.4 16.6 q-0.6 9 -3.2 19.6" fill="none" stroke="#2f3d63" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="19" y1="25" x2="26.4" y2="25.4" stroke="#2f3d63" strokeWidth="1" />
      <rect x="22" y="24.2" width="1.8" height="2" rx="0.4" fill="#aab2c4" />
    </g>
  );
}

export function Avatar() {
  return (
    <div data-avatar className="absolute z-3 size-0" style={getTrailPlacement(TRAIL_START)}>
      <svg viewBox="0 0 40 70" className="absolute -top-17.5 -left-5 h-17.5 w-10 overflow-visible">
        <Leg side="far" />
        <g data-joint="torso">
          <Arm side="far" />
          <Torso />
          <Head />
          <Arm side="near" />
        </g>
        <Leg side="near" />
      </svg>
    </div>
  );
}

export function createAvatarPoser(avatar: Element) {
  const joints = (Object.keys(JOINT_PIVOTS) as AvatarJoint[]).map((joint) => ({
    joint,
    pivot: JOINT_PIVOTS[joint],
    element: avatar.querySelector(`[data-joint="${joint}"]`),
  }));

  return (pose: AvatarPose) => {
    joints.forEach(({ joint, pivot, element }) => {
      element?.setAttribute("transform", `rotate(${pose[joint].toFixed(2)} ${pivot.x} ${pivot.y})`);
    });
  };
}
