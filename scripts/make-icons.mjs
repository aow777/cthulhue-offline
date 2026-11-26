/**
 * Render the CthulHue logo from src/app.html into the home-screen icons.
 * Usage, from the repo root, after `npm install @resvg/resvg-js` in some prefix:
 *   node scripts/make-icons.mjs
 * The PNGs are committed; build.py does not run this.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const { Resvg } = require('@resvg/resvg-js');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src', 'app.html'), 'utf8');
const grad = html.match(/<linearGradient id="logoGrad"[\s\S]*?<\/linearGradient>/);
const symbol = html.match(/<symbol id="logoMark" viewBox="([^"]+)">(<path[\s\S]*?\/>)<\/symbol>/);
if (!grad || !symbol) throw new Error('logo markup not found in src/app.html');
const viewBox = symbol[1];
const path = symbol[2];

function logoSvg(size, contentWidth) {
  const aspect = 1617 / 1465;
  const w = contentWidth;
  const h = Math.round(w / aspect);
  const x = Math.round((size - w) / 2);
  const y = Math.round((size - h) / 2);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#f7f4ee"/>
  <svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${viewBox}">
    <defs>${grad[0]}</defs>
    ${path}
  </svg>
</svg>`;
}

function png(svg, width) {
  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: width } });
  return resvg.render().asPng();
}

mkdirSync(join(root, 'icons'), { recursive: true });
const any = logoSvg(512, 400);
const mask = logoSvg(512, 320);
writeFileSync(join(root, 'icons', 'icon-512.png'), png(any, 512));
writeFileSync(join(root, 'icons', 'icon-192.png'), png(any, 192));
writeFileSync(join(root, 'apple-touch-icon.png'), png(any, 180));
writeFileSync(join(root, 'icons', 'icon-maskable-512.png'), png(mask, 512));
console.log('wrote icons');
