import type { Field } from "payload";

import { toPlainLine } from "@/lib/to-plain-line";

type SlugSource = string | Parameters<typeof toPlainLine>[0];

export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createSlugField(sourceFieldName: string): Field {
  return {
    name: "slug",
    type: "text",
    unique: true,
    admin: {
      readOnly: true,
      position: "sidebar",
      description: `Generated from ${sourceFieldName} on first save.`,
    },
    hooks: {
      beforeValidate: [
        ({ value, siblingData }) => {
          const source: SlugSource | undefined = siblingData[sourceFieldName];

          if (value || !source) {
            return value;
          }

          return slugify(typeof source === "string" ? source : toPlainLine(source));
        },
      ],
    },
  };
}
