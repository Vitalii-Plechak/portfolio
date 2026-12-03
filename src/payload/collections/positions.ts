import type { CollectionConfig } from "payload";

import { createCollectionRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

import { periodFields } from "../period-fields";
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
    ...periodFields,
    { name: "summary", type: "textarea", required: true },
    { name: "projects", type: "join", collection: "projects", on: "position" },
  ],
};
