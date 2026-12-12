import React, { useState } from 'react';
import {
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Compass,
  FileSpreadsheet,
  HardHat,
  Landmark,
  LayoutDashboard,
  Scale,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react';

interface HowToModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToTab: (tab: any) => void;
}

export const HowToModal: React.FC<HowToModalProps> = ({ isOpen, onClose, onJumpToTab }) => {
  const [activeSection, setActiveSection] = useState<string>('overview');

  if (!isOpen) return null;

  const sections = [
    { id: 'overview', title: '01. Platform Overview', icon: BookOpen },
    { id: 'jurisdiction', title: '02. State & Local AHJ Setup', icon: Building2 },
    { id: 'program', title: '03. Program & 40 Use Types', icon: LayoutDashboard },
    { id: 'estimating', title: '04. CSI 01–48 Estimating & Trades', icon: FileSpreadsheet },
    { id: 'financing', title: '05. Financing & Capital Stack', icon: Landmark },
    { id: 'compliance', title: '06. US Regulatory Library', icon: Scale },
    { id: 'export', title: '07. HTML & JSON Export', icon: TrendingUp },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
              ?
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Meridian AEECDFM Master Walkthrough &amp; User Guide
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Comprehensive professional guide for conception through turnover and 2-year operations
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

        {/* Content Body */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* Sidebar Menu */}
          <div className="w-full md:w-64 bg-slate-50 dark:bg-slate-950/50 border-r border-slate-200 dark:border-slate-800 p-3 space-y-1 overflow-y-auto shrink-0">
            {sections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium rounded-lg transition-colors text-left ${
                    isActive
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{sec.title}</span>
                </button>
              );
            })}
          </div>

          {/* Main Guide View */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6 text-sm text-slate-700 dark:text-slate-300">
            {activeSection === 'overview' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Welcome to Meridian AEECDFM Enterprise Platform
                </h3>
                <p>
                  Meridian AEECDFM is a production-grade, multi-disciplinary estimating and engineering calculator designed for US architects, structural/civil/MEP engineers, general contractors, developers, and facility directors.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">56 US Jurisdictions</div>
                    <p className="text-xs text-slate-500">All 50 states, DC, and 5 US territories with regional cost indexes, prevailing wages, and climate/wind data.</p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">40 Inclusive Use Types</div>
                    <p className="text-xs text-slate-500">From commercial office and multifamily housing to data centers, tenant improvements, and heavy civil infrastructure.</p>
                  </div>
                </div>
                <div className="pt-3 flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToTab('dashboard');
                    }}
                    className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-xs flex items-center gap-1.5"
                  >
                    <span>Launch Executive Summary</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'jurisdiction' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  State &amp; Local AHJ Jurisdiction Setup
                </h3>
                <p>
                  Every US location has distinct wind speeds, seismic requirements, plumbing codes, and cost multipliers. Meridian features an intelligent local AHJ engine:
                </p>
                <ul className="list-disc pl-5 space-y-2 text-xs">
                  <li>
                    <strong className="text-slate-900 dark:text-slate-100">State Selector:</strong> Instantly scales statewide labor indices, building code editions (IBC 2021/2024, FBC 8th Ed, CA Title 24), and sales tax bases.
                  </li>
                  <li>
                    <strong className="text-slate-900 dark:text-slate-100">Local AHJ Presets &amp; Custom Entry:</strong> Choose from curated metro profiles (e.g., Miami-Dade HVHZ, NYC, Chicago, Los Angeles) or type any county/parish and city.
                  </li>
                  <li>
                    <strong className="text-slate-900 dark:text-slate-100">Local Cost &amp; Tax Diffs:</strong> Fine-tune local cost/labor adjustments (%) and sales tax adders (%) without breaking statewide baselines.
                  </li>
                </ul>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToTab('intake');
                    }}
                    className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors text-xs flex items-center gap-1.5"
                  >
                    <span>Configure Program &amp; Jurisdiction</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'program' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Configuring Program &amp; Up to 10 Use Types
                </h3>
                <p>
                  Instead of single-building limitations, Meridian supports up to 10 active building or infrastructure program scopes simultaneously.
                </p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Choose from 40 archetypes spanning 8 sectors (Residential, Commercial &amp; TI, Retail/Auto/Hotel, Healthcare, Science/Industrial/Ag, Civic &amp; Education, Transit &amp; Aviation, Heavy Civil).</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Customize GSF, unit count, absorption schedules, revenue rates ($/SF/Yr), OpEx, and maintenance reserves per wing.</span>
                  </div>
                </div>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToTab('intake');
                    }}
                    className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors text-xs flex items-center gap-1.5"
                  >
                    <span>Open Program Builder</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'estimating' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  CSI 01–48 Estimating &amp; Bid Leveling
                </h3>
                <p>
                  The calculation engine uses deterministic CSI MasterFormat breakdowns multiplied by regional cost indexes, labor burden (default 38%), general conditions, contingencies, and markup waterfalls.
                </p>
                <p className="text-xs text-slate-500">
                  Tab 06 (Bid Leveling) allows estimators to compare subcontractor bids across trade packages, evaluate exclusions, and level alternates.
                </p>
                <div className="pt-3 flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToTab('estimating');
                    }}
                    className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors text-xs flex items-center gap-1.5"
                  >
                    <span>Open CSI Estimator</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'financing' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Financing, Capital Stack &amp; 24-Month Projections
                </h3>
                <p>
                  Model commercial construction loans vs. municipal bond financing, senior debt percentages, interest rates, origination fees, DSCR, and permanent financing amortization.
                </p>
                <p className="text-xs text-slate-500">
                  Tab 09 models the 24-month operational projection, occupancy lease-up ramps, Year-2 revenue and OpEx escalation, and post-warranty maintenance reserves.
                </p>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToTab('financing');
                    }}
                    className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors text-xs flex items-center gap-1.5"
                  >
                    <span>Open Financing &amp; Capital Stack</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'compliance' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  US Regulatory Library &amp; Blueprint Audits
                </h3>
                <p>
                  Tab 10 provides an exhaustive regulatory library with 15 primary domains and dynamic state-aware sub-categories (covering FBC 8th Ed, CA Title 24, NYC Local Law 97, IBC, IECC, NFPA, OSHA, EPA NPDES).
                </p>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToTab('compliance');
                    }}
                    className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white font-semibold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors text-xs flex items-center gap-1.5"
                  >
                    <span>Open US Regulatory Library</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeSection === 'export' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Standalone HTML &amp; JSON Export
                </h3>
                <p>
                  At any time, click <strong className="text-slate-900 dark:text-slate-100">&quot;Export Standalone HTML&quot;</strong> in the top header to download a 100% self-contained, interactive HTML file containing the entire application code, current project state, and datasets. You can email or run it offline without a server.
                </p>
                <p className="text-xs text-slate-500">
                  You can also save and load project JSON files using the toolbar buttons.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
          <span className="text-xs text-slate-500">
            Meridian AEECDFM Enterprise v2.0 · Q1 2026 US Baseline Benchmarks
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-xs"
          >
            Got It, Let&apos;s Go
          </button>
        </div>
      </div>
    </div>
  );
};
