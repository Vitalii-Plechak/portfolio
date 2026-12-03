import type { GlobalConfig } from "payload";

import { createGlobalRevalidateHooks } from "@/lib/revalidate-cache-tag-hooks";

import { validateHttpsUrl } from "../validators";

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
        {
          name: "footer",
          fields: [
            { name: "fullName", type: "text", required: true },
            { name: "pitch", type: "text", required: true },
            { name: "githubUrl", type: "text", required: true, validate: validateHttpsUrl },
            { name: "linkedinUrl", type: "text", required: true, validate: validateHttpsUrl },
            { name: "sourceUrl", type: "text", required: true, validate: validateHttpsUrl },
          ],
        },
        {
          name: "seo",
          label: "SEO",
          fields: [
            {
              name: "description",
              type: "textarea",
              required: true,
              maxLength: 160,
              admin: { description: "The text under the title in a search result." },
            },
          ],
        },
      ],
    },
  ],
};
