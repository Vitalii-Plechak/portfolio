import config from "@payload-config";
import { getPayload, type Payload } from "payload";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { seed } from "./seed";

describe("seed", () => {
  let payload: Payload;

  beforeAll(async () => {
    payload = await getPayload({ config });
  });

  afterAll(async () => {
    await payload.destroy();
  });

  it("hero tab content of the home page", async () => {
    await seed(payload);

    const { hero } = await payload.findGlobal({ slug: "home-page" });

    expect(hero).toEqual({
      firstName: expect.any(String),
      lastName: expect.any(String),
      role: expect.objectContaining({ root: expect.any(Object) }),
      statement: expect.objectContaining({ root: expect.any(Object) }),
    });
  });

  it("fills the skills tab with standards and tool groups", async () => {
    await seed(payload);

    const { skills } = await payload.findGlobal({ slug: "home-page", depth: 1 });

    expect(skills.standards.length).toBeGreaterThan(0);
    expect(skills.toolGroups.length).toBeGreaterThan(0);

    for (const { stackTools } of skills.toolGroups) {
      expect(stackTools).not.toHaveLength(0);
      expect(stackTools).toEqual(expect.arrayContaining([expect.objectContaining({ name: expect.any(String) })]));
    }
  });

  it("keeps the stack tool count on a second run", async () => {
    await seed(payload);
    const { totalDocs: afterFirstRun } = await payload.count({ collection: "stack-tools" });

    await seed(payload);
    const { totalDocs: afterSecondRun } = await payload.count({ collection: "stack-tools" });

    expect(afterSecondRun).toBe(afterFirstRun);
  });

  it("fills each content collection with related documents", async () => {
    await seed(payload);

    const positions = await payload.find({ collection: "positions", pagination: false });
    const projects = await payload.find({ collection: "projects", pagination: false, depth: 0 });
    const caseStudies = await payload.find({ collection: "case-studies", pagination: false, depth: 0 });

    expect(positions.docs.map(({ slug }) => slug)).toContain("northwind-systems");
    expect(caseStudies.docs.map(({ slug }) => slug)).toContain("lorem-ipsum-case-study-without-a-minute-of-downtime");
    expect(projects.docs.length).toBeGreaterThan(0);
    expect(caseStudies.docs.length).toBeGreaterThan(0);

    const positionIds = positions.docs.map(({ id }) => id);
    const projectIds = projects.docs.map(({ id }) => id);

    for (const { position, stackTools } of projects.docs) {
      expect(positionIds).toContain(position);
      expect(stackTools).not.toHaveLength(0);
    }

    for (const { position, project } of caseStudies.docs) {
      expect(positionIds).toContain(position);

      if (project) {
        expect(projectIds).toContain(project);
      }
    }

    expect(caseStudies.docs.some(({ project }) => !project)).toBe(true);
  });

  it("fills the case studies tab", async () => {
    await seed(payload);

    const { caseStudies } = await payload.findGlobal({ slug: "home-page" });

    expect(caseStudies).toEqual({
      title: expect.objectContaining({ root: expect.any(Object) }),
      lede: expect.any(String),
      finishedProjectCount: "30+",
      countNote: expect.objectContaining({ root: expect.any(Object) }),
    });
  });

  it("relates each project case study to a different project", async () => {
    await seed(payload);

    const { docs } = await payload.find({ collection: "case-studies", pagination: false, depth: 0 });
    const projectIds = docs.flatMap(({ project }) => (project ? [project] : []));

    expect(projectIds).toHaveLength(2);
    expect(new Set(projectIds).size).toBe(projectIds.length);
  });

  it("gives each case study two h2 headings and a list in its content", async () => {
    await seed(payload);

    const { docs } = await payload.find({ collection: "case-studies", pagination: false, depth: 0 });

    for (const { content } of docs) {
      const nodes = content.root.children as { type: string; tag?: string }[];

      expect(nodes.filter(({ type, tag }) => type === "heading" && tag === "h2")).toHaveLength(2);
      expect(nodes.filter(({ type }) => type === "list")).toHaveLength(1);
    }
  });

  it("leaves a position with no projects and a project with no case study", async () => {
    await seed(payload);

    const projects = await payload.find({ collection: "projects", pagination: false, depth: 0 });
    const caseStudies = await payload.find({ collection: "case-studies", pagination: false, depth: 0 });
    const { totalDocs: positionCount } = await payload.count({ collection: "positions" });
    const positionsWithProject = new Set(projects.docs.map(({ position }) => position));
    const projectsWithCaseStudy = new Set(caseStudies.docs.flatMap(({ project }) => (project ? [project] : [])));

    expect(positionsWithProject.size).toBeLessThan(positionCount);
    expect(projectsWithCaseStudy.size).toBeLessThan(projects.docs.length);
  });

  it("fills the experience tab", async () => {
    await seed(payload);

    const { experience } = await payload.findGlobal({ slug: "home-page" });

    expect(experience).toEqual({
      title: expect.objectContaining({ root: expect.any(Object) }),
      endTitle: expect.any(String),
      endText: expect.any(String),
    });
  });

  it("fills the contact tab of the home page", async () => {
    await seed(payload);

    const { contact } = await payload.findGlobal({ slug: "home-page" });

    expect(contact).toEqual({
      title: expect.objectContaining({ root: expect.any(Object) }),
      statement: expect.any(String),
    });
  });

  it("seeds at least one current position", async () => {
    await seed(payload);

    const { totalDocs } = await payload.count({ collection: "positions", where: { endDate: { exists: false } } });

    expect(totalDocs).toBeGreaterThan(0);
  });

  it("fills site settings without a resume", async () => {
    await seed(payload);

    const { email, bookingUrl, resume } = await payload.findGlobal({ slug: "site-settings" });

    expect(email).toEqual(expect.any(String));
    expect(bookingUrl).toEqual(expect.any(String));
    expect(resume).toBeFalsy();
  });

  it("fills the footer tab of the site settings", async () => {
    await seed(payload);

    const { footer } = await payload.findGlobal({ slug: "site-settings" });

    expect(footer).toEqual({
      fullName: expect.any(String),
      pitch: expect.any(String),
      githubUrl: "https://example.com/github",
      linkedinUrl: "https://example.com/linkedin",
      sourceUrl: "https://example.com/source",
    });
  });

  it("fills the SEO tab of the site settings with a short description", async () => {
    await seed(payload);

    const { seo } = await payload.findGlobal({ slug: "site-settings" });

    expect(seo.description.length).toBeGreaterThan(0);
    expect(seo.description.length).toBeLessThanOrEqual(160);
  });

  it("keeps the content counts on a second run", async () => {
    const collections = ["positions", "projects", "case-studies"] as const;
    const countAll = async () =>
      Promise.all(collections.map(async (collection) => (await payload.count({ collection })).totalDocs));

    await seed(payload);
    const afterFirstRun = await countAll();

    await seed(payload);

    expect(await countAll()).toEqual(afterFirstRun);
  });
});
