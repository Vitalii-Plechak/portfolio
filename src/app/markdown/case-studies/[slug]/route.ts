import { convertLexicalToMarkdown, editorConfigFactory } from "@payloadcms/richtext-lexical";

import { getCaseStudy } from "@/features/case-studies/get-case-study";
import { env } from "@/lib/env";
import { getPayloadClient } from "@/lib/payload-client";
import { caseStudyContentEditor } from "@/payload/case-study-content-editor";

import { toCaseStudyMarkdown } from "../../markdown-pages";
import { markdownResponse, notFoundResponse } from "../../markdown-response";

export async function GET(_request: Request, { params }: RouteContext<"/markdown/case-studies/[slug]">) {
  const { slug } = await params;
  const caseStudy = await getCaseStudy(slug);

  if (!caseStudy) {
    return notFoundResponse();
  }

  const { config } = await getPayloadClient();
  const editorConfig = await editorConfigFactory.fromEditor({ config, editor: caseStudyContentEditor });
  const contentMarkdown = convertLexicalToMarkdown({ data: caseStudy.content, editorConfig });

  return markdownResponse(toCaseStudyMarkdown({ ...caseStudy, contentMarkdown }, env.siteOrigin));
}
