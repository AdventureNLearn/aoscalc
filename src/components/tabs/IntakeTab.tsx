import { BookOpen, Check, Eraser, Search, SlidersHorizontal, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import {
  ARCHETYPE_LIST,
  ARCHETYPES_BY_SECTOR,
  FACILITY_ARCHETYPES,
  USE_TYPE_BENCHMARK_EFFECTIVE_DATE,
  USE_TYPE_SECTORS,
} from '../../data/archetypes';
import { JURISDICTION_LIST } from '../../data/jurisdictions';
import {
  ComputedProjectModel,
  estimateProgramUnits,
  formatCurrencyFull,
  gatedAmount,
  getTopCsiDriversForArchetype,
} from '../../engine/calculator';
import { getProfilesForState } from '../../engine/localAhj';
import {
  FacilityArchetypeKey,
  ProjectState,
  UseTypeSectorId,
  UseTypeSlot,
} from '../../types/project';

interface IntakeTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  onUpdateState: <K extends keyof ProjectState>(key: K, value: ProjectState[K]) => void;
  onUpdateSlot: <K extends keyof UseTypeSlot>(
    slotIndex: number,
    key: K,
    value: UseTypeSlot[K]
  ) => void;
  onApplyLocalPreset: (presetId: string) => void;
  onClearLocalJurisdiction: () => void;
  onClearSlots: () => void;
  onClearAll: () => void;
}

const PHASE_OPTIONS = [
  { id: '01_Conception_And_Feasibility', label: '01. Conception & Feasibility' },
  { id: '02_Schematic_Design', label: '02. Schematic Design (SD)' },
  { id: '03_Design_Development', label: '03. Design Development (DD)' },
  { id: '04_Construction_Documents_And_Blueprint_Review', label: '04. Construction Docs & Blueprint Review' },
  { id: '05_Bidding_Estimating_And_Financing', label: '05. Bidding, Estimating & Financing' },
  { id: '06_Permitting_And_Regulatory_Approval', label: '06. Permitting & AHJ Approval' },
  { id: '07_Construction_And_Field_Operations', label: '07. Construction & Field Operations' },
  { id: '08_Commissioning_Delivery_And_Closeout', label: '08. Commissioning, Delivery & Closeout' },
  { id: '09_Turnover_And_24Month_Operations', label: '09. Turnover & 24-Month Operations' },
];

type ProgramSubView = 'matrix' | 'directory';

export const IntakeTab: React.FC<IntakeTabProps> = ({
  state,
  model,
  onUpdateState,
  onUpdateSlot,
  onApplyLocalPreset,
  onClearLocalJurisdiction,
  onClearSlots,
  onClearAll,
}) => {
  const money = (n: number | null | undefined) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyFull);
  const [subView, setSubView] = useState<ProgramSubView>('matrix');
  const [inspectedSlotIdx, setInspectedSlotIdx] = useState<number>(0);
  const [sectorFilter, setSectorFilter] = useState<UseTypeSectorId | 'ALL'>('ALL');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [targetSlotMode, setTargetSlotMode] = useState<'AUTO' | number>('AUTO');

  const sectorMetaMap = useMemo(
    () => new Map(USE_TYPE_SECTORS.map((s) => [s.id, s])),
    []
  );

  const clearSingleSlot = (idx: number) => {
    onUpdateSlot(idx, 'active', false);
    onUpdateSlot(idx, 'customLabel', '');
    onUpdateSlot(idx, 'gsf', 0);
    onUpdateSlot(idx, 'customCostSF', 0);
    onUpdateSlot(idx, 'customRevRateSF', 0);
    onUpdateSlot(idx, 'customOpExSF', 0);
    onUpdateSlot(idx, 'customMaintSF', 0);
  };

  const resolveTargetSlotIndex = (): number => {
    if (typeof targetSlotMode === 'number') {
      return Math.min(9, Math.max(0, targetSlotMode));
    }
    const firstOpen = state.useTypes.findIndex((u) => !u.active || Number(u.gsf) === 0);
    return firstOpen >= 0 ? firstOpen : inspectedSlotIdx;
  };

  const handleAssignArchetypeToSlot = (archKey: FacilityArchetypeKey) => {
    const idx = resolveTargetSlotIndex();
    onUpdateSlot(idx, 'type', archKey);
    onUpdateSlot(idx, 'active', true);
    setInspectedSlotIdx(idx);
    setSubView('matrix');
  };

  const searchFilteredArchetypes = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return ARCHETYPE_LIST.filter((a) => {
      if (!q) return true;
      const sec = sectorMetaMap.get(a.sector);
      const hay = [
        a.shortCode,
        a.label,
        a.summary,
        a.ibcGroup,
        a.recommendedConstructionType,
        a.programUnitLabel,
        a.revenueModelLabel,
        sec?.name || '',
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [catalogSearch, sectorMetaMap]);

  const sectorCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const arch of searchFilteredArchetypes) {
      counts[arch.sector] = (counts[arch.sector] || 0) + 1;
    }
    return counts;
  }, [searchFilteredArchetypes]);

  const visibleDirectoryArchetypes = useMemo(
    () =>
      sectorFilter === 'ALL'
        ? searchFilteredArchetypes
        : searchFilteredArchetypes.filter((a) => a.sector === sectorFilter),
    [searchFilteredArchetypes, sectorFilter]
  );

  // Issues/Problems Found: An empty use-type list crashed the program screen when it read the inspected slot.
  // Fix/Solution Applied: Leave the inspected slot unset when there are no use types. (Batboy_Supreme)
  const inspectedSlot = state.useTypes[inspectedSlotIdx] ?? state.useTypes[0];
  // Issues/Problems Found: An unknown use type on the program screen was shown as a commercial office.
  // Fix/Solution Applied: Show the unknown type as an error and do not substitute an office archetype. (Batboy_Supreme)
  const inspectedArch = inspectedSlot
    ? (FACILITY_ARCHETYPES[inspectedSlot.type] as
        | (typeof FACILITY_ARCHETYPES)[keyof typeof FACILITY_ARCHETYPES]
        | undefined)
    : undefined;
  const inspectedSector = inspectedArch ? sectorMetaMap.get(inspectedArch.sector) : undefined;
  const inspectedTopDrivers = useMemo(
    () => (inspectedArch ? getTopCsiDriversForArchetype(inspectedArch, 4) : []),
    [inspectedArch]
  );
  const inspectedEstUnits =
    inspectedArch && inspectedSlot ? estimateProgramUnits(inspectedSlot.gsf, inspectedArch) : 0;
  const inspectedBaseCost =
    inspectedArch && inspectedSlot
      ? inspectedSlot.customCostSF > 0
        ? inspectedSlot.customCostSF
        : inspectedArch.baseCostSF
      : 0;
  const inspectedAdjCost = inspectedBaseCost * model.blendedLocationFactor;
  const inspectedCoolingTons =
    inspectedArch && inspectedSlot && inspectedArch.coolingSfPerTon > 0
      ? inspectedSlot.gsf / inspectedArch.coolingSfPerTon
      : 0;
  const inspectedPeakKVA =
    inspectedArch && inspectedSlot
      ? (inspectedSlot.gsf * inspectedArch.electricalWattsPerSF * 0.8) / 1000
      : 0;

  const nextTargetIdx = resolveTargetSlotIndex();
  const localCtx = model.localContext;
  const stateAhjProfiles = useMemo(
    () => getProfilesForState(state.stateCode),
    [state.stateCode]
  );

  const effectivePresetSelectValue = state.localAhjPresetId
    ? state.localAhjPresetId
    : localCtx.matchedProfile
      ? localCtx.matchedProfile.id
      : localCtx.hasLocalInput
        ? 'CUSTOM'
        : '';

  return (
    <div className="space-y-6">
      {/* Site, State / County / City Jurisdiction & Global Settings */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Project Identity, Location (State / {localCtx.countyTerm} / City) &amp; Site Parameters
            </h2>
            <button
              type="button"
              onClick={onClearAll}
              className="px-2 py-1 text-[11px] font-semibold rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Eraser className="w-3 h-3" />
              <span>Start Blank</span>
            </button>
          </div>
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md self-start">
            <button
              type="button"
              onClick={() => onUpdateState('measurementSystem', 'Imperial')}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                state.measurementSystem === 'Imperial'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Imperial (SF / CY)
            </button>
            <button
              type="button"
              onClick={() => onUpdateState('measurementSystem', 'Metric')}
              className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                state.measurementSystem === 'Metric'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Metric (m² / m³)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label
              htmlFor="project-title-input"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Project Title
            </label>
            <input
              id="project-title-input"
              type="text"
              value={state.projectName}
              placeholder="Enter custom project name..."
              onChange={(e) => onUpdateState('projectName', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="jurisdiction-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              US State / Territory (All 50 + DC + 5)
            </label>
            <select
              id="jurisdiction-select"
              value={state.stateCode}
              onChange={(e) => onUpdateState('stateCode', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            >
              {JURISDICTION_LIST.map((j) => (
                <option key={j.code} value={j.code}>
                  {j.code} — {j.name} (CCI {j.cci.toFixed(2)}x)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="lifecycle-phase-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Active Lifecycle Stage
            </label>
            <select
              id="lifecycle-phase-select"
              value={state.currentPhase}
              onChange={(e) => onUpdateState('currentPhase', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            >
              {PHASE_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="lot-area-input"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Site / Right-of-Way Area (SF)
            </label>
            <input
              id="lot-area-input"
              type="number"
              min={0}
              placeholder="0"
              value={state.lotAreaSF === 0 ? '' : state.lotAreaSF}
              onChange={(e) => onUpdateState('lotAreaSF', Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="impervious-pct-input"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Impervious Coverage (%)
            </label>
            <input
              id="impervious-pct-input"
              type="number"
              min={0}
              max={100}
              placeholder="0"
              value={state.imperviousPct === 0 ? '' : state.imperviousPct}
              onChange={(e) =>
                onUpdateState('imperviousPct', Math.min(100, Math.max(0, Number(e.target.value) || 0)))
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="irrigated-area-input"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Irrigated Turf &amp; Landscape (SF)
            </label>
            <input
              id="irrigated-area-input"
              type="number"
              min={0}
              placeholder="0"
              value={state.irrigatedLandscapeSF === 0 ? '' : state.irrigatedLandscapeSF}
              onChange={(e) =>
                onUpdateState('irrigatedLandscapeSF', Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="construction-type-select"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Construction Classification
            </label>
            <select
              id="construction-type-select"
              value={state.ibcConstructionType}
              onChange={(e) => onUpdateState('ibcConstructionType', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
            >
              {[
                'I-A',
                'I-B',
                'II-A',
                'II-B',
                'III-A',
                'III-B',
                'IV-HT (Mass Timber)',
                'V-A',
                'V-B (IRC)',
                'AASHTO LRFD',
                'AASHTO / Open Civil',
              ].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Intelligent Local County & City (AHJ) Input & Market/Tax Adaptation */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                Local {localCtx.countyTerm} &amp; City / Municipality (AHJ) Adaptation
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Choose a metro AHJ preset or type any US {localCtx.countyTerm.toLowerCase()} and
                city. Automatically adapts wind/seismic/plumbing rules, metro code overlays, and
                optional local cost or sales tax differentials without breaking statewide baselines.
              </p>
            </div>
            {(localCtx.hasLocalInput || localCtx.hasLocalAdjustments) && (
              <button
                type="button"
                onClick={onClearLocalJurisdiction}
                className="px-2.5 py-1 text-xs font-semibold rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 self-start"
              >
                Reset to {state.stateCode} Statewide Baseline
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-4">
              <label
                htmlFor="local-ahj-preset-select"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Local Metro / {localCtx.countyTerm} AHJ Profile ({state.stateCode})
              </label>
              <select
                id="local-ahj-preset-select"
                value={effectivePresetSelectValue}
                onChange={(e) => onApplyLocalPreset(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-medium rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              >
                <option value="">
                  {state.stateCode} Statewide Baseline (No City/{localCtx.countyTerm} Filter)
                </option>
                {stateAhjProfiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
                <option value="CUSTOM">
                  Custom {localCtx.countyTerm} / City Entry (Any {state.stateCode} Locality)
                </option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="local-county-input"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                {localCtx.countyTerm}
              </label>
              <input
                id="local-county-input"
                type="text"
                list="local-counties-datalist"
                maxLength={72}
                value={state.countyName}
                placeholder={`Any ${localCtx.countyTerm.toLowerCase()}...`}
                onChange={(e) => {
                  if (state.localAhjPresetId && state.localAhjPresetId !== 'CUSTOM') {
                    onUpdateState('localAhjPresetId', '');
                  }
                  onUpdateState('countyName', e.target.value);
                }}
                className="w-full px-2.5 py-2 text-xs rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
              <datalist id="local-counties-datalist">
                {localCtx.suggestions.counties.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="local-city-input"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                City / Municipality
              </label>
              <input
                id="local-city-input"
                type="text"
                list="local-cities-datalist"
                maxLength={72}
                value={state.cityName}
                placeholder="Any city or town..."
                onChange={(e) => {
                  if (state.localAhjPresetId && state.localAhjPresetId !== 'CUSTOM') {
                    onUpdateState('localAhjPresetId', '');
                  }
                  onUpdateState('cityName', e.target.value);
                }}
                className="w-full px-2.5 py-2 text-xs rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
              <datalist id="local-cities-datalist">
                {localCtx.suggestions.cities.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="local-cci-adj-input"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Local Cost / Labor Adj (%)
              </label>
              <input
                id="local-cci-adj-input"
                type="number"
                step={0.5}
                min={-35}
                max={60}
                value={state.localCciAdjPct}
                onChange={(e) =>
                  onUpdateState('localCciAdjPct', Number(e.target.value) || 0)
                }
                className="w-full px-2.5 py-2 text-xs font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="local-tax-add-input"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Local Sales Tax + (%)
              </label>
              <input
                id="local-tax-add-input"
                type="number"
                step={0.125}
                min={-5}
                max={10}
                value={state.localTaxAddPct}
                onChange={(e) =>
                  onUpdateState('localTaxAddPct', Number(e.target.value) || 0)
                }
                className="w-full px-2.5 py-2 text-xs font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {localCtx.matchedProfile &&
            !state.localAhjPresetId &&
            state.localCciAdjPct === 0 &&
            state.localTaxAddPct === 0 &&
            (localCtx.matchedProfile.defaultCciAdjPct !== 0 ||
              localCtx.matchedProfile.defaultTaxAddPct !== 0) && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300 pt-1">
                <span>
                  Recognized <strong>{localCtx.matchedProfile.label}</strong> code regime. Apply
                  benchmark local market &amp; sales-tax differentials (
                  <span className="font-mono tabular-nums">
                    {localCtx.matchedProfile.defaultCciAdjPct >= 0 ? '+' : ''}
                    {localCtx.matchedProfile.defaultCciAdjPct}% CCI/Labor · +
                    {localCtx.matchedProfile.defaultTaxAddPct}% Local Tax
                  </span>
                  )?
                </span>
                <button
                  type="button"
                  onClick={() => onApplyLocalPreset(localCtx.matchedProfile!.id)}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap shrink-0"
                >
                  Apply {localCtx.matchedProfile.defaultCity} Market &amp; Tax Factors
                </button>
              </div>
            )}
        </div>

        {/* Unboxed Clean State & Local AHJ Readout */}
        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <strong className="text-slate-900 dark:text-slate-200">Active Jurisdiction:</strong>{' '}
              {localCtx.fullLocationLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-slate-900 dark:text-slate-200">Adopted Code:</strong>{' '}
              {localCtx.adoptedLocalCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-slate-900 dark:text-slate-200">Plumbing:</strong>{' '}
              {localCtx.resolvedPlumbing}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-slate-900 dark:text-slate-200">Cost Index:</strong>{' '}
              <span className="font-mono tabular-nums">{localCtx.effectiveCci.toFixed(2)}x</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-slate-900 dark:text-slate-200">Labor Index:</strong>{' '}
              <span className="font-mono tabular-nums">{localCtx.effectiveLabor.toFixed(2)}x</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-slate-900 dark:text-slate-200">Combined Sales Tax:</strong>{' '}
              <span className="font-mono tabular-nums">{localCtx.effectiveTaxPct}%</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="text-slate-900 dark:text-slate-200">Loads:</strong>{' '}
              <span className="font-mono tabular-nums">
                {localCtx.effectiveWindMph} mph · {localCtx.effectiveSeismic} ·{' '}
                {localCtx.effectiveFrostIn}&quot; frost
              </span>
            </span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            <strong className="text-slate-800 dark:text-slate-300">AHJ &amp; Adaptation:</strong>{' '}
            {localCtx.ahjAuthority} · {localCtx.adaptationSummary}
          </div>
        </div>
      </section>

      {/* Inclusive Project Program & Building / Site Use Types Builder + 40-Use-Type Directory */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Project Program &amp; Building / Site Use Types (1 to 10 Active Scopes ·{' '}
              {ARCHETYPE_LIST.length} Use Types)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {USE_TYPE_BENCHMARK_EFFECTIVE_DATE} · Supports single-building projects, single-suite
              interior tenant improvements (TI) &amp; renovations, custom homes, commercial,
              civic/community, industrial, agricultural, mixed-use campuses, and site/civil scopes
              across {USE_TYPE_SECTORS.length} sectors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
              <button
                type="button"
                onClick={() => setSubView('matrix')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  subView === 'matrix'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>10-Slot Program ({model.activeSlots.length}/10)</span>
              </button>
              <button
                type="button"
                onClick={() => setSubView('directory')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  subView === 'directory'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Use-Type Directory ({ARCHETYPE_LIST.length})</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClearSlots}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>Clear Slots</span>
            </button>
          </div>
        </div>

        {/* ================================================================ */}
        {/* SUB-VIEW 1: 10-SLOT MULTI-USE MATRIX + TECHNICAL SLOT INSPECTOR  */}
        {/* ================================================================ */}
        {subView === 'matrix' && (
          <div className="space-y-5">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-1 font-semibold">#</th>
                    <th className="py-2 px-1 font-semibold">On</th>
                    <th className="py-2 px-1 font-semibold">
                      Identified Use Type &amp; Custom Wing / Zone Name
                    </th>
                    <th className="py-2 px-1 font-semibold">Code &amp; Est. Yield</th>
                    <th className="py-2 px-1 font-semibold text-right">Area (SF)</th>
                    <th className="py-2 px-1 font-semibold text-right">Cost $/SF</th>
                    <th className="py-2 px-1 font-semibold text-right">Adj $/SF</th>
                    <th className="py-2 px-1 font-semibold text-right">Direct Cost</th>
                    <th className="py-2 px-1 font-semibold text-right">M1%</th>
                    <th className="py-2 px-1 font-semibold text-right">Abs%</th>
                    <th className="py-2 px-1 font-semibold text-right">Stab%</th>
                    <th className="py-2 px-1 font-semibold text-right">Rev/SF</th>
                    <th className="py-2 pl-1 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {state.useTypes.map((slot, idx) => {
                    const arch = FACILITY_ARCHETYPES[slot.type] as
                      | (typeof FACILITY_ARCHETYPES)[keyof typeof FACILITY_ARCHETYPES]
                      | undefined;
                    if (!arch) {
                      return (
                        <tr key={slot.id}>
                          <td className="py-2.5 pr-1 font-mono font-semibold">#{slot.id}</td>
                          <td colSpan={13} role="alert" className="py-2.5 px-2 text-red-700 dark:text-red-300">
                            Unknown use type "{slot.type}" was not calculated.
                          </td>
                        </tr>
                      );
                    }
                    const sec = sectorMetaMap.get(arch.sector);
                    const baseCost =
                      slot.customCostSF > 0 ? slot.customCostSF : arch.baseCostSF;
                    const stateAdjCost = baseCost * model.blendedLocationFactor;
                    const rowDirectCost = slot.active ? slot.gsf * stateAdjCost : 0;
                    const estUnits = estimateProgramUnits(slot.gsf, arch);
                    const isInspected = idx === inspectedSlotIdx;
                    const hasCustomOps = slot.customOpExSF > 0 || slot.customMaintSF > 0;

                    return (
                      <tr
                        key={slot.id}
                        className={`${
                          isInspected
                            ? 'bg-blue-50/50 dark:bg-blue-950/20'
                            : slot.active
                              ? 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                              : 'opacity-60 hover:opacity-90'
                        } align-top`}
                      >
                        <td className="py-2.5 pr-1 font-mono font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          #{slot.id}
                        </td>
                        <td className="py-2.5 px-1">
                          <input
                            type="checkbox"
                            aria-label={`Activate Use Type Slot ${slot.id}`}
                            checked={slot.active}
                            onChange={(e) => onUpdateSlot(idx, 'active', e.target.checked)}
                            className="h-4 w-4 mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                          />
                        </td>
                        <td className="py-2 px-1 min-w-[195px] max-w-[230px]">
                          <select
                            aria-label={`Use Type Archetype Slot ${slot.id}`}
                            value={slot.type}
                            onChange={(e) => {
                              onUpdateSlot(idx, 'type', e.target.value as FacilityArchetypeKey);
                              setInspectedSlotIdx(idx);
                            }}
                            className="w-full px-1.5 py-1 text-xs font-medium rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          >
                            {USE_TYPE_SECTORS.map((sector) => (
                              <optgroup key={sector.id} label={sector.name}>
                                {ARCHETYPES_BY_SECTOR[sector.id].map((a) => (
                                  <option key={a.key} value={a.key}>
                                    [{a.shortCode}] {a.label}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                          <div className="mt-1 flex items-center gap-1">
                            <input
                              type="text"
                              aria-label={`Custom Wing or Zone Label Slot ${slot.id}`}
                              value={slot.customLabel || ''}
                              placeholder={`${sec?.shortName || 'Sector'} — custom wing / zone label...`}
                              onChange={(e) =>
                                onUpdateSlot(idx, 'customLabel', e.target.value)
                              }
                              className="w-full px-1.5 py-0.5 text-[11px] rounded bg-transparent border border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:bg-slate-50 dark:focus:bg-slate-950 focus:border-blue-600 text-slate-600 dark:text-slate-300 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
                            />
                          </div>
                        </td>
                        <td className="py-2 px-1 text-[11px] max-w-[160px]">
                          <div
                            className="text-slate-700 dark:text-slate-300 font-medium truncate"
                            title={`${arch.shortCode} · ${arch.ibcGroup}`}
                          >
                            <span className="font-mono text-slate-500 dark:text-slate-400">
                              {arch.shortCode}
                            </span>
                            <span className="mx-1" aria-hidden="true">·</span>
                            <span>{arch.ibcGroup}</span>
                          </div>
                          <div className="text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5 truncate">
                            {slot.active && estUnits > 0
                              ? `~${estUnits.toLocaleString('en-US')} ${arch.programUnitLabel}`
                              : `1 / ${arch.sfPerProgramUnit.toLocaleString('en-US')} SF`}
                          </div>
                        </td>
                        <td className="py-2 px-1 text-right">
                          <input
                            type="number"
                            min={0}
                            placeholder="0"
                            aria-label={`Gross SF Slot ${slot.id}`}
                            value={slot.gsf === 0 ? '' : slot.gsf}
                            onChange={(e) =>
                              onUpdateSlot(idx, 'gsf', Math.max(0, Number(e.target.value) || 0))
                            }
                            className="w-[74px] px-1.5 py-1 text-right font-mono tabular-nums text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </td>
                        <td className="py-2 px-1 text-right">
                          <input
                            type="number"
                            min={0}
                            placeholder={`${arch.baseCostSF}`}
                            aria-label={`Override Base Cost per SF Slot ${slot.id}`}
                            title={model.calculationBlocked ? 'Baseline cost per SF' : `Blank/0 = Editable US Baseline ($${arch.baseCostSF}/SF)`}
                            value={slot.customCostSF === 0 ? '' : slot.customCostSF}
                            onChange={(e) =>
                              onUpdateSlot(
                                idx,
                                'customCostSF',
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            className="w-14 px-1 py-1 text-right font-mono tabular-nums text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </td>
                        <td className="py-2.5 px-1 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {money(stateAdjCost)}
                        </td>
                        <td className="py-2.5 px-1 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {money(rowDirectCost)}
                        </td>
                        <td className="py-2 px-1 text-right">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            aria-label={`Month 1 Occupancy Slot ${slot.id}`}
                            value={slot.m1OccPct}
                            onChange={(e) =>
                              onUpdateSlot(idx, 'm1OccPct', Number(e.target.value) || 0)
                            }
                            className="w-11 px-1 py-1 text-right font-mono tabular-nums text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </td>
                        <td className="py-2 px-1 text-right">
                          <input
                            type="number"
                            min={0}
                            max={50}
                            step={0.5}
                            aria-label={`Monthly Absorption Slot ${slot.id}`}
                            value={slot.monthlyAbsorptionPct}
                            onChange={(e) =>
                              onUpdateSlot(
                                idx,
                                'monthlyAbsorptionPct',
                                Number(e.target.value) || 0
                              )
                            }
                            className="w-11 px-1 py-1 text-right font-mono tabular-nums text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </td>
                        <td className="py-2 px-1 text-right">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            aria-label={`Stabilized Occupancy Slot ${slot.id}`}
                            value={slot.stabilizedOccPct}
                            onChange={(e) =>
                              onUpdateSlot(
                                idx,
                                'stabilizedOccPct',
                                Number(e.target.value) || 0
                              )
                            }
                            className="w-11 px-1 py-1 text-right font-mono tabular-nums text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </td>
                        <td className="py-2 px-1 text-right">
                          <input
                            type="number"
                            min={0}
                            placeholder={`${arch.defaultRevPerSFAnnual}`}
                            aria-label={`Custom Annual Revenue per SF Slot ${slot.id}`}
                            title={model.calculationBlocked ? 'Baseline revenue per SF' : `Blank/0 = Editable US Baseline ($${arch.defaultRevPerSFAnnual}/SF/Yr)`}
                            value={slot.customRevRateSF === 0 ? '' : slot.customRevRateSF}
                            onChange={(e) =>
                              onUpdateSlot(
                                idx,
                                'customRevRateSF',
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            className="w-14 px-1 py-1 text-right font-mono tabular-nums text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                          />
                        </td>
                        <td className="py-2 pl-1 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-0.5">
                            <button
                              type="button"
                              aria-label={`Inspect Use Type Slot ${slot.id}`}
                              onClick={() => setInspectedSlotIdx(idx)}
                              className={`px-1.5 py-1 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                                isInspected
                                  ? 'bg-blue-600 text-white'
                                  : hasCustomOps
                                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 hover:bg-amber-200'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                              }`}
                            >
                              {isInspected ? 'Spec' : 'Inspect'}
                            </button>
                            <button
                              type="button"
                              aria-label={`Clear Use Type Slot ${slot.id}`}
                              onClick={() => clearSingleSlot(idx)}
                              className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Selected Slot Identification, OpEx/Maint Overrides & Engineering Profile */}
            {!inspectedSlot ? (
              <div role="status" className="pt-5 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300">
                No use types are on this project.
              </div>
            ) : !inspectedArch ? (
              <div role="alert" className="pt-5 border-t border-red-300 text-sm text-red-700 dark:text-red-300">
                Unknown use type "{inspectedSlot.type}" was not calculated.
              </div>
            ) : (
            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      Slot #{inspectedSlot.id} Specification
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{inspectedArch.shortCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{inspectedSector?.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{inspectedArch.ibcGroup}</span>
                    <span aria-hidden="true">·</span>
                    <span>Recommended Type {inspectedArch.recommendedConstructionType}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">
                    {inspectedSlot.customLabel?.trim()
                      ? `${inspectedSlot.customLabel.trim()} — ${inspectedArch.label}`
                      : inspectedArch.label}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {inspectedArch.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {state.ibcConstructionType !== inspectedArch.recommendedConstructionType && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateState(
                          'ibcConstructionType',
                          inspectedArch.recommendedConstructionType
                        )
                      }
                      className="px-2.5 py-1.5 text-xs font-semibold rounded-md border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
                    >
                      Set Project Type to {inspectedArch.recommendedConstructionType}
                    </button>
                  )}
                  <div
                    role="group"
                    aria-label="Select slot to inspect"
                    className="inline-flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md"
                  >
                    {state.useTypes.map((s, i) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setInspectedSlotIdx(i)}
                        className={`px-2 py-1 text-[11px] font-mono font-semibold rounded transition-colors whitespace-nowrap ${
                          i === inspectedSlotIdx
                            ? 'bg-blue-600 text-white'
                            : s.active && s.gsf > 0
                              ? 'text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-900'
                              : 'text-slate-400 dark:text-slate-500 hover:text-slate-700'
                        }`}
                      >
                        #{s.id}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Per-Slot Identification & All 4 Editable Rate Overrides (Cost, Revenue, OpEx, Maintenance) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div>
                  <label
                    htmlFor="inspector-custom-label"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Custom Wing / Sub-Project Name
                  </label>
                  <input
                    id="inspector-custom-label"
                    type="text"
                    value={inspectedSlot.customLabel || ''}
                    placeholder={`e.g. North Wing ${inspectedArch.shortCode}`}
                    onChange={(e) =>
                      onUpdateSlot(inspectedSlotIdx, 'customLabel', e.target.value)
                    }
                    className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Appears in Executive Summary &amp; 24-Mo Ledger
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inspector-cost-sf"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Base Hard Cost ($/SF Override)
                  </label>
                  <input
                    id="inspector-cost-sf"
                    type="number"
                    min={0}
                    placeholder={model.calculationBlocked ? 'Baseline cost per SF' : `Baseline: $${inspectedArch.baseCostSF}`}
                    value={inspectedSlot.customCostSF === 0 ? '' : inspectedSlot.customCostSF}
                    onChange={(e) =>
                      onUpdateSlot(
                        inspectedSlotIdx,
                        'customCostSF',
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1">
                    {state.stateCode} Adj: {money(inspectedAdjCost)}/SF
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inspector-rev-sf"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Annual Revenue ($/SF/Yr Override)
                  </label>
                  <input
                    id="inspector-rev-sf"
                    type="number"
                    min={0}
                    step={0.5}
                    placeholder={model.calculationBlocked ? 'Baseline revenue per SF' : `Baseline: $${inspectedArch.defaultRevPerSFAnnual}`}
                    value={inspectedSlot.customRevRateSF === 0 ? '' : inspectedSlot.customRevRateSF}
                    onChange={(e) =>
                      onUpdateSlot(
                        inspectedSlotIdx,
                        'customRevRateSF',
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
                    {inspectedArch.revenueModelLabel}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inspector-opex-sf"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Annual OpEx ($/SF/Yr Override)
                  </label>
                  <input
                    id="inspector-opex-sf"
                    type="number"
                    min={0}
                    step={0.25}
                    placeholder={model.calculationBlocked ? 'Baseline operating cost per SF' : `Baseline: $${inspectedArch.defaultOpExPerSFAnnual}`}
                    value={inspectedSlot.customOpExSF === 0 ? '' : inspectedSlot.customOpExSF}
                    onChange={(e) =>
                      onUpdateSlot(
                        inspectedSlotIdx,
                        'customOpExSF',
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1">
                    {model.calculationBlocked ? 'Baseline operating cost per SF × CCI' : `Baseline $${inspectedArch.defaultOpExPerSFAnnual}/SF × CCI`}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="inspector-maint-sf"
                    className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Annual Maintenance ($/SF/Yr)
                  </label>
                  <input
                    id="inspector-maint-sf"
                    type="number"
                    min={0}
                    step={0.25}
                    placeholder={model.calculationBlocked ? 'Baseline maintenance per SF' : `Baseline: $${inspectedArch.maintenanceSFAnnual}`}
                    value={inspectedSlot.customMaintSF === 0 ? '' : inspectedSlot.customMaintSF}
                    onChange={(e) =>
                      onUpdateSlot(
                        inspectedSlotIdx,
                        'customMaintSF',
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                  />
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1">
                    {model.calculationBlocked ? 'Baseline maintenance per SF × Labor' : `Baseline $${inspectedArch.maintenanceSFAnnual}/SF × Labor`}
                  </div>
                </div>
              </div>

              {/* Technical Engineering, Program Capacity & CSI Weight Readout */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 text-xs">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Program Unit Density &amp; Yield
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {inspectedSlot.gsf > 0
                      ? `~${inspectedEstUnits.toLocaleString('en-US')} ${inspectedArch.programUnitLabel}`
                      : `1 ${inspectedArch.programUnitLabel} / ${inspectedArch.sfPerProgramUnit.toLocaleString('en-US')} SF`}
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                    Net Efficiency: {(inspectedArch.efficiencyRatio * 100).toFixed(0)}% (
                    {Math.round(
                      inspectedSlot.gsf * inspectedArch.efficiencyRatio
                    ).toLocaleString('en-US')}{' '}
                    NSF)
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Occupant Load &amp; Egress Density
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {inspectedSlot.gsf > 0
                      ? `${Math.ceil(inspectedSlot.gsf / Math.max(1, inspectedArch.occupantLoadFactor)).toLocaleString('en-US')} Persons`
                      : `${inspectedArch.occupantLoadFactor} GSF / Occupant`}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {inspectedArch.isCivilInfrastructure
                      ? 'Civil / Site Infrastructure Scope'
                      : `IBC Factor: ${inspectedArch.occupantLoadFactor} SF/person`}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    MEP &amp; Energy Intensity
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                    {inspectedArch.euiKbtuSF} kBTU/SF · {inspectedArch.electricalWattsPerSF} W/SF
                  </div>
                  <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                    {inspectedArch.coolingSfPerTon > 0
                      ? `${inspectedArch.coolingSfPerTon} SF/Ton (${inspectedCoolingTons.toFixed(1)} Tons · ${inspectedPeakKVA.toFixed(1)} kVA)`
                      : `Unconditioned / Open (${inspectedPeakKVA.toFixed(1)} kVA)`}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Top CSI 01–48 Cost Drivers
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                    {inspectedTopDrivers
                      .slice(0, 2)
                      .map((d) => `${d.code} (${d.sharePct.toFixed(0)}%)`)
                      .join(' · ')}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {inspectedTopDrivers
                      .slice(2, 4)
                      .map((d) => `${d.code} ${d.primaryTrade} (${d.sharePct.toFixed(0)}%)`)
                      .join(' · ')}
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>
        )}

        {/* ================================================================ */}
        {/* SUB-VIEW 2: 8-SECTOR USE-TYPE REFERENCE DIRECTORY & SLOT PICKER  */}
        {/* ================================================================ */}
        {subView === 'directory' && (
          <div className="space-y-4">
            {/* Search + Target Slot Assignment Control */}
            <div className="flex flex-col md:flex-row md:items-center gap-2.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  aria-label={`Search all ${ARCHETYPE_LIST.length} building and site use types`}
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder={`Search ${ARCHETYPE_LIST.length} use types by name, TI/renovation, code (R-1, I-2, E, A-3, H-5, AASHTO), unit (keys, beds, stalls, bays), or system...`}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor="directory-target-slot"
                  className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap"
                >
                  Target Slot:
                </label>
                <select
                  id="directory-target-slot"
                  value={targetSlotMode === 'AUTO' ? 'AUTO' : String(targetSlotMode)}
                  onChange={(e) =>
                    setTargetSlotMode(
                      e.target.value === 'AUTO' ? 'AUTO' : Number(e.target.value)
                    )
                  }
                  className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                >
                  <option value="AUTO">
                    Auto — Next Open (Slot #{nextTargetIdx + 1})
                  </option>
                  {state.useTypes.map((s, i) => {
                    const a = FACILITY_ARCHETYPES[s.type] as
                      | (typeof FACILITY_ARCHETYPES)[keyof typeof FACILITY_ARCHETYPES]
                      | undefined;
                    return (
                      <option key={s.id} value={i}>
                        Slot #{s.id} ({!a ? `Unknown type ${s.type}` : s.active && s.gsf > 0 ? `${a.shortCode} · ${s.gsf.toLocaleString()} SF` : 'Open'})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {/* 8 Industry Sector Filter Buttons */}
            <div
              role="group"
              aria-label="Filter use types by industry sector"
              className="flex flex-wrap items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => setSectorFilter('ALL')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  sectorFilter === 'ALL'
                    ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                }`}
              >
                All 8 Sectors ({searchFilteredArchetypes.length})
              </button>
              {USE_TYPE_SECTORS.map((sec) => {
                const count = sectorCounts[sec.id] || 0;
                const active = sectorFilter === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setSectorFilter(active ? 'ALL' : sec.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400'
                    }`}
                  >
                    {sec.shortName} ({count})
                  </button>
                );
              })}
            </div>

            {/* Comparative Use-Type Identification Table */}
            {visibleDirectoryArchetypes.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-md">
                No facility or civil use types match &ldquo;{catalogSearch}&rdquo;.{' '}
                <button
                  type="button"
                  onClick={() => {
                    setCatalogSearch('');
                    setSectorFilter('ALL');
                  }}
                  className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-2 font-semibold">Code &amp; Identified Use Type</th>
                      <th className="py-2.5 px-1.5 font-semibold">Occupancy &amp; Type</th>
                      <th className="py-2.5 px-1.5 font-semibold">Unit Yield &amp; Eff.</th>
                      <th className="py-2.5 px-1.5 font-semibold">MEP Intensity</th>
                      <th className="py-2.5 px-1.5 font-semibold text-right">
                        Base / {state.stateCode} $/SF
                      </th>
                      <th className="py-2.5 px-1.5 font-semibold text-right">
                        Rev / OpEx / Maint
                      </th>
                      <th className="py-2.5 pl-1.5 font-semibold text-right">Assign</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {visibleDirectoryArchetypes.map((arch) => {
                      const sec = sectorMetaMap.get(arch.sector);
                      const stateAdj = arch.baseCostSF * model.blendedLocationFactor;
                      const activeInSlots = state.useTypes
                        .filter((s) => s.active && s.gsf > 0 && s.type === arch.key)
                        .map((s) => `#${s.id}`);

                      return (
                        <tr
                          key={arch.key}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 align-top"
                        >
                          <td className="py-2.5 pr-2 min-w-[220px] max-w-[305px]">
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-mono font-bold text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0">
                                {arch.shortCode}
                              </span>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {arch.label}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                              {arch.summary}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                              <span>{sec?.name}</span>
                              {activeInSlots.length > 0 && (
                                <>
                                  <span className="mx-1.5" aria-hidden="true">·</span>
                                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold inline-flex items-center gap-0.5 whitespace-nowrap">
                                    <Check className="w-3 h-3" />
                                    Active in Slot {activeInSlots.join(', ')}
                                  </span>
                                </>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-1.5 max-w-[140px]">
                            <div className="font-medium text-slate-800 dark:text-slate-200 leading-snug">
                              {arch.ibcGroup}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                              Type {arch.recommendedConstructionType}
                            </div>
                          </td>
                          <td className="py-2.5 px-1.5 font-mono tabular-nums max-w-[145px]">
                            <div className="text-slate-800 dark:text-slate-200 leading-snug">
                              {arch.sfPerProgramUnit.toLocaleString('en-US')} SF /{' '}
                              {arch.programUnitLabel}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                              {(arch.efficiencyRatio * 100).toFixed(0)}% Net · 1/{arch.occupantLoadFactor} Occ
                            </div>
                          </td>
                          <td className="py-2.5 px-1.5 font-mono tabular-nums whitespace-nowrap">
                            <div className="text-slate-800 dark:text-slate-200">
                              {arch.euiKbtuSF} kBTU · {arch.electricalWattsPerSF} W/SF
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {arch.coolingSfPerTon > 0
                                ? `${arch.coolingSfPerTon} SF/Ton Cooling`
                                : 'Unconditioned / Civil'}
                            </div>
                          </td>
                          <td className="py-2.5 px-1.5 text-right font-mono tabular-nums whitespace-nowrap">
                            <div className="font-semibold text-slate-900 dark:text-slate-100">
                              {money(stateAdj)}/SF
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {model.calculationBlocked ? `US Base ${arch.baseCostSF}/SF` : `US Base $${arch.baseCostSF}/SF`}
                            </div>
                          </td>
                          <td className="py-2.5 px-1.5 text-right font-mono tabular-nums whitespace-nowrap">
                            <div className="text-emerald-700 dark:text-emerald-400 font-medium">
                              {model.calculationBlocked ? `+${arch.defaultRevPerSFAnnual}/SF/yr` : `+$${arch.defaultRevPerSFAnnual}/SF/yr`}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {model.calculationBlocked
                                ? `-${arch.defaultOpExPerSFAnnual} OpEx · -${arch.maintenanceSFAnnual} Maint`
                                : `-$${arch.defaultOpExPerSFAnnual} OpEx · -$${arch.maintenanceSFAnnual} Maint`}
                            </div>
                          </td>
                          <td className="py-2.5 pl-1.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleAssignArchetypeToSlot(arch.key)}
                              className="px-2 py-1.5 text-[11px] font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0"
                            >
                              Use in Slot #{nextTargetIdx + 1}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
