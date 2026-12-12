import React from 'react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronRight,
  Compass,
  FileSpreadsheet,
  HardHat,
  Landmark,
  LayoutDashboard,
  Play,
  Scale,
  ShieldCheck,
  TrendingUp,
  Wrench,
  Zap,
} from 'lucide-react';
import { TabId } from '../../types/project';

interface LandingTabProps {
  onStartWalkthrough: () => void;
  onLaunchTool: (tab?: TabId) => void;
}

export const LandingTab: React.FC<LandingTabProps> = ({ onStartWalkthrough, onLaunchTool }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 px-4 sm:px-8 py-10">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Hero Banner Section */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 shadow-sm text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Meridian AEECDFM Enterprise Platform · Q1 2026 US Baseline</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
              Master Architectural, Engineering &amp; Estimating Calculator
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Professional-grade lifecycle calculator covering Architecture, Civil/Structural/MEP Engineering, CSI 01–48 Estimating, Bid Leveling, Financing, Construction Closeout, Maintenance, and US Regulatory Compliance across all 56 jurisdictions and 40 building use types.
            </p>

            {/* The Choice: Walkthrough vs Straight to Tool */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                type="button"
                onClick={onStartWalkthrough}
                className="w-full sm:w-auto px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm group"
              >
                <BookOpen className="w-4 h-4" />
                <span>Start Guided Walkthrough &amp; Guide</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => onLaunchTool('dashboard')}
                className="w-full sm:w-auto px-6 py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm group"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Launch Directly into Calculator</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Module Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Explore Core Calculator Modules
            </h2>
            <button
              type="button"
              onClick={() => onLaunchTool('intake')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
            >
              <span>Go to Program Setup</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              onClick={() => onLaunchTool('dashboard')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-500 cursor-pointer transition-all shadow-sm group"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors">
                Executive Summary
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Real-time financial KPIs, hard costs, NOI, DSCR, and lifecycle delivery gates.
              </p>
            </div>

            <div
              onClick={() => onLaunchTool('intake')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-500 cursor-pointer transition-all shadow-sm group"
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <Building2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors">
                Program &amp; 40 Use Types
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Configure up to 10 active building or infrastructure scopes across 8 sectors.
              </p>
            </div>

            <div
              onClick={() => onLaunchTool('estimating')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-500 cursor-pointer transition-all shadow-sm group"
            >
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors">
                CSI 01–48 Estimating
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Detailed Material, Labor, Equipment, and Subcontractor rate breakdowns and markups.
              </p>
            </div>

            <div
              onClick={() => onLaunchTool('compliance')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:border-blue-500 cursor-pointer transition-all shadow-sm group"
            >
              <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 transition-colors">
                US Regulatory Library
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                56 state code editions, FBC, CA Title 24, NYC local laws, and OSHA standards.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Highlights Footer Banner */}
        <div className="bg-slate-900 text-white rounded-2xl p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="text-blue-400 font-bold text-sm">56 US Jurisdictions</div>
            <p className="text-xs text-slate-300">
              Instantly adapt regional cost indexes, prevailing wages, climate zones, wind loads, and tax bases across all 50 states, DC, and territories.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-emerald-400 font-bold text-sm">Exact Penny Reconciliation</div>
            <p className="text-xs text-slate-300">
              Deterministic calculation engine ensures line totals, markups, division subtotals, and grand totals reconcile to the exact cent without LLM errors.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-indigo-400 font-bold text-sm">1-Click Offline Export</div>
            <p className="text-xs text-slate-300">
              Export a 100% self-contained standalone HTML file embedding your entire project state and datasets for offline review and client presentations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
