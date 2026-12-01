import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";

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
          <a
            href="#main"
            className="fixed inset-x-0 top-0 z-100 -translate-y-full bg-ink px-3.5 py-2.5 text-center text-ground
              transition-transform duration-300 ease-out focus:translate-y-0 motion-reduce:transition-none"
          >
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <Scrollbar />
        </ThemeProvider>
      </body>
    </html>
  );
}
