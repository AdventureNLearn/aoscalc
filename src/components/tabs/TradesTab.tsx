import { Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { TRADES_MASTER_LIST } from '../../data/archetypes';
import {
  ComputedProjectModel,
  formatCurrencyCents,
  formatCurrencyFull,
  gatedAmount,
} from '../../engine/calculator';
import { ProjectState, RoleId, SubcontractorBid } from '../../types/project';

interface TradesTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  roleFilter: RoleId;
  onUpdateState: <K extends keyof ProjectState>(key: K, value: ProjectState[K]) => void;
}

export const TradesTab: React.FC<TradesTabProps> = ({
  state,
  model,
  roleFilter,
  onUpdateState,
}) => {
  const money = (n: number | null | undefined) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyFull);
  // Issues/Problems Found: The crew rate still printed a dollar amount when the project was blocked.
  // Fix/Solution Applied: Show a dash when blocked, and format the rate with the same money helper as the other trade amounts. (Batboy_Supreme)
  const [bidTrade, setBidTrade] = useState('TRD-05');
  const [bidderName, setBidderName] = useState('');
  const [baseBid, setBaseBid] = useState(12500000);
  const [alternates, setAlternates] = useState(0);
  const [exclusionsAdj, setExclusionsAdj] = useState(0);
  const [bidError, setBidError] = useState('');

  const filteredTrades =
    roleFilter === 'ALL' || roleFilter === 'EST' || roleFilter === 'GC' || roleFilter === 'FIN'
      ? model.tradeBreakdowns
      : model.tradeBreakdowns.filter((t) => t.role === roleFilter || t.totalBudget > 0);

  const handleAddBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidderName.trim() || Number(baseBid) <= 0) {
      setBidError('Provide a valid subcontractor name and positive base bid.');
      return;
    }
    setBidError('');
    const item: SubcontractorBid = {
      id: `BID-${Date.now().toString().slice(-4)}`,
      tradeCode: bidTrade,
      bidderName: bidderName.trim(),
      baseBid: Number(baseBid) || 0,
      alternates: Number(alternates) || 0,
      exclusionsAdj: Number(exclusionsAdj) || 0,
      bonded: true,
      awarded: false,
    };
    onUpdateState('bids', [item, ...state.bids]);
    setBidderName('');
  };

  const toggleAward = (id: string) => {
    const target = state.bids.find((b) => b.id === id);
    if (!target) return;
    const next = state.bids.map((b) => {
      if (b.tradeCode === target.tradeCode) {
        return { ...b, awarded: b.id === id ? !b.awarded : false };
      }
      return b;
    });
    onUpdateState('bids', next);
  };

  const removeBid = (id: string) => {
    onUpdateState(
      'bids',
      state.bids.filter((b) => b.id !== id)
    );
  };

  return (
    <div className="space-y-6">
      {model.awardedBidsTotal > 0 && (
        <section className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold text-blue-900 dark:text-blue-200">
              Awarded Buyout Summary & Budget Variance
            </h3>
            <p className="text-[11px] text-blue-700 dark:text-blue-300 mt-0.5">
              Comparison between awarded subcontractor subcontracts and conceptual trade package estimates.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Awarded Bids:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{money(model.awardedBidsTotal)}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Trades Budget:</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">{money(model.awardedTradesBudgetTotal)}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[10px]">Buyout Variance:</span>
              <span className={`font-bold ${model.awardedBidsVariance <= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                {model.calculationBlocked
                  ? '—'
                  : `${model.awardedBidsVariance > 0 ? '+' : ''}${money(model.awardedBidsVariance)}`}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* All 18 Specialized Trades Matrix */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              All Trades Labor, Material, Equipment & Crew Productivity Matrix
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Crew hourly rates scaled to {model.jurisdiction.name} Prevailing/Regional Labor Index (
              <span className="font-mono font-semibold">
                {model.jurisdiction.labor.toFixed(2)}x
              </span>
              ).
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
            {filteredTrades.length} Active Trade Packages
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-2 font-semibold">Code</th>
                <th className="py-2.5 px-2 font-semibold">Specialized Trade Package</th>
                <th className="py-2.5 px-2 font-semibold">CSI Link</th>
                <th className="py-2.5 px-2 font-semibold text-right">Crew Rate/Hr</th>
                <th className="py-2.5 px-2 font-semibold">Output Benchmark</th>
                <th className="py-2.5 px-2 font-semibold text-right">Labor ($)</th>
                <th className="py-2.5 px-2 font-semibold text-right">Material ($)</th>
                <th className="py-2.5 px-2 font-semibold text-right">Equipment ($)</th>
                <th className="py-2.5 px-2 font-semibold text-right">Est. Crew Hrs</th>
                <th className="py-2.5 px-2 font-semibold text-right">Package Budget</th>
                <th className="py-2.5 pl-2 font-semibold text-right">Warranty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {filteredTrades.map((t) => (
                <tr key={t.tradeCode} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-2 font-mono font-semibold text-slate-700 dark:text-slate-300">
                    {t.tradeCode}
                  </td>
                  <td className="py-2 px-2 font-medium text-slate-900 dark:text-slate-100 min-w-[220px]">
                    {t.tradeName}
                  </td>
                  <td className="py-2 px-2 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {t.csiLabel}
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {/* Issues/Problems Found: The hourly crew rate was shown in whole dollars, dropping the cents shown before. */}
                    {/* Fix/Solution Applied: Show the crew rate with two decimal places, and still a dash when the project is blocked. (Batboy_Supreme) */}
                    {gatedAmount(model.calculationBlocked, model.blockingErrors, t.adjustedCrewRateHr, formatCurrencyCents)}
                  </td>
                  <td className="py-2 px-2 font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {t.productivityUnit}
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {money(t.laborAmount)}
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {money(t.materialAmount)}
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {money(t.equipmentAmount)}
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {Math.round(t.estCrewHours).toLocaleString()}
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    <div>{money(t.totalBudget)}</div>
                    {t.awardedBidAmount > 0 && (
                      <div className="text-[10px] text-blue-600 dark:text-blue-400 font-normal">
                        Award: {money(t.awardedBidAmount)}{' '}
                        <span className={t.bidVariance <= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                          ({model.calculationBlocked ? '—' : `${t.bidVariance > 0 ? '+' : ''}${money(t.bidVariance)}`})
                        </span>
                      </div>
                    )}
                  </td>
                  <td className="py-2 pl-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {t.warrantyYears} yr
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Subcontractor Bid Leveling Sheet */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Subcontractor Bid Leveling & Buyout Comparison
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {state.bids.filter((b) => b.awarded).length} Trade Packages Awarded
          </span>
        </div>

        <form
          onSubmit={handleAddBid}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-4"
        >
          <div>
            <label
              htmlFor="bid-trade"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Trade Package
            </label>
            <select
              id="bid-trade"
              value={bidTrade}
              onChange={(e) => setBidTrade(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            >
              {TRADES_MASTER_LIST.map((t) => (
                <option key={t.tradeCode} value={t.tradeCode}>
                  {t.tradeCode} — {t.tradeName}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label
              htmlFor="bidder-name"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Subcontractor Bidder Name
            </label>
            <input
              id="bidder-name"
              type="text"
              value={bidderName}
              onChange={(e) => setBidderName(e.target.value)}
              placeholder="e.g. Pacific Bridge & Foundation Inc."
              className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="bid-base"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Base Bid ($)
            </label>
            <input
              id="bid-base"
              type="number"
              value={baseBid}
              onChange={(e) => setBaseBid(Number(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="bid-excl"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Scope Plug / Alternates ($)
            </label>
            <input
              id="bid-excl"
              type="number"
              value={exclusionsAdj}
              onChange={(e) => {
                setExclusionsAdj(Number(e.target.value) || 0);
                setAlternates(0);
              }}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full px-3 py-1.5 text-xs font-semibold rounded bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center justify-center gap-1 h-[30px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Leveled Bid</span>
            </button>
          </div>
        </form>

        {bidError && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400 mb-3">
            {bidError}
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-2 font-semibold">Trade</th>
                <th className="py-2 px-2 font-semibold">Bidder Name</th>
                <th className="py-2 px-2 font-semibold text-right">Base Bid</th>
                <th className="py-2 px-2 font-semibold text-right">Alternates</th>
                <th className="py-2 px-2 font-semibold text-right">Scope Plugs</th>
                <th className="py-2 px-2 font-semibold text-right">Leveled Total</th>
                <th className="py-2 px-2 font-semibold text-right">Estimate Target</th>
                <th className="py-2 px-2 font-semibold text-right">Variance</th>
                <th className="py-2 px-2 font-semibold">Award</th>
                <th className="py-2 pl-2 font-semibold text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {state.bids.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="py-6 text-center text-slate-500 dark:text-slate-400"
                  >
                    No subcontractor bids logged yet. Use the form above to add your own bids.
                  </td>
                </tr>
              )}
              {state.bids.map((b) => {
                const leveled = b.baseBid + b.alternates + b.exclusionsAdj;
                const tradeEst =
                  model.tradeBreakdowns.find((t) => t.tradeCode === b.tradeCode)
                    ?.totalBudget || 0;
                const variancePct =
                  tradeEst > 0 ? ((leveled - tradeEst) / tradeEst) * 100 : 0;

                return (
                  <tr key={b.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2 pr-2 font-mono font-semibold">{b.tradeCode}</td>
                    <td className="py-2 px-2 font-medium text-slate-900 dark:text-slate-100">
                      {b.bidderName}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">
                      {money(b.baseBid)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">
                      {money(b.alternates)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">
                      {money(b.exclusionsAdj)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums font-semibold">
                      {money(leveled)}
                    </td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                      {money(tradeEst)}
                    </td>
                    <td
                      className={`py-2 px-2 text-right font-mono tabular-nums font-semibold ${
                        variancePct <= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {variancePct > 0 ? '+' : ''}
                      {variancePct.toFixed(1)}%
                    </td>
                    <td className="py-2 px-2">
                      <button
                        type="button"
                        onClick={() => toggleAward(b.id)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded transition-colors ${
                          b.awarded
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {b.awarded ? 'Awarded' : 'Select'}
                      </button>
                    </td>
                    <td className="py-2 pl-2 text-right">
                      <button
                        type="button"
                        aria-label={`Remove bid from ${b.bidderName}`}
                        onClick={() => removeBid(b.id)}
                        className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
