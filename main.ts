// 灯台守の最後の手紙 — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ to /output and writes
// /output/dossier.json with the vendored make.fun library, exactly as the
// kit's starter does. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program runs twice and both runs must write the same bytes; it only
// copies files and builds the dossier, so its output is deterministic.
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes;
// the others refuse an entry the scorer would refuse anyway.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(listRefusals(out));
  process.exitCode = 1;
}

/**
 * A plain-language list of what buildDossier would refuse about `dir`,
 * so a local run names the problem instead of failing silently.
 * It reads only directory listings and each screenshot's first bytes.
 */
function listRefusals(dir: string): string {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  const countTree = (path: string, label: string): void => {
    let entries = 0;
    let bytes = 0;
    const walk = (current: string): void => {
      for (const entry of readdirSync(current, { withFileTypes: true })) {
        const full = join(current, entry.name);
        const rel = `${label}/${entry.name}`;
        if (Buffer.byteLength(rel) > 1000) found.push(`dossier cap: ${rel} is over 1000 bytes`);
        entries += 1;
        if (entry.isDirectory()) walk(full);
        else if (entry.isFile()) bytes += lstatSync(full).size;
        else found.push(`dossier: ${rel} is a symbolic link or special file`);
      }
    };
    try {
      walk(path);
    } catch {
      found.push(`dossier: ${label}/ cannot be read`);
      return;
    }
    if (entries > 993) found.push(`dossier cap: ${label}/ has ${entries} entries (max 993)`);
    if (bytes > 50331648) found.push(`dossier cap: ${label}/ is ${bytes} bytes (max 50331648)`);
    if (!existsSync(join(path, 'index.html'))) found.push(`dossier: ${label}/index.html is missing`);
  };
  countTree(gameDir, 'game');

  const shotsDir = join(dir, 'screenshots');
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
    if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`dossier: screenshots/${name}: bad name`);
      }
      if (lstatSync(join(shotsDir, name)).size > 262144) {
        found.push(`dossier cap: screenshots/${name} is over 256 KiB`);
      }
    }
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
  }
  if (found.length === 0) return '(no further detail found by the local check)';
  return found.map((line) => `  ${line}`).join('\n');
}
