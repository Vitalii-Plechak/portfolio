import { convertLexicalToPlaintext } from "@payloadcms/richtext-lexical/plaintext";

import { getCaseStudies } from "@/features/case-studies/get-case-studies";
import { getCompanyLinks } from "@/features/companies/get-company";
import { env } from "@/lib/env";
import { getHomePage } from "@/lib/get-home-page";
import { getSiteSettings } from "@/lib/get-site-settings";

const toPlainLine = (data: Parameters<typeof convertLexicalToPlaintext>[0]["data"]) =>
  convertLexicalToPlaintext({ data }).replace(/\s+/g, " ").trim();

export async function GET() {
  const [{ hero }, { email, bookingUrl, resume, footer, seo }, companies, caseStudies] = await Promise.all([
    getHomePage(),
    getSiteSettings(),
    getCompanyLinks(),
    getCaseStudies(),
  ]);
  const fullName = `${hero.firstName} ${hero.lastName}`;
  const role = toPlainLine(hero.role);
  const resumeUrl = typeof resume === "object" && resume?.url ? new URL(resume.url, env.siteOrigin).href : undefined;

  const lines = [
    `# ${fullName}`,
    "",
    `> ${seo.description}`,
    "",
    toPlainLine(hero.statement),
    "",
    "## Pages",
    "",
    `- [Home](${env.siteOrigin}): ${fullName}, ${role}`,
    "",
    "## Companies",
    "",
    ...companies.map(
      ({ slug, company, role: positionRole, period }) =>
        `- [${company}](${env.siteOrigin}/companies/${slug}): ${positionRole}, ${period}`,
    ),
    "",
    "## Case studies",
    "",
    ...caseStudies.map(
      ({ slug, title, titleHighlight, excerpt }) =>
        `- [${[title, titleHighlight].filter(Boolean).join(" ")}](${env.siteOrigin}/case-studies/${slug}): ${toPlainLine(excerpt)}`,
    ),
    "",
    "## Contact",
    "",
    `- [Book a call](${bookingUrl})`,
    `- [Email](mailto:${email})`,
    ...(resumeUrl ? [`- [Resume](${resumeUrl})`] : []),
    `- [GitHub](${footer.githubUrl})`,
    `- [LinkedIn](${footer.linkedinUrl})`,
    "",
  ];

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
