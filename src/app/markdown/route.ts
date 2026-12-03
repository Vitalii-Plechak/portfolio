import { getCaseStudies } from "@/features/case-studies/get-case-studies";
import { getPositions } from "@/features/experience/get-positions";
import { env } from "@/lib/env";
import { getHomePage } from "@/lib/get-home-page";
import { getSiteSettings } from "@/lib/get-site-settings";
import { toResumeUrl } from "@/lib/to-resume-url";

import { toHomeMarkdown } from "./markdown-pages";
import { markdownResponse } from "./markdown-response";

export async function GET() {
  const [homePage, { email, bookingUrl, resume, footer }, positions, caseStudies] = await Promise.all([
    getHomePage(),
    getSiteSettings(),
    getPositions(),
    getCaseStudies(),
  ]);

  return markdownResponse(
    toHomeMarkdown({
      origin: env.siteOrigin,
      homePage,
      settings: { email, bookingUrl, footer, resumeUrl: toResumeUrl(resume) },
      positions,
      caseStudies,
    }),
  );
}
