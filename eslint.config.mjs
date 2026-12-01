import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import { defineConfig } from "eslint/config";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

const FEATURES_PATH = "./src/features";
const PAYLOAD_LAYER = ["./src/payload", "./src/payload.config.ts"];
const SHARED_LAYERS = ["./src/components", "./src/hooks", "./src/lib"];

function readFeatureNames() {
  const featuresDirectory = path.resolve(import.meta.dirname, FEATURES_PATH);

  if (!existsSync(featuresDirectory)) {
    return [];
  }

  return readdirSync(featuresDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

const featureIsolationZones = readFeatureNames().map((featureName) => ({
  target: `${FEATURES_PATH}/${featureName}`,
  from: FEATURES_PATH,
  except: [`./${featureName}`],
  message: "A feature never imports another feature (ADR-0002, rule 2).",
}));

const architectureZones = [
  ...featureIsolationZones,
  {
    target: [FEATURES_PATH, ...SHARED_LAYERS, ...PAYLOAD_LAYER],
    from: "./src/app",
    message: "Only app imports from app (ADR-0002, rule 5).",
  },
  {
    target: SHARED_LAYERS,
    from: FEATURES_PATH,
    message: "Shared code never imports a feature (ADR-0002, rules 3 and 5).",
  },
  {
    target: PAYLOAD_LAYER,
    from: [FEATURES_PATH, "./src/components", "./src/hooks"],
    message: "Payload imports only from lib (ADR-0002, rule 5).",
  },
  {
    target: "./src/lib",
    from: "./src/payload",
    message: "Lib imports only the Payload config and the generated types (ADR-0002, rule 5).",
  },
];

export default defineConfig([
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      "import/no-restricted-paths": ["error", { basePath: import.meta.dirname, zones: architectureZones }],
    },
  },
  {
    files: ["src/**/index.ts", "src/**/index.tsx"],
    rules: {
      "no-restricted-syntax": ["error", { selector: "Program", message: "No barrel index files (ADR-0002, rule 4)." }],
    },
  },
]);
