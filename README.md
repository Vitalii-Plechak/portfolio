# Vitalii Plechak's portfolio

The site uses Next.js 16 with the App Router, React 19, and TypeScript. Payload CMS 3 runs inside the same app and stores its data in Postgres.

## Requirements

- Node: the version is in `.nvmrc`.
- pnpm: the version is in the `packageManager` field of `package.json`.
- Docker: it runs the local Postgres.

## Setup

```bash
pnpm install
cp .env.example .env
pnpm dev:start
```

`pnpm install` also installs the git hooks. In `.env`, replace the value of `PAYLOAD_SECRET` with a long random string. The dev server runs at http://localhost:3000. The admin runs at http://localhost:3000/admin. On an empty database, the admin asks for the first user.

The local Postgres listens on port 5433. Payload push mode makes the tables in the dev database. The project has no migration files.

## Scripts

| Command                   | Action                                                       |
| ------------------------- | ------------------------------------------------------------ |
| `pnpm dev`                | Starts the dev server.                                       |
| `pnpm build`              | Builds the production app.                                   |
| `pnpm start`              | Starts the production server after a build.                  |
| `pnpm format`             | Formats all files with Prettier.                             |
| `pnpm format:check`       | Checks the format and changes no file.                       |
| `pnpm lint`               | Lints with ESLint.                                           |
| `pnpm typecheck`          | Generates the Next.js route types and runs `tsc`.            |
| `pnpm seed`               | Fills the database with placeholder content.                 |
| `pnpm vitest`             | Runs the Vitest tests on the test database.                  |
| `pnpm db:start`           | Starts Postgres, waits until it is healthy, creates test DB. |
| `pnpm dev:start`          | Starts Postgres, then the dev server.                        |
| `pnpm dev:stop`           | Stops the dev server of this project and Postgres.           |
| `pnpm db:stop`            | Stops Postgres. The data stays in the Docker volume.         |
| `pnpm generate:types`     | Generates `src/payload-types.ts` from the Payload config.    |
| `pnpm generate:importmap` | Generates the import map of the Payload admin.               |

## Seed

```bash
pnpm seed
```

Warning: the seed replaces all content in the `DATABASE_URL` database.

The tests use their own database, `portfolio_test`, from `TEST_DATABASE_URL`. `pnpm db:start` creates it.

## Git hooks

The hooks run through husky.

| Hook         | Check                                                                                                            |
| ------------ | ---------------------------------------------------------------------------------------------------------------- |
| `pre-commit` | Blocks commits on `develop` and `main`.                                                                          |
|              | Blocks staged env files, keys, certificates, database files, and files in `.claude/`.                            |
|              | If a Payload schema file is staged, regenerates the types and the import map. Blocks the commit if they changed. |
|              | Runs Prettier, ESLint, and secretlint on the staged files.                                                       |
| `commit-msg` | Runs commitlint with the rules in the `commitlint` field of `package.json`.                                      |
| `pre-push`   | Runs `pnpm typecheck`.                                                                                           |

To run a hook by hand, use `git hook run <hook>`. To install the hooks again, run `pnpm prepare`.
