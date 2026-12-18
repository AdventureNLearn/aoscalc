import React from 'react';
import { ComputedProjectModel } from '../engine/calculator';

export const DscrWarning: React.FC<{ model: ComputedProjectModel }> = ({ model }) => {
  if (model.calculationBlocked) return null;
  const annual = model.annualPermanentDebtService;
  if (annual == null || annual <= 0) return null;
  // Issues/Problems Found: Year 1 DSCR was calculated here in the component instead of in the engine.
  // Fix/Solution Applied: Read year1DSCR from the model. (Batboy_Supreme)
  const year1 = model.year1DSCR ?? 0;
  const year2 = model.year2DSCR;
  const low1 = year1 < 1;
  const low2 = year2 != null && year2 < 1;
  if (!low1 && !low2) return null;
  // Issues/Problems Found: A year whose debt service coverage is below 1.0 was shown with no warning.
  // Fix/Solution Applied: Show a non-blocking warning when year-1 or year-2 DSCR is below 1.0. The ratio itself is unchanged. (Batboy_Supreme)
  return (
    <div
      role="status"
      className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200"
    >
      Debt service coverage is below 1.0
      {low1 ? ` (year 1 ${year1.toFixed(2)}x)` : ''}
      {low2 ? ` (year 2 ${year2.toFixed(2)}x)` : ''}.
    </div>
  );
};
