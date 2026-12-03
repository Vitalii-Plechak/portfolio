import { postgresAdapter } from "@payloadcms/db-postgres";
import { resendAdapter } from "@payloadcms/email-resend";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";

import { env } from "./lib/env";
import { CaseStudies } from "./payload/collections/case-studies";
import { Media } from "./payload/collections/media";
import { Positions } from "./payload/collections/positions";
import { Projects } from "./payload/collections/projects";
import { StackTools } from "./payload/collections/stack-tools";
import { Users } from "./payload/collections/users";
import { VisitorMarks } from "./payload/collections/visitor-marks";
import { HomePage } from "./payload/globals/home-page";
import { SiteSettings } from "./payload/globals/site-settings";

const sourceDirectory = path.dirname(fileURLToPath(import.meta.url));

const NEON_POOL_MAX_CONNECTIONS = 5;

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: sourceDirectory,
    },
  },
  collections: [Users, Media, StackTools, Positions, Projects, CaseStudies, VisitorMarks],
  globals: [HomePage, SiteSettings],
  ...(env.resendApiKey && {
    email: resendAdapter({
      apiKey: env.resendApiKey,
      defaultFromAddress: env.contactFromEmail ?? "",
      defaultFromName: "Portfolio",
    }),
  }),
  plugins: [
    vercelBlobStorage({
      collections: { [Media.slug]: true },
      token: env.blobReadWriteToken ?? "",
    }),
  ],
  secret: env.payloadSecret,
  db: postgresAdapter({
    pool: {
      connectionString: env.databaseUrl,
      max: NEON_POOL_MAX_CONNECTIONS,
    },
    push: !env.isProduction,
    migrationDir: path.resolve(sourceDirectory, "../migrations"),
  }),
  typescript: {
    outputFile: path.resolve(sourceDirectory, "payload-types.ts"),
  },
});
