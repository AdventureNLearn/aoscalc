# AOS Calc — US Construction Estimating & Engineering Calculator

A deterministic, multi-sector US construction estimating, conceptual engineering, compliance, and development pro-forma web application built with React, TypeScript, and Vite.

- **Repository:** https://github.com/AdventureNLearn/aoscalc
- **Live App (GitHub Pages):** https://adventurenlearn.github.io/aoscalc/
- **Live App (AI Studio):** https://aoscalc.ai.studio
- **Live App (Grok Build):** https://aoscalc.grok.me
- **Agent / Workflow Index:** [`llms.txt`](./llms.txt)
- **Product Roadmap:** [`docs/LOOKING_AHEAD.md`](./docs/LOOKING_AHEAD.md)

## What It Does

AOS Calc runs a single pure TypeScript calculation engine (`src/engine/calculator.ts`) across **8 US construction sectors**, **39 facility archetypes**, **23 CSI MasterFormat divisions**, and **56 US jurisdictions + local AHJ profiles**:

- **Multi-Use Programming & Cost Estimating:** Mix multiple facility archetypes in one project, tune per-division CSI multipliers, and apply state/local CCI + labor factors.
- **Transparent Markup Waterfall:** Separates Direct Trade Costs (`d02`–`d40`), Division 01 General Conditions (`gcConditionsPct`), compounding GC Fee and Insurance/Bonding, weighted-material Sales Tax (with Public Bond tax exemption), Contingencies, Escalation, Approved Change Orders, and A&E / Soft Costs—reconciled to the exact cent.
- **Conceptual Engineering & Civil Sizing:** Egress, ADA parking, stormwater runoff/detention (NPDES), irrigation, below-grade excavation/concrete (`storiesBelow`), structural steel/rebar, MEP loads, fire flow, and civil-only zero guards when building GSF is `0`.
- **Trades & Buyout Tracking:** Labor/material/equipment splits and non-destructive awarded subcontractor buyout variance against conceptual budgets.
- **Financing, 24-Month Pro Forma & Closeout:** S-curve construction draw schedules (Private Loan + Mezzanine or Public Bond), CapEx reserves, 24-month operating projections, compliance cross-referencing, punchlist-blended turnover readiness, and standalone HTML report exports.

Calculations and default values are conceptual planning aids, not bids, construction documents, professional engineering opinions, or determinations of code compliance. Defaults are editable baselines, not live market or vendor pricing.

## Architecture

- `src/engine/calculator.ts` — Pure, deterministic estimating, engineering, financing, and pro-forma engine (`calculateProjectModel(state)`).
- `src/engine/calculator.test.ts` — Automated unit and regression test suite.
- `src/engine/complianceCrossRef.ts` — State, local AHJ, and archetype compliance cross-referencing.
- `src/engine/localAhj.ts` — Local AHJ multiplier and tax resolver.
- `src/engine/standaloneExporter.ts` — Self-contained HTML report exporter with active assumptions and disclaimers.
- `src/data/` — Modular tables (`archetypes.ts`, `jurisdictions.ts`, `localAhjProfiles.ts`, `complianceLibrary.ts`).
- `src/types/project.ts` — Canonical `ProjectState` and domain type definitions.
- `src/components/tabs/` — 11 lifecycle workflow tabs.

## Local Development

Use Node.js 20.19+ or 22.12+. From a terminal:

```bash
git clone https://github.com/AdventureNLearn/aoscalc.git
cd aoscalc
npm install --legacy-peer-deps
npm run dev
```

The local Vite server prints its address when it starts. To check changes:

```bash
npm test
npm run lint
npm run build
```

## Contributing

Contributions and carefully sourced corrections are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the workflow, evidence expectations, and privacy guidance. Use the issue forms for bug reports or sourced data/model proposals, and include the relevant evidence with pull requests.
