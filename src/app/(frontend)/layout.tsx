import type { Metadata } from "next";

import { FONT_VARIABLES } from "@/lib/fonts";
import { INITIAL_SECTION_ID } from "@/lib/sections";

import "./globals.css";

export const metadata: Metadata = {
  title: "Vitalii Plechak",
};

export default function FrontendLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-section={INITIAL_SECTION_ID} className={FONT_VARIABLES}>
      <body>{children}</body>
    </html>
  );
}
