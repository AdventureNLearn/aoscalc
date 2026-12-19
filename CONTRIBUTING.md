# Contributing to AOS Calc

Contributions are welcome, including documentation, usability improvements, carefully sourced regional data, and calculation fixes. Please keep changes focused and explain the evidence and assumptions behind them.

## Before You Start

- For a bug, use the **Bug report** issue form and include enough non-sensitive context to reproduce it.
- For new or corrected cost, jurisdiction, compliance, archetype, or model information, use the **Data or model proposal** form. Include sources and applicability details.
- For a substantial behavior change, especially one affecting formulas, financing, engineering, or compliance, open an issue first to discuss the scope and evidence before investing in implementation.
- Small documentation, presentation, or UI improvements can usually go straight to a pull request.

## Contribution Risk and Evidence

The review effort should match the effect of a change:

- **Documentation, presentation, and UI:** Describe the user-visible change and check the affected screen or documentation. Keep UI-only work free of calculation logic.
- **Static data and archetype updates:** Cite the source, publication or effective date when available, geographic and project applicability, units, and any known limitations. State whether the source permits redistribution. Keep default values framed as editable conceptual baselines, not live pricing.
- **Formulas, financing, engineering, or compliance behavior:** Explain the assumptions, units, and calculation or rule being changed. Cite authoritative references where applicable, add focused regression tests, and include an independent check such as a hand calculation, published worked example, or second source. Identify uncertainty; a passing test alone does not establish professional or code-compliance validity.

If evidence is incomplete or conflicting, describe that plainly rather than presenting an estimate or interpretation as authoritative.

## Engineering Guidelines

1. Keep cost, markup, tax, financing, and engineering calculations in pure TypeScript modules under `src/engine/`, not in React components.
2. Preserve canonical `ProjectState` and `ComputedProjectModel` contracts. Prefer additive, backward-compatible properties over renaming or removing existing keys.
3. Keep one calculation engine for all sectors. Extend the modular tables in `src/data/` rather than duplicating calculator logic.
4. Preserve reconciliation behavior: Division 01 (`d01`) is excluded from the direct-trade subtotal (`d02`–`d40`) because General Conditions is calculated once via `gcConditionsPct`; use `roundCents` for subtotals that must reconcile to the cent.
5. Keep defaults editable and clearly identified as conceptual benchmarks. Do not describe them as live market or vendor pricing.
6. Keep UI edits focused. `IntakeTab.tsx`, `ComplianceTab.tsx`, `DesignBlueprintsTab.tsx`, and `App.tsx` are large files; consider a small extracted component when that makes a focused change clearer.

## Local Checks

Use Node.js 20.19+ or 22.12+. Install dependencies with `npm install --legacy-peer-deps`, then run the checks relevant to the change:

```bash
npm test
npm run lint
npm run build
```

For UI changes, also run `npm run dev` and check the affected flow in a browser. If a check cannot be run, say which one and why in the pull request.

## Pull Requests

- Keep each pull request focused and summarize the problem, change, and any user-visible effect.
- For data changes, provide source links, dates, units, applicability, redistribution terms, and uncertainty.
- For calculation, financing, engineering, or compliance changes, include the independent validation and regression tests described above.
- Report the checks you ran and their results. Update `llms.txt` and `public/llms.txt` if `ProjectState`, `ComputedProjectModel`, or the markup waterfall changes.
- Confirm that the change contains no secrets, `.env` files, private customer or project information, personal details, or proprietary/non-redistributable rate sheets. Use synthetic examples when reproduction details are needed.

## Privacy

Do not include credentials, personal information, private project documents or inputs, customer data, or non-redistributable source material in issues, pull requests, tests, or commits. Redact or replace real project details with synthetic values. The `.env.example` file is safe to share; local `.env` files are not.

Contributions are reviewed on their merits; submitting a pull request does not guarantee that it will be merged.
