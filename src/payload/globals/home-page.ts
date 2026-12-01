import type { GlobalConfig } from "payload";

import { createGlobalRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

import { inlineMarksEditor } from "../inline-marks-editor";

export const HomePage: GlobalConfig = {
  slug: "home-page",
  hooks: createGlobalRevalidateHooks("home-page"),
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "hero",
          label: "Hero",
          fields: [
            { name: "firstName", type: "text", required: true },
            { name: "lastName", type: "text", required: true },
            {
              name: "role",
              type: "richText",
              required: true,
              editor: inlineMarksEditor,
              admin: { description: "Bold text takes the accent colour." },
            },
            {
              name: "statement",
              type: "richText",
              required: true,
              editor: inlineMarksEditor,
              admin: { description: "Underlined text gets the scribble." },
            },
          ],
        },
      ],
    },
  ],
};
