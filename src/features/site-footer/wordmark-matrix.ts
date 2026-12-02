type Rgb = readonly [number, number, number];
type Palette = { rest: Rgb; hot: Rgb };
type Cell = { x: number; y: number; isLetter: boolean; revealAt: number; heat: number };
type Ripple = { x: number; y: number; startedAt: number };

const MAX_NAME_STRETCH = 2.8;
const NARROW_WIDTH = 700;
const LETTER_ALPHA_THRESHOLD = 110;
const HEAT_FADE_PER_SECOND = 1.4;
const RIPPLE_SPEED = 520;
const RIPPLE_LIFETIME = 2.4;
const RIPPLE_WIDTH = 46;
const INTRO_MS = 2000;
const POINTER_IDLE_MS = 3000;
const STILL_FRAME_SECONDS = 99;

function readPalette(canvas: HTMLCanvasElement): Palette {
  const styles = getComputedStyle(canvas);
  const readColour = (name: string) => styles.getPropertyValue(name).trim().split(" ").map(Number) as unknown as Rgb;

  return { rest: readColour("--wordmark-rest"), hot: readColour("--wordmark-hot") };
}

function mixColour({ rest, hot }: Palette, energy: number, alpha = 1) {
  const [red, green, blue] = rest.map((channel, index) => Math.round(channel + (hot[index] - channel) * energy));

  return `rgb(${red} ${green} ${blue} / ${alpha})`;
}

function splitIntoLines(name: string, width: number) {
  return width < NARROW_WIDTH ? name.split(" ") : [name];
}

function sampleCells(name: string, fontFamily: string, width: number, height: number) {
  const lines = splitIntoLines(name, width);
  const cellSize =
    lines.length > 1 ? Math.max(4, Math.round(width / 72)) : Math.min(Math.max(Math.round(width / 165), 5), 12);
  const sample = document.createElement("canvas");
  const context = sample.getContext("2d", { willReadFrequently: true });

  if (!context) {
    return { cells: [], cellSize };
  }

  context.fontStretch = "condensed";
  context.font = `800 100px ${fontFamily}`;
  const widest = Math.max(...lines.map((line) => context.measureText(line).width));
  const fontSize = Math.floor(((width - cellSize) / widest) * 100);

  sample.width = width;
  sample.height = height;
  context.fontStretch = "condensed";
  context.font = `800 ${fontSize}px ${fontFamily}`;
  context.textBaseline = "alphabetic";
  const capAscent = context.measureText(lines.join("")).actualBoundingBoxAscent;
  const lineGap = lines.length > 1 ? height * 0.07 : 0;
  const lineHeight = (height - cellSize - lineGap * (lines.length - 1)) / lines.length;
  const stretch = Math.min(lineHeight / capAscent, MAX_NAME_STRETCH);
  const verticalInset = (lineHeight - capAscent * stretch) / 2;

  lines.forEach((line, index) => {
    context.save();
    context.translate(
      (width - context.measureText(line).width) / 2,
      cellSize / 2 + index * (lineHeight + lineGap) + lineHeight - verticalInset,
    );
    context.scale(1, stretch);
    context.fillText(line, 0, 0);
    context.restore();
  });

  const pixels = context.getImageData(0, 0, width, height).data;
  const cells: Cell[] = [];

  for (let y = cellSize / 2; y < height; y += cellSize) {
    for (let x = cellSize / 2; x < width; x += cellSize) {
      const alpha = pixels[(Math.floor(y) * width + Math.floor(x)) * 4 + 3];

      cells.push({
        x,
        y,
        isLetter: alpha > LETTER_ALPHA_THRESHOLD,
        revealAt: Math.random() * 0.6 + (x / width) * 0.9,
        heat: 0,
      });
    }
  }

  return { cells, cellSize };
}

function measureRipples(cell: Cell, ripples: Ripple[], seconds: number) {
  let wave = 0;
  let pushX = 0;
  let pushY = 0;

  for (const ripple of ripples) {
    const age = seconds - ripple.startedAt;
    const offsetX = cell.x - ripple.x;
    const offsetY = cell.y - ripple.y;
    const distance = Math.hypot(offsetX, offsetY) || 1;
    const ringDistance = distance - age * RIPPLE_SPEED;

    if (Math.abs(ringDistance) > RIPPLE_WIDTH * 3) {
      continue;
    }

    const fade = (1 - age / RIPPLE_LIFETIME) ** 2;
    const crest = Math.exp(-(ringDistance * ringDistance) / (2 * RIPPLE_WIDTH * RIPPLE_WIDTH)) * fade;
    const swell = Math.cos((ringDistance / RIPPLE_WIDTH) * 1.6) * crest;

    wave += crest;
    pushX += (offsetX / distance) * swell * 7;
    pushY += (offsetY / distance) * swell * 7;
  }

  return { wave: Math.min(wave, 1), pushX, pushY };
}

export async function mountWordmark(canvas: HTMLCanvasElement, name: string) {
  const context = canvas.getContext("2d");
  const container = canvas.parentElement;

  if (!context || !container) {
    return () => {};
  }

  const fontFamily = getComputedStyle(canvas).fontFamily;
  await document.fonts.load(`800 100px ${fontFamily}`);

  const text = name.toUpperCase();
  const isReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pixelRatio = Math.min(window.devicePixelRatio, 2);
  const pointer = { x: 0, y: 0, isInside: false };
  const ripples: Ripple[] = [];
  const startTime = performance.now();
  let palette = readPalette(canvas);
  let cells: Cell[] = [];
  let cellSize = 8;
  let width = 0;
  let height = 0;
  let isVisible = false;
  let activeUntil = 0;
  let lastFrame = 0;
  let frameRequest = 0;

  function build() {
    width = container!.clientWidth;
    height = container!.clientHeight;

    if (!width || !height) {
      return;
    }

    ({ cells, cellSize } = sampleCells(text, fontFamily, width, height));
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    context!.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function draw(now: number) {
    const seconds = now / 1000;
    const frameTime = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
    const elapsed = isReducedMotion ? STILL_FRAME_SECONDS : (now - startTime) / 1000;
    const heatFade = Math.exp(-HEAT_FADE_PER_SECOND * frameTime);
    const glowRadius = cellSize * 16;
    const sweep = ((elapsed * 0.35) % 1.6) - 0.3;

    lastFrame = now;
    while (ripples.length && seconds - ripples[0].startedAt > RIPPLE_LIFETIME) {
      ripples.shift();
    }

    context!.clearRect(0, 0, width, height);

    for (const cell of cells) {
      const { wave, pushX, pushY } = ripples.length
        ? measureRipples(cell, ripples, seconds)
        : { wave: 0, pushX: 0, pushY: 0 };

      if (!cell.isLetter) {
        context!.fillStyle = mixColour(palette, wave, 0.06 + wave * 0.5);
        context!.fillRect(cell.x - 1 + pushX, cell.y - 1 + pushY, 2, 2);
        continue;
      }

      const shown = Math.min(Math.max((elapsed * 1.4 - cell.revealAt) * 3, 0), 1);

      if (shown === 0) {
        continue;
      }

      const near = pointer.isInside
        ? Math.max(0, 1 - Math.hypot(cell.x - pointer.x, cell.y - pointer.y) / glowRadius)
        : 0;
      cell.heat = Math.max(cell.heat * heatFade, near);
      const glint = isReducedMotion ? 0 : Math.max(0, 1 - Math.abs(cell.x / width - sweep) * 14) * 0.6;
      const energy = Math.min(1, cell.heat + glint + wave);
      const half = (cellSize * (0.56 + 0.36 * energy) * shown) / 2;
      const centerX = cell.x + pushX;
      const centerY = cell.y + pushY - cell.heat * cell.heat * 6;

      context!.fillStyle = mixColour(palette, energy > 0.02 ? energy : 0);
      context!.beginPath();
      context!.moveTo(centerX - half + half * 0.56, centerY - half);
      context!.lineTo(centerX + half, centerY - half);
      context!.lineTo(centerX + half, centerY + half);
      context!.lineTo(centerX - half, centerY + half);
      context!.closePath();
      context!.fill();
    }
  }

  function renderFrame(now: number) {
    frameRequest = 0;
    draw(now);

    if (isVisible && now < activeUntil) {
      frameRequest = requestAnimationFrame(renderFrame);
    }
  }

  function wake(durationMs: number) {
    activeUntil = Math.max(activeUntil, performance.now() + durationMs);

    if (isVisible && !frameRequest) {
      frameRequest = requestAnimationFrame(renderFrame);
    }
  }

  function readPointer(event: PointerEvent) {
    const bounds = canvas.getBoundingClientRect();

    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
  }

  const abort = new AbortController();
  const { signal } = abort;

  if (!isReducedMotion) {
    canvas.addEventListener(
      "pointermove",
      (event) => {
        readPointer(event);
        pointer.isInside = true;
        wake(POINTER_IDLE_MS);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointerleave",
      () => {
        pointer.isInside = false;
        wake(POINTER_IDLE_MS / 2);
      },
      { signal },
    );
    canvas.addEventListener(
      "pointerdown",
      (event) => {
        readPointer(event);
        ripples.push({ x: pointer.x, y: pointer.y, startedAt: performance.now() / 1000 });
        wake(RIPPLE_LIFETIME * 1000);
      },
      { signal },
    );
  }

  const resizeObserver = new ResizeObserver(() => {
    build();
    wake(0);
  });
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    wake(isReducedMotion ? 0 : INTRO_MS);
  });
  const themeObserver = new MutationObserver(() => {
    palette = readPalette(canvas);
    wake(0);
  });

  build();
  resizeObserver.observe(container);
  visibilityObserver.observe(canvas);
  themeObserver.observe(document.documentElement, { attributeFilter: ["data-theme"] });

  return () => {
    cancelAnimationFrame(frameRequest);
    abort.abort();
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    themeObserver.disconnect();
  };
}
