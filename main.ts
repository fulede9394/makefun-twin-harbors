// Hands Twin Harbors in: copies game/ and screenshots/ from this
// repository to the output directory and writes dossier.json with the
// kit library's buildDossier, byte for byte as the gate rebuilds it.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  cpSync(join(repoRoot, name), join(outDir, name), { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');
const dossier = buildDossier(repoRoot, caps);
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('dossier.json written:', dossier.length, 'bytes');
