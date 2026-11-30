#!/usr/bin/env node
// Draw public/favicon.ico from public/favicon.svg: the same icon at 32 pixels, for browsers that
// show no SVG icon. Run it after changing favicon.svg; the build only reads the saved file.
//
// Usage, from site/: node scripts/draw-icons.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const path = (p) => fileURLToPath(new URL(p, import.meta.url));
const size = 32;
// The SVG is 20 units wide, so this density draws it at 32 pixels.
const png = await sharp(readFileSync(path("../public/favicon.svg")), { density: (72 * size) / 20 })
  .resize(size, size)
  .png()
  .toBuffer();

// An ICO file holding one PNG: a 6-byte header, a 16-byte entry for the image, then the image.
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); // an icon, not a cursor
head.writeUInt16LE(1, 4); // one image
head.writeUInt8(size, 6);
head.writeUInt8(size, 7);
head.writeUInt16LE(1, 10); // color planes
head.writeUInt16LE(32, 12); // bits per pixel
head.writeUInt32LE(png.length, 14);
head.writeUInt32LE(head.length, 18); // where the image starts
writeFileSync(path("../public/favicon.ico"), Buffer.concat([head, png]));
console.log(path("../public/favicon.ico"));
