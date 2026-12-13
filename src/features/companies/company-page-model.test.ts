import { describe, expect, it } from "vitest";

import { toCompanyPageModel } from "./company-page-model";

function createProject(id: number, startDate: string | null, caseStudySlug?: string) {
  return {
    id,
    name: `Project ${id}`,
    startDate,
    endDate: null as string | null,
    industry: "Retail",
    role: "Developer",
    workItems: [{ id: `item-${id}`, text: `Work ${id}` }],
    stackTools: [{ id: 1, name: "PHP" }],
    caseStudy: { docs: caseStudySlug ? [{ id: id * 10, slug: caseStudySlug }] : [] },
  };
}

const CONTENT = {
  root: {
    type: "root",
    children: [{ type: "paragraph", version: 1, children: [{ type: "text", text: "Built the shop", version: 1 }] }],
    direction: null,
    format: "" as const,
    indent: 0,
    version: 1,
  },
};

function createPosition({
  projects = [],
  content = null,
  caseStudies = [],
}: {
  projects?: ReturnType<typeof createProject>[];
  content?: typeof CONTENT | null;
  caseStudies?: { slug: string; title: typeof CONTENT }[];
}) {
  return {
    id: 1,
    company: "Northwind Systems",
    slug: "northwind-systems",
    role: "Lead developer",
    excerpt: "Excerpt",
    content,
    startDate: "2018-03-01T00:00:00.000Z",
    endDate: "2021-06-01T00:00:00.000Z",
    projects: { docs: projects },
    caseStudies: { docs: caseStudies },
  };
}

describe("toCompanyPageModel", () => {
  it("gives the content of a position with content only", () => {
    const model = toCompanyPageModel(createPosition({ content: CONTENT }));

    expect(model.content).toEqual(CONTENT);
    expect(model.projects).toEqual([]);
  });

  it("gives the case studies without a project", () => {
    const caseStudy = { slug: "study-1", title: CONTENT };
    const model = toCompanyPageModel(createPosition({ caseStudies: [caseStudy] }));

    expect(model.caseStudies).toEqual([caseStudy]);
  });

  it("sorts the projects newest first", () => {
    const model = toCompanyPageModel(
      createPosition({
        projects: [
          createProject(1, "2018-04-01T00:00:00.000Z"),
          createProject(2, "2020-01-01T00:00:00.000Z"),
          createProject(3, "2019-02-01T00:00:00.000Z"),
        ],
      }),
    );

    expect(model.projects.map(({ id }) => id)).toEqual([2, 3, 1]);
  });

  it("gives the case study slug of a project with a case study", () => {
    const model = toCompanyPageModel(
      createPosition({ projects: [createProject(1, "2018-04-01T00:00:00.000Z", "alpha-study")] }),
    );

    expect(model.projects[0].caseStudySlug).toBe("alpha-study");
  });

  it("gives no case study slug for a project with no case study", () => {
    const model = toCompanyPageModel(createPosition({ projects: [createProject(1, "2018-04-01T00:00:00.000Z")] }));

    expect(model.projects[0].caseStudySlug).toBeUndefined();
  });

  it("sorts the projects without a start date last", () => {
    const model = toCompanyPageModel(
      createPosition({ projects: [createProject(1, null), createProject(2, "2020-01-01T00:00:00.000Z")] }),
    );

    expect(model.projects.map(({ id }) => id)).toEqual([2, 1]);
  });

  it("gives no period for a project without a start date", () => {
    const model = toCompanyPageModel(createPosition({ projects: [createProject(1, null)] }));

    expect(model.projects[0].period).toBeUndefined();
  });

  it("gives the period text of each project", () => {
    const model = toCompanyPageModel(
      createPosition({
        projects: [
          { ...createProject(1, "2018-04-01T00:00:00.000Z"), endDate: "2019-09-01T00:00:00.000Z" },
          createProject(2, "2021-08-01T00:00:00.000Z"),
        ],
      }),
    );

    expect(model.projects.map(({ period }) => period)).toEqual(["Aug 2021 – Present", "Apr 2018 – Sep 2019"]);
  });
});
