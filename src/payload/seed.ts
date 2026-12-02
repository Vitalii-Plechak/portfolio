import { NodeFormat, type DefaultTypedEditorState } from "@payloadcms/richtext-lexical";
import type { Payload } from "payload";

import type { HighlightColorKey } from "@/lib/highlight-colors";
import { getPayloadClient } from "@/lib/payload-client";

const SEED_CONTEXT = { disableRevalidate: true };

function richTextLine(
  ...segments: [text: string, format: number, highlight?: HighlightColorKey][]
): DefaultTypedEditorState {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: [
        {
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
        },
      ],
    },
  };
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
    summary: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo.",
    projects: [],
  },
  {
    company: "Northwind Systems",
    role: "Lorem ipsum developer",
    startDate: "2018-03-01T00:00:00.000Z",
    endDate: "2021-06-01T00:00:00.000Z",
    summary: "Dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.",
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
    summary: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat.",
    projects: [
      {
        name: "Project Beta",
        startDate: "2021-08-01T00:00:00.000Z",
        industry: "Finance",
        role: "Lead developer",
        workItems: ["Excepteur sint occaecat cupidatat.", "Non proident, sunt in culpa."],
        tools: ["TypeScript", "React", "Next.js"],
      },
    ],
  },
  {
    company: "Tailspin Digital",
    role: "Adipiscing elit architect",
    startDate: "2023-09-01T00:00:00.000Z",
    summary: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim.",
    projects: [],
  },
];

const CASE_STUDY = {
  title: "Lorem ipsum case study",
  excerpt: "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque.",
  content: richTextLine(["Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit.", 0]),
};

async function deleteAll(payload: Payload, collection: "case-studies" | "projects" | "positions") {
  await payload.delete({ collection, where: { id: { exists: true } }, context: SEED_CONTEXT });
}

async function seedPositions(payload: Payload) {
  await deleteAll(payload, "case-studies");
  await deleteAll(payload, "projects");
  await deleteAll(payload, "positions");

  let firstProjectId: number | undefined;

  for (const { projects, ...positionData } of POSITIONS) {
    const position = await payload.create({ collection: "positions", data: positionData, context: SEED_CONTEXT });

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
      firstProjectId ??= project.id;
    }
  }

  await payload.create({
    collection: "case-studies",
    data: { ...CASE_STUDY, project: firstProjectId! },
    context: SEED_CONTEXT,
  });
}

export async function seed(payload: Payload) {
  const toolGroups = await seedToolGroups(payload);
  await seedPositions(payload);

  await payload.updateGlobal({
    slug: "site-settings",
    context: SEED_CONTEXT,
    data: { email: "hello@example.com", bookingUrl: "https://example.com/book-a-call" },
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
        titleLead: "Lorem ipsum dolor sit",
        titleEmphasis: "amet elit.",
        standards: STANDARDS,
        toolsIntro: "And this is what I pack for it.",
        toolGroups,
      },
      experience: {
        titleLead: "Lorem ipsum,",
        titleEmphasis: "dolor sit.",
        endTitle: "Consectetur adipiscing.",
        endText: "Sed do eiusmod tempor incididunt, ut labore et dolore magna aliqua.",
      },
    },
  });
}

if (process.env.npm_lifecycle_event === "seed") {
  const payload = await getPayloadClient();
  await seed(payload);
  await payload.destroy();
}
