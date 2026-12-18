import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {
  ARCHETYPE_LIST,
  ARCHETYPES_BY_SECTOR,
  CSI_DIVISIONS_META,
  createBlankProjectState,
  createInitialProjectState,
  FACILITY_ARCHETYPES,
  LEGACY_EXIT_SALE_COST_PCT,
  SCENARIO_PRESETS,
  USE_TYPE_SECTORS,
} from '../data/archetypes';
import {
  MAX_SUBCATEGORIES_PER_DOMAIN,
  REGULATORY_DOMAINS,
  US_COMPLIANCE_LIBRARY,
} from '../data/complianceLibrary';
import { JURISDICTION_LIST, US_JURISDICTIONS } from '../data/jurisdictions';
import { adaAccessibleSpaces, calculateProjectModel, formatArea, formatCurrencyCompact, roundCents, sumMoney } from './calculator';
import {
  compareJurisdictions,
  filterComplianceStandards,
  getReciprocalJurisdictions,
  getStateBlueprintChecks,
  getStateCloseoutGates,
  getVisibleSubCategories,
} from './complianceCrossRef';
import {
  applyLocalAhjPreset,
  applyStateChangeWithLocalReset,
  clearLocalJurisdiction,
  resolveLocalJurisdiction,
} from './localAhj';
import { STATE_LOCAL_SUGGESTIONS } from '../data/localAhjProfiles';
import { generateStandaloneHtml } from './standaloneExporter';
import { normalizeHydratedProjectState } from './projectHydration';

test('includes all 50 US states, DC, and 5 US territories (56 jurisdictions) with full specialty code profiles', () => {
  assert.equal(JURISDICTION_LIST.length, 56);
  assert.ok(US_JURISDICTIONS.CA);
  assert.ok(US_JURISDICTIONS.NY);
  assert.ok(US_JURISDICTIONS.TX);
  assert.ok(US_JURISDICTIONS.FL);
  assert.ok(US_JURISDICTIONS.DC);
  assert.ok(US_JURISDICTIONS.PR);
  assert.ok(US_JURISDICTIONS.GU);
  assert.ok(US_JURISDICTIONS.VI);
  assert.ok(US_JURISDICTIONS.AS);
  assert.ok(US_JURISDICTIONS.MP);

  for (const j of JURISDICTION_LIST) {
    assert.ok(j.buildingCodeFamily.length > 0, `${j.code} missing buildingCodeFamily`);
    assert.ok(j.energyCode.length > 0, `${j.code} missing energyCode`);
    assert.ok(j.energyRank >= 1 && j.energyRank <= 5, `${j.code} energyRank out of range`);
    assert.ok(j.plumbingCode.length > 0, `${j.code} missing plumbingCode`);
    assert.ok(j.accessibilityCode.length > 0, `${j.code} missing accessibilityCode`);
    assert.ok(j.oshaRegime.length > 0, `${j.code} missing oshaRegime`);
    assert.ok(j.stormwaterAuthority.length > 0, `${j.code} missing stormwaterAuthority`);
    assert.ok(j.specialtyCodes.length > 0, `${j.code} missing specialtyCodes`);
  }
});

test('regulatory compliance taxonomy has 15 primary domains with up to 15 dynamic sub-categories each and 100% standard backing', () => {
  assert.equal(REGULATORY_DOMAINS.length, 15);
  assert.equal(MAX_SUBCATEGORIES_PER_DOMAIN, 15);
  let totalSubCategories = 0;

  for (const domain of REGULATORY_DOMAINS) {
    assert.ok(
      domain.subCategories.length >= 5 && domain.subCategories.length <= MAX_SUBCATEGORIES_PER_DOMAIN,
      `Domain ${domain.id} has ${domain.subCategories.length} sub-categories (expected 5..${MAX_SUBCATEGORIES_PER_DOMAIN})`
    );
    for (const sub of domain.subCategories) {
      totalSubCategories++;
      const backingStandards = US_COMPLIANCE_LIBRARY.filter(
        (std) => std.domainId === domain.id && std.subCategoryId === sub.id
      );
      assert.ok(
        backingStandards.length >= 1,
        `Sub-category ${sub.id} (${sub.name}) has no backing standards`
      );
    }
  }
  assert.ok(totalSubCategories >= 140, `Expected expanded sub-categories >= 140, got ${totalSubCategories}`);
});

test('dynamic state-aware sub-categories surface full FBC 8th Ed volumes for Florida and CA/NY/IL volumes for their states', () => {
  const dom01 = REGULATORY_DOMAINS.find((d) => d.id === 'DOM_01')!;
  const flDom01Subs = getVisibleSubCategories(dom01, 'FL', 'STATE_ALL_TYPES');
  const caDom01Subs = getVisibleSubCategories(dom01, 'CA', 'STATE_ALL_TYPES');
  const allDom01Subs = getVisibleSubCategories(dom01, 'FL', 'ALL_US');

  assert.ok(flDom01Subs.some((s) => s.id === 'DOM_01_6' && s.name.includes('FBC Building')));
  assert.ok(flDom01Subs.some((s) => s.id === 'DOM_01_7' && s.name.includes('FBC Residential')));
  assert.ok(!flDom01Subs.some((s) => s.id === 'DOM_01_8')); // CA Title 24 hidden in FL scope
  assert.ok(caDom01Subs.some((s) => s.id === 'DOM_01_8' && s.name.includes('CA Title 24')));
  assert.equal(allDom01Subs.length, dom01.subCategories.length);

  // Florida STATE_ALL_TYPES must surface FBC across Building, Structural HVHZ, Fire, Mech, Plumb, Energy, Access, WMD, AHCA, Closeout
  const flAllTypes = filterComplianceStandards({
    stateCode: 'FL',
    activeArchetypes: new Set(['Stadium_Arena']),
    domainId: 'ALL',
    subCategoryId: 'ALL',
    phaseFilter: 'ALL',
    roleFilter: 'ALL',
    scopeMode: 'STATE_ALL_TYPES',
    searchQuery: '',
  });
  const flCodes = flAllTypes.map((s) => `${s.code} ${s.subCategoryName}`).join(' | ');
  assert.ok(flCodes.includes('Florida Building Code') && flCodes.includes('FBC Building'), 'Missing FBC 8th Ed Building');
  assert.ok(flCodes.includes('HVHZ'), 'Missing FBC HVHZ / Miami-Dade NOA');
  assert.ok(
    flCodes.includes('Florida Fire Prevention Code') || flCodes.includes('FFPC'),
    'Missing Florida Fire Prevention Code'
  );
  assert.ok(flCodes.includes('FBC Mechanical'), 'Missing FBC Mechanical');
  assert.ok(flCodes.includes('FBC Plumbing'), 'Missing FBC Plumbing');
  assert.ok(flCodes.includes('FBC Energy'), 'Missing FBC Energy Conservation');
  assert.ok(flCodes.includes('FBC Accessibility'), 'Missing FBC Accessibility');
  assert.ok(flCodes.includes('AHCA'), 'Missing FL AHCA in STATE_ALL_TYPES');
  assert.ok(flCodes.includes('553.79') || flCodes.includes('Threshold'), 'Missing FL Threshold Building');
  assert.ok(flCodes.includes('SB 4-D') || flCodes.includes('553.899'), 'Missing FL SB 4-D Milestone/SIRS');
});

test('jurisdiction cross-reference accurately identifies stricter, equivalent, and distinct regimes across US states', () => {
  // CA vs TX: CA is stricter on Energy (Title 24 vs IECC 2015), OSHA (Cal/OSHA vs Fed), Stormwater; distinct plumbing (CPC/UPC vs IPC/UPC)
  const caTx = compareJurisdictions('CA', 'TX');
  assert.equal(caTx.rows.length, 8);
  const energyRow = caTx.rows.find((r) => r.dimension.includes('Energy'))!;
  assert.equal(energyRow.verdict, 'A_STRICTER');
  const plumbRow = caTx.rows.find((r) => r.dimension.includes('Plumbing'))!;
  assert.equal(plumbRow.verdict, 'DISTINCT_REGIME');

  // OH vs PA: Both IPC plumbing, Federal OSHA
  const ohPa = compareJurisdictions('OH', 'PA');
  const ohPaPlumb = ohPa.rows.find((r) => r.dimension.includes('Plumbing'))!;
  assert.equal(ohPaPlumb.verdict, 'SAME_EQUIVALENT');
  const ohPaOsha = ohPa.rows.find((r) => r.dimension.includes('OSHA'))!;
  assert.equal(ohPaOsha.verdict, 'SAME_EQUIVALENT');

  // Reciprocal lookup for CA should satisfy many standard states
  const caRecip = getReciprocalJurisdictions('CA');
  assert.ok(caRecip.satisfiedByActive.length >= 30);

  // State-scoped filtering: CA Title 24 appears in CA, not in TX; FL HVHZ appears in FL, not in CO
  const caStds = filterComplianceStandards({
    stateCode: 'CA',
    activeArchetypes: new Set(['Healthcare_Hospital']),
    domainId: 'ALL',
    subCategoryId: 'ALL',
    phaseFilter: 'ALL',
    roleFilter: 'ALL',
    scopeMode: 'STATE_PROGRAM',
    searchQuery: '',
  });
  assert.ok(caStds.some((s) => s.subCategoryId === 'DOM_07_7')); // CA Title 24 Pt 6 Energy
  assert.ok(caStds.some((s) => s.subCategoryId === 'DOM_12_7')); // CA HCAI/OSHPD
  assert.ok(!caStds.some((s) => s.subCategoryId === 'DOM_02_6')); // FL HVHZ

  const flStds = filterComplianceStandards({
    stateCode: 'FL',
    activeArchetypes: new Set(['Commercial_Office']),
    domainId: 'ALL',
    subCategoryId: 'ALL',
    phaseFilter: 'ALL',
    roleFilter: 'ALL',
    scopeMode: 'STATE_PROGRAM',
    searchQuery: '',
  });
  assert.ok(flStds.some((s) => s.subCategoryId === 'DOM_02_6')); // FL HVHZ
  assert.ok(!flStds.some((s) => s.subCategoryId === 'DOM_07_7')); // CA Title 24 Energy
});

test('active state specialty blueprint checks and closeout gates sync into calculator readiness percentages', () => {
  const flBpChecks = getStateBlueprintChecks('FL');
  const flCloseoutGates = getStateCloseoutGates('FL');
  assert.ok(flBpChecks.length >= 5);
  assert.ok(flCloseoutGates.length >= 4);
  assert.ok(flBpChecks.some((c) => c.codeRef.includes('FBC') || c.label.includes('FBC')));
  assert.ok(flCloseoutGates.some((g) => g.codeRef.includes('FBC') || g.label.includes('Florida')));

  const base = createBlankProjectState('FL');
  const m0 = calculateProjectModel(base);
  assert.equal(m0.sheetChecklistPct, 0);
  assert.equal(m0.turnoverReadinessPct, 0);

  const updated = {
    ...base,
    sheetChecks: { [flBpChecks[0].checkKey]: true },
    closeoutChecks: { [flCloseoutGates[0].checkKey]: true },
  };
  const m1 = calculateProjectModel(updated);
  assert.ok(m1.sheetChecklistPct > 0);
  assert.ok(m1.turnoverReadinessPct > 0);
});

test('supports up to 10 building/infrastructure use types and updates CSI divisions dynamically', () => {
  const stadiumState = createInitialProjectState();
  assert.equal(stadiumState.useTypes.length, 10);

  const stadiumModel = calculateProjectModel(stadiumState);
  assert.ok(stadiumModel.totalGSF > 1000000);
  // Stadium projects allocate significant long-span structural steel (Div 05) and special structures (Div 13)
  assert.ok(stadiumModel.csiTotalsMap.d05 > stadiumModel.csiTotalsMap.d06);
  assert.ok(stadiumModel.csiTotalsMap.d13 > 0);

  // Apply Single-Family Custom Home preset -> Wood framing (Div 06) exceeds Structural Steel (Div 05)
  const homePreset = SCENARIO_PRESETS.find((p) => p.key === 'HOME')!;
  const homeState = homePreset.apply(stadiumState);
  const homeModel = calculateProjectModel(homeState);
  assert.ok(homeModel.csiTotalsMap.d06 > homeModel.csiTotalsMap.d05);

  // Apply Bridge preset -> Transportation/Bridge (Div 34) & Concrete (Div 03) dominate
  const bridgePreset = SCENARIO_PRESETS.find((p) => p.key === 'BRIDGE')!;
  const bridgeState = bridgePreset.apply(stadiumState);
  const bridgeModel = calculateProjectModel(bridgeState);
  assert.ok(bridgeModel.csiTotalsMap.d34 > 0);
  assert.ok(bridgeModel.csiTotalsMap.d03 > bridgeModel.csiTotalsMap.d09);
});

test('state cost index and prevailing labor scale construction budgets accurately', () => {
  const baseTx = createInitialProjectState();
  baseTx.stateCode = 'TX';
  const txModel = calculateProjectModel(baseTx);

  const highCostCa = { ...baseTx, stateCode: 'CA' };
  const caModel = calculateProjectModel(highCostCa);

  assert.ok(caModel.blendedLocationFactor > txModel.blendedLocationFactor);
  assert.ok(caModel.totalHardCost > txModel.totalHardCost);
});

test('24-month projection models occupancy ramp, Year-2 escalation, and post-warranty maintenance step-up', () => {
  const state = createInitialProjectState();
  const model = calculateProjectModel(state);

  assert.equal(model.months24.length, 24);
  const m1 = model.months24[0];
  const m12 = model.months24[11];
  const m13 = model.months24[12];
  const m24 = model.months24[23];

  assert.ok(m12.blendedOccupancyPct >= m1.blendedOccupancyPct);
  assert.ok(m24.effectiveGrossIncome >= m1.effectiveGrossIncome);
  // Month 13 applies post-warranty maintenance step-up + Year 2 OpEx escalation
  assert.ok(m13.maintenanceCost > m12.maintenanceCost);
  assert.equal(
    Math.round(model.twoYearCumulativeNOI),
    Math.round(model.year1Summary.noi + model.year2Summary.noi)
  );
});

test('generates valid self-contained standalone HTML with embedded project state and datasets', () => {
  const state = createInitialProjectState();
  const html = generateStandaloneHtml(state);
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('Meridian AEECDFM Standalone'));
  assert.ok(html.includes('clearAll()'));
  assert.ok(html.includes('Puerto Rico'));
  assert.ok(html.includes('Stadium_Arena'));
  assert.ok(html.includes('Specialty Overlays'));
  assert.equal(formatArea(1000, 'Metric'), '93 m²');
});

test('createBlankProjectState clears all project data cleanly with zero NaN values and accepts custom inputs', () => {
  const blank = createBlankProjectState('CO');
  assert.equal(blank.stateCode, 'CO');
  assert.equal(blank.projectName, '');
  assert.equal(blank.lotAreaSF, 0);
  assert.equal(blank.redlines.length, 0);
  assert.equal(blank.bids.length, 0);
  assert.equal(blank.changeOrders.length, 0);

  const blankModel = calculateProjectModel(blank);
  assert.equal(blankModel.activeSlots.length, 0);
  assert.equal(blankModel.totalGSF, 0);
  assert.equal(blankModel.totalHardCost, 0);
  assert.equal(blankModel.totalDevelopmentCost, 0);
  assert.equal(blankModel.year2Summary.noi, 0);
  assert.equal(blankModel.year2DSCR, 0);
  assert.equal(blankModel.peakStormwaterCFS, 0);
  assert.ok(Number.isFinite(blankModel.stabilizedYieldOnCostPct));
  assert.ok(Number.isFinite(blankModel.impliedStabilizedValue));

  // Enter custom project data into Slot 1
  blank.projectName = 'Austin Medical Pavilion';
  blank.lotAreaSF = 120000;
  blank.imperviousPct = 65;
  blank.useTypes[0] = {
    ...blank.useTypes[0],
    active: true,
    type: 'Commercial_Office',
    gsf: 85000,
    customCostSF: 410,
    customRevRateSF: 58,
  };
  const customModel = calculateProjectModel(blank);
  assert.equal(customModel.activeSlots.length, 1);
  assert.equal(customModel.totalGSF, 85000);
  assert.ok(customModel.totalHardCost > 0);
  assert.ok(customModel.year2Summary.noi > 0);
  assert.ok(customModel.peakStormwaterCFS > 0);
});

test('expanded 40 inclusive Use Types are cleanly categorized across all 8 sectors with complete identification metadata and unique shortCodes', () => {
  assert.equal(USE_TYPE_SECTORS.length, 8);
  assert.equal(ARCHETYPE_LIST.length, 40);
  assert.equal(Object.keys(FACILITY_ARCHETYPES).length, 40);

  // Verify the 5 newly added inclusive everyday archetypes exist
  assert.ok(FACILITY_ARCHETYPES.Tenant_Improvement_Renovation);
  assert.ok(FACILITY_ARCHETYPES.Auto_Service_Dealership);
  assert.ok(FACILITY_ARCHETYPES.Agri_ControlledEnv_Barn);
  assert.ok(FACILITY_ARCHETYPES.Childcare_EarlyEd);
  assert.ok(FACILITY_ARCHETYPES.Religious_Community_Center);

  const seenShortCodes = new Set<string>();
  for (const sec of USE_TYPE_SECTORS) {
    const bucket = ARCHETYPES_BY_SECTOR[sec.id];
    assert.ok(bucket.length >= 3, `Sector ${sec.id} should have at least 3 use types`);
  }

  for (const arch of ARCHETYPE_LIST) {
    assert.ok(!seenShortCodes.has(arch.shortCode), `Duplicate shortCode: ${arch.shortCode}`);
    seenShortCodes.add(arch.shortCode);
    assert.ok(arch.summary.length > 20, `${arch.key} missing technical summary`);
    assert.ok(arch.ibcGroup.length > 0, `${arch.key} missing ibcGroup`);
    assert.ok(arch.recommendedConstructionType.length > 0, `${arch.key} missing recommendedConstructionType`);
    assert.ok(arch.programUnitLabel.length > 0, `${arch.key} missing programUnitLabel`);
    assert.ok(arch.sfPerProgramUnit > 0, `${arch.key} invalid sfPerProgramUnit`);
    assert.ok(arch.baseCostSF > 0, `${arch.key} invalid baseCostSF`);
    assert.ok(arch.electricalWattsPerSF > 0, `${arch.key} invalid electricalWattsPerSF`);
    const weightSum = Object.values(arch.weights).reduce((a, b) => a + b, 0);
    assert.ok(weightSum > 80, `${arch.key} CSI weights sum too low: ${weightSum}`);
  }
});

test('Use Type selection dynamically drives MEP cooling tonnage, peak electrical kVA, program unit yield, custom labels, and OpEx/Maint overrides', () => {
  const dcState = createBlankProjectState('TX');
  dcState.useTypes[0] = {
    ...dcState.useTypes[0],
    active: true,
    type: 'Data_Center',
    customLabel: 'Hall A — AI Compute Cluster',
    gsf: 100000,
  };
  const dcModel = calculateProjectModel(dcState);

  const warehouseState = createBlankProjectState('TX');
  warehouseState.useTypes[0] = {
    ...warehouseState.useTypes[0],
    active: true,
    type: 'Industrial_Mfg',
    gsf: 100000,
  };
  const warehouseModel = calculateProjectModel(warehouseState);

  assert.equal(dcModel.activeSlots[0].displayLabel, 'Hall A — AI Compute Cluster');
  assert.ok(dcModel.activeSlots[0].estimatedProgramUnits > 1000); // ~1,176 Server Racks
  // Data center requires dramatically higher cooling tons and electrical kVA per SF than warehouse
  assert.ok(dcModel.coolingTons > warehouseModel.coolingTons * 10);
  assert.ok(dcModel.peakElectricalKVA > warehouseModel.peakElectricalKVA * 10);

  // Verify customOpExSF and customMaintSF overrides reduce NOI deterministically
  const higherOpsState = {
    ...dcState,
    useTypes: dcState.useTypes.map((u, idx) =>
      idx === 0 ? { ...u, customOpExSF: 65, customMaintSF: 35 } : u
    ),
  };
  const higherOpsModel = calculateProjectModel(higherOpsState);
  assert.ok(higherOpsModel.year2Summary.noi < dcModel.year2Summary.noi);
});

test('newly added specialized Use Types inherit parent compliance standards in STATE_PROGRAM scope', () => {
  // Medical_Office_ASC has complianceParentKey = 'Healthcare_Hospital', so CA HCAI/OSHPD (DOM_12_7) applies
  const caMobStds = filterComplianceStandards({
    stateCode: 'CA',
    activeArchetypes: new Set(['Medical_Office_ASC']),
    domainId: 'ALL',
    subCategoryId: 'ALL',
    phaseFilter: 'ALL',
    roleFilter: 'ALL',
    scopeMode: 'STATE_PROGRAM',
    searchQuery: '',
  });
  assert.ok(
    caMobStds.some((s) => s.subCategoryId === 'DOM_12_7'),
    'Medical_Office_ASC should inherit Healthcare_Hospital compliance rules such as CA HCAI/OSHPD'
  );
});

test('deep 56-jurisdiction code reference audit validates state scopes, OSHA private-sector plans, and archetype mappings', () => {
  // 1. All 56 jurisdictions have local county/city autocomplete metadata
  for (const j of JURISDICTION_LIST) {
    assert.ok(STATE_LOCAL_SUGGESTIONS[j.code], `Missing STATE_LOCAL_SUGGESTIONS for ${j.code}`);
    assert.ok(STATE_LOCAL_SUGGESTIONS[j.code].counties.length >= 1);
    assert.ok(STATE_LOCAL_SUGGESTIONS[j.code].cities.length >= 1);
  }
  assert.equal(STATE_LOCAL_SUGGESTIONS.LA.countyTerm, 'Parish');
  assert.equal(STATE_LOCAL_SUGGESTIONS.AK.countyTerm, 'Borough');
  assert.equal(STATE_LOCAL_SUGGESTIONS.PR.countyTerm, 'Municipio');

  // 2. Every stateScope in domains and standards references valid US_JURISDICTIONS keys,
  // and every applicableArchetypes item references valid FACILITY_ARCHETYPES keys
  for (const dom of REGULATORY_DOMAINS) {
    for (const sub of dom.subCategories) {
      if (sub.stateScope) {
        for (const sc of sub.stateScope) {
          assert.ok(US_JURISDICTIONS[sc], `Invalid state code ${sc} on subCategory ${sub.id}`);
        }
      }
    }
  }
  for (const std of US_COMPLIANCE_LIBRARY) {
    if (std.stateScope) {
      for (const sc of std.stateScope) {
        assert.ok(US_JURISDICTIONS[sc], `Invalid state code ${sc} on standard ${std.id}`);
      }
    }
    if (std.applicableArchetypes) {
      for (const ak of std.applicableArchetypes) {
        assert.ok(FACILITY_ARCHETYPES[ak], `Invalid archetype ${ak} on standard ${std.id}`);
      }
    }
  }

  // 3. Exact 22 private-sector OSHA State Plans (21 states + PR); USVI private construction is Federal OSHA
  const wisHaStd = US_COMPLIANCE_LIBRARY.find((s) => s.id === 'D14-8-WISHA')!;
  const fedOshaStd = US_COMPLIANCE_LIBRARY.find((s) => s.id === 'D14-9-FL-FEDOSHA')!;
  assert.ok(!wisHaStd.stateScope!.includes('VI'), 'USVI private construction must not be in State-Plan OSHA');
  assert.ok(fedOshaStd.stateScope!.includes('VI'), 'USVI private construction must be in Federal OSHA');
  assert.ok(US_JURISDICTIONS.VI.oshaRegime.startsWith('Federal OSHA'));

  // 4. Key code edition & archetype fixes
  assert.ok(US_JURISDICTIONS.CA.adoptedCode.includes('2025 CA Title 24'));
  assert.equal(US_JURISDICTIONS.IL.enforcementModel, 'Statewide Min / Local Amend');
  const fhaStd = US_COMPLIANCE_LIBRARY.find((s) => s.id === 'D08-4-FHA')!;
  assert.ok(!fhaStd.applicableArchetypes!.includes('Retail_Hospitality'));
  assert.ok(fhaStd.applicableArchetypes!.includes('Residential_HighRise_Condo'));
  const icc500 = US_COMPLIANCE_LIBRARY.find((s) => s.id === 'D02-10-ICC500')!;
  assert.ok(icc500.applicableArchetypes!.includes('Childcare_EarlyEd'));
  assert.ok(icc500.applicableArchetypes!.includes('Public_Safety_Essential'));
});

test('smart County and City AHJ resolution adapts costs, taxes, wind/plumbing, and metro-only overlays without breaking on custom inputs', () => {
  // 1. Blank county/city equals exact state baseline
  const baseFl = createBlankProjectState('FL');
  baseFl.useTypes[0] = { ...baseFl.useTypes[0], active: true, type: 'Commercial_Office', gsf: 50000 };
  const baseFlModel = calculateProjectModel(baseFl);
  assert.equal(baseFlModel.localContext.hasLocalInput, false);
  assert.equal(baseFlModel.localContext.effectiveCci, US_JURISDICTIONS.FL.cci);
  assert.equal(baseFlModel.localContext.effectiveTaxPct, US_JURISDICTIONS.FL.tax);

  // 2. Miami-Dade HVHZ preset vs Orlando Non-HVHZ
  const miamiState = applyLocalAhjPreset(baseFl, 'FL-MIAMI-DADE');
  const miamiModel = calculateProjectModel(miamiState);
  assert.equal(miamiModel.localContext.effectiveWindMph, 175);
  assert.equal(miamiModel.localContext.effectiveTaxPct, 7.0);
  assert.ok(miamiModel.totalHardCost > baseFlModel.totalHardCost);

  const orlandoState = applyLocalAhjPreset(baseFl, 'FL-ORLANDO-ORANGE');
  const orlandoModel = calculateProjectModel(orlandoState);
  assert.equal(orlandoModel.localContext.effectiveWindMph, 135);
  assert.ok(orlandoModel.localContext.adaptationSummary.includes('Non-HVHZ'));

  // 3. NY metro-only overlay filtering: NYC keeps FDNY/LL97/DOB NOW; Buffalo suppresses them in Active State scope
  const nycState = applyLocalAhjPreset(createBlankProjectState('NY'), 'NY-NYC');
  const nycCtx = resolveLocalJurisdiction(nycState);
  const nycStds = filterComplianceStandards({
    stateCode: 'NY',
    activeArchetypes: new Set(['Commercial_Office']),
    domainId: 'ALL',
    subCategoryId: 'ALL',
    phaseFilter: 'ALL',
    roleFilter: 'ALL',
    scopeMode: 'STATE_ALL_TYPES',
    searchQuery: '',
    localContext: nycCtx,
  });
  assert.ok(nycStds.some((s) => s.id === 'D07-8-NYC-LL97'));
  assert.ok(nycStds.some((s) => s.id === 'D03-8-FDNY'));

  const buffaloState = { ...createBlankProjectState('NY'), countyName: 'Erie', cityName: 'Buffalo' };
  const buffaloCtx = resolveLocalJurisdiction(buffaloState);
  const buffaloStds = filterComplianceStandards({
    stateCode: 'NY',
    activeArchetypes: new Set(['Commercial_Office']),
    domainId: 'ALL',
    subCategoryId: 'ALL',
    phaseFilter: 'ALL',
    roleFilter: 'ALL',
    scopeMode: 'STATE_ALL_TYPES',
    searchQuery: '',
    localContext: buffaloCtx,
  });
  assert.ok(!buffaloStds.some((s) => s.id === 'D07-8-NYC-LL97'), 'LL97 must be suppressed in Buffalo');
  assert.ok(!buffaloStds.some((s) => s.id === 'D03-8-FDNY'), 'FDNY must be suppressed in Buffalo');
  assert.ok(buffaloStds.some((s) => s.id === 'D07-9-NYS-ENERGY'), 'NYS Energy Code remains active in Buffalo');

  // ALL_US scope always exposes all standards even when a non-NYC city is active
  const allUsFromBuffalo = filterComplianceStandards({
    stateCode: 'NY',
    activeArchetypes: new Set(['Commercial_Office']),
    domainId: 'ALL',
    subCategoryId: 'ALL',
    phaseFilter: 'ALL',
    roleFilter: 'ALL',
    scopeMode: 'ALL_US',
    searchQuery: '',
    localContext: buffaloCtx,
  });
  assert.ok(allUsFromBuffalo.some((s) => s.id === 'D07-8-NYC-LL97'));

  // 4. IL: Springfield suppresses Chicago Title 14E conduit; TX: Houston UPC vs Dallas IPC vs unlisted custom city Round Rock
  const springfieldCtx = resolveLocalJurisdiction({
    ...createBlankProjectState('IL'),
    cityName: 'Springfield',
    countyName: 'Sangamon',
  });
  assert.ok(springfieldCtx.excludedMetroTags.has('CHICAGO'));

  const houstonCtx = resolveLocalJurisdiction({
    ...createBlankProjectState('TX'),
    cityName: 'Houston',
  });
  assert.ok(houstonCtx.resolvedPlumbing.includes('UPC'));
  assert.ok(houstonCtx.excludedMetroTags.has('TX_WPI8'));

  const galvestonCtx = resolveLocalJurisdiction({
    ...createBlankProjectState('TX'),
    countyName: 'Galveston County',
  });
  assert.ok(!galvestonCtx.excludedMetroTags.has('TX_WPI8'));
  assert.equal(galvestonCtx.effectiveWindMph, 150);

  // Arbitrary unlisted custom county/city with punctuation/HTML characters never breaks calculator or standalone HTML
  const customTx = {
    ...createBlankProjectState('TX'),
    projectName: 'O\'Connor & Sons <TI Fit-Out> "Suite 400"',
    countyName: 'Williamson County',
    cityName: 'Round Rock / Pflugerville "<North>"',
    localCciAdjPct: -2.5,
    localTaxAddPct: 2.0,
  };
  customTx.useTypes[0] = {
    ...customTx.useTypes[0],
    active: true,
    type: 'Tenant_Improvement_Renovation',
    gsf: 18500,
  };
  const customModel = calculateProjectModel(customTx);
  assert.equal(customModel.localContext.isCustomUnlistedAhj, true);
  assert.equal(customModel.localContext.effectiveTaxPct, 8.25);
  assert.ok(Number.isFinite(customModel.totalDevelopmentCost) && customModel.totalDevelopmentCost > 0);

  const exportedHtml = generateStandaloneHtml(customTx);
  assert.ok(!exportedHtml.includes('Multi-Use'));
  assert.ok(exportedHtml.includes('Project Program &amp; Building / Site Use Types'));

  // 5. Switching states resets county/city cleanly so cross-state stale combos never persist
  const switchedToCa = applyStateChangeWithLocalReset(customTx, 'CA');
  assert.equal(switchedToCa.stateCode, 'CA');
  assert.equal(switchedToCa.countyName, '');
  assert.equal(switchedToCa.cityName, '');
  assert.equal(switchedToCa.localCciAdjPct, 0);
  assert.equal(switchedToCa.localTaxAddPct, 0);

  // Clear helper also resets cleanly
  const cleared = clearLocalJurisdiction(miamiState);
  assert.equal(cleared.countyName, '');
  assert.equal(cleared.cityName, '');

  // Inclusive presets TI_FITOUT and COMMUNITY_CHILDCARE load and compute cleanly
  const tiPreset = SCENARIO_PRESETS.find((p) => p.key === 'TI_FITOUT')!;
  const ccPreset = SCENARIO_PRESETS.find((p) => p.key === 'COMMUNITY_CHILDCARE')!;
  assert.ok(tiPreset && ccPreset);
  const tiModel = calculateProjectModel(tiPreset.apply(createInitialProjectState()));
  const ccModel = calculateProjectModel(ccPreset.apply(createInitialProjectState()));
  assert.equal(tiModel.activeSlots.length, 1);
  assert.equal(ccModel.activeSlots.length, 2);
  assert.ok(tiModel.totalHardCost > 0 && ccModel.totalHardCost > 0);
});

test('regression suite for 5 targeted engine fixes', () => {
  // Fix 1: Compliance Default Status ('In Review' instead of 'Compliant' for unreviewed standards)
  const blankState = createBlankProjectState('TX');
  const blankModel = calculateProjectModel(blankState);
  // On a blank project with no audit statuses set, complianceScorePct should reflect 'In Review' (0% compliant) rather than 100%
  assert.equal(blankModel.complianceScorePct, 0);

  // Fix 2: Wire mezzRatePct into Financing (PRIVATE_LOAN vs PUBLIC_BOND)
  const loanState = createInitialProjectState();
  loanState.fundingMode = 'PRIVATE_LOAN' as const;
  loanState.mezzOrGrantPct = 15;
  loanState.mezzRatePct = 8.5;
  const loanModel = calculateProjectModel(loanState);
  assert.ok(loanModel.constructionInterestReserve > 0);
  assert.ok((loanModel.annualPermanentDebtService ?? 0) > 0);

  const bondState = { ...loanState, fundingMode: 'PUBLIC_BOND' as const };
  const bondModel = calculateProjectModel(bondState);
  // Public bond funding mode treats mezz/grant as 0% grant (no mezz interest)
  assert.ok(bondModel.constructionInterestReserve < loanModel.constructionInterestReserve);

  // Fix 3: Dynamic Material Tax Basis & Public-Bond Exemption
  const taxExemptModel = calculateProjectModel(bondState);
  assert.equal(taxExemptModel.stateSalesTaxAllowance, 0);

  const taxableModel = calculateProjectModel(loanState);
  assert.ok(taxableModel.stateSalesTaxAllowance > 0);

  // Fix 4: Civil-Only Engineering Guardrails (totalBuildingGSF === 0)
  const civilOnlyState = createBlankProjectState('TX');
  civilOnlyState.useTypes[0] = {
    ...civilOnlyState.useTypes[0],
    active: true,
    type: 'Stormwater_Civil',
    gsf: 50000,
  };
  const civilModel = calculateProjectModel(civilOnlyState);
  assert.equal(civilModel.totalBuildingGSF, 0);
  assert.equal(civilModel.buildingHeightFt, 0);
  assert.equal(civilModel.fireFlowGPM, 0);
  assert.equal(civilModel.sprinklerHeadsCount, 0);
  assert.equal(civilModel.elevatorsCount, 0);

  // Fix 5: Cleanup formatCurrencyCompact (no duplicate branch error)
  assert.equal(formatCurrencyCompact(1500), '$1,500');
  assert.equal(formatCurrencyCompact(15000), '$15,000');
  assert.equal(formatCurrencyCompact(2500000), '$2.50M');
  assert.equal(formatCurrencyCompact(NaN), '$0');

  // Fix 6: Resolve d01 vs gcConditions double-count
  const initialModel = calculateProjectModel(createInitialProjectState());
  assert.equal(initialModel.csiTotalsMap.d01, 0, 'csiTotalsMap.d01 must be 0');
  const d02To40Sum = CSI_DIVISIONS_META.filter((d) => d.key !== 'd01').reduce(
    (sum, d) => sum + initialModel.csiTotalsMap[d.key],
    0
  );
  assert.equal(
    Math.round(d02To40Sum),
    Math.round(initialModel.directTradeSubtotal),
    'd02-d40 sum must equal directTradeSubtotal when multipliers are 1.0'
  );
  assert.equal(
    Math.round(initialModel.gcConditions),
    Math.round(initialModel.directTradeSubtotal * (initialModel.activeSlots[0]?.archetype ? (initialModel.activeSlots[0].archetype.weights.d01 ? 0 : 0) : 0) + initialModel.directTradeSubtotal * (createInitialProjectState().gcConditionsPct / 100)),
    'gcConditions must be applied once on directTradeSubtotal'
  );
  assert.ok(initialModel.gcConditions > 0, 'gcConditions must be greater than zero');
});

test('regression suite for 4 targeted engine improvements', () => {
  // 1. Punchlist & Turnover Readiness
  const pState = createInitialProjectState();
  pState.punchlistTotal = 50;
  pState.punchlistClosed = 25; // 50% punchlist completion
  const pModel = calculateProjectModel(pState);
  assert.equal(pModel.punchlistCompletionPct, 50);

  // 2. Awarded Bids Buyout Variance
  const bState = createInitialProjectState();
  bState.bids = [
    { id: 'b1', tradeCode: 'TRD-06', bidderName: 'Test Bidder', baseBid: 10000000, alternates: 0, exclusionsAdj: 0, bonded: true, awarded: true }
  ];
  const bModel = calculateProjectModel(bState);
  assert.ok(bModel.awardedBidsTotal > 0);
  assert.ok(bModel.awardedTradesBudgetTotal > 0);
  assert.equal(bModel.awardedBidsVariance, roundCents(bModel.awardedBidsTotal - bModel.awardedTradesBudgetTotal));
  const trd06 = bModel.tradeBreakdowns.find((t) => t.tradeCode === 'TRD-06')!;
  assert.equal(trd06.awardedBidAmount, 10000000);

  // 3. storiesBelow Excavation & Concrete Sizing
  const sState = createInitialProjectState();
  sState.storiesAbove = 5;
  sState.storiesBelow = 2;
  const sModel = calculateProjectModel(sState);
  assert.ok(sModel.belowGradeExcavationCY > 0);

  const civilOnlyState = createBlankProjectState('TX');
  civilOnlyState.useTypes[0] = {
    ...civilOnlyState.useTypes[0],
    active: true,
    type: 'Stormwater_Civil',
    gsf: 50000,
  };
  civilOnlyState.storiesBelow = 2;
  const civilM = calculateProjectModel(civilOnlyState);
  assert.equal(civilM.belowGradeExcavationCY, 0);

  // 4. Exact Cent-Level Rounding Reconciliation
  const cModel = calculateProjectModel(createInitialProjectState());
  const csiSum = CSI_DIVISIONS_META.reduce((sum, d) => sum + cModel.csiResults.find((r) => r.key === d.key)!.subtotal, 0);
  assert.equal(roundCents(csiSum), cModel.directTradeSubtotal, 'sum(csiResults.subtotal) === directTradeSubtotal to exact cent');
  assert.equal(cModel.totalHardCost, roundCents(cModel.totalHardCost));
  assert.equal(cModel.totalSoftCost, roundCents(cModel.totalSoftCost));
});

test('Phase 1 Enterprise Math Lock & Golden Fixtures', () => {
  // 1. Residential single-family fixture
  const resState = createBlankProjectState('TX');
  resState.useTypes[0] = { ...resState.useTypes[0], active: true, type: 'Residential_Single', gsf: 3500 };
  resState.markupBasisMode = 'STANDARD_COMMERCIAL';
  const resModel = calculateProjectModel(resState);
  assert.ok(resModel.directTradeSubtotal > 0);
  assert.ok(resModel.burdenedConstructionSubtotal > resModel.directTradeSubtotal);
  assert.ok(resModel.ownerReserve > 0);

  // 2. Commercial office fixture with storiesBelow >= 1, PRIVATE_LOAN, mezz
  const comState = createBlankProjectState('NY');
  comState.useTypes[0] = { ...comState.useTypes[0], active: true, type: 'Commercial_Office', gsf: 75000 };
  comState.storiesAbove = 5;
  comState.storiesBelow = 1;
  comState.fundingMode = 'PRIVATE_LOAN';
  comState.mezzOrGrantPct = 10;
  comState.mezzRatePct = 9.0;
  comState.markupBasisMode = 'STANDARD_COMMERCIAL';
  const comModel = calculateProjectModel(comState);
  assert.ok(comModel.belowGradeExcavationCY > 0);
  assert.ok(comModel.constructionInterestReserve > 0);

  // 3. Healthcare hospital fixture
  const hcState = createBlankProjectState('FL');
  hcState.useTypes[0] = { ...hcState.useTypes[0], active: true, type: 'Healthcare_Hospital', gsf: 120000 };
  const hcModel = calculateProjectModel(hcState);
  assert.ok(hcModel.totalHardCost > 0);
  assert.ok(hcModel.totalSoftCost > 0);

  // 4. Science / Industrial fixture (Lab_LifeScience)
  const indState = createBlankProjectState('CA');
  indState.useTypes[0] = { ...indState.useTypes[0], active: true, type: 'Lab_LifeScience', gsf: 50000 };
  const indModel = calculateProjectModel(indState);
  assert.ok(indModel.totalDevelopmentCost > indModel.totalHardCost);

  // 5. Heavy Civil fixture (totalBuildingGSF === 0, PUBLIC_BOND)
  const civilFixtureState = createBlankProjectState('TX');
  civilFixtureState.useTypes[0] = { ...civilFixtureState.useTypes[0], active: true, type: 'Bridge_Highway', gsf: 60000 };
  civilFixtureState.fundingMode = 'PUBLIC_BOND';
  const civilFixModel = calculateProjectModel(civilFixtureState);
  assert.equal(civilFixModel.totalBuildingGSF, 0);
  assert.equal(civilFixModel.stateSalesTaxAllowance, 0);

  // STANDARD_COMMERCIAL vs SIMPLE_DIRECT delta (Owner Contingency does not inflate A&E soft fees in Standard Commercial)
  const stdModel = calculateProjectModel({ ...comState, markupBasisMode: 'STANDARD_COMMERCIAL' });
  const simpleModel = calculateProjectModel({ ...comState, markupBasisMode: 'SIMPLE_DIRECT' });
  assert.notEqual(stdModel.totalHardCost, simpleModel.totalHardCost);
  assert.notEqual(stdModel.aeFees, simpleModel.aeFees);

  // Construction draws cover pre-financing project costs; capitalized interest is a balance accrual, not a second draw.
  const drawSum = sumMoney(comModel.drawSchedule.map((r) => r.monthlyDraw));
  assert.equal(drawSum, comModel.preFinanceCost);
  assert.equal(
    sumMoney(comModel.drawSchedule.map((r) => sumMoney([r.equityFunded, r.grantOrMezzFunded, r.seniorDebtFunded]))),
    comModel.preFinanceCost
  );
  assert.equal(
    sumMoney([comModel.preFinanceCost, comModel.constructionInterestReserve, comModel.originationFees]),
    comModel.totalDevelopmentCost
  );

  // Zero-debt DSCR guard
  const nodebtState = createBlankProjectState('TX');
  nodebtState.useTypes[0] = { ...nodebtState.useTypes[0], active: true, type: 'Commercial_Office', gsf: 10000 };
  nodebtState.seniorDebtPct = 0;
  nodebtState.mezzOrGrantPct = 0;
  const nodebtModel = calculateProjectModel(nodebtState);
  assert.equal(nodebtModel.hasDebtService, false);
  assert.equal(nodebtModel.year2DSCR, 0);

  console.log('Golden Fixture 1 (Residential):', { direct: resModel.directTradeSubtotal, hard: resModel.totalHardCost, tdc: resModel.totalDevelopmentCost });
  console.log('Golden Fixture 2 (Commercial):', { direct: comModel.directTradeSubtotal, hard: comModel.totalHardCost, tdc: comModel.totalDevelopmentCost });
  console.log('Golden Fixture 3 (Healthcare):', { direct: hcModel.directTradeSubtotal, hard: hcModel.totalHardCost, tdc: hcModel.totalDevelopmentCost });
  console.log('Golden Fixture 4 (Science/Industrial):', { direct: indModel.directTradeSubtotal, hard: indModel.totalHardCost, tdc: indModel.totalDevelopmentCost });
  console.log('Golden Fixture 5 (Heavy Civil):', { direct: civilFixModel.directTradeSubtotal, hard: civilFixModel.totalHardCost, tdc: civilFixModel.totalDevelopmentCost });
});

test('unknown jurisdictions, trade splits, and change-order days stay consistent', () => {
  const unknown = createBlankProjectState('ZZ');
  unknown.useTypes[0] = { ...unknown.useTypes[0], active: true, type: 'Commercial_Office', gsf: 10000 };
  const unknownModel = calculateProjectModel(unknown);
  assert.equal(unknownModel.calculationBlocked, true);
  assert.equal(unknownModel.localContext.effectiveCci, 0);
  assert.equal(unknownModel.localContext.effectiveTaxPct, 0);
  assert.ok(unknownModel.inputErrors.some((message) => message.includes('ZZ')));
  assert.notEqual(unknownModel.blendedLocationFactor, 1);

  const trades = calculateProjectModel(createInitialProjectState());
  for (const trade of trades.tradeBreakdowns) {
    assert.equal(
      sumMoney([trade.laborAmount, trade.materialAmount, trade.equipmentAmount]),
      trade.totalBudget
    );
  }

  const base = createBlankProjectState('TX');
  base.useTypes[0] = { ...base.useTypes[0], active: true, type: 'Commercial_Office', gsf: 40000 };
  base.constMonths = 18;
  base.changeOrders = [];
  const withDays = calculateProjectModel({
    ...base,
    changeOrders: [{ id: 'x', tradeCode: 'TRD-01', reason: 'delay', amount: 0, daysAdded: 45, status: 'Approved' }],
  });
  const withoutDays = calculateProjectModel(base);
  assert.ok(withDays.drawSchedule.length > withoutDays.drawSchedule.length);

  const messyLot = calculateProjectModel({ ...base, lotAreaSF: Number.NaN, imperviousPct: Number.NaN });
  assert.equal(Number.isFinite(messyLot.peakStormwaterCFS), true);
});

test('a zero cap rate does not produce a zero value and an unknown use type is rejected', () => {
  const state = createBlankProjectState('TX');
  state.useTypes[0] = { ...state.useTypes[0], active: true, type: 'Commercial_Office', gsf: 20000 };
  state.exitCapRatePct = 0;
  const zeroCap = calculateProjectModel(state);
  assert.equal(zeroCap.impliedStabilizedValue, null);
  assert.ok(zeroCap.inputErrors.some((message) => message.includes('cap rate')));
  assert.ok(zeroCap.year2Summary.noi !== 0 || zeroCap.totalGSF > 0);

  const unknown = createBlankProjectState('TX');
  unknown.useTypes[0] = { ...unknown.useTypes[0], active: true, type: 'Not_A_Real_Use' as 'Commercial_Office', gsf: 50000 };
  const unknownModel = calculateProjectModel(unknown);
  assert.equal(unknownModel.activeSlots.length, 0);
  assert.equal(unknownModel.totalGSF, 0);
  assert.ok(unknownModel.inputErrors.some((message) => message.includes('Not_A_Real_Use')));
  assert.equal(unknownModel.fieldErrors['useType.1']?.includes('Not_A_Real_Use'), true);

  const messy = createBlankProjectState('TX');
  messy.useTypes[0] = { ...messy.useTypes[0], active: true, type: 'Commercial_Office', gsf: 10000 };
  messy.gcFeePct = Number.NaN;
  const messyModel = calculateProjectModel(messy);
  assert.equal(Number.isFinite(messyModel.totalHardCost), true);
  assert.equal(Number.isNaN(messyModel.totalDevelopmentCost), false);
  assert.ok(messyModel.fieldErrors.gcFeePct);
});

test('Louisiana state sales tax is the post-2025 5% rate', () => {
  assert.equal(US_JURISDICTIONS.LA.tax, 5);
  const state = createBlankProjectState('LA');
  assert.equal(state.projectName, '');
  assert.equal(state.countyName, '');
  assert.equal(state.cityName, '');
  assert.equal(state.localTaxAddPct, 0);
  state.useTypes[0] = { ...state.useTypes[0], active: true, type: 'Commercial_Office', gsf: 10000 };
  const model = calculateProjectModel(state);
  assert.equal(model.localContext.effectiveTaxPct, 5);
  assert.ok(model.stateSalesTaxAllowance > 0);
});

test('breakeven is the first month cumulative cash flow turns non-negative', () => {
  const state = createBlankProjectState('TX');
  state.useTypes[0] = {
    ...state.useTypes[0],
    active: true,
    type: 'Commercial_Office',
    gsf: 50000,
    m1OccPct: 15,
    monthlyAbsorptionPct: 7,
    stabilizedOccPct: 95,
    customRevRateSF: 55,
    customOpExSF: 8,
  };
  state.seniorDebtPct = 25;
  state.mezzOrGrantPct = 0;
  state.landCost = 500000;
  state.constMonths = 12;
  const model = calculateProjectModel(state);
  const firstMonth = model.months24.find((row) => row.netCashFlow != null && row.netCashFlow >= 0);
  const firstCumulative = model.months24.find(
    (row) => row.cumulativeCashFlow != null && row.cumulativeCashFlow >= 0
  );
  assert.ok(firstMonth && firstCumulative);
  assert.notEqual(firstMonth.month, firstCumulative.month);
  assert.equal(model.breakevenMonth, firstCumulative.month);
  assert.notEqual(model.breakevenMonth, firstMonth.month);
});

test('accessible parking follows ADA 2010 Table 208.2 for each facility', () => {
  assert.deepEqual(adaAccessibleSpaces(0), { accessible: 0, van: 0 });
  assert.deepEqual(adaAccessibleSpaces(1), { accessible: 1, van: 1 });
  assert.deepEqual(adaAccessibleSpaces(25), { accessible: 1, van: 1 });
  assert.deepEqual(adaAccessibleSpaces(26), { accessible: 2, van: 1 });
  assert.deepEqual(adaAccessibleSpaces(500), { accessible: 9, van: 2 });
  assert.deepEqual(adaAccessibleSpaces(501), { accessible: 11, van: 2 });
  assert.deepEqual(adaAccessibleSpaces(1000), { accessible: 20, van: 4 });
  assert.deepEqual(adaAccessibleSpaces(1001), { accessible: 21, van: 4 });
  assert.deepEqual(adaAccessibleSpaces(3075), { accessible: 41, van: 7 });
  const hospital = createBlankProjectState('TX');
  hospital.useTypes[0] = { ...hospital.useTypes[0], active: true, type: 'Healthcare_Hospital', gsf: 500000 };
  const hospitalModel = calculateProjectModel(hospital);
  const hospitalStalls = Math.ceil((500000 / 1000) * 2.8);
  assert.equal(hospitalModel.adaParkingTotal, adaAccessibleSpaces(hospitalStalls).accessible);
  assert.notEqual(hospitalModel.adaParkingTotal, Math.ceil(hospitalStalls * 0.1));
  const rehab = createBlankProjectState('TX');
  rehab.useTypes[0] = { ...rehab.useTypes[0], active: true, type: 'Behavioral_Rehab_Center', gsf: 500000 };
  const rehabModel = calculateProjectModel(rehab);
  assert.equal(rehabModel.adaParkingTotal, adaAccessibleSpaces(hospitalStalls).accessible);
  const clinic = createBlankProjectState('TX');
  clinic.useTypes[0] = { ...clinic.useTypes[0], active: true, type: 'Medical_Office_ASC', gsf: 500000 };
  const clinicModel = calculateProjectModel(clinic);
  assert.equal(clinicModel.adaParkingTotal, adaAccessibleSpaces(hospitalStalls).accessible);
  const model = calculateProjectModel(createInitialProjectState());
  let accessible = 0;
  let van = 0;
  for (const slot of model.activeSlots) {
    if (slot.archetype.isCivilInfrastructure) continue;
    const stalls = Math.ceil((slot.gsf / 1000) * 2.8);
    const ada = adaAccessibleSpaces(stalls);
    accessible += ada.accessible;
    van += ada.van;
  }
  assert.equal(model.adaParkingTotal, accessible);
  assert.equal(model.adaVanSpaces, van);
  assert.ok(model.adaParkingTotal < 123);
});

test('capital reserve sits below NOI and sale cost is deducted from exit value', () => {
  const state = createInitialProjectState();
  const model = calculateProjectModel(state);
  const year2 = model.year2Summary;
  assert.equal(year2.noi, sumMoney([year2.egi, -year2.opEx, -year2.maintenance]));
  assert.ok(year2.debtService != null && year2.netCashFlow != null);
  assert.equal(year2.netCashFlow, sumMoney([year2.noi, -year2.capEx, -year2.debtService]));
  const gross = year2.noi / (state.exitCapRatePct / 100);
  assert.equal(model.impliedStabilizedValue, roundCents(gross * (1 - state.exitSaleCostPct / 100)));
  assert.equal(state.exitSaleCostPct, 2);
  assert.ok(model.impliedStabilizedValue < gross);
});

test('default rent is not indexed by the construction cost factor', () => {
  const tx = createBlankProjectState('TX');
  tx.useTypes[0] = { ...tx.useTypes[0], active: true, type: 'Commercial_Office', gsf: 100000 };
  const txModel = calculateProjectModel(tx);
  const caModel = calculateProjectModel({ ...tx, stateCode: 'CA' });
  const baseRev = txModel.activeSlots[0].archetype.defaultRevPerSFAnnual;
  assert.equal(txModel.activeSlots[0].effectiveRevRateSF, baseRev);
  assert.equal(caModel.activeSlots[0].effectiveRevRateSF, baseRev);
  assert.equal(caModel.year2Summary.egi, txModel.year2Summary.egi);
  assert.ok(caModel.totalHardCost > txModel.totalHardCost);
  const custom = calculateProjectModel({
    ...tx,
    useTypes: tx.useTypes.map((slot, index) =>
      index === 0 ? { ...slot, customRevRateSF: 60 } : slot
    ),
  });
  assert.equal(custom.activeSlots[0].effectiveRevRateSF, 60);
});

test('entered contingency percentages are used in every phase', () => {
  const base = createBlankProjectState('TX');
  base.useTypes[0] = { ...base.useTypes[0], active: true, type: 'Commercial_Office', gsf: 100000 };
  const early = calculateProjectModel({ ...base, currentPhase: '01_Conception_And_Feasibility' });
  const documents = calculateProjectModel({
    ...base,
    currentPhase: '04_Construction_Documents_And_Blueprint_Review',
  });
  const turnover = calculateProjectModel({ ...base, currentPhase: '09_Turnover_And_24Month_Operations' });
  assert.equal(documents.designContingency, early.designContingency);
  assert.equal(turnover.totalHardCost, early.totalHardCost);
});

test('escalation compounds to the construction midpoint instead of a flat percent', () => {
  const base = createBlankProjectState('TX');
  base.useTypes[0] = { ...base.useTypes[0], active: true, type: 'Commercial_Office', gsf: 100000 };
  base.escalationPct = 3.8;
  const shortJob = calculateProjectModel({ ...base, constMonths: 6 });
  const midJob = calculateProjectModel({ ...base, constMonths: 18 });
  const longJob = calculateProjectModel({ ...base, constMonths: 48 });
  assert.ok(shortJob.escalationAllowance < midJob.escalationAllowance);
  assert.ok(midJob.escalationAllowance < longJob.escalationAllowance);
  const flat = roundCents(midJob.burdenedConstructionSubtotal * 0.038);
  assert.notEqual(midJob.escalationAllowance, flat);
});

test('an unknown use next to a valid slot blocks the published total', () => {
  const state = createBlankProjectState('TX');
  state.useTypes[0] = { ...state.useTypes[0], active: true, type: 'Commercial_Office', gsf: 20000 };
  state.useTypes[1] = { ...state.useTypes[1], active: true, type: 'Not_A_Real_Use' as 'Commercial_Office', gsf: 15000 };
  const model = calculateProjectModel(state);
  assert.equal(model.calculationBlocked, true);
  assert.equal(model.activeSlots.length, 1);
  assert.ok(model.blockingErrors.some((message) => message.includes('Not_A_Real_Use')));
});

test('blocked export renders the error and no currency', () => {
  const cases = [
    (state: ReturnType<typeof createBlankProjectState>) => {
      state.landCost = Number.NaN;
    },
    (state: ReturnType<typeof createBlankProjectState>) => {
      state.permAmortYrs = 0;
    },
  ];
  for (const mutate of cases) {
    const state = createBlankProjectState('TX');
    state.useTypes[0] = { ...state.useTypes[0], active: true, type: 'Commercial_Office', gsf: 20000 };
    state.landCost = 1_000_000;
    mutate(state);
    const html = generateStandaloneHtml(state);
    assert.ok(html.includes('calculationBlocked') || html.includes('MeridianEngine.calculateProjectModel'));
    const nodes: Record<string, { innerHTML: string; value: string }> = {};
    const el = (id: string) => {
      if (!nodes[id]) nodes[id] = { innerHTML: '', value: '' };
      return nodes[id];
    };
    const ctx: Record<string, unknown> = {
      document: {
        getElementById: (id: string) => el(id),
        documentElement: { dataset: { theme: 'dark' } },
        createElement: () => ({ click() {} }),
      },
      window: { print() {} },
      URL: { createObjectURL() { return ''; } },
      Blob: class {},
      console,
    };
    vm.createContext(ctx);
    const script = html.match(/<script>([\s\S]*?)<\/script>/)![1];
    vm.runInContext(script, ctx);
    const shown = `${nodes.view?.innerHTML || ''} ${nodes.kpiStrip?.innerHTML || ''}`;
    assert.match(shown, /not priced/i);
    assert.equal(/\$\s?\d/.test(shown), false);
    if (state.permAmortYrs === 0) assert.match(shown, /Amortization/);
    if (Number.isNaN(state.landCost)) assert.match(shown, /Land cost/);
  }
});

test('bad scope and cost inputs block a published development cost', () => {
  const nanLand = createBlankProjectState('TX');
  nanLand.useTypes[0] = { ...nanLand.useTypes[0], active: true, type: 'Commercial_Office', gsf: 10000 };
  nanLand.landCost = Number.NaN;
  const nanModel = calculateProjectModel(nanLand);
  assert.equal(nanModel.calculationBlocked, true);
  assert.ok(nanModel.blockingErrors.some((message) => message.includes('Land')));

  const negativeGsf = createBlankProjectState('TX');
  negativeGsf.useTypes[0] = { ...negativeGsf.useTypes[0], active: true, type: 'Commercial_Office', gsf: -5000 };
  const negativeModel = calculateProjectModel(negativeGsf);
  assert.equal(negativeModel.calculationBlocked, true);
  assert.equal(negativeModel.totalGSF, 0);

  const textGsf = createBlankProjectState('TX');
  textGsf.useTypes[0] = {
    ...textGsf.useTypes[0],
    active: true,
    type: 'Commercial_Office',
    gsf: 'twelve' as unknown as number,
  };
  const textModel = calculateProjectModel(textGsf);
  assert.equal(textModel.calculationBlocked, true);
  assert.ok(textModel.blockingErrors.some((message) => message.includes('gross area')));

  const empty = createBlankProjectState('TX');
  const emptyModel = calculateProjectModel(empty);
  assert.equal(emptyModel.calculationBlocked, true);
  assert.ok(emptyModel.blockingErrors.some((message) => message.includes('active')));

  const zeroCap = createBlankProjectState('TX');
  zeroCap.useTypes[0] = { ...zeroCap.useTypes[0], active: true, type: 'Commercial_Office', gsf: 10000 };
  zeroCap.exitCapRatePct = 0;
  const capModel = calculateProjectModel(zeroCap);
  assert.equal(capModel.impliedStabilizedValue, null);
  assert.equal(capModel.calculationBlocked, false);
  assert.ok(capModel.totalDevelopmentCost > 0);
});

test('amortization at or below zero does not report zero debt service', () => {
  const base = createBlankProjectState('TX');
  base.useTypes[0] = { ...base.useTypes[0], active: true, type: 'Commercial_Office', gsf: 80000 };
  base.landCost = 2_000_000;
  base.seniorDebtPct = 60;
  for (const years of [0, -10]) {
    const model = calculateProjectModel({ ...base, permAmortYrs: years });
    assert.equal(model.monthlyPermanentDebtService, null);
    assert.equal(model.annualPermanentDebtService, null);
    assert.equal(model.year2DSCR, null);
    assert.ok(model.inputErrors.some((message) => message.toLowerCase().includes('amort')));
    assert.ok(
      model.seniorDebtAmount > 0,
      JSON.stringify({
        blockingErrors: model.blockingErrors,
        inputErrors: model.inputErrors,
        preFinanceCost: model.preFinanceCost,
        totalDevelopmentCost: model.totalDevelopmentCost,
      })
    );
  }
});

test('construction financing uses EOM draws and monthly capitalized opening-balance interest', () => {
  const state = createBlankProjectState('TX');
  state.useTypes[0] = {
    ...state.useTypes[0],
    active: true,
    type: 'Commercial_Office',
    gsf: 80000,
  };
  state.constMonths = 6;
  state.seniorDebtPct = 62;
  state.mezzOrGrantPct = 13;
  state.seniorRatePct = 12;
  state.mezzRatePct = 24;
  state.originationFeePct = 0;
  const model = calculateProjectModel(state);

  assert.equal(model.drawSchedule.length, 6);
  assert.equal(model.drawSchedule[0].monthlyInterest, 0, 'Month-one EOM draws must not accrue interest in month one');

  for (let index = 1; index < model.drawSchedule.length; index++) {
    const prior = model.drawSchedule[index - 1];
    const current = model.drawSchedule[index];
    const expectedSeniorInterest = roundCents(prior.cumulativeSeniorDebt * (state.seniorRatePct / 100 / 12));
    const expectedMezzInterest = roundCents(prior.cumulativeMezzDebt * (state.mezzRatePct / 100 / 12));
    assert.equal(current.monthlySeniorInterest, expectedSeniorInterest);
    assert.equal(current.monthlyMezzInterest, expectedMezzInterest);
    assert.equal(current.monthlyInterest, sumMoney([expectedSeniorInterest, expectedMezzInterest]));
    assert.equal(
      current.cumulativeSeniorDebt,
      sumMoney([prior.cumulativeSeniorDebt, current.monthlySeniorInterest, current.seniorDebtFunded])
    );
    assert.equal(
      current.cumulativeMezzDebt,
      sumMoney([prior.cumulativeMezzDebt, current.monthlyMezzInterest, current.grantOrMezzFunded])
    );
  }

  assert.equal(
    sumMoney(model.drawSchedule.map((row) => row.monthlySeniorInterest)),
    model.seniorCapitalizedInterest
  );
  assert.equal(
    sumMoney(model.drawSchedule.map((row) => row.monthlyMezzInterest)),
    model.mezzCapitalizedInterest
  );
  assert.equal(
    sumMoney(model.drawSchedule.map((row) => row.monthlyInterest)),
    model.constructionInterestReserve
  );
  assert.equal(
    sumMoney(model.drawSchedule.map((row) => row.monthlyDraw)),
    model.preFinanceCost
  );
  assert.equal(
    sumMoney([model.preFinanceCost, model.constructionInterestReserve, model.originationFees]),
    model.totalDevelopmentCost
  );

  const takeoutMonthlyRate = model.effectivePermRatePct / 100 / 12;
  const takeoutMonths = state.permAmortYrs * 12;
  const expectedSeniorTakeoutPayment =
    model.seniorEndingBalance > 0
      ? takeoutMonthlyRate > 0
        ? (model.seniorEndingBalance *
            (takeoutMonthlyRate * Math.pow(1 + takeoutMonthlyRate, takeoutMonths))) /
          (Math.pow(1 + takeoutMonthlyRate, takeoutMonths) - 1)
        : model.seniorEndingBalance / takeoutMonths
      : 0;
  const expectedMezzInterestOnly =
    model.mezzEndingBalance * (state.mezzRatePct / 100 / 12);
  assert.equal(
    model.monthlyPermanentDebtService,
    roundCents(expectedSeniorTakeoutPayment + expectedMezzInterestOnly),
    'Takeout debt service must include capitalized construction interest'
  );

  const publicBond = calculateProjectModel({ ...state, fundingMode: 'PUBLIC_BOND' });
  assert.equal(publicBond.mezzCapitalizedInterest, 0, 'Public grant funding must not accrue mezzanine interest');
});

test('capital stack sources equal uses for 1000 seeded inputs', () => {
  const rand = (seed => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  })(20261213);
  const extreme = createBlankProjectState('TX');
  extreme.useTypes[0] = { ...extreme.useTypes[0], active: true, type: 'Commercial_Office', gsf: 100000 };
  extreme.landCost = 5_000_000;
  extreme.seniorDebtPct = 95;
  extreme.mezzOrGrantPct = 5;
  extreme.seniorRatePct = 25;
  extreme.mezzRatePct = 30;
  extreme.constMonths = 72;
  extreme.originationFeePct = 1;
  const cases = [extreme];
  for (let i = 0; i < 999; i++) {
    const state = createBlankProjectState('TX');
    state.useTypes[0] = {
      ...state.useTypes[0],
      active: true,
      type: 'Commercial_Office',
      gsf: Math.round(1000 + rand() * 500000),
    };
    state.landCost = Math.round(rand() * 20_000_000);
    state.seniorDebtPct = Math.round(rand() * 95);
    state.mezzOrGrantPct = Math.round(rand() * Math.max(0, 100 - state.seniorDebtPct));
    state.seniorRatePct = rand() * 25;
    state.mezzRatePct = rand() * 30;
    state.constMonths = 3 + Math.floor(rand() * 70);
    state.originationFeePct = rand() * 3;
    state.fundingMode = rand() < 0.5 ? 'PRIVATE_LOAN' : 'PUBLIC_BOND';
    cases.push(state);
  }
  for (const state of cases) {
    const model = calculateProjectModel(state);
    if (model.calculationBlocked) {
      assert.ok(
        model.blockingErrors.some((message) => message.toLowerCase().includes('financing cost')),
        'A non-convergent capitalized-interest stack must be explicitly blocked'
      );
      continue;
    }
    assert.equal(
      sumMoney([model.seniorDebtAmount, model.mezzOrGrantAmount, model.sponsorEquityAmount]),
      model.totalDevelopmentCost
    );
    assert.equal(
      sumMoney([
        model.preFinanceCost,
        model.constructionInterestReserve,
        model.originationFees,
      ]),
      model.totalDevelopmentCost
    );
    assert.equal(
      sumMoney(model.drawSchedule.map((row) => row.monthlyDraw)),
      model.preFinanceCost
    );
    assert.equal(
      sumMoney(model.drawSchedule.map((row) => sumMoney([row.equityFunded, row.grantOrMezzFunded, row.seniorDebtFunded]))),
      model.preFinanceCost
    );
    assert.equal(
      sumMoney(model.drawSchedule.map((row) => row.monthlyInterest)),
      model.constructionInterestReserve
    );
    assert.equal(
      sumMoney([
        model.sponsorEquityUsedForOriginationFee,
        model.mezzUsedForOriginationFee,
        model.seniorUsedForOriginationFee,
      ]),
      model.originationFees
    );
  }
});

test('default project financing reconciles under EOM capitalization', () => {
  const model = calculateProjectModel(createInitialProjectState());
  assert.equal(
    sumMoney([model.preFinanceCost, model.constructionInterestReserve, model.originationFees]),
    model.totalDevelopmentCost
  );
  assert.equal(
    sumMoney([model.seniorDebtAmount, model.mezzOrGrantAmount, model.sponsorEquityAmount]),
    model.totalDevelopmentCost
  );
  assert.equal(
    sumMoney([
      model.sponsorEquityUsedForOriginationFee,
      model.mezzUsedForOriginationFee,
      model.seniorUsedForOriginationFee,
    ]),
    model.originationFees
  );
  assert.equal(
    model.seniorEndingBalance,
    sumMoney([
      model.drawSchedule[model.drawSchedule.length - 1]?.cumulativeSeniorPrincipal ?? 0,
      model.seniorCapitalizedInterest,
    ])
  );
  assert.equal(model.year2Summary.noi, 62286003);
  assert.equal(model.impliedStabilizedValue, 1017338049);
  assert.equal(model.adaParkingTotal, 55);
  assert.equal(model.adaVanSpaces, 10);
  assert.equal(model.breakevenMonth, null);
  assert.ok(model.year2DSCR != null && Number.isFinite(model.year2DSCR));
  assert.ok(Number.isFinite(model.stabilizedYieldOnCostPct));
});

test('standalone export uses the live calculator and cent-rounded lines tie to totals', () => {
  const state = createInitialProjectState();
  const model = calculateProjectModel(state);
  const html = generateStandaloneHtml(state);
  assert.ok(html.includes('MeridianEngine.calculateProjectModel'));
  assert.equal(html.includes('direct*0.48'), false);

  const script = html.match(/<script>([\s\S]*?)<\/script>/)![1];
  const el = () => ({ innerHTML: '', value: '', dataset: {}, set onclick(_v: unknown) {} });
  const ctx: Record<string, unknown> = {
    document: {
      getElementById: () => el(),
      documentElement: { dataset: { theme: 'dark' } },
      createElement: () => ({ click() {} }),
    },
    window: { print() {} },
    URL: { createObjectURL() { return ''; } },
    Blob: class {},
    console,
  };
  vm.createContext(ctx);
  vm.runInContext(script + '\n;globalThis.__M=calc();', ctx);
  const exported = (ctx as { __M: Record<string, number> }).__M;
  assert.equal(exported.tdc, model.totalDevelopmentCost);
  assert.equal(exported.hard, model.totalHardCost);
  assert.equal(exported.soft, model.totalSoftCost);
  assert.equal(exported.direct, model.directTradeSubtotal);
  assert.equal(exported.intRes, model.constructionInterestReserve);
  assert.equal(exported.srLoan, model.seniorDebtAmount);
  assert.equal(exported.mezzCommit, model.mezzOrGrantAmount);
  assert.equal(exported.equityCommit, model.sponsorEquityAmount);
  assert.equal(exported.seniorCapInt, model.seniorCapitalizedInterest);
  assert.equal(exported.mezzCapInt, model.mezzCapitalizedInterest);
  assert.equal(exported.seniorEndBal, model.seniorEndingBalance);
  assert.equal(exported.mezzEndBal, model.mezzEndingBalance);
  assert.equal(exported.origFee, model.originationFees);
  assert.equal(exported.equityFee, model.sponsorEquityUsedForOriginationFee);
  assert.equal(exported.mezzFee, model.mezzUsedForOriginationFee);
  assert.equal(exported.seniorFee, model.seniorUsedForOriginationFee);
  assert.equal(exported.y2NOI, model.year2Summary.noi);
  assert.equal(roundCents(model.totalDevelopmentCost * (state.seniorDebtPct / 100)), model.seniorDebtAmount);
  assert.equal(
    sumMoney(model.drawSchedule.map((row) => row.monthlyDraw)),
    model.preFinanceCost
  );
  assert.equal(
    sumMoney(model.drawSchedule.map((row) => row.monthlyInterest)),
    model.constructionInterestReserve
  );
  const withoutMezz = calculateProjectModel({ ...state, mezzOrGrantPct: 0 });
  assert.ok(model.constructionInterestReserve > withoutMezz.constructionInterestReserve);
  assert.ok((model.annualPermanentDebtService ?? 0) > (withoutMezz.annualPermanentDebtService ?? 0));

  const uses = sumMoney([
    model.totalHardCost,
    model.ownerReserve,
    model.totalSoftCost,
    state.landCost,
    state.ffeCost,
    state.operatingReserve,
    model.originationFees,
    model.constructionInterestReserve,
  ]);
  assert.equal(uses, model.totalDevelopmentCost);
  assert.equal(
    sumMoney([model.seniorDebtAmount, model.mezzOrGrantAmount, model.sponsorEquityAmount]),
    model.totalDevelopmentCost
  );
  assert.equal(model.totalDevelopmentCost, roundCents(model.totalDevelopmentCost));
  assert.equal(model.originationFees, roundCents(model.originationFees));
  assert.equal(model.year1Summary.capEx, model.annualCapExReserveTotal);
  assert.equal(model.year2Summary.capEx, model.annualCapExReserveTotal);
  assert.equal(model.year2Summary.debtService, model.annualPermanentDebtService);
  assert.equal(
    sumMoney(model.months24.slice(12).map((row) => row.netOperatingIncome)),
    model.year2Summary.noi
  );
  assert.equal(
    sumMoney(model.months24.map((row) => row.netCashFlow ?? 0)),
    sumMoney([model.year1Summary.netCashFlow ?? 0, model.year2Summary.netCashFlow ?? 0])
  );
});





test('legacy project payloads without exit sale cost use the legacy 0% sale cost', () => {
  const state = createInitialProjectState();
  const { exitSaleCostPct: _omitted, ...legacyPayload } = state;
  const legacyModel = calculateProjectModel(legacyPayload as unknown as typeof state);
  const zeroModel = calculateProjectModel({ ...state, exitSaleCostPct: 0 });
  const newProjectModel = calculateProjectModel(state);

  assert.equal(LEGACY_EXIT_SALE_COST_PCT, 0);
  assert.equal(state.exitSaleCostPct, 2);
  assert.equal(legacyModel.inputErrors.some((message) => message.toLowerCase().includes('exit sale cost')), false);
  assert.equal(legacyModel.impliedStabilizedValue, zeroModel.impliedStabilizedValue);
  assert.notEqual(legacyModel.impliedStabilizedValue, newProjectModel.impliedStabilizedValue);
});

test('a legacy payload without exit sale cost reproduces the exit value with no sale cost deducted', () => {
  const state = createInitialProjectState();
  const { exitSaleCostPct: _omitted, ...legacyPayload } = state;
  const legacyModel = calculateProjectModel(legacyPayload as unknown as typeof state);
  const grossCapRateValue = roundCents(legacyModel.year2Summary.noi / (state.exitCapRatePct / 100));

  assert.equal(legacyModel.impliedStabilizedValue, grossCapRateValue);
  assert.equal(legacyModel.impliedStabilizedValue, 1038100050);
  assert.equal(calculateProjectModel(state).impliedStabilizedValue, 1017338049);
});

test('default project pins the documented method figures for each PR #1 calculation change', () => {
  const state = createInitialProjectState();
  const model = calculateProjectModel(state);

  // Escalation compounded to the construction midpoint (30 months, 3.8% a year).
  assert.equal(model.escalationAllowance, 28797469.31);
  assert.equal(model.effectiveEscalationPct, (Math.pow(1.038, 30 / 24) - 1) * 100);
  assert.notEqual(model.escalationAllowance, 22930075.45);

  // Debt commitments sized on total development cost, not on cost before financing.
  assert.equal(model.preFinanceCost, 870625790.77);
  assert.equal(model.totalDevelopmentCost, 927185412.93);
  assert.equal(model.seniorDebtAmount, 574854956.02);
  assert.equal(model.mezzOrGrantAmount, 120534103.68);
  assert.equal(model.seniorDebtAmount, roundCents(model.totalDevelopmentCost * 0.62));
  assert.notEqual(model.seniorDebtAmount, roundCents(model.preFinanceCost * 0.62));

  // Capital reserve below NOI; ratios pinned to the exact values.
  assert.equal(model.year2Summary.noi, 62286003);
  assert.equal(model.year2Summary.capEx, 6866385.04);
  assert.equal(model.stabilizedYieldOnCostPct, 6.71775053095043);
  assert.equal(model.year2DSCR, 1.143204260538496);
  assert.equal(model.annualPermanentDebtService, 54483704.4);

  // Exit value net of the 2% default sale cost.
  assert.equal(model.impliedStabilizedValue, 1017338049);

  // Breakeven on cumulative cash flow: not reached in 24 months, although month 13 is the first month with non-negative cash flow.
  assert.equal(model.breakevenMonth, null);
  const firstNonNegativeMonth = model.months24.find((row) => row.netCashFlow != null && row.netCashFlow >= 0);
  assert.equal(firstNonNegativeMonth?.month, 13);
  assert.equal(model.months24[23].cumulativeCashFlow, -5756534.5);
});

test('legacy financing projects preserve senior-only origination fee behavior by default', () => {
  const state = createInitialProjectState();
  const legacy = calculateProjectModel(state);
  const explicit = calculateProjectModel({
    ...state,
    seniorOriginationFeePct: state.originationFeePct,
    seniorOriginationFeeBasis: 'SENIOR_COMMITMENT',
    mezzOriginationFeePct: 0,
    mezzOriginationFeeBasis: 'MEZZ_COMMITMENT',
    bondIssuanceCostPct: 0,
  });
  assert.equal(legacy.originationFees, explicit.originationFees);
  assert.equal(legacy.seniorOriginationFee, legacy.originationFees);
  assert.equal(legacy.mezzOriginationFee, 0);
  assert.equal(legacy.bondIssuanceCosts, 0);
  assert.equal(legacy.totalDevelopmentCost, explicit.totalDevelopmentCost);
});

test('private mezzanine origination fee is independently configurable and uses its selected commitment basis', () => {
  const state = createInitialProjectState();
  state.fundingMode = 'PRIVATE_LOAN';
  state.seniorOriginationFeePct = 0;
  state.mezzOriginationFeePct = 2;
  state.mezzOriginationFeeBasis = 'MEZZ_COMMITMENT';
  const model = calculateProjectModel(state);
  assert.equal(model.seniorOriginationFee, 0);
  assert.equal(model.mezzOriginationFee, roundCents(model.mezzOrGrantAmount * 0.02));
  assert.equal(model.originationFees, model.mezzOriginationFee);
});

test('grant commitments do not incur mezzanine lender origination fees unless explicitly enabled', () => {
  const state = createInitialProjectState();
  state.fundingMode = 'PUBLIC_BOND';
  state.seniorOriginationFeePct = 0;
  state.mezzOriginationFeePct = 2;
  state.mezzOriginationFeeAppliesToGrant = false;
  const excluded = calculateProjectModel(state);
  assert.equal(excluded.mezzOriginationFee, 0);

  const included = calculateProjectModel({
    ...state,
    mezzOriginationFeeAppliesToGrant: true,
  });
  assert.equal(included.mezzOriginationFee, roundCents(included.mezzOrGrantAmount * 0.02));
});

test('bond issuance costs are separate from loan origination fees and only apply in public bond mode', () => {
  const state = createInitialProjectState();
  state.fundingMode = 'PUBLIC_BOND';
  state.seniorOriginationFeePct = 0;
  state.mezzOriginationFeePct = 0;
  state.bondIssuanceCostPct = 1.25;
  const bond = calculateProjectModel(state);
  assert.equal(bond.seniorOriginationFee, 0);
  assert.equal(bond.mezzOriginationFee, 0);
  assert.equal(bond.bondIssuanceCosts, roundCents(bond.seniorDebtAmount * 0.0125));
  assert.equal(bond.originationFees, bond.bondIssuanceCosts);

  const privateLoan = calculateProjectModel({ ...state, fundingMode: 'PRIVATE_LOAN' });
  assert.equal(privateLoan.bondIssuanceCosts, 0);
});


test('total debt commitment basis is explicit and malformed fee assumptions block pricing', () => {
  const state = createInitialProjectState();
  state.seniorOriginationFeePct = 1;
  state.seniorOriginationFeeBasis = 'TOTAL_DEBT_COMMITMENTS';
  state.mezzOriginationFeePct = 0;
  const totalDebtBasis = calculateProjectModel(state);
  assert.equal(
    totalDebtBasis.seniorOriginationFee,
    roundCents((totalDebtBasis.seniorDebtAmount + totalDebtBasis.mezzOrGrantAmount) * 0.01)
  );

  const invalid = calculateProjectModel({
    ...state,
    seniorOriginationFeePct: -1,
  });
  assert.equal(invalid.calculationBlocked, true);
  assert.ok(invalid.fieldErrors.seniorOriginationFeePct);
});

test('project hydration loads a legacy project without exit sale cost at 0% and keeps 2% for a new project', () => {
  const newProject = createInitialProjectState();
  assert.equal(newProject.exitSaleCostPct, 2);
  assert.equal(normalizeHydratedProjectState(newProject).exitSaleCostPct, 2);
  assert.equal(
    normalizeHydratedProjectState({ ...newProject, exitSaleCostPct: 5 }).exitSaleCostPct,
    5
  );

  const { exitSaleCostPct: _omitted, ...legacySavedProject } = newProject;
  const hydratedLegacy = normalizeHydratedProjectState(legacySavedProject);
  assert.equal(hydratedLegacy.exitSaleCostPct, LEGACY_EXIT_SALE_COST_PCT);
  assert.equal(hydratedLegacy.exitSaleCostPct, 0);
  assert.equal(
    calculateProjectModel(hydratedLegacy).impliedStabilizedValue,
    calculateProjectModel({ ...newProject, exitSaleCostPct: 0 }).impliedStabilizedValue
  );
});
