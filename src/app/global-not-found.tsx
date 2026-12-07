import { ThemeProvider } from "next-themes";

import { NotFoundContent } from "@/components/ui/not-found-content";
import { SkipToContent } from "@/components/ui/skip-to-content";
import { HeroBackdrop } from "@/features/hero/hero-backdrop";
import { HomePalette } from "@/features/home-palette/home-palette";
import { SiteFooter } from "@/features/site-footer/site-footer";
import { SiteHeader } from "@/features/site-header/site-header";
import { FONT_VARIABLES } from "@/lib/fonts";

import "./(frontend)/globals.css";

export default function GlobalNotFound() {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={FONT_VARIABLES} suppressHydrationWarning>
      <head>
        <title>Page not found</title>
      </head>
      <body>
        <ThemeProvider attribute="data-theme" storageKey="theme">
          <SkipToContent href="#main" />
          <SiteHeader />
          <main id="main">
            <div className="relative">
              <HomePalette />
              <HeroBackdrop />
              <NotFoundContent />
            </div>
          </main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
