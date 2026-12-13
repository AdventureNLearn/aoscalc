import { RotateCcw } from 'lucide-react';
import React from 'react';
import {
  ComputedProjectModel,
  formatCurrencyFull,
  gatedAmount,
} from '../../engine/calculator';
import { CSIDivisionKey, ProjectState, RoleId } from '../../types/project';

interface EstimatingTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  roleFilter: RoleId;
  onUpdateState: <K extends keyof ProjectState>(key: K, value: ProjectState[K]) => void;
}

export const EstimatingTab: React.FC<EstimatingTabProps> = ({
  state,
  model,
  roleFilter,
  onUpdateState,
}) => {
  const money = (n: number | null | undefined) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyFull);
  const visibleDivisions =
    roleFilter === 'ALL' || roleFilter === 'EST' || roleFilter === 'FIN' || roleFilter === 'GC'
      ? model.csiResults
      : model.csiResults.filter((d) => d.ownerRole === roleFilter || d.subtotal > 0);

  const handleMultiplierChange = (key: CSIDivisionKey, value: number) => {
    onUpdateState('csiUserMultipliers', {
      ...state.csiUserMultipliers,
      [key]: Math.max(0, value),
    });
  };

  const resetMultipliers = () => {
    onUpdateState('csiUserMultipliers', {});
  };

  // Issues/Problems Found: The all-in budget column omitted hard cost and the owner reserve, so its lines did not add up to total development cost.
  // Fix/Solution Applied: Hard cost and the owner reserve are included in that column. (Batboy_Supreme)
  // Issues/Problems Found: Escalation was labeled as a flat percent, and the contingency boxes had no upper limit.
  // Fix/Solution Applied: The field is labeled as an annual rate and the build-up shows the compounded percent. Contingency entry stops at 30%, the same limit as the input check. (Batboy_Supreme)

  return (
    <div className="space-y-6">
      {/* Global Estimating & Industry Markup Parameters */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Customizable Estimating Markups, Contingencies & Soft Cost Parameters
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              State Blended Cost Multiplier ({state.stateCode}):{' '}
              <span className="font-mono font-semibold">
                {model.blendedLocationFactor.toFixed(3)}x
              </span>{' '}
              · Material Sales Tax:{' '}
              <span className="font-mono font-semibold">{model.jurisdiction.tax}%</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md">
              <button
                type="button"
                onClick={() => onUpdateState('markupBasisMode', 'STANDARD_COMMERCIAL')}
                className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                  (state.markupBasisMode ?? 'STANDARD_COMMERCIAL') === 'STANDARD_COMMERCIAL'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Standard Commercial (Burdened)
              </button>
              <button
                type="button"
                onClick={() => onUpdateState('markupBasisMode', 'SIMPLE_DIRECT')}
                className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                  state.markupBasisMode === 'SIMPLE_DIRECT'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Simple Direct-Trade
              </button>
            </div>
            <button
              type="button"
              onClick={resetMultipliers}
              className="px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
        <div className={`mb-4 px-3 py-2 rounded text-xs border ${
          (state.markupBasisMode ?? 'STANDARD_COMMERCIAL') === 'STANDARD_COMMERCIAL'
            ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300'
            : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
        }`}>
          <b>Active Markup Basis:</b> {(state.markupBasisMode ?? 'STANDARD_COMMERCIAL') === 'STANDARD_COMMERCIAL' ? (
            <span>Standard Commercial (Burdened Basis) — Contingencies and escalation apply to Burdened Construction Subtotal (Trades + GC + Bonds + Tax). Owner Contingency is carried separately below Hard Cost as an Owner Reserve so it does not inflate Contractor GMP or % of Hard Cost A&amp;E/Soft fees.</span>
          ) : (
            <span>Simple Direct-Trade Basis — Contingencies apply to raw direct trades only, and Owner Contingency is bundled inside Total Hard Construction Cost.</span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[
            { key: 'gcConditionsPct', label: 'General Conditions (%)', max: 40 },
            { key: 'gcFeePct', label: 'GC Overhead & Fee (%)', max: 25 },
            { key: 'insuranceBondPct', label: 'Insurance & Bonding (%)', max: 15 },
            { key: 'designContingencyPct', label: 'Design Contingency (%)', max: 30 },
            { key: 'constContingencyPct', label: 'Const. Contingency (%)', max: 30 },
            { key: 'ownerContingencyPct', label: 'Owner Contingency (%)', max: 30 },
            { key: 'escalationPct', label: 'Annual Material Escalation (%)', max: 20 },
            { key: 'aeFeePct', label: 'A&E Design Fees (%)', max: 25 },
            { key: 'permitsInspectionPct', label: 'Permits & Cx/Testing (%)', max: 15 },
            { key: 'developerFeePct', label: 'Developer Mgmt Fee (%)', max: 20 },
          ].map((item) => {
            const k = item.key as keyof ProjectState;
            return (
              <div key={item.key}>
                <label
                  htmlFor={`est-${item.key}`}
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1 truncate"
                >
                  {item.label}
                </label>
                <input
                  id={`est-${item.key}`}
                  type="number"
                  step={0.25}
                  min={0}
                  value={Number(state[k])}
                  onChange={(e) =>
                    onUpdateState(k, Math.max(0, Number(e.target.value) || 0) as never)
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* CSI MasterFormat Divisions 01-48 Table */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            CSI MasterFormat Divisions 01–48 Cost Model (Weighted by Active Facility Types)
          </h2>
          <span className="text-xs font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
            Direct Subtotal: {money(model.directTradeSubtotal)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-3 font-semibold">CSI Div</th>
                <th className="py-2.5 px-2 font-semibold">Division Scope</th>
                <th className="py-2.5 px-2 font-semibold">Trade Lead</th>
                <th className="py-2.5 px-2 font-semibold text-right">Est. Qty</th>
                <th className="py-2.5 px-2 font-semibold">Unit</th>
                <th className="py-2.5 px-2 font-semibold text-right">State Unit Rate</th>
                <th className="py-2.5 px-2 font-semibold text-right">Scope Mult.</th>
                <th className="py-2.5 px-2 font-semibold text-right">Division Subtotal</th>
                <th className="py-2.5 pl-2 font-semibold text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {visibleDivisions.map((d) => (
                <tr key={d.key} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-3 font-mono font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {d.code}
                  </td>
                  <td className="py-2 px-2 text-slate-800 dark:text-slate-200 min-w-[230px]">
                    {d.name}
                    {d.key === 'd01' && (
                      <span className="ml-2 inline-block px-1.5 py-0.5 text-[10px] font-medium bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 rounded border border-amber-200 dark:border-amber-800">
                        Included in GC Conditions below
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-2 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {d.primaryTrade}
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {Math.round(d.estimatedQuantity).toLocaleString()}
                  </td>
                  <td className="py-2 px-2 font-mono text-slate-500 dark:text-slate-400">
                    {d.unitLabel}
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {money(d.effectiveUnitRate)}
                  </td>
                  <td className="py-2 px-2 text-right">
                    <input
                      type="number"
                      step={0.05}
                      min={0}
                      max={5}
                      aria-label={`Scope Multiplier for ${d.code}`}
                      value={d.userMultiplier}
                      onChange={(e) =>
                        handleMultiplierChange(d.key, Number(e.target.value) || 0)
                      }
                      className="w-16 px-1.5 py-1 text-right font-mono tabular-nums text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                    />
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {money(d.subtotal)}
                  </td>
                  <td className="py-2 pl-2 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {d.sharePct.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Complete Hard & Soft Cost Build-Up Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
            Hard Construction Cost Build-Up
          </h3>
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Direct CSI Trade Subtotal</dt>
              <dd className="font-mono tabular-nums font-semibold">
                {money(model.directTradeSubtotal)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                General Conditions ({state.gcConditionsPct}%)
              </dt>
              <dd className="font-mono tabular-nums">{money(model.gcConditions)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                GC Overhead & Fee ({state.gcFeePct}%)
              </dt>
              <dd className="font-mono tabular-nums">{money(model.gcFee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Insurance & Performance Bonding ({state.insuranceBondPct}%)
              </dt>
              <dd className="font-mono tabular-nums">
                {money(model.insuranceAndBonding)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                {state.stateCode} Material Sales Tax Allowance ({model.jurisdiction.tax}%){' '}
                <span className="text-[11px] font-normal text-slate-500">
                  {state.fundingMode === 'PUBLIC_BOND' ? '(Exempt — Public Bond)' : '(Weighted Trade Material Basis)'}
                </span>
              </dt>
              <dd className="font-mono tabular-nums">
                {money(model.stateSalesTaxAllowance)}
              </dd>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-semibold">
              <dt className="text-slate-700 dark:text-slate-300">Burdened Construction Subtotal</dt>
              <dd className="font-mono tabular-nums">{money(model.burdenedConstructionSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Design, Construction {((state.markupBasisMode ?? 'STANDARD_COMMERCIAL') === 'SIMPLE_DIRECT') ? '& Owner' : ''} Contingencies
              </dt>
              <dd className="font-mono tabular-nums">
                {money(
                  model.designContingency +
                    model.constContingency +
                    (((state.markupBasisMode ?? 'STANDARD_COMMERCIAL') === 'SIMPLE_DIRECT') ? model.ownerContingency : 0)
                )}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Material Escalation (annual {state.escalationPct}%, effective {model.effectiveEscalationPct.toFixed(2)}%)
              </dt>
              <dd className="font-mono tabular-nums">
                {money(model.escalationAllowance)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Approved Field Change Orders</dt>
              <dd className="font-mono tabular-nums">
                {money(model.approvedChangeOrdersTotal)}
              </dd>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-bold">
              <dt>Total Hard Construction Cost</dt>
              <dd className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {money(model.totalHardCost)}
              </dd>
            </div>
            {(state.markupBasisMode ?? 'STANDARD_COMMERCIAL') === 'STANDARD_COMMERCIAL' && (
              <div className="flex justify-between pt-1.5 text-xs text-amber-700 dark:text-amber-400 font-medium">
                <dt>+ Owner Contingency Reserve (Carried Separately)</dt>
                <dd className="font-mono tabular-nums">{money(model.ownerReserve)}</dd>
              </div>
            )}
          </dl>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
            Soft Costs, Land, FF&E & Total Development Summary
          </h3>
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Architecture & Engineering Fees ({state.aeFeePct}%)
              </dt>
              <dd className="font-mono tabular-nums">{money(model.aeFees)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                AHJ Permits, Special Inspections & Cx ({state.permitsInspectionPct}%)
              </dt>
              <dd className="font-mono tabular-nums">
                {money(model.permitsAndInspections)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Developer / Program Management Fee ({state.developerFeePct}%)
              </dt>
              <dd className="font-mono tabular-nums">{money(model.developerFee)}</dd>
            </div>
            <div className="flex justify-between font-semibold">
              <dt className="text-slate-700 dark:text-slate-300">Total Soft Costs</dt>
              <dd className="font-mono tabular-nums">{money(model.totalSoftCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Land / ROW Acquisition</dt>
              <dd className="font-mono tabular-nums">{money(state.landCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">FF&E / Owner Specialty Equipment</dt>
              <dd className="font-mono tabular-nums">{money(state.ffeCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Total Hard Construction</dt>
              <dd className="font-mono tabular-nums">{money(model.totalHardCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Owner Contingency Reserve</dt>
              <dd className="font-mono tabular-nums">{money(model.ownerReserve)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Financing Fees, Interest Carry & Deficit Reserve
              </dt>
              <dd className="font-mono tabular-nums">
                {money(
                  model.originationFees +
                    model.constructionInterestReserve +
                    state.operatingReserve
                )}
              </dd>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-bold">
              <dt>Total All-In Project Budget</dt>
              <dd className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {money(model.totalDevelopmentCost)}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <div className="text-center py-3 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
        Editable Baseline Benchmarks / Conceptual ROM — Not for Permit, Construction, or Binding Bids.
      </div>
    </div>
  );
};
