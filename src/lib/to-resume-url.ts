import type { SiteSetting } from "@/payload-types";

import { env } from "./env";

export function toResumeUrl(resume: SiteSetting["resume"]) {
  return typeof resume === "object" && resume?.url ? new URL(resume.url, env.siteOrigin).href : undefined;
}
