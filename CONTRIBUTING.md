```markdown
# Contributing to AOS Calc (`AdventureNLearn/aoscals`)

Contributions are welcome—especially US regional cost/AHJ data, additional facility archetypes, compliance cross-references, bug reports, and engine test cases.

## Core Engineering Rules
1. **Keep Math in `src/engine/`:** All cost, markup, tax, financing, and engineering calculations belong in pure TypeScript modules under `src/engine/`. Do not place calculation logic inside React UI components.
2. **Preserve Canonical Contracts:** Do not rename or break existing keys in `ProjectState` (`src/types/project.ts`) or `ComputedProjectModel` (`src/engine/calculator.ts`). Add new fields as additive, backward-compatible properties.
3. **One Engine, Modular Data:** Extend sectors/archetypes in `src/data/archetypes.ts`, jurisdictions in `src/data/jurisdictions.ts`, AHJ profiles in `src/data/localAhjProfiles.ts`, and code standards in `src/data/complianceLibrary.ts`. Do not duplicate calculator logic per sector.
4. **No Silent Rounding Drift or Double-Counts:**
   - Division 01 (`d01`) is excluded from `directTradeSubtotal` (`d02`–`d40` normalize to 100%) because General Conditions is calculated once via `gcConditionsPct`.
   - Use `roundCents` on subtotals so displayed tables reconcile to the exact cent.
5. **Data Honesty:** Never label default numbers as live market or vendor pricing. Keep all defaults editable and framed as baseline conceptual benchmarks.
6. **Keep UI Edits Scoped:** `IntakeTab.tsx`, `ComplianceTab.tsx`, `DesignBlueprintsTab.tsx`, and `App.tsx` are large files—prefer small, focused diffs or extracted subcomponents.

## Pull Request Checklist
- [ ] Engine or AHJ changes include unit/regression tests in `src/engine/calculator.test.ts`.
- [ ] All tests, TypeScript compilation, and linting pass cleanly.
- [ ] No API keys, `.env` files, personal details, local paths, or proprietary rate sheets are included.
- [ ] Update `llms.txt` (and `public/llms.txt`) if `ProjectState`, `ComputedProjectModel`, or the markup waterfall changes.

## Opening an Issue
Include the active sector/archetype, state/AHJ selection, relevant inputs, expected math, and actual output so issues can be turned directly into regression tests.
