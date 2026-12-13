import type { CollectionConfig } from "payload";

import { createCollectionRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

import { contentEditor } from "../content-editor";
import { createPeriodFields } from "../period-fields";
import { createSlugField } from "../slug-field";

export const Positions: CollectionConfig = {
  slug: "positions",
  admin: {
    useAsTitle: "company",
  },
  defaultSort: "startDate",
  hooks: createCollectionRevalidateHooks("positions"),
  fields: [
    { name: "company", type: "text", required: true },
    createSlugField("company"),
    { name: "role", type: "text", required: true },
    ...createPeriodFields({ isStartRequired: true }),
    { name: "excerpt", type: "textarea" },
    { name: "content", type: "richText", editor: contentEditor },
    { name: "projects", type: "join", collection: "projects", on: "position" },
    { name: "caseStudies", type: "join", collection: "case-studies", on: "position" },
  ],
};
