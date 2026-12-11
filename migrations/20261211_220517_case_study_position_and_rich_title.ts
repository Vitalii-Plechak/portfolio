import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "case_studies" ALTER COLUMN "project_id" DROP NOT NULL;
  ALTER TABLE "case_studies" ADD COLUMN "position_id" integer;
  UPDATE "case_studies" SET "position_id" = "projects"."position_id" FROM "projects" WHERE "projects"."id" = "case_studies"."project_id";
  ALTER TABLE "case_studies" ALTER COLUMN "position_id" SET NOT NULL;
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_position_id_positions_id_fk" FOREIGN KEY ("position_id") REFERENCES "public"."positions"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "case_studies_position_idx" ON "case_studies" USING btree ("position_id");
  ALTER TABLE "case_studies" ALTER COLUMN "title" SET DATA TYPE jsonb USING jsonb_build_object('root', jsonb_build_object('type', 'root', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'children', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'textFormat', 0, 'textStyle', '', 'children',
    jsonb_build_array(jsonb_build_object('type', 'text', 'text', CASE WHEN COALESCE("title_highlight", '') = '' THEN "title" ELSE "title" || ' ' END, 'format', 0, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1))
    || CASE WHEN COALESCE("title_highlight", '') = '' THEN '[]'::jsonb ELSE jsonb_build_array(jsonb_build_object('type', 'text', 'text', "title_highlight", 'format', 1, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1)) END))));
  ALTER TABLE "case_studies" DROP COLUMN "title_highlight";`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "case_studies" ADD COLUMN "title_text" varchar;
  ALTER TABLE "case_studies" ADD COLUMN "title_highlight" varchar;
  UPDATE "case_studies" SET
    "title_text" = trim(COALESCE((SELECT string_agg(n->>'text', '') FROM jsonb_path_query("title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 0), '')),
    "title_highlight" = NULLIF(trim(COALESCE((SELECT string_agg(n->>'text', '') FROM jsonb_path_query("title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 1), '')), '');
  ALTER TABLE "case_studies" DROP COLUMN "title";
  ALTER TABLE "case_studies" RENAME COLUMN "title_text" TO "title";
  ALTER TABLE "case_studies" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "case_studies" DROP CONSTRAINT "case_studies_position_id_positions_id_fk";
  DROP INDEX "case_studies_position_idx";
  DELETE FROM "case_studies" WHERE "project_id" IS NULL;
  ALTER TABLE "case_studies" ALTER COLUMN "project_id" SET NOT NULL;
  ALTER TABLE "case_studies" DROP COLUMN "position_id";`);
}
