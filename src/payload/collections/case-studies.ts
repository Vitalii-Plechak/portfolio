import { lexicalEditor } from "@payloadcms/richtext-lexical";
import type { CollectionConfig } from "payload";

import { createCollectionRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

import { createSlugField } from "../slug-field";

export const CaseStudies: CollectionConfig = {
  slug: "case-studies",
  admin: {
    useAsTitle: "title",
  },
  hooks: createCollectionRevalidateHooks("case-studies"),
  fields: [
    { name: "title", type: "text", required: true },
    createSlugField("title"),
    { name: "project", type: "relationship", relationTo: "projects", required: true },
    { name: "excerpt", type: "textarea", required: true },
    { name: "content", type: "richText", required: true, editor: lexicalEditor() },
  ],
};
