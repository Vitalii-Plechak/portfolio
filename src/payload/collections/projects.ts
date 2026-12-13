import type { CollectionConfig } from "payload";

import { createCollectionRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

import { createPeriodFields } from "../period-fields";

export const Projects: CollectionConfig = {
  slug: "projects",
  admin: {
    useAsTitle: "name",
  },
  hooks: createCollectionRevalidateHooks("projects"),
  fields: [
    { name: "position", type: "relationship", relationTo: "positions", required: true },
    { name: "name", type: "text", required: true },
    ...createPeriodFields({ isStartRequired: false }),
    { name: "industry", type: "text" },
    { name: "role", type: "text", required: true },
    {
      name: "workItems",
      type: "array",
      required: true,
      minRows: 2,
      maxRows: 4,
      fields: [{ name: "text", type: "text", required: true }],
    },
    { name: "stackTools", type: "relationship", relationTo: "stack-tools", hasMany: true },
    { name: "caseStudy", type: "join", collection: "case-studies", on: "project" },
  ],
};
