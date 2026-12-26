#!/usr/bin/env node
// @polsia:user-owned — `npm run build:static`: renor.app as plain files for Cloudflare Pages.
//
//   1. Copy the project (no node_modules, .next, out, .git) into .static-build/, a staging folder
//      inside the repo, so the working tree is never changed, even if the build is interrupted.
//   2. Remove the server-only routes (SERVER_ONLY_PATHS: the Guide APIs, /admin/reports, /health)
//      from the copy. Next cannot export a route that runs per request.
//   3. Run `next build` there with NEXT_PUBLIC_RENOR_STATIC_EXPORT=1 (output: 'export', see
//      next.user-config.ts). Vercel never sets that variable, so its build is unchanged.
//   4. Write _headers and _redirects from that build's routes manifest, and fail if they
//      differ from the reviewed copies in deploy/cloudflare-pages/ (run `npm run cf:generate`).
//   5. Move the result to .static-out/ (the Cloudflare Pages build output directory) and remove
//      the staging folder. A dot folder, like .next: the export contains a .ts asset (the orb
//      worker), and tsconfig's **/*.ts would otherwise type-check it.
//
// `node scripts/build-static.mjs --generate` runs the same build and rewrites the reviewed copies.
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  renderContentTypeRules,
  renderHeadersFile,
  renderRedirectsFile,
  rulesFromRoutesManifest,
  SERVER_ONLY_PATHS,
  sniffImageType,
} from './cloudflare-pages.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const stage = join(root, '.static-build');
/** Cloudflare Pages "Build output directory". */
const OUTPUT_DIR = '.static-out';
const outDir = join(root, OUTPUT_DIR);
const reviewed = join(root, 'deploy', 'cloudflare-pages');
const generate = process.argv.includes('--generate');

/** Top-level entries never copied: dependencies, build output, git, and local secrets. */
const SKIP = new Set([
  'node_modules',
  '.next',
  'out',
  OUTPUT_DIR,
  '.git',
  '.static-build',
  '.vercel',
  'package-lock.json', // keeps Next from treating the copy as a second workspace root
  'tests', // tests import the server-only routes; the main build type-checks them
]);
const isLocalEnv = (name) => name === '.env' || /^\.env\..*local$/.test(name);

const print = (line) => process.stdout.write(`${line}\n`);

function stageProject() {
  rmSync(stage, { recursive: true, force: true });
  mkdirSync(stage);
  for (const name of readdirSync(root)) {
    if (SKIP.has(name) || isLocalEnv(name) || name.endsWith('.tsbuildinfo')) continue;
    cpSync(join(root, name), join(stage, name), { recursive: true });
  }
  for (const path of SERVER_ONLY_PATHS) {
    const target = join(stage, path);
    if (!existsSync(target))
      throw new Error(`SERVER_ONLY_PATHS lists ${path}, which does not exist`);
    rmSync(target, { recursive: true, force: true });
  }
}

function nextBuild() {
  const nextBin = join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
  const result = spawnSync(process.execPath, [nextBin, 'build'], {
    cwd: stage,
    stdio: 'inherit',
    env: {
      ...process.env,
      NEXT_PUBLIC_RENOR_STATIC_EXPORT: '1',
      RENOR_STATIC_ROOT: root,
      NEXT_TELEMETRY_DISABLED: '1',
    },
  });
  if (result.status !== 0) throw new Error(`next build failed (exit ${result.status})`);
}

/** Extensionless images in the export (Next's generated Open Graph and Twitter images). */
function extensionlessImages(dir, base = '') {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = `${base}/${entry.name}`;
    if (entry.isDirectory()) {
      if (entry.name !== '_next') found.push(...extensionlessImages(join(dir, entry.name), path));
    } else if (!entry.name.includes('.')) {
      const type = sniffImageType(readFileSync(join(dir, entry.name)).subarray(0, 16));
      if (type) found.push({ path, type });
    }
  }
  return found.sort((a, b) => a.path.localeCompare(b.path));
}

function writeCloudflareFiles() {
  const manifest = JSON.parse(readFileSync(join(stage, '.next', 'routes-manifest.json'), 'utf8'));
  const { headers, redirects } = rulesFromRoutesManifest(manifest);
  const files = {
    _headers: renderHeadersFile(headers),
    _redirects: renderRedirectsFile(redirects),
  };
  const contentTypes = renderContentTypeRules(extensionlessImages(join(stage, 'out')));
  const drift = [];
  for (const [name, text] of Object.entries(files)) {
    // The reviewed copy holds the rules from the Next config; the content-type rules depend on
    // the files this build wrote, so they are added to the deployed _headers only.
    writeFileSync(join(stage, 'out', name), name === '_headers' ? text + contentTypes : text);
    const reviewedPath = join(reviewed, name);
    if (generate) {
      mkdirSync(reviewed, { recursive: true });
      writeFileSync(reviewedPath, text);
      print(`wrote deploy/cloudflare-pages/${name}`);
    } else if (!existsSync(reviewedPath) || readFileSync(reviewedPath, 'utf8') !== text) {
      drift.push(name);
    }
  }
  if (drift.length > 0) {
    throw new Error(
      `${drift.join(' and ')} from this build differ from deploy/cloudflare-pages/. The Next ` +
        'config (or a build-time variable such as NEXT_PUBLIC_API_URL) changed the headers or ' +
        'redirects: review the change, then run `npm run cf:generate` and commit the result.',
    );
  }
}

try {
  stageProject();
  nextBuild();
  writeCloudflareFiles();
  rmSync(outDir, { recursive: true, force: true });
  cpSync(join(stage, 'out'), outDir, { recursive: true });
  rmSync(stage, { recursive: true, force: true });
  print(
    `static site ready in ${relative(process.cwd(), outDir) || '.'}/ (Cloudflare Pages output)`,
  );
} catch (error) {
  process.stderr.write(`build:static failed: ${error instanceof Error ? error.message : error}\n`);
  process.stderr.write('The staging copy is kept in .static-build/ for inspection.\n');
  process.exit(1);
}
