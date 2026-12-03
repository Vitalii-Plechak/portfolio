import { BRAND_MARK_BOX, FOLD_EDGE_PATH, FOLD_PATH, MONOGRAM_PATH } from "@/components/ui/brand-mark";
import { ELEVATION_PROFILE } from "@/lib/elevation-profile";

const CELL_SLANT = 0.28;
const ALPHA_THRESHOLD = 110;
const MINIMUM_PARTICLE_SECONDS = 1.2;
const MARK_RECOLOUR_MILLISECONDS = 260;
const FOLD_CENTER_SHARE = { x: 0.5405, y: 0.3123 };
const MARK_COLOUR_PROPERTIES = [
  "--mark-monogram-top",
  "--mark-monogram-bottom",
  "--mark-fold-top",
  "--mark-fold-bottom",
  "--mark-fold-shadow",
];
const PROFILE_COMPLETION_TIMING: KeyframeAnimationOptions = { duration: 350, easing: "ease-out", fill: "forwards" };
const FLOOD_TIMING: KeyframeAnimationOptions = {
  duration: 700,
  easing: "cubic-bezier(0.65, 0, 0.35, 1)",
  fill: "forwards",
};
const FLIGHT_TIMING: KeyframeAnimationOptions = {
  duration: 850,
  easing: "cubic-bezier(0.65, 0, 0.35, 1)",
  fill: "forwards",
};

type Cell = {
  x: number;
  y: number;
  isFold: boolean;
  random: number;
  startX: number;
  startY: number;
  liftDelay: number;
};

type SequenceParts = {
  loader: HTMLElement;
  mark: HTMLElement;
  profile: SVGSVGElement;
  pageLoaded: Promise<void>;
  signal: AbortSignal;
};

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const lerp = (from: number, to: number, share: number) => from + (to - from) * share;
const easeInOutCubic = (share: number) => (share < 0.5 ? 4 * share ** 3 : 1 - (-2 * share + 2) ** 3 / 2);
const delay = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function sampleMarkCells(markRect: DOMRect, profileRect: DOMRect, cellSize: number): Cell[] {
  const width = Math.ceil(markRect.width);
  const height = Math.ceil(markRect.height);
  const sample = new OffscreenCanvas(width, height).getContext("2d", { willReadFrequently: true })!;
  sample.scale(width / BRAND_MARK_BOX.width, height / BRAND_MARK_BOX.height);
  sample.translate(-BRAND_MARK_BOX.x, -BRAND_MARK_BOX.y);
  sample.fillStyle = "rgb(0, 255, 0)";
  sample.fill(new Path2D(FOLD_PATH));
  sample.fill(new Path2D(FOLD_EDGE_PATH));
  sample.fillStyle = "rgb(255, 0, 0)";
  sample.fill(new Path2D(MONOGRAM_PATH), "evenodd");
  const pixels = sample.getImageData(0, 0, width, height).data;
  const cells: Cell[] = [];

  for (let y = cellSize / 2; y < height; y += cellSize) {
    for (let x = cellSize / 2; x < width; x += cellSize) {
      const index = (Math.floor(y) * width + Math.floor(x)) * 4;

      if (pixels[index + 3] <= ALPHA_THRESHOLD) {
        continue;
      }

      const share = x / width;
      const [, profileY] = ELEVATION_PROFILE[Math.round(share * (ELEVATION_PROFILE.length - 1))];
      const random = Math.random();

      cells.push({
        x: markRect.left + x,
        y: markRect.top + y,
        isFold: pixels[index + 1] > pixels[index],
        random,
        startX: profileRect.left + share * profileRect.width,
        startY: profileRect.top + (profileY / 100) * profileRect.height,
        liftDelay: share * 0.5 + random * 0.2,
      });
    }
  }

  return cells;
}

function fillSlantedCell(context: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const half = size / 2;

  context.beginPath();
  context.moveTo(x - half + size * CELL_SLANT, y - half);
  context.lineTo(x + half, y - half);
  context.lineTo(x + half, y + half);
  context.lineTo(x - half, y + half);
  context.closePath();
  context.fill();
}

function createCanvas(loader: HTMLElement) {
  const pixelRatio = Math.min(devicePixelRatio, 2);
  const canvas = document.createElement("canvas");
  canvas.className = "absolute inset-0 size-full";
  canvas.width = Math.round(innerWidth * pixelRatio);
  canvas.height = Math.round(innerHeight * pixelRatio);
  loader.prepend(canvas);

  const context = canvas.getContext("2d")!;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  return { canvas, context };
}

function runFrames(drawFrame: (elapsedSeconds: number) => boolean, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const startedAt = performance.now();
    const step = (now: number) => {
      if (signal.aborted || drawFrame((now - startedAt) / 1000)) {
        resolve();

        return;
      }

      requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  });
}

function recolourMarkForGround(mark: HTMLElement) {
  const rootStyle = getComputedStyle(document.documentElement);

  for (const property of MARK_COLOUR_PROPERTIES) {
    mark.style.setProperty(property, rootStyle.getPropertyValue(property));
  }
}

async function floodWithGround(loader: HTMLElement, mark: HTMLElement) {
  const rect = mark.getBoundingClientRect();
  const x = rect.left + rect.width * FOLD_CENTER_SHARE.x;
  const y = rect.top + rect.height * FOLD_CENTER_SHARE.y;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const flood = document.createElement("div");
  flood.className = "absolute inset-0 bg-ground";
  loader.append(flood);

  const spread = flood.animate(
    [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${radius}px at ${x}px ${y}px)` }],
    FLOOD_TIMING,
  ).finished;

  await delay(MARK_RECOLOUR_MILLISECONDS);
  recolourMarkForGround(mark);
  await spread;
  await delay(150);
  loader.style.backgroundColor = "transparent";
  flood.remove();
}

async function flyToLogoMark(mark: HTMLElement) {
  const target = document.querySelector<SVGSVGElement>("[data-logo-mark] svg");

  if (!target) {
    throw new Error("The logo mark is missing");
  }

  const from = mark.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const offsetX = to.left + to.width / 2 - (from.left + from.width / 2);
  const offsetY = to.top + to.height / 2 - (from.top + from.height / 2);
  target.style.opacity = "0";

  await mark.animate(
    [{ transform: "none" }, { transform: `translate(${offsetX}px, ${offsetY}px) scale(${to.width / from.width})` }],
    FLIGHT_TIMING,
  ).finished;

  target.style.opacity = "";
}

export async function playLoaderSequence({ loader, mark, profile, pageLoaded, signal }: SequenceParts) {
  const { canvas, context } = createCanvas(loader);
  const markRect = mark.getBoundingClientRect();
  const cellSize = Math.max(3, Math.round(markRect.width / 46));
  const cells = sampleMarkCells(markRect, profile.getBoundingClientRect(), cellSize);
  const markStyle = getComputedStyle(mark);
  const foldColour = markStyle.getPropertyValue("--mark-fold-bottom");
  const monogramColour = markStyle.getPropertyValue("--mark-monogram-top");
  let liftStartedAt: number | null = null;
  let isLineComplete = false;

  mark.style.opacity = "0";

  Promise.all([pageLoaded, delay(MINIMUM_PARTICLE_SECONDS * 1000)])
    .then(() => profile.animate([{ clipPath: "inset(0)" }], PROFILE_COMPLETION_TIMING).finished)
    .then(() => {
      profile.animate([{ opacity: 0 }], PROFILE_COMPLETION_TIMING);
      isLineComplete = true;
    });

  try {
    await runFrames((elapsed) => {
      liftStartedAt ??= isLineComplete ? elapsed : null;
      const liftElapsed = liftStartedAt === null ? -Infinity : elapsed - liftStartedAt;
      const solidShare = clamp((liftElapsed - 1.5) / 0.4);
      context.clearRect(0, 0, innerWidth, innerHeight);

      for (const cell of cells) {
        const liftShare = easeInOutCubic(clamp((liftElapsed - cell.liftDelay) / 0.8));
        const landingShare = clamp((liftShare - 0.6) / 0.4);
        const twinkle = 0.22 + 0.1 * Math.sin(elapsed * 2.4 + cell.random * Math.PI * 2);
        const colour = cell.isFold ? foldColour : monogramColour;
        context.fillStyle = colour;
        context.globalAlpha = lerp(twinkle, 1, landingShare) * clamp(elapsed / 0.5) * (1 - solidShare);
        fillSlantedCell(context, cell.x, cell.y, cellSize * 0.9);

        if (liftShare > 0 && landingShare < 1) {
          context.globalAlpha = 1 - landingShare;
          fillSlantedCell(
            context,
            lerp(cell.startX, cell.x, liftShare),
            lerp(cell.startY, cell.y, liftShare),
            lerp(2.2, cellSize * 0.9, liftShare),
          );
        }
      }

      mark.style.opacity = String(solidShare);

      return solidShare === 1;
    }, signal);

    if (signal.aborted) {
      return;
    }

    canvas.remove();
    await delay(250);
    await floodWithGround(loader, mark);
    await flyToLogoMark(mark);
  } finally {
    canvas.remove();
  }
}
