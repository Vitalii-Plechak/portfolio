import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CollectionConfig } from "payload";

import { createCollectionRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

const mediaDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../media");

export const Media: CollectionConfig = {
  slug: "media",
  admin: {
    useAsTitle: "filename",
  },
  hooks: createCollectionRevalidateHooks("media"),
  upload: {
    staticDir: mediaDirectory,
    mimeTypes: ["image/*", "application/pdf"],
  },
  fields: [{ name: "alt", type: "text" }],
};
