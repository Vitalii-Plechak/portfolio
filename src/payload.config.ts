import { postgresAdapter } from "@payloadcms/db-postgres";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";

import { StackTools } from "./payload/collections/stack-tools";
import { Users } from "./payload/collections/users";
import { HomePage } from "./payload/globals/home-page";

const sourceDirectory = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: sourceDirectory,
    },
  },
  collections: [Users, StackTools],
  globals: [HomePage],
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
