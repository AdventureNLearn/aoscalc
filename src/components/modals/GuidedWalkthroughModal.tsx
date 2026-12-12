import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileSpreadsheet,
  HardHat,
  Landmark,
  LayoutDashboard,
  MapPin,
  Scale,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { ROLES_DIRECTORY, SCENARIO_PRESETS, FACILITY_ARCHETYPES } from '../../data/archetypes';
import { JURISDICTION_LIST } from '../../data/jurisdictions';
import { ProjectState, RoleId, TabId } from '../../types/project';

interface GuidedWalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectState: ProjectState;
  onUpdateState: (key: keyof ProjectState, value: any) => void;
  roleFilter: RoleId;
  onUpdateRole: (role: RoleId) => void;
  onApplyPreset: (presetKey: string) => void;
  onCompleteWalkthrough: (targetTab: TabId) => void;
}

export const GuidedWalkthroughModal: React.FC<GuidedWalkthroughModalProps> = ({
  isOpen,
  onClose,
  projectState,
  onUpdateState,
  roleFilter,
  onUpdateRole,
  onApplyPreset,
  onCompleteWalkthrough,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const totalSteps = 4;

  // Local state for wizard validation before proceeding
  const [selectedRole, setSelectedRole] = useState<RoleId>(roleFilter);
  const [selectedState, setSelectedState] = useState<string>(projectState.stateCode);
  const [selectedPreset, setSelectedPreset] = useState<string>('STADIUM');

  if (!isOpen) return null;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      // Apply selections to project state on step progression
      if (currentStep === 1) {
        onUpdateRole(selectedRole);
      } else if (currentStep === 2) {
        onUpdateState('stateCode', selectedState);
      } else if (currentStep === 3 && selectedPreset) {
        onApplyPreset(selectedPreset);
      }
      setCurrentStep((prev) => prev + 1);
    } else {
      // Final completion
      onUpdateRole(selectedRole);
      onUpdateState('stateCode', selectedState);
      if (selectedPreset) onApplyPreset(selectedPreset);
      onCompleteWalkthrough('dashboard');
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const getRoleTitle = (rId: RoleId) => {
    const found = ROLES_DIRECTORY.find((r) => r.id === rId);
    return found ? found.title : rId;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
              {currentStep}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Guided Onboarding Walkthrough &amp; Role Setup
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Step {currentStep} of {totalSteps} · Tailoring Meridian AEECDFM to your discipline
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5">
          <div
            className="bg-blue-600 h-1.5 transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>

        {/* Step Body */}
        <div className="p-6 sm:p-8 overflow-y-auto max-h-[60vh] space-y-6">
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Step 1: Select Your Professional Role &amp; Discipline
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Meridian tailors calculations, CSI division responsibilities, and regulatory compliance audit signoffs to your exact role.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {ROLES_DIRECTORY.map((r) => {
                  const isSelected = selectedRole === r.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setSelectedRole(r.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 shadow-sm ring-2 ring-blue-600/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
                          {r.title}
                        </div>
                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                        {r.summary}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Step 2: Select US Jurisdiction &amp; State Code Standards
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose your primary project state or territory. Meridian automatically applies exact CCI cost indexes, prevailing wages, climate zones, and building code editions (IBC, FBC, CA Title 24).
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Primary US State, District or Territory (All 56 Jurisdictions)
                  </label>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-medium focus:outline-none focus:border-blue-600"
                  >
                    {JURISDICTION_LIST.map((j) => (
                      <option key={j.code} value={j.code}>
                        {j.code} — {j.name} (CCI {j.cci.toFixed(2)}x · {j.adoptedCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs text-blue-900 dark:text-blue-200 space-y-1">
                  <div className="font-bold">Jurisdiction Baseline Active: {selectedState}</div>
                  <div>
                    You can further customize county/city AHJ overrides (wind/seismic/plumbing/tax) inside the Program module after completing this walkthrough.
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Step 3: Choose Baseline Industry Scenario Preset
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select a pre-populated scenario template to load multi-use program wings, CSI cost drivers, and financing parameters instantly.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {SCENARIO_PRESETS.map((p) => {
                  const isSelected = selectedPreset === p.key;
                  return (
                    <div
                      key={p.key}
                      onClick={() => setSelectedPreset(p.key)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 shadow-sm ring-2 ring-blue-600/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-xs text-slate-900 dark:text-slate-100">
                          {p.label}
                        </div>
                        {isSelected && (
                          <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2 font-mono">
                        Sector: {p.category}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4 text-center py-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-inner">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Walkthrough Complete &amp; Fully Tailored!
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Your platform is now configured for <strong className="text-slate-900 dark:text-slate-100">{getRoleTitle(selectedRole)}</strong> discipline in <strong className="text-slate-900 dark:text-slate-100">{selectedState}</strong> jurisdiction.
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-left max-w-md mx-auto space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Selected Role:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{getRoleTitle(selectedRole)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Active Jurisdiction:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedState} Baseline</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Industry Scenario:</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedPreset ? 'Loaded Preset' : 'Custom Project'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStep === 1}
            className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-colors flex items-center gap-1.5 ${
              currentStep === 1
                ? 'opacity-40 cursor-not-allowed border-slate-200 dark:border-slate-800 text-slate-400'
                : 'border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <span className="text-xs font-medium text-slate-500">
            Step {currentStep} of {totalSteps}
          </span>

          <button
            type="button"
            onClick={handleNext}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md transition-all text-xs flex items-center gap-1.5"
          >
            <span>{currentStep === totalSteps ? 'Launch Tailored Calculator' : 'Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
