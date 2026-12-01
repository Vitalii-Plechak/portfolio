import type { Field } from "payload";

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
          const source = siblingData[sourceFieldName];
          return value || (typeof source === "string" ? slugify(source) : value);
        },
      ],
    },
  };
}
