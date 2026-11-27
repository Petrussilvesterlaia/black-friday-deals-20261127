// Hand-in program for the Deal Beacon entry. It stages the site into the
// output directory and asks the make.fun dossier library to describe it.
//
// The output directory is MAKEFUN_OUTPUT_DIR when set, otherwise /output.
// The program copies app/ and screenshots/ over whatever is already there
// (files are overwritten in place; nothing is deleted first) and then writes
// dossier.json from the staged files, so the dossier always matches the
// exact files being handed in. Run it twice and the bytes are identical.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-frontend.ts';

const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
cpSync('app', join(outDir, 'app'), { recursive: true });
cpSync('screenshots', join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});

writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log('dossier.json written: ' + dossier.length + ' bytes');
