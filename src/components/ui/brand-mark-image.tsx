import { BRAND_MARK_BOX, FOLD_EDGE_PATH, FOLD_PATH, MONOGRAM_PATH } from "./brand-mark";

export const BRAND_MARK_IMAGE_GROUND = "#1f5f4a";

export function BrandMarkImage({ height }: { height: number }) {
  const { x, y, width, height: boxHeight } = BRAND_MARK_BOX;

  return (
    <svg
      viewBox={`${x} ${y} ${width} ${boxHeight}`}
      width={(height * width) / boxHeight}
      height={height}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="monogram" gradientUnits="userSpaceOnUse" x1="0" y1="183" x2="0" y2="749">
          <stop offset="0" stopColor="#ecebe6" />
          <stop offset="1" stopColor="#b5bcb8" />
        </linearGradient>
        <linearGradient id="fold" gradientUnits="userSpaceOnUse" x1="0" y1="280" x2="0" y2="440">
          <stop offset="0" stopColor="#3f8a6c" />
          <stop offset="1" stopColor="#9ad8bd" />
        </linearGradient>
      </defs>
      <path fill="url(#fold)" d={FOLD_PATH} />
      <path fill="url(#fold)" d={FOLD_EDGE_PATH} />
      <path fill="url(#monogram)" fillRule="evenodd" d={MONOGRAM_PATH} />
    </svg>
  );
}
