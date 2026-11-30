#!/usr/bin/env node
// Draw the maps page 05, In the wild, links to: each project in wild.mjs, from
// ../maps/<slug>/draft-map.json to public/maps/<slug>/index.html, a page of its own that a reader
// opens from the card. The renderer checks each map first and draws nothing when a check fails, so
// a broken map stops the build.
//
// Usage, from site/: node scripts/draw-maps.mjs
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { wild } from "./wild.mjs";

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const renderer = path("../../skills/visualize-boundaries/scripts/render-map.mjs");
const maps = path("../maps/");
const out = path("../public/maps/");

rmSync(out, { recursive: true, force: true });
for (const { slug } of wild) {
  mkdirSync(join(out, slug), { recursive: true });
  execFileSync(process.execPath, [renderer, join(maps, slug, "draft-map.json"), join(out, slug, "index.html")], {
    stdio: "inherit",
  });
}
