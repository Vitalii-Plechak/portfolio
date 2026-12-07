import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";

import { SkipToContent } from "@/components/ui/skip-to-content";
import { NightSky } from "@/features/night-sky/night-sky";
import { Scrollbar } from "@/features/scrollbar/scrollbar";
import { SectionNavigation } from "@/features/section-navigation/section-navigation";
import { SiteFooter } from "@/features/site-footer/site-footer";
import { SiteHeader } from "@/features/site-header/site-header";
import { env } from "@/lib/env";
import { FONT_VARIABLES } from "@/lib/fonts";
import { getSiteIdentity } from "@/lib/get-site-identity";
import { getSiteSettings } from "@/lib/get-site-settings";
import { INITIAL_SECTION_ID } from "@/lib/sections";

import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const [{ seo }, { fullName, role }] = await Promise.all([getSiteSettings(), getSiteIdentity()]);

  return {
    metadataBase: new URL(env.siteOrigin),
    title: { default: `${fullName} | ${role}`, template: `%s | ${fullName}` },
    description: seo.description,
    openGraph: { siteName: fullName, type: "website" },
    twitter: { card: "summary_large_image" },
  };
}

export default function FrontendLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-section={INITIAL_SECTION_ID}
      data-scroll-behavior="smooth"
      className={FONT_VARIABLES}
      suppressHydrationWarning
    >
      <head>
        {env.webMcpOriginTrialToken && <meta httpEquiv="origin-trial" content={env.webMcpOriginTrialToken} />}
      </head>
      <body>
        <ThemeProvider attribute="data-theme" storageKey="theme">
          <SkipToContent href="#main" />
          <NightSky />
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <SectionNavigation />
          <Scrollbar />
          {/* Fills the band above the layout viewport, where iOS Safari shows scrolled content. */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 -top-6 z-38 h-6 bg-ground transition-colors duration-700
              ease-standard not-supports-[-webkit-touch-callout:none]:hidden in-data-theme-switching:transition-none
              motion-reduce:transition-none"
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
