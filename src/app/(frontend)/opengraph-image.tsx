import { readFile } from "node:fs/promises";
import { ImageResponse } from "next/og";
import { join } from "node:path";

import { BRAND_MARK_IMAGE_GROUND, BrandMarkImage } from "@/components/ui/brand-mark-image";
import { getSiteIdentity } from "@/lib/get-site-identity";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Name and role";

const NAME_COLOR = "#e0f354";
const ROLE_COLOR = "#f0efea";

const loadFont = (fileName: string) => readFile(join(process.cwd(), "src/lib/fonts", fileName));

export default async function OpenGraphImage() {
  const [{ fullName, role }, nameFont, roleFont] = await Promise.all([
    getSiteIdentity(),
    loadFont("bricolage-grotesque-extrabold-condensed.ttf"),
    loadFont("cormorant-garamond-medium-italic.ttf"),
  ]);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 80,
        background: BRAND_MARK_IMAGE_GROUND,
      }}
    >
      <BrandMarkImage height={120} />
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            fontFamily: "Bricolage",
            fontSize: 168,
            lineHeight: 0.9,
            color: NAME_COLOR,
            textTransform: "uppercase",
          }}
        >
          {fullName}
        </div>
        <div style={{ fontFamily: "Cormorant", fontSize: 72, lineHeight: 1, color: ROLE_COLOR, fontStyle: "italic" }}>
          {role}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Bricolage", data: nameFont, weight: 800, style: "normal" },
        { name: "Cormorant", data: roleFont, weight: 500, style: "italic" },
      ],
    },
  );
}
