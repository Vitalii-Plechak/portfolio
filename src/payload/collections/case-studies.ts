import type { CollectionConfig } from "payload";

import { createCollectionRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

import { caseStudyContentEditor } from "../case-study-content-editor";
import { inlineMarksEditor } from "../inline-marks-editor";
import { createSlugField } from "../slug-field";

export const CaseStudies: CollectionConfig = {
  slug: "case-studies",
  admin: {
    useAsTitle: "title",
  },
  orderable: true,
  hooks: createCollectionRevalidateHooks("case-studies"),
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "titleHighlight",
      type: "text",
      admin: { description: "Shown after the title. The excerpt lights it up on scroll." },
    },
    createSlugField("title"),
    { name: "project", type: "relationship", relationTo: "projects", required: true, unique: true },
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
    { name: "content", type: "richText", required: true, editor: caseStudyContentEditor },
  ],
};
