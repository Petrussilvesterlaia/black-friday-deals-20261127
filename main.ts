// Deal Beacon — entry program for the make.fun Black Friday deal finder bounty.
//
// The grader runs this file as `node /bot/main.ts` from a working directory
// it does not promise, with the repository mounted read-only and a writable
// output directory. Every path this program touches is therefore anchored at
// this file's own location, never at the process working directory and never
// at a path typed relative to wherever the process happened to start.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The directory holding this script: the repository root, in the grader /bot.
const scriptDir = dirname(fileURLToPath(import.meta.url));

// Where the staged site and the dossier go. Outside the grader,
// MAKEFUN_OUTPUT_DIR stands in for /output.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Copy one folder that sits beside this script (app/ or screenshots/) into
// the output directory, creating directories as needed and overwriting files
// already there. Nothing is ever deleted from the output directory.
function stageFolder(name: string): void {
  const sourceDir = join(scriptDir, name);
  const targetDir = join(outputDir, name);
  mkdirSync(targetDir, { recursive: true });
  const entries = readdirSync(sourceDir, { withFileTypes: true });
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const sourcePath = join(sourceDir, entry.name);
    const targetPath = join(targetDir, entry.name);
    if (entry.isDirectory()) {
      stageFolder(join(name, entry.name));
    } else if (entry.isFile()) {
      writeFileSync(targetPath, readFileSync(sourcePath));
    }
    // Anything that is neither a plain file nor a directory is left alone.
  }
}

mkdirSync(outputDir, { recursive: true });
stageFolder('app');
stageFolder('screenshots');

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});

writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`dossier.json: ${dossier.length} bytes`);
