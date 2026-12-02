import { createLinePath, type ProfilePoint } from "@/lib/elevation-profile";

import { Avatar } from "./avatar";
import { sampleRidge } from "./ridge-profile";
import type { TimelineStop } from "./timeline-stops";
import { VisitorCountLabel } from "./visitor-count-label";
import {
  createAreaPath,
  FLAG_WORLD,
  getFollowTransform,
  getStopWorld,
  getTrailPlacement,
  SLOPE_POINTS,
  TRAIL_POINTS,
  TRAIL_START,
} from "./trail-geometry";

const FAR_RIDGE = sampleRidge({ seed: 21, baseline: 0.6, amplitude: 0.42, frequency: 6, sharpness: 2.2 });
const NEAR_RIDGE = sampleRidge({ seed: 44, baseline: 0.74, amplitude: 0.28, frequency: 9, sharpness: 1.7 });
const SNOW_LINE_PEAK_FLOOR = 360;
const SNOW_LINE_WAVE = 16;

const SNOW_CAP_POINTS: ProfilePoint[] = [
  ...FAR_RIDGE,
  ...FAR_RIDGE.map<ProfilePoint>(([x, y]) => [
    x,
    Math.max(y, SNOW_LINE_PEAK_FLOOR + SNOW_LINE_WAVE * Math.sin(x * 0.19)),
  ]).reverse(),
];

const SLOPE_SHADE_POINTS = SLOPE_POINTS.map<ProfilePoint>(([x, y]) => [x, y + 46 + 10 * Math.sin(x * 1.3)]);
const SLOPE_DEEP_POINTS = SLOPE_POINTS.map<ProfilePoint>(([x, y]) => [x, y + 120 + 14 * Math.sin(x * 0.7)]);
const TRAIL_LINE_POINTS = TRAIL_POINTS.map<ProfilePoint>(([x, y]) => [x, y - 2]);

const LAYER_CLASS =
  "scene-layer absolute bottom-0 left-0 h-full will-change-transform max-[900px]:top-[36%] max-[900px]:bottom-[12%] max-[900px]:h-auto";

function LayerSvg({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false" className="absolute inset-0 size-full">
      {children}
    </svg>
  );
}

function FinishFlag({ visitorCount }: { visitorCount?: number }) {
  return (
    <div className="absolute z-2 h-26 w-0 -translate-y-full" style={getTrailPlacement(FLAG_WORLD)}>
      <span className="absolute bottom-0 -left-px h-full w-0.75 rounded-xs bg-(--flag-pole)" />
      <span className="scene-flag-cloth absolute top-0.5 left-0.5 min-h-9 min-w-16">
        {visitorCount !== undefined && <VisitorCountLabel total={visitorCount} />}
      </span>
    </div>
  );
}

export function SceneLayers({ stops, visitorCount }: { stops: TimelineStop[]; visitorCount?: number }) {
  return (
    <>
      <span className="scene-celestial" />
      <div data-layer className={`${LAYER_CLASS} w-[150%] motion-reduce:w-[800%] max-[900px]:w-[240%]`}>
        <LayerSvg>
          <path className="scene-ridge-far" d={createAreaPath(FAR_RIDGE)} />
          <path className="scene-ridge-snow" d={`${createLinePath(SNOW_CAP_POINTS)} Z`} />
        </LayerSvg>
      </div>
      <div data-layer className={`${LAYER_CLASS} w-[230%] motion-reduce:w-[800%] max-[900px]:w-[380%]`}>
        <LayerSvg>
          <path className="scene-ridge-near" d={createAreaPath(NEAR_RIDGE)} />
        </LayerSvg>
      </div>
      <div
        data-layer
        className={`${LAYER_CLASS} w-[800%] after:absolute after:top-full after:h-[12svh] after:w-full
          after:bg-(--slope-deep)`}
        style={{ transform: getFollowTransform(TRAIL_START) }}
      >
        <LayerSvg>
          <path className="scene-slope" d={createAreaPath(SLOPE_POINTS)} />
          <path className="scene-slope-shade" d={createAreaPath(SLOPE_SHADE_POINTS)} />
          <path className="scene-slope-deep" d={createAreaPath(SLOPE_DEEP_POINTS)} />
          <path className="scene-trail-line" d={createLinePath(TRAIL_LINE_POINTS)} />
        </LayerSvg>
        {stops.map(({ id, company, startYear }, index) => (
          <div
            key={id}
            data-marker
            data-passed={index === 0 ? "" : undefined}
            className="scene-marker absolute z-2 grid -translate-x-1/2 -translate-y-full justify-items-center"
            style={getTrailPlacement(getStopWorld(index, stops.length))}
          >
            <span className="scene-marker-name">
              {company}
              <small>{startYear}</small>
            </span>
            <span className="scene-marker-stem" />
          </div>
        ))}
        <FinishFlag visitorCount={visitorCount} />
        <Avatar />
      </div>
    </>
  );
}
