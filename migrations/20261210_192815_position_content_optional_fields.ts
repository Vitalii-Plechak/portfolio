import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "positions" RENAME COLUMN "summary" TO "excerpt";
  ALTER TABLE "positions" ALTER COLUMN "excerpt" DROP NOT NULL;
  ALTER TABLE "positions" ADD COLUMN "content" jsonb;
  ALTER TABLE "projects" ALTER COLUMN "start_date" DROP NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "industry" DROP NOT NULL;`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "projects" SET "industry" = '' WHERE "industry" IS NULL;
  ALTER TABLE "projects" ALTER COLUMN "industry" SET NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "start_date" SET NOT NULL;
  ALTER TABLE "positions" DROP COLUMN "content";
  UPDATE "positions" SET "excerpt" = '' WHERE "excerpt" IS NULL;
  ALTER TABLE "positions" ALTER COLUMN "excerpt" SET NOT NULL;
  ALTER TABLE "positions" RENAME COLUMN "excerpt" TO "summary";`);
}
