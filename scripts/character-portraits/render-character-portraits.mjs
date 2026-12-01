import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { Launcher } from "chrome-launcher";
import { build } from "esbuild";
import puppeteer from "puppeteer-core";

const OUTFITS = ["casual", "hiking"];
const CHARACTER_DIRECTORY = new URL("../../public/character/", import.meta.url);
const CAPTURE_ENTRY = fileURLToPath(new URL("./capture-page.ts", import.meta.url));
const CAPTURE_PAGE_HTML =
  '<!doctype html><meta charset="utf-8"><body style="margin:0"><script type="module" src="/capture-page.js"></script>';

async function bundleCapturePage() {
  const result = await build({ entryPoints: [CAPTURE_ENTRY], bundle: true, format: "esm", write: false });

  return result.outputFiles[0].contents;
}

async function serveCapturePage() {
  const routes = new Map([
    ["/", { body: CAPTURE_PAGE_HTML, contentType: "text/html" }],
    ["/capture-page.js", { body: await bundleCapturePage(), contentType: "text/javascript" }],
    [
      "/character/character.glb",
      { body: await readFile(new URL("character.glb", CHARACTER_DIRECTORY)), contentType: "model/gltf-binary" },
    ],
  ]);
  const server = createServer((request, response) => {
    const route = routes.get(request.url);

    if (!route) {
      response.writeHead(404).end();

      return;
    }

    response.writeHead(200, { "content-type": route.contentType }).end(route.body);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  return server;
}

function findChrome() {
  const [installation] = Launcher.getInstallations();

  if (!installation) {
    throw new Error("No Chrome installation found. Install Google Chrome to render the character portraits.");
  }

  return installation;
}

const server = await serveCapturePage();
const browser = await puppeteer.launch({ executablePath: findChrome(), args: ["--enable-unsafe-swiftshader"] });

try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => typeof window.captureCharacterPortrait === "function");

  for (const outfit of OUTFITS) {
    const portraitDataUrl = await page.evaluate(
      (portraitOutfit) => window.captureCharacterPortrait(portraitOutfit),
      outfit,
    );
    const portraitFile = new URL(`${outfit}-portrait.webp`, CHARACTER_DIRECTORY);
    await writeFile(portraitFile, Buffer.from(portraitDataUrl.split(",")[1], "base64"));
    console.log(`Wrote ${fileURLToPath(portraitFile)}`);
  }
} finally {
  await browser.close();
  server.close();
}
