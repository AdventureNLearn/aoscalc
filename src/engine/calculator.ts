import {
  BLUEPRINT_DISCIPLINES,
  CAPEX_ASSET_CLASSES,
  CSI_DIVISIONS_META,
  FACILITY_ARCHETYPES,
  LEGACY_EXIT_SALE_COST_PCT,
  TRADES_MASTER_LIST,
  USE_TYPE_SECTORS,
} from '../data/archetypes';
import { US_COMPLIANCE_LIBRARY } from '../data/complianceLibrary';
import {
  expandComplianceArchetypes,
  getStateBlueprintChecks,
  getStateCloseoutGates,
} from './complianceCrossRef';
import { jurisdictionForCode, ResolvedLocalJurisdiction, resolveLocalJurisdiction } from './localAhj';
import {
  CSIDivisionKey,
  FacilityArchetype,
  MarkupBasisMode,
  ProjectState,
  USJurisdiction,
  UseTypeSlot,
} from '../types/project';
import { collectInputErrors } from './validateProject';

export interface ArchetypeCsiDriver {
  key: CSIDivisionKey;
  code: string;
  name: string;
  primaryTrade: string;
  sharePct: number;
}

const archetypeWeightCache = new Map<string, { total: number }>();

function archetypeWeightTotal(archetype: FacilityArchetype): number {
  const cached = archetypeWeightCache.get(archetype.key);
  if (cached) return cached.total;
  const { d01: _ignored, ...filteredWeights } = archetype.weights;
  const total = Object.values(filteredWeights).reduce((a, b) => a + b, 0) || 100;
  archetypeWeightCache.set(archetype.key, { total });
  return total;
}

export function getTopCsiDriversForArchetype(
  archetype: FacilityArchetype,
  limit = 4
): ArchetypeCsiDriver[] {
  const weightTotal = archetypeWeightTotal(archetype);
  return CSI_DIVISIONS_META.filter((div) => div.key !== 'd01')
    .map((div) => ({
      key: div.key,
      code: div.code,
      name: div.name,
      primaryTrade: div.primaryTrade,
      sharePct: ((archetype.weights[div.key] || 0) / weightTotal) * 100,
    }))
    .filter((d) => d.sharePct > 0)
    .sort((a, b) => b.sharePct - a.sharePct)
    .slice(0, limit);
}

export function estimateProgramUnits(gsf: number, archetype: FacilityArchetype): number {
  const area = Math.max(0, Number(gsf) || 0);
  if (area <= 0 || archetype.sfPerProgramUnit <= 0) return 0;
  const raw = area / archetype.sfPerProgramUnit;
  return raw >= 10 ? Math.round(raw) : Number(raw.toFixed(1));
}

export interface EnrichedUseSlot extends UseTypeSlot {
  archetype: FacilityArchetype;
  displayLabel: string;
  sectorName: string;
  estimatedProgramUnits: number;
  slotCoolingTons: number;
  slotPeakKVA: number;
  topCsiDrivers: ArchetypeCsiDriver[];
  nsf: number;
  occupants: number;
  blendedLocationFactor: number;
  effectiveBaseCostSF: number;
  adjustedCostSF: number;
  directCost: number;
  effectiveRevRateSF: number;
  effectiveOpExSF: number;
  effectiveMaintSF: number;
}

export interface CSIDivisionResult {
  key: CSIDivisionKey;
  code: string;
  name: string;
  primaryTrade: string;
  ownerRole: string;
  userMultiplier: number;
  subtotal: number;
  sharePct: number;
  estimatedQuantity: number;
  unitLabel: string;
  effectiveUnitRate: number;
}

export interface DrawScheduleRow {
  month: number;
  pctComplete: number;
  monthlyDraw: number;
  equityFunded: number;
  grantOrMezzFunded: number;
  seniorDebtFunded: number;
  cumulativeSeniorPrincipal: number;
  cumulativeSeniorCapitalizedInterest: number;
  cumulativeSeniorDebt: number;
  cumulativeMezzPrincipal: number;
  cumulativeMezzCapitalizedInterest: number;
  cumulativeMezzDebt: number;
  monthlySeniorInterest: number;
  monthlyMezzInterest: number;
  monthlyInterest: number;
}

export interface MonthlyProjectionRow {
  month: number;
  year: 1 | 2;
  blendedOccupancyPct: number;
  grossPotentialRevenue: number;
  effectiveGrossIncome: number;
  operatingExpenses: number;
  maintenanceCost: number;
  capExReserve: number;
  netOperatingIncome: number;
  debtService: number | null;
  netCashFlow: number | null;
  cumulativeCashFlow: number | null;
  dscr: number | null;
  slotBreakdown: Record<
    number,
    {
      occupancyPct: number;
      revenue: number;
      opEx: number;
      maintenance: number;
      noi: number;
    }
  >;
}

export interface ComputedProjectModel {
  jurisdiction: USJurisdiction;
  localContext: ResolvedLocalJurisdiction;
  blendedLocationFactor: number;
  activeSlots: EnrichedUseSlot[];
  totalGSF: number;
  totalNSF: number;
  totalBuildingGSF: number;
  totalCivilSiteGSF: number;
  overallEfficiencyPct: number;
  totalOccupants: number;
  weightedEUI: number;
  // CSI & Cost Model
  csiResults: CSIDivisionResult[];
  csiTotalsMap: Record<CSIDivisionKey, number>;
  directTradeSubtotal: number;
  markupBasisMode: MarkupBasisMode;
  burdenedConstructionSubtotal: number;
  gcConditions: number;
  gcFee: number;
  insuranceAndBonding: number;
  stateSalesTaxAllowance: number;
  taxableMaterialShare: number;
  designContingency: number;
  constContingency: number;
  ownerContingency: number;
  ownerReserve: number;
  escalationAllowance: number;
  effectiveEscalationPct: number;
  approvedChangeOrdersTotal: number;
  approvedChangeOrderDays: number;
  totalHardCost: number;
  aeFees: number;
  permitsAndInspections: number;
  developerFee: number;
  totalSoftCost: number;
  // Financing & Capital Stack
  preFinanceCost: number;
  seniorDebtAmount: number;
  mezzOrGrantAmount: number;
  effectiveSeniorRatePct: number;
  effectivePermRatePct: number;
  originationFees: number;
  seniorOriginationFee: number;
  mezzOriginationFee: number;
  bondIssuanceCosts: number;
  constructionInterestReserve: number;
  seniorCapitalizedInterest: number;
  mezzCapitalizedInterest: number;
  seniorEndingBalance: number;
  mezzEndingBalance: number;
  sponsorEquityUsedForOriginationFee: number;
  mezzUsedForOriginationFee: number;
  seniorUsedForOriginationFee: number;
  totalDevelopmentCost: number;
  sponsorEquityAmount: number;
  drawSchedule: DrawScheduleRow[];
  monthlyPermanentDebtService: number | null;
  annualPermanentDebtService: number | null;
  // Engineering & Civil / Stormwater / Irrigation
  buildingHeightFt: number;
  footprintSF: number;
  requiredStairWidthIn: number;
  requiredDoorWidthIn: number;
  minExitsRequired: number;
  adaParkingTotal: number;
  adaVanSpaces: number;
  imperviousAreaSF: number;
  imperviousAcres: number;
  runoffCoefficientC: number;
  peakStormwaterCFS: number;
  requiredDetentionCF: number;
  requiredDetentionGallons: number;
  npdesPermitRequired: boolean;
  weeklyIrrigationGallons: number;
  irrigationZonesCount: number;
  stormwaterHarvestOffsetPct: number;
  concreteVolumeCY: number;
  belowGradeExcavationCY: number;
  rebarTons: number;
  structuralSteelTons: number;
  coolingTons: number;
  heatingMBH: number;
  ventilationCFM: number;
  peakElectricalKVA: number;
  mainServiceAmps480V: number;
  emergencyGeneratorKW: number;
  solarPVPotentialKW: number;
  domesticWaterPeakGPM: number;
  fireFlowGPM: number;
  sprinklerHeadsCount: number;
  elevatorsCount: number;
  // Trades & CapEx
  tradeBreakdowns: {
    tradeCode: string;
    tradeName: string;
    csiLabel: string;
    role: string;
    adjustedCrewRateHr: number;
    productivityUnit: string;
    totalBudget: number;
    laborAmount: number;
    materialAmount: number;
    equipmentAmount: number;
    estCrewHours: number;
    warrantyYears: number;
    awardedBidAmount: number;
    bidVariance: number;
  }[];
  capExSchedule: {
    id: string;
    assetClass: string;
    usefulLifeYears: number;
    replacementCost: number;
    annualReserve: number;
    pmFrequency: string;
  }[];
  annualCapExReserveTotal: number;
  // 24-Month Projection
  months24: MonthlyProjectionRow[];
  year1Summary: {
    grossPotentialRev: number;
    egi: number;
    opEx: number;
    maintenance: number;
    capEx: number;
    noi: number;
    debtService: number | null;
    netCashFlow: number | null;
  };
  year2Summary: {
    grossPotentialRev: number;
    egi: number;
    opEx: number;
    maintenance: number;
    capEx: number;
    noi: number;
    debtService: number | null;
    netCashFlow: number | null;
  };
  twoYearCumulativeNOI: number;
  breakevenMonth: number | null;
  stabilizedYieldOnCostPct: number;
  year1DSCR: number | null;
  year2DSCR: number | null;
  hasDebtService: boolean;
  impliedStabilizedValue: number | null;
  inputErrors: string[];
  fieldErrors: Record<string, string>;
  blockingErrors: string[];
  calculationBlocked: boolean;
  // Readiness & Quality Metrics
  redlineOpenCostImpact: number;
  redlineScheduleImpactDays: number;
  blueprintCompletionPct: number;
  sheetChecklistPct: number;
  commissioningPct: number;
  punchlistCompletionPct: number;
  turnoverReadinessPct: number;
  awardedBidsTotal: number;
  awardedTradesBudgetTotal: number;
  awardedBidsVariance: number;
  retainageHeldAmount: number;
  complianceScorePct: number;
}

interface DrawScheduleResult {
  drawSchedule: DrawScheduleRow[];
  constructionInterestReserve: number;
  seniorCapitalizedInterest: number;
  mezzCapitalizedInterest: number;
  seniorEndingBalance: number;
  mezzEndingBalance: number;
  originationFeeEquityFunded: number;
  originationFeeMezzFunded: number;
  originationFeeSeniorFunded: number;
}

function buildDrawSchedule(
  totalProjectCostToDraw: number,
  originationFeeAmount: number,
  equityBudget: number,
  mezzBudget: number,
  constMonths: number,
  seniorRatePct: number,
  mezzRatePct: number,
  accrueMezz: boolean
): DrawScheduleResult {
  const months = Math.max(1, Math.floor(Number(constMonths) || 1));
  const rawWeights: number[] = [];
  for (let m = 1; m <= months; m++) {
    const x = (m - 0.5) / months;
    rawWeights.push(Math.sin(Math.PI * x) + 0.18);
  }
  const sumW = rawWeights.reduce((a, b) => a + b, 0) || 1;
  const drawSchedule: DrawScheduleRow[] = [];
  let cumulativePct = 0;
  let drawnCents = 0;
  const targetDrawCents = toCents(totalProjectCostToDraw);
  let equityRemainingCents = Math.max(0, toCents(equityBudget));
  let mezzRemainingCents = Math.max(0, toCents(mezzBudget));
  const closingFeeCents = Math.max(0, toCents(originationFeeAmount));
  const originationFeeEquityCents = Math.min(equityRemainingCents, closingFeeCents);
  equityRemainingCents -= originationFeeEquityCents;
  let closingFeeRemainingCents = closingFeeCents - originationFeeEquityCents;
  const originationFeeMezzCents = Math.min(mezzRemainingCents, closingFeeRemainingCents);
  mezzRemainingCents -= originationFeeMezzCents;
  closingFeeRemainingCents -= originationFeeMezzCents;
  const originationFeeSeniorCents = closingFeeRemainingCents;
  let seniorPrincipalCents = originationFeeSeniorCents;
  let mezzPrincipalCents = originationFeeMezzCents;
  let seniorCapitalizedInterestCents = 0;
  let mezzCapitalizedInterestCents = 0;
  // Origination fees are closing draws. Any debt-funded portion is outstanding
  // before construction month one and therefore accrues month-one interest.
  let seniorBalanceCents = originationFeeSeniorCents;
  let mezzBalanceCents = originationFeeMezzCents;
  let totalInterestCents = 0;

  for (let month = 1; month <= months; month++) {
    const fraction = rawWeights[month - 1] / sumW;
    let monthlyDrawCents = toCents(fromCents(targetDrawCents) * fraction);
    if (month === months) monthlyDrawCents = targetDrawCents - drawnCents;
    drawnCents += monthlyDrawCents;
    cumulativePct = Math.min(100, (drawnCents / Math.max(1, targetDrawCents)) * 100);

    // EOM convention: accrue only on the opening balance. This month's principal
    // advances are added after interest is calculated and begin accruing next month.
    const seniorInterestCents = Math.max(
      0,
      toCents(fromCents(seniorBalanceCents) * (Math.max(0, seniorRatePct) / 100 / 12))
    );
    const mezzInterestCents = accrueMezz
      ? Math.max(0, toCents(fromCents(mezzBalanceCents) * (Math.max(0, mezzRatePct) / 100 / 12)))
      : 0;

    seniorCapitalizedInterestCents += seniorInterestCents;
    mezzCapitalizedInterestCents += mezzInterestCents;
    seniorBalanceCents += seniorInterestCents;
    mezzBalanceCents += mezzInterestCents;
    totalInterestCents += seniorInterestCents + mezzInterestCents;

    // Preserve the agreed equity -> mezzanine/grant -> senior project-cost waterfall.
    const equityCents = Math.min(equityRemainingCents, Math.max(0, monthlyDrawCents));
    equityRemainingCents -= equityCents;
    let remainingDrawCents = monthlyDrawCents - equityCents;
    const mezzCents = Math.min(mezzRemainingCents, Math.max(0, remainingDrawCents));
    mezzRemainingCents -= mezzCents;
    remainingDrawCents -= mezzCents;
    const seniorCents = Math.max(0, remainingDrawCents);

    seniorPrincipalCents += seniorCents;
    mezzPrincipalCents += mezzCents;
    seniorBalanceCents += seniorCents;
    mezzBalanceCents += mezzCents;

    drawSchedule.push({
      month,
      pctComplete: cumulativePct,
      monthlyDraw: fromCents(monthlyDrawCents),
      equityFunded: fromCents(equityCents),
      grantOrMezzFunded: fromCents(mezzCents),
      seniorDebtFunded: fromCents(seniorCents),
      cumulativeSeniorPrincipal: fromCents(seniorPrincipalCents),
      cumulativeSeniorCapitalizedInterest: fromCents(seniorCapitalizedInterestCents),
      cumulativeSeniorDebt: fromCents(seniorBalanceCents),
      cumulativeMezzPrincipal: fromCents(mezzPrincipalCents),
      cumulativeMezzCapitalizedInterest: fromCents(mezzCapitalizedInterestCents),
      cumulativeMezzDebt: fromCents(mezzBalanceCents),
      monthlySeniorInterest: fromCents(seniorInterestCents),
      monthlyMezzInterest: fromCents(mezzInterestCents),
      monthlyInterest: fromCents(seniorInterestCents + mezzInterestCents),
    });
  }

  return {
    drawSchedule,
    constructionInterestReserve: fromCents(totalInterestCents),
    seniorCapitalizedInterest: fromCents(seniorCapitalizedInterestCents),
    mezzCapitalizedInterest: fromCents(mezzCapitalizedInterestCents),
    seniorEndingBalance: fromCents(seniorBalanceCents),
    mezzEndingBalance: fromCents(mezzBalanceCents),
    originationFeeEquityFunded: fromCents(originationFeeEquityCents),
    originationFeeMezzFunded: fromCents(originationFeeMezzCents),
    originationFeeSeniorFunded: fromCents(originationFeeSeniorCents),
  };
}

function solveCapitalStack(input: {
  preFinanceCost: number;
  seniorPct: number;
  mezzPct: number;
  seniorRatePct: number;
  mezzRatePct: number;
  seniorOriginationFeePct: number;
  mezzOriginationFeePct: number;
  seniorOriginationFeeBasis: 'SENIOR_COMMITMENT' | 'TOTAL_DEBT_COMMITMENTS';
  mezzOriginationFeeBasis: 'MEZZ_COMMITMENT' | 'TOTAL_DEBT_COMMITMENTS';
  bondIssuanceCostPct: number;
  fundingMode: 'PRIVATE_LOAN' | 'PUBLIC_BOND';
  mezzOriginationFeeAppliesToGrant: boolean;
  constMonths: number;
  accrueMezz: boolean;
}): {
  seniorDebtAmount: number;
  mezzOrGrantAmount: number;
  sponsorEquityAmount: number;
  originationFees: number;
  seniorOriginationFee: number;
  mezzOriginationFee: number;
  bondIssuanceCosts: number;
  constructionInterestReserve: number;
  seniorCapitalizedInterest: number;
  mezzCapitalizedInterest: number;
  seniorEndingBalance: number;
  mezzEndingBalance: number;
  sponsorEquityUsedForOriginationFee: number;
  mezzUsedForOriginationFee: number;
  seniorUsedForOriginationFee: number;
  totalDevelopmentCost: number;
  drawSchedule: DrawScheduleRow[];
  unsolvable: boolean;
} {
  const seniorPct = Math.min(95, Math.max(0, Number(input.seniorPct) || 0));
  const mezzPct = Math.min(Math.max(0, 100 - seniorPct), Math.max(0, Number(input.mezzPct) || 0));
  const seniorShare = seniorPct / 100;
  const mezzShare = mezzPct / 100;
  const empty = {
    seniorDebtAmount: 0,
    mezzOrGrantAmount: 0,
    sponsorEquityAmount: 0,
    originationFees: 0,
    seniorOriginationFee: 0,
    mezzOriginationFee: 0,
    bondIssuanceCosts: 0,
    constructionInterestReserve: 0,
    seniorCapitalizedInterest: 0,
    mezzCapitalizedInterest: 0,
    seniorEndingBalance: 0,
    mezzEndingBalance: 0,
    sponsorEquityUsedForOriginationFee: 0,
    mezzUsedForOriginationFee: 0,
    seniorUsedForOriginationFee: 0,
    totalDevelopmentCost: 0,
    drawSchedule: [] as DrawScheduleRow[],
    unsolvable: false,
  };
  const preFinanceCents = toCents(input.preFinanceCost);
  if (preFinanceCents <= 0) return empty;

  const seniorFeeRate = Math.max(0, Number(input.seniorOriginationFeePct) || 0) / 100;
  const mezzFeeRate = Math.max(0, Number(input.mezzOriginationFeePct) || 0) / 100;
  const bondIssuanceRate = Math.max(0, Number(input.bondIssuanceCostPct) || 0) / 100;
  let candidateTdcCents = preFinanceCents;
  let settled:
    | {
        seniorCents: number;
        mezzCents: number;
        equityCents: number;
        feeCents: number;
        seniorFeeCents: number;
        mezzFeeCents: number;
        bondIssuanceCents: number;
        totalTdcCents: number;
        simulation: DrawScheduleResult;
      }
    | undefined;
  let previousState:
    | {
        candidateTdcCents: number;
        nextTdcCents: number;
        seniorCents: number;
        mezzCents: number;
        equityCents: number;
        feeCents: number;
        seniorFeeCents: number;
        mezzFeeCents: number;
        bondIssuanceCents: number;
        simulation: DrawScheduleResult;
      }
    | undefined;

  // TDC, commitment sizing, origination fee, and capitalized interest are
  // interdependent. Solve the cent-rounded fixed point instead of forcing a
  // reconciliation adjustment into the final construction month.
  for (let iteration = 0; iteration < 1000; iteration++) {
    let seniorCents = toCents(fromCents(candidateTdcCents) * seniorShare);
    let mezzCents = toCents(fromCents(candidateTdcCents) * mezzShare);
    if (seniorCents + mezzCents > candidateTdcCents) {
      mezzCents = Math.max(0, candidateTdcCents - seniorCents);
    }
    const equityCents = candidateTdcCents - seniorCents - mezzCents;
    const seniorFeeBasisCents = input.seniorOriginationFeeBasis === 'TOTAL_DEBT_COMMITMENTS'
      ? seniorCents + mezzCents
      : seniorCents;
    const mezzFeeEligible = input.fundingMode === 'PRIVATE_LOAN' || input.mezzOriginationFeeAppliesToGrant;
    const mezzFeeBasisCents = input.mezzOriginationFeeBasis === 'TOTAL_DEBT_COMMITMENTS'
      ? seniorCents + mezzCents
      : mezzCents;
    const seniorFeeCents = toCents(fromCents(seniorFeeBasisCents) * seniorFeeRate);
    const mezzFeeCents = mezzFeeEligible ? toCents(fromCents(mezzFeeBasisCents) * mezzFeeRate) : 0;
    const bondIssuanceCents = input.fundingMode === 'PUBLIC_BOND'
      ? toCents(fromCents(seniorCents) * bondIssuanceRate)
      : 0;
    const feeCents = seniorFeeCents + mezzFeeCents + bondIssuanceCents;

    // The origination fee is a separate closing use. It is funded at close
    // through the same equity -> mezzanine/grant -> senior waterfall; debt-funded
    // fee proceeds are outstanding before month one and accrue accordingly.
    const simulation = buildDrawSchedule(
      fromCents(preFinanceCents),
      fromCents(feeCents),
      fromCents(equityCents),
      fromCents(mezzCents),
      input.constMonths,
      input.seniorRatePct,
      input.mezzRatePct,
      input.accrueMezz
    );
    const nextTdcCents =
      preFinanceCents + feeCents + toCents(simulation.constructionInterestReserve);
    if (!Number.isSafeInteger(nextTdcCents) || nextTdcCents <= 0) {
      return { ...empty, unsolvable: true };
    }

    const currentState = {
      candidateTdcCents,
      nextTdcCents,
      seniorCents,
      mezzCents,
      equityCents,
      feeCents,
      seniorFeeCents,
      mezzFeeCents,
      bondIssuanceCents,
      simulation,
    };
    if (nextTdcCents === candidateTdcCents) {
      settled = {
        seniorCents,
        mezzCents,
        equityCents,
        feeCents,
        seniorFeeCents,
        mezzFeeCents,
        bondIssuanceCents,
        totalTdcCents: candidateTdcCents,
        simulation,
      };
      break;
    }

    // Cent rounding can create a two-value one-cent cycle even when the
    // underlying continuous financing equation converges. Resolve only that
    // exact one-cent case by assigning the residual cent to the sponsor equity
    // commitment; never alter a monthly interest amount to force reconciliation.
    if (
      previousState &&
      nextTdcCents === previousState.candidateTdcCents &&
      Math.abs(previousState.nextTdcCents - previousState.candidateTdcCents) === 1
    ) {
      const chosen = previousState.nextTdcCents > previousState.candidateTdcCents
        ? previousState
        : currentState;
      const totalTdcCents = chosen.nextTdcCents;
      settled = {
        seniorCents: chosen.seniorCents,
        mezzCents: chosen.mezzCents,
        equityCents: totalTdcCents - chosen.seniorCents - chosen.mezzCents,
        feeCents: chosen.feeCents,
        seniorFeeCents: chosen.seniorFeeCents,
        mezzFeeCents: chosen.mezzFeeCents,
        bondIssuanceCents: chosen.bondIssuanceCents,
        totalTdcCents,
        simulation: chosen.simulation,
      };
      break;
    }

    previousState = currentState;
    candidateTdcCents = nextTdcCents;
  }

  if (!settled) return { ...empty, unsolvable: true };

  const {
    seniorCents,
    mezzCents,
    equityCents,
    feeCents,
    seniorFeeCents,
    mezzFeeCents,
    bondIssuanceCents,
    simulation,
  } = settled;
  return {
    seniorDebtAmount: fromCents(seniorCents),
    mezzOrGrantAmount: fromCents(mezzCents),
    sponsorEquityAmount: fromCents(equityCents),
    originationFees: fromCents(feeCents),
    seniorOriginationFee: fromCents(seniorFeeCents),
    mezzOriginationFee: fromCents(mezzFeeCents),
    bondIssuanceCosts: fromCents(bondIssuanceCents),
    constructionInterestReserve: simulation.constructionInterestReserve,
    seniorCapitalizedInterest: simulation.seniorCapitalizedInterest,
    mezzCapitalizedInterest: simulation.mezzCapitalizedInterest,
    seniorEndingBalance: simulation.seniorEndingBalance,
    mezzEndingBalance: simulation.mezzEndingBalance,
    sponsorEquityUsedForOriginationFee: simulation.originationFeeEquityFunded,
    mezzUsedForOriginationFee: simulation.originationFeeMezzFunded,
    seniorUsedForOriginationFee: simulation.originationFeeSeniorFunded,
    totalDevelopmentCost: fromCents(settled.totalTdcCents),
    drawSchedule: simulation.drawSchedule,
    unsolvable: false,
  };
}

export function calculateProjectModel(state: ProjectState): ComputedProjectModel {
  const { inputErrors, fieldErrors, blockingErrors } = collectInputErrors(state);
  const jurisdiction = jurisdictionForCode(state.stateCode).jurisdiction;
  const localContext = resolveLocalJurisdiction(state);
  const blendedLocationFactor =
    localContext.effectiveCci * 0.58 + localContext.effectiveLabor * 0.42;

  const csiTotalsMap = {} as Record<CSIDivisionKey, number>;
  CSI_DIVISIONS_META.forEach((d) => {
    csiTotalsMap[d.key] = 0;
  });

  let totalGSF = 0;
  let totalNSF = 0;
  let totalBuildingGSF = 0;
  let totalCivilSiteGSF = 0;
  let totalOccupants = 0;
  let weightedEUISum = 0;

  let totalCoolingTonsSum = 0;
  let totalHeatingMBHSum = 0;
  let totalPeakKVASum = 0;

  const sectorNameMap = new Map(USE_TYPE_SECTORS.map((s) => [s.id, s.name]));

  const activeSlots: EnrichedUseSlot[] = state.useTypes
    .filter((u) => u.active && Number(u.gsf) > 0)
    .flatMap((slot) => {
      // Issues/Problems Found: An unknown use type was silently calculated as a commercial office.
      // Fix/Solution Applied: Skip that scope and report it as an input error instead of substituting office. (Batboy_Supreme)
      const archetype = FACILITY_ARCHETYPES[slot.type];
      if (!archetype) return [];
      const gsf = Math.max(0, Number(slot.gsf) || 0);
      const nsf = gsf * archetype.efficiencyRatio;
      const occupants = Math.ceil(gsf / Math.max(1, archetype.occupantLoadFactor));
      const displayLabel = slot.customLabel?.trim() ? slot.customLabel.trim() : archetype.label;
      const sectorName = sectorNameMap.get(archetype.sector) || 'Commercial & Facility';
      const estimatedProgramUnits = estimateProgramUnits(gsf, archetype);
      const slotCoolingTons = archetype.coolingSfPerTon > 0 ? gsf / archetype.coolingSfPerTon : 0;
      const slotPeakKVA = (gsf * archetype.electricalWattsPerSF * 0.8) / 1000;
      const slotHeatingMBH = archetype.isCivilInfrastructure
        ? 0
        : (gsf * Math.min(62, Math.max(10, archetype.euiKbtuSF * 0.34))) / 1000;

      const effectiveBaseCostSF =
        Number(slot.customCostSF) > 0 ? Number(slot.customCostSF) : archetype.baseCostSF;
      const adjustedCostSF = effectiveBaseCostSF * blendedLocationFactor;
      const directCost = gsf * adjustedCostSF;

      totalGSF += gsf;
      totalNSF += nsf;
      if (archetype.isCivilInfrastructure) {
        totalCivilSiteGSF += gsf;
      } else {
        totalBuildingGSF += gsf;
      }
      totalOccupants += occupants;
      weightedEUISum += gsf * archetype.euiKbtuSF;
      totalCoolingTonsSum += slotCoolingTons;
      totalHeatingMBHSum += slotHeatingMBH;
      totalPeakKVASum += slotPeakKVA;

      // Distribute across CSI divisions 02-40 using archetype weights (excluding d01 General Conditions
      // because Division 01 General Conditions is intentionally excluded from directTradeSubtotal
      // as it is computed once via gcConditions = directTradeSubtotal * (gcConditionsPct / 100))
      // Issues/Problems Found: Each active use recomputed the same archetype weight total.
      // Fix/Solution Applied: Cache the Division 02–40 weight total per archetype. The shares are unchanged. (Batboy_Supreme)
      const weightTotal = archetypeWeightTotal(archetype);
      CSI_DIVISIONS_META.forEach((div) => {
        if (div.key === 'd01') {
          csiTotalsMap.d01 = 0;
          return;
        }
        const w = (archetype.weights[div.key] || 0) / weightTotal;
        const mult =
          state.csiUserMultipliers[div.key] !== undefined
            ? Math.max(0, Number(state.csiUserMultipliers[div.key]))
            : 1.0;
        csiTotalsMap[div.key] += directCost * w * mult;
      });

      const effectiveRevRateSF =
        Number(slot.customRevRateSF) > 0
          ? Number(slot.customRevRateSF)
          : archetype.defaultRevPerSFAnnual;
      const effectiveOpExSF =
        Number(slot.customOpExSF) > 0
          ? Number(slot.customOpExSF)
          : archetype.defaultOpExPerSFAnnual;
      const effectiveMaintSF =
        Number(slot.customMaintSF) > 0
          ? Number(slot.customMaintSF)
          : archetype.maintenanceSFAnnual;

      return [{
        ...slot,
        gsf,
        archetype,
        displayLabel,
        sectorName,
        estimatedProgramUnits,
        slotCoolingTons,
        slotPeakKVA,
        topCsiDrivers: getTopCsiDriversForArchetype(archetype, 4),
        nsf,
        occupants,
        blendedLocationFactor,
        effectiveBaseCostSF,
        adjustedCostSF,
        directCost,
        effectiveRevRateSF,
        effectiveOpExSF,
        effectiveMaintSF,
      }];
    });

  CSI_DIVISIONS_META.forEach((d) => {
    if (d.key === 'd01') {
      csiTotalsMap.d01 = 0;
    } else {
      csiTotalsMap[d.key] = roundCents(csiTotalsMap[d.key]);
    }
  });

  const directTradeSubtotal = roundCents(
    CSI_DIVISIONS_META.reduce((sum, d) => sum + csiTotalsMap[d.key], 0)
  );

  const csiResults: CSIDivisionResult[] = CSI_DIVISIONS_META.map((d) => {
    const subtotal = d.key === 'd01' ? 0 : csiTotalsMap[d.key];
    const sharePct = directTradeSubtotal > 0 ? (subtotal / directTradeSubtotal) * 100 : 0;
    const userMultiplier =
      state.csiUserMultipliers[d.key] !== undefined
        ? Number(state.csiUserMultipliers[d.key])
        : 1.0;
    const effectiveUnitRate =
      d.key === 'd01'
        ? 0
        : d.unitLabel === 'LS'
          ? subtotal
          : d.benchmarkUnitRate * blendedLocationFactor;
    const estimatedQuantity =
      d.key === 'd01'
        ? 0
        : d.unitLabel === 'LS'
          ? subtotal > 0
            ? 1
            : 0
          : d.unitLabel === 'Months'
            ? Math.max(1, state.constMonths)
            : effectiveUnitRate > 0
              ? subtotal / effectiveUnitRate
              : 0;

    return {
      key: d.key,
      code: d.code,
      name: d.name,
      primaryTrade: d.primaryTrade,
      ownerRole: d.ownerRole,
      userMultiplier,
      subtotal,
      sharePct,
      estimatedQuantity,
      unitLabel: d.unitLabel,
      effectiveUnitRate:
        d.key === 'd01'
          ? 0
          : d.unitLabel === 'Months' && state.constMonths > 0
            ? subtotal / state.constMonths
            : effectiveUnitRate,
    };
  });

  // Compute trade breakdowns early for dynamic material tax basis
  const tempTradeBudgets = TRADES_MASTER_LIST.map((t) => {
    const totalBudget = roundCents(t.csiKeys.reduce((s, k) => s + (csiTotalsMap[k] || 0), 0));
    const materialAmount = totalBudget * (t.materialSharePct / 100);
    return { totalBudget, materialAmount };
  });
  const totalTradesBudgetSum = tempTradeBudgets.reduce((s, t) => s + t.totalBudget, 0);
  const totalMaterialAmountSum = tempTradeBudgets.reduce((s, t) => s + t.materialAmount, 0);
  const weightedMaterialShare = totalTradesBudgetSum > 0 ? totalMaterialAmountSum / totalTradesBudgetSum : 0.48;
  const effectiveMaterialShare = weightedMaterialShare > 0 ? weightedMaterialShare : 0.48;

  // Markups & Hard Cost
  const markupBasisMode = state.markupBasisMode ?? 'STANDARD_COMMERCIAL';
  const gcConditions = roundCents(directTradeSubtotal * (Math.max(0, state.gcConditionsPct) / 100));
  const gcFee = roundCents((directTradeSubtotal + gcConditions) * (Math.max(0, state.gcFeePct) / 100));
  const insuranceAndBonding = roundCents(
    (directTradeSubtotal + gcConditions + gcFee) * (Math.max(0, state.insuranceBondPct) / 100)
  );
  const stateSalesTaxAllowance = roundCents(
    state.fundingMode === 'PUBLIC_BOND'
      ? 0
      : directTradeSubtotal * effectiveMaterialShare * (localContext.effectiveTaxPct / 100)
  );

  const burdenedConstructionSubtotal = roundCents(
    directTradeSubtotal + gcConditions + gcFee + insuranceAndBonding + stateSalesTaxAllowance
  );
  const contingencyBase =
    markupBasisMode === 'STANDARD_COMMERCIAL' ? burdenedConstructionSubtotal : directTradeSubtotal;

  const designContingency = roundCents(
    contingencyBase * (Math.max(0, state.designContingencyPct) / 100)
  );
  const constContingency = roundCents(
    contingencyBase * (Math.max(0, state.constContingencyPct) / 100)
  );
  const ownerContingency = roundCents(
    contingencyBase * (Math.max(0, state.ownerContingencyPct) / 100)
  );
  // Issues/Problems Found: Escalation was a flat percent of cost, so a 6-month job and a 48-month job got the same allowance.
  // Fix/Solution Applied: Compound the annual escalation rate to the midpoint of the construction duration. (Batboy_Supreme)
  const escalationAnnual = Math.max(0, Number(state.escalationPct) || 0) / 100;
  // Issues/Problems Found: Approved change-order days were stored and then ignored by the draw schedule and by escalation.
  // Fix/Solution Applied: Add those days, at 30 days per month, to the duration used for escalation and the draw schedule. (Batboy_Supreme)
  const approvedScheduleDays = (state.changeOrders || [])
    .filter((c) => c.status === 'Approved')
    .reduce((sum, c) => sum + (Number(c.daysAdded) || 0), 0);
  const scheduledMonths = Math.max(
    3,
    Math.min(72, Math.round((Number(state.constMonths) || 24) + approvedScheduleDays / 30))
  );
  const midpointYears = scheduledMonths / 24;
  const escalationFactor = Math.pow(1 + escalationAnnual, midpointYears) - 1;
  const escalationAllowance = roundCents(contingencyBase * escalationFactor);

  const approvedCOs = state.changeOrders.filter((c) => c.status === 'Approved');
  const approvedChangeOrdersTotal = roundCents(
    approvedCOs.reduce((s, c) => s + Number(c.amount || 0), 0)
  );
  const approvedChangeOrderDays = approvedCOs.reduce((s, c) => s + Number(c.daysAdded || 0), 0);

  const ownerReserve = markupBasisMode === 'STANDARD_COMMERCIAL' ? ownerContingency : 0;

  const totalHardCost = roundCents(
    markupBasisMode === 'STANDARD_COMMERCIAL'
      ? burdenedConstructionSubtotal +
          designContingency +
          constContingency +
          escalationAllowance +
          approvedChangeOrdersTotal
      : burdenedConstructionSubtotal +
          designContingency +
          constContingency +
          ownerContingency +
          escalationAllowance +
          approvedChangeOrdersTotal
  );

  // Soft Costs
  const aeFees = roundCents(totalHardCost * (Math.max(0, state.aeFeePct) / 100));
  const permitsAndInspections = roundCents(
    totalHardCost * (Math.max(0, state.permitsInspectionPct) / 100)
  );
  const developerFee = roundCents(
    (totalHardCost + aeFees + permitsAndInspections) *
      (Math.max(0, state.developerFeePct) / 100)
  );
  const totalSoftCost = roundCents(aeFees + permitsAndInspections + developerFee);

  // Capital Stack & S-Curve Construction Draw Schedule
  // Issues/Problems Found: A non-numeric land, FF&E, or reserve amount became NaN and then a $0 development cost.
  // Fix/Solution Applied: Use the amount only when it is a finite number. Otherwise the project is blocked and that zero is not a price. (Batboy_Supreme)
  const finiteMoney = (value: unknown) => {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? Math.max(0, numeric) : 0;
  };
  const preFinanceCost = roundCents(
    finiteMoney(state.landCost) +
      totalHardCost +
      ownerReserve +
      totalSoftCost +
      finiteMoney(state.ffeCost) +
      finiteMoney(state.operatingReserve)
  );

  const effectiveSeniorRatePct =
    state.fundingMode === 'PUBLIC_BOND'
      ? Math.max(2.8, Number(state.seniorRatePct) - 2.1)
      : Math.max(0, Number(state.seniorRatePct));

  const effectivePermRatePct =
    state.fundingMode === 'PUBLIC_BOND'
      ? Math.max(3.1, Number(state.permRatePct) - 1.75)
      : Math.max(0, Number(state.permRatePct));

  const constMonths = scheduledMonths;

  // Issues/Problems Found: The loan was sized on cost before financing, and construction interest was left for equity to fund, so a 62% LTC label was really about 58% of total development cost.
  // Fix/Solution Applied: Solve interest and origination inside total development cost and size senior and mezzanine debt on that total. Mezzanine interest still accrues on a private loan. (Batboy_Supreme)
  const capitalStack = solveCapitalStack({
    preFinanceCost,
    seniorPct: Number(state.seniorDebtPct) || 0,
    mezzPct: Number(state.mezzOrGrantPct) || 0,
    seniorRatePct: effectiveSeniorRatePct,
    mezzRatePct: Math.max(0, Number(state.mezzRatePct) || 0),
    seniorOriginationFeePct: Math.max(0, Number(state.seniorOriginationFeePct ?? state.originationFeePct) || 0),
    mezzOriginationFeePct: Math.max(0, Number(state.mezzOriginationFeePct) || 0),
    seniorOriginationFeeBasis: state.seniorOriginationFeeBasis ?? 'SENIOR_COMMITMENT',
    mezzOriginationFeeBasis: state.mezzOriginationFeeBasis ?? 'MEZZ_COMMITMENT',
    bondIssuanceCostPct: Math.max(0, Number(state.bondIssuanceCostPct) || 0),
    fundingMode: state.fundingMode,
    mezzOriginationFeeAppliesToGrant: state.mezzOriginationFeeAppliesToGrant ?? false,
    constMonths,
    accrueMezz: state.fundingMode === 'PRIVATE_LOAN',
  });
  if (capitalStack.unsolvable) {
    const message = 'Financing cost could not reach a cent-exact capitalized-interest solution with the current rates, term, and capital stack.';
    inputErrors.push(message);
    blockingErrors.push(message);
    fieldErrors.seniorRatePct = 'Financing cost cannot be solved at these rates and term.';
  }
  const calculationBlocked = blockingErrors.length > 0;
  const seniorDebtAmount = capitalStack.seniorDebtAmount;
  const mezzOrGrantAmount = capitalStack.mezzOrGrantAmount;
  const sponsorEquityAmount = capitalStack.sponsorEquityAmount;
  const originationFees = capitalStack.originationFees;
  const seniorOriginationFee = capitalStack.seniorOriginationFee;
  const mezzOriginationFee = capitalStack.mezzOriginationFee;
  const bondIssuanceCosts = capitalStack.bondIssuanceCosts;
  const constructionInterestReserve = capitalStack.constructionInterestReserve;
  const seniorCapitalizedInterest = capitalStack.seniorCapitalizedInterest;
  const mezzCapitalizedInterest = capitalStack.mezzCapitalizedInterest;
  const seniorEndingBalance = capitalStack.seniorEndingBalance;
  const mezzEndingBalance = capitalStack.mezzEndingBalance;
  const sponsorEquityUsedForOriginationFee = capitalStack.sponsorEquityUsedForOriginationFee;
  const mezzUsedForOriginationFee = capitalStack.mezzUsedForOriginationFee;
  const seniorUsedForOriginationFee = capitalStack.seniorUsedForOriginationFee;
  const totalDevelopmentCost = capitalStack.totalDevelopmentCost;
  const drawSchedule = capitalStack.drawSchedule;

  // Permanent Takeout Debt Service
  const rPermMonth = effectivePermRatePct / 100 / 12;
  const amortRaw = Number(state.permAmortYrs);
  // Issues/Problems Found: A zero or blank amortization was replaced with 30 years, and a negative term was clamped to one month.
  // Fix/Solution Applied: Leave monthly debt service, annual debt service, and DSCR unset when the term is not a positive number. There is no fallback term. (Batboy_Supreme)
  const amortBlocked = !Number.isFinite(amortRaw) || amortRaw <= 0;
  let monthlyPermanentDebtService: number | null = null;
  let annualPermanentDebtService: number | null = null;
  if (!amortBlocked) {
    const nPermMonths = amortRaw * 12;
    // Permanent takeout debt service is sized on the actual ending loan
    // balances, including all monthly capitalized construction interest.
    const monthlySeniorDebtService =
      seniorEndingBalance > 0
        ? rPermMonth > 0
          ? (seniorEndingBalance * (rPermMonth * Math.pow(1 + rPermMonth, nPermMonths))) /
            (Math.pow(1 + rPermMonth, nPermMonths) - 1)
          : seniorEndingBalance / nPermMonths
        : 0;
    const monthlyMezzDebtService =
      state.fundingMode === 'PRIVATE_LOAN' && mezzEndingBalance > 0
        ? mezzEndingBalance * (Math.max(0, state.mezzRatePct) / 100 / 12)
        : 0;
    const monthlyDebtCents = toCents(monthlySeniorDebtService + monthlyMezzDebtService);
    monthlyPermanentDebtService = fromCents(monthlyDebtCents);
    annualPermanentDebtService = fromCents(monthlyDebtCents * 12);
  }

  // Engineering, Egress, Civil Stormwater & Irrigation
  const buildingHeightFt =
    totalBuildingGSF > 0 ? Math.max(1, state.storiesAbove) * Math.max(8, state.floorHeightFt) : 0;
  const footprintSF = totalBuildingGSF / Math.max(1, state.storiesAbove);
  const requiredStairWidthIn = Math.ceil(
    totalOccupants * (state.sprinklered ? 0.2 : 0.3)
  );
  const requiredDoorWidthIn = Math.ceil(
    totalOccupants * (state.sprinklered ? 0.15 : 0.2)
  );
  const minExitsRequired =
    totalOccupants > 1000 ? 4 : totalOccupants > 500 ? 3 : totalOccupants > 0 ? 2 : 0;

  // Issues/Problems Found: Accessible parking was a flat 4% of all stalls, which does not match ADA 2010 Table 208.2 and was not counted per facility.
  // Fix/Solution Applied: Estimate stalls for each building use, apply Table 208.2 to that facility, and add one van space for every six accessible spaces. (Batboy_Supreme)
  let adaParkingTotal = 0;
  let adaVanSpaces = 0;
  for (const slot of activeSlots) {
    if (slot.archetype.isCivilInfrastructure) continue;
    const stalls = slot.gsf > 0 ? Math.ceil((slot.gsf / 1000) * 2.8) : 0;
    const ada = adaAccessibleSpaces(stalls);
    adaParkingTotal += ada.accessible;
    adaVanSpaces += ada.van;
  }

  // Issues/Problems Found: A non-numeric site area made stormwater flow NaN.
  // Fix/Solution Applied: Treat a non-numeric lot area as zero before the runoff math. (Batboy_Supreme)
  const lotAreaSF = Math.max(0, Number.isFinite(Number(state.lotAreaSF)) ? Number(state.lotAreaSF) : 0);
  const imperviousPct = Math.min(100, Math.max(0, Number.isFinite(Number(state.imperviousPct)) ? Number(state.imperviousPct) : 0));
  const imperviousAreaSF = lotAreaSF * (imperviousPct / 100);
  const imperviousAcres = imperviousAreaSF / 43560;
  const runoffCoefficientC = 0.15 + 0.75 * (imperviousPct / 100);
  const designRain = Number.isFinite(Number(state.designRainfallInHr))
    ? Math.max(0.1, Number(state.designRainfallInHr))
    : 0.1;
  const peakStormwaterCFS = runoffCoefficientC * designRain * (lotAreaSF / 43560);
  const requiredDetentionCF = peakStormwaterCFS * 3600 * 0.38;
  const requiredDetentionGallons = requiredDetentionCF * 7.48052;
  const npdesPermitRequired = lotAreaSF >= 43560;

  const weeklyIrrigationGallons =
    Math.max(0, state.irrigatedLandscapeSF) * 0.623 * 1.25;
  const irrigationZonesCount =
    state.irrigatedLandscapeSF > 0
      ? Math.max(1, Math.ceil(state.irrigatedLandscapeSF / 6500))
      : 0;
  const stormwaterHarvestOffsetPct =
    weeklyIrrigationGallons > 0
      ? Math.min(100, (requiredDetentionGallons / weeklyIrrigationGallons) * 100)
      : 0;

  const superConcreteCY = csiTotalsMap.d03 / Math.max(1, 960 * blendedLocationFactor);
  const belowGradeConcreteCY =
    totalBuildingGSF > 0 && Number(state.storiesBelow) > 0
      ? (footprintSF * Number(state.storiesBelow) * 0.45) / 27
      : 0;
  const concreteVolumeCY = superConcreteCY + belowGradeConcreteCY;
  const belowGradeExcavationCY =
    totalBuildingGSF > 0 && Number(state.storiesBelow) > 0
      ? (footprintSF * Number(state.storiesBelow) * Math.max(8, Number(state.floorHeightFt) || 12) * 1.15) / 27
      : 0;
  const rebarTons = concreteVolumeCY * 0.068;
  const structuralSteelTons =
    (csiTotalsMap.d05 + csiTotalsMap.d13 * 0.5) / Math.max(1, 5450 * blendedLocationFactor);

  const coolingTons = totalCoolingTonsSum;
  const heatingMBH = totalHeatingMBHSum;
  const ventilationCFM = totalOccupants * 15 + totalBuildingGSF * 0.06;
  const peakElectricalKVA = totalPeakKVASum;
  const mainServiceAmps480V = (peakElectricalKVA * 1000) / (480 * 1.732);
  const emergencyGeneratorKW = peakElectricalKVA * 0.28 * 0.8;
  const solarPVPotentialKW = (footprintSF * 0.52 * 16) / 1000;
  const domesticWaterPeakGPM = Math.round(totalOccupants * 0.22 + irrigationZonesCount * 12);
  const fireFlowGPM =
    totalBuildingGSF > 0
      ? totalBuildingGSF > 250000
        ? 2500
        : totalBuildingGSF > 50000
          ? 1500
          : 1000
      : 0;
  const sprinklerHeadsCount =
    totalBuildingGSF > 0 && state.sprinklered ? Math.ceil(totalBuildingGSF / 130) : 0;
  const elevatorsCount =
    totalBuildingGSF > 0 && (totalBuildingGSF > 35000 || state.storiesAbove >= 3)
      ? Math.max(1, Math.ceil(totalBuildingGSF / 55000))
      : 0;

  // All Trades Breakdown & Awarded Bids Buyout Variance
  const awardedBids = (state.bids || []).filter((b) => b.awarded);
  const tradeBreakdowns = TRADES_MASTER_LIST.map((t) => {
    const totalBudget = roundCents(t.csiKeys.reduce((s, k) => s + (csiTotalsMap[k] || 0), 0));
    const adjustedCrewRateHr = t.baseCrewRateHr * localContext.effectiveLabor;
    // Issues/Problems Found: Labor, material, and equipment were each rounded, so the three lines could miss the trade budget by a cent.
    // Fix/Solution Applied: Put the leftover cent on the largest of the three lines. (Batboy_Supreme)
    let laborAmount = roundCents(totalBudget * (t.laborSharePct / 100));
    let materialAmount = roundCents(totalBudget * (t.materialSharePct / 100));
    let equipmentAmount = roundCents(totalBudget * (t.equipmentSharePct / 100));
    const splitDrift = toCents(totalBudget) - toCents(laborAmount) - toCents(materialAmount) - toCents(equipmentAmount);
    if (splitDrift !== 0) {
      const largest = Math.max(laborAmount, materialAmount, equipmentAmount);
      if (largest === laborAmount) laborAmount = fromCents(toCents(laborAmount) + splitDrift);
      else if (largest === materialAmount) materialAmount = fromCents(toCents(materialAmount) + splitDrift);
      else equipmentAmount = fromCents(toCents(equipmentAmount) + splitDrift);
    }
    const estCrewHours = adjustedCrewRateHr > 0 ? laborAmount / adjustedCrewRateHr : 0;

    const matchingBids = awardedBids.filter((b) => b.tradeCode === t.tradeCode);
    const awardedBidAmount = roundCents(
      matchingBids.reduce(
        (sum, b) =>
          sum +
          (Number(b.baseBid || 0) + Number(b.alternates || 0) + Number(b.exclusionsAdj || 0)),
        0
      )
    );
    const bidVariance = awardedBidAmount > 0 ? roundCents(awardedBidAmount - totalBudget) : 0;

    return {
      tradeCode: t.tradeCode,
      tradeName: t.tradeName,
      csiLabel: t.csiLabel,
      role: t.role,
      adjustedCrewRateHr,
      productivityUnit: t.productivityUnit,
      totalBudget,
      laborAmount,
      materialAmount,
      equipmentAmount,
      estCrewHours,
      warrantyYears: t.warrantyYears,
      awardedBidAmount,
      bidVariance,
    };
  });

  const awardedBidsTotal = roundCents(
    tradeBreakdowns.reduce((sum, t) => sum + t.awardedBidAmount, 0)
  );
  const awardedTradesBudgetTotal = roundCents(
    tradeBreakdowns
      .filter((t) => t.awardedBidAmount > 0)
      .reduce((sum, t) => sum + t.totalBudget, 0)
  );
  const awardedBidsVariance = roundCents(awardedBidsTotal - awardedTradesBudgetTotal);

  // Facility Asset Lifecycle CapEx Schedule
  const capExSchedule = CAPEX_ASSET_CLASSES.map((c) => {
    const replacementCost = roundCents(totalHardCost * (c.shareOfHardCostPct / 100));
    const annualReserve = roundCents(replacementCost / Math.max(1, c.usefulLifeYears));
    return {
      id: c.id,
      assetClass: c.assetClass,
      usefulLifeYears: c.usefulLifeYears,
      replacementCost,
      annualReserve,
      pmFrequency: c.pmFrequency,
    };
  });
  // Issues/Problems Found: Capital-reserve lines were fractional, so a year of monthly reserves did not add back to the annual reserve.
  // Fix/Solution Applied: Round each reserve to the cent, then put the leftover cents on the last month of each year. (Batboy_Supreme)
  const annualCapExReserveTotal = sumMoney(capExSchedule.map((c) => c.annualReserve));
  const annualCapExCents = toCents(annualCapExReserveTotal);
  const capExMonthlyCents = Math.trunc(annualCapExCents / 12);
  const capExRemainderCents = annualCapExCents - capExMonthlyCents * 12;

  // 24-Month Operations, Maintenance & Financial Projection
  const months24: MonthlyProjectionRow[] = [];
  let cumulativeCashFlow: number | null = 0;

  for (let m = 1; m <= 24; m++) {
    const year: 1 | 2 = m <= 12 ? 1 : 2;
    const revEscalation = year === 2 ? 1 + state.yr2RevEscPct / 100 : 1.0;
    const opExEscalation = year === 2 ? 1 + state.yr2OpExEscPct / 100 : 1.0;
    const postWarrantyMult =
      m > state.warrantyMonths ? 1 + state.postWarrantyStepPct / 100 : 1.0;

    let grossPotentialRevenue = 0;
    let effectiveGrossIncome = 0;
    let operatingExpenses = 0;
    let maintenanceCost = 0;
    let weightedOccSum = 0;
    const slotBreakdown: MonthlyProjectionRow['slotBreakdown'] = {};

    activeSlots.forEach((slot) => {
      const occPct = Math.min(
        Math.min(100, Math.max(0, slot.stabilizedOccPct)),
        Math.max(0, slot.m1OccPct) + (m - 1) * Math.max(0, slot.monthlyAbsorptionPct)
      );
      weightedOccSum += occPct * slot.gsf;

      // Issues/Problems Found: Monthly revenue, operating cost, and maintenance were summed from fractional cents, so the year did not equal the months.
      // Fix/Solution Applied: Round each slot line to the cent before it is added into the month. (Batboy_Supreme)
      const potRev = roundCents(((slot.nsf * slot.effectiveRevRateSF) / 12) * revEscalation);
      const effRev = roundCents(potRev * (occPct / 100));
      const opEx = roundCents(
        ((slot.gsf * slot.effectiveOpExSF) / 12) *
          (0.65 + 0.35 * (occPct / 100)) *
          opExEscalation *
          localContext.effectiveCci
      );
      const maint = roundCents(
        ((slot.gsf * slot.effectiveMaintSF) / 12) *
          postWarrantyMult *
          opExEscalation *
          localContext.effectiveLabor
      );

      grossPotentialRevenue = sumMoney([grossPotentialRevenue, potRev]);
      effectiveGrossIncome = sumMoney([effectiveGrossIncome, effRev]);
      operatingExpenses = sumMoney([operatingExpenses, opEx]);
      maintenanceCost = sumMoney([maintenanceCost, maint]);

      slotBreakdown[slot.id] = {
        occupancyPct: occPct,
        revenue: effRev,
        opEx,
        maintenance: maint,
        noi: effRev - opEx - maint,
      };
    });

    const blendedOccupancyPct = totalGSF > 0 ? weightedOccSum / totalGSF : 0;
    const capExReserve = fromCents(
      capExMonthlyCents + (m === 12 || m === 24 ? capExRemainderCents : 0)
    );
    // Issues/Problems Found: The capital reserve was deducted inside NOI, and exit value was a gross cap rate with no sale cost.
    // Fix/Solution Applied: NOI is income after operating expenses and maintenance. The reserve and debt service come off below NOI, and sale cost comes off the cap-rate value. (Batboy_Supreme)
    const netOperatingIncome = sumMoney([
      effectiveGrossIncome,
      -operatingExpenses,
      -maintenanceCost,
    ]);
    const debtService = monthlyPermanentDebtService;
    const netCashFlow =
      debtService == null
        ? null
        : sumMoney([netOperatingIncome, -capExReserve, -debtService]);
    cumulativeCashFlow =
      netCashFlow == null || cumulativeCashFlow == null
        ? null
        : sumMoney([cumulativeCashFlow, netCashFlow]);
    const dscr =
      debtService == null ? null : debtService > 0 ? netOperatingIncome / debtService : 0;

    months24.push({
      month: m,
      year,
      blendedOccupancyPct,
      grossPotentialRevenue,
      effectiveGrossIncome,
      operatingExpenses,
      maintenanceCost,
      capExReserve,
      netOperatingIncome,
      debtService,
      netCashFlow,
      cumulativeCashFlow,
      dscr,
      slotBreakdown,
    });
  }

  const sumYear = (rows: MonthlyProjectionRow[]) => ({
    grossPotentialRev: sumMoney(rows.map((r) => r.grossPotentialRevenue)),
    egi: sumMoney(rows.map((r) => r.effectiveGrossIncome)),
    opEx: sumMoney(rows.map((r) => r.operatingExpenses)),
    maintenance: sumMoney(rows.map((r) => r.maintenanceCost)),
    capEx: sumMoney(rows.map((r) => r.capExReserve)),
    noi: sumMoney(rows.map((r) => r.netOperatingIncome)),
    debtService: rows.some((r) => r.debtService == null)
      ? null
      : sumMoney(rows.map((r) => r.debtService as number)),
    netCashFlow: rows.some((r) => r.netCashFlow == null)
      ? null
      : sumMoney(rows.map((r) => r.netCashFlow as number)),
  });

  const year1Summary = sumYear(months24.slice(0, 12));
  const year2Summary = sumYear(months24.slice(12, 24));
  const twoYearCumulativeNOI = sumMoney([year1Summary.noi, year2Summary.noi]);
  // Issues/Problems Found: Year 1 DSCR was worked out inside the warning component instead of in the engine, so the model did not expose it.
  // Fix/Solution Applied: Compute year1DSCR here the same way as year2DSCR: empty when there is no permanent debt service figure, 0 when debt service is 0. (Batboy_Supreme)
  const year1DSCR =
    annualPermanentDebtService == null
      ? null
      : annualPermanentDebtService > 0
        ? year1Summary.noi / annualPermanentDebtService
        : 0;

  // Issues/Problems Found: Breakeven was the first month with a positive cash flow, even when the project was still behind on a cumulative basis.
  // Fix/Solution Applied: Breakeven is the first month whose cumulative cash flow is no longer negative. (Batboy_Supreme)
  const firstPos = months24.find(
    (r) => r.cumulativeCashFlow != null && r.cumulativeCashFlow >= 0
  );
  const breakevenMonth = firstPos ? firstPos.month : null;

  const stabilizedYieldOnCostPct =
    totalDevelopmentCost > 0 ? (year2Summary.noi / totalDevelopmentCost) * 100 : 0;
  const hasDebtService = annualPermanentDebtService != null && annualPermanentDebtService > 0;
  const year2DSCR =
    annualPermanentDebtService == null
      ? null
      : hasDebtService
        ? year2Summary.noi / annualPermanentDebtService
        : 0;
  // Issues/Problems Found: A saved project with no exit sale cost field was given 2%, which lowered its exit value from what it showed before the field existed.
  // Fix/Solution Applied: A missing field uses the legacy 0%, so older projects keep their exit value. New projects still default to 2%. (Batboy_Supreme)
  const saleCostRaw = state.exitSaleCostPct === undefined ? LEGACY_EXIT_SALE_COST_PCT : Number(state.exitSaleCostPct);
  const saleCostPct = Math.min(100, Math.max(0, Number.isFinite(saleCostRaw) ? saleCostRaw : 2));
  // Issues/Problems Found: A 0% cap rate divided into nothing and the value was reported as $0.
  // Fix/Solution Applied: Leave the value unset and keep the cap-rate error when the rate is not greater than zero. Sale cost is still deducted when the rate is valid. (Batboy_Supreme)
  const capRate = Number(state.exitCapRatePct);
  const impliedStabilizedValue =
    Number.isFinite(capRate) && capRate > 0
      ? roundCents((year2Summary.noi / (capRate / 100)) * (1 - saleCostPct / 100))
      : null;

  // Readiness & Quality Metrics
  const openRedlines = state.redlines.filter((r) => r.status !== 'Closed');
  const redlineOpenCostImpact = openRedlines.reduce((s, r) => s + Number(r.costImpact || 0), 0);
  const redlineScheduleImpactDays = openRedlines.reduce(
    (s, r) => s + Number(r.scheduleDays || 0),
    0
  );
  const blueprintCompletionPct =
    state.redlines.length > 0
      ? (state.redlines.filter((r) => r.status === 'Closed').length / state.redlines.length) *
        100
      : 100;

  const stateBlueprintChecks = getStateBlueprintChecks(state.stateCode, localContext);
  const baseSheetKeys = BLUEPRINT_DISCIPLINES.flatMap((d) =>
    d.checks.map((_, idx) => `${d.prefix}-${idx}`)
  );
  const allSheetKeys = [...baseSheetKeys, ...stateBlueprintChecks.map((c) => c.checkKey)];
  const checkedSheetItems = allSheetKeys.filter((k) => Boolean(state.sheetChecks[k])).length;
  const sheetChecklistPct =
    allSheetKeys.length > 0 ? Math.min(100, (checkedSheetItems / allSheetKeys.length) * 100) : 0;

  const cxVals = Object.values(state.commissioningChecks);
  const commissioningPct =
    cxVals.length > 0 ? (cxVals.filter(Boolean).length / cxVals.length) * 100 : 0;

  const punchlistTotal = Number(state.punchlistTotal) || 0;
  const punchlistClosed = Number(state.punchlistClosed) || 0;
  const punchlistCompletionPct =
    punchlistTotal > 0
      ? Math.min(100, (Math.max(0, punchlistClosed) / punchlistTotal) * 100)
      : 100;

  const stateCloseoutGates = getStateCloseoutGates(state.stateCode, localContext);
  const baseCloseoutKeys = [
    'aia_g704',
    'final_co',
    'cobie_bim',
    'om_manuals',
    'warranties',
    'lien_waivers',
    'swppp_not',
    'staff_training',
  ];
  const allCloseoutKeys = [
    ...baseCloseoutKeys,
    ...stateCloseoutGates.map((g) => g.checkKey),
  ];
  const checkedCloseoutItems = allCloseoutKeys.filter((k) =>
    Boolean(state.closeoutChecks[k])
  ).length;
  const rawCloseoutReadinessPct =
    allCloseoutKeys.length > 0
      ? Math.min(100, (checkedCloseoutItems / allCloseoutKeys.length) * 100)
      : 0;
  const turnoverReadinessPct =
    punchlistTotal > 0
      ? rawCloseoutReadinessPct * 0.75 + punchlistCompletionPct * 0.25
      : rawCloseoutReadinessPct;

  const retainageHeldAmount = totalHardCost * (Math.max(0, state.retainageHeldPct) / 100);

  // Compliance readiness (scoped to active state + local AHJ + active building/infrastructure archetypes)
  const activeTypesSet = expandComplianceArchetypes(activeSlots.map((s) => s.type));
  const applicableStandards = US_COMPLIANCE_LIBRARY.filter((std) => {
    const stateOk = !std.stateScope || std.stateScope.includes(state.stateCode);
    const metroOk =
      !std.metroOnlyTag || !localContext.excludedMetroTags.has(std.metroOnlyTag);
    const archetypeOk =
      !std.applicableArchetypes ||
      activeTypesSet.size === 0 ||
      std.applicableArchetypes.some((a) => activeTypesSet.has(a));
    return stateOk && metroOk && archetypeOk;
  });
  const compliantCount = applicableStandards.filter((std) => {
    const st = state.complianceAuditStatus[std.id] || 'In Review';
    return st === 'Compliant' || st === 'N/A';
  }).length;
  const complianceScorePct =
    applicableStandards.length > 0
      ? (compliantCount / applicableStandards.length) * 100
      : 100;

  return {
    jurisdiction,
    localContext,
    blendedLocationFactor,
    activeSlots,
    totalGSF,
    totalNSF,
    totalBuildingGSF,
    totalCivilSiteGSF,
    overallEfficiencyPct: totalGSF > 0 ? (totalNSF / totalGSF) * 100 : 0,
    totalOccupants,
    weightedEUI: totalGSF > 0 ? weightedEUISum / totalGSF : 0,
    csiResults,
    csiTotalsMap,
    directTradeSubtotal,
    markupBasisMode,
    burdenedConstructionSubtotal,
    gcConditions,
    gcFee,
    insuranceAndBonding,
    stateSalesTaxAllowance,
    taxableMaterialShare: effectiveMaterialShare,
    designContingency,
    constContingency,
    ownerContingency,
    ownerReserve,
    escalationAllowance,
    effectiveEscalationPct: escalationFactor * 100,
    approvedChangeOrdersTotal,
    approvedChangeOrderDays,
    totalHardCost,
    aeFees,
    permitsAndInspections,
    developerFee,
    totalSoftCost,
    preFinanceCost,
    seniorDebtAmount,
    mezzOrGrantAmount,
    effectiveSeniorRatePct,
    effectivePermRatePct,
    originationFees,
    seniorOriginationFee,
    mezzOriginationFee,
    bondIssuanceCosts,
    constructionInterestReserve,
    seniorCapitalizedInterest,
    mezzCapitalizedInterest,
    seniorEndingBalance,
    mezzEndingBalance,
    sponsorEquityUsedForOriginationFee,
    mezzUsedForOriginationFee,
    seniorUsedForOriginationFee,
    totalDevelopmentCost,
    sponsorEquityAmount,
    drawSchedule,
    monthlyPermanentDebtService,
    annualPermanentDebtService,
    buildingHeightFt,
    footprintSF,
    requiredStairWidthIn,
    requiredDoorWidthIn,
    minExitsRequired,
    adaParkingTotal,
    adaVanSpaces,
    imperviousAreaSF,
    imperviousAcres,
    runoffCoefficientC,
    peakStormwaterCFS,
    requiredDetentionCF,
    requiredDetentionGallons,
    npdesPermitRequired,
    weeklyIrrigationGallons,
    irrigationZonesCount,
    stormwaterHarvestOffsetPct,
    concreteVolumeCY,
    rebarTons,
    structuralSteelTons,
    coolingTons,
    heatingMBH,
    ventilationCFM,
    peakElectricalKVA,
    mainServiceAmps480V,
    emergencyGeneratorKW,
    solarPVPotentialKW,
    domesticWaterPeakGPM,
    fireFlowGPM,
    sprinklerHeadsCount,
    elevatorsCount,
    tradeBreakdowns,
    capExSchedule,
    annualCapExReserveTotal,
    months24,
    year1Summary,
    year2Summary,
    twoYearCumulativeNOI,
    breakevenMonth,
    stabilizedYieldOnCostPct,
    year1DSCR,
    year2DSCR,
    hasDebtService,
    impliedStabilizedValue,
    inputErrors,
    fieldErrors,
    blockingErrors,
    calculationBlocked,
    redlineOpenCostImpact,
    redlineScheduleImpactDays,
    blueprintCompletionPct,
    sheetChecklistPct,
    commissioningPct,
    punchlistCompletionPct,
    turnoverReadinessPct,
    awardedBidsTotal,
    awardedTradesBudgetTotal,
    awardedBidsVariance,
    retainageHeldAmount,
    complianceScorePct,
    belowGradeExcavationCY,
  };
}

export function adaAccessibleSpaces(stalls: number): { accessible: number; van: number } {
  const count = Math.max(0, Math.floor(Number(stalls) || 0));
  if (count <= 0) return { accessible: 0, van: 0 };
  let accessible: number;
  if (count <= 25) accessible = 1;
  else if (count <= 50) accessible = 2;
  else if (count <= 75) accessible = 3;
  else if (count <= 100) accessible = 4;
  else if (count <= 150) accessible = 5;
  else if (count <= 200) accessible = 6;
  else if (count <= 300) accessible = 7;
  else if (count <= 400) accessible = 8;
  else if (count <= 500) accessible = 9;
  else if (count <= 1000) accessible = Math.ceil(count * 0.02);
  else accessible = 20 + Math.ceil((count - 1000) / 100);
  return { accessible, van: Math.ceil(accessible / 6) };
}

export function toCents(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

export function roundCents(n: number): number {
  return fromCents(toCents(n));
}

export function sumMoney(values: number[]): number {
  let cents = 0;
  for (const value of values) cents += toCents(value);
  return fromCents(cents);
}

export function gatedAmount(
  blocked: boolean,
  errors: string[],
  value: number | null | undefined,
  format: (n: number) => string,
  headline = false
): string {
  // Issues/Problems Found: A blocked project still printed dollar totals and ratios next to the error.
  // Fix/Solution Applied: When the project is blocked, show the first blocking error on the headline total and a dash for every other money or ratio figure. (Batboy_Supreme)
  if (blocked) return headline ? errors[0] || '—' : '—';
  if (value == null || !Number.isFinite(value)) return '—';
  return format(value);
}

export function formatCurrencyCompact(value: number): string {
  if (!Number.isFinite(value)) return '$0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  return `${sign}$${Math.round(abs).toLocaleString('en-US')}`;
}

export function formatCurrencyFull(value: number): string {
  if (!Number.isFinite(value)) return '$0';
  const sign = value < 0 ? '-' : '';
  return `${sign}$${Math.round(Math.abs(value)).toLocaleString('en-US')}`;
}

// Issues/Problems Found: Hourly crew rates were rounded to whole dollars, so cents were lost.
// Fix/Solution Applied: A money format with two decimal places for small unit rates. (Batboy_Supreme)
export function formatCurrencyCents(value: number): string {
  if (!Number.isFinite(value)) return '$0.00';
  const sign = value < 0 ? '-' : '';
  return `${sign}$${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatArea(sf: number, system: 'Imperial' | 'Metric'): string {
  if (system === 'Metric') {
    const sqm = sf * 0.092903;
    return `${Math.round(sqm).toLocaleString('en-US')} m²`;
  }
  return `${Math.round(sf).toLocaleString('en-US')} SF`;
}
