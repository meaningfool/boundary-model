#!/usr/bin/env node
// Take the still each card on page 05, In the wild, shows: the map's first provider, the project
// itself, opened one level down to its interfaces, capabilities and components, whole and scaled
// down to fit one frame, saved to src/assets/wild/<slug>.webp. The All providers screen above it
// looks much the same on every map. Run it after drawing the maps, whenever a map in ../maps/
// changes; the build only reads the saved images. It needs Chrome, Chromium or Edge: set
// CHROME_PATH if none is on the path.
//
// Usage, from site/: node scripts/draw-maps.mjs && node scripts/shoot-wild.mjs
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";
import { wild } from "./wild.mjs";

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const pages = path("../public/maps/");
const out = path("../src/assets/wild/");

// How many image pixels each CSS pixel takes.
const SCALE = 2;
// The map's title and the line that says where the screen is take the top 73 CSS pixels of the
// page; the still leaves them out.
const TOP = 73;
// Every still has the same frame, so the cards line up: 16:10, with a margin around the drawing.
const FRAME = { width: 960, height: 600, margin: 32 };
const WHITE = "#ffffff";

const browser = [process.env.CHROME_PATH, "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"].find(
  (b) => b && spawnSync(b, ["--version"]).status === 0,
);
if (!browser) {
  console.error("No Chrome or Chromium found. Set CHROME_PATH.");
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), "shoot-wild-"));
const headless = (...args) =>
  spawnSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []),
      "--virtual-time-budget=3000",
      `--user-data-dir=${profile}`,
      ...args,
    ],
    { encoding: "utf8", maxBuffer: 2 ** 26, timeout: 60_000 },
  );

mkdirSync(out, { recursive: true });
try {
  for (const { slug } of wild) {
    const page = join(pages, slug, "index.html");
    if (!existsSync(page)) throw new Error(`${page} is missing: run scripts/draw-maps.mjs first.`);
    // With ?still the page draws one screen without motion or panel, and writes under the drawing
    // what the panel would say. It lists its screens, All providers first and then each provider
    // in the map's order. The layer of lines under the drawing is as wide and as tall as the
    // drawing, so a window of that size, past the title, shows all of it and none of that text.
    const base = `${pathToFileURL(page).href}?still`;
    const list = headless("--window-size=1400,900", "--dump-dom", `${base}#all`);
    const first = list.stdout?.match(/data-screens="([^"]*)"/)?.[1].split(" ").find((a) => a !== "#all" && !a.includes("/"));
    if (!first) throw new Error(`${slug}: the page gave no provider to open. ${list.stderr ?? ""}`);
    const url = `${base}${first}`;
    const dom = headless("--window-size=1400,900", "--dump-dom", url);
    const [, width, height] = (dom.stdout?.match(/<svg class="b-wires" width="(\d+)" height="(\d+)"/) ?? []).map(Number);
    if (!height) throw new Error(`${slug}: the page gave no drawing for ${first}. ${dom.stderr ?? ""}`);
    const png = join(profile, `${slug}.png`);
    const view = { width: width + 32, height: TOP + height };
    const shot = headless(
      `--window-size=${view.width},${view.height}`,
      `--force-device-scale-factor=${SCALE}`,
      `--screenshot=${png}`,
      url,
    );
    if (shot.status !== 0 || !existsSync(png)) throw new Error(`${slug}: no image. ${shot.stderr ?? ""}`);
    // Cut the title off, then the white around the drawing, and fit what is left in the frame.
    // Sharp trims before it extracts within one pipeline, so each cut takes a pipeline of its own.
    const { width: shotWidth, height: shotHeight } = await sharp(png).metadata();
    const below = await sharp(png)
      .extract({ left: 0, top: TOP * SCALE, width: shotWidth, height: shotHeight - TOP * SCALE })
      .toBuffer();
    const drawing = await sharp(below).trim({ background: WHITE, threshold: 10 }).toBuffer();
    const fitted = await sharp(drawing)
      .resize(FRAME.width - 2 * FRAME.margin, FRAME.height - 2 * FRAME.margin, { fit: "inside" })
      .toBuffer();
    await sharp({ create: { width: FRAME.width, height: FRAME.height, channels: 3, background: WHITE } })
      .composite([{ input: fitted, gravity: "centre" }])
      .webp({ quality: 85 })
      .toFile(join(out, `${slug}.webp`));
    console.log(join(out, `${slug}.webp`));
  }
} finally {
  rmSync(profile, { recursive: true, force: true });
}
