// Renders a Renor partner's digital pack from the same data and brand as their page.
//
//   npm run partner-kit -- <slug>          (or: node scripts/partner-kit/render.mjs <slug>)
//
// Works for any partner in the registry (src/content/partners/registry.ts), whatever their kind.
//
// Reads src/content/partners/<slug>.ts through src/lib/business/partners.ts, then writes to
// partner-kits/<slug>/: a 1080 × 1080 square graphic, a 1080 × 1920 story graphic, the QR code
// (PNG and SVG) for the page URL, the approved Renor orb and icon files, and a README listing
// them. Graphics are screenshots of graphic.html, taken with the preinstalled Playwright
// Chromium (it never downloads a browser). Every QR code is decoded again before the script
// finishes; a code that does not read back as the page URL fails the run.
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire, register } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

register('./ts-hooks.mjs', import.meta.url);
const { decodeQrPng, qrPng, qrSvg } = await import('./qr.ts');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const fromRoot = (...parts) => path.join(root, ...parts);
const log = (line) => process.stdout.write(`${line}\n`);

const partners = await import(pathToFileURL(fromRoot('src/lib/business/partners.ts')).href);
const known = partners.PARTNERS.map((entry) => entry.slug).join(', ');
const slug = process.argv[2];
if (!slug) throw new Error(`Say which partner: npm run partner-kit -- <slug>. Known: ${known}`);
const partner = partners.findPartner(slug);
if (!partner)
  throw new Error(
    `No partner "${slug}" in src/content/partners/registry.ts. Known: ${known}. See docs/partners.md.`,
  );

const pageUrl = partners.partnerPageUrl(partner);
const view = partners.partnerView(partner);
const draft = partners.isDraft(partner);
const outDir = fromRoot('partner-kits', slug);
const prefix = `renor-${slug}`;
await mkdir(path.join(outDir, 'logo'), { recursive: true });

/* ── QR code ─────────────────────────────────────────────────────────── */

const pngFile = `${prefix}-qr.png`;
const svgFile = `${prefix}-qr.svg`;
const png = await qrPng(pageUrl);
const svg = await qrSvg(pageUrl);
const decoded = decodeQrPng(png);
if (decoded !== pageUrl) throw new Error(`QR decodes to ${decoded}, expected ${pageUrl}`);
await writeFile(path.join(outDir, pngFile), png);
await writeFile(path.join(outDir, svgFile), svg);
log(`qr       ${pngFile}, ${svgFile} → ${decoded}`);

/* ── Approved Renor logo files, copied unchanged ──────────────────────── */

const LOGOS = [
  {
    from: 'public/assets/renor/founderlab-energy-orb.png',
    to: 'renor-orb-440.png',
    note: 'The Renor orb, 440 × 440, transparent background: the approved picture the site and app draw their orb from.',
  },
  {
    from: 'src/app/apple-icon.png',
    to: 'renor-icon-180.png',
    note: 'The Renor app icon, 180 × 180, on the dark surface (the site’s apple-touch icon).',
  },
  {
    from: 'src/app/icon.png',
    to: 'renor-icon-64.png',
    note: 'The Renor favicon, 64 × 64.',
  },
  {
    from: 'src/app/icon.svg',
    to: 'renor-icon.svg',
    note: 'The Renor icon as SVG, 192 × 192 (the site’s icon.svg).',
  },
];
for (const logo of LOGOS) await copyFile(fromRoot(logo.from), path.join(outDir, 'logo', logo.to));
log(`logo     ${LOGOS.length} files copied`);

/* ── Graphics ────────────────────────────────────────────────────────── */

const fileUrl = (file) => pathToFileURL(file).href;
const profile = view.profile && {
  name: view.profile.name,
  line: view.profile.line,
  chip: view.profile.chip,
  organisation: view.profile.organisation,
  instagram: view.profile.instagram?.handle ?? null,
  photo: view.profile.photo ? { src: fileUrl(fromRoot('public', view.profile.photo.src)) } : null,
  event: view.event && {
    date: view.event.date ? partners.formatPartnerDate(view.event.date) : null,
    name: view.event.name,
    venue: view.event.venue,
  },
};
const kitData = {
  draft,
  message: partners.PARTNER_MESSAGE,
  partnershipLine: partners.partnershipLine(partner),
  summary: partners.RENOR_SUMMARY,
  statusLine: partners.RENOR_STATUS_LINE,
  features: partners.RENOR_LIVE_FEATURES.map((feature) => feature.label),
  partner: profile,
  url: partners.partnerDisplayUrl(partner),
  appUrl: partners.RENOR_APP.display,
  orbSrc: fileUrl(fromRoot('public/assets/renor/founderlab-energy-orb.png')),
  qrSvg: svg,
};

const GRAPHICS = [
  { kind: 'square', width: 1080, height: 1080, file: `${prefix}-square-1080.png` },
  { kind: 'story', width: 1080, height: 1920, file: `${prefix}-story-1080x1920.png` },
];

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch();
try {
  for (const graphic of GRAPHICS) {
    const page = await browser.newPage({
      viewport: { width: graphic.width, height: graphic.height },
      deviceScaleFactor: 1,
    });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(
      (data) => {
        window.__KIT__ = data;
      },
      { ...kitData, kind: graphic.kind },
    );
    await page.goto(fileUrl(path.join(here, 'graphic.html')), { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const fontsOk = await page.evaluate(
      () =>
        document.fonts.check('600 64px "Space Grotesk"') && document.fonts.check('500 24px Inter'),
    );
    if (!fontsOk) throw new Error('Space Grotesk or Inter did not load: check the network.');
    if (errors.length) throw new Error(`graphic.html errors: ${errors.join('; ')}`);
    const overflow = await page.evaluate(() => {
      const box = document.getElementById('root').getBoundingClientRect();
      return document.getElementById('root').scrollHeight > Math.ceil(box.height);
    });
    if (overflow) throw new Error(`${graphic.file}: content overflows the canvas`);
    const shot = await page.screenshot({ path: path.join(outDir, graphic.file) });
    if (graphic.kind === 'story') {
      const fromGraphic = decodeQrPng(shot);
      if (fromGraphic !== pageUrl)
        throw new Error(`Story QR decodes to ${fromGraphic}, expected ${pageUrl}`);
    }
    await page.close();
    log(`graphic  ${graphic.file}`);
  }
} finally {
  await browser.close();
}

/* ── README ──────────────────────────────────────────────────────────── */

const missing = partners.missingFields(partner);
const readme = `# Renor partner kit: ${partner.workingName}

${draft ? '> **Draft — awaiting approval.** Every graphic carries a draft strip. Do not post or print anything from this folder until the founder and the partner have approved it.\n' : ''}
Generated by \`npm run partner-kit -- ${slug}\` from \`src/content/partners/${slug}.ts\` and the
site's approved Renor copy. Do not edit these files by hand: change the data and run it again.

- Page: ${pageUrl} (status: **${partner.status}**${draft ? ', noindex, not in the sitemap or navigation' : ''})
- Kind of partner: ${partners.PARTNER_KIND_INFO[partner.kind].label.toLowerCase()}
- Explore Renor: ${partners.RENOR_APP.url}

## Files

| File | What it is |
| --- | --- |
| \`${GRAPHICS[0].file}\` | Square social graphic, 1080 × 1080 PNG, for feed posts. |
| \`${GRAPHICS[1].file}\` | Vertical story graphic, 1080 × 1920 PNG, with the QR code. |
| \`${pngFile}\` | QR code to the page, 1024 × 1024 PNG, dark on white. Decoded and checked on every run. |
| \`${svgFile}\` | The same QR code as SVG, for print at any size. |
${LOGOS.map((logo) => `| \`logo/${logo.to}\` | ${logo.note} Copied unchanged from \`${logo.from}\`. |`).join('\n')}

## What the graphics say

- The partnership's message: "${partners.PARTNER_MESSAGE_TEXT}"
- What Renor is, in the site's approved 25-word description, and only features marked
  Available in the Renor app today: ${kitData.features.join(', ')}.
- About the partner, only what is in the data file${profile ? '.' : ': nothing yet, so the graphics name no one and show the Renor orb instead of a photo.'}

## Still needed from ${partner.workingName}

${missing.length ? missing.map((field) => `- ${field.label} (\`${field.key}\`)`).join('\n') : 'Nothing: every field is filled in.'}

Use the Renor orb and icons as they are: no recolouring, stretching or added effects, and no other
logo beside them in Renor's place.
`;
await writeFile(path.join(outDir, 'README.md'), readme);
log(`readme   partner-kits/${slug}/README.md`);
log(`done     ${path.relative(root, outDir)}/`);
