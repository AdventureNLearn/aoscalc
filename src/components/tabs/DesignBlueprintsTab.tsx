import { Plus, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { BLUEPRINT_DISCIPLINES } from '../../data/archetypes';
import {
  ComputedProjectModel,
  formatArea,
  formatCurrencyFull,
  gatedAmount,
} from '../../engine/calculator';
import { getStateBlueprintChecks, StateBlueprintCheck } from '../../engine/complianceCrossRef';
import { BlueprintRedline, ProjectState } from '../../types/project';

interface DesignBlueprintsTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  onUpdateState: <K extends keyof ProjectState>(key: K, value: ProjectState[K]) => void;
}

export const DesignBlueprintsTab: React.FC<DesignBlueprintsTabProps> = ({
  state,
  model,
  onUpdateState,
}) => {
  const money = (n: number | null | undefined) =>
    gatedAmount(model.calculationBlocked, model.blockingErrors, n, formatCurrencyFull);
  const [subView, setSubView] = useState<'envelope' | 'civil' | 'blueprints'>('envelope');
  const [newSheet, setNewSheet] = useState('A-204');
  const [newDiscipline, setNewDiscipline] = useState('Architectural');
  const [newSeverity, setNewSeverity] = useState<'Critical' | 'Major' | 'Minor'>('Major');
  const [newDesc, setNewDesc] = useState('');
  const [newCodeRef, setNewCodeRef] = useState('IBC 2024');
  const [newCost, setNewCost] = useState(15000);
  const [newDays, setNewDays] = useState(2);
  const [redlineError, setRedlineError] = useState('');

  const stateBlueprintChecks = useMemo(
    () => getStateBlueprintChecks(state.stateCode, model.localContext),
    [state.stateCode, model.localContext]
  );

  const verifiedStateCheckCount = useMemo(
    () => stateBlueprintChecks.filter((c) => Boolean(state.sheetChecks[c.checkKey])).length,
    [stateBlueprintChecks, state.sheetChecks]
  );

  const nextRedlineId = () => {
    const nums = state.redlines
      .map((r) => Number(r.id.replace(/[^0-9]/g, '')))
      .filter((n) => Number.isFinite(n) && n > 0);
    const maxNum = nums.length > 0 ? Math.max(...nums) : 100;
    return `BP-${maxNum + 1}`;
  };

  const handleAddRedline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSheet.trim() || !newDesc.trim()) {
      setRedlineError('Enter both a drawing sheet number and finding description.');
      return;
    }
    setRedlineError('');
    const item: BlueprintRedline = {
      id: nextRedlineId(),
      sheet: newSheet.trim(),
      discipline: newDiscipline,
      severity: newSeverity,
      description: newDesc.trim(),
      codeRef: newCodeRef.trim() || 'IBC 2024',
      costImpact: Math.max(0, Number(newCost) || 0),
      scheduleDays: Math.max(0, Number(newDays) || 0),
      status: 'Open',
    };
    onUpdateState('redlines', [item, ...state.redlines]);
    setNewDesc('');
  };

  const isStateCheckLogged = (check: StateBlueprintCheck) =>
    state.redlines.some(
      (r) => r.codeRef === check.codeRef && r.description === check.label
    );

  const handleLogStateRedline = (check: StateBlueprintCheck) => {
    if (isStateCheckLogged(check)) return;
    const item: BlueprintRedline = {
      id: nextRedlineId(),
      sheet: check.sheetPrefix,
      discipline: check.discipline,
      severity: 'Major',
      description: check.label,
      codeRef: check.codeRef,
      costImpact: 0,
      scheduleDays: 2,
      status: 'Open',
    };
    onUpdateState('redlines', [item, ...state.redlines]);
  };

  const updateRedline = <K extends keyof BlueprintRedline>(
    idx: number,
    key: K,
    val: BlueprintRedline[K]
  ) => {
    const next = state.redlines.map((r, i) => (i === idx ? { ...r, [key]: val } : r));
    onUpdateState('redlines', next);
  };

  const deleteRedline = (idx: number) => {
    onUpdateState(
      'redlines',
      state.redlines.filter((_, i) => i !== idx)
    );
  };

  const toggleSheetCheck = (checkKey: string) => {
    onUpdateState('sheetChecks', {
      ...state.sheetChecks,
      [checkKey]: !state.sheetChecks[checkKey],
    });
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setSubView('envelope')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            subView === 'envelope'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Envelope & Life Safety Egress
        </button>
        <button
          type="button"
          onClick={() => setSubView('civil')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            subView === 'civil'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Civil, Stormwater MS4 & Smart Irrigation
        </button>
        <button
          type="button"
          onClick={() => setSubView('blueprints')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            subView === 'blueprints'
              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Blueprint Checklist & Redlines ({state.redlines.length})
        </button>
      </div>

      {subView === 'envelope' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
              Architectural Geometry & Thermal Envelope
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label
                  htmlFor="stories-above"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  Stories Above Grade
                </label>
                <input
                  id="stories-above"
                  type="number"
                  min={1}
                  value={state.storiesAbove}
                  onChange={(e) =>
                    onUpdateState('storiesAbove', Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="stories-below"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  Levels Below Grade
                </label>
                <input
                  id="stories-below"
                  type="number"
                  min={0}
                  value={state.storiesBelow}
                  onChange={(e) =>
                    onUpdateState('storiesBelow', Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="floor-height"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  Floor-to-Floor Height (ft)
                </label>
                <input
                  id="floor-height"
                  type="number"
                  min={8}
                  step={0.5}
                  value={state.floorHeightFt}
                  onChange={(e) =>
                    onUpdateState('floorHeightFt', Math.max(8, Number(e.target.value) || 12))
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="wwr-pct"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  Window-to-Wall Ratio (%)
                </label>
                <input
                  id="wwr-pct"
                  type="number"
                  min={0}
                  max={95}
                  value={state.windowToWallPct}
                  onChange={(e) =>
                    onUpdateState('windowToWallPct', Number(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <dl className="space-y-2.5 text-xs border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Total Structure Height</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {model.buildingHeightFt.toFixed(1)} ft ({state.ibcConstructionType})
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Average Building Footprint</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {formatArea(model.footprintSF, state.measurementSystem)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Program Net-to-Gross Efficiency</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {model.overallEfficiencyPct.toFixed(1)}%
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  ASHRAE 90.1 Climate {model.jurisdiction.climate} Target
                </dt>
                <dd className="font-mono text-slate-800 dark:text-slate-200">
                  Roof R-38 c.i. · Wall R-19 c.i. · Glazing U-0.32
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Blended Energy Use Intensity (EUI)</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {model.weightedEUI.toFixed(1)} kBTU/SF/yr
                </dd>
              </div>
            </dl>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                IBC Chapter 10 Egress & 2010 ADA Accessibility
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={state.sprinklered}
                  onChange={(e) => onUpdateState('sprinklered', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span>NFPA 13 Sprinklered</span>
              </label>
            </div>

            <dl className="space-y-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Design Peak Occupant Load</dt>
                <dd className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                  {model.totalOccupants.toLocaleString()} Occupants
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Required Aggregate Exit Stair Width
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {model.requiredStairWidthIn.toLocaleString()} in (
                  {Math.max(2, Math.ceil(model.requiredStairWidthIn / 48))} Stairs @ 48&quot;)
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Required Egress Door Clear Width
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {model.requiredDoorWidthIn.toLocaleString()} in (
                  {Math.max(2, Math.ceil(model.requiredDoorWidthIn / 36))} Leaves @ 36&quot;)
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Minimum Means of Egress (IBC 1006.2)
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {model.minExitsRequired} Independent Exits
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Max Exit Access Travel Distance (IBC 1017.2)
                </dt>
                <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {state.sprinklered ? '250 – 300 ft' : '200 ft'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  2010 ADA Accessible Parking Minimum
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {model.adaParkingTotal} Stalls ({model.adaVanSpaces} Van Accessible @ 132&quot;)
                  <span className="block text-[11px] font-normal text-slate-500">
                    Counted per use with ADA Table 208.2. Sections 208.2.1 and 208.2.2 may require more spaces for qualifying hospital outpatient or mobility-rehab facilities and are not modeled.
                  </span>
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400"> High-Rise Provisions (IBC 403 &gt;75 ft)</dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100">
                  {model.buildingHeightFt > 75
                    ? 'Triggered (Fire Command Center + Smokeproof Enclosures)'
                    : 'Below 75-ft High-Rise Threshold'}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      )}

      {subView === 'civil' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
              Stormwater Hydrology (Rational Method Q = C·i·A & EPA MS4)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label
                  htmlFor="rainfall-intensity"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  100-Yr Design Rainfall Intensity (in/hr)
                </label>
                <input
                  id="rainfall-intensity"
                  type="number"
                  step={0.1}
                  min={0.5}
                  value={state.designRainfallInHr}
                  onChange={(e) =>
                    onUpdateState('designRainfallInHr', Number(e.target.value) || 1)
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label
                  htmlFor="civil-impervious"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
                >
                  Impervious Surface Coverage (%)
                </label>
                <input
                  id="civil-impervious"
                  type="number"
                  min={0}
                  max={100}
                  value={state.imperviousPct}
                  onChange={(e) =>
                    onUpdateState('imperviousPct', Number(e.target.value) || 0)
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <dl className="space-y-2.5 text-xs border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Impervious Drainage Area</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {Math.round(model.imperviousAreaSF).toLocaleString()} SF (
                  {model.imperviousAcres.toFixed(2)} Acres)
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Composite Runoff Coefficient (C)</dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {model.runoffCoefficientC.toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">Peak Post-Dev Stormwater Flow (Q)</dt>
                <dd className="font-mono tabular-nums font-bold text-blue-600 dark:text-blue-400">
                  {model.peakStormwaterCFS.toFixed(2)} CFS
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Required 100-Yr Detention / Vault Volume
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {Math.round(model.requiredDetentionCF).toLocaleString()} CF (
                  {Math.round(model.requiredDetentionGallons).toLocaleString()} Gal)
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  EPA NPDES CGP Threshold (&ge;1.0 Acre)
                </dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100 font-semibold">
                  {model.npdesPermitRequired
                    ? 'SWPPP, Erosion BMPs & EPA/State NOI Required'
                    : 'Exempt (<1 Acre Disturbed)'}
                </dd>
              </div>
            </dl>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
              Landscaping, Sports Turf & Smart ET Irrigation Engineering
            </h2>
            <div className="mb-5">
              <label
                htmlFor="landscape-irrig-sf"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
              >
                Irrigated Landscape / Athletic Turf Area (SF)
              </label>
              <input
                id="landscape-irrig-sf"
                type="number"
                min={0}
                value={state.irrigatedLandscapeSF}
                onChange={(e) =>
                  onUpdateState('irrigatedLandscapeSF', Number(e.target.value) || 0)
                }
                className="w-full sm:w-64 px-3 py-2 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>

            <dl className="space-y-2.5 text-xs border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Peak Weekly ET Replacement Demand (1.25&quot;/wk)
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {Math.round(model.weeklyIrrigationGallons).toLocaleString()} Gal / Week
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Hydrozone Control Valves (45 GPM Zones)
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {model.irrigationZonesCount} Smart ET Control Zones
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Cross-Connection Backflow & Mainline Spec
                </dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100">
                  {state.irrigatedLandscapeSF > 80000
                    ? '3" RPZ Assembly + VFD Booster Pump'
                    : '1.5"–2" RPZ Assembly + Master Flow Sensor'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Cistern Stormwater Harvesting Offset
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                  {model.stormwaterHarvestOffsetPct.toFixed(0)}% of Peak Weekly Demand
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Div 32 + Div 33 Landscape & Stormwater Direct Cost
                </dt>
                <dd className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                  {money(model.csiTotalsMap.d32 + model.csiTotalsMap.d33)}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      )}

      {subView === 'blueprints' && (
        <div className="space-y-6">
          {/* Add New Redline Finding Form */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Blueprint Plan-Check & BIM Clash Redline Log
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                Open Cost Exposure: {money(model.redlineOpenCostImpact)} ·{' '}
                {model.redlineScheduleImpactDays} Schedule Days ·{' '}
                {Math.round(model.blueprintCompletionPct)}% Closed
              </span>
            </div>

            <form
              onSubmit={handleAddRedline}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 mb-4"
            >
              <div>
                <label
                  htmlFor="rl-sheet"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Sheet #
                </label>
                <input
                  id="rl-sheet"
                  type="text"
                  value={newSheet}
                  onChange={(e) => setNewSheet(e.target.value)}
                  placeholder="S-201"
                  className="w-full px-2.5 py-1.5 text-xs font-mono rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                />
              </div>
              <div>
                <label
                  htmlFor="rl-disc"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Discipline
                </label>
                <select
                  id="rl-disc"
                  value={newDiscipline}
                  onChange={(e) => setNewDiscipline(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                >
                  {[
                    'Architectural',
                    'Civil / Stormwater',
                    'Landscape / Irrigation',
                    'Structural / Bridge',
                    'Mechanical / HVAC',
                    'Electrical / Life Safety',
                    'Plumbing / Fire Prot.',
                    'Low Voltage / Telecom',
                  ].map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="rl-sev"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Severity
                </label>
                <select
                  id="rl-sev"
                  value={newSeverity}
                  onChange={(e) =>
                    setNewSeverity(e.target.value as 'Critical' | 'Major' | 'Minor')
                  }
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                >
                  <option value="Critical">Critical</option>
                  <option value="Major">Major</option>
                  <option value="Minor">Minor</option>
                </select>
              </div>
              <div className="lg:col-span-2">
                <label
                  htmlFor="rl-desc"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Plan Review / Code Finding
                </label>
                <input
                  id="rl-desc"
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe blueprint redline or clash..."
                  className="w-full px-2.5 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                />
              </div>
              <div>
                <label
                  htmlFor="rl-cost"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Cost Impact ($)
                </label>
                <input
                  id="rl-cost"
                  type="number"
                  min={0}
                  value={newCost}
                  onChange={(e) => setNewCost(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-xs font-mono tabular-nums rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label
                    htmlFor="rl-code"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    Code Ref
                  </label>
                  <input
                    id="rl-code"
                    type="text"
                    value={newCodeRef}
                    onChange={(e) => setNewCodeRef(e.target.value)}
                    className="w-full px-2 py-1.5 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold rounded bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0 h-[30px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Finding</span>
                </button>
              </div>
            </form>

            {redlineError && (
              <p role="alert" className="text-xs text-red-600 dark:text-red-400 mb-3">
                {redlineError}
              </p>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 font-semibold">ID</th>
                    <th className="py-2 px-2 font-semibold">Sheet</th>
                    <th className="py-2 px-2 font-semibold">Discipline</th>
                    <th className="py-2 px-2 font-semibold">Severity</th>
                    <th className="py-2 px-2 font-semibold">Finding Description</th>
                    <th className="py-2 px-2 font-semibold">Code Ref</th>
                    <th className="py-2 px-2 font-semibold text-right">Est. Cost</th>
                    <th className="py-2 px-2 font-semibold text-right">Days</th>
                    <th className="py-2 px-2 font-semibold">Status</th>
                    <th className="py-2 pl-2 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {state.redlines.length === 0 && (
                    <tr>
                      <td
                        colSpan={10}
                        className="py-6 text-center text-slate-500 dark:text-slate-400"
                      >
                        No blueprint redlines logged yet. Use the form above to record plan-check
                        or BIM clash findings.
                      </td>
                    </tr>
                  )}
                  {state.redlines.map((r, i) => (
                    <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-2 pr-3 font-mono font-semibold">{r.id}</td>
                      <td className="py-2 px-2 font-mono">{r.sheet}</td>
                      <td className="py-2 px-2 whitespace-nowrap">{r.discipline}</td>
                      <td className="py-2 px-2 font-medium">
                        <span
                          className={
                            r.severity === 'Critical'
                              ? 'text-red-600 dark:text-red-400'
                              : r.severity === 'Major'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-slate-600 dark:text-slate-400'
                          }
                        >
                          {r.severity}
                        </span>
                      </td>
                      <td className="py-2 px-2 min-w-[260px] text-slate-800 dark:text-slate-200">
                        {r.description}
                      </td>
                      <td className="py-2 px-2 font-mono text-slate-600 dark:text-slate-400 max-w-[190px] leading-snug">
                        {r.codeRef}
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums">
                        {money(r.costImpact)}
                      </td>
                      <td className="py-2 px-2 text-right font-mono tabular-nums">
                        {r.scheduleDays}d
                      </td>
                      <td className="py-2 px-2">
                        <select
                          aria-label={`Status for ${r.id}`}
                          value={r.status}
                          onChange={(e) =>
                            updateRedline(
                              i,
                              'status',
                              e.target.value as BlueprintRedline['status']
                            )
                          }
                          className="px-2 py-1 text-xs rounded bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                        >
                          <option value="Open">Open</option>
                          <option value="In Review">In Review</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>
                      <td className="py-2 pl-2 text-right">
                        <button
                          type="button"
                          aria-label={`Delete blueprint redline ${r.id}`}
                          onClick={() => deleteRedline(i)}
                          className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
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

          {/* Jurisdiction Specialty Plan-Check Overlay (Synced from US Regulatory Library) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Jurisdiction Specialty Plan-Check Overlay ·{' '}
                  {model.localContext.fullLocationLabel}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Synced from US Regulatory Library ({model.localContext.adoptedLocalCode} ·{' '}
                  {model.localContext.ahjAuthority})
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                {verifiedStateCheckCount} / {stateBlueprintChecks.length} State Checks Verified
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {stateBlueprintChecks.map((check) => {
                const checked = Boolean(state.sheetChecks[check.checkKey]);
                const logged = isStateCheckLogged(check);
                return (
                  <div
                    key={check.checkKey}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <label className="flex items-start gap-2.5 text-xs text-slate-800 dark:text-slate-200 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSheetCheck(check.checkKey)}
                        className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-blue-600 shrink-0"
                      />
                      <span>
                        <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 mr-1.5">
                          [{check.sheetPrefix}]
                        </span>
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 mr-1.5">
                          {check.codeRef}
                        </span>
                        <span className={checked ? 'line-through opacity-65' : ''}>
                          {check.label}
                        </span>
                      </span>
                    </label>
                    <button
                      type="button"
                      disabled={logged}
                      onClick={() => handleLogStateRedline(check)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 self-start sm:self-center ${
                        logged
                          ? 'border-emerald-500/40 text-emerald-700 dark:text-emerald-400 bg-emerald-500/5 cursor-default'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400'
                      }`}
                    >
                      {logged ? 'Logged in Redlines' : 'Log Redline'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* NCS Drawing Set Sheet Discipline Checklist */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                NCS v6 Drawing Set Coordination Checklist (All Sheet Prefixes)
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                Verified: {Math.round(model.sheetChecklistPct)}%
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {BLUEPRINT_DISCIPLINES.map((disc) => (
                <div
                  key={disc.prefix}
                  className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-md"
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-2">
                    <span className="font-mono text-blue-600 dark:text-blue-400 mr-1.5">
                      [{disc.prefix}]
                    </span>
                    {disc.title}
                  </div>
                  <div className="space-y-1.5">
                    {disc.checks.map((item, cIdx) => {
                      const key = `${disc.prefix}-${cIdx}`;
                      const checked = Boolean(state.sheetChecks[key]);
                      return (
                        <label
                          key={key}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSheetCheck(key)}
                            className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-blue-600"
                          />
                          <span className={checked ? 'line-through opacity-65' : ''}>
                            {item}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
