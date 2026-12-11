import type { CompanyPageModel } from "@/features/companies/company-page-model";
import type { TimelineStop } from "@/features/experience/timeline-stops";
import { joinDetails } from "@/lib/join-details";
import { toPlainLine } from "@/lib/to-plain-line";
import type { HomePage, SiteSetting } from "@/payload-types";

type ContactSettings = Pick<SiteSetting, "email" | "bookingUrl" | "footer"> & { resumeUrl?: string };

type RichText = HomePage["hero"]["statement"];

type CaseStudyExcerpt = {
  slug?: string | null;
  title: RichText;
  excerpt: RichText;
};

type CaseStudyPageData = {
  title: RichText;
  company: string;
  companySlug?: string | null;
  industry?: string | null;
  role: string;
  period?: string;
  contentMarkdown: string;
};

const joinBlocks = (blocks: (string | false | null | undefined)[]) => `${blocks.filter(Boolean).join("\n\n")}\n`;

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
    ...positions.map(({ company, companySlug, role, period, excerpt }) =>
      [
        `### ${company}`,
        `${role}, ${period}`,
        excerpt,
        companySlug && `[More about ${company}](${origin}/companies/${companySlug})`,
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
    "## Case studies",
    caseStudiesTab.lede,
    ...caseStudies.map(
      (caseStudy) =>
        `### [${toPlainLine(caseStudy.title)}](${origin}/case-studies/${caseStudy.slug})\n\n${toPlainLine(caseStudy.excerpt)}`,
    ),
    "## Contact",
    contact.statement,
    toContactList(settings),
  ]);
}

export function toCompanyMarkdown(
  { company, role, period, contentMarkdown, caseStudies, projects }: CompanyPageModel & { contentMarkdown: string },
  origin: string,
) {
  return joinBlocks([
    `# ${company}`,
    `${role}, ${period}`,
    contentMarkdown,
    ...caseStudies.map((caseStudy) => `## [${toPlainLine(caseStudy.title)}](${origin}/case-studies/${caseStudy.slug})`),
    ...projects.map(
      ({ name, period: projectPeriod, industry, role: projectRole, workItems, stackTools, caseStudySlug }) =>
        [
          `## ${name}`,
          joinDetails([projectPeriod, industry, projectRole]),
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
  { title, company, companySlug, industry, role, period, contentMarkdown }: CaseStudyPageData,
  origin: string,
) {
  return joinBlocks([
    `# ${toPlainLine(title)}`,
    joinDetails([company, industry, period, role]),
    contentMarkdown,
    companySlug && `[Back to ${company}](${origin}/companies/${companySlug})`,
  ]);
}
