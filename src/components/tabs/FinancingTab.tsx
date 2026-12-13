import React from 'react';
import {
  ComputedProjectModel,
  formatCurrencyFull,
} from '../../engine/calculator';
import { ProjectState } from '../../types/project';

interface FinancingTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  onUpdateState: <K extends keyof ProjectState>(key: K, value: ProjectState[K]) => void;
}

export const FinancingTab: React.FC<FinancingTabProps> = ({
  state,
  model,
  onUpdateState,
}) => {
  return (
    <div className="space-y-6">
      {/* Financing Structure Inputs */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Capital Stack, Debt / Municipal Bond Parameters & Takeout Terms
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Switch between Commercial Real Estate Construction Debt and Public Municipal Revenue
              Bonds / Infrastructure Grants.
            </p>
          </div>
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 dark:bg-slate-800 rounded-md self-start">
            <button
              type="button"
              onClick={() => onUpdateState('fundingMode', 'PRIVATE_LOAN')}
              className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                state.fundingMode === 'PRIVATE_LOAN'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Commercial Debt / Equity
            </button>
            <button
              type="button"
              onClick={() => onUpdateState('fundingMode', 'PUBLIC_BOND')}
              className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap ${
                state.fundingMode === 'PUBLIC_BOND'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Municipal Bond / DOT Grant
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          <div>
            <label
              htmlFor="fin-land"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Land / ROW Acquisition ($)
            </label>
            <input
              id="fin-land"
              type="number"
              min={0}
              placeholder="0"
              value={state.landCost === 0 ? '' : state.landCost}
              onChange={(e) => onUpdateState('landCost', Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-ffe"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              FF&E / Specialty Equip ($)
            </label>
            <input
              id="fin-ffe"
              type="number"
              min={0}
              placeholder="0"
              value={state.ffeCost === 0 ? '' : state.ffeCost}
              onChange={(e) => onUpdateState('ffeCost', Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-res"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Operating Deficit Reserve ($)
            </label>
            <input
              id="fin-res"
              type="number"
              min={0}
              placeholder="0"
              value={state.operatingReserve === 0 ? '' : state.operatingReserve}
              onChange={(e) =>
                onUpdateState('operatingReserve', Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-sr-ltc"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              {state.fundingMode === 'PUBLIC_BOND' ? 'Revenue Bond LTC (%)' : 'Senior Loan LTC (%)'}
            </label>
            <input
              id="fin-sr-ltc"
              type="number"
              min={0}
              max={95}
              value={state.seniorDebtPct}
              onChange={(e) =>
                onUpdateState('seniorDebtPct', Math.min(95, Math.max(0, Number(e.target.value) || 0)))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-sr-rate"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Base Construction Rate (%)
            </label>
            <input
              id="fin-sr-rate"
              type="number"
              step={0.1}
              min={0}
              value={state.seniorRatePct}
              onChange={(e) =>
                onUpdateState('seniorRatePct', Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-mezz"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              {state.fundingMode === 'PUBLIC_BOND'
                ? 'Federal/State Grant (%)'
                : 'Mezzanine / Pref Eq (%)'}
            </label>
            <input
              id="fin-mezz"
              type="number"
              min={0}
              max={50}
              value={state.mezzOrGrantPct}
              onChange={(e) =>
                onUpdateState('mezzOrGrantPct', Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-mezz-rate"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Mezzanine Interest Rate (%)
            </label>
            <input
              id="fin-mezz-rate"
              type="number"
              step={0.05}
              min={0}
              value={state.mezzRatePct}
              onChange={(e) =>
                onUpdateState('mezzRatePct', Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-months"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Draw Duration (Months)
            </label>
            <input
              id="fin-months"
              type="number"
              min={3}
              max={72}
              value={state.constMonths}
              onChange={(e) =>
                onUpdateState('constMonths', Math.max(3, Number(e.target.value) || 24))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-perm-rate"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Permanent Takeout Rate (%)
            </label>
            <input
              id="fin-perm-rate"
              type="number"
              step={0.05}
              min={0}
              value={state.permRatePct}
              onChange={(e) =>
                onUpdateState('permRatePct', Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-amort"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Amortization (Years)
            </label>
            <input
              id="fin-amort"
              type="number"
              min={5}
              max={45}
              value={state.permAmortYrs}
              onChange={(e) =>
                onUpdateState('permAmortYrs', Math.max(5, Number(e.target.value) || 30))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-cap"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Exit Valuation Cap Rate (%)
            </label>
            <input
              id="fin-cap"
              type="number"
              step={0.1}
              min={2}
              max={15}
              value={state.exitCapRatePct}
              onChange={(e) =>
                onUpdateState('exitCapRatePct', Math.max(0, Number(e.target.value) || 0))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="fin-sale"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Exit Sale Cost (%)
            </label>
            <input
              id="fin-sale"
              type="number"
              step={0.1}
              min={0}
              max={15}
              value={state.exitSaleCostPct}
              onChange={(e) =>
                onUpdateState('exitSaleCostPct', Math.min(15, Math.max(0, Number(e.target.value) || 0)))
              }
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
        </div>
      </section>

      {/* Sources and Uses Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
            Uses of Funds
          </h3>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Land / Right-of-Way Acquisition</dt>
              <dd className="font-mono tabular-nums">{formatCurrencyFull(state.landCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Total Hard Construction</dt>
              <dd className="font-mono tabular-nums">{formatCurrencyFull(model.totalHardCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Total A&E, Permits & Soft Costs</dt>
              <dd className="font-mono tabular-nums">{formatCurrencyFull(model.totalSoftCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Owner Contingency Reserve</dt>
              <dd className="font-mono tabular-nums">{formatCurrencyFull(model.ownerReserve)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">FF&E / Specialty Owner Equipment</dt>
              <dd className="font-mono tabular-nums">{formatCurrencyFull(state.ffeCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Loan / Bond Origination Fees</dt>
              <dd className="font-mono tabular-nums">{formatCurrencyFull(model.originationFees)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                S-Curve Construction Interest Reserve ({model.effectiveSeniorRatePct.toFixed(2)}%)
              </dt>
              <dd className="font-mono tabular-nums">
                {formatCurrencyFull(model.constructionInterestReserve)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Operating Deficit Reserve</dt>
              <dd className="font-mono tabular-nums">{formatCurrencyFull(state.operatingReserve)}</dd>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-bold">
              <dt>Total Project Uses</dt>
              <dd className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {formatCurrencyFull(model.totalDevelopmentCost)}
              </dd>
            </div>
          </dl>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
            Sources of Funds & Debt Coverage Metrics
          </h3>
          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                {state.fundingMode === 'PUBLIC_BOND'
                  ? 'Senior Municipal Revenue Bonds'
                  : 'Senior Construction Debt'}
              </dt>
              <dd className="font-mono tabular-nums font-semibold">
                {formatCurrencyFull(model.seniorDebtAmount)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                {state.fundingMode === 'PUBLIC_BOND'
                  ? 'Federal / State DOT & Infrastructure Grants'
                  : 'Mezzanine Debt / Preferred Equity'}
              </dt>
              <dd className="font-mono tabular-nums font-semibold">
                {formatCurrencyFull(model.mezzOrGrantAmount)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                {state.fundingMode === 'PUBLIC_BOND'
                  ? 'Local Municipal Capital Contribution'
                  : 'Sponsor / LP Common Equity'}
              </dt>
              <dd className="font-mono tabular-nums font-semibold">
                {formatCurrencyFull(model.sponsorEquityAmount)}
              </dd>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-bold">
              <dt>Total Project Sources</dt>
              <dd className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {formatCurrencyFull(model.totalDevelopmentCost)}
              </dd>
            </div>
            <div className="flex justify-between pt-2">
              <dt className="text-slate-600 dark:text-slate-400">
                Annual Permanent Debt Service ({model.effectivePermRatePct.toFixed(2)}% /{' '}
                {state.permAmortYrs} yr)
              </dt>
              <dd className="font-mono tabular-nums font-semibold">
                {formatCurrencyFull(model.annualPermanentDebtService)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Year-2 Debt Service Coverage Ratio (Min 1.25x)
              </dt>
              <dd
                className={`font-mono tabular-nums font-bold ${
                  model.year2DSCR >= 1.25
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {model.year2DSCR.toFixed(2)}x DSCR
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Stabilized Yield on Total Cost</dt>
              <dd className="font-mono tabular-nums font-bold">
                {model.stabilizedYieldOnCostPct.toFixed(2)}%
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* S-Curve Construction Draw Schedule */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            S-Curve Monthly Construction Draw & Interest Accrual Schedule ({model.drawSchedule.length}{' '}
            Months)
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Equity-First Waterfall · Total Carry:{' '}
            {formatCurrencyFull(model.constructionInterestReserve)}
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          Note: Construction interest is calculated as simple (non-compounding) monthly accrual on end-of-month cumulative debt balances.
        </p>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 sticky top-0 bg-white dark:bg-slate-900">
                <th className="py-2 pr-3 font-semibold">Month</th>
                <th className="py-2 px-2 font-semibold text-right">% Complete</th>
                <th className="py-2 px-2 font-semibold text-right">Monthly Draw</th>
                <th className="py-2 px-2 font-semibold text-right">Equity Funded</th>
                <th className="py-2 px-2 font-semibold text-right">Mezz / Grant</th>
                <th className="py-2 px-2 font-semibold text-right">Senior Debt Draw</th>
                <th className="py-2 px-2 font-semibold text-right">Cum. Senior Balance</th>
                <th className="py-2 pl-2 font-semibold text-right">Monthly Interest</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {model.drawSchedule.map((row) => (
                <tr key={row.month} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-1.5 pr-3 font-mono font-semibold">Month {row.month}</td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                    {row.pctComplete.toFixed(1)}%
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                    {formatCurrencyFull(row.monthlyDraw)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {formatCurrencyFull(row.equityFunded)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {formatCurrencyFull(row.grantOrMezzFunded)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                    {formatCurrencyFull(row.seniorDebtFunded)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums font-medium">
                    {formatCurrencyFull(row.cumulativeSeniorDebt)}
                  </td>
                  <td className="py-1.5 pl-2 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {formatCurrencyFull(row.monthlyInterest)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
