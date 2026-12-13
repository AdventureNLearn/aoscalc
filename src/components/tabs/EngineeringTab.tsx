import React from 'react';
import { ComputedProjectModel } from '../../engine/calculator';
import { ProjectState } from '../../types/project';

interface EngineeringTabProps {
  state: ProjectState;
  model: ComputedProjectModel;
  onUpdateState: <K extends keyof ProjectState>(key: K, value: ProjectState[K]) => void;
}

export const EngineeringTab: React.FC<EngineeringTabProps> = ({
  state,
  model,
  onUpdateState,
}) => {
  const hasBridge = model.activeSlots.some((s) => s.type === 'Bridge_Highway');
  const hasAirport = model.activeSlots.some((s) => s.type === 'Airport_Aviation');
  const hasHospital = model.activeSlots.some((s) => s.type === 'Healthcare_Hospital');
  const hasDataCenter = model.activeSlots.some((s) => s.type === 'Data_Center');

  return (
    <div className="space-y-6">
      {model.totalBuildingGSF === 0 && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3 text-xs text-amber-800 dark:text-amber-200">
          <strong>Civil / Site-Only Scope:</strong> Building height, fire flow, and elevator metrics are zeroed as this program consists entirely of civil infrastructure and site improvements.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Structural & Heavy Civil / Bridge / Geotechnical */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              01. Structural, Geotechnical & Heavy Civil Sizing
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              ASCE 7-22 · SDC {model.jurisdiction.seismic}
            </span>
          </div>

          <div className="mb-4">
            <label
              htmlFor="soil-bearing"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1"
            >
              Allowable Geotechnical Soil Bearing Pressure (PSF)
            </label>
            <input
              id="soil-bearing"
              type="number"
              step={250}
              min={1500}
              value={state.soilBearingPSF}
              onChange={(e) =>
                onUpdateState('soilBearingPSF', Math.max(1000, Number(e.target.value) || 3000))
              }
              className="w-full sm:w-56 px-3 py-1.5 text-sm font-mono tabular-nums rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
            />
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Estimated Structural Concrete Volume (Div 03)
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {Math.round(model.concreteVolumeCY).toLocaleString()} CY
              </dd>
            </div>
            {model.belowGradeExcavationCY > 0 && (
              <div className="flex justify-between">
                <dt className="text-slate-600 dark:text-slate-400">
                  Below-Grade Excavation & Shoring Allowance
                </dt>
                <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {Math.round(model.belowGradeExcavationCY).toLocaleString()} CY
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Reinforcing Steel / Rebar Estimate
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {Math.round(model.rebarTons).toLocaleString()} Tons
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Structural Steel & Long-Span Trusses (Div 05/13)
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {Math.round(model.structuralSteelTons).toLocaleString()} Tons
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Ultimate Design Wind Speed & Frost Footing Depth
              </dt>
              <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {model.jurisdiction.windMph} mph · {model.jurisdiction.frostDepthIn}&quot; min frost
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Recommended Foundation System</dt>
              <dd className="font-mono text-slate-900 dark:text-slate-100">
                {state.storiesAbove > 6 || state.soilBearingPSF < 3000 || hasBridge
                  ? 'Drilled Shafts / Driven Piles'
                  : 'Spread Footings & Grade Beams'}
              </dd>
            </div>
            {hasBridge && (
              <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
                <dt className="text-blue-600 dark:text-blue-400 font-semibold">
                  AASHTO LRFD Bridge Criteria
                </dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100">
                  HL-93 Live Load · 75-Yr Design Life · Scour Countermeasures
                </dd>
              </div>
            )}
            {hasAirport && (
              <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-800">
                <dt className="text-blue-600 dark:text-blue-400 font-semibold">
                  FAA Airfield Pavement Criteria
                </dt>
                <dd className="font-mono text-slate-900 dark:text-slate-100">
                  FAA AC 150/5320-6G FAARFIELD Rigid PCC Apron
                </dd>
              </div>
            )}
          </dl>
        </section>

        {/* 2. Mechanical / HVAC & Energy */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              02. Mechanical / HVAC Central Plant & Ventilation
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              ASHRAE 90.1 / 62.1
            </span>
          </div>

          <dl className="space-y-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Peak Cooling Plant Capacity</dt>
              <dd className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                {Math.round(model.coolingTons).toLocaleString()} Tons
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Peak Heating Plant Output</dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {Math.round(model.heatingMBH).toLocaleString()} MBH
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                ASHRAE 62.1 Outdoor Ventilation Air (DOAS)
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {Math.round(model.ventilationCFM).toLocaleString()} CFM
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Recommended Plant Topology</dt>
              <dd className="font-mono text-slate-900 dark:text-slate-100">
                {hasDataCenter
                  ? 'N+1 Air/Liquid Chilled Water Loops (PUE <= 1.25)'
                  : hasHospital
                    ? 'ASHRAE 170 Redundant Chiller/Boiler + HEPA Isolation'
                    : model.coolingTons > 400
                      ? 'Centrifugal Water-Cooled Central Plant + DOAS'
                      : 'High-Efficiency Heat Recovery VRF + DOAS'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                ASHRAE 188 Water Management Plan
              </dt>
              <dd className="font-mono text-slate-900 dark:text-slate-100">
                {model.coolingTons > 400 || hasHospital
                  ? 'Mandatory Legionella Risk Program'
                  : 'Standard Potable Loop Monitoring'}
              </dd>
            </div>
          </dl>
        </section>

        {/* 3. Electrical Power, Emergency & Renewables */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              03. Electrical Substations, Standby Power & Solar PV
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              NEC / NFPA 70
            </span>
          </div>

          <dl className="space-y-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Diversified Peak Demand Load</dt>
              <dd className="font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100">
                {Math.round(model.peakElectricalKVA).toLocaleString()} kVA
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Main Service Ampacity @ 480Y/277V 3-Phase
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {Math.round(model.mainServiceAmps480V).toLocaleString()} Amps
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Emergency / Standby Generator Sizing (Art. 700/701)
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {Math.round(model.emergencyGeneratorKW).toLocaleString()} kW
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Rooftop Solar PV Generation Potential
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                {Math.round(model.solarPVPotentialKW).toLocaleString()} kW DC
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">EV Charging Readiness (IECC / CALGreen)</dt>
              <dd className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {Math.max(2, Math.ceil(model.adaParkingTotal * 2.5))} Level-2 Ports + Conduit Raceways
              </dd>
            </div>
          </dl>
        </section>

        {/* 4. Plumbing, Fire Protection & Conveying */}
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              04. Plumbing, NFPA Fire Suppression & Vertical Conveying
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              IPC · NFPA 13/14/20 · ASME A17.1
            </span>
          </div>

          <dl className="space-y-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Peak Domestic & Site Water Demand
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {model.domesticWaterPeakGPM.toLocaleString()} GPM
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Required Fire Flow Demand (IFC Appendix B)
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {model.fireFlowGPM.toLocaleString()} GPM @ 20 PSI Residual
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Estimated NFPA 13 Sprinkler Head Count
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {model.sprinklerHeadsCount.toLocaleString()} Heads
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">Stationary Fire Pump (NFPA 20)</dt>
              <dd className="font-mono text-slate-900 dark:text-slate-100">
                {model.buildingHeightFt > 55 || model.totalBuildingGSF > 120000
                  ? 'Required (Electric/Diesel Pump + Jockey Pump)'
                  : 'Municipal Pressure Verify via Hydrant Flow Test'}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600 dark:text-slate-400">
                Vertical Transportation / Elevators (ASME A17.1)
              </dt>
              <dd className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                {model.elevatorsCount} Cab(s) (&le;30s Interval Target)
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
};
