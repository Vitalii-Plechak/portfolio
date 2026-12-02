import { postgresAdapter } from "@payloadcms/db-postgres";
import { resendAdapter } from "@payloadcms/email-resend";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";

import { CaseStudies } from "./payload/collections/case-studies";
import { Media } from "./payload/collections/media";
import { Positions } from "./payload/collections/positions";
import { Projects } from "./payload/collections/projects";
import { StackTools } from "./payload/collections/stack-tools";
import { Users } from "./payload/collections/users";
import { HomePage } from "./payload/globals/home-page";
import { SiteSettings } from "./payload/globals/site-settings";

const sourceDirectory = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: sourceDirectory,
    },
  },
  collections: [Users, Media, StackTools, Positions, Projects, CaseStudies],
  globals: [HomePage, SiteSettings],
  ...(process.env.RESEND_API_KEY && {
    email: resendAdapter({
      apiKey: process.env.RESEND_API_KEY,
      defaultFromAddress: process.env.CONTACT_FROM_EMAIL ?? "",
      defaultFromName: "Portfolio",
    }),
  }),
  secret: process.env.PAYLOAD_SECRET ?? "",
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL,
    },
  }),
  typescript: {
    outputFile: path.resolve(sourceDirectory, "payload-types.ts"),
  },
});
