import { getCaseStudies } from "@/features/case-studies/get-case-studies";
import { getCompanyLinks } from "@/features/companies/get-company";
import { env } from "@/lib/env";
import { getHomePage } from "@/lib/get-home-page";
import { getSiteSettings } from "@/lib/get-site-settings";
import { toPlainLine } from "@/lib/to-plain-line";
import { toResumeUrl } from "@/lib/to-resume-url";

export async function GET() {
  const [{ hero }, { email, bookingUrl, resume, footer, seo }, companies, caseStudies] = await Promise.all([
    getHomePage(),
    getSiteSettings(),
    getCompanyLinks(),
    getCaseStudies(),
  ]);
  const fullName = `${hero.firstName} ${hero.lastName}`;
  const role = toPlainLine(hero.role);
  const resumeUrl = toResumeUrl(resume);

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
    `- [Home as markdown](${env.siteOrigin}/index.md)`,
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
