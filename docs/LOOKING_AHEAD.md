# AOS Calc — Looking Ahead

**Purpose:** Keep the two-person team aligned on the next highest-value work, the evidence needed to trust the tool, and the conditions for expanding its use.

**Update cadence:** Review once each week. Update the current week, close completed goals with evidence, record decisions and risks, and add the next week. Keep dated weekly entries so priorities and decisions remain traceable.

**Product posture:** AOS Calc is a conceptual planning and review tool. Until the relevant assumptions and outputs are independently validated, it is not an authoritative estimate, bid, lender underwriting, tax opinion, permit submittal, or stamped engineering deliverable.

## Current snapshot — week of December 14, 2026

- The application has a single TypeScript calculation engine, an automated calculation test suite, standalone HTML export, and a broad set of construction, financing, projection, and compliance workflows.
- GitHub Actions checks types, tests, and builds. Cloudflare Workers and GitHub Pages both deploy from `main`; GitHub Pages serves the `/aoscalc/` subpath.
- The financing model includes end-of-month construction draws, opening-balance interest capitalization, separate senior and private mezzanine facilities, a public-grant path, closing origination-fee funding, and takeout debt service on ending balances.
- The current engine tests are useful evidence of implementation consistency, not independent proof that every benchmark or formula represents industry practice.
- The repository describes built-in pricing and engineering values as editable conceptual baselines. Preserve that distinction in the application, exports, and any public communication.

## Strategic outcomes

1. **Make assumptions inspectable.** Users should be able to identify where a material input comes from, when it was checked, and whether it is measured, sourced, assumed, or user-entered.
2. **Validate the model independently.** Test important calculation outputs against reviewed examples and documented domain decisions, not only against the same implementation.
3. **Protect user trust.** Keep conceptual outputs clearly distinguished from professional advice, binding bids, and approved design or financing documents.
4. **Build release confidence.** Every change should be reproducible, tested, reviewable, and deployable to both hosts from the same commit.
5. **Learn from a controlled pilot.** Gather structured feedback before expanding the product’s claims or intended use.

## Open-contribution strategy

Open contributions can expand geographic and domain coverage, uncover calculation defects, improve usability, and reduce the amount of work that depends on the two core maintainers. The goal is useful, trustworthy participation—not maximizing issue or pull-request counts.

- **Welcome different contribution types:** reproducible bug reports, documentation, accessibility, UX feedback, independent test cases, jurisdiction/AHJ references, archetype proposals, and code.
- **Make the first contribution small:** each implementation task should state its outcome, target area, exclusions, verification steps, and acceptance evidence. Label a few genuinely bounded items as beginner-friendly only after they are ready to take.
- **Match evidence to risk:** ordinary documentation/UI work follows normal review; cost data needs source, date, location, units, scope, and reuse rights; formula, financing, tax, or engineering changes need expected results, independent reference cases, regression tests, and appropriately qualified review where available.
- **Keep proposals distinct from accepted model behavior:** outside and AI-generated contributions are untrusted proposals until checked. Tests and agreement between contributors do not independently establish that an assumption is professionally valid.
- **Preserve public/private boundaries:** publish only the collaboration rules and examples intended for public use. Do not copy private configurations, personal context, credentials, or non-redistributable source material into this repository.
- **Use transparent, proportionate review:** check overlapping work and the base commit, record evidence and material disagreement, and treat “no change recommended” as a valid outcome. Maintainers retain canonical model and release decisions.

**Measure whether the path works:** first-time contributors, time to first useful response, repeat contributions, accepted work by contribution type, independently reviewed reference cases, and regressions found after release. Use the measures to find friction; do not turn contribution volume into a target.

## Four-week outlook

Dates below are proposed planning windows, not commitments. Assign named owners at the weekly review; role labels avoid assuming who is available.

### Week 1 — December 14–20: Establish the evidence baseline

**Goal:** Identify what the tool claims, what it calculates, and which assumptions need external evidence.

- **Product/domain owner:** Inventory major outputs and label each as calculated, benchmarked, user-entered, or illustrative. Identify the outputs that could be mistaken for professional advice.
- **Engineering/QA owner:** Create an assumptions register for construction costs, location/labor factors, tax, escalation, financing, reserves, occupancy, and engineering sizing. Record source, unit, applicable scope, checked date, and confidence—or explicitly mark it “unverified.”
- **Together:** Select a small, representative set of projects for independent hand-checking, including at least one private-loan case and one public-bond/grant case. Prepare the public contribution front door with clear issue categories, a focused data/model proposal path, and a few genuinely bounded starter tasks.

**Done when:** The register covers the key assumptions that drive cost, debt, coverage, and exit value; unverified items are visible; the team has selected reference cases and reviewers; a new contributor can find the contribution process and submit a useful, scoped report.

### Week 2 — December 21–27: Validate financing and core cost logic

**Goal:** Establish independent expected results for the highest-impact financial calculations.

- **Engineering/QA owner:** Add hand-calculated reference tests for debt sizing, closing fee allocation, month-end draw timing, capitalized interest by facility, ending balances, takeout service, and cent-level sources/uses.
- **Product/domain owner:** Obtain review of the financing conventions and reference cases from someone with relevant construction finance or underwriting experience; record disagreements and decisions.
- **Together:** Resolve any discrepancy in writing before changing formulas. Keep public-grant, tax, and fee assumptions distinct rather than using a generic “debt” rule.

**Done when:** Reference cases reconcile to documented expected values, differences have an explanation, and the financing methodology has an acknowledged reviewer or a clearly recorded review limitation.

### Week 3 — December 28–January 3: Improve data quality and user safeguards

**Goal:** Make the limits and provenance of the output hard to miss.

- **Product/domain owner:** Review the wording in the application, dashboard, financing view, and standalone export for conceptual-ROM language and misleading precision.
- **Engineering/QA owner:** Define how benchmark and jurisdiction data changes are reviewed, tested, and dated. Check that project import/export remains backward-compatible and invalid inputs cannot be presented as reliable totals.
- **Together:** Review whether any project data is transmitted, persisted, or exposed on either public host; document the actual behavior and the user-facing privacy statement.

**Done when:** Users can see material assumptions and limitations with the output; data update review steps are documented; privacy and persistence behavior is verified rather than inferred.

### Week 4 — January 4–10: Controlled pilot and release gate

**Goal:** Learn whether the application supports real planning workflows without overstating readiness.

- **Product/domain owner:** Recruit a small number of intended users for non-binding conceptual use. Collect task-based feedback, confusing labels, and missing assumptions—not just feature requests. Invite feedback on whether issue templates and starter tasks are understandable to a first-time contributor.
- **Engineering/QA owner:** Run the full test/type/build checks and verify both deployments from the same `main` commit. Check core routes, browser behavior, accessibility basics, and export consistency.
- **Together:** Decide whether to continue a limited pilot, address blocking defects, or pause expansion. Do not present the tool as a replacement for professional estimating or underwriting without appropriate independent validation.

**Done when:** Pilot findings and unresolved issues are recorded; deployment parity is verified; the team records a go/no-go decision and its rationale.

## Ongoing backlog

Prioritize these after the four-week outcomes, based on evidence and pilot feedback:

- Add a versioned assumptions/data register and display relevant provenance with calculation outputs.
- Add reproducible benchmark fixtures and independently reviewed golden cases for construction, financing, operating projections, and jurisdiction-sensitive calculations.
- Maintain a risk-based regression suite for imports, old project files, invalid values, rounding, export parity, and public-bond/grant behavior.
- Establish accessibility, browser compatibility, performance, dependency/security review, and backup/recovery baselines.
- Keep both hosting paths on the same source commit; test the distinct URL base paths and SPA fallback on every release.
- Decide whether user accounts, shared projects, or managed persistence are actually needed before building them. Do not collect sensitive project data without a clear product need and appropriate safeguards.

## Weekly review template

Copy this section for each new week. Keep the goals small enough for two people to review and complete; name one directly responsible person for each.

### Week of YYYY-MM-DD

**Overall status:** On track / At risk / Blocked

**Product posture:** Conceptual / Controlled pilot / Other (explain)

**Goals**

| Goal | Owner | Acceptance evidence | Status |
|---|---|---|---|
| | | | Not started |
| | | | Not started |
| | | | Not started |

**Completed since last review**

- [Add completed work and evidence.]

**Decisions made**

- [Record decisions and rationale.]

**Risks, blockers, and assumptions still unverified**

- [Record open risks, blockers, and unknowns.]

**Signals to track**

- Critical calculation discrepancies found and resolved:
- Independent reference cases reviewed:
- High-severity defects open:
- Pilot tasks completed / feedback received:
- Deployment parity verified for commit:

**Next week’s top three**

1. [Goal]
2. [Goal]
3. [Goal]

## Decision and risk log

| Date | Decision or risk | Evidence / rationale | Owner | Follow-up |
|---|---|---|---|---|
| 2026-12-14 | Keep the product positioned as conceptual planning until relevant assumptions and outputs receive independent domain review. | Rapid development and automated tests demonstrate working software and internal consistency, not external validity. | Team | Reassess after Week 2 review. |
| 2026-12-14 | Deploy Cloudflare and GitHub Pages from the same `main` source while preserving each host’s URL base. | Both deployment workflows are configured against `main`; verify resulting builds remain functionally equivalent. | Engineering/QA owner | Check parity on each release. |

## Weekly update history

### 2026-12-14 — Initial roadmap

- Set the product posture as conceptual planning and review.
- Prioritized assumption provenance, independent financing validation, user safeguards, then a controlled pilot.
- Added an evidence-first open-contribution strategy that welcomes non-code work while reserving higher review requirements for assumptions and calculations.
- No independent professional review or pilot outcome is claimed yet.
