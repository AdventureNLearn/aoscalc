import React from 'react';
import { NumericField } from '../NumericField';
import {
  ComputedProjectModel,
  formatCurrencyFull,
  gatedAmount,
} from '../../engine/calculator';
import { ProjectState } from '../../types/project';
import { DscrWarning } from '../DscrWarning';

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
  const money = (n: number | null | undefined, headline = false) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyFull, headline);
  // Issues/Problems Found: Uses of funds omitted the owner contingency reserve, so the listed uses did not add up to total development cost.
  // Fix/Solution Applied: The owner reserve is listed with the other uses. (Batboy_Supreme)
  // Issues/Problems Found: Exit value had no place to enter a sale cost, so the cap-rate value was shown as if it were net proceeds.
  // Fix/Solution Applied: Added an exit sale cost percent next to the cap rate. (Batboy_Supreme)
  // Issues/Problems Found: The mezzanine rate was used in debt service but the financing screen had no field for it.
  // Fix/Solution Applied: Added a mezzanine rate input next to the mezzanine percent. (Batboy_Supreme)
  // Issues/Problems Found: Most financing inputs were plain number boxes that silently clamped or replaced what was typed, for example a 120% senior LTC became 95% and a 0-month draw duration became 24 months, with no message.
  // Fix/Solution Applied: Those inputs use NumericField with the same ranges as validateProject.ts, so an invalid entry shows an inline error and is not committed. Amortization has no range on the field, so an invalid term still reaches validation and blocks the calculation as before. (Batboy_Supreme)
  return (
    <div className="space-y-6">
      <DscrWarning model={model} />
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
          <NumericField
            id="fin-land"
            label="Land / ROW Acquisition ($)"
            value={state.landCost}
            min={0}
            externalError={model.fieldErrors.landCost}
            onCommit={(next) => onUpdateState('landCost', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-ffe"
            label="FF&E / Specialty Equip ($)"
            value={state.ffeCost}
            min={0}
            externalError={model.fieldErrors.ffeCost}
            onCommit={(next) => onUpdateState('ffeCost', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-res"
            label="Operating Deficit Reserve ($)"
            value={state.operatingReserve}
            min={0}
            externalError={model.fieldErrors.operatingReserve}
            onCommit={(next) => onUpdateState('operatingReserve', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-sr-ltc"
            label={state.fundingMode === 'PUBLIC_BOND' ? 'Revenue Bond LTC (%)' : 'Senior Loan LTC (%)'}
            value={state.seniorDebtPct}
            min={0}
            max={95}
            externalError={model.fieldErrors.seniorDebtPct}
            onCommit={(next) => onUpdateState('seniorDebtPct', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-sr-rate"
            label="Base Construction Rate (%)"
            value={state.seniorRatePct}
            min={0}
            max={25}
            step={0.1}
            externalError={model.fieldErrors.seniorRatePct}
            onCommit={(next) => onUpdateState('seniorRatePct', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-mezz"
            label={state.fundingMode === 'PUBLIC_BOND' ? 'Federal/State Grant (%)' : 'Mezzanine / Pref Eq (%)'}
            value={state.mezzOrGrantPct}
            min={0}
            max={100}
            externalError={model.fieldErrors.mezzOrGrantPct}
            onCommit={(next) => onUpdateState('mezzOrGrantPct', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-mezz-rate"
            label="Mezzanine Rate (%)"
            value={state.mezzRatePct}
            min={0}
            max={30}
            step={0.1}
            externalError={model.fieldErrors.mezzRatePct}
            onCommit={(next) => onUpdateState('mezzRatePct', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-months"
            label="Draw Duration (Months)"
            value={state.constMonths}
            min={3}
            max={72}
            step={1}
            externalError={model.fieldErrors.constMonths}
            onCommit={(next) => onUpdateState('constMonths', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-perm-rate"
            label="Permanent Takeout Rate (%)"
            value={state.permRatePct}
            min={0}
            max={20}
            step={0.05}
            externalError={model.fieldErrors.permRatePct}
            onCommit={(next) => onUpdateState('permRatePct', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-amort"
            label="Amortization (Years)"
            value={state.permAmortYrs}
            step={1}
            externalError={model.fieldErrors.permAmortYrs}
            onCommit={(next) => onUpdateState('permAmortYrs', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-cap"
            label="Exit Valuation Cap Rate (%)"
            value={state.exitCapRatePct}
            exclusiveMin={0}
            max={15}
            step={0.1}
            externalError={model.fieldErrors.exitCapRatePct}
            onCommit={(next) => onUpdateState('exitCapRatePct', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
          <NumericField
            id="fin-sale-cost"
            label="Exit Sale Cost (%)"
            value={state.exitSaleCostPct}
            min={0}
            max={15}
            step={0.1}
            externalError={model.fieldErrors.exitSaleCostPct}
            onCommit={(next) => onUpdateState('exitSaleCostPct', next)}
            className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
          />
        </div>

        <div className="mt-5 border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">Financing Closing-Cost Assumptions</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              These are explicit modeling assumptions, not universal market rules. Confirm each rate and fee basis against the applicable term sheet, loan agreement, bond documents, or grant terms.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <NumericField
              id="fin-senior-fee"
              label="Senior Origination Fee (%)"
              value={state.seniorOriginationFeePct ?? state.originationFeePct}
              min={0}
              max={20}
              step={0.01}
              externalError={model.fieldErrors.seniorOriginationFeePct}
              onCommit={(next) => onUpdateState('seniorOriginationFeePct', next)}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
            <div>
              <label htmlFor="fin-senior-fee-basis" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Senior Fee Calculation Basis</label>
              <select id="fin-senior-fee-basis" value={state.seniorOriginationFeeBasis ?? 'SENIOR_COMMITMENT'}
                onChange={(e) => onUpdateState('seniorOriginationFeeBasis', e.target.value as ProjectState['seniorOriginationFeeBasis'])}
                className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700">
                <option value="SENIOR_COMMITMENT">Senior commitment only (legacy default)</option>
                <option value="TOTAL_DEBT_COMMITMENTS">Senior + mezz / grant commitments</option>
              </select>
            </div>
            <NumericField
              id="fin-mezz-fee"
              label="Mezzanine Origination Fee (%)"
              value={state.mezzOriginationFeePct ?? 0}
              min={0}
              max={20}
              step={0.01}
              externalError={model.fieldErrors.mezzOriginationFeePct}
              onCommit={(next) => onUpdateState('mezzOriginationFeePct', next)}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
            <div>
              <label htmlFor="fin-mezz-fee-basis" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Mezz Fee Calculation Basis</label>
              <select id="fin-mezz-fee-basis" value={state.mezzOriginationFeeBasis ?? 'MEZZ_COMMITMENT'}
                onChange={(e) => onUpdateState('mezzOriginationFeeBasis', e.target.value as ProjectState['mezzOriginationFeeBasis'])}
                className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700">
                <option value="MEZZ_COMMITMENT">Mezzanine commitment only</option>
                <option value="TOTAL_DEBT_COMMITMENTS">Senior + mezz commitments</option>
              </select>
            </div>
            {state.fundingMode === 'PUBLIC_BOND' && <NumericField
   id="fin-bond-issuance"
   label="Bond Issuance Costs (% of bond commitment)"
   value={state.bondIssuanceCostPct ?? 0}
   min={0}
   max={20}
   step={0.01}
   externalError={model.fieldErrors.bondIssuanceCostPct}
   onCommit={(next) => onUpdateState('bondIssuanceCostPct', next)}
   className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
 />}
            {state.fundingMode === 'PUBLIC_BOND' && <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 mt-5">
              <input type="checkbox" checked={state.mezzOriginationFeeAppliesToGrant ?? false}
                onChange={(e) => onUpdateState('mezzOriginationFeeAppliesToGrant', e.target.checked)} />
              Explicitly apply mezzanine fee to grant commitment
            </label>}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Legacy saved projects without these settings retain the senior-only fee calculation. Mezzanine fees default to 0%; grants are excluded unless explicitly enabled. Bond issuance costs are separate from loan origination fees.
          </p>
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
              <dd className="font-mono tabular-nums">{money(state.landCost)}</dd>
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
              <dt className="text-slate-600 dark:text-slate-400">Total A&E, Permits & Soft Costs</dt>
              <dd className="font-mono tabular-nums">{money(model.totalSoftCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">FF&E / Specialty Owner Equipment</dt>
              <dd className="font-mono tabular-nums">{money(state.ffeCost)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Senior Origination Fee</dt>
              <dd className="font-mono tabular-nums">{money(model.seniorOriginationFee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Mezzanine Origination Fee</dt>
              <dd className="font-mono tabular-nums">{money(model.mezzOriginationFee)}</dd>
            </div>
            {state.fundingMode === 'PUBLIC_BOND' && <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Bond Issuance Costs</dt>
              <dd className="font-mono tabular-nums">{money(model.bondIssuanceCosts)}</dd>
            </div>}
            <div className="flex justify-between font-semibold">
              <dt className="text-slate-600 dark:text-slate-400">Total Financing Closing Costs</dt>
              <dd className="font-mono tabular-nums">{money(model.originationFees)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Capitalized Construction Interest Reserve
              </dt>
              <dd className="font-mono tabular-nums">
                {money(model.constructionInterestReserve)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Operating Deficit Reserve</dt>
              <dd className="font-mono tabular-nums">{money(state.operatingReserve)}</dd>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-bold">
              <dt>Total Project Uses</dt>
              <dd className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {money(model.totalDevelopmentCost)}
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
                  ? 'Senior Municipal Bond Principal Commitment'
                  : 'Senior Principal Commitment'}
              </dt>
              <dd className="font-mono tabular-nums font-semibold">
                {money(model.seniorDebtAmount)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                {state.fundingMode === 'PUBLIC_BOND'
                  ? 'Federal / State DOT & Infrastructure Grant Commitment'
                  : 'Mezzanine Principal Commitment'}
              </dt>
              <dd className="font-mono tabular-nums font-semibold">
                {money(model.mezzOrGrantAmount)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                {state.fundingMode === 'PUBLIC_BOND'
                  ? 'Local Municipal Capital Contribution'
                  : 'Sponsor Equity Commitment'}
              </dt>
              <dd className="font-mono tabular-nums font-semibold">
                {money(model.sponsorEquityAmount)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Senior Capitalized Interest</dt>
              <dd className="font-mono tabular-nums">{money(model.seniorCapitalizedInterest)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Mezzanine Capitalized Interest</dt>
              <dd className="font-mono tabular-nums">{money(model.mezzCapitalizedInterest)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Senior Ending Loan Balance</dt>
              <dd className="font-mono tabular-nums font-semibold">{money(model.seniorEndingBalance)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Mezzanine / Grant Ending Balance</dt>
              <dd className="font-mono tabular-nums font-semibold">{money(model.mezzEndingBalance)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Sponsor Equity Used for Origination Fee</dt>
              <dd className="font-mono tabular-nums">{money(model.sponsorEquityUsedForOriginationFee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Mezzanine / Grant Used for Origination Fee</dt>
              <dd className="font-mono tabular-nums">{money(model.mezzUsedForOriginationFee)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Senior Principal Used for Origination Fee</dt>
              <dd className="font-mono tabular-nums">{money(model.seniorUsedForOriginationFee)}</dd>
            </div>
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-bold">
              <dt>Total Capital Commitments</dt>
              <dd className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {money(model.totalDevelopmentCost)}
              </dd>
            </div>
            <div className="flex justify-between pt-2">
              <dt className="text-slate-600 dark:text-slate-400">
                Annual Permanent Debt Service ({model.effectivePermRatePct.toFixed(2)}% /{' '}
                {state.permAmortYrs} yr)
              </dt>
              <dd className="font-mono tabular-nums font-semibold">
                {model.annualPermanentDebtService == null
                  ? '—'
                  : money(model.annualPermanentDebtService)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Year-2 Debt Service Coverage Ratio (Min 1.25x)
              </dt>
              <dd
                className={`font-mono tabular-nums font-bold ${
                  model.year2DSCR != null && model.year2DSCR >= 1.25
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {model.calculationBlocked || model.year2DSCR == null
                  ? '—'
                  : `${model.year2DSCR.toFixed(2)}x DSCR`}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Stabilized Yield on Total Cost</dt>
              <dd className="font-mono tabular-nums font-bold">
                {model.calculationBlocked ? '—' : `${model.stabilizedYieldOnCostPct.toFixed(2)}%`}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* S-Curve Construction Draw Schedule */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            S-Curve Monthly Construction Cost Draws & Capitalized Interest ({model.drawSchedule.length}{' '}
            Months)
          </h3>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Equity-First Waterfall · Capitalized Interest Total:{' '}
            {money(model.constructionInterestReserve)}
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          EOM convention: interest accrues on each facility's opening balance and is capitalized monthly; new construction draws begin accruing the following month. Origination fees are a separate closing use funded through the same equity → mezz/grant → senior waterfall; any debt-funded fee is outstanding before month one.
        </p>

        <div className="overflow-x-auto max-h-96">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 sticky top-0 bg-white dark:bg-slate-900">
                <th className="py-2 pr-3 font-semibold">Month</th>
                <th className="py-2 px-2 font-semibold text-right">% Complete</th>
                <th className="py-2 px-2 font-semibold text-right">Project Cost Draw</th>
                <th className="py-2 px-2 font-semibold text-right">Equity Funded</th>
                <th className="py-2 px-2 font-semibold text-right">Mezz / Grant Draw</th>
                <th className="py-2 px-2 font-semibold text-right">Senior Principal Draw</th>
                <th className="py-2 px-2 font-semibold text-right">Senior Principal</th>
                <th className="py-2 px-2 font-semibold text-right">Senior Cap. Interest</th>
                <th className="py-2 px-2 font-semibold text-right">Monthly Senior Interest</th>
                <th className="py-2 px-2 font-semibold text-right">Senior Ending Balance</th>
                <th className="py-2 px-2 font-semibold text-right">Mezz Principal</th>
                <th className="py-2 px-2 font-semibold text-right">Mezz Cap. Interest</th>
                <th className="py-2 px-2 font-semibold text-right">Monthly Mezz Interest</th>
                <th className="py-2 px-2 font-semibold text-right">Mezz Ending Balance</th>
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
                    {money(row.monthlyDraw)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {money(row.equityFunded)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {money(row.grantOrMezzFunded)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                    {money(row.seniorDebtFunded)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums">
                    {money(row.cumulativeSeniorPrincipal)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {money(row.cumulativeSeniorCapitalizedInterest)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {money(row.monthlySeniorInterest)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums font-medium">
                    {money(row.cumulativeSeniorDebt)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {money(row.cumulativeMezzPrincipal)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {money(row.cumulativeMezzCapitalizedInterest)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {money(row.monthlyMezzInterest)}
                  </td>
                  <td className="py-1.5 px-2 text-right font-mono tabular-nums font-medium">
                    {money(row.cumulativeMezzDebt)}
                  </td>
                  <td className="py-1.5 pl-2 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {money(row.monthlyInterest)}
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
