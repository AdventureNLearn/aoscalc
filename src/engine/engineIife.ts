import { buildSync } from 'esbuild';
import { fileURLToPath } from 'node:url';

let cached: string | null = null;

// Issues/Problems Found: The offline HTML export carried its own cost, debt, and NOI formulas and they did not match the live calculator.
// Fix/Solution Applied: Bundle the live calculator into one function the export runs, instead of a second formula. (Batboy_Supreme)
export function getEngineIife(): string {
  if (cached) return cached;
  const entry = fileURLToPath(new URL('./standaloneEntry.ts', import.meta.url));
  const result = buildSync({
    entryPoints: [entry],
    bundle: true,
    format: 'iife',
    globalName: 'MeridianEngine',
    write: false,
    platform: 'browser',
    target: 'es2020',
    legalComments: 'none',
  });
  cached = result.outputFiles[0].text;
  return cached;
}
