import { ImageResponse } from "next/og";

import { BRAND_MARK_IMAGE_GROUND, BrandMarkImage } from "@/components/ui/brand-mark-image";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: BRAND_MARK_IMAGE_GROUND,
      }}
    >
      <BrandMarkImage height={100} />
    </div>,
    size,
  );
}
