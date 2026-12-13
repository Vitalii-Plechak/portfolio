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
        {
          name: "skills",
          label: "Skills",
          fields: [
            {
              name: "title",
              type: "richText",
              required: true,
              editor: inlineMarksEditor,
              admin: { description: "Plain text is the light part of the title. Bold text is the heavy part." },
            },
            {
              name: "standards",
              type: "array",
              required: true,
              minRows: 1,
              fields: [
                { name: "name", type: "text", required: true },
                { name: "summary", type: "textarea", required: true },
              ],
            },
            { name: "toolsIntro", type: "text", required: true },
            {
              name: "toolGroups",
              type: "array",
              required: true,
              minRows: 1,
              fields: [
                { name: "name", type: "text", required: true },
                { name: "stackTools", type: "relationship", relationTo: "stack-tools", hasMany: true, required: true },
              ],
            },
          ],
        },
        {
          name: "experience",
          label: "Experience",
          description: "The positions come from the Positions collection.",
          fields: [
            {
              name: "title",
              type: "richText",
              required: true,
              editor: inlineMarksEditor,
              admin: { description: "Plain text is the light part of the title. Bold text is the heavy part." },
            },
            {
              name: "endTitle",
              type: "text",
              required: true,
              admin: { description: "The heading of the card at the end of the timeline." },
            },
            {
              name: "endText",
              type: "textarea",
              required: true,
              admin: { description: "The text of the card at the end of the timeline." },
            },
          ],
        },
        {
          name: "caseStudies",
          label: "Case studies",
          description: "The case studies come from the Case studies collection.",
          fields: [
            {
              name: "title",
              type: "richText",
              required: true,
              editor: inlineMarksEditor,
              admin: { description: "Plain text is the light part of the title. Bold text is the heavy part." },
            },
            { name: "lede", type: "textarea", required: true },
            {
              name: "finishedProjectCount",
              type: "text",
              required: true,
              admin: { description: "The large count behind the glassmorphism." },
            },
            {
              name: "countNote",
              type: "richText",
              required: true,
              editor: inlineMarksEditor,
              admin: { description: "Bold text takes the crest colour." },
            },
          ],
        },
        {
          name: "contact",
          label: "Contact",
          fields: [
            {
              name: "title",
              type: "richText",
              required: true,
              editor: inlineMarksEditor,
              admin: { description: "Plain text is the light part of the title. Bold text is the heavy part." },
            },
            { name: "statement", type: "textarea", required: true },
          ],
        },
      ],
    },
  ],
};
