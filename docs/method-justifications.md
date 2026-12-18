Justification for each method change in PR #1, recomputed on current main

You asked me to document and justify each material calculation change, with before and after examples and regression coverage. The figures in my earlier note came from before your PR #4, #10 and #11, so I recomputed all of them on current main (0b6be65).

How did I get the figures? All examples use the default sample project the calculator opens with, the Stadium and Entertainment District baseline. It is the project from your review: on the old main code (6f681a0) it gives a total development cost of $922,051,568.20, and on the PR #1 head (72867a0) it gives $933,349,164.62, matching your comparison. On current main it gives $927,185,412.93. For each change I put only that one method back to the old behavior in a scratch copy of current main, kept everything else as it is now, and ran the sample project both ways. Every figure below comes from those runs.

1. Escalation compounded to the construction midpoint

What did the old code do? It took the escalation rate as a flat percent of the construction cost, no matter how long the job ran. A 6 month job and a 48 month job got the same allowance.

Why was that limited? Construction money is spent across the schedule, so cost growth depends on how long the job runs. A flat percent understates escalation on long jobs and overstates it on short ones.

What does the new method do? It compounds the annual rate to the midpoint of the schedule. The sample project runs 30 months, so the midpoint is 15 months, or 1.25 years. At 3.8% a year that gives 4.77% instead of 3.8%. Approved change order days are added to the schedule at 30 days a month, so they move the midpoint. They also set the construction draw length. On the sample project they do not change the 30 month schedule.

What's the assumption? Spending is roughly centered on the midpoint of the schedule. A job whose spending is heavily front loaded or back loaded would need different weighting.

Before and after on the sample project, with everything else at current main:
Escalation allowance: $22,930,075.45 before, $28,797,469.31 after, a difference of $5,867,393.86.
Cost before financing: $863,989,345.87 before, $870,625,790.77 after, a difference of $6,636,444.90, because the higher hard cost also raises the fees and soft costs that are figured on it.
Total development cost: up $7,075,558.71 with the old debt sizing in place, or $7,067,577.15 with the current debt sizing in place (see the note on order after paragraph 2).
Senior and mezzanine commitments rise with total cost, from $570,473,058.18 to $574,854,956.02 and from $119,615,318.65 to $120,534,103.68.
Year 2 DSCR moves from 1.1520 to 1.1432 and yield on cost from 6.7694% to 6.7178%, because the same income now covers a larger cost and loan.

What covers it in the tests? The test **escalation compounds to the construction midpoint instead of a flat percent** checks that a longer job gets a larger allowance. A new test, **default project pins the documented method figures for each PR #1 calculation change**, pins the sample project allowance at $28,797,469.31 and the effective rate at the compounded figure. With the old flat method put back, both tests fail.

2. Debt sized on total development cost

What did the old code do? It sized the senior and mezzanine loans on cost before financing, then added construction interest and loan fees on top. Equity covered whatever was left. So a 62% senior entry ended up as a smaller share of the full project cost. On current main with only the old sizing put back, the senior loan is $539,787,990.28 against a total cost of $928,232,513.38, which is 58.15% instead of 62%. On the old main code itself the figure was 58.10%. That is the source of the about 58% in my earlier note.

Why was that limited? Interest and fees are project costs, and the loan amounts and the financing costs depend on each other. Sizing on cost before financing quietly shifts part of the entered loan percentage onto equity.

What does the method do now? Your PR #4 and #10 refined this, and I describe it here as it works now. The senior, mezzanine and equity commitments are set as percentages of total development cost. Total development cost is cost before financing plus closing costs plus capitalized interest, and it is solved by repeating the calculation until it settles to the cent. If the solve settles into a one cent back and forth from rounding, that cent goes to the sponsor equity commitment. Closing costs are paid at close through the same equity, then mezzanine or grant, then senior order. Interest each month is charged on the opening balance and added to the loan at month end, so a draw starts earning interest the following month. The monthly construction draws add up to the cost before financing, not to total cost, because capitalized interest is added to the loan balance rather than drawn as cash. The fee rates and fee bases are now separate settings, from your PR #10.

What's the assumption? The lender funds interest and fees within the stated loan to cost. If a lender caps the loan on cost before financing, the old basis would be the right one, and that could become a setting.

Before and after on the sample project, with everything else at current main:
Senior commitment: $539,787,990.28 (58.15% of total cost) before, $574,854,956.02 (62.00%) after.
Mezzanine commitment: $113,181,352.80 before, $120,534,103.68 after. Senior and mezzanine together go from 70.35% to 75.00% of total cost.
Sponsor equity: $275,263,170.30 before, $231,796,353.23 after.
Capitalized construction interest: $52,208,842.71 before, $50,811,072.60 after.
Closing costs: $5,397,879.90 before, $5,748,549.56 after.
Total development cost: $928,232,513.38 before, $927,185,412.93 after, $1,047,100.45 lower. It goes down because the equity share is now taken on the full cost, so equity covers more of the early draws and less loan balance builds interest.
Annual permanent debt service: $55,299,538.32 before, $54,483,704.40 after. It is based on the loan balance at the end of construction including capitalized interest, and that balance comes out lower.
Year 2 DSCR: 1.1263 before, 1.1432 after. Year 1 DSCR: 0.9884 before, 1.0032 after. Yield on cost: 6.7102% before, 6.7178% after.

One thing to be aware of. Under this method the 62% applies to the senior commitment. On the sample project the senior balance at the end of construction, including capitalized interest, is $554,203,687.44, which is 59.77% of total cost. The commitment is sized on a total that includes interest, but the interest is added to the balance month by month rather than drawn.

Does the order matter? Escalation and debt sizing affect each other, because escalation raises the cost the loans are sized on. With escalation first and then debt sizing, which is the order your review used, escalation adds $7,075,558.71 and debt sizing takes off $1,047,100.45. With debt sizing first, debt sizing takes off $1,039,118.89 and escalation adds $7,067,577.15. In both orders the combined change is $6,028,458.26, from $921,156,954.67 with both old methods to $927,185,412.93 now. Your review figures of $7,082,430.53 and $4,215,165.89 were measured on the PR #1 code. They no longer apply because your PR #4 changed the interest method.

What covers it in the tests? The test **capital stack sources equal uses for 1000 seeded inputs**, the test **standalone export uses the live calculator and cent-rounded lines tie to totals**, which checks that the senior loan equals the entered percentage of total cost, and your three financing golden fixtures cover this. The new sample project test pins the commitments and total cost above, and checks that the senior loan is not the entered percentage of cost before financing. With the old sizing put back, five tests fail.

3. Capital reserve below NOI

What did the old code do? It subtracted the capital replacement reserve inside NOI, together with operating expenses and maintenance.

Why did I change it? The reserve sets money aside for future replacement of building systems, not for running the building day to day. So I treated NOI as income after operating expenses and maintenance, and took the reserve out below NOI, together with debt service. This is a judgment call, and conventions differ on where the reserve goes. If your convention keeps the reserve above NOI, it should go back.

What's the assumption? NOI here means operating income before capital items, so the reserve is treated as a capital item.

Before and after on the sample project, with everything else at current main:
Year 1 NOI: $47,791,256.34 before, $54,657,641.38 after.
Year 2 NOI: $55,419,617.96 before, $62,286,003.00 after, a difference of $6,866,385.04, which is the year 2 reserve.
Yield on cost: 5.9772% before, 6.7178% after.
Year 2 DSCR: 1.0172 before, 1.1432 after. Year 1 DSCR: 0.8772 before, 1.0032 after.
Exit value at the 2% sale cost: $905,187,093.35 before, $1,017,338,049.00 after, a difference of $112,150,955.65.
Net cash flow, total development cost and breakeven do not change, because the reserve is still deducted. It just moves from above NOI to below it.

What covers it in the tests? The test **capital reserve sits below NOI and sale cost is deducted from exit value** and the new sample project test, which pins year 2 NOI, the reserve, yield on cost and year 2 DSCR. Your change in 95db59b had reduced the year 2 DSCR and yield on cost checks in the default project test to finite number checks. The new test pins them again at the current values. With the old placement put back, four tests fail.

4. Exit sale cost

What did the old code do? It valued the property at the gross cap rate value, year 2 NOI divided by the cap rate, with nothing taken off for selling.

Why was that limited? Selling a property costs money: brokerage, transfer taxes, legal and closing costs. The gross value overstates what an owner keeps at sale.

What does the new method do? The exit value is the cap rate value less a sale cost percentage. New projects start at 2%, which can be edited, and input validation checks that it is between 0 and 15%. The 2% is my placeholder, not a sourced market figure.

On the sale cost for projects saved before the field existed, there are reasonable cases for both 2% and 0%:
Why 2%: selling a property is never free, 2% is the same placeholder new projects start with, and using it for old projects keeps old and new projects consistent with each other.
Why 0%: before this field existed the calculator had no sale cost at all, so 0% reproduces exactly what an old saved project showed when it was saved. A user reopening it sees the same exit value as before.

What did I change? A saved or imported project that has no sale cost field now uses 0%, in the calculator, in input validation, and when the app loads a saved or imported project. New projects still start at 2%. The value lives in one shared setting so the three places cannot drift apart. The comment and test name that called 2% the historical value are corrected, because the old code had no sale cost. One limit: a project that was opened in the app after PR #1 was merged has already been saved back to the browser with the 2% field, and it keeps 2%. The app saves the whole project after loading it, so those saved projects cannot be told apart from new ones. Project files saved to disk before PR #1 still have no sale cost field and load at 0%.

Before and after on the sample project, with everything else at current main:
Exit value with no sale cost: $1,038,100,050.00. Exit value at 2%: $1,017,338,049.00. The difference is $20,762,001.00.
Nothing else changes: NOI, cash flow, DSCR, yield on cost and total cost are the same.

What covers it in the tests? The test **capital reserve sits below NOI and sale cost is deducted from exit value** checks the 2% default and its deduction. The test from your PR #11 is updated and renamed **legacy project payloads without exit sale cost use the legacy 0% sale cost**. It checks that an old project gets no sale cost error, matches a project set to 0%, and differs from a new project. A new test, **a legacy payload without exit sale cost reproduces the exit value with no sale cost deducted**, checks the old project value against the gross cap rate value, $1,038,100,050.00, and the new project value at 2%, $1,017,338,049.00. A new test, **project hydration loads a legacy project without exit sale cost at 0% and keeps 2% for a new project**, checks the loading path itself. It moves the loading function out of App.tsx into its own module, src/engine/projectHydration.ts, without changing what it does, and checks that a saved or imported project with no sale cost field loads at 0%, that a new project keeps 2%, and that a saved project that already has a sale cost keeps the value it has.

5. Breakeven on cumulative cash flow

What did the old code do? Breakeven was the first month in which that month's cash flow was zero or positive, even if earlier months' losses had not been made up.

Why was that limited? A project with one positive month can still be well behind overall. Breakeven usually means the point where the project has recovered its earlier shortfalls.

What does the new method do? Breakeven is the first month in which cumulative cash flow reaches zero or better. If that does not happen within the 24 month projection, there is no breakeven month, and the app shows Post-M24.

What's the assumption? Breakeven means recovering all earlier operating shortfalls within the projection, not one good month.

Before and after on the sample project, with everything else at current main:
Old metric: month 13, the first month with cash flow of zero or better.
New metric: not reached within 24 months. Cumulative cash flow at month 24 is negative $5,756,534.50.
No other figure changes.

The label in the app still just says Breakeven. It should either say that it is cumulative or keep the old metric under its own name. I have not changed the label in this piece.

What covers it in the tests? The test **breakeven is the first month cumulative cash flow turns non-negative** uses a project where the two metrics land in different months. The new sample project test checks that breakeven is not reached and that month 13 is the first month of zero or better cash flow. With the old metric put back, three tests fail.

What else is in this change? Both llms.txt files are updated with the same text, as CONTRIBUTING.md asks. They cover the escalation midpoint method, debt sizing on total cost as your current method works, the reserve below NOI, the exit sale cost and legacy 0%, cumulative breakeven, and the twelve fields that can now be empty (number or null), with a compatibility note. With these changes the typecheck passes, all 52 tests pass, and the production build completes.

Batboy_Supreme
