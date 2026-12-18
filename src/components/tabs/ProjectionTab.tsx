import { Download } from 'lucide-react';
import React, { useState } from 'react';
import {
  ComputedProjectModel,
  formatArea,
  formatCurrencyCompact,
  formatCurrencyFull,
  gatedAmount,
} from '../../engine/calculator';
import { ProjectState } from '../../types/project';
import { DscrWarning } from '../DscrWarning';

export function buildProjectionCsv(model: ComputedProjectModel): string | null {
  // Issues/Problems Found: A blocked project could still download a 24-month CSV of unpublished figures.
  // Fix/Solution Applied: Return no file when the project is blocked. (Batboy_Supreme)
  if (model.calculationBlocked) return null;
  const headers = [
    'Month',
    'Year',
    'BlendedOccupancyPct',
    'GrossPotentialRevenue',
    'EffectiveGrossIncome',
    'OperatingExpenses',
    'MaintenanceCost',
    'CapExReserve',
    'NetOperatingIncome',
    'DebtService',
    'NetCashFlow',
    'CumulativeCashFlow',
    'DSCR',
  ];
  const lines = model.months24.map((r) =>
    [
      r.month,
      r.year,
      r.blendedOccupancyPct.toFixed(2),
      Math.round(r.grossPotentialRevenue),
      Math.round(r.effectiveGrossIncome),
      Math.round(r.operatingExpenses),
      Math.round(r.maintenanceCost),
      Math.round(r.capExReserve),
      Math.round(r.netOperatingIncome),
      r.debtService == null ? '' : Math.round(r.debtService),
      r.netCashFlow == null ? '' : Math.round(r.netCashFlow),
      r.cumulativeCashFlow == null ? '' : Math.round(r.cumulativeCashFlow),
      r.dscr == null ? '' : r.dscr.toFixed(2),
    ].join(',')
  );
  return [headers.join(','), ...lines].join('\n');
}

interface ProjectionTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  onUpdateState: <K extends keyof ProjectState>(key: K, value: ProjectState[K]) => void;
}

export const ProjectionTab: React.FC<ProjectionTabProps> = ({
  state,
  model,
  onUpdateState,
}) => {
  const money = (n: number | null | undefined) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyFull);
  const moneyC = (n: number | null | undefined) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyCompact);
  // Issues/Problems Found: The exit value label did not say the figure was net of sale cost.
  // Fix/Solution Applied: The breakeven card says the exit value is net of sale cost. (Batboy_Supreme)
  const [viewMode, setViewMode] = useState<'monthly24' | 'byUseType' | 'capex'>('monthly24');

  const downloadProjectionCsv = () => {
    const csv = buildProjectionCsv(model);
    if (csv == null) return;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(state.projectName.trim() || 'AEECDFM_Project').replace(/\s+/g, '_')}_24Month_Projection.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <DscrWarning model={model} />
      {/* 2-Year Projection Settings & Executive Summary */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              2-Year (24-Month) Operations, Maintenance &amp; Financial Projection
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Models occupancy absorption across {model.activeSlots.length} active program
              scope(s) in {model.localContext.shortLocationLabel}, post-warranty maintenance step-up
              after Month {state.warrantyMonths}, and CapEx reserves.
            </p>
          </div>
          <button
            type="button"
            onClick={downloadProjectionCsv}
            disabled={model.calculationBlocked}
            title={model.calculationBlocked ? model.blockingErrors[0] || 'This project is not priced' : undefined}
            className="px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5 self-start whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download 24-Mo CSV</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <div>
            <label
              htmlFor="yr2-rev-esc"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Year-2 Revenue Escalation (%)
            </label>
            <input
              id="yr2-rev-esc"
              type="number"
              step={0.1}
              value={state.yr2RevEscPct}
              onChange={(e) => onUpdateState('yr2RevEscPct', Number(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="yr2-opex-esc"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Year-2 OpEx Escalation (%)
            </label>
            <input
              id="yr2-opex-esc"
              type="number"
              step={0.1}
              value={state.yr2OpExEscPct}
              onChange={(e) => onUpdateState('yr2OpExEscPct', Number(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="warranty-mo"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              GC Base Warranty Period (Mo)
            </label>
            <input
              id="warranty-mo"
              type="number"
              min={0}
              max={24}
              value={state.warrantyMonths}
              onChange={(e) =>
                onUpdateState('warrantyMonths', Math.max(0, Number(e.target.value) || 12))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="post-warranty-step"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Post-Warranty Maint. Step-Up (%)
            </label>
            <input
              id="post-warranty-step"
              type="number"
              step={0.5}
              min={0}
              value={state.postWarrantyStepPct}
              onChange={(e) =>
                onUpdateState('postWarrantyStepPct', Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
        </div>

        {/* Year 1 vs Year 2 Comparison Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
          <div>
            <div className="text-slate-500 dark:text-slate-400">Year 1 EGI → Year 2 EGI</div>
            <div className="font-mono tabular-nums font-bold text-sm mt-0.5">
              {moneyC(model.year1Summary.egi)} →{' '}
              {moneyC(model.year2Summary.egi)}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Year 1 → Year 2 Maintenance</div>
            <div className="font-mono tabular-nums font-bold text-sm mt-0.5">
              {moneyC(model.year1Summary.maintenance)} →{' '}
              {moneyC(model.year2Summary.maintenance)}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">Year 1 NOI → Year 2 NOI</div>
            <div className="font-mono tabular-nums font-bold text-sm text-emerald-700 dark:text-emerald-400 mt-0.5">
              {moneyC(model.year1Summary.noi)} →{' '}
              {moneyC(model.year2Summary.noi)}
            </div>
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400">24-Mo Cumulative NOI</div>
            <div className="font-mono tabular-nums font-bold text-sm text-blue-600 dark:text-blue-400 mt-0.5">
              {money(model.twoYearCumulativeNOI)}
            </div>
          </div>
          {/* Issues/Problems Found: The card said Breakeven and showed Post-M24, but breakeven is now measured on cumulative cash flow, and Post-M24 did not say that it was never reached in the projection. */}
          {/* Fix/Solution Applied: The label says Cumulative Breakeven, a tooltip explains it, and a project that does not recover within the projection shows Not reached by M24. (Batboy_Supreme) */}
          <div title="First month in which cumulative net cash flow reaches zero or better within the 24-month projection.">
            <div className="text-slate-500 dark:text-slate-400">
              Cumulative Breakeven / Exit Value (net of sale cost)
            </div>
            <div className="font-mono tabular-nums font-bold text-sm mt-0.5">
              {model.breakevenMonth ? `Month ${model.breakevenMonth}` : 'Not reached by M24'} ·{' '}
              {model.impliedStabilizedValue == null
                ? '—'
                : moneyC(model.impliedStabilizedValue)}
            </div>
          </div>
        </div>
      </section>

      {/* Sub-view switcher */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setViewMode('monthly24')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            viewMode === 'monthly24'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          24-Month Cash Flow Ledger
        </button>
        <button
          type="button"
          onClick={() => setViewMode('byUseType')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            viewMode === 'byUseType'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          2-Year Breakdown by Use Type ({model.activeSlots.length})
        </button>
        <button
          type="button"
          onClick={() => setViewMode('capex')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            viewMode === 'capex'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Preventive Maintenance & Lifecycle CapEx Reserves
        </button>
      </div>

      {viewMode === 'monthly24' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Mo</th>
                  <th className="py-2 px-2 font-semibold text-right">Occ %</th>
                  <th className="py-2 px-2 font-semibold text-right">Effective Rev (EGI)</th>
                  <th className="py-2 px-2 font-semibold text-right">Operating Exp</th>
                  <th className="py-2 px-2 font-semibold text-right">Maintenance</th>
                  <th className="py-2 px-2 font-semibold text-right">CapEx Reserve</th>
                  <th className="py-2 px-2 font-semibold text-right">Net Operating Inc</th>
                  <th className="py-2 px-2 font-semibold text-right">Debt Service</th>
                  <th className="py-2 px-2 font-semibold text-right">Net Cash Flow</th>
                  <th className="py-2 pl-2 font-semibold text-right">DSCR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {model.months24.map((row) => (
                  <tr
                    key={row.month}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                      row.month === 13
                        ? 'border-t-2 border-blue-500/40'
                        : ''
                    }`}
                  >
                    <td className="py-2 pr-3 font-mono font-semibold whitespace-nowrap">
                      M{row.month} (Y{row.year})
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">
                      {row.blendedOccupancyPct.toFixed(1)}%
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">
                      {money(row.effectiveGrossIncome)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {money(row.operatingExpenses)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {money(row.maintenanceCost)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {money(row.capExReserve)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                      {money(row.netOperatingIncome)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {row.debtService == null ? '—' : money(row.debtService)}
                    </td>
                    <td
                      className={`py-2 px-2 text-right font-mono tabular-nums font-semibold ${
                        row.netCashFlow != null && row.netCashFlow >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {row.netCashFlow == null ? '—' : money(row.netCashFlow)}
                    </td>
                    <td className="py-2 pl-2 text-right font-mono tabular-nums">
                      {model.calculationBlocked || row.dscr == null
                        ? '—'
                        : model.hasDebtService
                          ? `${row.dscr.toFixed(2)}x`
                          : 'N/A (No Debt)'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {viewMode === 'byUseType' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            Year-1 vs Year-2 Revenue, OpEx, Maintenance & Contribution by Building Use Type
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Slot & Facility Use Type</th>
                  <th className="py-2 px-2 font-semibold text-right">Net Area</th>
                  <th className="py-2 px-2 font-semibold">Revenue Model</th>
                  <th className="py-2 px-2 font-semibold text-right">Year 1 Revenue</th>
                  <th className="py-2 px-2 font-semibold text-right">Year 1 Maint+OpEx</th>
                  <th className="py-2 px-2 font-semibold text-right">Year 2 Revenue</th>
                  <th className="py-2 px-2 font-semibold text-right">Year 2 Maint+OpEx</th>
                  <th className="py-2 pl-2 font-semibold text-right">2-Yr Slot Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {model.activeSlots.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-6 text-center text-slate-500 dark:text-slate-400"
                    >
                      No active use types configured. Add areas in Program & 10 Use Types to
                      generate per-use 24-month projections.
                    </td>
                  </tr>
                )}
                {model.activeSlots.map((slot) => {
                  const y1Rows = model.months24.slice(0, 12);
                  const y2Rows = model.months24.slice(12, 24);
                  const y1Rev = y1Rows.reduce(
                    (s, r) => s + (r.slotBreakdown[slot.id]?.revenue || 0),
                    0
                  );
                  const y1Exp = y1Rows.reduce(
                    (s, r) =>
                      s +
                      (r.slotBreakdown[slot.id]?.opEx || 0) +
                      (r.slotBreakdown[slot.id]?.maintenance || 0),
                    0
                  );
                  const y2Rev = y2Rows.reduce(
                    (s, r) => s + (r.slotBreakdown[slot.id]?.revenue || 0),
                    0
                  );
                  const y2Exp = y2Rows.reduce(
                    (s, r) =>
                      s +
                      (r.slotBreakdown[slot.id]?.opEx || 0) +
                      (r.slotBreakdown[slot.id]?.maintenance || 0),
                    0
                  );
                  const margin2Yr = y1Rev + y2Rev - (y1Exp + y2Exp);

                  return (
                    <tr key={slot.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 align-top">
                      <td className="py-2.5 pr-3">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          #{slot.id} {slot.displayLabel}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          <span className="font-mono">{slot.archetype.shortCode}</span>
                          <span className="mx-1" aria-hidden="true">·</span>
                          <span>{slot.sectorName}</span>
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
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                        <div>{formatArea(slot.nsf, state.measurementSystem)}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {(slot.archetype.efficiencyRatio * 100).toFixed(0)}% of{' '}
                          {formatArea(slot.gsf, state.measurementSystem)}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-slate-500 dark:text-slate-400">
                        <div>{slot.archetype.revenueModelLabel}</div>
                        <div className="text-[11px] font-mono tabular-nums mt-0.5">
                          {model.calculationBlocked
                            ? `+${slot.effectiveRevRateSF} Rev · -${slot.effectiveOpExSF} OpEx · -${slot.effectiveMaintSF} Maint`
                            : `+$${slot.effectiveRevRateSF} Rev · -$${slot.effectiveOpExSF} OpEx · -$${slot.effectiveMaintSF} Maint`}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                        {money(y1Rev)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {money(y1Exp)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                        {money(y2Rev)}
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {money(y2Exp)}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                        {money(margin2Yr)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {viewMode === 'capex' && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Facility Asset Lifecycle & Annual CapEx Replacement Sinking Fund
            </h3>
            <span className="text-xs font-mono tabular-nums font-semibold">
              Annual Contribution: {money(model.annualCapExReserveTotal)} / yr
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Asset Class</th>
                  <th className="py-2 px-2 font-semibold">PM Cadence</th>
                  <th className="py-2 px-2 font-semibold text-right">Useful Life</th>
                  <th className="py-2 px-2 font-semibold text-right">Est. Replacement Cost</th>
                  <th className="py-2 pl-2 font-semibold text-right">Annual CapEx Reserve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {model.capExSchedule.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                      {item.assetClass}
                    </td>
                    <td className="py-2.5 px-2 text-slate-600 dark:text-slate-400">
                      {item.pmFrequency}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                      {item.usefulLifeYears} yrs
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums">
                      {money(item.replacementCost)}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono tabular-nums font-semibold">
                      {money(item.annualReserve)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
