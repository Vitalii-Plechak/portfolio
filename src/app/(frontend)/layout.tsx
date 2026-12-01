import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";

import { SkipToContent } from "@/components/ui/skip-to-content";
import { Scrollbar } from "@/features/scrollbar/scrollbar";
import { SiteHeader } from "@/features/site-header/site-header";
import { FONT_VARIABLES } from "@/lib/fonts";
import { INITIAL_SECTION_ID } from "@/lib/sections";

import "./globals.css";

export const metadata: Metadata = {
  title: "Vitalii Plechak",
};

export default function FrontendLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-section={INITIAL_SECTION_ID}
      data-scroll-behavior="smooth"
      className={FONT_VARIABLES}
      suppressHydrationWarning
    >
      <body>
        <ThemeProvider attribute="data-theme" storageKey="theme">
          <SkipToContent href="#main" />
          <SiteHeader />
          <main id="main">{children}</main>
          <Scrollbar />
        </ThemeProvider>
      </body>
    </html>
  );
}
