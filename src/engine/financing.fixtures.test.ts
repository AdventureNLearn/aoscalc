import assert from 'node:assert/strict';
import test from 'node:test';
import { createBlankProjectState } from '../data/archetypes';
import { calculateProjectModel } from './calculator';
import type { ProjectState } from '../types/project';

function fixtureBase(): ProjectState {
  const state = createBlankProjectState('DE');
  state.projectName = 'Financing Golden Fixture';
  state.markupBasisMode = 'SIMPLE_DIRECT';
  state.useTypes[0] = {
    ...state.useTypes[0],
    active: true,
    type: 'Commercial_Office',
    gsf: 80_000,
    customCostSF: 100,
  };
  // The engine's cent-rounded CSI division aggregation produces $8,340,799.98 in direct cost; the two-cent land adjustment makes the controlled pre-financing basis exactly $10,000,000.00.
  state.landCost = 1_659_200.02;
  state.ffeCost = 0;
  state.operatingReserve = 0;
  state.localCciAdjPct = 0;
  state.localTaxAddPct = 0;
  state.gcConditionsPct = 0;
  state.gcFeePct = 0;
  state.insuranceBondPct = 0;
  state.designContingencyPct = 0;
  state.constContingencyPct = 0;
  state.ownerContingencyPct = 0;
  state.escalationPct = 0;
  state.aeFeePct = 0;
  state.permitsInspectionPct = 0;
  state.developerFeePct = 0;
  state.changeOrders = [];
  state.csiUserMultipliers = {};
  return state;
}

function assertMoney(actual: number | null, expectedCents: number, label: string): void {
  assert.notEqual(actual, null, label + ' must be calculated');
  assert.equal(Math.round((actual as number) * 100), expectedCents, label);
}

function assertCommonReconciliation(model: ReturnType<typeof calculateProjectModel>): void {
  assert.equal(model.calculationBlocked, false, model.inputErrors.join('; '));
  assertMoney(model.preFinanceCost, 1_000_000_000, 'pre-financing cost');
  assertMoney(
    model.drawSchedule.reduce((sum, row) => sum + row.monthlyDraw, 0),
    1_000_000_000,
    'construction draw total'
  );
  assertMoney(
    model.constructionInterestReserve,
    Math.round((model.seniorCapitalizedInterest + model.mezzCapitalizedInterest) * 100),
    'capitalized interest reconciliation'
  );
  assertMoney(
    model.totalDevelopmentCost,
    Math.round((model.preFinanceCost + model.originationFees + model.constructionInterestReserve) * 100),
    'total development cost reconciliation'
  );
  assertMoney(
    model.seniorDebtAmount + model.mezzOrGrantAmount + model.sponsorEquityAmount,
    Math.round(model.totalDevelopmentCost * 100),
    'capital stack commitments'
  );
  assertMoney(
    model.drawSchedule.reduce(
      (sum, row) => sum + row.equityFunded + row.grantOrMezzFunded + row.seniorDebtFunded,
      0
    ),
    1_000_000_000,
    'funded construction draws'
  );
}

test('financing golden fixture A — private senior and mezzanine loan', () => {
  const state = fixtureBase();
  state.fundingMode = 'PRIVATE_LOAN';
  state.seniorDebtPct = 60;
  state.mezzOrGrantPct = 15;
  state.seniorRatePct = 8;
  state.mezzRatePct = 14;
  state.originationFeePct = 1;
  state.constMonths = 18;
  state.permRatePct = 7.25;
  state.permAmortYrs = 25;

  const model = calculateProjectModel(state);
  assertCommonReconciliation(model);
  assertMoney(model.totalDevelopmentCost, 1_049_100_005, 'TDC');
  assertMoney(model.seniorDebtAmount, 629_460_003, 'senior commitment');
  assertMoney(model.mezzOrGrantAmount, 157_365_001, 'mezz commitment');
  assertMoney(model.sponsorEquityAmount, 262_275_001, 'sponsor equity');
  assertMoney(model.originationFees, 6_294_600, 'origination fee');
  assertMoney(model.sponsorEquityUsedForOriginationFee, 6_294_600, 'equity-funded fee');
  assertMoney(model.mezzUsedForOriginationFee, 0, 'mezz-funded fee');
  assertMoney(model.seniorUsedForOriginationFee, 0, 'senior-funded fee');
  assertMoney(model.seniorCapitalizedInterest, 22_158_389, 'senior construction interest');
  assertMoney(model.mezzCapitalizedInterest, 20_647_016, 'mezz construction interest');
  assertMoney(model.constructionInterestReserve, 42_805_405, 'total construction interest');
  assertMoney(model.seniorEndingBalance, 608_812_987, 'senior ending balance');
  assertMoney(model.mezzEndingBalance, 178_012_017, 'mezz ending balance');
  assertMoney(model.monthlyPermanentDebtService, 6_477_349, 'monthly permanent debt service');
  assertMoney(model.annualPermanentDebtService, 77_728_188, 'annual permanent debt service');
  assert.equal(model.drawSchedule.length, 18);
  assertMoney(model.drawSchedule[0].monthlyDraw, 18_156_922, 'month 1 draw');
  assertMoney(model.drawSchedule[0].monthlyInterest, 0, 'month 1 interest');
  assertMoney(model.drawSchedule[9].monthlyDraw, 79_938_672, 'month 10 draw');
  assertMoney(model.drawSchedule[9].monthlySeniorInterest, 577_996, 'month 10 senior interest');
  assertMoney(model.drawSchedule[9].monthlyMezzInterest, 1_870_937, 'month 10 mezz interest');
  assertMoney(model.drawSchedule[17].monthlyDraw, 18_156_922, 'month 18 draw');
  assertMoney(model.drawSchedule[17].monthlySeniorInterest, 3_911_630, 'month 18 senior interest');
  assertMoney(model.drawSchedule[17].monthlyMezzInterest, 2_052_857, 'month 18 mezz interest');
  console.log('Financing fixture A actuals', {
    tdc: model.totalDevelopmentCost,
    senior: model.seniorDebtAmount,
    mezz: model.mezzOrGrantAmount,
    equity: model.sponsorEquityAmount,
    fee: model.originationFees,
    seniorInterest: model.seniorCapitalizedInterest,
    mezzInterest: model.mezzCapitalizedInterest,
    monthlyDebtService: model.monthlyPermanentDebtService,
  });
});

test('financing golden fixture B — public bond and zero-interest grant', () => {
  const state = fixtureBase();
  state.fundingMode = 'PUBLIC_BOND';
  state.seniorDebtPct = 70;
  state.mezzOrGrantPct = 20;
  state.seniorRatePct = 6.5;
  state.mezzRatePct = 0;
  state.originationFeePct = 0.5;
  state.constMonths = 24;
  state.permRatePct = 6.5;
  state.permAmortYrs = 30;

  const model = calculateProjectModel(state);
  assertCommonReconciliation(model);
  assert.equal(model.effectiveSeniorRatePct, 4.4);
  assert.equal(model.effectivePermRatePct, 4.75);
  assertMoney(model.totalDevelopmentCost, 1_025_847_473, 'TDC');
  assertMoney(model.seniorDebtAmount, 718_093_231, 'senior commitment');
  assertMoney(model.mezzOrGrantAmount, 205_169_495, 'grant commitment');
  assertMoney(model.sponsorEquityAmount, 102_584_747, 'sponsor equity');
  assertMoney(model.originationFees, 3_590_466, 'origination fee');
  assertMoney(model.sponsorEquityUsedForOriginationFee, 3_590_466, 'equity-funded fee');
  assertMoney(model.seniorCapitalizedInterest, 22_257_007, 'senior construction interest');
  assertMoney(model.mezzCapitalizedInterest, 0, 'grant construction interest');
  assertMoney(model.constructionInterestReserve, 22_257_007, 'total construction interest');
  assertMoney(model.seniorEndingBalance, 718_093_231, 'senior ending balance');
  assertMoney(model.mezzEndingBalance, 205_169_495, 'grant ending balance');
  assertMoney(model.monthlyPermanentDebtService, 3_745_914, 'monthly permanent debt service');
  assertMoney(model.annualPermanentDebtService, 44_950_968, 'annual permanent debt service');
  assert.equal(model.drawSchedule.length, 24);
  assertMoney(model.drawSchedule[0].monthlyDraw, 12_514_318, 'month 1 draw');
  assertMoney(model.drawSchedule[0].monthlyInterest, 0, 'month 1 interest');
  assertMoney(model.drawSchedule[23].monthlyDraw, 12_514_320, 'month 24 draw');
  assertMoney(model.drawSchedule[23].monthlySeniorInterest, 2_577_671, 'month 24 senior interest');
  assertMoney(model.drawSchedule[23].monthlyMezzInterest, 0, 'month 24 grant interest');
  console.log('Financing fixture B actuals', {
    tdc: model.totalDevelopmentCost,
    senior: model.seniorDebtAmount,
    grant: model.mezzOrGrantAmount,
    equity: model.sponsorEquityAmount,
    fee: model.originationFees,
    seniorInterest: model.seniorCapitalizedInterest,
    grantInterest: model.mezzCapitalizedInterest,
    monthlyDebtService: model.monthlyPermanentDebtService,
  });
});

test('financing golden fixture C — maximum leverage, extreme rates, and zero-rate permanent takeout', () => {
  const state = fixtureBase();
  state.fundingMode = 'PRIVATE_LOAN';
  state.seniorDebtPct = 95;
  state.mezzOrGrantPct = 5;
  state.seniorRatePct = 25;
  state.mezzRatePct = 30;
  state.originationFeePct = 1;
  state.constMonths = 72;
  state.permRatePct = 0;
  state.permAmortYrs = 30;

  const model = calculateProjectModel(state);
  assert.equal(model.calculationBlocked, false, model.inputErrors.join('; '));
  assertMoney(model.preFinanceCost, 1_000_000_000, 'pre-financing cost');
  assertMoney(model.totalDevelopmentCost, 2_457_729_019, 'TDC');
  assertMoney(model.seniorDebtAmount, 2_334_842_568, 'senior commitment');
  assertMoney(model.mezzOrGrantAmount, 122_886_451, 'mezz commitment');
  assertMoney(model.sponsorEquityAmount, 0, 'sponsor equity');
  assertMoney(model.originationFees, 23_348_426, 'origination fee');
  assertMoney(model.mezzUsedForOriginationFee, 23_348_426, 'mezz-funded fee');
  assertMoney(model.sponsorEquityUsedForOriginationFee, 0, 'equity-funded fee');
  assertMoney(model.seniorCapitalizedInterest, 936_439_764, 'senior construction interest');
  assertMoney(model.mezzCapitalizedInterest, 497_940_829, 'mezz construction interest');
  assertMoney(model.constructionInterestReserve, 1_434_380_593, 'total construction interest');
  assertMoney(model.seniorEndingBalance, 1_836_901_739, 'senior ending balance');
  assertMoney(model.mezzEndingBalance, 620_827_280, 'mezz ending balance');
  assertMoney(model.monthlyPermanentDebtService, 20_623_187, 'monthly permanent debt service');
  assertMoney(model.annualPermanentDebtService, 247_478_244, 'annual permanent debt service');
  assert.equal(model.drawSchedule.length, 72);
  assertMoney(model.drawSchedule[0].monthlyDraw, 3_432_211, 'month 1 draw');
  assertMoney(model.drawSchedule[0].monthlySeniorInterest, 0, 'month 1 senior interest');
  assertMoney(model.drawSchedule[0].monthlyMezzInterest, 583_711, 'month 1 mezz interest');
  assertMoney(model.drawSchedule[35].monthlyDraw, 20_063_891, 'month 36 draw');
  assertMoney(model.drawSchedule[35].monthlySeniorInterest, 9_759_482, 'month 36 senior interest');
  assertMoney(model.drawSchedule[35].monthlyMezzInterest, 6_224_834, 'month 36 mezz interest');
  assertMoney(model.drawSchedule[71].monthlyDraw, 3_432_211, 'month 72 draw');
  assertMoney(model.drawSchedule[71].monthlySeniorInterest, 37_417_745, 'month 72 senior interest');
  assertMoney(model.drawSchedule[71].monthlyMezzInterest, 15_142_129, 'month 72 mezz interest');

  const expectedSeniorPrincipalPaymentCents = Math.round(model.seniorEndingBalance * 100 / 360);
  const expectedMezzInterestOnlyCents = Math.round(model.mezzEndingBalance * 100 * 0.30 / 12);
  assertMoney(
    model.monthlyPermanentDebtService,
    expectedSeniorPrincipalPaymentCents + expectedMezzInterestOnlyCents,
    'zero-rate senior straight-line principal plus mezz interest-only service'
  );
  console.log('Financing fixture C actuals', {
    tdc: model.totalDevelopmentCost,
    senior: model.seniorDebtAmount,
    mezz: model.mezzOrGrantAmount,
    equity: model.sponsorEquityAmount,
    fee: model.originationFees,
    seniorInterest: model.seniorCapitalizedInterest,
    mezzInterest: model.mezzCapitalizedInterest,
    monthlyDebtService: model.monthlyPermanentDebtService,
  });
});
