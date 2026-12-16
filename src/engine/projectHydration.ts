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
  // A saved or imported project with no sale cost field retains the historical 0% behavior.
  if (raw.exitSaleCostPct === undefined) merged.exitSaleCostPct = LEGACY_EXIT_SALE_COST_PCT;
  if (Array.isArray(raw.useTypes) && raw.useTypes.length > 0) {
    merged.useTypes = base.useTypes.map((fallbackSlot, idx) => {
      const incoming = raw.useTypes?.[idx];
      if (!incoming) return fallbackSlot;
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
