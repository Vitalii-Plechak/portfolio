import type { CollectionConfig } from "payload";

import { createCollectionRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

export const StackTools: CollectionConfig = {
  slug: "stack-tools",
  admin: {
    useAsTitle: "name",
  },
  hooks: createCollectionRevalidateHooks("stack-tools"),
  fields: [{ name: "name", type: "text", required: true, unique: true }],
};
