import { Plus, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { TRADES_MASTER_LIST } from '../../data/archetypes';
import {
  ComputedProjectModel,
  formatCurrencyFull,
  gatedAmount,
} from '../../engine/calculator';
import { getStateCloseoutGates } from '../../engine/complianceCrossRef';
import { ChangeOrderItem, ProjectState } from '../../types/project';

interface ConstructionCloseoutTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  onUpdateState: <K extends keyof ProjectState>(key: K, value: ProjectState[K]) => void;
}

const CX_SYSTEMS = [
  { key: 'cx_hvac', label: 'HVAC Central Plant, DOAS & BMS Sequence Functional Testing (ASHRAE Guideline 0)' },
  { key: 'cx_elec', label: 'Electrical Switchgear Infrared Scan, ATS & Emergency Generator Load-Bank Test' },
  { key: 'cx_fire', label: 'NFPA 13/14 Hydrostatic Flush, Fire Pump Acceptance & Fire Marshal Witness Test' },
  { key: 'cx_env', label: 'Building Envelope Air-Barrier / Curtainwall ASTM E1105 Water Penetration Test' },
  { key: 'cx_storm_irrig', label: 'Stormwater Outfall Weir Calibration, RPZ Backflow Certification & ET Rain Sensor Test' },
  { key: 'cx_elev', label: 'ASME A17.1 Elevator Recall Phase I/II & Emergency Cab Communication Inspection' },
];

const CLOSEOUT_ITEMS = [
  { key: 'aia_g704', label: 'Certificate of Substantial Completion (AIA G704 Executed)', role: 'Architect' },
  { key: 'final_co', label: 'Final Certificate of Occupancy (CO) / DOT Structure Acceptance', role: 'GC / AHJ' },
  { key: 'cobie_bim', label: 'As-Built Record Drawings & LOD 500 BIM / COBie Asset Export', role: 'GC / A&E' },
  { key: 'om_manuals', label: 'Digital O&M Manuals, Valve Charts & Preventive Maintenance Schedules', role: 'MEP / GC' },
  { key: 'warranties', label: 'Executed Manufacturer & Subcontractor Warranties Binder', role: 'GC' },
  { key: 'lien_waivers', label: 'Final Unconditional Lien Waivers (All Subcontractor Tiers)', role: 'GC / Finance' },
  { key: 'swppp_not', label: 'EPA NPDES Stormwater Notice of Termination (NOT) & MS4 Covenant', role: 'Civil / GC' },
  { key: 'staff_training', label: 'Recorded Owner Facility Operations & Safety LOTO Training', role: 'Facility Ops' },
];

export const ConstructionCloseoutTab: React.FC<ConstructionCloseoutTabProps> = ({
  state,
  model,
  onUpdateState,
}) => {
  const money = (n: number | null | undefined) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyFull);
  const [pcoTrade, setPcoTrade] = useState('TRD-05');
  const [pcoReason, setPcoReason] = useState('');
  const [pcoAmount, setPcoAmount] = useState(45000);
  const [pcoDays, setPcoDays] = useState(2);
  const [pcoError, setPcoError] = useState('');

  const stateCloseoutGates = useMemo(
    () => getStateCloseoutGates(state.stateCode, model.localContext),
    [state.stateCode, model.localContext]
  );

  const updateMilestone = (idx: number, field: 'durationMonths' | 'pctComplete', val: number) => {
    const next = state.milestones.map((m, i) =>
      i === idx ? { ...m, [field]: Math.max(0, val) } : m
    );
    onUpdateState('milestones', next);
  };

  const handleAddChangeOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pcoReason.trim()) {
      setPcoError('Enter a reason/description for the proposed change order.');
      return;
    }
    setPcoError('');
    const item: ChangeOrderItem = {
      id: `PCO-0${state.changeOrders.length + 1}`,
      tradeCode: pcoTrade,
      reason: pcoReason.trim(),
      amount: Number(pcoAmount) || 0,
      daysAdded: Math.max(0, Number(pcoDays) || 0),
      status: 'Pending',
    };
    onUpdateState('changeOrders', [item, ...state.changeOrders]);
    setPcoReason('');
  };

  const updateCOStatus = (idx: number, status: ChangeOrderItem['status']) => {
    const next = state.changeOrders.map((c, i) => (i === idx ? { ...c, status } : c));
    onUpdateState('changeOrders', next);
  };

  const removeChangeOrder = (idx: number) => {
    onUpdateState(
      'changeOrders',
      state.changeOrders.filter((_, i) => i !== idx)
    );
  };

  const toggleCx = (key: string) => {
    onUpdateState('commissioningChecks', {
      ...state.commissioningChecks,
      [key]: !state.commissioningChecks[key],
    });
  };

  const toggleCloseout = (key: string) => {
    onUpdateState('closeoutChecks', {
      ...state.closeoutChecks,
      [key]: !state.closeoutChecks[key],
    });
  };

  const punchPct =
    state.punchlistTotal > 0
      ? Math.min(100, (state.punchlistClosed / state.punchlistTotal) * 100)
      : 100;

  return (
    <div className="space-y-6">
      {/* Master CPM Construction Schedule */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Master WBS Critical Path Schedule (CPM)
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Baseline Draw Window: {state.constMonths} Mo · Approved CO Schedule Impact: +
            {model.approvedChangeOrderDays} Days
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-semibold">WBS</th>
                <th className="py-2 px-2 font-semibold">Construction Phase / Milestone</th>
                <th className="py-2 px-2 font-semibold">Predecessor</th>
                <th className="py-2 px-2 font-semibold text-right">Duration (Mo)</th>
                <th className="py-2 px-2 font-semibold text-right">% Complete</th>
                <th className="py-2 pl-3 font-semibold w-44">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {state.milestones.map((m, idx) => (
                <tr key={m.wbs} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-3 font-mono font-bold">{m.wbs}</td>
                  <td className="py-2 px-2 font-medium text-slate-900 dark:text-slate-100 min-w-[250px]">
                    {m.phase}
                  </td>
                  <td className="py-2 px-2 font-mono text-slate-500 dark:text-slate-400">
                    {m.predecessor}
                  </td>
                  <td className="py-2 px-2 text-right">
                    <input
                      type="number"
                      min={1}
                      max={36}
                      aria-label={`Duration months for WBS ${m.wbs}`}
                      value={m.durationMonths}
                      onChange={(e) =>
                        updateMilestone(idx, 'durationMonths', Number(e.target.value) || 1)
                      }
                      className="w-16 px-1.5 py-1 text-right font-mono tabular-nums text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                    />
                  </td>
                  <td className="py-2 px-2 text-right">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      aria-label={`Percent complete for WBS ${m.wbs}`}
                      value={m.pctComplete}
                      onChange={(e) =>
                        updateMilestone(
                          idx,
                          'pctComplete',
                          Math.min(100, Number(e.target.value) || 0)
                        )
                      }
                      className="w-16 px-1.5 py-1 text-right font-mono tabular-nums text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                    />
                  </td>
                  <td className="py-2 pl-3">
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-blue-600 dark:bg-blue-500"
                        style={{ width: `${m.pctComplete}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Field Change Order Log (Live Linked to Hard Cost & Schedule) */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Field Change Order (PCO) Control Log
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Approved Total Flowing to Budget:{' '}
            {money(model.approvedChangeOrdersTotal)}
          </span>
        </div>

        <form
          onSubmit={handleAddChangeOrder}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-4"
        >
          <div>
            <label
              htmlFor="pco-trade"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Trade
            </label>
            <select
              id="pco-trade"
              value={pcoTrade}
              onChange={(e) => setPcoTrade(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            >
              {TRADES_MASTER_LIST.map((t) => (
                <option key={t.tradeCode} value={t.tradeCode}>
                  {t.tradeCode}
                </option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label
              htmlFor="pco-reason"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Change Scope / Field Condition
            </label>
            <input
              id="pco-reason"
              type="text"
              value={pcoReason}
              onChange={(e) => setPcoReason(e.target.value)}
              placeholder="Describe field condition or owner scope revision..."
              className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="pco-amt"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Cost Delta ($)
            </label>
            <input
              id="pco-amt"
              type="number"
              value={pcoAmount}
              onChange={(e) => setPcoAmount(Number(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div>
            <label
              htmlFor="pco-days"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
            >
              Schedule Days
            </label>
            <input
              id="pco-days"
              type="number"
              min={0}
              value={pcoDays}
              onChange={(e) => setPcoDays(Number(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full px-3 py-1.5 text-xs font-semibold rounded bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center justify-center gap-1 h-[30px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Log PCO</span>
            </button>
          </div>
        </form>

        {pcoError && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400 mb-3">
            {pcoError}
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-3 font-semibold">PCO ID</th>
                <th className="py-2 px-2 font-semibold">Trade</th>
                <th className="py-2 px-2 font-semibold">Scope Description</th>
                <th className="py-2 px-2 font-semibold text-right">Amount</th>
                <th className="py-2 px-2 font-semibold text-right">Days</th>
                <th className="py-2 px-2 font-semibold">Approval Status</th>
                <th className="py-2 pl-2 font-semibold text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {state.changeOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-6 text-center text-slate-500 dark:text-slate-400"
                  >
                    No field change orders logged yet. Use the form above to add a PCO.
                  </td>
                </tr>
              )}
              {state.changeOrders.map((co, idx) => (
                <tr key={co.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 pr-3 font-mono font-semibold">{co.id}</td>
                  <td className="py-2 px-2 font-mono">{co.tradeCode}</td>
                  <td className="py-2 px-2 text-slate-800 dark:text-slate-200">{co.reason}</td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums font-semibold">
                    {money(co.amount)}
                  </td>
                  <td className="py-2 px-2 text-right font-mono tabular-nums">+{co.daysAdded}d</td>
                  <td className="py-2 px-2">
                    <select
                      aria-label={`Approval status for ${co.id}`}
                      value={co.status}
                      onChange={(e) =>
                        updateCOStatus(idx, e.target.value as ChangeOrderItem['status'])
                      }
                      className="px-2 py-1 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </td>
                  <td className="py-2 pl-2 text-right">
                    <button
                      type="button"
                      aria-label={`Remove change order ${co.id}`}
                      onClick={() => removeChangeOrder(idx)}
                      className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Commissioning, Delivery, Closeout & Turnover */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Functional Systems Commissioning (Cx)
            </h3>
            <span className="text-xs font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
              {Math.round(model.commissioningPct)}% Verified
            </span>
          </div>
          <div className="space-y-2.5">
            {CX_SYSTEMS.map((sys) => (
              <label
                key={sys.key}
                className="flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(state.commissioningChecks[sys.key])}
                  onChange={() => toggleCx(sys.key)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span>{sys.label}</span>
              </label>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-3 text-xs">
            <div>
              <label
                htmlFor="punch-tot"
                className="block text-slate-500 dark:text-slate-400 mb-1"
              >
                Total Punchlist
              </label>
              <input
                id="punch-tot"
                type="number"
                min={0}
                value={state.punchlistTotal}
                onChange={(e) =>
                  onUpdateState('punchlistTotal', Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full px-2 py-1 font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
              />
            </div>
            <div>
              <label
                htmlFor="punch-closed"
                className="block text-slate-500 dark:text-slate-400 mb-1"
              >
                Closed Items ({Math.round(punchPct)}%)
              </label>
              <input
                id="punch-closed"
                type="number"
                min={0}
                value={state.punchlistClosed}
                onChange={(e) =>
                  onUpdateState('punchlistClosed', Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full px-2 py-1 font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
              />
            </div>
            <div>
              <label
                htmlFor="ret-pct"
                className="block text-slate-500 dark:text-slate-400 mb-1"
              >
                Retainage ({state.retainageHeldPct}%)
              </label>
              <div
                id="ret-pct"
                className="px-2 py-1 font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 rounded"
              >
                {money(model.retainageHeldAmount)}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Closeout, Retainage Release & Facility Turnover Package
            </h3>
            <span className="text-xs font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
              {Math.round(model.turnoverReadinessPct)}% Ready
            </span>
          </div>
          <div className="space-y-2.5">
            {CLOSEOUT_ITEMS.map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-3 text-xs text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <span className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={Boolean(state.closeoutChecks[item.key])}
                    onChange={() => toggleCloseout(item.key)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600"
                  />
                  <span>{item.label}</span>
                </span>
                <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">
                  {item.role}
                </span>
              </label>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {model.localContext.fullLocationLabel} Specialty Permitting &amp; Agency Signoff
                Gates
              </h4>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {stateCloseoutGates.filter((g) => Boolean(state.closeoutChecks[g.checkKey])).length}/
                {stateCloseoutGates.length} Verified
              </span>
            </div>
            <div className="space-y-2.5">
              {stateCloseoutGates.map((gate) => {
                const checked = Boolean(state.closeoutChecks[gate.checkKey]);
                return (
                  <label
                    key={gate.checkKey}
                    className="flex items-start justify-between gap-3 text-xs text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    <span className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCloseout(gate.checkKey)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 shrink-0"
                      />
                      <span>
                        <span className={checked ? 'line-through opacity-65' : ''}>
                          {gate.label}
                        </span>
                        <span className="block text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                          {gate.codeRef}
                        </span>
                      </span>
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                      {gate.agencyRole}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
