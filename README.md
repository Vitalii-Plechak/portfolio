# Vitalii Plechak's portfolio

The site uses Next.js 16 with the App Router, React 19, and TypeScript.

## Requirements

- Node: the version is in `.nvmrc`.
- pnpm: the version is in the `packageManager` field of `package.json`.

## Setup

```bash
pnpm install
pnpm dev
```

`pnpm install` also installs the git hooks. The dev server runs at http://localhost:3000.

## Scripts

| Command             | Action                                            |
| ------------------- | ------------------------------------------------- |
| `pnpm dev`          | Starts the dev server.                            |
| `pnpm build`        | Builds the production app.                        |
| `pnpm start`        | Starts the production server after a build.       |
| `pnpm format`       | Formats all files with Prettier.                  |
| `pnpm format:check` | Checks the format and changes no file.            |
| `pnpm lint`         | Lints with ESLint.                                |
| `pnpm typecheck`    | Generates the Next.js route types and runs `tsc`. |

## Git hooks

The hooks run through husky.

| Hook         | Check                                                                                 |
| ------------ | ------------------------------------------------------------------------------------- |
| `pre-commit` | Blocks staged env files, keys, certificates, database files, and files in `.claude/`. |
|              | Runs Prettier, ESLint, and secretlint on the staged files.                            |
| `commit-msg` | Runs commitlint with the rules in the `commitlint` field of `package.json`.           |
| `pre-push`   | Runs `pnpm typecheck`.                                                                |

To run a hook by hand, use `git hook run <hook>`. To install the hooks again, run `pnpm prepare`.
