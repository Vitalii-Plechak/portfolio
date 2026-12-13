import { NodeFormat, type DefaultTypedEditorState } from "@payloadcms/richtext-lexical";
import type { Payload } from "payload";

import type { HighlightColorKey } from "@/lib/highlight-colors";
import { env } from "@/lib/env";
import { getPayloadClient } from "@/lib/payload-client";

const SEED_CONTEXT = { disableRevalidate: true };

type Segment = [text: string, format: number, highlight?: HighlightColorKey];

function richTextParagraphs(...paragraphs: Segment[][]): DefaultTypedEditorState {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: paragraphs.map((segments) => ({
        type: "paragraph",
        format: "",
        indent: 0,
        version: 1,
        direction: "ltr",
        textFormat: 0,
        textStyle: "",
        children: segments.map(([text, format, highlight]) => ({
          type: "text" as const,
          text,
          format,
          detail: 0,
          mode: "normal" as const,
          style: "",
          version: 1,
          ...(highlight && { $: { highlight } }),
        })),
      })),
    },
  };
}

function richTextLine(...segments: Segment[]) {
  return richTextParagraphs(segments);
}

function textNode(text: string) {
  return { type: "text" as const, text, format: 0, detail: 0, mode: "normal" as const, style: "", version: 1 };
}

function blockNode<Type extends string>(type: Type, text: string, extra: object = {}) {
  return {
    type,
    format: "" as const,
    indent: 0,
    version: 1,
    direction: "ltr" as const,
    children: [textNode(text)],
    ...extra,
  };
}

function caseStudyContent(sections: [heading: string, ...paragraphs: string[]][], listItems: string[]) {
  const sectionNodes = sections.flatMap(([heading, ...paragraphs]) => [
    blockNode("heading", heading, { tag: "h2" }),
    ...paragraphs.map((paragraph) => blockNode("paragraph", paragraph, { textFormat: 0, textStyle: "" })),
  ]);
  const list = {
    type: "list",
    listType: "bullet",
    tag: "ul",
    start: 1,
    format: "" as const,
    indent: 0,
    version: 1,
    direction: "ltr" as const,
    children: listItems.map((item, index) => blockNode("listitem", item, { value: index + 1 })),
  };

  return {
    root: {
      type: "root",
      format: "" as const,
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: [...sectionNodes, list],
    },
  } as DefaultTypedEditorState;
}

const STANDARDS = [
  {
    name: "Lorem ipsum",
    summary: "Dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
  },
  { name: "Dolor sit", summary: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip." },
  {
    name: "Amet consectetur",
    summary: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat.",
  },
  {
    name: "Adipiscing elit",
    summary: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt.",
  },
];

const TOOL_GROUPS = [
  { name: "Front end", tools: ["TypeScript", "React", "Next.js", "Tailwind CSS"] },
  { name: "Back end", tools: ["Node.js", "PHP", "Adobe Commerce", "PostgreSQL"] },
  { name: "Infrastructure", tools: ["Docker", "Kubernetes", "Terraform", "Azure"] },
  { name: "Delivery", tools: ["GitHub Actions", "Argo CD", "Datadog"] },
];

async function seedStackToolId(payload: Payload, name: string) {
  const { docs } = await payload.find({
    collection: "stack-tools",
    where: { name: { equals: name } },
    limit: 1,
    pagination: false,
    context: SEED_CONTEXT,
  });

  if (docs[0]) {
    return docs[0].id;
  }

  const created = await payload.create({ collection: "stack-tools", data: { name }, context: SEED_CONTEXT });
  return created.id;
}

async function seedToolGroups(payload: Payload) {
  const toolGroups = [];

  for (const { name, tools } of TOOL_GROUPS) {
    const stackTools = [];

    for (const tool of tools) {
      stackTools.push(await seedStackToolId(payload, tool));
    }

    toolGroups.push({ name, stackTools });
  }

  return toolGroups;
}

const POSITIONS = [
  {
    company: "Fabrikam Studio",
    role: "Amet consectetur developer",
    startDate: "2016-05-01T00:00:00.000Z",
    endDate: "2018-02-01T00:00:00.000Z",
    excerpt: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo.",
    projects: [],
  },
  {
    company: "Northwind Systems",
    role: "Lorem ipsum developer",
    startDate: "2018-03-01T00:00:00.000Z",
    endDate: "2021-06-01T00:00:00.000Z",
    excerpt: "Dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
    projects: [
      {
        name: "Project Alpha",
        startDate: "2018-04-01T00:00:00.000Z",
        endDate: "2019-09-01T00:00:00.000Z",
        industry: "Retail",
        role: "Developer",
        workItems: ["Ut enim ad minim veniam.", "Quis nostrud exercitation ullamco.", "Laboris nisi ut aliquip."],
        tools: ["PHP", "PostgreSQL"],
      },
    ],
  },
  {
    company: "Contoso Labs",
    role: "Dolor sit lead developer",
    startDate: "2021-07-01T00:00:00.000Z",
    excerpt: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat.",
    projects: [
      {
        name: "Project Beta",
        startDate: "2021-08-01T00:00:00.000Z",
        industry: "Finance",
        role: "Lead developer",
        workItems: ["Excepteur sint occaecat cupidatat.", "Non proident, sunt in culpa."],
        tools: ["TypeScript", "React", "Next.js"],
      },
      {
        name: "Project Gamma",
        startDate: "2022-10-01T00:00:00.000Z",
        industry: "Logistics",
        role: "Lead developer",
        workItems: ["Sunt in culpa qui officia.", "Deserunt mollit anim id est laborum."],
        tools: ["Docker", "Kubernetes"],
      },
    ],
  },
  {
    company: "Tailspin Digital",
    role: "Adipiscing elit architect",
    startDate: "2023-09-01T00:00:00.000Z",
    excerpt: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim.",
    projects: [],
  },
];

const CASE_STUDIES = [
  {
    projectName: "Project Alpha",
    title: richTextLine(["Lorem ipsum case study ", 0], ["without a minute of downtime", NodeFormat.IS_BOLD]),
    excerpt: richTextParagraphs(
      [
        ["A retail group", NodeFormat.IS_BOLD],
        [" sed ut perspiciatis unde omnis iste natus error sit voluptatem.", 0],
      ],
      [
        ["The hard part", NodeFormat.IS_BOLD],
        [" was accusantium doloremque laudantium, totam rem aperiam.", 0],
      ],
      [
        ["Both systems run", NodeFormat.IS_BOLD],
        [" today, eaque ipsa quae ab illo inventore veritatis.", 0],
      ],
    ),
    content: caseStudyContent(
      [
        ["The starting point", "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit."],
        ["What went live", "Sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt."],
      ],
      ["Neque porro quisquam est.", "Qui dolorem ipsum quia dolor sit amet.", "Consectetur, adipisci velit."],
    ),
  },
  {
    projectName: "Project Gamma",
    title: richTextLine(["Dolor sit case study ", 0], ["on a single release", NodeFormat.IS_BOLD]),
    excerpt: richTextParagraphs(
      [
        ["A logistics firm", NodeFormat.IS_BOLD],
        [" neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.", 0],
      ],
      [
        ["The hard part", NodeFormat.IS_BOLD],
        [" was consectetur, adipisci velit, sed quia non numquam eius modi.", 0],
      ],
      [
        ["The release shipped", NodeFormat.IS_BOLD],
        [" tempora incidunt ut labore et dolore magnam aliquam quaerat.", 0],
      ],
    ),
    content: caseStudyContent(
      [
        ["The starting point", "Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit."],
        ["What went live", "Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil."],
      ],
      ["Laboriosam, nisi ut aliquid.", "Ex ea commodi consequatur.", "Quo voluptas nulla pariatur."],
    ),
  },
  {
    company: "Tailspin Digital",
    title: richTextLine(["Amet elit case study ", 0], ["across the whole platform", NodeFormat.IS_BOLD]),
    excerpt: richTextParagraphs(
      [
        ["A media group", NodeFormat.IS_BOLD],
        [" at vero eos et accusamus et iusto odio dignissimos ducimus.", 0],
      ],
      [
        ["The hard part", NodeFormat.IS_BOLD],
        [" was blanditiis praesentium voluptatum deleniti atque corrupti.", 0],
      ],
      [
        ["The platform runs", NodeFormat.IS_BOLD],
        [" today, quos dolores et quas molestias excepturi sint.", 0],
      ],
    ),
    content: caseStudyContent(
      [
        ["The starting point", "Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit."],
        ["What went live", "Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus."],
      ],
      ["Itaque earum rerum hic tenetur.", "A sapiente delectus.", "Ut aut reiciendis voluptatibus."],
    ),
  },
];

async function deleteAll(payload: Payload, collection: "case-studies" | "projects" | "positions") {
  await payload.delete({ collection, where: { id: { exists: true } }, context: SEED_CONTEXT });
}

async function seedPositions(payload: Payload) {
  await deleteAll(payload, "case-studies");
  await deleteAll(payload, "projects");
  await deleteAll(payload, "positions");

  const positionIdsByCompany = new Map<string, number>();
  const projectsByName = new Map<string, { id: number; position: number }>();

  for (const { projects, ...positionData } of POSITIONS) {
    const position = await payload.create({ collection: "positions", data: positionData, context: SEED_CONTEXT });
    positionIdsByCompany.set(position.company, position.id);

    for (const { workItems, tools, ...projectData } of projects) {
      const project = await payload.create({
        collection: "projects",
        context: SEED_CONTEXT,
        data: {
          ...projectData,
          position: position.id,
          workItems: workItems.map((text) => ({ text })),
          stackTools: await Promise.all(tools.map((tool) => seedStackToolId(payload, tool))),
        },
      });
      projectsByName.set(project.name, { id: project.id, position: position.id });
    }
  }

  for (const { company, projectName, ...caseStudyData } of CASE_STUDIES) {
    const project = projectName ? projectsByName.get(projectName)! : undefined;

    await payload.create({
      collection: "case-studies",
      data: {
        ...caseStudyData,
        position: project?.position ?? positionIdsByCompany.get(company!)!,
        project: project?.id,
      },
      context: SEED_CONTEXT,
    });
  }
}

const LOCAL_DATABASE_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

function assertLocalDatabase() {
  const { hostname } = new URL(env.databaseUrl);
  if (!LOCAL_DATABASE_HOSTS.includes(hostname)) {
    throw new Error(`Seed refused: DATABASE_URL points to "${hostname}", which is not a local database.`);
  }
}

export async function seed(payload: Payload) {
  const toolGroups = await seedToolGroups(payload);
  await seedPositions(payload);

  await payload.updateGlobal({
    slug: "site-settings",
    context: SEED_CONTEXT,
    data: {
      email: "hello@example.com",
      bookingUrl: "https://example.com/book-a-call",
      footer: {
        fullName: "Lorem Ipsum",
        pitch: "Lorem ipsum dolor sit amet. Let's plan the next one.",
        githubUrl: "https://example.com/github",
        linkedinUrl: "https://example.com/linkedin",
        sourceUrl: "https://example.com/source",
      },
      seo: {
        description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt.",
      },
    },
  });

  await payload.updateGlobal({
    slug: "home-page",
    context: SEED_CONTEXT,
    data: {
      hero: {
        firstName: "Lorem",
        lastName: "Ipsum",
        role: richTextLine(["Dolor ", 0], ["sit", NodeFormat.IS_BOLD], [" amet", 0]),
        statement: richTextLine(
          ["Consectetur ", 0],
          ["adipiscing", NodeFormat.IS_BOLD, "mandarin"],
          [" ", 0],
          ["elit", NodeFormat.IS_STRIKETHROUGH],
          [", ", 0],
          ["sed do eiusmod tempor", NodeFormat.IS_UNDERLINE],
          [" ", 0],
          ["incididunt", 0, "glacier"],
          [" ", 0],
          ["ut", NodeFormat.IS_ITALIC],
          [" ", 0],
          ["labore", NodeFormat.IS_UNDERLINE],
          [".", 0],
        ),
      },
      skills: {
        title: richTextLine(["Lorem ipsum dolor sit", 0], ["amet elit.", NodeFormat.IS_BOLD]),
        standards: STANDARDS,
        toolsIntro: "And this is what I pack for it.",
        toolGroups,
      },
      experience: {
        title: richTextLine(["Lorem ipsum,", 0], ["dolor sit.", NodeFormat.IS_BOLD]),
        endTitle: "Consectetur adipiscing.",
        endText: "Sed do eiusmod tempor incididunt, ut labore et dolore magna aliqua.",
      },
      caseStudies: {
        title: richTextLine(["Lorem ipsum stays unnamed.", 0], ["The work doesn't.", NodeFormat.IS_BOLD]),
        lede: "Dolor sit amet, consectetur adipiscing elit. Each case study names the industry, the hard part, and the result.",
        finishedProjectCount: "30+",
        countNote: richTextLine(
          ["Finished projects. The names stay ", 0],
          ["behind the privacy wall.", NodeFormat.IS_BOLD],
        ),
      },
      contact: {
        title: richTextLine(["Lorem ipsum dolor sit", 0], ["amet elit?", NodeFormat.IS_BOLD]),
        statement: "Dolor sit amet, consectetur adipiscing elit. A short call is the fastest way to see if we fit.",
      },
    },
  });
}

if (process.env.npm_lifecycle_event === "seed") {
  assertLocalDatabase();
  const payload = await getPayloadClient();
  await seed(payload);
  await payload.destroy();
}
