import { getCompany } from "@/features/companies/get-company";
import { env } from "@/lib/env";

import { toCompanyMarkdown } from "../../markdown-pages";
import { markdownResponse, notFoundResponse } from "../../markdown-response";

export async function GET(_request: Request, { params }: RouteContext<"/markdown/companies/[slug]">) {
  const { slug } = await params;
  const company = await getCompany(slug);

  return company ? markdownResponse(toCompanyMarkdown(company, env.siteOrigin)) : notFoundResponse();
}
