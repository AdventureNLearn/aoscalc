import { ArrowLeftRight, Building2, CheckCircle2, Layers, Search } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import {
  COMPLIANCE_PHASES,
  MAX_SUBCATEGORIES_PER_DOMAIN,
  REGULATORY_DOMAINS,
  US_COMPLIANCE_LIBRARY,
} from '../../data/complianceLibrary';
import { JURISDICTION_LIST } from '../../data/jurisdictions';
import { ComputedProjectModel } from '../../engine/calculator';
import {
  compareJurisdictions,
  ComparisonVerdict,
  filterComplianceStandards,
  getReciprocalJurisdictions,
  getVisibleSubCategories,
  isStandardApplicableToProject,
} from '../../engine/complianceCrossRef';
import {
  CodeEquivalencyLevel,
  ComplianceScopeMode,
  ProjectState,
  RegulatoryDomainId,
  RoleId,
} from '../../types/project';

interface ComplianceTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  roleFilter: RoleId;
  onUpdateState: <K extends keyof ProjectState>(key: K, value: ProjectState[K]) => void;
}

type ComplianceSubView = 'matrix' | 'state_dossier' | 'cross_ref';

const EQUIVALENCY_LABEL: Record<CodeEquivalencyLevel, { text: string; tone: string }> = {
  FEDERAL_FLOOR: {
    text: 'Federal Minimum Floor',
    tone: 'text-sky-700 dark:text-sky-400',
  },
  MODEL_BASELINE: {
    text: 'National Model Baseline',
    tone: 'text-slate-600 dark:text-slate-400',
  },
  EXCEEDS_BASELINE: {
    text: 'Exceeds Model Baseline',
    tone: 'text-emerald-700 dark:text-emerald-400',
  },
  STATE_CUSTOM: {
    text: 'State / Local Custom',
    tone: 'text-amber-700 dark:text-amber-400',
  },
};

function getVerdictMeta(verdict: ComparisonVerdict, codeA: string, codeB: string) {
  switch (verdict) {
    case 'SAME_EQUIVALENT':
      return {
        label: 'Same / Equivalent',
        tone: 'text-emerald-700 dark:text-emerald-400',
      };
    case 'A_STRICTER':
      return {
        label: `${codeA} Stricter`,
        tone: 'text-blue-700 dark:text-blue-400',
      };
    case 'B_STRICTER':
      return {
        label: `${codeB} Stricter`,
        tone: 'text-amber-700 dark:text-amber-400',
      };
    case 'DISTINCT_REGIME':
      return {
        label: 'Distinct Regime',
        tone: 'text-rose-700 dark:text-rose-400',
      };
  }
}

export const ComplianceTab: React.FC<ComplianceTabProps> = ({
  state,
  model,
  roleFilter,
  onUpdateState,
}) => {
  const [subView, setSubView] = useState<ComplianceSubView>('matrix');
  const [domainFilter, setDomainFilter] = useState<RegulatoryDomainId | 'ALL'>('ALL');
  const [subCategoryFilter, setSubCategoryFilter] = useState<string>('ALL');
  const [phaseFilter, setPhaseFilter] = useState<string>('ALL');
  const [scopeMode, setScopeMode] = useState<ComplianceScopeMode>('STATE_ALL_TYPES');
  const [searchQuery, setSearchQuery] = useState('');

  // Cross-reference comparator state
  const [compareStateA, setCompareStateA] = useState<string>(state.stateCode);
  const [compareStateB, setCompareStateB] = useState<string>(
    state.stateCode === 'CA' ? 'TX' : 'CA'
  );

  // Keep compareStateA synced when user changes active project state if it was matching
  const effectiveCompareA = compareStateA || state.stateCode;

  const activeArchetypes = useMemo(
    () => new Set(model.activeSlots.map((s) => s.type)),
    [model.activeSlots]
  );

  const selectedDomainMeta = useMemo(
    () => REGULATORY_DOMAINS.find((d) => d.id === domainFilter) || null,
    [domainFilter]
  );

  const visibleSubCategories = useMemo(() => {
    if (!selectedDomainMeta) return [];
    return getVisibleSubCategories(
      selectedDomainMeta,
      state.stateCode,
      scopeMode,
      model.localContext
    );
  }, [selectedDomainMeta, state.stateCode, scopeMode, model.localContext]);

  // Reset sub-category filter if state or scope changes hide the currently selected sub-category
  useEffect(() => {
    if (
      subCategoryFilter !== 'ALL' &&
      selectedDomainMeta &&
      !visibleSubCategories.some((s) => s.id === subCategoryFilter)
    ) {
      setSubCategoryFilter('ALL');
    }
  }, [subCategoryFilter, selectedDomainMeta, visibleSubCategories]);

  const totalNationwideSubCategories = useMemo(
    () => REGULATORY_DOMAINS.reduce((sum, d) => sum + d.subCategories.length, 0),
    []
  );

  const activeVisibleSubCategoriesTotal = useMemo(
    () =>
      REGULATORY_DOMAINS.reduce(
        (sum, d) =>
          sum +
          getVisibleSubCategories(d, state.stateCode, scopeMode, model.localContext).length,
        0
      ),
    [state.stateCode, scopeMode, model.localContext]
  );

  // Base filtered list before domain/sub-category so domain counts are accurate
  const baseScopedStandards = useMemo(
    () =>
      filterComplianceStandards({
        stateCode: state.stateCode,
        activeArchetypes,
        domainId: 'ALL',
        subCategoryId: 'ALL',
        phaseFilter,
        roleFilter,
        scopeMode,
        searchQuery,
        localContext: model.localContext,
      }),
    [
      state.stateCode,
      activeArchetypes,
      phaseFilter,
      roleFilter,
      scopeMode,
      searchQuery,
      model.localContext,
    ]
  );

  const domainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const std of baseScopedStandards) {
      counts[std.domainId] = (counts[std.domainId] || 0) + 1;
    }
    return counts;
  }, [baseScopedStandards]);

  const subCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const std of baseScopedStandards) {
      if (domainFilter === 'ALL' || std.domainId === domainFilter) {
        counts[std.subCategoryId] = (counts[std.subCategoryId] || 0) + 1;
      }
    }
    return counts;
  }, [baseScopedStandards, domainFilter]);

  const filteredStandards = useMemo(
    () =>
      baseScopedStandards.filter((std) => {
        if (domainFilter !== 'ALL' && std.domainId !== domainFilter) return false;
        if (subCategoryFilter !== 'ALL' && std.subCategoryId !== subCategoryFilter) return false;
        return true;
      }),
    [baseScopedStandards, domainFilter, subCategoryFilter]
  );

  const stateSpecificStandards = useMemo(
    () =>
      US_COMPLIANCE_LIBRARY.filter(
        (std) =>
          std.stateScope &&
          std.stateScope.includes(state.stateCode) &&
          (!std.metroOnlyTag || !model.localContext.excludedMetroTags.has(std.metroOnlyTag))
      ),
    [state.stateCode, model.localContext]
  );

  const reciprocalSummary = useMemo(
    () => getReciprocalJurisdictions(state.stateCode),
    [state.stateCode]
  );

  const comparison = useMemo(
    () => compareJurisdictions(effectiveCompareA, compareStateB),
    [effectiveCompareA, compareStateB]
  );

  const handleSelectDomain = (nextDomain: RegulatoryDomainId | 'ALL') => {
    setDomainFilter(nextDomain);
    setSubCategoryFilter('ALL');
  };

  const handleStatusChange = (
    stdId: string,
    status: 'Compliant' | 'In Review' | 'Action Required' | 'N/A'
  ) => {
    onUpdateState('complianceAuditStatus', {
      ...state.complianceAuditStatus,
      [stdId]: status,
    });
  };

  const jumpToCrossRef = (targetCode: string) => {
    setCompareStateA(state.stateCode);
    setCompareStateB(targetCode);
    setSubView('cross_ref');
  };

  const jur = model.jurisdiction;

  return (
    <div className="space-y-5">
      {/* Top Sub-View Navigation & Active Jurisdiction Summary */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              US Regulatory Compliance Library · {model.localContext.fullLocationLabel}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {model.localContext.adoptedLocalCode} · {jur.enforcementModel} · Stringency:{' '}
              {jur.stringencyTier} · Audit Readiness:{' '}
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                {Math.round(model.complianceScorePct)}%
              </span>
            </p>
            {model.localContext.hasLocalInput && (
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                Active Local AHJ: {model.localContext.ahjAuthority} ·{' '}
                {model.localContext.adaptationSummary}
              </p>
            )}
          </div>

          <div className="flex flex-wrap xl:flex-nowrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setSubView('matrix')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                subView === 'matrix'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              15-Domain Matrix ({baseScopedStandards.length})
            </button>
            <button
              type="button"
              onClick={() => setSubView('state_dossier')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                subView === 'state_dossier'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              State Specialty ({jur.code})
            </button>
            <button
              type="button"
              onClick={() => {
                setCompareStateA(state.stateCode);
                if (compareStateB === state.stateCode) {
                  setCompareStateB(state.stateCode === 'CA' ? 'TX' : 'CA');
                }
                setSubView('cross_ref');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                subView === 'cross_ref'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Cross-Reference
            </button>
          </div>
        </div>

        {/* ================================================================ */}
        {/* SUB-VIEW 1: 15 PRIMARY DOMAINS x 5 SUB-CATEGORIES CODE MATRIX    */}
        {/* ================================================================ */}
        {subView === 'matrix' && (
          <div className="pt-4 space-y-4">
            {/* Search, Phase Filter, and 3-Way Scope Control */}
            <div className="flex flex-col xl:flex-row xl:items-center gap-2.5">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  aria-label="Search regulatory codes and standards"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search FBC, Title 24, HVHZ, NYC, Chicago, AASHTO, NFPA 99, TDI, OSHA..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                />
              </div>

              <select
                aria-label="Filter regulatory standards by lifecycle phase"
                value={phaseFilter}
                onChange={(e) => setPhaseFilter(e.target.value)}
                className="px-2.5 py-1.5 text-xs rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 shrink-0"
              >
                <option value="ALL">All Lifecycle Phases</option>
                {COMPLIANCE_PHASES.map((phase) => (
                  <option key={phase} value={phase}>
                    Phase: {phase}
                  </option>
                ))}
              </select>

              <div
                role="group"
                aria-label="Regulatory library jurisdiction and program scope"
                className="inline-flex rounded-md border border-slate-300 dark:border-slate-700 overflow-hidden shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setScopeMode('STATE_ALL_TYPES')}
                  className={`px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    scopeMode === 'STATE_ALL_TYPES'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {jur.code} · All Types
                </button>
                <button
                  type="button"
                  onClick={() => setScopeMode('STATE_PROGRAM')}
                  className={`px-2.5 py-1.5 text-xs font-medium transition-colors border-l border-slate-300 dark:border-slate-700 whitespace-nowrap ${
                    scopeMode === 'STATE_PROGRAM'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {jur.code} · Active Program
                </button>
                <button
                  type="button"
                  onClick={() => setScopeMode('ALL_US')}
                  className={`px-2.5 py-1.5 text-xs font-medium transition-colors border-l border-slate-300 dark:border-slate-700 whitespace-nowrap ${
                    scopeMode === 'ALL_US'
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  All 56 Jurisdictions
                </button>
              </div>
            </div>

            {/* 15 Primary Regulatory Domains Grid */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  15 Primary Regulatory Domains · Up to {MAX_SUBCATEGORIES_PER_DOMAIN}{' '}
                  Sub-Categories / Domain ({activeVisibleSubCategoriesTotal} Active ·{' '}
                  {totalNationwideSubCategories} Nationwide)
                </span>
                {domainFilter !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => handleSelectDomain('ALL')}
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                  >
                    Show All 15 Domains
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
                {REGULATORY_DOMAINS.map((domain) => {
                  const count = domainCounts[domain.id] || 0;
                  const active = domainFilter === domain.id;
                  return (
                    <button
                      key={domain.id}
                      type="button"
                      onClick={() =>
                        handleSelectDomain(active ? 'ALL' : domain.id)
                      }
                      className={`flex items-center justify-between gap-2 px-2.5 py-2 text-left text-xs rounded-md border transition-colors ${
                        active
                          ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                          : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <span className="truncate">
                        <span
                          className={`font-mono mr-1.5 ${
                            active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {domain.num}
                        </span>
                        {domain.shortName}
                      </span>
                      <span
                        className={`font-mono tabular-nums text-[11px] shrink-0 ${
                          active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic State-Aware Sub-Regulatory Categories Panel (Up to 15 per domain) */}
            {selectedDomainMeta && (
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-md p-3">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {selectedDomainMeta.num}. {selectedDomainMeta.name} —{' '}
                    {visibleSubCategories.length}{' '}
                    {scopeMode === 'ALL_US'
                      ? 'Nationwide'
                      : `${jur.code} Active`}{' '}
                    Sub-Categories ({selectedDomainMeta.subCategories.length} Total Nationwide ·
                    Max {MAX_SUBCATEGORIES_PER_DOMAIN})
                  </span>
                  <div className="flex items-center gap-3">
                    {scopeMode !== 'ALL_US' &&
                      visibleSubCategories.length < selectedDomainMeta.subCategories.length && (
                        <button
                          type="button"
                          onClick={() => setScopeMode('ALL_US')}
                          className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:underline whitespace-nowrap"
                        >
                          Show All {selectedDomainMeta.subCategories.length} Nationwide
                        </button>
                      )}
                    <button
                      type="button"
                      onClick={() => setSubCategoryFilter('ALL')}
                      className={`text-xs font-medium whitespace-nowrap ${
                        subCategoryFilter === 'ALL'
                          ? 'text-slate-500 dark:text-slate-400'
                          : 'text-blue-600 dark:text-blue-400 hover:underline'
                      }`}
                    >
                      All {visibleSubCategories.length} Active (
                      {domainCounts[selectedDomainMeta.id] || 0})
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-1.5">
                  {visibleSubCategories.map((sub, idx) => {
                    const active = subCategoryFilter === sub.id;
                    const subCount = subCategoryCounts[sub.id] || 0;
                    const scopeCaption = sub.stateScope
                      ? sub.stateScope.length <= 3
                        ? `${sub.stateScope.join('/')}${sub.isMetroOverlay ? ' · Metro' : ' · State'}`
                        : `Regional (${sub.stateScope.length} States)`
                      : null;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setSubCategoryFilter(active ? 'ALL' : sub.id)}
                        className={`flex items-start justify-between gap-2 px-2.5 py-2 text-left text-xs rounded border transition-colors ${
                          active
                            ? 'bg-slate-900 dark:bg-slate-100 border-slate-900 dark:border-slate-100 text-white dark:text-slate-950 font-semibold'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                        }`}
                      >
                        <span className="min-w-0 leading-snug">
                          <span className="block truncate" title={sub.name}>
                            <span className="font-mono opacity-60 mr-1">
                              {selectedDomainMeta.num}.{idx + 1}
                            </span>
                            {sub.name}
                          </span>
                          {scopeCaption && (
                            <span
                              className={`block text-[10px] font-mono mt-0.5 truncate ${
                                active
                                  ? 'text-amber-300 dark:text-amber-700'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {scopeCaption}
                            </span>
                          )}
                        </span>
                        <span className="font-mono tabular-nums text-[11px] opacity-75 shrink-0 pt-0.5">
                          {subCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Filtered Standards Table */}
            {filteredStandards.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-md">
                No standards match the current filters for {jur.name}.{' '}
                {scopeMode === 'STATE_PROGRAM' && (
                  <>
                    Switch to{' '}
                    <button
                      type="button"
                      onClick={() => setScopeMode('STATE_ALL_TYPES')}
                      className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                    >
                      {jur.code} · All Types
                    </button>{' '}
                    or{' '}
                  </>
                )}
                {scopeMode !== 'STATE_PROGRAM' && 'Switch to '}
                <button
                  type="button"
                  onClick={() => setScopeMode('ALL_US')}
                  className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                >
                  All 56 Jurisdictions
                </button>{' '}
                or clear search to browse specialty state codes.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="py-2.5 pr-3 font-semibold">Code / Authority</th>
                      <th className="py-2.5 px-2 font-semibold">Domain &amp; Sub-Category</th>
                      <th className="py-2.5 px-2 font-semibold">Mandatory Technical Scope</th>
                      <th className="py-2.5 px-2 font-semibold">
                        Cross-Jurisdiction Equivalency
                      </th>
                      <th className="py-2.5 pl-2 font-semibold">Audit Signoff</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {filteredStandards.map((std) => {
                      const app = isStandardApplicableToProject(
                        std,
                        state.stateCode,
                        activeArchetypes,
                        model.localContext
                      );
                      const eq = EQUIVALENCY_LABEL[std.equivalencyLevel];
                      const currentStatus =
                        state.complianceAuditStatus[std.id] ||
                        (app.applicable ? 'Compliant' : 'N/A');

                      return (
                        <tr
                          key={std.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 align-top"
                        >
                          <td className="py-3 pr-3 min-w-[200px]">
                            <div className="font-mono font-bold text-slate-900 dark:text-slate-100">
                              {std.code}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {std.authority}
                            </div>
                            {std.stateScope && (
                              <div className="text-[11px] font-mono text-amber-700 dark:text-amber-400 mt-1">
                                States: {std.stateScope.join(', ')}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-2 min-w-[165px]">
                            <div className="font-medium text-slate-800 dark:text-slate-200">
                              {std.domainName}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                              {std.subCategoryName}
                            </div>
                          </td>
                          <td className="py-3 px-2 text-slate-800 dark:text-slate-200 min-w-[250px] leading-relaxed">
                            {std.scope}
                          </td>
                          <td className="py-3 px-2 min-w-[240px] leading-relaxed">
                            <div className={`text-[11px] font-semibold ${eq.tone}`}>{eq.text}</div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                              {std.crossRefNote}
                            </div>
                          </td>
                          <td className="py-3 pl-2 whitespace-nowrap">
                            <select
                              aria-label={`Compliance audit status for ${std.code}`}
                              value={currentStatus}
                              onChange={(e) =>
                                handleStatusChange(
                                  std.id,
                                  e.target.value as
                                    | 'Compliant'
                                    | 'In Review'
                                    | 'Action Required'
                                    | 'N/A'
                                )
                              }
                              className={`px-2 py-1 text-xs font-medium rounded border bg-slate-50 dark:bg-slate-950 ${
                                currentStatus === 'Compliant'
                                  ? 'border-emerald-500/50 text-emerald-700 dark:text-emerald-400'
                                  : currentStatus === 'Action Required'
                                    ? 'border-red-500/50 text-red-600 dark:text-red-400'
                                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <option value="Compliant">Compliant</option>
                              <option value="In Review">In Review</option>
                              <option value="Action Required">Action Required</option>
                              <option value="N/A">N/A</option>
                            </select>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                              {app.applicable
                                ? `Active in ${jur.code}`
                                : app.stateMatch
                                  ? `${jur.code} · Other Bldg Type`
                                  : 'Other State'}
                            </div>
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

        {/* ================================================================ */}
        {/* SUB-VIEW 2: ACTIVE STATE SPECIALTY CODES & RECIPROCITY DOSSIER   */}
        {/* ================================================================ */}
        {subView === 'state_dossier' && (
          <div className="pt-4 space-y-5">
            {/* 8-Pillar Regulatory Profile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Building Code &amp; Governance
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {jur.buildingCodeFamily}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {jur.enforcementModel}
                </div>
              </div>
              <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Energy &amp; Carbon Standard
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {jur.energyCode}
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  Stringency Tier {jur.energyRank} / 5 · Climate {jur.climate}
                </div>
              </div>
              <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Plumbing &amp; Accessibility
                </div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {jur.plumbingCode}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {jur.accessibilityCode}
                </div>
              </div>
              <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Loads, Stormwater &amp; OSHA
                </div>
                <div className="text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {jur.windMph} mph · {jur.seismic} · {jur.frostDepthIn}&quot; frost
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {jur.oshaRegime} · {jur.stormwaterAuthority}
                </div>
              </div>
            </div>

            {/* State Specialty Codes & Overlays */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60">
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2.5">
                  {jur.name} Mandatory Specialty Codes &amp; Agency Overlays
                </h3>
                <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                  {jur.specialtyCodes.map((spec) => (
                    <li key={spec} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60">
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2.5">
                  State-Triggered Library Standards ({stateSpecificStandards.length})
                </h3>
                {stateSpecificStandards.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {jur.name} follows standard national model ICC/NFPA/ASCE/EPA codes with local
                    AHJ amendments listed on the left.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {stateSpecificStandards.map((std) => (
                      <div
                        key={std.id}
                        className="pb-2 border-b last:border-b-0 border-slate-200 dark:border-slate-800"
                      >
                        <div className="text-xs font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {std.code}
                        </div>
                        <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          {std.crossRefNote}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Reciprocal & Cross-State Compatibility Matrix */}
            <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Cross-State Compatibility for {jur.name} ({jur.code}) Drawings
                </h3>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Click any state code to launch side-by-side cross-reference
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-md border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-1">
                    Same Code Family ({reciprocalSummary.sameFamily.length})
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2.5">
                    Jurisdictions in the {jur.reciprocityGroup} group with closely aligned base
                    editions.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {reciprocalSummary.sameFamily.length === 0 ? (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Unique state-custom code family ({jur.reciprocityGroup}).
                      </span>
                    ) : (
                      reciprocalSummary.sameFamily.map((j) => (
                        <button
                          key={j.code}
                          type="button"
                          onClick={() => jumpToCrossRef(j.code)}
                          title={`Compare ${jur.code} vs ${j.name}`}
                          className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded border border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          {j.code}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-md border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                    Designing to {jur.code} Satisfies / Exceeds (
                    {reciprocalSummary.satisfiedByActive.length})
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2.5">
                    Baseline IBC &amp; energy requirements met or exceeded by {jur.code} specs
                    (verify local wind/seismic/frost &amp; plumbing).
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {reciprocalSummary.satisfiedByActive.length === 0 ? (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Home-Rule / Local AHJ baseline — check target state minimums.
                      </span>
                    ) : (
                      reciprocalSummary.satisfiedByActive.map((j) => (
                        <button
                          key={j.code}
                          type="button"
                          onClick={() => jumpToCrossRef(j.code)}
                          title={`Compare ${jur.code} vs ${j.name}`}
                          className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded border border-emerald-500/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                        >
                          {j.code}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-md border border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-1">
                    Stricter or Custom Regimes ({reciprocalSummary.stricterOrCustom.length})
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2.5">
                    States with stricter energy/seismic/wind tiers or custom code books requiring
                    additional review.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {reciprocalSummary.stricterOrCustom.map((j) => (
                      <button
                        key={j.code}
                        type="button"
                        onClick={() => jumpToCrossRef(j.code)}
                        title={`Compare ${jur.code} vs ${j.name}`}
                        className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded border border-amber-500/40 text-amber-700 dark:text-amber-400 hover:bg-amber-500/10 transition-colors"
                      >
                        {j.code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* SUB-VIEW 3: SIDE-BY-SIDE JURISDICTION CROSS-REFERENCE COMPARATOR */}
        {/* ================================================================ */}
        {subView === 'cross_ref' && (
          <div className="pt-4 space-y-4">
            {/* Selector Controls */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 p-3.5 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <div className="flex-1">
                <label
                  htmlFor="crossref-state-a"
                  className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                >
                  Primary Jurisdiction (A)
                </label>
                <select
                  id="crossref-state-a"
                  value={effectiveCompareA}
                  onChange={(e) => setCompareStateA(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-md bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                >
                  {JURISDICTION_LIST.map((j) => (
                    <option key={j.code} value={j.code}>
                      {j.code} — {j.name} ({j.stringencyTier})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                aria-label="Swap jurisdictions"
                onClick={() => {
                  const prevA = effectiveCompareA;
                  setCompareStateA(compareStateB);
                  setCompareStateB(prevA);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Swap
              </button>

              <div className="flex-1">
                <label
                  htmlFor="crossref-state-b"
                  className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1"
                >
                  Compare Against Jurisdiction (B)
                </label>
                <select
                  id="crossref-state-b"
                  value={compareStateB}
                  onChange={(e) => setCompareStateB(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-md bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                >
                  {JURISDICTION_LIST.map((j) => (
                    <option key={j.code} value={j.code}>
                      {j.code} — {j.name} ({j.stringencyTier})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Cross-Ref Verdict Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Same / Equivalent
                </div>
                <div className="text-lg font-mono font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                  {comparison.sameCount} / 8
                </div>
              </div>
              <div className="p-3 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {comparison.jurA.code} Stricter
                </div>
                <div className="text-lg font-mono font-bold text-blue-700 dark:text-blue-400 mt-0.5">
                  {comparison.aStricterCount} / 8
                </div>
              </div>
              <div className="p-3 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {comparison.jurB.code} Stricter
                </div>
                <div className="text-lg font-mono font-bold text-amber-700 dark:text-amber-400 mt-0.5">
                  {comparison.bStricterCount} / 8
                </div>
              </div>
              <div className="p-3 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Distinct Regimes
                </div>
                <div className="text-lg font-mono font-bold text-rose-700 dark:text-rose-400 mt-0.5">
                  {comparison.distinctCount} / 8
                </div>
              </div>
            </div>

            <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                Multi-State Portability Guidance:{' '}
              </span>
              {comparison.overallGuidance}
            </div>

            {/* 8-Pillar Comparison Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-3 font-semibold">Regulatory Pillar</th>
                    <th className="py-2.5 px-2 font-semibold">
                      {comparison.jurA.name} ({comparison.jurA.code})
                    </th>
                    <th className="py-2.5 px-2 font-semibold">
                      {comparison.jurB.name} ({comparison.jurB.code})
                    </th>
                    <th className="py-2.5 px-2 font-semibold">Cross-Ref Verdict</th>
                    <th className="py-2.5 pl-2 font-semibold">
                      Design-Once Governing Standard
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {comparison.rows.map((row) => {
                    const vMeta = getVerdictMeta(
                      row.verdict,
                      comparison.jurA.code,
                      comparison.jurB.code
                    );
                    return (
                      <tr
                        key={row.dimension}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40 align-top"
                      >
                        <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {row.dimension}
                        </td>
                        <td className="py-3 px-2 text-slate-700 dark:text-slate-300 min-w-[175px]">
                          {row.valueA}
                        </td>
                        <td className="py-3 px-2 text-slate-700 dark:text-slate-300 min-w-[175px]">
                          {row.valueB}
                        </td>
                        <td className="py-3 px-2 min-w-[190px]">
                          <div className={`font-semibold ${vMeta.tone}`}>{vMeta.label}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                            {row.summary}
                          </div>
                        </td>
                        <td className="py-3 pl-2 font-medium text-slate-900 dark:text-slate-100 min-w-[200px]">
                          {row.governingDesignOnce}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Side-by-Side Specialty Codes Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
              <div className="p-3.5 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2">
                  {comparison.jurA.name} ({comparison.jurA.code}) Specialty Codes
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {comparison.jurA.specialtyCodes.map((s) => (
                    <li key={s}>· {s}</li>
                  ))}
                </ul>
              </div>
              <div className="p-3.5 rounded-md border border-slate-200 dark:border-slate-800">
                <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2">
                  {comparison.jurB.name} ({comparison.jurB.code}) Specialty Codes
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {comparison.jurB.specialtyCodes.map((s) => (
                    <li key={s}>· {s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
