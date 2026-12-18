import {
  Building2,
  Calculator,
  Compass,
  Download,
  Eraser,
  FileSpreadsheet,
  FolderOpen,
  HardHat,
  Landmark,
  LayoutDashboard,
  Menu,
  Moon,
  RotateCcw,
  Save,
  Scale,
  Sun,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react';
import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { LandingTab } from './components/tabs/LandingTab';
import { DscrWarning } from './components/DscrWarning';

const DashboardTab = React.lazy(() => import('./components/tabs/DashboardTab').then((m) => ({ default: m.DashboardTab })));
const IntakeTab = React.lazy(() => import('./components/tabs/IntakeTab').then((m) => ({ default: m.IntakeTab })));
const DesignBlueprintsTab = React.lazy(() => import('./components/tabs/DesignBlueprintsTab').then((m) => ({ default: m.DesignBlueprintsTab })));
const EngineeringTab = React.lazy(() => import('./components/tabs/EngineeringTab').then((m) => ({ default: m.EngineeringTab })));
const EstimatingTab = React.lazy(() => import('./components/tabs/EstimatingTab').then((m) => ({ default: m.EstimatingTab })));
const TradesTab = React.lazy(() => import('./components/tabs/TradesTab').then((m) => ({ default: m.TradesTab })));
const FinancingTab = React.lazy(() => import('./components/tabs/FinancingTab').then((m) => ({ default: m.FinancingTab })));
const ConstructionCloseoutTab = React.lazy(() => import('./components/tabs/ConstructionCloseoutTab').then((m) => ({ default: m.ConstructionCloseoutTab })));
const ProjectionTab = React.lazy(() => import('./components/tabs/ProjectionTab').then((m) => ({ default: m.ProjectionTab })));
const ComplianceTab = React.lazy(() => import('./components/tabs/ComplianceTab').then((m) => ({ default: m.ComplianceTab })));
import { HowToModal } from './components/modals/HowToModal';
import { GuidedWalkthroughModal } from './components/modals/GuidedWalkthroughModal';
import {
  createBlankProjectState,
  createInitialProjectState,
  ROLES_DIRECTORY,
  SCENARIO_PRESETS,
} from './data/archetypes';
import { JURISDICTION_LIST } from './data/jurisdictions';
import {
  applyLocalAhjPreset,
  applyStateChangeWithLocalReset,
  clearLocalJurisdiction,
  clampLocalCciAdj,
  clampLocalTaxAdd,
  sanitizeLocationText,
} from './engine/localAhj';
import { ProjectState, RoleId, TabId, UseTypeSlot } from './types/project';
import { loadModule, shouldLoadCalculatorEngine } from './moduleLoading';

const STORAGE_KEY = 'MERIDIAN_AEECDFM_STATE_V1';
const THEME_KEY = 'MERIDIAN_AEECDFM_THEME_V1';

class ModuleLoadBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          This module could not be loaded. Return to another section and try again, or refresh the application.
        </div>
      );
    }
    return this.props.children;
  }
}

interface NavModule {
  id: TabId;
  label: string;
  group: 'Design & Engineering' | 'Cost, Trades & Capital' | 'Field, FM & Codes';
  roles: RoleId[];
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_MODULES: NavModule[] = [
  {
    id: 'dashboard',
    label: '01. Executive Summary',
    group: 'Design & Engineering',
    roles: ['ALL', 'ARCH', 'CIVIL', 'STRUCT', 'MEP', 'EST', 'GC', 'FIN', 'FM', 'CODE'],
    icon: LayoutDashboard,
  },
  {
    id: 'intake',
    label: '02. Program & 10 Use Types',
    group: 'Design & Engineering',
    roles: ['ALL', 'ARCH', 'CIVIL', 'EST', 'FIN', 'CODE'],
    icon: Building2,
  },
  {
    id: 'design',
    label: '03. Design, Civil & Blueprints',
    group: 'Design & Engineering',
    roles: ['ALL', 'ARCH', 'CIVIL', 'CODE'],
    icon: Compass,
  },
  {
    id: 'engineering',
    label: '04. Engineering Systems',
    group: 'Design & Engineering',
    roles: ['ALL', 'CIVIL', 'STRUCT', 'MEP'],
    icon: Calculator,
  },
  {
    id: 'estimating',
    label: '05. Estimating (CSI 01–48)',
    group: 'Cost, Trades & Capital',
    roles: ['ALL', 'EST', 'GC', 'FIN'],
    icon: FileSpreadsheet,
  },
  {
    id: 'trades',
    label: '06. All Trades & Bid Leveling',
    group: 'Cost, Trades & Capital',
    roles: ['ALL', 'EST', 'GC', 'CIVIL', 'STRUCT', 'MEP'],
    icon: Wrench,
  },
  {
    id: 'financing',
    label: '07. Financing & Capital Stack',
    group: 'Cost, Trades & Capital',
    roles: ['ALL', 'FIN', 'EST'],
    icon: Landmark,
  },
  {
    id: 'construction',
    label: '08. Construction & Closeout',
    group: 'Field, FM & Codes',
    roles: ['ALL', 'GC', 'ARCH', 'MEP', 'FM'],
    icon: HardHat,
  },
  {
    id: 'projection',
    label: '09. Maintenance & 2-Yr Model',
    group: 'Field, FM & Codes',
    roles: ['ALL', 'FM', 'FIN'],
    icon: TrendingUp,
  },
  {
    id: 'compliance',
    label: '10. US Regulatory Library',
    group: 'Field, FM & Codes',
    roles: ['ALL', 'CODE', 'ARCH', 'CIVIL', 'STRUCT', 'MEP', 'GC', 'FM'],
    icon: Scale,
  },
];

function normalizeHydratedProjectState(raw: Partial<ProjectState>): ProjectState {
  const base = createInitialProjectState();
  const merged: ProjectState = {
    ...base,
    ...raw,
    countyName: sanitizeLocationText(raw.countyName),
    cityName: sanitizeLocationText(raw.cityName),
    localAhjPresetId: sanitizeLocationText(raw.localAhjPresetId, 48),
    localCciAdjPct: clampLocalCciAdj(raw.localCciAdjPct),
    localTaxAddPct: clampLocalTaxAdd(raw.localTaxAddPct),
    localCodeNote: sanitizeLocationText(raw.localCodeNote, 160),
  };
  if (Array.isArray(raw.useTypes) && raw.useTypes.length > 0) {
    merged.useTypes = base.useTypes.map((fallbackSlot, idx) => {
      const incoming = raw.useTypes?.[idx];
      if (!incoming) return fallbackSlot;
      // Issues/Problems Found: An imported use type that was not in the library was replaced, so the file looked like a valid office or the slot default.
      // Fix/Solution Applied: Keep the imported type string and let the calculator report it as an unknown use type. (Batboy_Supreme)
      const validType =
        typeof incoming.type === 'string' && incoming.type
          ? incoming.type
          : fallbackSlot.type;
      return {
        ...fallbackSlot,
        ...incoming,
        id: idx + 1,
        type: validType,
        customLabel: typeof incoming.customLabel === 'string' ? incoming.customLabel : '',
      };
    });
  }
  return merged;
}

export default function App() {
  const [projectState, setProjectState] = useState<ProjectState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return normalizeHydratedProjectState(JSON.parse(saved));
      }
    } catch {
      // Fallback to deterministic seed state
    }
    return createInitialProjectState();
  });

  const [activeTab, setActiveTab] = useState<TabId>('landing');
  const [showHowToModal, setShowHowToModal] = useState<boolean>(false);
  const [showWalkthroughModal, setShowWalkthroughModal] = useState<boolean>(false);
  const [roleFilter, setRoleFilter] = useState<RoleId>('ALL');
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string>('');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme === 'light') return false;
    } catch {
      // default dark
    }
    return true;
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projectState));
    } catch {
      // Ignore storage quota errors
    }
  }, [projectState]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Issues/Problems Found: Every keystroke recalculated the whole project immediately, and the first screen downloaded every tab and the calculator.
  // Fix/Solution Applied: Debounce recalculation by 150ms, and load the calculator and each tab only when that screen is opened. (Batboy_Supreme)
  const [calcState, setCalcState] = useState(projectState);
  const [engine, setEngine] = useState<typeof import('./engine/calculator') | null>(null);
  const [engineError, setEngineError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setCalcState(projectState), 150);
    return () => window.clearTimeout(timer);
  }, [projectState]);

  // Issues/Problems Found: The calculator engine import ran again on every tab change, even after the engine had loaded.
  // Fix/Solution Applied: Skip the import once the engine is loaded. If a load fails, the engine stays unloaded, so the next tab change tries again and the error notice still shows. (Batboy_Supreme)
  useEffect(() => {
    if (!shouldLoadCalculatorEngine(activeTab, engine != null)) return;
    let cancel = false;
    setEngineError(null);
    void loadModule(
      () => import('./engine/calculator'),
      (mod) => setEngine(mod),
      () => setEngineError('The calculation engine could not be loaded. Check your connection and refresh the application.'),
      () => cancel
    );
    return () => {
      cancel = true;
    };
  }, [activeTab, engine]);

  const model = useMemo(
    () => (engine && activeTab !== 'landing' ? engine.calculateProjectModel(calcState) : null),
    [engine, calcState, activeTab]
  );

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  const handleUpdateState = <K extends keyof ProjectState>(
    key: K,
    value: ProjectState[K]
  ) => {
    setProjectState((prev) => {
      if (key === 'stateCode' && typeof value === 'string') {
        return applyStateChangeWithLocalReset(prev, value);
      }
      return { ...prev, [key]: value };
    });
  };

  const handleApplyLocalPreset = (presetId: string) => {
    setProjectState((prev) => applyLocalAhjPreset(prev, presetId));
  };

  const handleClearLocalJurisdiction = () => {
    setProjectState((prev) => clearLocalJurisdiction(prev));
  };

  const handleUpdateSlot = <K extends keyof UseTypeSlot>(
    slotIndex: number,
    key: K,
    value: UseTypeSlot[K]
  ) => {
    setProjectState((prev) => ({
      ...prev,
      useTypes: prev.useTypes.map((slot, idx) => {
        if (idx !== slotIndex) return slot;
        const updated = { ...slot, [key]: value };
        // Auto-activate slot when user enters a positive Gross Area (SF)
        if (key === 'gsf' && Number(value) > 0 && !slot.active) {
          updated.active = true;
        }
        return updated;
      }),
    }));
  };

  const handleClearAll = () => {
    setProjectState((prev) => createBlankProjectState(prev.stateCode));
    setSelectedPresetKey('BLANK');
    setActiveTab('intake');
    showNotice('Cleared all data. Enter your custom project details below.');
  };

  const handleClearSlots = () => {
    setProjectState((prev) => ({
      ...prev,
      useTypes: prev.useTypes.map((u) => ({
        ...u,
        active: false,
        customLabel: '',
        gsf: 0,
        customCostSF: 0,
        customRevRateSF: 0,
        customOpExSF: 0,
        customMaintSF: 0,
      })),
    }));
    showNotice('Cleared all 10 program slots.');
  };

  const handlePresetChange = (presetKey: string) => {
    setSelectedPresetKey(presetKey);
    if (presetKey === 'BLANK') {
      handleClearAll();
      return;
    }
    const found = SCENARIO_PRESETS.find((p) => p.key === presetKey);
    if (!found) return;
    setProjectState((prev) => found.apply(prev));
    showNotice(`Loaded preset: ${found.label}`);
  };

  const handleExportStandaloneHtml = () => {
    void loadModule(
      () => import('./engine/standaloneExporter'),
      ({ generateStandaloneHtml }) => {
        const html = generateStandaloneHtml(projectState);
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const safeName = projectState.projectName
          .replace(/[^a-zA-Z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '');
        a.download = `${safeName || 'AEECDFM_Project'}_Standalone_Calculator.html`;
        a.click();
        URL.revokeObjectURL(url);
        showNotice('Downloaded standalone offline HTML calculator.');
      },
      () => showNotice('Standalone export could not be loaded. Refresh the application and try again.')
    );
  };

  const handleSaveJson = () => {
    const blob = new Blob([JSON.stringify(projectState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const safeName = projectState.projectName
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    a.download = `${safeName || 'AEECDFM_Project'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotice('Saved project JSON file.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && Array.isArray(parsed.useTypes)) {
          setProjectState(normalizeHydratedProjectState(parsed));
          showNotice(`Loaded project: ${parsed.projectName || file.name}`);
        } else {
          showNotice('Invalid project file schema.');
        }
      } catch {
        showNotice('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    setProjectState(createInitialProjectState());
    setSelectedPresetKey('STADIUM');
    setRoleFilter('ALL');
    showNotice('Reset calculator to baseline Stadium & Entertainment District.');
  };

  const navigateToTab = (tab: TabId) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
  };

  const groups: NavModule['group'][] = [
    'Design & Engineering',
    'Cost, Trades & Capital',
    'Field, FM & Codes',
  ];

  const renderSidebarLinks = () =>
    groups.map((grp) => (
      <div key={grp} className="mb-4">
        <div className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
          {grp}
        </div>
        <div className="space-y-0.5">
          {NAV_MODULES.filter((m) => m.group === grp).map((mod) => {
            const Icon = mod.icon;
            const isActive = activeTab === mod.id;
            const isRoleRelevant =
              roleFilter === 'ALL' || mod.roles.includes(roleFilter);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => navigateToTab(mod.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-md transition-colors text-left whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600 text-white font-semibold'
                    : isRoleRelevant
                      ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                      : 'text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{mod.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    ));

  const costPerSF =
    model && model.totalGSF > 0 ? model.totalDevelopmentCost / model.totalGSF : 0;
  const hardPerSF = model && model.totalGSF > 0 ? model.totalHardCost / model.totalGSF : 0;

  return (
    <div className="h-dvh w-screen overflow-hidden flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar Contract: Single Row, 3 Zones */}
      <header className="h-13 shrink-0 flex items-center justify-between gap-3 md:gap-8 px-3 sm:px-4 lg:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 z-30">
        {/* Zone 1: Single Wordmark (+ Mobile Menu Button on small viewports) */}
        <div className="flex items-center gap-2 shrink-0 min-w-0">
          <button
            type="button"
            aria-label="Open module navigation"
            onClick={() => setMobileNavOpen(true)}
            className="md:hidden p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <a
            href="#landing"
            onClick={(e) => {
              e.preventDefault();
              navigateToTab('landing');
            }}
            className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Meridian AEECDFM
          </a>
        </div>

        {/* Zone 2: 5 Single-Line Navigation Links */}
        <nav
          aria-label="Primary sections"
          className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          {[
            { id: 'landing' as TabId, label: 'Home' },
            { id: 'dashboard' as TabId, label: 'Overview' },
            { id: 'intake' as TabId, label: 'Program' },
            { id: 'estimating' as TabId, label: 'Estimating' },
            { id: 'projection' as TabId, label: '2-Yr Projection' },
            { id: 'compliance' as TabId, label: 'Compliance' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToTab(item.id)}
              className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                activeTab === item.id
                  ? 'border-blue-600 text-slate-900 dark:text-white font-semibold'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowHowToModal(true)}
            className="px-2.5 sm:px-3 py-2 text-xs font-semibold rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span>How To Guide</span>
          </button>
          <button
            type="button"
            onClick={handleExportStandaloneHtml}
            className="px-2.5 sm:px-3.5 py-2 text-xs font-semibold rounded-md bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden">Export HTML</span>
            <span className="hidden sm:inline">Export Standalone HTML</span>
          </button>
        </div>
      </header>

      {/* Workspace Body or Landing Tab */}
      {activeTab === 'landing' ? (
        <LandingTab
          onStartWalkthrough={() => setShowWalkthroughModal(true)}
          onLaunchTool={(t) => navigateToTab(t || 'dashboard')}
        />
      ) : engineError ? (
        <div role="alert" className="flex-1 flex items-center justify-center px-6 text-center text-sm text-red-600 dark:text-red-400">{engineError}</div>
      ) : !model || !engine ? (
        <div className="flex-1 flex items-center justify-center text-sm text-slate-500">Calculating project…</div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside
          aria-label="All calculator modules"
          className="hidden md:flex md:w-64 shrink-0 flex-col justify-between bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-3 overflow-y-auto"
        >
          <div>{renderSidebarLinks()}</div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 px-3 text-[11px] text-slate-500 dark:text-slate-400">
            <div>50 US States · DC · 5 Territories · Local AHJ</div>
            <div className="mt-0.5">40 Use Types · CSI 01–48 · 24-Mo Engine</div>
          </div>
        </aside>

        {/* Mobile Slide-Over Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-black/60"
              aria-hidden="true"
              onClick={() => setMobileNavOpen(false)}
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Calculator Modules"
              className="relative w-72 max-w-[85vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 overflow-y-auto z-10"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                <span className="text-sm font-bold">Calculator Modules</span>
                <button
                  type="button"
                  aria-label="Close module navigation"
                  onClick={() => setMobileNavOpen(false)}
                  className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderSidebarLinks()}
            </div>
          </div>
        )}

        {/* Main Analytical Workspace (Scrolls cleanly inside main so mobile fixed chrome stays <= 7% viewport height) */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <main className="flex-1 overflow-y-auto px-4 lg:px-6 py-4 space-y-5">
            {/* Workspace Toolbar (Presets, State, Role Filter, Clear, Save/Load, Theme) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2.5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 xl:flex xl:items-center gap-2 min-w-0">
                <select
                  aria-label="Load industry scenario preset"
                  value={selectedPresetKey}
                  onChange={(e) => handlePresetChange(e.target.value)}
                  className="w-full xl:w-[205px] px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 truncate"
                >
                  <option value="">Load Industry Preset...</option>
                  <option value="BLANK">Blank Custom Project (Clear All Data)</option>
                  {SCENARIO_PRESETS.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Quick US State or Territory selector"
                  value={projectState.stateCode}
                  onChange={(e) => handleUpdateState('stateCode', e.target.value)}
                  className="w-full xl:w-[165px] px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 truncate"
                >
                  {JURISDICTION_LIST.map((j) => (
                    <option key={j.code} value={j.code}>
                      {j.code} — {j.name} ({j.cci.toFixed(2)}x)
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter view by job role or discipline"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value as RoleId)}
                  className="w-full xl:w-[185px] px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 truncate"
                >
                  {ROLES_DIRECTORY.map((r) => (
                    <option key={r.id} value={r.id}>
                      Role: {r.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-1.5 min-w-0">
                {statusNotice && (
                  <span
                    role="status"
                    className="hidden 2xl:inline text-xs text-emerald-700 dark:text-emerald-400 mr-1 truncate max-w-[220px]"
                  >
                    {statusNotice}
                  </span>
                )}
                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  <button
                    type="button"
                    aria-label="Clear all project data and start blank"
                    onClick={handleClearAll}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveJson}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Load</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                  <button
                    type="button"
                    aria-label="Reset project to default preset"
                    onClick={handleReset}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Demo</span>
                  </button>
                  <button
                    type="button"
                    aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                    onClick={() => setIsDark((prev) => !prev)}
                    className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200"
                  >
                    {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Compact Mobile Module Switcher Bar */}
            <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-1">
              {NAV_MODULES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveTab(m.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 ${
                    activeTab === m.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* 6-Metric Executive KPI Ribbon */}
            <section
              aria-label="Live project key performance indicators"
              className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3"
            >
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Jurisdiction &amp; CCI
                </div>
                <div
                  className="flex items-baseline justify-between gap-1.5 mt-0.5"
                  title={model.localContext.fullLocationLabel}
                >
                  <span className="text-sm font-bold truncate">
                    {model.localContext.cityClean
                      ? `${model.localContext.cityClean}, ${projectState.stateCode}`
                      : model.localContext.countyClean
                        ? `${model.localContext.countyClean}, ${projectState.stateCode}`
                        : `${projectState.stateCode} Statewide`}
                  </span>
                  <span className="text-sm font-bold font-mono tabular-nums shrink-0 text-blue-600 dark:text-blue-400">
                    {model.localContext.effectiveCci.toFixed(2)}x
                  </span>
                </div>
                <div
                  className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5"
                  title={model.localContext.fullLocationLabel}
                >
                  {model.localContext.cityClean && model.localContext.countyClean
                    ? `${model.localContext.countyClean} · `
                    : ''}
                  Labor {model.localContext.effectiveLabor.toFixed(2)}x · Tax{' '}
                  {model.localContext.effectiveTaxPct}%
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Total Program Area
                </div>
                <div className="text-base font-bold font-mono tabular-nums mt-0.5 truncate">
                  {engine.formatArea(model.totalGSF, projectState.measurementSystem)}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {model.activeSlots.length} Active Use Type(s)
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Hard Construction
                </div>
                <div className="text-base font-bold font-mono tabular-nums mt-0.5 truncate">
                  {engine.gatedAmount(model.calculationBlocked, model.blockingErrors, model.totalHardCost, engine.formatCurrencyCompact)}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {model.calculationBlocked ? '—' : `${engine.formatCurrencyFull(hardPerSF)} / SF`}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Total Dev Budget
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-blue-600 dark:text-blue-400 mt-0.5 truncate">
                  {model.calculationBlocked
                    ? model.blockingErrors[0]
                    : engine.formatCurrencyCompact(model.totalDevelopmentCost)}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {model.calculationBlocked ? '—' : `${engine.formatCurrencyFull(costPerSF)} / SF All-In`}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Year-2 Stabilized NOI
                </div>
                <div className="text-base font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400 mt-0.5 truncate">
                  {engine.gatedAmount(model.calculationBlocked, model.blockingErrors, model.year2Summary.noi, engine.formatCurrencyCompact)}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {model.calculationBlocked
                    ? '—'
                    : `Yr-1 ${engine.formatCurrencyCompact(model.year1Summary.noi)} · ${model.stabilizedYieldOnCostPct.toFixed(1)}% YoC`}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  DSCR & Hydrology
                </div>
                <div className="text-base font-bold font-mono tabular-nums mt-0.5 truncate">
                  {model.calculationBlocked || model.year2DSCR == null
                    ? '—'
                    : `${model.year2DSCR.toFixed(2)}x DSCR`}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  Stormwater: {model.peakStormwaterCFS.toFixed(1)} CFS
                </div>
              </div>
            </section>

            <DscrWarning model={model} />

            {model.inputErrors.length > 0 && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 space-y-1"
              >
                {model.inputErrors.map((message) => (
                  <p key={message}>{message}</p>
                ))}
              </div>
            )}

            {/* Active Module View */}
            <ModuleLoadBoundary key={activeTab}>
              <Suspense fallback={<div className="text-sm text-slate-500">Loading module…</div>}>
            <div>
              {activeTab === 'dashboard' && (
                <DashboardTab
                  state={projectState}
                  model={model}
                  onNavigateTab={navigateToTab}
                />
              )}
              {activeTab === 'intake' && (
                <IntakeTab
                  state={projectState}
                  model={model}
                  onUpdateState={handleUpdateState}
                  onUpdateSlot={handleUpdateSlot}
                  onApplyLocalPreset={handleApplyLocalPreset}
                  onClearLocalJurisdiction={handleClearLocalJurisdiction}
                  onClearSlots={handleClearSlots}
                  onClearAll={handleClearAll}
                />
              )}
              {activeTab === 'design' && (
                <DesignBlueprintsTab
                  state={projectState}
                  model={model}
                  onUpdateState={handleUpdateState}
                />
              )}
              {activeTab === 'engineering' && (
                <EngineeringTab
                  state={projectState}
                  model={model}
                  onUpdateState={handleUpdateState}
                />
              )}
              {activeTab === 'estimating' && (
                <EstimatingTab
                  state={projectState}
                  model={model}
                  roleFilter={roleFilter}
                  onUpdateState={handleUpdateState}
                />
              )}
              {activeTab === 'trades' && (
                <TradesTab
                  state={projectState}
                  model={model}
                  roleFilter={roleFilter}
                  onUpdateState={handleUpdateState}
                />
              )}
              {activeTab === 'financing' && (
                <FinancingTab
                  state={projectState}
                  model={model}
                  onUpdateState={handleUpdateState}
                />
              )}
              {activeTab === 'construction' && (
                <ConstructionCloseoutTab
                  state={projectState}
                  model={model}
                  onUpdateState={handleUpdateState}
                />
              )}
              {activeTab === 'projection' && (
                <ProjectionTab
                  state={projectState}
                  model={model}
                  onUpdateState={handleUpdateState}
                />
              )}
              {activeTab === 'compliance' && (
                <ComplianceTab
                  state={projectState}
                  model={model}
                  roleFilter={roleFilter}
                  onUpdateState={handleUpdateState}
                />
              )}
            </div>
              </Suspense>
            </ModuleLoadBoundary>
          </main>
        </div>
      </div>
      )}

      <GuidedWalkthroughModal
        isOpen={showWalkthroughModal}
        onClose={() => setShowWalkthroughModal(false)}
        projectState={projectState}
        onUpdateState={handleUpdateState}
        roleFilter={roleFilter}
        onUpdateRole={setRoleFilter}
        onApplyPreset={(presetKey) => handlePresetChange(presetKey)}
        onCompleteWalkthrough={(targetTab) => {
          setShowWalkthroughModal(false);
          setActiveTab(targetTab);
        }}
      />

      <HowToModal
        isOpen={showHowToModal}
        onClose={() => setShowHowToModal(false)}
        onJumpToTab={navigateToTab}
      />
    </div>
  );
}
