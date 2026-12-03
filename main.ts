// Letter Lanes hands itself in: the make.fun program for the word-game bounty (Node 22, standard library only).
// It copies the game (game/: static files a desktop browser opens offline, no build step, no network) and its
// screenshots to /output, then writes /output/dossier.json, the summary the judge reads, with the kit's vendored
// library. Outside the grader's container MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// To play it locally: node serve.ts, then open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this competition. Only text_max_bytes shapes the dossier's bytes; the others make
// buildDossier refuse what the scorer would refuse (more than 4 screenshots or one over 256 KiB, more than 993
// files or 48 MiB under game/, or a path there over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copy the game and its screenshots beside the dossier. */
function copyEntry(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
}

/** What was handed in, for the error message when the dossier is refused: each screenshot with its size. */
function describeScreenshots(): string {
  const dir = join(out, 'screenshots');
  const names = existsSync(dir) ? readdirSync(dir).filter((name) => !name.startsWith('.')).sort() : [];
  if (names.length === 0) return '  screenshots/ is empty: the first image by name is the cover';
  return names.map((name) => `  screenshots/${name}: ${statSync(join(dir, name)).size} bytes`).join('\n');
}

copyEntry();
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output to itself, so a local run is where this gets read before submitting.
  console.error(`main.ts: no dossier.json written: ${err.message}\n${describeScreenshots()}`);
  process.exitCode = 1;
}
