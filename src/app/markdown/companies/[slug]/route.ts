import { getCompany } from "@/features/companies/get-company";
import { env } from "@/lib/env";

import { toCompanyMarkdown } from "../../markdown-pages";
import { markdownResponse, notFoundResponse } from "../../markdown-response";
import { toContentMarkdown } from "../../to-content-markdown";

export async function GET(_request: Request, { params }: RouteContext<"/markdown/companies/[slug]">) {
  const { slug } = await params;
  const company = await getCompany(slug);

  if (!company) {
    return notFoundResponse();
  }

  const contentMarkdown = await toContentMarkdown(company.content);

  return markdownResponse(toCompanyMarkdown({ ...company, contentMarkdown }, env.siteOrigin));
}
