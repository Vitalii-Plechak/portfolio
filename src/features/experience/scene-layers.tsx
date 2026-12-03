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

const LAYER_CLASS = `absolute bottom-0 left-0 h-full will-change-transform max-md:top-[36%] max-md:bottom-[12%]
  max-md:h-auto [&_path]:transition-[fill] [&_path]:duration-700 [&_path]:ease-in-out
  motion-reduce:[&_path]:transition-none`;
const CELESTIAL_CLASS = `absolute top-[14svh] left-1/2 -z-1 aspect-square w-[clamp(80px,min(9vw,14svh),150px)]
  translate-x-[calc(var(--scene-progress,0)*-4vw)] rounded-full bg-(image:--celestial-ground)
  shadow-(--celestial-glow) max-md:top-[42svh] max-md:left-[12%] max-md:w-[18vw] motion-reduce:translate-x-0`;
const TRAIL_LINE_CLASS = `fill-none stroke-(color:--trail-line) stroke-3 [filter:var(--trail-line-glow)]
  [stroke-dasharray:2_9] [stroke-linecap:round] [vector-effect:non-scaling-stroke]`;
const FLAG_CLOTH_CLASS = `absolute top-0.5 left-0.5 grid min-h-9 min-w-16 origin-left bg-spark pt-1.75 pr-6.5 pb-2.25
  pl-3 whitespace-nowrap text-(--flag-ink) [clip-path:polygon(0_0,100%_0,calc(100%_-_12px)_50%,100%_100%,0_100%)]
  motion-safe:animate-[flag-wave_2.6s_ease-in-out_infinite_alternate]`;
const MARKER_NAME_CLASS = `bg-(--marker-ground) pt-2 pr-3 pb-2.25 pl-4.5 text-center font-display text-h6 leading-none
  font-bold whitespace-nowrap text-(--marker-ink) [clip-path:polygon(10px_0,100%_0,100%_100%,0_100%)]
  [font-variation-settings:'wdth'_85] group-data-passed:bg-crest group-data-passed:text-fold-deep
  group-data-passed:shadow-(--marker-passed-glow)`;
const MARKER_YEAR_CLASS =
  "mt-0.5 block text-small leading-tight font-semibold text-(--marker-note) group-data-passed:text-fold";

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
      <span className={FLAG_CLOTH_CLASS}>
        {visitorCount !== undefined && <VisitorCountLabel total={visitorCount} />}
      </span>
    </div>
  );
}

export function SceneLayers({ stops, visitorCount }: { stops: TimelineStop[]; visitorCount?: number }) {
  return (
    <>
      <span className={CELESTIAL_CLASS} />
      <div data-layer className={`${LAYER_CLASS} w-[150%] motion-reduce:w-[800%] max-md:w-[240%]`}>
        <LayerSvg>
          <path className="fill-(--ridge-far)" d={createAreaPath(FAR_RIDGE)} />
          <path className="fill-(--ridge-snow)" d={`${createLinePath(SNOW_CAP_POINTS)} Z`} />
        </LayerSvg>
      </div>
      <div data-layer className={`${LAYER_CLASS} w-[230%] motion-reduce:w-[800%] max-md:w-[380%]`}>
        <LayerSvg>
          <path className="fill-(--ridge-mid)" d={createAreaPath(NEAR_RIDGE)} />
        </LayerSvg>
      </div>
      <div
        data-layer
        className={`${LAYER_CLASS} w-[800%] after:absolute after:top-full after:h-[12svh] after:w-full
          after:bg-(--slope-deep)`}
        style={{ transform: getFollowTransform(TRAIL_START) }}
      >
        <LayerSvg>
          <path className="fill-(--slope)" d={createAreaPath(SLOPE_POINTS)} />
          <path className="fill-(--slope-shade)" d={createAreaPath(SLOPE_SHADE_POINTS)} />
          <path className="fill-(--slope-deep)" d={createAreaPath(SLOPE_DEEP_POINTS)} />
          <path className={TRAIL_LINE_CLASS} d={createLinePath(TRAIL_LINE_POINTS)} />
        </LayerSvg>
        {stops.map(({ id, company, startYear }, index) => (
          <div
            key={id}
            data-marker
            data-passed={index === 0 ? "" : undefined}
            className="group absolute z-2 grid -translate-x-1/2 -translate-y-full justify-items-center"
            style={getTrailPlacement(getStopWorld(index, stops.length))}
          >
            <span className={MARKER_NAME_CLASS}>
              {company}
              <small className={MARKER_YEAR_CLASS}>{startYear}</small>
            </span>
            <span className="h-10 w-0.5 bg-(--marker-stem)" />
          </div>
        ))}
        <FinishFlag visitorCount={visitorCount} />
        <Avatar />
      </div>
    </>
  );
}
