import React from 'react';
import {
  ComputedProjectModel,
  formatArea,
  formatCurrencyCompact,
  formatCurrencyFull,
  gatedAmount,
} from '../../engine/calculator';
import { ProjectState, TabId } from '../../types/project';
import { DscrWarning } from '../DscrWarning';

interface DashboardTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  onNavigateTab: (tab: TabId) => void;
}

const LIFECYCLE_GATES = [
  { id: '01_Conception_And_Feasibility', label: '01. Conception & Feasibility', owner: 'Developer / Architect' },
  { id: '02_Schematic_Design', label: '02. Schematic Design (SD)', owner: 'Architect / Civil' },
  { id: '03_Design_Development', label: '03. Design Development (DD)', owner: 'A&E All Disciplines' },
  { id: '04_Construction_Documents_And_Blueprint_Review', label: '04. Blueprints & Plan Review', owner: 'A&E / Code Consultant' },
  { id: '05_Bidding_Estimating_And_Financing', label: '05. Bidding & Financing Close', owner: 'Estimator / Lender' },
  { id: '06_Permitting_And_Regulatory_Approval', label: '06. AHJ & EPA Permitting', owner: 'Code / Civil Engineer' },
  { id: '07_Construction_And_Field_Operations', label: '07. Construction Operations', owner: 'General Contractor' },
  { id: '08_Commissioning_Delivery_And_Closeout', label: '08. Commissioning & Closeout', owner: 'MEP Cx / GC / Architect' },
  { id: '09_Turnover_And_24Month_Operations', label: '09. Turnover & 2-Yr Operations', owner: 'Facility Operations' },
];

export const DashboardTab: React.FC<DashboardTabProps> = ({
  state,
  model,
  onNavigateTab,
}) => {
  const money = (n: number | null | undefined) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyFull);
  const moneyC = (n: number | null | undefined) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyCompact);
  const topDivisions = [...model.csiResults]
    .filter((d) => d.subtotal > 0)
    .sort((a, b) => b.subtotal - a.subtotal)
    .slice(0, 8);
  const maxDivisionCost = Math.max(...topDivisions.map((d) => d.subtotal), 1);

  const activeGateIndex = Math.max(
    0,
    LIFECYCLE_GATES.findIndex((g) => g.id === state.currentPhase)
  );

  // Issues/Problems Found: The capital budget lines omitted the owner contingency reserve, so the rows did not add up to total development cost.
  // Fix/Solution Applied: Owner reserve is included with land, FF&E, and financing so those rows sum to total development cost. (Batboy_Supreme)
  // Issues/Problems Found: Implied valuation was labeled as a gross cap-rate value.
  // Fix/Solution Applied: The label states the cap rate and the sale-cost percent taken off that value. (Batboy_Supreme)
  // Issues/Problems Found: The basis note said sales tax applied to a flat 48% material share.
  // Fix/Solution Applied: The note uses the weighted material share the tax allowance actually uses. (Batboy_Supreme)
  const landAndReserves =
    state.landCost +
    state.ffeCost +
    state.operatingReserve +
    model.ownerReserve;

  return (
    <div className="space-y-6">
      <DscrWarning model={model} />
      {/* Project Header Summary */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <span>{model.localContext.fullLocationLabel}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>{model.localContext.adoptedLocalCode}</span>
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span>
                Climate {model.jurisdiction.climate} / {model.localContext.effectiveSeismic} /{' '}
                {model.localContext.effectiveWindMph} mph Wind
              </span>
            </p>
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              {state.projectName.trim() || 'Untitled Custom Project'}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('intake')}
              className="px-3.5 py-2 text-xs font-semibold rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Configure Program ({model.activeSlots.length}/10)
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('projection')}
              className="px-3.5 py-2 text-xs font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white transition-colors whitespace-nowrap shrink-0"
            >
              Open 2-Year Projection
            </button>
          </div>
        </div>
      </section>

      {/* Main 3-Column Analytical Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Active Project Program Allocation */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Active Project Program
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {formatArea(model.totalGSF, state.measurementSystem)}
            </span>
          </div>

          {model.activeSlots.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                No active facility or civil use types selected.
              </p>
              <button
                type="button"
                onClick={() => onNavigateTab('intake')}
                className="px-4 py-2 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700"
              >
                Enable Facility Use Types
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              {model.activeSlots.map((slot) => {
                const sharePct =
                  model.directTradeSubtotal > 0
                    ? (slot.directCost / model.directTradeSubtotal) * 100
                    : 0;
                return (
                  <div key={slot.id}>
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        #{slot.id} {slot.displayLabel}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                        {formatArea(slot.gsf, state.measurementSystem)} ·{' '}
                        {moneyC(slot.directCost)}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-1">
                      <span className="font-mono">{slot.archetype.shortCode}</span>
                      <span className="mx-1" aria-hidden="true">·</span>
                      <span>{slot.archetype.ibcGroup}</span>
                      {slot.estimatedProgramUnits > 0 && (
                        <>
                          <span className="mx-1" aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            ~{slot.estimatedProgramUnits.toLocaleString('en-US')}{' '}
                            {slot.archetype.programUnitLabel}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-blue-600 dark:bg-blue-500"
                        style={{ width: `${Math.min(100, Math.max(2, sharePct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Column 2: Top CSI Trade Cost Drivers */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Primary CSI Cost Drivers
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Direct: {moneyC(model.directTradeSubtotal)}
            </span>
          </div>
          {topDivisions.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No direct trade costs yet. Enter building or civil square footage in Program & 10
                Use Types.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {topDivisions.map((div) => {
                const widthPct = (div.subtotal / maxDivisionCost) * 100;
                return (
                  <div key={div.key}>
                    <div className="flex items-baseline justify-between gap-2 text-xs mb-1">
                      <span className="text-slate-800 dark:text-slate-200 truncate">
                        <strong className="font-mono">{div.code}</strong> {div.primaryTrade}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
                        {moneyC(div.subtotal)} ({div.sharePct.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-slate-700 dark:bg-slate-300"
                        style={{ width: `${Math.min(100, Math.max(2, widthPct))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Column 3: Master Capital & 2-Year Feasibility Ledger */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between gap-3 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Capital Budget & 24-Mo Returns
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
              {state.fundingMode === 'PUBLIC_BOND' ? 'Municipal Bond' : 'Commercial Debt'}
            </span>
          </div>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600 dark:text-slate-400">Direct Trade Subtotal</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-right">
                {money(model.directTradeSubtotal)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600 dark:text-slate-400">
                Total Hard Cost (incl. Tax & Contingencies)
              </dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-right">
                {money(model.totalHardCost)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600 dark:text-slate-400">A&E, Permits & Soft Costs</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-right">
                {money(model.totalSoftCost)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600 dark:text-slate-400">
                Land, FF&E & Operating / Owner Reserves
              </dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-right">
                {money(landAndReserves)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600 dark:text-slate-400">Senior Origination Fee</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-right">
                {money(model.originationFees)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600 dark:text-slate-400">Capitalized Construction Interest</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-right">
                {money(model.constructionInterestReserve)}
              </dd>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between gap-3 text-sm font-bold">
              <dt className="text-slate-900 dark:text-slate-100">Total Development Budget</dt>
              <dd className="font-mono tabular-nums text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0 text-right">
                {model.calculationBlocked
                  ? model.blockingErrors[0]
                  : money(model.totalDevelopmentCost)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 pt-1">
              <dt className="text-slate-600 dark:text-slate-400">Year 1 Net Operating Income</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-right">
                {money(model.year1Summary.noi)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600 dark:text-slate-400">Year 2 Net Operating Income</dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0 text-right">
                {money(model.year2Summary.noi)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600 dark:text-slate-400">
                Implied Valuation ({state.exitCapRatePct}% cap, net of {state.exitSaleCostPct}% sale cost)
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 text-right">
                {model.impliedStabilizedValue == null
                  ? '—'
                  : moneyC(model.impliedStabilizedValue)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-slate-600 dark:text-slate-400">
                Readiness (Blueprints / Closeout / Codes)
              </dt>
              <dd className="font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0 text-right">
                {Math.round(model.blueprintCompletionPct)}% /{' '}
                {Math.round(model.turnoverReadinessPct)}% /{' '}
                {Math.round(model.complianceScorePct)}%
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Lifecycle Phase Gate Signoff Matrix */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            End-to-End Lifecycle Delivery Gates (Conception → Turnover → 2-Year Operations)
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Active Gate: {LIFECYCLE_GATES[activeGateIndex]?.label}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Lifecycle Phase</th>
                <th className="py-2.5 px-4 font-semibold">Lead Discipline</th>
                <th className="py-2.5 px-4 font-semibold">Gate Deliverable</th>
                <th className="py-2.5 pl-4 font-semibold text-right">Gate Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {LIFECYCLE_GATES.map((gate, idx) => {
                const status =
                  idx < activeGateIndex
                    ? 'Completed'
                    : idx === activeGateIndex
                      ? 'Active Gate'
                      : 'Scheduled';
                const deliverable =
                  idx === 0
                    ? 'Site Selection, Zoning & Program Feasibility'
                    : idx === 1
                      ? 'Massing, Hydrology Basis & Order-of-Magnitude Budget'
                      : idx === 2
                        ? 'System Sizing, Structural Grid & CSI Cost Freeze'
                        : idx === 3
                          ? `100% Construction Drawings & Redline Audit (${state.redlines.length} items)`
                          : idx === 4
                            ? `Subcontractor Bid Leveling (${state.bids.length} bids) & Loan Closing`
                            : idx === 5
                              ? `${model.localContext.shortLocationLabel} Permit (${model.localContext.adoptedLocalCode}) & ${model.localContext.localStormwaterAuthority}`
                              : idx === 6
                                ? `${state.constMonths}-Month CPM Execution & PCO Control`
                                : idx === 7
                                  ? `ASHRAE/NFPA Cx, AIA G704, ${model.localContext.shortLocationLabel} AHJ CO & Turnover`
                                  : 'COBie Handover, Preventive Maintenance & 24-Mo Stabilization';
                return (
                  <tr
                    key={gate.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {gate.label}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {gate.owner}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300">
                      {deliverable}
                    </td>
                    <td className="py-2.5 pl-4 text-right font-mono whitespace-nowrap">
                      <span
                        className={
                          idx < activeGateIndex
                            ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            : idx === activeGateIndex
                              ? 'text-blue-600 dark:text-blue-400 font-bold'
                              : 'text-slate-500 dark:text-slate-400'
                        }
                      >
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          Active Basis: {model.localContext.fullLocationLabel} (CCI{' '}
          {model.localContext.effectiveCci.toFixed(2)}x · Labor{' '}
          {model.localContext.effectiveLabor.toFixed(2)}x · Combined Sales Tax{' '}
          {model.localContext.effectiveTaxPct}% on {(model.taxableMaterialShare * 100).toFixed(1)}% material share) · Construction Type{' '}
          {state.ibcConstructionType} · Q1 2026 Editable US Baseline Benchmarks. Planning and
          feasibility estimate only — not a legally binding bid or PE-stamped engineering proposal.
        </div>
      </section>
    </div>
  );
};
