import { US_JURISDICTIONS } from '../data/jurisdictions';
import {
  CountySubdivisionTerm,
  FL_HVHZ_COUNTIES,
  LOCAL_AHJ_PROFILES,
  LocalAhjProfile,
  STATE_LOCAL_SUGGESTIONS,
  STATE_METRO_ONLY_TAGS,
  StateLocalSuggestions,
  TX_COASTAL_WPI8_CITIES,
  TX_COASTAL_WPI8_COUNTIES,
} from '../data/localAhjProfiles';
import { ProjectState, USJurisdiction } from '../types/project';

export interface ResolvedLocalJurisdiction {
  countyTerm: CountySubdivisionTerm;
  countyClean: string;
  cityClean: string;
  hasLocalInput: boolean;
  hasLocalAdjustments: boolean;
  matchedProfile: LocalAhjProfile | null;
  isCustomUnlistedAhj: boolean;
  shortLocationLabel: string;
  fullLocationLabel: string;
  adoptedLocalCode: string;
  ahjAuthority: string;
  resolvedPlumbing: string;
  localStormwaterAuthority: string;
  effectiveWindMph: number;
  effectiveSeismic: string;
  effectiveFrostIn: number;
  effectiveCci: number;
  effectiveLabor: number;
  effectiveTaxPct: number;
  activeMetroTags: Set<string>;
  excludedMetroTags: Set<string>;
  adaptationSummary: string;
  suggestions: StateLocalSuggestions;
}

export function sanitizeLocationText(input: unknown, maxLen = 72): string {
  if (typeof input !== 'string') return '';
  return input.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, maxLen);
}

export function clampLocalCciAdj(input: unknown): number {
  const num = Number(input);
  if (!Number.isFinite(num)) return 0;
  return Math.min(60, Math.max(-35, Math.round(num * 100) / 100));
}

export function clampLocalTaxAdd(input: unknown): number {
  const num = Number(input);
  if (!Number.isFinite(num)) return 0;
  return Math.min(12, Math.max(-5, Math.round(num * 1000) / 1000));
}

function normalizeToken(value: string, termToStrip?: string): string {
  let s = value.trim().toLowerCase().replace(/\s+/g, ' ');
  s = s.replace(/\s*\([^)]*\)\s*/g, ' ').trim();
  const suffixes = [
    'county',
    'parish',
    'borough',
    'municipio',
    'municipality',
    'city and county of',
    'city of',
    'district',
  ];
  if (termToStrip) suffixes.unshift(termToStrip.toLowerCase());
  for (const suf of suffixes) {
    if (s.endsWith(` ${suf}`)) {
      s = s.slice(0, -(suf.length + 1)).trim();
    }
    if (s.startsWith(`${suf} `)) {
      s = s.slice(suf.length + 1).trim();
    }
  }
  return s;
}

export function getProfilesForState(stateCode: string): LocalAhjProfile[] {
  return LOCAL_AHJ_PROFILES.filter((p) => p.stateCode === stateCode);
}

export function applyLocalAhjPreset(state: ProjectState, presetId: string): ProjectState {
  if (!presetId) {
    return clearLocalJurisdiction(state);
  }
  if (presetId === 'CUSTOM') {
    return {
      ...state,
      localAhjPresetId: 'CUSTOM',
    };
  }
  const profile = LOCAL_AHJ_PROFILES.find(
    (p) => p.id === presetId && p.stateCode === state.stateCode
  );
  if (!profile) return state;
  return {
    ...state,
    localAhjPresetId: profile.id,
    countyName: profile.defaultCounty,
    cityName: profile.defaultCity,
    localCciAdjPct: profile.defaultCciAdjPct,
    localTaxAddPct: profile.defaultTaxAddPct,
    localCodeNote: '',
  };
}

export function clearLocalJurisdiction(state: ProjectState): ProjectState {
  return {
    ...state,
    countyName: '',
    cityName: '',
    localAhjPresetId: '',
    localCciAdjPct: 0,
    localTaxAddPct: 0,
    localCodeNote: '',
  };
}

export function applyStateChangeWithLocalReset(
  state: ProjectState,
  nextStateCode: string
): ProjectState {
  if (nextStateCode === state.stateCode) return state;
  return {
    ...clearLocalJurisdiction(state),
    stateCode: nextStateCode,
  };
}

export function jurisdictionForCode(code: string): { jurisdiction: USJurisdiction; recognized: boolean } {
  const known = US_JURISDICTIONS[code];
  if (known) return { jurisdiction: known, recognized: true };
  // Issues/Problems Found: An unrecognized state code was priced as Texas.
  // Fix/Solution Applied: Leave cost, labor, and tax at zero and block the result instead of publishing a Texas price. (Batboy_Supreme)
  return {
    recognized: false,
    jurisdiction: {
      ...US_JURISDICTIONS.TX,
      code: code || '??',
      name: 'Unknown jurisdiction',
      cci: 0,
      labor: 0,
      tax: 0,
      adoptedCode: 'Unknown jurisdiction',
      buildingCodeFamily: 'Unknown — select a US state or territory',
      specialtyCodes: ['State code was not recognized'],
    },
  };
}

export function resolveLocalJurisdiction(state: ProjectState): ResolvedLocalJurisdiction {
  const jur = jurisdictionForCode(state.stateCode).jurisdiction;
  const suggestions = STATE_LOCAL_SUGGESTIONS[jur.code] || {
    countyTerm: 'County',
    counties: [`${jur.name} County`],
    cities: [jur.name],
  };
  const countyTerm = suggestions.countyTerm;
  const countyClean = sanitizeLocationText(state.countyName).trim();
  const cityClean = sanitizeLocationText(state.cityName).trim();
  const cciAdjPct = clampLocalCciAdj(state.localCciAdjPct);
  const taxAddPct = clampLocalTaxAdd(state.localTaxAddPct);

  const hasLocalInput = Boolean(countyClean || cityClean);
  const hasLocalAdjustments = cciAdjPct !== 0 || taxAddPct !== 0;

  const normCounty = normalizeToken(countyClean, countyTerm);
  const normCity = normalizeToken(cityClean, 'city');

  const stateProfiles = getProfilesForState(jur.code);
  let matchedProfile: LocalAhjProfile | null = null;

  if (state.localAhjPresetId && state.localAhjPresetId !== 'CUSTOM') {
    matchedProfile = stateProfiles.find((p) => p.id === state.localAhjPresetId) || null;
  }
  if (!matchedProfile && hasLocalInput) {
    // Prefer exact city match first (critical when Cook County has Chicago vs Evanston/Schaumburg)
    if (normCity) {
      matchedProfile =
        stateProfiles.find((p) => p.matchCities.includes(normCity)) || null;
    }
    if (!matchedProfile && normCounty) {
      matchedProfile =
        stateProfiles.find((p) => p.matchCounties.includes(normCounty)) || null;
    }
  }

  const cciMult = 1 + cciAdjPct / 100;
  const effectiveCci = Math.round(jur.cci * cciMult * 1000) / 1000;
  const effectiveLabor = Math.round(jur.labor * cciMult * 1000) / 1000;
  const effectiveTaxPct = Math.max(
    0,
    Math.round((jur.tax + taxAddPct) * 1000) / 1000
  );

  // Build formatted display labels cleanly whether user typed "Erie" or "Erie County"
  const formattedCounty = countyClean
    ? countyClean.toLowerCase().includes(countyTerm.toLowerCase())
      ? countyClean
      : `${countyClean} ${countyTerm}`
    : '';

  const shortLocationLabel =
    cityClean && formattedCounty
      ? `${cityClean} (${formattedCounty}), ${jur.code}`
      : cityClean
        ? `${cityClean}, ${jur.code}`
        : formattedCounty
          ? `${formattedCounty}, ${jur.code}`
          : `${jur.name} (${jur.code})`;

  const fullLocationLabel = hasLocalInput
    ? `${shortLocationLabel} — ${jur.name}`
    : `${jur.name} (${jur.code} Statewide Baseline)`;

  let adoptedLocalCode = matchedProfile ? matchedProfile.adoptedLocalCode : jur.adoptedCode;
  let ahjAuthority = matchedProfile
    ? matchedProfile.ahjAuthority
    : cityClean
      ? `City of ${cityClean} Building Dept. (${jur.enforcementModel})`
      : formattedCounty
        ? `${formattedCounty} Building & Permitting Dept. (${jur.enforcementModel})`
        : `${jur.name} Statewide / Local AHJ Baseline`;
  let resolvedPlumbing = matchedProfile?.plumbingOverride || jur.plumbingCode;
  let localStormwaterAuthority =
    matchedProfile?.localStormwaterAuthority || jur.stormwaterAuthority;
  let effectiveWindMph = matchedProfile?.windMphOverride ?? jur.windMph;
  let effectiveSeismic = matchedProfile?.seismicOverride || jur.seismic;
  let effectiveFrostIn = matchedProfile?.frostDepthInOverride ?? jur.frostDepthIn;

  const activeMetroTags = new Set<string>(matchedProfile?.activeMetroTags || []);
  const stateMetroTags = STATE_METRO_ONLY_TAGS[jur.code] || [];
  const excludedMetroTags = new Set<string>();

  // State-specific intelligent fallbacks for unlisted custom counties & cities
  let customRuleNote = '';
  if (!matchedProfile && hasLocalInput) {
    if (jur.code === 'FL') {
      const isHvhz = FL_HVHZ_COUNTIES.includes(normCounty);
      if (!isHvhz) {
        effectiveWindMph = 140;
        adoptedLocalCode = 'FBC 8th Ed Statewide (Non-HVHZ · FL Product Approval)';
        customRuleNote =
          'Non-HVHZ Florida locality: applies Statewide FL Product Approval (outside Miami-Dade/Broward HVHZ).';
      }
    } else if (jur.code === 'NY') {
      adoptedLocalCode = 'NYS Uniform Fire Prevention & Building Code (BCNYS / ECCCNYS)';
      resolvedPlumbing = 'Plumbing Code of New York State (PCNYS — IPC-based)';
      customRuleNote =
        'Outside NYC 5 Boroughs: enforces NYS Uniform Code & ECCCNYS; NYC-only Local Law 97 / FDNY / DOB NOW overlays suppressed.';
    } else if (jur.code === 'IL') {
      adoptedLocalCode = '2021 IBC Statewide Baseline (IL PA 103-0510) + Local Municipal Amendments';
      resolvedPlumbing = 'Illinois State Plumbing Code (77 IAC 890)';
      customRuleNote =
        'Outside City of Chicago: enforces 2021 IBC floor & IL 77 IAC 890 Plumbing; Chicago-only Title 14E metal-conduit overlay suppressed.';
    } else if (jur.code === 'TX') {
      const isCoastalTx =
        TX_COASTAL_WPI8_COUNTIES.includes(normCounty) ||
        TX_COASTAL_WPI8_CITIES.includes(normCity);
      if (isCoastalTx) {
        activeMetroTags.add('TX_WPI8');
        effectiveWindMph = 150;
        adoptedLocalCode = '2021 IBC + TX TDI Coastal Windstorm (WPI-8 Mandatory)';
        customRuleNote =
          'First-tier Texas Gulf Coast locality: activates TDI WPI-8 windstorm engineering certification.';
      } else {
        effectiveWindMph = 115;
        adoptedLocalCode = 'Local Municipal Home-Rule IBC (2021/2024) + TX SECO Energy & TAS';
        customRuleNote =
          'Inland Texas Home-Rule municipality: confirm local city IPC vs. UPC plumbing ordinance & TDLR RAS registration; coastal WPI-8 overlay suppressed.';
      }
    }
  }

  // Whenever user specifies a local city/county in a state with single-metro tags, exclude any tag not active for this locality
  if (hasLocalInput) {
    for (const tag of stateMetroTags) {
      if (!activeMetroTags.has(tag)) {
        excludedMetroTags.add(tag);
      }
    }
  }

  const isCustomUnlistedAhj = hasLocalInput && !matchedProfile;

  let adaptationSummary = '';
  if (matchedProfile) {
    adaptationSummary = matchedProfile.adaptationNote;
  } else if (hasLocalInput) {
    adaptationSummary =
      customRuleNote ||
      `Custom ${jur.enforcementModel} AHJ active for ${shortLocationLabel}: inherits ${jur.name} codes (${jur.buildingCodeFamily}) with editable local cost/labor and sales-tax adjustments.`;
  } else {
    adaptationSummary = `Statewide ${jur.name} baseline active. Select a local metro profile or enter any ${countyTerm.toLowerCase()} and city to tailor local AHJ rules, metro overlays, and municipal tax/cost factors.`;
  }

  return {
    countyTerm,
    countyClean,
    cityClean,
    hasLocalInput,
    hasLocalAdjustments,
    matchedProfile,
    isCustomUnlistedAhj,
    shortLocationLabel,
    fullLocationLabel,
    adoptedLocalCode,
    ahjAuthority,
    resolvedPlumbing,
    localStormwaterAuthority,
    effectiveWindMph,
    effectiveSeismic,
    effectiveFrostIn,
    effectiveCci,
    effectiveLabor,
    effectiveTaxPct,
    activeMetroTags,
    excludedMetroTags,
    adaptationSummary,
    suggestions,
  };
}
