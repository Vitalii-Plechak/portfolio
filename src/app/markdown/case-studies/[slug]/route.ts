import { getCaseStudy } from "@/features/case-studies/get-case-study";
import { env } from "@/lib/env";

import { toCaseStudyMarkdown } from "../../markdown-pages";
import { markdownResponse, notFoundResponse } from "../../markdown-response";
import { toContentMarkdown } from "../../to-content-markdown";

export async function GET(_request: Request, { params }: RouteContext<"/markdown/case-studies/[slug]">) {
  const { slug } = await params;
  const caseStudy = await getCaseStudy(slug);

  if (!caseStudy) {
    return notFoundResponse();
  }

  const contentMarkdown = await toContentMarkdown(caseStudy.content);

  return markdownResponse(toCaseStudyMarkdown({ ...caseStudy, contentMarkdown }, env.siteOrigin));
}
