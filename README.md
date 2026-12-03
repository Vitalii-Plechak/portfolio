# Vitalii Plechak's portfolio

This is my personal site. I am a full-stack developer, and the site shows who I am, what I work with, where I have worked, and which projects I have delivered.

The home page is one scroll through five sections: About, Skills, Experience, Case studies, and Contact. A 3D character guides you through the page. Each company and each case study has its own page, and you can send me a message through the contact form.

## Stack

- Next.js 16 with the App Router, React 19, and TypeScript.
- Payload CMS 3 inside the same app, with Postgres as the database.
- Tailwind CSS 4 for the styles and Three.js for the 3D character.

## Built for search and agents

The site is ready for search engines and AI agents. It has:

- a sitemap and a `robots.txt`,
- structured data (JSON-LD) for me and for each case study,
- share previews and icons,
- an `llms.txt` file and a markdown version of each page,
- WebMCP tools for the contact form.

## Run it locally

You need Node (the version is in `.nvmrc`), pnpm, and Docker for the local Postgres.

```bash
pnpm install
cp .env.example .env
pnpm dev:start
```

`.env.example` lists every environment value the app reads. In `.env`, replace the value of `PAYLOAD_SECRET` with a long random string. The site runs at http://localhost:3000 and the admin at http://localhost:3000/admin. On an empty database, the admin asks you to create the first user.

All the commands are in the `scripts` field of `package.json`.

## Seed

```bash
pnpm seed
```

This fills the database with placeholder content.

Warning: the seed replaces all content in the `DATABASE_URL` database. It refuses to run if that database is not local.

The tests use their own database, `portfolio_test`, from `TEST_DATABASE_URL`. `pnpm db:start` creates it.
