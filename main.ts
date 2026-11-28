// DealAtlas hand-in program (Node 22, standard library only).
//
// The site itself is the static files under app/ — plain HTML, CSS and ES
// modules with no build step. This program delivers it: it copies app/ and
// screenshots/ into the output directory and writes dossier.json there with
// buildDossier from the vendored make.fun library, exactly as the bounty
// requires. vendor/makefun-frontend.ts is the kit's file, unchanged.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader, MAKEFUN_OUTPUT_DIR is unset and the output goes to /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-frontend.ts";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The dossier caps the gate applies: the text the judge reads is capped at
// 160 KiB, at most 4 screenshots of 256 KiB each, and app/ stays well under
// its 993-entry / 16 MiB limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function deliver() {
  mkdirSync(outputDir, { recursive: true });
  cpSync(join(repoDir, "app"), join(outputDir, "app"), { recursive: true });
  const shots = join(repoDir, "screenshots");
  if (existsSync(shots)) {
    cpSync(shots, join(outputDir, "screenshots"), { recursive: true });
  }
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(`DealAtlas delivered to ${outputDir} (dossier ${dossier.length} bytes)`);
}

try {
  deliver();
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: buildDossier refused this entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
