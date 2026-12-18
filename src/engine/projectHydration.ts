// Issues/Problems Found: The normalizer that loads saved and imported projects lived inside App.tsx, so the legacy sale cost rule could not be tested without a browser.
// Fix/Solution Applied: Moved the normalizer unchanged into its own module so the app and the tests use the same function. (Batboy_Supreme)
import {
  createInitialProjectState,
  LEGACY_EXIT_SALE_COST_PCT,
} from '../data/archetypes';
import {
  clampLocalCciAdj,
  clampLocalTaxAdd,
  sanitizeLocationText,
} from './localAhj';
import type { ProjectState } from '../types/project';

export function normalizeHydratedProjectState(raw: Partial<ProjectState>): ProjectState {
  const base = createInitialProjectState();
  const merged: ProjectState = {
    ...base,
    ...raw,
    countyName: sanitizeLocationText(raw.countyName),
    cityName: sanitizeLocationText(raw.cityName),
    localAhjPresetId: sanitizeLocationText(raw.localAhjPresetId, 48),
    localCciAdjPct: clampLocalCciAdj(raw.localCciAdjPct),
    localTaxAddPct: clampLocalTaxAdd(raw.localTaxAddPct),
    localCodeNote: sanitizeLocationText(raw.localCodeNote, 160),
  };
  // Issues/Problems Found: Opening a project saved before the exit sale cost field existed filled in the 2% default for new projects and lowered its exit value.
  // Fix/Solution Applied: A saved or imported project with no sale cost field loads at the legacy 0%. (Batboy_Supreme)
  if (raw.exitSaleCostPct === undefined) merged.exitSaleCostPct = LEGACY_EXIT_SALE_COST_PCT;
  if (Array.isArray(raw.useTypes) && raw.useTypes.length > 0) {
    merged.useTypes = base.useTypes.map((fallbackSlot, idx) => {
      const incoming = raw.useTypes?.[idx];
      if (!incoming) return fallbackSlot;
      // Issues/Problems Found: An imported use type that was not in the library was replaced, so the file looked like a valid office or the slot default.
      // Fix/Solution Applied: Keep the imported type string and let the calculator report it as an unknown use type. (Batboy_Supreme)
      const validType =
        typeof incoming.type === 'string' && incoming.type
          ? incoming.type
          : fallbackSlot.type;
      return {
        ...fallbackSlot,
        ...incoming,
        id: idx + 1,
        type: validType,
        customLabel: typeof incoming.customLabel === 'string' ? incoming.customLabel : '',
      };
    });
  }
  return merged;
}
