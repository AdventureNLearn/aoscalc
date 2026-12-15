import { FACILITY_ARCHETYPES, LEGACY_EXIT_SALE_COST_PCT } from '../data/archetypes';
import { US_JURISDICTIONS } from '../data/jurisdictions';
import { ProjectState } from '../types/project';

export interface ProjectInputCheck {
  inputErrors: string[];
  fieldErrors: Record<string, string>;
  blockingErrors: string[];
}

function fail(
  check: ProjectInputCheck,
  field: string,
  message: string,
  blocking = false
): void {
  check.fieldErrors[field] = message;
  check.inputErrors.push(message);
  if (blocking) check.blockingErrors.push(message);
}

function readMoney(value: unknown): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return Number.NaN;
}

export function parseDecimal(raw: string): { ok: true; value: number } | { ok: false; message: string } {
  const text = raw.trim();
  if (text === '' || text === '-' || text === '.' || text === '-.') {
    return { ok: false, message: 'Enter a number.' };
  }
  if (!/^-?\d+(\.\d+)?$/.test(text)) {
    return { ok: false, message: 'Enter a number.' };
  }
  const value = Number(text);
  if (!Number.isFinite(value)) return { ok: false, message: 'Enter a number.' };
  return { ok: true, value };
}

// Issues/Problems Found: Bad inputs were clamped or ignored, so a zero cap rate and an unknown use type never surfaced as errors.
// Fix/Solution Applied: Collect a field error for a non-positive cap rate, an unknown use type, and out-of-range numbers. (Batboy_Supreme)
export function collectInputErrors(state: ProjectState): ProjectInputCheck {
  const check: ProjectInputCheck = { inputErrors: [], fieldErrors: {}, blockingErrors: [] };
  if (!US_JURISDICTIONS[state.stateCode]) {
    fail(check, 'stateCode', `Unknown jurisdiction "${state.stateCode || ''}" was not priced.`, true);
  }
  const cap = Number(state.exitCapRatePct);
  if (!Number.isFinite(cap) || cap <= 0) {
    fail(check, 'exitCapRatePct', 'Exit cap rate must be greater than 0.');
  }

  const ranges: Array<[keyof ProjectState, number, number, string]> = [
    ['seniorDebtPct', 0, 95, 'Senior LTC must be between 0 and 95.'],
    ['mezzOrGrantPct', 0, 100, 'Mezzanine or grant percent must be between 0 and 100.'],
    ['constMonths', 3, 72, 'Draw duration must be between 3 and 72 months.'],
    ['exitSaleCostPct', 0, 15, 'Exit sale cost must be between 0 and 15%.'],
    ['gcConditionsPct', 0, 40, 'General conditions must be between 0 and 40%.'],
    ['gcFeePct', 0, 25, 'GC fee must be between 0 and 25%.'],
    ['insuranceBondPct', 0, 15, 'Insurance and bonding must be between 0 and 15%.'],
    ['designContingencyPct', 0, 30, 'Design contingency must be between 0 and 30%.'],
    ['constContingencyPct', 0, 30, 'Construction contingency must be between 0 and 30%.'],
    ['ownerContingencyPct', 0, 30, 'Owner contingency must be between 0 and 30%.'],
    ['escalationPct', 0, 20, 'Escalation must be between 0 and 20%.'],
    ['aeFeePct', 0, 25, 'A&E fee must be between 0 and 25%.'],
    ['permitsInspectionPct', 0, 15, 'Permits percent must be between 0 and 15%.'],
    ['developerFeePct', 0, 20, 'Developer fee must be between 0 and 20%.'],
    ['seniorRatePct', 0, 25, 'Construction rate must be between 0 and 25%.'],
    ['mezzRatePct', 0, 30, 'Mezzanine rate must be between 0 and 30%.'],
    ['permRatePct', 0, 20, 'Permanent rate must be between 0 and 20%.'],
    ['imperviousPct', 0, 100, 'Impervious cover must be between 0 and 100%.'],
  ];

  for (const [key, min, max, message] of ranges) {
    // Issues/Problems Found: A saved project with no exit sale cost field was checked as if it had the 2% default for new projects.
    // Fix/Solution Applied: Check a missing exit sale cost as the legacy 0% that the calculator uses for it. (Batboy_Supreme)
    const value = key === 'exitSaleCostPct' && state.exitSaleCostPct === undefined
      ? LEGACY_EXIT_SALE_COST_PCT
      : state[key];
    const numeric = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(numeric)) {
      fail(check, String(key), 'Enter a number.');
    } else if (numeric < min || numeric > max) {
      fail(check, String(key), message);
    }
  }

  const feeRateInputs: Array<[string, unknown, string]> = [
    ['originationFeePct', state.originationFeePct, 'Legacy senior origination fee'],
    ['seniorOriginationFeePct', state.seniorOriginationFeePct, 'Senior origination fee'],
    ['mezzOriginationFeePct', state.mezzOriginationFeePct, 'Mezzanine origination fee'],
    ['bondIssuanceCostPct', state.bondIssuanceCostPct, 'Bond issuance cost'],
  ];
  for (const [key, raw, label] of feeRateInputs) {
    if (raw === undefined) continue;
    const value = Number(raw);
    if (!Number.isFinite(value)) fail(check, key, label + ' must be a number.', true);
    else if (value < 0 || value > 20) fail(check, key, label + ' must be between 0 and 20%.', true);
  }
  if (state.seniorOriginationFeeBasis !== undefined &&
      !['SENIOR_COMMITMENT', 'TOTAL_DEBT_COMMITMENTS'].includes(state.seniorOriginationFeeBasis)) {
    fail(check, 'seniorOriginationFeeBasis', 'Select a valid senior fee calculation basis.', true);
  }
  if (state.mezzOriginationFeeBasis !== undefined &&
      !['MEZZ_COMMITMENT', 'TOTAL_DEBT_COMMITMENTS'].includes(state.mezzOriginationFeeBasis)) {
    fail(check, 'mezzOriginationFeeBasis', 'Select a valid mezzanine fee calculation basis.', true);
  }
  if (state.mezzOriginationFeeAppliesToGrant !== undefined &&
      typeof state.mezzOriginationFeeAppliesToGrant !== 'boolean') {
    fail(check, 'mezzOriginationFeeAppliesToGrant', 'Grant fee eligibility must be explicitly true or false.', true);
  }

  const senior = Number(state.seniorDebtPct);
  const mezz = Number(state.mezzOrGrantPct);
  if (Number.isFinite(senior) && Number.isFinite(mezz) && senior + mezz > 100) {
    fail(check, 'mezzOrGrantPct', 'Senior and mezzanine together cannot exceed 100%.');
  }

  const amort = readMoney(state.permAmortYrs);
  if (!Number.isFinite(amort) || amort <= 0) {
    fail(check, 'permAmortYrs', 'Amortization must be greater than 0.', true);
  } else if (amort > 50) {
    fail(check, 'permAmortYrs', 'Amortization must be between 1 and 50 years.');
  }

  // Issues/Problems Found: Land, FF&E, operating reserve, and slot area could be negative, blank, or not a number, and a project with no active scope still produced a development cost.
  // Fix/Solution Applied: Those fields are blocking errors, and a project with no active use is blocking too. (Batboy_Supreme)
  for (const [key, label] of [
    ['landCost', 'Land cost'],
    ['ffeCost', 'FF&E cost'],
    ['operatingReserve', 'Operating reserve'],
  ] as const) {
    const numeric = readMoney(state[key]);
    if (!Number.isFinite(numeric)) fail(check, key, `${label} must be a number.`, true);
    else if (numeric < 0) fail(check, key, `${label} cannot be negative.`, true);
  }

  let validActive = 0;
  for (const slot of state.useTypes || []) {
    if (!slot) continue;
    const gsf = readMoney(slot.gsf);
    if (!Number.isFinite(gsf)) {
      fail(check, `useType.${slot.id}.gsf`, `Slot ${slot.id} gross area must be a number.`, true);
    } else if (gsf < 0) {
      fail(check, `useType.${slot.id}.gsf`, `Slot ${slot.id} gross area cannot be negative.`, true);
    }
    const knownType = Boolean(slot.type && FACILITY_ARCHETYPES[slot.type]);
    if (slot.type && !knownType) {
      // Issues/Problems Found: An unknown use type was calculated as a commercial office, including when a valid use sat in another slot.
      // Fix/Solution Applied: An unknown use type is a blocking error, so no total is published while that scope is dropped. (Batboy_Supreme)
      fail(check, `useType.${slot.id}`, `Unknown use type "${String(slot.type)}" was not calculated.`, true);
    }
    if (slot.active && knownType && Number.isFinite(gsf) && gsf > 0) validActive += 1;
  }
  if (validActive === 0) {
    fail(check, 'useTypes', 'At least one use type with area must be active.', true);
  }

  return check;
}
