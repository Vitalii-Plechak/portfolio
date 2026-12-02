import type { GlobalConfig } from "payload";

import { createGlobalRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  hooks: createGlobalRevalidateHooks("site-settings"),
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Contact",
          fields: [
            { name: "email", type: "email", required: true },
            { name: "bookingUrl", type: "text", required: true },
            { name: "resume", type: "upload", relationTo: "media" },
          ],
        },
      ],
    },
  ],
};
