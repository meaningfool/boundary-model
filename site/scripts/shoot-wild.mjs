#!/usr/bin/env node
// Take the still each card on page 05, In the wild, shows: the top left of a map's All providers
// screen, saved to src/assets/wild/<slug>.webp. Run it after drawing the maps, whenever a map in
// ../maps/ changes; the build only reads the saved images. It needs Chrome, Chromium or Edge: set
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

const browser = [process.env.CHROME_PATH, "google-chrome", "google-chrome-stable", "chromium", "chromium-browser"].find(
  (b) => b && spawnSync(b, ["--version"]).status === 0,
);
if (!browser) {
  console.error("No Chrome or Chromium found. Set CHROME_PATH.");
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), "shoot-wild-"));
mkdirSync(out, { recursive: true });
try {
  for (const { slug } of wild) {
    const page = join(pages, slug, "index.html");
    if (!existsSync(page)) throw new Error(`${page} is missing: run scripts/draw-maps.mjs first.`);
    const png = join(profile, `${slug}.png`);
    // With ?still the page draws one screen without motion or panel. The window shows the top of
    // the screen: the consumers and the first providers.
    const run = spawnSync(
      browser,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        ...(process.getuid?.() === 0 ? ["--no-sandbox"] : []),
        "--virtual-time-budget=3000",
        `--user-data-dir=${profile}`,
        "--window-size=960,600",
        "--force-device-scale-factor=2",
        `--screenshot=${png}`,
        `${pathToFileURL(page).href}?still#all`,
      ],
      { encoding: "utf8", timeout: 60_000 },
    );
    if (run.status !== 0 || !existsSync(png)) throw new Error(`${slug}: no image. ${run.stderr ?? ""}`);
    // Keep the drawing's left part, below the page's title: the consumers and the first provider.
    await sharp(png)
      .extract({ left: 0, top: 88, width: 980, height: 612 })
      .webp({ quality: 80 })
      .toFile(join(out, `${slug}.webp`));
    console.log(join(out, `${slug}.webp`));
  }
} finally {
  rmSync(profile, { recursive: true, force: true });
}
