import { ImageResponse } from "next/og";

import { BRAND_MARK_IMAGE_GROUND, BrandMarkImage } from "@/components/ui/brand-mark-image";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        background: BRAND_MARK_IMAGE_GROUND,
        borderRadius: 14,
      }}
    >
      <BrandMarkImage height={38} />
    </div>,
    size,
  );
}
