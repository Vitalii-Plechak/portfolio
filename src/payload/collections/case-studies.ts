import type { CollectionConfig } from "payload";

import { createCollectionRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

import { contentEditor } from "../content-editor";
import { inlineMarksEditor } from "../inline-marks-editor";
import { createSlugField } from "../slug-field";

export const CaseStudies: CollectionConfig = {
  slug: "case-studies",
  admin: {
    useAsTitle: "slug",
  },
  orderable: true,
  hooks: createCollectionRevalidateHooks("case-studies"),
  fields: [
    {
      name: "title",
      type: "richText",
      required: true,
      editor: inlineMarksEditor,
      admin: { description: "Bold text is the highlight. The excerpt lights it up on scroll." },
    },
    createSlugField("title"),
    { name: "position", type: "relationship", relationTo: "positions", required: true },
    {
      name: "project",
      type: "relationship",
      relationTo: "projects",
      unique: true,
      filterOptions: ({ siblingData }) => {
        const { position } = siblingData as { position?: number | null };

        return position ? { position: { equals: position } } : false;
      },
      admin: { description: "Optional. Without a project, the company page lists the case study on its own." },
    },
    {
      name: "excerpt",
      type: "richText",
      required: true,
      editor: inlineMarksEditor,
      admin: {
        description:
          "Bold text at the start of a paragraph becomes its lead. The plain text is also the page description in search results and share previews.",
      },
    },
    { name: "content", type: "richText", required: true, editor: contentEditor },
  ],
};
