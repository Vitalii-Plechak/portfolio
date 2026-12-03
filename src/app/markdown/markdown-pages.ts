import type { CompanyPageModel } from "@/features/companies/company-page-model";
import type { TimelineStop } from "@/features/experience/timeline-stops";
import { formatPeriod } from "@/lib/format-period";
import { toPlainLine } from "@/lib/to-plain-line";
import type { HomePage, SiteSetting } from "@/payload-types";

type ContactSettings = Pick<SiteSetting, "email" | "bookingUrl" | "footer"> & { resumeUrl?: string };

type CaseStudyExcerpt = {
  slug?: string | null;
  title: string;
  titleHighlight?: string | null;
  excerpt: HomePage["hero"]["statement"];
};

type CaseStudyPageData = {
  title: string;
  titleHighlight?: string | null;
  company: string;
  companySlug?: string | null;
  industry: string;
  role: string;
  startDate: string;
  endDate?: string | null;
  contentMarkdown: string;
};

const joinBlocks = (blocks: (string | false | null | undefined)[]) => `${blocks.filter(Boolean).join("\n\n")}\n`;

const toTitle = ({ title, titleHighlight }: { title: string; titleHighlight?: string | null }) =>
  [title, titleHighlight].filter(Boolean).join(" ");

function toContactList({ email, bookingUrl, footer, resumeUrl }: ContactSettings) {
  return [
    `- [Book a call](${bookingUrl})`,
    `- [Email](mailto:${email})`,
    resumeUrl && `- [Resume](${resumeUrl})`,
    `- [GitHub](${footer.githubUrl})`,
    `- [LinkedIn](${footer.linkedinUrl})`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function toHomeMarkdown({
  origin,
  homePage: { hero, skills, caseStudies: caseStudiesTab, contact },
  settings,
  positions,
  caseStudies,
}: {
  origin: string;
  homePage: HomePage;
  settings: ContactSettings;
  positions: TimelineStop[];
  caseStudies: CaseStudyExcerpt[];
}) {
  return joinBlocks([
    `# ${hero.firstName} ${hero.lastName}`,
    toPlainLine(hero.role),
    toPlainLine(hero.statement),
    "## Skills",
    skills.standards.map(({ name, summary }) => `- **${name}**: ${summary}`).join("\n"),
    skills.toolsIntro,
    skills.toolGroups
      .map(({ name, stackTools }) => {
        const toolNames = stackTools.flatMap((tool) => (typeof tool === "object" ? [tool.name] : []));

        return `- **${name}**: ${toolNames.join(", ")}`;
      })
      .join("\n"),
    "## Experience",
    ...positions.map(({ company, companySlug, role, period, summary }) =>
      [
        `### ${company}`,
        `${role}, ${period}`,
        summary,
        companySlug && `[Projects at ${company}](${origin}/companies/${companySlug})`,
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
    "## Case studies",
    caseStudiesTab.lede,
    ...caseStudies.map(
      (caseStudy) =>
        `### [${toTitle(caseStudy)}](${origin}/case-studies/${caseStudy.slug})\n\n${toPlainLine(caseStudy.excerpt)}`,
    ),
    "## Contact",
    contact.statement,
    toContactList(settings),
  ]);
}

export function toCompanyMarkdown({ company, role, period, summary, projects }: CompanyPageModel, origin: string) {
  return joinBlocks([
    `# ${company}`,
    `${role}, ${period}`,
    summary,
    ...projects.map(
      ({ name, period: projectPeriod, industry, role: projectRole, workItems, stackTools, caseStudySlug }) =>
        [
          `## ${name}`,
          `${projectPeriod} · ${industry} · ${projectRole}`,
          workItems.map((item) => `- ${item}`).join("\n"),
          stackTools.length > 0 && `Stack: ${stackTools.join(", ")}`,
          caseStudySlug && `[Read the case study](${origin}/case-studies/${caseStudySlug})`,
        ]
          .filter(Boolean)
          .join("\n\n"),
    ),
  ]);
}

export function toCaseStudyMarkdown(
  {
    title,
    titleHighlight,
    company,
    companySlug,
    industry,
    role,
    startDate,
    endDate,
    contentMarkdown,
  }: CaseStudyPageData,
  origin: string,
) {
  return joinBlocks([
    `# ${toTitle({ title, titleHighlight })}`,
    `${company} · ${industry} · ${formatPeriod(startDate, endDate)} · ${role}`,
    contentMarkdown,
    companySlug && `[Back to ${company}](${origin}/companies/${companySlug})`,
  ]);
}
