#!/usr/bin/env node
/**
 * Generates the static social preview image and PWA / touch icons from SVG.
 *
 *   npm run seo:assets
 *
 * Outputs (all in public/):
 *   og-image.png          1200x630  Open Graph / Twitter preview
 *   icon-192.png          192x192   manifest icon
 *   icon-512.png          512x512   manifest icon
 *   apple-touch-icon.png  180x180   iOS home screen icon
 *
 * Text is drawn as SVG text so it stays crisp and stays inside safe margins.
 */
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FONT = "Segoe UI, Arial, Helvetica, sans-serif";
const out = (name) => resolve(ROOT, "public", name);

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#05070f"/>
      <stop offset="1" stop-color="#0b1224"/>
    </linearGradient>
    <radialGradient id="glow1" cx="0.12" cy="0.05" r="0.75">
      <stop offset="0" stop-color="#38bdf8" stop-opacity="0.32"/>
      <stop offset="1" stop-color="#38bdf8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="0.95" cy="1" r="0.65">
      <stop offset="0" stop-color="#a855f7" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#a855f7" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mono" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#38bdf8"/>
      <stop offset="1" stop-color="#6366f1"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#38bdf8"/>
      <stop offset="0.5" stop-color="#818cf8"/>
      <stop offset="1" stop-color="#e879f9"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="#94a3b8" stroke-opacity="0.12" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#glow1)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>

  <rect x="72" y="64" width="76" height="76" rx="20" fill="url(#mono)"/>
  <text x="110" y="114" text-anchor="middle" font-family="${FONT}" font-size="34" font-weight="700" fill="#05070f">IA</text>
  <text x="172" y="95" font-family="${FONT}" font-size="21" font-weight="600" letter-spacing="3" fill="#94a3b8">PORTFOLIO</text>
  <text x="172" y="126" font-family="${FONT}" font-size="21" font-weight="600" letter-spacing="3" fill="#38bdf8">IFRAHAZMI.CO.UK</text>

  <text x="72" y="258" font-family="${FONT}" font-size="82" font-weight="700" fill="#f8fafc">Ifrahuddin Azmi</text>
  <rect x="72" y="288" width="120" height="4" rx="2" fill="url(#accent)"/>

  <text x="72" y="354" font-family="${FONT}" font-size="31" font-weight="600" fill="#e2e8f0">Automation Test Engineer — Product Builder</text>
  <text x="72" y="404" font-family="${FONT}" font-size="24" fill="#94a3b8">Python automation for embedded hardware, OT security and AI.</text>
  <text x="72" y="442" font-family="${FONT}" font-size="24" fill="#94a3b8">Builder of NexMessage, HikmahSphere, Zell-Fresh and more.</text>

  <line x1="72" y1="508" x2="1128" y2="508" stroke="#1e293b" stroke-width="1"/>
  <text x="72" y="558" font-family="${FONT}" font-size="26" font-weight="600" fill="#38bdf8">ifrahazmi.co.uk</text>
  <text x="1128" y="558" text-anchor="end" font-family="${FONT}" font-size="21" fill="#64748b">NexMessage · HikmahSphere · Zell-Fresh · AI Expense Manager</text>
</svg>
`;

const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#38bdf8"/>
      <stop offset="1" stop-color="#6366f1"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="#05070f"/>
  <rect x="32" y="32" width="448" height="448" rx="104" fill="url(#g)"/>
  <text x="256" y="316" text-anchor="middle" font-family="${FONT}" font-size="188" font-weight="700" fill="#05070f">IA</text>
</svg>
`;

const iconBuffer = Buffer.from(iconSvg);

await sharp(Buffer.from(ogSvg)).png().toFile(out("og-image.png"));
await sharp(iconBuffer).resize(512, 512).png().toFile(out("icon-512.png"));
await sharp(iconBuffer).resize(192, 192).png().toFile(out("icon-192.png"));
await sharp(iconBuffer).resize(180, 180).png().toFile(out("apple-touch-icon.png"));

const meta = await sharp(out("og-image.png")).metadata();
console.log(`[ok] og-image.png ${meta.width}x${meta.height}`);
console.log("[ok] icon-192.png, icon-512.png, apple-touch-icon.png");
