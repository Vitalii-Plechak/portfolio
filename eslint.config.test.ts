import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const IMPORTER_PATHS = {
  app: "src/app/(frontend)/probe.tsx",
  features: "src/features/section-navigation/probe.tsx",
  components: "src/components/ui/probe.tsx",
  hooks: "src/hooks/probe.ts",
  lib: "src/lib/probe.ts",
  payload: "src/payload/collections/probe.ts",
};

type Layer = keyof typeof IMPORTER_PATHS;

type ImportCase = {
  from: Layer;
  to: string;
  source: string;
};

const ALLOWED_IMPORTS: ImportCase[] = [
  { from: "app", to: "features", source: "@/features/site-header/site-header" },
  { from: "app", to: "components", source: "@/components/ui/brand-mark" },
  { from: "app", to: "hooks", source: "@/hooks/use-active-section" },
  { from: "app", to: "lib", source: "@/lib/sections" },
  { from: "app", to: "payload", source: "@/payload/collections/users" },
  { from: "features", to: "components", source: "@/components/ui/button" },
  { from: "features", to: "hooks", source: "@/hooks/use-active-section" },
  { from: "features", to: "lib", source: "@/lib/sections" },
  { from: "components", to: "lib", source: "@/lib/utils" },
  { from: "hooks", to: "lib", source: "@/lib/sections" },
  { from: "payload", to: "lib", source: "@/lib/utils" },
  { from: "app", to: "payload types", source: "@/payload-types" },
  { from: "features", to: "payload types", source: "@/payload-types" },
  { from: "components", to: "payload types", source: "@/payload-types" },
  { from: "hooks", to: "payload types", source: "@/payload-types" },
  { from: "lib", to: "payload types", source: "@/payload-types" },
  { from: "payload", to: "payload types", source: "@/payload-types" },
  { from: "lib", to: "the payload config", source: "@payload-config" },
];

const FORBIDDEN_IMPORTS: ImportCase[] = [
  { from: "features", to: "another feature by alias", source: "@/features/site-header/site-header" },
  { from: "features", to: "another feature by relative path", source: "../site-header/site-header" },
  { from: "features", to: "app", source: "@/app/(frontend)/page" },
  { from: "components", to: "app", source: "@/app/(frontend)/page" },
  { from: "hooks", to: "app", source: "@/app/(frontend)/page" },
  { from: "lib", to: "app", source: "@/app/(frontend)/page" },
  { from: "payload", to: "app", source: "@/app/(frontend)/page" },
  { from: "components", to: "features", source: "@/features/site-header/site-header" },
  { from: "hooks", to: "features", source: "@/features/site-header/site-header" },
  { from: "lib", to: "features", source: "@/features/site-header/site-header" },
  { from: "payload", to: "features", source: "@/features/site-header/site-header" },
  { from: "payload", to: "components", source: "@/components/ui/brand-mark" },
  { from: "payload", to: "hooks", source: "@/hooks/use-active-section" },
  { from: "lib", to: "payload", source: "@/payload/collections/users" },
];

const eslint = new ESLint({
  cwd: import.meta.dirname,
  // The restricted-paths rule skips a target that does not resolve, so an allowed case must prove the target exists.
  overrideConfig: { rules: { "import/no-unresolved": "error" } },
});

async function lintImport(importerPath: string, source: string) {
  const [result] = await eslint.lintText(`import "${source}";\n`, { filePath: importerPath });

  return result.messages.map((message) => message.ruleId);
}

describe("eslint config", () => {
  it.each(ALLOWED_IMPORTS)("allows an import from $from to $to", async ({ from, source }) => {
    expect(await lintImport(IMPORTER_PATHS[from], source)).toEqual([]);
  });

  it.each(FORBIDDEN_IMPORTS)("rejects an import from $from to $to", async ({ from, source }) => {
    expect(await lintImport(IMPORTER_PATHS[from], source)).toEqual(["import/no-restricted-paths"]);
  });

  it("allows a feature sub-folder to import its own feature", async () => {
    expect(await lintImport("src/features/site-header/components/probe.tsx", "../theme-toggle")).toEqual([]);
  });

  it.each(["src/hooks/index.ts", "src/features/site-header/index.tsx"])("rejects the barrel file %s", async (path) => {
    expect(await lintImport(path, "@/lib/sections")).toEqual(["no-restricted-syntax"]);
  });
});
