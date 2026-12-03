import { describe, expect, it } from "vitest";

import { toCompanyPageModel } from "./company-page-model";

function createProject(id: number, startDate: string, caseStudySlug?: string) {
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

function createPosition(projects: ReturnType<typeof createProject>[]) {
  return {
    id: 1,
    company: "Northwind Systems",
    slug: "northwind-systems",
    role: "Lead developer",
    summary: "Summary",
    startDate: "2018-03-01T00:00:00.000Z",
    endDate: "2021-06-01T00:00:00.000Z",
    projects: { docs: projects },
  };
}

describe("toCompanyPageModel", () => {
  it("gives no page for a position with no projects", () => {
    expect(toCompanyPageModel(createPosition([]))).toBeNull();
  });

  it("sorts the projects newest first", () => {
    const model = toCompanyPageModel(
      createPosition([
        createProject(1, "2018-04-01T00:00:00.000Z"),
        createProject(2, "2020-01-01T00:00:00.000Z"),
        createProject(3, "2019-02-01T00:00:00.000Z"),
      ]),
    );

    expect(model?.projects.map(({ id }) => id)).toEqual([2, 3, 1]);
  });

  it("gives the case study slug of a project with a case study", () => {
    const model = toCompanyPageModel(createPosition([createProject(1, "2018-04-01T00:00:00.000Z", "alpha-study")]));

    expect(model?.projects[0].caseStudySlug).toBe("alpha-study");
  });

  it("gives no case study slug for a project with no case study", () => {
    const model = toCompanyPageModel(createPosition([createProject(1, "2018-04-01T00:00:00.000Z")]));

    expect(model?.projects[0].caseStudySlug).toBeUndefined();
  });

  it("gives the period text of each project", () => {
    const model = toCompanyPageModel(
      createPosition([
        { ...createProject(1, "2018-04-01T00:00:00.000Z"), endDate: "2019-09-01T00:00:00.000Z" },
        createProject(2, "2021-08-01T00:00:00.000Z"),
      ]),
    );

    expect(model?.projects.map(({ period }) => period)).toEqual(["Aug 2021 – Present", "Apr 2018 – Sep 2019"]);
  });
});
