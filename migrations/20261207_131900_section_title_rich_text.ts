import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "home_page" ADD COLUMN "skills_title" jsonb;
  UPDATE "home_page" SET "skills_title" = jsonb_build_object('root', jsonb_build_object('type', 'root', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'children', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'textFormat', 0, 'textStyle', '', 'children', jsonb_build_array(
        jsonb_build_object('type', 'text', 'text', "skills_title_lead", 'format', 0, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1),
        jsonb_build_object('type', 'text', 'text', "skills_title_emphasis", 'format', 1, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1))))));
  ALTER TABLE "home_page" ALTER COLUMN "skills_title" SET NOT NULL;
  ALTER TABLE "home_page" DROP COLUMN "skills_title_lead";
  ALTER TABLE "home_page" DROP COLUMN "skills_title_emphasis";
  ALTER TABLE "home_page" ADD COLUMN "experience_title" jsonb;
  UPDATE "home_page" SET "experience_title" = jsonb_build_object('root', jsonb_build_object('type', 'root', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'children', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'textFormat', 0, 'textStyle', '', 'children', jsonb_build_array(
        jsonb_build_object('type', 'text', 'text', "experience_title_lead", 'format', 0, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1),
        jsonb_build_object('type', 'text', 'text', "experience_title_emphasis", 'format', 1, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1))))));
  ALTER TABLE "home_page" ALTER COLUMN "experience_title" SET NOT NULL;
  ALTER TABLE "home_page" DROP COLUMN "experience_title_lead";
  ALTER TABLE "home_page" DROP COLUMN "experience_title_emphasis";
  ALTER TABLE "home_page" ADD COLUMN "case_studies_title" jsonb;
  UPDATE "home_page" SET "case_studies_title" = jsonb_build_object('root', jsonb_build_object('type', 'root', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'children', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'textFormat', 0, 'textStyle', '', 'children', jsonb_build_array(
        jsonb_build_object('type', 'text', 'text', "case_studies_title_lead", 'format', 0, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1),
        jsonb_build_object('type', 'text', 'text', "case_studies_title_emphasis", 'format', 1, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1))))));
  ALTER TABLE "home_page" ALTER COLUMN "case_studies_title" SET NOT NULL;
  ALTER TABLE "home_page" DROP COLUMN "case_studies_title_lead";
  ALTER TABLE "home_page" DROP COLUMN "case_studies_title_emphasis";
  ALTER TABLE "home_page" ADD COLUMN "contact_title" jsonb;
  UPDATE "home_page" SET "contact_title" = jsonb_build_object('root', jsonb_build_object('type', 'root', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'children', jsonb_build_array(jsonb_build_object('type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', 'ltr', 'textFormat', 0, 'textStyle', '', 'children', jsonb_build_array(
        jsonb_build_object('type', 'text', 'text', "contact_title_lead", 'format', 0, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1),
        jsonb_build_object('type', 'text', 'text', "contact_title_emphasis", 'format', 1, 'detail', 0, 'mode', 'normal', 'style', '', 'version', 1))))));
  ALTER TABLE "home_page" ALTER COLUMN "contact_title" SET NOT NULL;
  ALTER TABLE "home_page" DROP COLUMN "contact_title_lead";
  ALTER TABLE "home_page" DROP COLUMN "contact_title_emphasis";`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "home_page" ADD COLUMN "skills_title_lead" varchar;
  ALTER TABLE "home_page" ADD COLUMN "skills_title_emphasis" varchar;
  UPDATE "home_page" SET
    "skills_title_lead" = COALESCE((SELECT string_agg(n->>'text', ' ') FROM jsonb_path_query("skills_title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 0), ''),
    "skills_title_emphasis" = COALESCE((SELECT string_agg(n->>'text', ' ') FROM jsonb_path_query("skills_title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 1), '');
  ALTER TABLE "home_page" ALTER COLUMN "skills_title_lead" SET NOT NULL;
  ALTER TABLE "home_page" ALTER COLUMN "skills_title_emphasis" SET NOT NULL;
  ALTER TABLE "home_page" DROP COLUMN "skills_title";
  ALTER TABLE "home_page" ADD COLUMN "experience_title_lead" varchar;
  ALTER TABLE "home_page" ADD COLUMN "experience_title_emphasis" varchar;
  UPDATE "home_page" SET
    "experience_title_lead" = COALESCE((SELECT string_agg(n->>'text', ' ') FROM jsonb_path_query("experience_title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 0), ''),
    "experience_title_emphasis" = COALESCE((SELECT string_agg(n->>'text', ' ') FROM jsonb_path_query("experience_title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 1), '');
  ALTER TABLE "home_page" ALTER COLUMN "experience_title_lead" SET NOT NULL;
  ALTER TABLE "home_page" ALTER COLUMN "experience_title_emphasis" SET NOT NULL;
  ALTER TABLE "home_page" DROP COLUMN "experience_title";
  ALTER TABLE "home_page" ADD COLUMN "case_studies_title_lead" varchar;
  ALTER TABLE "home_page" ADD COLUMN "case_studies_title_emphasis" varchar;
  UPDATE "home_page" SET
    "case_studies_title_lead" = COALESCE((SELECT string_agg(n->>'text', ' ') FROM jsonb_path_query("case_studies_title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 0), ''),
    "case_studies_title_emphasis" = COALESCE((SELECT string_agg(n->>'text', ' ') FROM jsonb_path_query("case_studies_title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 1), '');
  ALTER TABLE "home_page" ALTER COLUMN "case_studies_title_lead" SET NOT NULL;
  ALTER TABLE "home_page" ALTER COLUMN "case_studies_title_emphasis" SET NOT NULL;
  ALTER TABLE "home_page" DROP COLUMN "case_studies_title";
  ALTER TABLE "home_page" ADD COLUMN "contact_title_lead" varchar;
  ALTER TABLE "home_page" ADD COLUMN "contact_title_emphasis" varchar;
  UPDATE "home_page" SET
    "contact_title_lead" = COALESCE((SELECT string_agg(n->>'text', ' ') FROM jsonb_path_query("contact_title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 0), ''),
    "contact_title_emphasis" = COALESCE((SELECT string_agg(n->>'text', ' ') FROM jsonb_path_query("contact_title", '$.root.children[*].children[*]') n WHERE (n->>'format')::int & 1 = 1), '');
  ALTER TABLE "home_page" ALTER COLUMN "contact_title_lead" SET NOT NULL;
  ALTER TABLE "home_page" ALTER COLUMN "contact_title_emphasis" SET NOT NULL;
  ALTER TABLE "home_page" DROP COLUMN "contact_title";`);
}
