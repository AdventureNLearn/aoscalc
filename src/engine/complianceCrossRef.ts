import { FACILITY_ARCHETYPES } from '../data/archetypes';
import { US_COMPLIANCE_LIBRARY } from '../data/complianceLibrary';
import { JURISDICTION_LIST, US_JURISDICTIONS } from '../data/jurisdictions';
import { ResolvedLocalJurisdiction } from './localAhj';
import {
  ComplianceScopeMode,
  ComplianceStandard,
  FacilityArchetypeKey,
  RegulatoryDomainId,
  RegulatoryDomainMeta,
  RegulatorySubCategory,
  RoleId,
  USJurisdiction,
} from '../types/project';

export type ComparisonVerdict =
  | 'SAME_EQUIVALENT'
  | 'A_STRICTER'
  | 'B_STRICTER'
  | 'DISTINCT_REGIME';

export interface JurisdictionComparisonRow {
  dimension: string;
  valueA: string;
  valueB: string;
  verdict: ComparisonVerdict;
  summary: string;
  governingDesignOnce: string;
}

export interface JurisdictionComparisonResult {
  jurA: USJurisdiction;
  jurB: USJurisdiction;
  sameCount: number;
  aStricterCount: number;
  bStricterCount: number;
  distinctCount: number;
  overallGuidance: string;
  rows: JurisdictionComparisonRow[];
}

export interface ReciprocalJurisdictionSummary {
  active: USJurisdiction;
  sameFamily: USJurisdiction[];
  satisfiedByActive: USJurisdiction[];
  stricterOrCustom: USJurisdiction[];
}

const STRINGENCY_SCORE: Record<USJurisdiction['stringencyTier'], number> = {
  'Local AHJ': 1,
  'Standard Model': 2,
  Enhanced: 3,
  'Ultra-Strict': 4,
};

function parseIbcYear(family: string): number {
  const match = family.match(/20(24|21|18|15|12)/);
  if (match) return Number(`20${match[1]}`);
  return 2021;
}

function parseMaxSeismicRank(seismic: string): number {
  const s = seismic.toUpperCase();
  if (s.includes('F')) return 6;
  if (s.includes('E')) return 5;
  if (s.includes('D')) return 4;
  if (s.includes('C')) return 3;
  if (s.includes('B')) return 2;
  return 1;
}

function isStatePlanOsha(regime: string): boolean {
  return regime.toLowerCase().includes('state-plan');
}

function normalizePlumbingGroup(
  plumbing: string
): 'IPC' | 'UPC' | 'DUAL' | 'CUSTOM' {
  const p = plumbing.toUpperCase();
  if (
    p.includes('NSPC') ||
    p.includes('77 IAC') ||
    p.includes('248 CMR') ||
    p.includes('SPS 38') ||
    p.includes('815 KAR') ||
    p.includes('STATE CUSTOM')
  ) {
    return 'CUSTOM';
  }
  const hasIpc = p.includes('IPC');
  const hasUpc = p.includes('UPC') || p.includes('CPC');
  if (hasIpc && hasUpc) return 'DUAL';
  if (hasUpc) return 'UPC';
  return 'IPC';
}

export function compareJurisdictions(
  codeA: string,
  codeB: string
): JurisdictionComparisonResult {
  const jurA = US_JURISDICTIONS[codeA] || US_JURISDICTIONS.TX;
  const jurB = US_JURISDICTIONS[codeB] || US_JURISDICTIONS.CA;

  const rows: JurisdictionComparisonRow[] = [];

  // 1. Building Code Family & Amendments
  const tierA = STRINGENCY_SCORE[jurA.stringencyTier];
  const tierB = STRINGENCY_SCORE[jurB.stringencyTier];
  const yrA = parseIbcYear(jurA.buildingCodeFamily);
  const yrB = parseIbcYear(jurB.buildingCodeFamily);
  if (jurA.code === jurB.code || (jurA.reciprocityGroup === jurB.reciprocityGroup && tierA === tierB && yrA === yrB)) {
    rows.push({
      dimension: 'Building Code & Amendments',
      valueA: `${jurA.buildingCodeFamily} (${jurA.stringencyTier})`,
      valueB: `${jurB.buildingCodeFamily} (${jurB.stringencyTier})`,
      verdict: 'SAME_EQUIVALENT',
      summary: 'Both jurisdictions share the same model IBC baseline and overall stringency tier.',
      governingDesignOnce: `${jurA.buildingCodeFamily} (verify local city amendments)`,
    });
  } else if (
    (jurA.reciprocityGroup === 'CA-T24' || jurA.reciprocityGroup === 'FL-FBC' || jurA.reciprocityGroup === 'NY-NYC') &&
    (jurB.reciprocityGroup === 'CA-T24' || jurB.reciprocityGroup === 'FL-FBC' || jurB.reciprocityGroup === 'NY-NYC')
  ) {
    rows.push({
      dimension: 'Building Code & Amendments',
      valueA: `${jurA.buildingCodeFamily} (${jurA.stringencyTier})`,
      valueB: `${jurB.buildingCodeFamily} (${jurB.stringencyTier})`,
      verdict: 'DISTINCT_REGIME',
      summary: 'Both maintain bespoke custom state/metro building codes with non-interchangeable forms and specialty overlays.',
      governingDesignOnce: `Dual-compliance envelope: ${jurA.code} + ${jurB.code} specialty checks`,
    });
  } else if (tierA > tierB || (tierA === tierB && yrA > yrB)) {
    rows.push({
      dimension: 'Building Code & Amendments',
      valueA: `${jurA.buildingCodeFamily} (${jurA.stringencyTier})`,
      valueB: `${jurB.buildingCodeFamily} (${jurB.stringencyTier})`,
      verdict: 'A_STRICTER',
      summary: `${jurA.code} enforces a newer or more stringent statewide building code baseline than ${jurB.code}.`,
      governingDesignOnce: `Design to ${jurA.code} (${jurA.buildingCodeFamily})`,
    });
  } else {
    rows.push({
      dimension: 'Building Code & Amendments',
      valueA: `${jurA.buildingCodeFamily} (${jurA.stringencyTier})`,
      valueB: `${jurB.buildingCodeFamily} (${jurB.stringencyTier})`,
      verdict: 'B_STRICTER',
      summary: `${jurB.code} enforces a newer or more stringent statewide building code baseline than ${jurA.code}.`,
      governingDesignOnce: `Design to ${jurB.code} (${jurB.buildingCodeFamily})`,
    });
  }

  // 2. Energy & Carbon Efficiency
  if (jurA.energyRank === jurB.energyRank) {
    rows.push({
      dimension: 'Energy & Carbon Efficiency',
      valueA: `${jurA.energyCode} (Tier ${jurA.energyRank}/5)`,
      valueB: `${jurB.energyCode} (Tier ${jurB.energyRank}/5)`,
      verdict: 'SAME_EQUIVALENT',
      summary: 'Comparable commercial/residential thermal envelope, HVAC efficiency, and commissioning stringency.',
      governingDesignOnce: `ASHRAE 90.1-2022 / ${jurA.energyCode}`,
    });
  } else if (jurA.energyRank > jurB.energyRank) {
    rows.push({
      dimension: 'Energy & Carbon Efficiency',
      valueA: `${jurA.energyCode} (Tier ${jurA.energyRank}/5)`,
      valueB: `${jurB.energyCode} (Tier ${jurB.energyRank}/5)`,
      verdict: 'A_STRICTER',
      summary: `${jurA.code} requires tighter envelope R-values, controls, or electrification than ${jurB.code}.`,
      governingDesignOnce: `Design to ${jurA.code} (${jurA.energyCode})`,
    });
  } else {
    rows.push({
      dimension: 'Energy & Carbon Efficiency',
      valueA: `${jurA.energyCode} (Tier ${jurA.energyRank}/5)`,
      valueB: `${jurB.energyCode} (Tier ${jurB.energyRank}/5)`,
      verdict: 'B_STRICTER',
      summary: `${jurB.code} requires tighter envelope R-values, controls, or electrification than ${jurA.code}.`,
      governingDesignOnce: `Design to ${jurB.code} (${jurB.energyCode})`,
    });
  }

  // 3. Plumbing & Water Piping Regime
  const plumbA = normalizePlumbingGroup(jurA.plumbingCode);
  const plumbB = normalizePlumbingGroup(jurB.plumbingCode);
  const plumbLabel = (g: 'IPC' | 'UPC' | 'DUAL' | 'CUSTOM') =>
    g === 'DUAL' ? 'IPC / UPC (Local Option)' : g === 'CUSTOM' ? 'State-Custom' : g;

  if (jurA.code === jurB.code) {
    rows.push({
      dimension: 'Plumbing & Piping Regime',
      valueA: jurA.plumbingCode,
      valueB: jurB.plumbingCode,
      verdict: 'SAME_EQUIVALENT',
      summary: 'Identical jurisdiction plumbing code.',
      governingDesignOnce: jurA.plumbingCode,
    });
  } else if (plumbA === plumbB && (plumbA === 'IPC' || plumbA === 'UPC')) {
    rows.push({
      dimension: 'Plumbing & Piping Regime',
      valueA: jurA.plumbingCode,
      valueB: jurB.plumbingCode,
      verdict: 'SAME_EQUIVALENT',
      summary: `Both jurisdictions follow the ${plumbA} model plumbing framework (fixture units, venting, and piping align).`,
      governingDesignOnce: `${plumbA} 2024 Model Standard`,
    });
  } else {
    rows.push({
      dimension: 'Plumbing & Piping Regime',
      valueA: jurA.plumbingCode,
      valueB: jurB.plumbingCode,
      verdict: 'DISTINCT_REGIME',
      summary: `Different plumbing code families (${plumbLabel(plumbA)} vs. ${plumbLabel(plumbB)}); venting, Air Admittance Valves, and pipe materials require local AHJ alignment.`,
      governingDesignOnce:
        plumbA === 'UPC' || plumbB === 'UPC' || plumbA === 'DUAL' || plumbB === 'DUAL'
          ? 'UPC full-venting layout + confirm local city IPC/UPC adoption'
          : `Apply state-custom plumbing specs (${jurA.plumbingCode} / ${jurB.plumbingCode})`,
    });
  }

  // 4. Accessibility & Civil Rights
  if (jurA.accessibilityExceedsADA && !jurB.accessibilityExceedsADA) {
    rows.push({
      dimension: 'Accessibility & Civil Rights',
      valueA: jurA.accessibilityCode,
      valueB: jurB.accessibilityCode,
      verdict: 'A_STRICTER',
      summary: `${jurA.code} enforces state-enhanced accessibility rules exceeding 2010 Federal ADA; ${jurB.code} tracks Federal ADA / ICC A117.1.`,
      governingDesignOnce: `Design to ${jurA.code} (${jurA.accessibilityCode})`,
    });
  } else if (!jurA.accessibilityExceedsADA && jurB.accessibilityExceedsADA) {
    rows.push({
      dimension: 'Accessibility & Civil Rights',
      valueA: jurA.accessibilityCode,
      valueB: jurB.accessibilityCode,
      verdict: 'B_STRICTER',
      summary: `${jurB.code} enforces state-enhanced accessibility rules exceeding 2010 Federal ADA; ${jurA.code} tracks Federal ADA / ICC A117.1.`,
      governingDesignOnce: `Design to ${jurB.code} (${jurB.accessibilityCode})`,
    });
  } else if (jurA.accessibilityExceedsADA && jurB.accessibilityExceedsADA && jurA.code !== jurB.code) {
    rows.push({
      dimension: 'Accessibility & Civil Rights',
      valueA: jurA.accessibilityCode,
      valueB: jurB.accessibilityCode,
      verdict: 'DISTINCT_REGIME',
      summary: 'Both states exceed 2010 Federal ADA with state-specific clearance, registration, or scoping overlays.',
      governingDesignOnce: 'Envelope both state access checklists + ICC A117.1-2017 (67" turning)',
    });
  } else {
    rows.push({
      dimension: 'Accessibility & Civil Rights',
      valueA: jurA.accessibilityCode,
      valueB: jurB.accessibilityCode,
      verdict: 'SAME_EQUIVALENT',
      summary: 'Both jurisdictions align with 2010 Federal ADA Standards and ICC A117.1.',
      governingDesignOnce: '2010 ADA Standards + ICC A117.1-2017',
    });
  }

  // 5. Wind, Seismic & Frost Loads
  const seisA = parseMaxSeismicRank(jurA.seismic);
  const seisB = parseMaxSeismicRank(jurB.seismic);
  const windDelta = jurA.windMph - jurB.windMph;
  const frostDelta = jurA.frostDepthIn - jurB.frostDepthIn;
  const valLoadA = `${jurA.windMph} mph · ${jurA.seismic} · ${jurA.frostDepthIn}" frost`;
  const valLoadB = `${jurB.windMph} mph · ${jurB.seismic} · ${jurB.frostDepthIn}" frost`;
  const maxWind = Math.max(jurA.windMph, jurB.windMph);
  const maxSeis = seisA >= seisB ? jurA.seismic : jurB.seismic;
  const maxFrost = Math.max(jurA.frostDepthIn, jurB.frostDepthIn);

  if (Math.abs(windDelta) <= 5 && seisA === seisB && Math.abs(frostDelta) <= 6) {
    rows.push({
      dimension: 'Wind, Seismic & Frost Loads',
      valueA: valLoadA,
      valueB: valLoadB,
      verdict: 'SAME_EQUIVALENT',
      summary: 'Structural environmental load envelopes are closely aligned across wind, seismic, and frost depth.',
      governingDesignOnce: `ASCE 7-22 (${maxWind} mph, ${maxSeis}, ${maxFrost}" frost)`,
    });
  } else if (jurA.windMph >= jurB.windMph && seisA >= seisB) {
    rows.push({
      dimension: 'Wind, Seismic & Frost Loads',
      valueA: valLoadA,
      valueB: valLoadB,
      verdict: 'A_STRICTER',
      summary: `${jurA.code} governs lateral wind/seismic demand (${jurA.windMph} mph, ${jurA.seismic}).`,
      governingDesignOnce: `ASCE 7-22 Envelope: ${maxWind} mph · ${maxSeis} · ${maxFrost}" frost`,
    });
  } else if (jurB.windMph >= jurA.windMph && seisB >= seisA) {
    rows.push({
      dimension: 'Wind, Seismic & Frost Loads',
      valueA: valLoadA,
      valueB: valLoadB,
      verdict: 'B_STRICTER',
      summary: `${jurB.code} governs lateral wind/seismic demand (${jurB.windMph} mph, ${jurB.seismic}).`,
      governingDesignOnce: `ASCE 7-22 Envelope: ${maxWind} mph · ${maxSeis} · ${maxFrost}" frost`,
    });
  } else {
    rows.push({
      dimension: 'Wind, Seismic & Frost Loads',
      valueA: valLoadA,
      valueB: valLoadB,
      verdict: 'DISTINCT_REGIME',
      summary: `${jurA.windMph > jurB.windMph ? jurA.code : jurB.code} governs wind (${maxWind} mph) while ${seisA > seisB ? jurA.code : jurB.code} governs seismic (${maxSeis}).`,
      governingDesignOnce: `Combined Envelope: ${maxWind} mph Wind + ${maxSeis} + ${maxFrost}" Frost`,
    });
  }

  // 6. Stormwater & Environmental Permitting
  if (jurA.code === jurB.code) {
    rows.push({
      dimension: 'Stormwater & Environmental',
      valueA: jurA.stormwaterAuthority,
      valueB: jurB.stormwaterAuthority,
      verdict: 'SAME_EQUIVALENT',
      summary: 'Identical stormwater permitting authority.',
      governingDesignOnce: jurA.stormwaterAuthority,
    });
  } else {
    const strictStormStates = new Set(['CA', 'DC', 'MD', 'NJ', 'WA', 'OR', 'MA', 'NY', 'VA', 'FL']);
    const sA = strictStormStates.has(jurA.code);
    const sB = strictStormStates.has(jurB.code);
    if (sA && !sB) {
      rows.push({
        dimension: 'Stormwater & Environmental',
        valueA: jurA.stormwaterAuthority,
        valueB: jurB.stormwaterAuthority,
        verdict: 'A_STRICTER',
        summary: `${jurA.code} mandates strict post-construction LID / onsite retention beyond baseline EPA NPDES CGP.`,
        governingDesignOnce: `${jurA.code} LID/Retention Standards + EPA NPDES`,
      });
    } else if (!sA && sB) {
      rows.push({
        dimension: 'Stormwater & Environmental',
        valueA: jurA.stormwaterAuthority,
        valueB: jurB.stormwaterAuthority,
        verdict: 'B_STRICTER',
        summary: `${jurB.code} mandates strict post-construction LID / onsite retention beyond baseline EPA NPDES CGP.`,
        governingDesignOnce: `${jurB.code} LID/Retention Standards + EPA NPDES`,
      });
    } else {
      rows.push({
        dimension: 'Stormwater & Environmental',
        valueA: jurA.stormwaterAuthority,
        valueB: jurB.stormwaterAuthority,
        verdict: 'SAME_EQUIVALENT',
        summary: sA
          ? 'Both enforce stringent post-construction LID/water-quality retention standards above Federal EPA NPDES.'
          : 'Both align on the Federal EPA NPDES CGP (>=1 acre) and MS4 detention baseline.',
        governingDesignOnce: 'EPA NPDES CGP + Onsite LID Retention (1.2"+ storm)',
      });
    }
  }

  // 7. OSHA & Jobsite Safety Regime
  const stateOshaA = isStatePlanOsha(jurA.oshaRegime);
  const stateOshaB = isStatePlanOsha(jurB.oshaRegime);
  if (!stateOshaA && !stateOshaB) {
    rows.push({
      dimension: 'Construction & Workplace OSHA',
      valueA: jurA.oshaRegime,
      valueB: jurB.oshaRegime,
      verdict: 'SAME_EQUIVALENT',
      summary: 'Both jurisdictions operate directly under Federal OSHA 29 CFR 1926 / 1910.',
      governingDesignOnce: 'Federal OSHA 29 CFR 1926 & 1910',
    });
  } else if (stateOshaA && !stateOshaB) {
    rows.push({
      dimension: 'Construction & Workplace OSHA',
      valueA: jurA.oshaRegime,
      valueB: jurB.oshaRegime,
      verdict: 'A_STRICTER',
      summary: `${jurA.code} operates a State-Plan OSHA program with supplemental safety/heat/IIPP rules exceeding Federal OSHA.`,
      governingDesignOnce: `Follow ${jurA.oshaRegime}`,
    });
  } else if (!stateOshaA && stateOshaB) {
    rows.push({
      dimension: 'Construction & Workplace OSHA',
      valueA: jurA.oshaRegime,
      valueB: jurB.oshaRegime,
      verdict: 'B_STRICTER',
      summary: `${jurB.code} operates a State-Plan OSHA program with supplemental safety/heat/IIPP rules exceeding Federal OSHA.`,
      governingDesignOnce: `Follow ${jurB.oshaRegime}`,
    });
  } else {
    rows.push({
      dimension: 'Construction & Workplace OSHA',
      valueA: jurA.oshaRegime,
      valueB: jurB.oshaRegime,
      verdict: jurA.code === jurB.code ? 'SAME_EQUIVALENT' : 'DISTINCT_REGIME',
      summary: 'Both operate independent State-Plan OSHA agencies exceeding Federal OSHA baseline.',
      governingDesignOnce: 'Cal/OSHA / WISHA high-water mark safety plan',
    });
  }

  // 8. Enforcement Model & Permitting Governance
  if (jurA.enforcementModel === jurB.enforcementModel) {
    rows.push({
      dimension: 'Enforcement & AHJ Governance',
      valueA: jurA.enforcementModel,
      valueB: jurB.enforcementModel,
      verdict: 'SAME_EQUIVALENT',
      summary: `Both follow a ${jurA.enforcementModel} permitting governance structure.`,
      governingDesignOnce: jurA.enforcementModel,
    });
  } else {
    rows.push({
      dimension: 'Enforcement & AHJ Governance',
      valueA: jurA.enforcementModel,
      valueB: jurB.enforcementModel,
      verdict: 'DISTINCT_REGIME',
      summary: `${jurA.code} uses ${jurA.enforcementModel} while ${jurB.code} uses ${jurB.enforcementModel}; verify municipal vs. state plan-review agency authority.`,
      governingDesignOnce: 'Confirm local city/county amendments + state specialty agency filings',
    });
  }

  const sameCount = rows.filter((r) => r.verdict === 'SAME_EQUIVALENT').length;
  const aStricterCount = rows.filter((r) => r.verdict === 'A_STRICTER').length;
  const bStricterCount = rows.filter((r) => r.verdict === 'B_STRICTER').length;
  const distinctCount = rows.filter((r) => r.verdict === 'DISTINCT_REGIME').length;

  let overallGuidance = '';
  if (jurA.code === jurB.code) {
    overallGuidance = `Select a second jurisdiction to cross-reference how ${jurA.name} codes compare across the United States.`;
  } else if (aStricterCount > bStricterCount && distinctCount <= 2) {
    overallGuidance = `Designing to ${jurA.name} (${jurA.code}) satisfies or exceeds ${jurB.name} (${jurB.code}) on ${sameCount + aStricterCount} of 8 regulatory pillars. Verify ${distinctCount + bStricterCount} local/plumbing/load differences before permit filing.`;
  } else if (bStricterCount > aStricterCount && distinctCount <= 2) {
    overallGuidance = `Designing to ${jurB.name} (${jurB.code}) satisfies or exceeds ${jurA.name} (${jurA.code}) on ${sameCount + bStricterCount} of 8 regulatory pillars. Verify ${distinctCount + aStricterCount} local/plumbing/load differences before permit filing.`;
  } else {
    overallGuidance = `${jurA.code} and ${jurB.code} govern different regulatory dimensions (${aStricterCount} ${jurA.code}-stricter, ${bStricterCount} ${jurB.code}-stricter, ${distinctCount} distinct regimes). Use the "Design-Once Governing Standard" column for multi-state prototypes.`;
  }

  return {
    jurA,
    jurB,
    sameCount,
    aStricterCount,
    bStricterCount,
    distinctCount,
    overallGuidance,
    rows,
  };
}

export function getReciprocalJurisdictions(
  stateCode: string
): ReciprocalJurisdictionSummary {
  const active = US_JURISDICTIONS[stateCode] || US_JURISDICTIONS.TX;
  const activeTier = STRINGENCY_SCORE[active.stringencyTier];
  const activeIbcYr = parseIbcYear(active.buildingCodeFamily);

  const sameFamily: USJurisdiction[] = [];
  const satisfiedByActive: USJurisdiction[] = [];
  const stricterOrCustom: USJurisdiction[] = [];

  for (const j of JURISDICTION_LIST) {
    if (j.code === active.code) continue;

    const jTier = STRINGENCY_SCORE[j.stringencyTier];
    const jIbcYr = parseIbcYear(j.buildingCodeFamily);

    if (j.reciprocityGroup === active.reciprocityGroup) {
      sameFamily.push(j);
    }

    const activeSatisfiesEnergy = active.energyRank >= j.energyRank;
    const activeSatisfiesTier = activeTier >= jTier && activeIbcYr >= jIbcYr;
    const jIsCustom =
      j.reciprocityGroup === 'CA-T24' ||
      j.reciprocityGroup === 'FL-FBC' ||
      j.reciprocityGroup === 'NY-NYC' ||
      j.reciprocityGroup === 'TROPICAL-TERRITORY';

    if (activeSatisfiesEnergy && activeSatisfiesTier && !jIsCustom) {
      satisfiedByActive.push(j);
    } else if (
      jTier > activeTier ||
      j.energyRank > active.energyRank ||
      jIsCustom
    ) {
      stricterOrCustom.push(j);
    }
  }

  return {
    active,
    sameFamily,
    satisfiedByActive,
    stricterOrCustom,
  };
}

export function getVisibleSubCategories(
  domain: RegulatoryDomainMeta,
  stateCode: string,
  scopeMode: ComplianceScopeMode,
  localContext?: ResolvedLocalJurisdiction
): RegulatorySubCategory[] {
  if (scopeMode === 'ALL_US') {
    return domain.subCategories;
  }
  return domain.subCategories.filter((sub) => {
    const stateOk = !sub.stateScope || sub.stateScope.includes(stateCode);
    const metroOk =
      !sub.metroOnlyTag || !localContext?.excludedMetroTags.has(sub.metroOnlyTag);
    return stateOk && metroOk;
  });
}

export interface ComplianceFilterParams {
  stateCode: string;
  activeArchetypes: Set<FacilityArchetypeKey>;
  domainId: RegulatoryDomainId | 'ALL';
  subCategoryId: string | 'ALL';
  phaseFilter: string | 'ALL';
  roleFilter: RoleId;
  scopeMode: ComplianceScopeMode;
  searchQuery: string;
  localContext?: ResolvedLocalJurisdiction;
}

export function expandComplianceArchetypes(
  activeTypes: Iterable<FacilityArchetypeKey>
): Set<FacilityArchetypeKey> {
  const expanded = new Set<FacilityArchetypeKey>();
  for (const key of activeTypes) {
    expanded.add(key);
    const arch = FACILITY_ARCHETYPES[key];
    if (arch?.complianceParentKey) {
      expanded.add(arch.complianceParentKey);
    }
  }
  return expanded;
}

export function isStandardApplicableToProject(
  std: ComplianceStandard,
  stateCode: string,
  activeArchetypes: Set<FacilityArchetypeKey>,
  localContext?: ResolvedLocalJurisdiction
): { stateMatch: boolean; archetypeMatch: boolean; applicable: boolean } {
  const expanded = expandComplianceArchetypes(activeArchetypes);
  const metroOk =
    !std.metroOnlyTag || !localContext?.excludedMetroTags.has(std.metroOnlyTag);
  const stateMatch = (!std.stateScope || std.stateScope.includes(stateCode)) && metroOk;
  const archetypeMatch =
    !std.applicableArchetypes ||
    expanded.size === 0 ||
    std.applicableArchetypes.some((a) => expanded.has(a));
  return {
    stateMatch,
    archetypeMatch,
    applicable: stateMatch && archetypeMatch,
  };
}

export function filterComplianceStandards(
  params: ComplianceFilterParams
): ComplianceStandard[] {
  const q = params.searchQuery.trim().toLowerCase();

  return US_COMPLIANCE_LIBRARY.filter((std) => {
    if (params.domainId !== 'ALL' && std.domainId !== params.domainId) {
      return false;
    }
    if (params.subCategoryId !== 'ALL' && std.subCategoryId !== params.subCategoryId) {
      return false;
    }
    if (params.phaseFilter !== 'ALL' && !std.phases.includes(params.phaseFilter)) {
      return false;
    }
    if (
      params.roleFilter !== 'ALL' &&
      params.roleFilter !== 'CODE' &&
      !std.roles.includes(params.roleFilter)
    ) {
      return false;
    }

    if (params.scopeMode === 'STATE_ALL_TYPES') {
      const stateMatch = !std.stateScope || std.stateScope.includes(params.stateCode);
      const metroOk =
        !std.metroOnlyTag || !params.localContext?.excludedMetroTags.has(std.metroOnlyTag);
      if (!stateMatch || !metroOk) return false;
    } else if (params.scopeMode === 'STATE_PROGRAM') {
      const check = isStandardApplicableToProject(
        std,
        params.stateCode,
        params.activeArchetypes,
        params.localContext
      );
      if (!check.applicable) return false;
    }

    if (q) {
      const hay = [
        std.code,
        std.authority,
        std.scope,
        std.domainName,
        std.subCategoryName,
        std.crossRefNote,
        ...(std.stateScope || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface StateBlueprintCheck {
  id: string;
  checkKey: string;
  sheetPrefix: string;
  discipline: string;
  codeRef: string;
  label: string;
}

export interface StateCloseoutGate {
  id: string;
  checkKey: string;
  agencyRole: string;
  codeRef: string;
  label: string;
}

function mapDomainToBlueprintSheet(domainId: RegulatoryDomainId): {
  sheetPrefix: string;
  discipline: string;
} {
  switch (domainId) {
    case 'DOM_01':
    case 'DOM_08':
      return { sheetPrefix: 'G / A', discipline: 'Architectural' };
    case 'DOM_02':
      return { sheetPrefix: 'S', discipline: 'Structural / Bridge' };
    case 'DOM_03':
      return { sheetPrefix: 'FP', discipline: 'Plumbing / Fire Prot.' };
    case 'DOM_04':
      return { sheetPrefix: 'E', discipline: 'Electrical / Life Safety' };
    case 'DOM_05':
    case 'DOM_07':
      return { sheetPrefix: 'M', discipline: 'Mechanical / HVAC' };
    case 'DOM_06':
      return { sheetPrefix: 'P', discipline: 'Plumbing / Fire Prot.' };
    case 'DOM_09':
    case 'DOM_10':
    case 'DOM_11':
      return { sheetPrefix: 'C / L', discipline: 'Civil / Stormwater' };
    default:
      return { sheetPrefix: 'G', discipline: 'Architectural' };
  }
}

export function getStateBlueprintChecks(
  stateCode: string,
  localContext?: ResolvedLocalJurisdiction
): StateBlueprintCheck[] {
  const jur = US_JURISDICTIONS[stateCode] || US_JURISDICTIONS.TX;
  const checks: StateBlueprintCheck[] = [];

  const activeCode = localContext?.hasLocalInput
    ? localContext.adoptedLocalCode
    : jur.buildingCodeFamily;
  const activePlumbing = localContext?.resolvedPlumbing || jur.plumbingCode;
  const activeWind = localContext?.effectiveWindMph ?? jur.windMph;
  const activeSeismic = localContext?.effectiveSeismic || jur.seismic;

  // 1. Core jurisdiction code-block verification on Cover Sheet (G-001)
  checks.push({
    id: 'code-summary',
    checkKey: `state-bp:${jur.code}:code-summary`,
    sheetPrefix: 'G-001',
    discipline: 'Architectural',
    codeRef: activeCode,
    label: `Code Summary Sheet cites ${activeCode}, ${jur.energyCode}, ${activePlumbing}, and ${activeWind} mph / ${activeSeismic} loads (${jur.enforcementModel})`,
  });

  // 1b. Local County/City AHJ & MS4 submittal verification when user specifies a county or city
  if (localContext?.hasLocalInput) {
    checks.push({
      id: 'local-ahj-intake',
      checkKey: `state-bp:${jur.code}:local-ahj-intake`,
      sheetPrefix: 'G-002 / C-101',
      discipline: 'Civil / Stormwater',
      codeRef: localContext.shortLocationLabel,
      label: `${localContext.ahjAuthority} local plan-check amendments, ${localContext.localStormwaterAuthority} drainage submittal, and utility/fire-marshal notes verified`,
    });
  }

  // 2. State-scoped standards applicable during Design / Blueprint Review / Permitting (filtered for active metro)
  const stateDesignStandards = US_COMPLIANCE_LIBRARY.filter(
    (std) =>
      std.stateScope &&
      std.stateScope.includes(jur.code) &&
      (!std.metroOnlyTag || !localContext?.excludedMetroTags.has(std.metroOnlyTag)) &&
      (std.phases.includes('Blueprint Review') ||
        std.phases.includes('Design') ||
        std.phases.includes('Permitting'))
  );

  for (const std of stateDesignStandards.slice(0, 8)) {
    const mapped = mapDomainToBlueprintSheet(std.domainId);
    checks.push({
      id: std.id,
      checkKey: `state-bp:${jur.code}:${std.id}`,
      sheetPrefix: mapped.sheetPrefix,
      discipline: mapped.discipline,
      codeRef: std.code,
      label: `${std.subCategoryName} — verify permit details, engineering calcs & agency submittals (${std.authority})`,
    });
  }

  // 3. Ensure specialty overlays from the jurisdiction profile are covered if few state-scoped standards matched
  if (checks.length < 4) {
    jur.specialtyCodes.slice(0, 4).forEach((spec, idx) => {
      checks.push({
        id: `spec-${idx}`,
        checkKey: `state-bp:${jur.code}:spec-${idx}`,
        sheetPrefix: 'G / S',
        discipline: 'Architectural',
        codeRef: spec,
        label: `Verify ${jur.name} specialty requirement on permit drawings: ${spec}`,
      });
    });
  }

  return checks;
}

export function getStateCloseoutGates(
  stateCode: string,
  localContext?: ResolvedLocalJurisdiction
): StateCloseoutGate[] {
  const jur = US_JURISDICTIONS[stateCode] || US_JURISDICTIONS.TX;
  const gates: StateCloseoutGate[] = [];

  const ahjLabel = localContext?.hasLocalInput
    ? `${localContext.shortLocationLabel} (${localContext.ahjAuthority})`
    : `${jur.name} (${jur.enforcementModel})`;
  const ahjCodeRef = localContext?.hasLocalInput
    ? localContext.adoptedLocalCode
    : jur.buildingCodeFamily;
  const stormAuth = localContext?.localStormwaterAuthority || jur.stormwaterAuthority;

  // 1. AHJ & Enforcement governance signoff
  gates.push({
    id: 'ahj-signoff',
    checkKey: `state-co:${jur.code}:ahj-signoff`,
    agencyRole: localContext?.hasLocalInput ? `${localContext.shortLocationLabel} AHJ` : `${jur.code} AHJ`,
    codeRef: ahjCodeRef,
    label: `${ahjLabel} Final Building / Fire Marshal Signoff & Certificate of Occupancy`,
  });

  // 2. Stormwater / Environmental agency closeout
  gates.push({
    id: 'stormwater-closeout',
    checkKey: `state-co:${jur.code}:stormwater-closeout`,
    agencyRole: 'Civil / Env',
    codeRef: stormAuth,
    label: `${stormAuth} Post-Construction Stormwater As-Built Certification & Notice of Termination`,
  });

  // 3. State-scoped Permitting / Closeout / Operations standards (filtered for active metro)
  const stateCloseoutStds = US_COMPLIANCE_LIBRARY.filter(
    (std) =>
      std.stateScope &&
      std.stateScope.includes(jur.code) &&
      (!std.metroOnlyTag || !localContext?.excludedMetroTags.has(std.metroOnlyTag)) &&
      (std.phases.includes('Closeout') ||
        std.phases.includes('Permitting') ||
        std.phases.includes('Operations'))
  );

  for (const std of stateCloseoutStds.slice(0, 6)) {
    gates.push({
      id: std.id,
      checkKey: `state-co:${jur.code}:${std.id}`,
      agencyRole: std.authority.split('/')[0].trim(),
      codeRef: std.code,
      label: `${std.subCategoryName}: Final ${std.code} certification, inspection signoff & turnover record`,
    });
  }

  return gates;
}
