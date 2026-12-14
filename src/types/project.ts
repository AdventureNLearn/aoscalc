export type RoleId =
  | 'ALL'
  | 'ARCH'
  | 'CIVIL'
  | 'STRUCT'
  | 'MEP'
  | 'EST'
  | 'GC'
  | 'FIN'
  | 'FM'
  | 'CODE';

export type TabId =
  | 'landing'
  | 'dashboard'
  | 'intake'
  | 'design'
  | 'engineering'
  | 'estimating'
  | 'trades'
  | 'financing'
  | 'construction'
  | 'projection'
  | 'compliance';

export type UseTypeSectorId =
  | 'RESIDENTIAL'
  | 'COMMERCIAL'
  | 'RETAIL_HOSPITALITY'
  | 'HEALTHCARE'
  | 'SCIENCE_INDUSTRIAL'
  | 'CIVIC_EDUCATION_ASSEMBLY'
  | 'TRANSIT_AVIATION_PARKING'
  | 'HEAVY_CIVIL_SITE';

export interface UseTypeSectorMeta {
  id: UseTypeSectorId;
  name: string;
  shortName: string;
  summary: string;
}

export type FacilityArchetypeKey =
  // 1. Residential & Multifamily Housing
  | 'Residential_Single'
  | 'Residential_Townhome'
  | 'Residential_Multi'
  | 'Residential_HighRise_Condo'
  // 2. Commercial Office, Workplace & Interior TI
  | 'Commercial_Office'
  | 'Commercial_MassTimber_Creative'
  | 'Commercial_Flex_Coworking'
  | 'Tenant_Improvement_Renovation'
  // 3. Retail, Dining, Automotive & Hospitality
  | 'Retail_Hospitality'
  | 'Grocery_Supermarket'
  | 'Restaurant_Foodservice'
  | 'Auto_Service_Dealership'
  | 'Hotel_FullService'
  // 4. Healthcare, Outpatient & Senior Living
  | 'Healthcare_Hospital'
  | 'Medical_Office_ASC'
  | 'Behavioral_Rehab_Center'
  | 'Senior_Assisted_Living'
  // 5. Life Sciences, Industrial, Ag & Mission Critical
  | 'Lab_LifeScience'
  | 'Cleanroom_Semiconductor'
  | 'Data_Center'
  | 'Industrial_Mfg'
  | 'Cold_Storage_Logistics'
  | 'Self_Storage_Flex'
  | 'Agri_ControlledEnv_Barn'
  // 6. Education, Childcare, Community, Sports & Public Safety
  | 'Education_Campus'
  | 'Childcare_EarlyEd'
  | 'HigherEd_University_STEM'
  | 'Religious_Community_Center'
  | 'Stadium_Arena'
  | 'Convention_PerformingArts'
  | 'Public_Safety_Essential'
  // 7. Aviation, Transit & Structured Parking
  | 'Airport_Aviation'
  | 'Rail_Transit_Station'
  | 'Parking_Transit'
  // 8. Heavy Civil, DOT, Water, Energy & Site Infrastructure
  | 'Bridge_Highway'
  | 'Water_Wastewater'
  | 'Marine_Port_Waterfront'
  | 'Solar_BESS_Microgrid'
  | 'Stormwater_Civil'
  | 'Landscape_Irrigation';


export type CSIDivisionKey =
  | 'd01'
  | 'd02'
  | 'd03'
  | 'd04'
  | 'd05'
  | 'd06'
  | 'd07'
  | 'd08'
  | 'd09'
  | 'd10'
  | 'd13'
  | 'd14'
  | 'd21'
  | 'd22'
  | 'd23'
  | 'd25'
  | 'd26'
  | 'd27'
  | 'd31'
  | 'd32'
  | 'd33'
  | 'd34'
  | 'd40';

export type RegulatoryDomainId =
  | 'DOM_01'
  | 'DOM_02'
  | 'DOM_03'
  | 'DOM_04'
  | 'DOM_05'
  | 'DOM_06'
  | 'DOM_07'
  | 'DOM_08'
  | 'DOM_09'
  | 'DOM_10'
  | 'DOM_11'
  | 'DOM_12'
  | 'DOM_13'
  | 'DOM_14'
  | 'DOM_15';

export type CodeEnforcementModel =
  | 'Statewide Mandatory'
  | 'Statewide Min / Local Amend'
  | 'Home-Rule / Local AHJ';

export type CodeStringencyTier =
  | 'Ultra-Strict'
  | 'Enhanced'
  | 'Standard Model'
  | 'Local AHJ';

export type CodeReciprocityGroup =
  | 'IBC-2024'
  | 'IBC-2021'
  | 'IBC-2018'
  | 'CA-T24'
  | 'FL-FBC'
  | 'NY-NYC'
  | 'HOME-RULE'
  | 'TROPICAL-TERRITORY';

export interface USJurisdiction {
  code: string;
  name: string;
  cci: number;
  labor: number;
  tax: number;
  climate: string;
  seismic: string;
  windMph: number;
  frostDepthIn: number;
  adoptedCode: string;
  enforcementModel: CodeEnforcementModel;
  buildingCodeFamily: string;
  energyCode: string;
  energyRank: number; // 1=Basic/Local, 2=IECC 2015-18, 3=IECC 2021/90.1-2019, 4=IECC 2024/Stretch, 5=Ultra-Strict (CA/WA/MA/DC/NY)
  plumbingCode: string;
  accessibilityCode: string;
  accessibilityExceedsADA: boolean;
  oshaRegime: string;
  stormwaterAuthority: string;
  specialtyCodes: string[];
  stringencyTier: CodeStringencyTier;
  reciprocityGroup: CodeReciprocityGroup;
}

export interface FacilityArchetype {
  key: FacilityArchetypeKey;
  shortCode: string;
  sector: UseTypeSectorId;
  label: string;
  summary: string;
  ibcGroup: string;
  recommendedConstructionType: string;
  programUnitLabel: string;
  sfPerProgramUnit: number;
  baseCostSF: number;
  efficiencyRatio: number;
  occupantLoadFactor: number;
  euiKbtuSF: number;
  coolingSfPerTon: number;
  electricalWattsPerSF: number;
  maintenanceSFAnnual: number;
  revenueModelLabel: string;
  defaultRevPerSFAnnual: number;
  defaultOpExPerSFAnnual: number;
  isCivilInfrastructure: boolean;
  complianceParentKey?: FacilityArchetypeKey;
  weights: Record<CSIDivisionKey, number>;
}

export interface CSIDivisionMeta {
  key: CSIDivisionKey;
  code: string;
  name: string;
  primaryTrade: string;
  ownerRole: RoleId;
  unitLabel: string;
  benchmarkUnitRate: number;
}

export interface TradeDefinition {
  tradeCode: string;
  tradeName: string;
  csiKeys: CSIDivisionKey[];
  csiLabel: string;
  baseCrewRateHr: number;
  productivityUnit: string;
  equipmentSharePct: number;
  materialSharePct: number;
  laborSharePct: number;
  warrantyYears: number;
  role: RoleId;
}

export interface UseTypeSlot {
  id: number;
  active: boolean;
  type: FacilityArchetypeKey;
  customLabel?: string;
  gsf: number;
  customCostSF: number;
  m1OccPct: number;
  monthlyAbsorptionPct: number;
  stabilizedOccPct: number;
  customRevRateSF: number;
  customOpExSF: number;
  customMaintSF: number;
}

export interface BlueprintRedline {
  id: string;
  sheet: string;
  discipline: string;
  severity: 'Critical' | 'Major' | 'Minor';
  description: string;
  codeRef: string;
  costImpact: number;
  scheduleDays: number;
  status: 'Open' | 'In Review' | 'Closed';
}

export interface SubcontractorBid {
  id: string;
  tradeCode: string;
  bidderName: string;
  baseBid: number;
  alternates: number;
  exclusionsAdj: number;
  bonded: boolean;
  awarded: boolean;
}

export interface ScheduleMilestone {
  wbs: string;
  phase: string;
  durationMonths: number;
  predecessor: string;
  pctComplete: number;
}

export interface ChangeOrderItem {
  id: string;
  tradeCode: string;
  reason: string;
  amount: number;
  daysAdded: number;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface CapExAssetItem {
  id: string;
  assetClass: string;
  usefulLifeYears: number;
  replacementPctOfHardCost: number;
  pmFrequency: string;
}

export type ComplianceScopeMode =
  | 'STATE_ALL_TYPES'
  | 'STATE_PROGRAM'
  | 'ALL_US';

export interface RegulatorySubCategory {
  id: string;
  name: string;
  stateScope?: string[]; // undefined = universal national baseline; defined = state/regional/metro specialty sub-category
  isMetroOverlay?: boolean;
  metroOnlyTag?: string; // e.g., 'NYC', 'CHICAGO', 'TX_WPI8' — suppressed when user enters another locality in that state
}

export interface RegulatoryDomainMeta {
  id: RegulatoryDomainId;
  num: string;
  name: string;
  shortName: string;
  subCategories: RegulatorySubCategory[]; // Up to 15 sub-categories per primary domain
}

export type CodeEquivalencyLevel =
  | 'FEDERAL_FLOOR'
  | 'MODEL_BASELINE'
  | 'EXCEEDS_BASELINE'
  | 'STATE_CUSTOM';

export interface ComplianceStandard {
  id: string;
  domainId: RegulatoryDomainId;
  domainName: string;
  subCategoryId: string;
  subCategoryName: string;
  code: string;
  authority: string;
  scope: string;
  phases: string[];
  roles: RoleId[];
  applicableArchetypes?: FacilityArchetypeKey[];
  stateScope?: string[]; // undefined = applies nationwide across all 56 US jurisdictions
  metroOnlyTag?: string; // e.g., 'NYC', 'CHICAGO', 'TX_WPI8'
  equivalencyLevel: CodeEquivalencyLevel;
  crossRefNote: string;
}

export type MarkupBasisMode = 'STANDARD_COMMERCIAL' | 'SIMPLE_DIRECT';

export interface ProjectState {
  projectName: string;
  stateCode: string;
  countyName: string;
  cityName: string;
  localAhjPresetId: string;
  localCciAdjPct: number;
  localTaxAddPct: number;
  localCodeNote: string;
  currentPhase: string;
  measurementSystem: 'Imperial' | 'Metric';
  ibcConstructionType: string;
  storiesAbove: number;
  storiesBelow: number;
  floorHeightFt: number;
  windowToWallPct: number;
  sprinklered: boolean;
  lotAreaSF: number;
  imperviousPct: number;
  irrigatedLandscapeSF: number;
  designRainfallInHr: number;
  soilBearingPSF: number;
  // Cost & Markup settings
  markupBasisMode?: MarkupBasisMode;
  gcConditionsPct: number;
  gcFeePct: number;
  insuranceBondPct: number;
  designContingencyPct: number;
  constContingencyPct: number;
  ownerContingencyPct: number;
  escalationPct: number;
  aeFeePct: number;
  permitsInspectionPct: number;
  developerFeePct: number;
  landCost: number;
  ffeCost: number;
  // Financing & Capital Stack
  fundingMode: 'PRIVATE_LOAN' | 'PUBLIC_BOND';
  seniorDebtPct: number;
  seniorRatePct: number;
  /** Legacy senior-only origination fee rate; retained for saved-project compatibility. */
  originationFeePct: number;
  /** Optional explicit senior origination fee rate; falls back to originationFeePct. */
  seniorOriginationFeePct?: number;
  /** Optional mezzanine origination fee rate; defaults to 0%. */
  mezzOriginationFeePct?: number;
  seniorOriginationFeeBasis?: 'SENIOR_COMMITMENT' | 'TOTAL_DEBT_COMMITMENTS';
  mezzOriginationFeeBasis?: 'MEZZ_COMMITMENT' | 'TOTAL_DEBT_COMMITMENTS';
  /** Grants are excluded from mezzanine lender fees unless explicitly enabled. */
  mezzOriginationFeeAppliesToGrant?: boolean;
  /** Separate bond issuance cost rate; defaults to 0% and is not a loan origination fee. */
  bondIssuanceCostPct?: number;
  mezzOrGrantPct: number;
  mezzRatePct: number;
  permRatePct: number;
  permAmortYrs: number;
  exitCapRatePct: number;
  exitSaleCostPct: number;
  constMonths: number;
  operatingReserve: number;
  // 24-Month Projection parameters
  yr2RevEscPct: number;
  yr2OpExEscPct: number;
  warrantyMonths: number;
  postWarrantyStepPct: number;
  // Overrides & Dynamic Lists
  csiUserMultipliers: Partial<Record<CSIDivisionKey, number>>;
  useTypes: UseTypeSlot[];
  redlines: BlueprintRedline[];
  sheetChecks: Record<string, boolean>;
  bids: SubcontractorBid[];
  milestones: ScheduleMilestone[];
  changeOrders: ChangeOrderItem[];
  commissioningChecks: Record<string, boolean>;
  closeoutChecks: Record<string, boolean>;
  retainageHeldPct: number;
  punchlistTotal: number;
  punchlistClosed: number;
  complianceAuditStatus: Record<string, 'Compliant' | 'In Review' | 'Action Required' | 'N/A'>;
}
