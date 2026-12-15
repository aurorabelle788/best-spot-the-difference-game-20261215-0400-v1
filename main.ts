// Twinlight Atelier — hand-in program.
//
// Copies the playable game and its screenshots into the output folder the
// grader provides (MAKEFUN_OUTPUT_DIR stands in for it locally), then asks
// the kit library to describe that exact tree as dossier.json. Nothing here
// reads the clock or the network, so two runs write identical bytes.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps this bounty is scored under. Passing them here means a tree that
// would be refused by the scorer is refused by this program first, loudly.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function shipOneTree(name: string): void {
  cpSync(join(here, name), join(destination, name), { recursive: true });
}

// Fail before copying anything if the entry is incomplete, so a broken
// tree never produces a half-written output folder that looks shippable.
function preflight(): void {
  if (!existsSync(join(here, 'game', 'index.html'))) {
    throw new Error('game/index.html is missing — nothing to hand in');
  }
  const shots = existsSync(join(here, 'screenshots'))
    ? readdirSync(join(here, 'screenshots')).filter((name) => /\.(png|jpe?g)$/i.test(name))
    : [];
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
  }
}

function main(): void {
  preflight();
  mkdirSync(destination, { recursive: true });
  shipOneTree('game');
  shipOneTree('screenshots');
  const dossier = buildDossier(destination, CAPS);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`twinlight-atelier: game + screenshots + dossier (${dossier.length} bytes) -> ${destination}`);
}

try {
  main();
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`twinlight-atelier: dossier refused (${error.limit ?? 'shape'}): ${error.message}`);
  } else {
    console.error(`twinlight-atelier: hand-in failed: ${error instanceof Error ? error.message : String(error)}`);
  }
  process.exit(1);
}
