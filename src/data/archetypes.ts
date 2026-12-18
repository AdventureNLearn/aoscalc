import {
  CSIDivisionMeta,
  FacilityArchetype,
  FacilityArchetypeKey,
  ProjectState,
  RoleId,
  TradeDefinition,
  UseTypeSectorId,
  UseTypeSectorMeta,
} from '../types/project';

export const USE_TYPE_BENCHMARK_EFFECTIVE_DATE = 'Q1 2026 Editable US Baseline Benchmarks';

export const USE_TYPE_SECTORS: UseTypeSectorMeta[] = [
  {
    id: 'RESIDENTIAL',
    name: 'Residential & Multifamily Housing',
    shortName: 'Residential',
    summary: 'Custom single-family homes, attached townhomes, podium apartments, and high-rise condominium towers.',
  },
  {
    id: 'COMMERCIAL',
    name: 'Commercial Office, Workplace & Interior TI',
    shortName: 'Commercial & TI',
    summary: 'Class-A corporate towers, mass timber workplaces, flex R&D suites, and interior tenant improvements (TI) / renovations.',
  },
  {
    id: 'RETAIL_HOSPITALITY',
    name: 'Retail, Dining, Automotive & Hospitality',
    shortName: 'Retail, Auto & Hotel',
    summary: 'Neighborhood retail, grocery anchors, NFPA 96 commercial kitchens, auto service/dealerships, and hotels.',
  },
  {
    id: 'HEALTHCARE',
    name: 'Healthcare, Outpatient & Senior Living',
    shortName: 'Healthcare & Senior',
    summary: 'Acute inpatient surgical hospitals, ambulatory surgery MOBs, behavioral rehab, and assisted living.',
  },
  {
    id: 'SCIENCE_INDUSTRIAL',
    name: 'Science, Industrial, Ag & Mission Critical',
    shortName: 'Industrial, Lab & Ag',
    summary: 'Wet R&D labs, cleanrooms, data centers, warehouses, cold storage, self-storage, and controlled-environment agriculture.',
  },
  {
    id: 'CIVIC_EDUCATION_ASSEMBLY',
    name: 'Education, Childcare, Civic, Sports & Safety',
    shortName: 'Civic, Ed & Community',
    summary: 'K-12 schools, childcare/early ed, universities, community/worship halls, stadiums, performing arts, and public safety.',
  },
  {
    id: 'TRANSIT_AVIATION_PARKING',
    name: 'Aviation, Transit & Mobility',
    shortName: 'Aviation & Transit',
    summary: 'Airport terminals and aprons, passenger rail/light-rail stations, and structured EV parking garages.',
  },
  {
    id: 'HEAVY_CIVIL_SITE',
    name: 'Heavy Civil, DOT, Water, Energy & Site',
    shortName: 'Heavy Civil & Site',
    summary: 'AASHTO bridges, water treatment plants, marine ports/piers, solar BESS microgrids, MS4 basins, and parks.',
  },
];

export const ROLES_DIRECTORY: { id: RoleId; title: string; summary: string }[] = [
  { id: 'ALL', title: 'All Disciplines (Full Lifecycle)', summary: 'Unfiltered master access across all tabs and trades' },
  { id: 'ARCH', title: 'Architect / Principal Designer', summary: 'Programming, envelope, code egress, drawings, specifications' },
  { id: 'CIVIL', title: 'Civil, Bridge, Stormwater & Landscape', summary: 'Hydrology, MS4 detention, irrigation, earthwork, AASHTO/FAA' },
  { id: 'STRUCT', title: 'Structural & Foundation Engineer', summary: 'Gravity, lateral wind/seismic, concrete, long-span steel' },
  { id: 'MEP', title: 'MEP / Fire Protection / IT Engineer', summary: 'HVAC plants, electrical gear, plumbing, sprinklers, low-voltage' },
  { id: 'EST', title: 'Chief Estimator / Quantity Surveyor', summary: 'CSI 01–48 takeoffs, state CCI/labor indices, bid leveling' },
  { id: 'GC', title: 'General Contractor / Construction Ops', summary: 'CPM schedule, subcontracts, field change orders, commissioning' },
  { id: 'FIN', title: 'Developer / Financial Analyst / Lender', summary: 'Capital stack, bond/debt draws, DSCR, 24-month cash flow' },
  { id: 'FM', title: 'Facility & Maintenance Director', summary: 'Asset register, CapEx reserves, post-warranty operations' },
  { id: 'CODE', title: 'Code Consultant / AHJ Plan Reviewer', summary: 'Blueprint redlines, ADA/IBC/NFPA/EPA compliance audits' },
];

export const CSI_DIVISIONS_META: CSIDivisionMeta[] = [
  { key: 'd01', code: 'Div 01', name: 'General Requirements, Site Safety & Quality Control', primaryTrade: 'General Conditions & Field Ops', ownerRole: 'GC', unitLabel: 'Months', benchmarkUnitRate: 68000 },
  { key: 'd02', code: 'Div 02', name: 'Existing Conditions, Demolition, Abatement & Survey', primaryTrade: 'Demolition & Site Prep', ownerRole: 'CIVIL', unitLabel: 'SF', benchmarkUnitRate: 4.5 },
  { key: 'd03', code: 'Div 03', name: 'Cast-in-Place, Precast & Post-Tensioned Concrete', primaryTrade: 'Structural Concrete', ownerRole: 'STRUCT', unitLabel: 'CY', benchmarkUnitRate: 960 },
  { key: 'd04', code: 'Div 04', name: 'Unit Masonry, Structural Brick & Architectural Stone', primaryTrade: 'Masonry & Stonework', ownerRole: 'ARCH', unitLabel: 'SF', benchmarkUnitRate: 52 },
  { key: 'd05', code: 'Div 05', name: 'Structural Steel, Long-Span Trusses & Misc. Metals', primaryTrade: 'Structural Steel & Ironwork', ownerRole: 'STRUCT', unitLabel: 'Tons', benchmarkUnitRate: 5450 },
  { key: 'd06', code: 'Div 06', name: 'Rough Carpentry, Mass Timber & Architectural Millwork', primaryTrade: 'Carpentry & Millwork', ownerRole: 'ARCH', unitLabel: 'SF', benchmarkUnitRate: 18 },
  { key: 'd07', code: 'Div 07', name: 'Waterproofing, Thermal Insulation, Roofing & Deck Membranes', primaryTrade: 'Roofing & Waterproofing', ownerRole: 'ARCH', unitLabel: 'SF', benchmarkUnitRate: 28 },
  { key: 'd08', code: 'Div 08', name: 'Curtainwall, Glazing, Blast/Hurricane Openings & Doors', primaryTrade: 'Glazing & Openings', ownerRole: 'ARCH', unitLabel: 'SF', benchmarkUnitRate: 118 },
  { key: 'd09', code: 'Div 09', name: 'Drywall Framing, Acoustical Ceilings, Flooring & Coatings', primaryTrade: 'Interior Finishes', ownerRole: 'ARCH', unitLabel: 'SF', benchmarkUnitRate: 38 },
  { key: 'd10', code: 'Div 10–12', name: 'Specialties, Clinical/Foodservice/Lab Equip & Furnishings', primaryTrade: 'Specialties & Equipment', ownerRole: 'ARCH', unitLabel: 'LS', benchmarkUnitRate: 1 },
  { key: 'd13', code: 'Div 13', name: 'Special Construction (Retractable Roofs, Cleanrooms, Vaults)', primaryTrade: 'Special Structures', ownerRole: 'STRUCT', unitLabel: 'SF', benchmarkUnitRate: 145 },
  { key: 'd14', code: 'Div 14', name: 'Elevators, Escalators, Passenger Boarding Bridges & Baggage', primaryTrade: 'Conveying Equipment', ownerRole: 'MEP', unitLabel: 'Units', benchmarkUnitRate: 265000 },
  { key: 'd21', code: 'Div 21', name: 'Fire Suppression, Standpipes, Deluge/Foam & Fire Pumps', primaryTrade: 'Fire Protection', ownerRole: 'MEP', unitLabel: 'SF', benchmarkUnitRate: 8.8 },
  { key: 'd22', code: 'Div 22', name: 'Domestic Plumbing, Sanitary, Roof Drainage & Medical Gas', primaryTrade: 'Plumbing & Process Piping', ownerRole: 'MEP', unitLabel: 'SF', benchmarkUnitRate: 19.5 },
  { key: 'd23', code: 'Div 23', name: 'HVAC Central Plant, Chillers, DOAS, VRF & Sheet Metal', primaryTrade: 'Mechanical / HVAC', ownerRole: 'MEP', unitLabel: 'Tons', benchmarkUnitRate: 12800 },
  { key: 'd25', code: 'Div 25', name: 'Integrated Building Automation (BMS), Metering & SCADA', primaryTrade: 'Controls & Automation', ownerRole: 'MEP', unitLabel: 'SF', benchmarkUnitRate: 4.9 },
  { key: 'd26', code: 'Div 26', name: 'Electrical Substations, Switchgear, Generators, EV & Lighting', primaryTrade: 'Electrical Power & Lighting', ownerRole: 'MEP', unitLabel: 'kVA', benchmarkUnitRate: 1650 },
  { key: 'd27', code: 'Div 27–28', name: 'Fiber/IT, DAS Radio, Bowl AV, Access Control & Fire Alarm', primaryTrade: 'Low Voltage, AV & Security', ownerRole: 'MEP', unitLabel: 'SF', benchmarkUnitRate: 9.6 },
  { key: 'd31', code: 'Div 31', name: 'Earthwork, Mass Grading, Drilled Piers, Piles & Shoring', primaryTrade: 'Earthwork & Deep Foundations', ownerRole: 'CIVIL', unitLabel: 'CY', benchmarkUnitRate: 48 },
  { key: 'd32', code: 'Div 32', name: 'Landscaping, Smart ET Irrigation, Sports Turf & Site Paving', primaryTrade: 'Landscaping, Irrigation & Paving', ownerRole: 'CIVIL', unitLabel: 'SF', benchmarkUnitRate: 16.5 },
  { key: 'd33', code: 'Div 33', name: 'Stormwater Detention Vaults, Bioswales, Culverts & Wet Utilities', primaryTrade: 'Stormwater & Underground Utilities', ownerRole: 'CIVIL', unitLabel: 'CF', benchmarkUnitRate: 24 },
  { key: 'd34', code: 'Div 34', name: 'Transportation: Bridge Superstructures, Airfield Runways & ITS', primaryTrade: 'Heavy Bridge, Highway & Airfield', ownerRole: 'CIVIL', unitLabel: 'SF', benchmarkUnitRate: 185 },
  { key: 'd40', code: 'Div 35–48', name: 'Waterways, Marine Cofferdams, Process & Treatment Equipment', primaryTrade: 'Marine, Water & Industrial Process', ownerRole: 'CIVIL', unitLabel: 'LS', benchmarkUnitRate: 1 },
];

export const FACILITY_ARCHETYPES: Record<FacilityArchetypeKey, FacilityArchetype> = {
  // =========================================================================
  // 1. RESIDENTIAL & MULTIFAMILY HOUSING
  // =========================================================================
  Residential_Single: {
    key: 'Residential_Single',
    shortCode: 'RES-SF',
    sector: 'RESIDENTIAL',
    label: 'Single-Family Detached / Custom Home',
    summary: 'Wood-framed detached residential dwelling with custom architectural millwork, residential split HVAC, and private lot sitework.',
    ibcGroup: 'IRC R-3',
    recommendedConstructionType: 'V-B (IRC)',
    programUnitLabel: 'Homes',
    sfPerProgramUnit: 3200,
    baseCostSF: 245,
    efficiencyRatio: 0.92,
    occupantLoadFactor: 350,
    euiKbtuSF: 38,
    coolingSfPerTon: 500,
    electricalWattsPerSF: 7.5,
    maintenanceSFAnnual: 2.4,
    revenueModelLabel: 'Annual Lease / Imputed ($/SF/Yr)',
    defaultRevPerSFAnnual: 26,
    defaultOpExPerSFAnnual: 5.2,
    isCivilInfrastructure: false,
    weights: { d01: 5, d02: 1, d03: 9, d04: 3, d05: 2, d06: 21, d07: 9, d08: 9, d09: 15, d10: 5, d13: 0, d14: 0, d21: 1, d22: 6, d23: 6, d25: 1, d26: 6, d27: 1, d31: 3, d32: 6, d33: 2, d34: 0, d40: 0 },
  },
  Residential_Townhome: {
    key: 'Residential_Townhome',
    shortCode: 'RES-TH',
    sector: 'RESIDENTIAL',
    label: 'Attached Townhomes & Build-to-Rent Rowhouses',
    summary: '2-hour fire-separated attached multi-unit townhomes with individual garages, NFPA 13D/13R sprinklers, and shared private streets.',
    ibcGroup: 'IRC R-3 / IBC R-2',
    recommendedConstructionType: 'V-A',
    programUnitLabel: 'Townhomes',
    sfPerProgramUnit: 1850,
    baseCostSF: 232,
    efficiencyRatio: 0.89,
    occupantLoadFactor: 260,
    euiKbtuSF: 41,
    coolingSfPerTon: 480,
    electricalWattsPerSF: 8.2,
    maintenanceSFAnnual: 2.75,
    revenueModelLabel: 'BTR Townhome Rent ($/SF/Yr)',
    defaultRevPerSFAnnual: 33,
    defaultOpExPerSFAnnual: 7.6,
    isCivilInfrastructure: false,
    complianceParentKey: 'Residential_Single',
    weights: { d01: 5, d02: 1, d03: 10, d04: 4, d05: 3, d06: 20, d07: 8, d08: 8, d09: 14, d10: 4, d13: 0, d14: 0, d21: 2, d22: 7, d23: 6, d25: 1, d26: 6, d27: 1, d31: 3, d32: 4, d33: 3, d34: 0, d40: 0 },
  },
  Residential_Multi: {
    key: 'Residential_Multi',
    shortCode: 'RES-MF',
    sector: 'RESIDENTIAL',
    label: 'Mid-Rise Multifamily Apartment Community',
    summary: '4-to-7 story podium or wrap multifamily residential building with amenity deck, elevators, NFPA 13 sprinklers, and corridor DOAS.',
    ibcGroup: 'IBC R-2',
    recommendedConstructionType: 'III-A',
    programUnitLabel: 'Units',
    sfPerProgramUnit: 1050,
    baseCostSF: 295,
    efficiencyRatio: 0.83,
    occupantLoadFactor: 200,
    euiKbtuSF: 46,
    coolingSfPerTon: 430,
    electricalWattsPerSF: 9.8,
    maintenanceSFAnnual: 3.4,
    revenueModelLabel: 'Multifamily Gross Rent ($/SF/Yr)',
    defaultRevPerSFAnnual: 42,
    defaultOpExPerSFAnnual: 10.4,
    isCivilInfrastructure: false,
    weights: { d01: 6, d02: 1, d03: 12, d04: 3, d05: 7, d06: 13, d07: 7, d08: 8, d09: 14, d10: 4, d13: 0, d14: 3, d21: 2, d22: 7, d23: 7, d25: 1, d26: 7, d27: 2, d31: 2, d32: 3, d33: 2, d34: 0, d40: 0 },
  },
  Residential_HighRise_Condo: {
    key: 'Residential_HighRise_Condo',
    shortCode: 'RES-HR',
    sector: 'RESIDENTIAL',
    label: 'High-Rise Luxury Condo & Residential Tower',
    summary: 'Post-tensioned concrete Type I-A high-rise tower with unitized curtainwall, high-speed traction elevators, smoke control, and WSHP/VRF plant.',
    ibcGroup: 'IBC R-2 (High-Rise)',
    recommendedConstructionType: 'I-A',
    programUnitLabel: 'Residences',
    sfPerProgramUnit: 1450,
    baseCostSF: 475,
    efficiencyRatio: 0.79,
    occupantLoadFactor: 200,
    euiKbtuSF: 54,
    coolingSfPerTon: 390,
    electricalWattsPerSF: 12.5,
    maintenanceSFAnnual: 5.4,
    revenueModelLabel: 'Luxury Tower Lease / HOA Equiv ($/SF/Yr)',
    defaultRevPerSFAnnual: 68,
    defaultOpExPerSFAnnual: 15.8,
    isCivilInfrastructure: false,
    complianceParentKey: 'Residential_Multi',
    weights: { d01: 7, d02: 1, d03: 20, d04: 1, d05: 6, d06: 4, d07: 5, d08: 14, d09: 14, d10: 5, d13: 1, d14: 6, d21: 3, d22: 8, d23: 9, d25: 2, d26: 8, d27: 3, d31: 3, d32: 1, d33: 1, d34: 0, d40: 0 },
  },

  // =========================================================================
  // 2. COMMERCIAL OFFICE & WORKPLACE
  // =========================================================================
  Commercial_Office: {
    key: 'Commercial_Office',
    shortCode: 'COM-OFC',
    sector: 'COMMERCIAL',
    label: 'Class-A Commercial Office & Corporate HQ',
    summary: 'Core-and-shell plus Class-A tenant workplace with curtainwall envelope, central VAV/chilled-water HVAC, BMS metering, and raised access zones.',
    ibcGroup: 'IBC B',
    recommendedConstructionType: 'I-B',
    programUnitLabel: 'Workstations',
    sfPerProgramUnit: 175,
    baseCostSF: 340,
    efficiencyRatio: 0.85,
    occupantLoadFactor: 150,
    euiKbtuSF: 56,
    coolingSfPerTon: 340,
    electricalWattsPerSF: 14.0,
    maintenanceSFAnnual: 4.6,
    revenueModelLabel: 'Class-A NNN Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 48,
    defaultOpExPerSFAnnual: 14.2,
    isCivilInfrastructure: false,
    weights: { d01: 6, d02: 1, d03: 11, d04: 2, d05: 13, d06: 3, d07: 6, d08: 11, d09: 13, d10: 3, d13: 0, d14: 4, d21: 2, d22: 4, d23: 10, d25: 2, d26: 9, d27: 3, d31: 2, d32: 2, d33: 2, d34: 0, d40: 0 },
  },
  Commercial_MassTimber_Creative: {
    key: 'Commercial_MassTimber_Creative',
    shortCode: 'COM-MT',
    sector: 'COMMERCIAL',
    label: 'Mass Timber Creative Office & Tech Hub',
    summary: 'Cross-laminated timber (CLT) and glulam heavy-timber workplace targeting low embodied carbon, exposed wood soffits, and underfloor air.',
    ibcGroup: 'IBC B (Type IV-HT)',
    recommendedConstructionType: 'IV-HT (Mass Timber)',
    programUnitLabel: 'Workstations',
    sfPerProgramUnit: 165,
    baseCostSF: 375,
    efficiencyRatio: 0.86,
    occupantLoadFactor: 135,
    euiKbtuSF: 44,
    coolingSfPerTon: 360,
    electricalWattsPerSF: 13.5,
    maintenanceSFAnnual: 4.4,
    revenueModelLabel: 'Trophy Creative NNN Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 56,
    defaultOpExPerSFAnnual: 13.8,
    isCivilInfrastructure: false,
    complianceParentKey: 'Commercial_Office',
    weights: { d01: 6, d02: 1, d03: 8, d04: 1, d05: 6, d06: 22, d07: 7, d08: 11, d09: 9, d10: 3, d13: 0, d14: 3, d21: 2, d22: 4, d23: 9, d25: 2, d26: 8, d27: 3, d31: 2, d32: 2, d33: 2, d34: 0, d40: 0 },
  },
  Commercial_Flex_Coworking: {
    key: 'Commercial_Flex_Coworking',
    shortCode: 'COM-FLX',
    sector: 'COMMERCIAL',
    label: 'Flex R&D Office, Showroom & Coworking',
    summary: 'Single- or two-story tilt-wall/steel hybrid workplace combining customer showroom, open collaborative office, and grade-level tech assembly bays.',
    ibcGroup: 'IBC B / F-1',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Suites',
    sfPerProgramUnit: 2500,
    baseCostSF: 240,
    efficiencyRatio: 0.90,
    occupantLoadFactor: 180,
    euiKbtuSF: 49,
    coolingSfPerTon: 370,
    electricalWattsPerSF: 15.0,
    maintenanceSFAnnual: 3.1,
    revenueModelLabel: 'Flex / Showroom NNN Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 32,
    defaultOpExPerSFAnnual: 8.9,
    isCivilInfrastructure: false,
    complianceParentKey: 'Commercial_Office',
    weights: { d01: 5, d02: 1, d03: 15, d04: 2, d05: 13, d06: 3, d07: 8, d08: 9, d09: 11, d10: 2, d13: 0, d14: 1, d21: 2, d22: 4, d23: 9, d25: 1, d26: 9, d27: 3, d31: 3, d32: 3, d33: 2, d34: 0, d40: 0 },
  },

  // =========================================================================
  // 3. RETAIL, DINING & HOSPITALITY
  // =========================================================================
  Retail_Hospitality: {
    key: 'Retail_Hospitality',
    shortCode: 'RET-CTR',
    sector: 'RETAIL_HOSPITALITY',
    label: 'Retail Lifestyle Center & Shopping Promenade',
    summary: 'Multi-tenant mercantile storefronts with high-visibility glazing, packaged rooftop HVAC units, tenant grease/utility stubs, and plaza hardscape.',
    ibcGroup: 'IBC M',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Retail Bays',
    sfPerProgramUnit: 3500,
    baseCostSF: 310,
    efficiencyRatio: 0.88,
    occupantLoadFactor: 60,
    euiKbtuSF: 64,
    coolingSfPerTon: 310,
    electricalWattsPerSF: 15.5,
    maintenanceSFAnnual: 4.5,
    revenueModelLabel: 'NNN Retail Lease + CAM ($/SF/Yr)',
    defaultRevPerSFAnnual: 46,
    defaultOpExPerSFAnnual: 12.8,
    isCivilInfrastructure: false,
    weights: { d01: 6, d02: 1, d03: 12, d04: 4, d05: 11, d06: 4, d07: 7, d08: 10, d09: 13, d10: 4, d13: 0, d14: 1, d21: 2, d22: 5, d23: 8, d25: 1, d26: 8, d27: 2, d31: 3, d32: 4, d33: 2, d34: 0, d40: 0 },
  },
  Grocery_Supermarket: {
    key: 'Grocery_Supermarket',
    shortCode: 'RET-GRC',
    sector: 'RETAIL_HOSPITALITY',
    label: 'Supermarket, Cold-Chain Grocery & Anchor Retail',
    summary: 'High-volume food retail anchor featuring CO2/glycol commercial refrigeration racks, walk-in coolers, backup generator, and truck loading docks.',
    ibcGroup: 'IBC M',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Checkout Lanes',
    sfPerProgramUnit: 2800,
    baseCostSF: 285,
    efficiencyRatio: 0.91,
    occupantLoadFactor: 60,
    euiKbtuSF: 175,
    coolingSfPerTon: 230,
    electricalWattsPerSF: 28.0,
    maintenanceSFAnnual: 6.2,
    revenueModelLabel: 'Anchor Grocery NNN Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 34,
    defaultOpExPerSFAnnual: 11.5,
    isCivilInfrastructure: false,
    complianceParentKey: 'Retail_Hospitality',
    weights: { d01: 5, d02: 1, d03: 15, d04: 3, d05: 11, d06: 2, d07: 8, d08: 5, d09: 8, d10: 8, d13: 3, d14: 0, d21: 2, d22: 7, d23: 13, d25: 2, d26: 12, d27: 2, d31: 3, d32: 2, d33: 2, d34: 0, d40: 0 },
  },
  Restaurant_Foodservice: {
    key: 'Restaurant_Foodservice',
    shortCode: 'HOS-FNB',
    sector: 'RETAIL_HOSPITALITY',
    label: 'Full-Service Restaurant, Food Hall & Commercial Kitchen',
    summary: 'High-intensity food and beverage assembly space with NFPA 96 Type I grease hoods, Ansul suppression, make-up air units, and grease interceptors.',
    ibcGroup: 'IBC A-2 / NFPA 96',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Dining Seats',
    sfPerProgramUnit: 28,
    baseCostSF: 465,
    efficiencyRatio: 0.84,
    occupantLoadFactor: 15,
    euiKbtuSF: 285,
    coolingSfPerTon: 175,
    electricalWattsPerSF: 34.0,
    maintenanceSFAnnual: 8.8,
    revenueModelLabel: 'F&B Base + Percentage Rent ($/SF/Yr)',
    defaultRevPerSFAnnual: 78,
    defaultOpExPerSFAnnual: 22.0,
    isCivilInfrastructure: false,
    complianceParentKey: 'Retail_Hospitality',
    weights: { d01: 6, d02: 1, d03: 9, d04: 3, d05: 7, d06: 6, d07: 5, d08: 7, d09: 15, d10: 12, d13: 1, d14: 0, d21: 3, d22: 11, d23: 14, d25: 1, d26: 10, d27: 2, d31: 2, d32: 2, d33: 2, d34: 0, d40: 0 },
  },
  Hotel_FullService: {
    key: 'Hotel_FullService',
    shortCode: 'HOS-HTL',
    sector: 'RETAIL_HOSPITALITY',
    label: 'Full-Service Hotel, Resort & Conference Hospitality',
    summary: 'Multi-story guestroom tower and podium ballroom/amenity program with acoustic partitions, 4-pipe fan coils/VRF, commercial laundry, and BOH kitchens.',
    ibcGroup: 'IBC R-1 / A-3',
    recommendedConstructionType: 'I-B',
    programUnitLabel: 'Guest Keys',
    sfPerProgramUnit: 720,
    baseCostSF: 425,
    efficiencyRatio: 0.76,
    occupantLoadFactor: 140,
    euiKbtuSF: 98,
    coolingSfPerTon: 330,
    electricalWattsPerSF: 16.5,
    maintenanceSFAnnual: 6.8,
    revenueModelLabel: 'RevPAR & Banquet Equiv ($/SF/Yr)',
    defaultRevPerSFAnnual: 74,
    defaultOpExPerSFAnnual: 24.5,
    isCivilInfrastructure: false,
    complianceParentKey: 'Retail_Hospitality',
    weights: { d01: 6, d02: 1, d03: 13, d04: 2, d05: 9, d06: 5, d07: 6, d08: 9, d09: 16, d10: 7, d13: 1, d14: 4, d21: 2, d22: 9, d23: 10, d25: 2, d26: 9, d27: 3, d31: 2, d32: 2, d33: 2, d34: 0, d40: 0 },
  },

  // =========================================================================
  // 4. HEALTHCARE, OUTPATIENT & SENIOR LIVING
  // =========================================================================
  Healthcare_Hospital: {
    key: 'Healthcare_Hospital',
    shortCode: 'HLT-ACT',
    sector: 'HEALTHCARE',
    label: 'Acute Care Hospital & Surgical Campus',
    summary: '24/7 inpatient clinical hospital with ISO surgical suites, NFPA 99 medical gas piping, N+1 central plant, and NEC Art. 517 essential electrical branches.',
    ibcGroup: 'IBC I-2 / FGI / NFPA 99',
    recommendedConstructionType: 'I-A',
    programUnitLabel: 'Inpatient Beds',
    sfPerProgramUnit: 2100,
    baseCostSF: 790,
    efficiencyRatio: 0.67,
    occupantLoadFactor: 240,
    euiKbtuSF: 195,
    coolingSfPerTon: 215,
    electricalWattsPerSF: 28.5,
    maintenanceSFAnnual: 13.5,
    revenueModelLabel: 'Clinical / Health System ($/SF/Yr)',
    defaultRevPerSFAnnual: 152,
    defaultOpExPerSFAnnual: 27.5,
    isCivilInfrastructure: false,
    weights: { d01: 6, d02: 1, d03: 9, d04: 2, d05: 9, d06: 2, d07: 5, d08: 6, d09: 10, d10: 6, d13: 3, d14: 3, d21: 2, d22: 9, d23: 16, d25: 3, d26: 13, d27: 5, d31: 2, d32: 2, d33: 2, d34: 0, d40: 0 },
  },
  Medical_Office_ASC: {
    key: 'Medical_Office_ASC',
    shortCode: 'HLT-ASC',
    sector: 'HEALTHCARE',
    label: 'Medical Office Building (MOB) & Ambulatory Surgery',
    summary: 'Outpatient clinical pavilion with ambulatory operating/procedure rooms, imaging shielding (MRI/CT), HEPA air handling, and gurney elevators.',
    ibcGroup: 'IBC B / I-2.1 (FGI Outpatient)',
    recommendedConstructionType: 'II-A',
    programUnitLabel: 'Exam / OR Rooms',
    sfPerProgramUnit: 750,
    baseCostSF: 515,
    efficiencyRatio: 0.76,
    occupantLoadFactor: 150,
    euiKbtuSF: 118,
    coolingSfPerTon: 265,
    electricalWattsPerSF: 21.0,
    maintenanceSFAnnual: 8.2,
    revenueModelLabel: 'Healthcare MOB / ASC NNN ($/SF/Yr)',
    defaultRevPerSFAnnual: 72,
    defaultOpExPerSFAnnual: 18.4,
    isCivilInfrastructure: false,
    complianceParentKey: 'Healthcare_Hospital',
    weights: { d01: 6, d02: 1, d03: 10, d04: 2, d05: 10, d06: 3, d07: 5, d08: 8, d09: 13, d10: 6, d13: 2, d14: 3, d21: 2, d22: 8, d23: 14, d25: 2, d26: 11, d27: 4, d31: 2, d32: 2, d33: 2, d34: 0, d40: 0 },
  },
  Behavioral_Rehab_Center: {
    key: 'Behavioral_Rehab_Center',
    shortCode: 'HLT-BHV',
    sector: 'HEALTHCARE',
    label: 'Inpatient Rehabilitation & Behavioral Health Center',
    summary: 'Specialized therapeutic hospital featuring anti-ligature hardware/fixtures, impact-resistant glazing, secure sallyports, and physical therapy gyms.',
    ibcGroup: 'IBC I-2 / FGI Behavioral',
    recommendedConstructionType: 'I-B',
    programUnitLabel: 'Patient Beds',
    sfPerProgramUnit: 1350,
    baseCostSF: 585,
    efficiencyRatio: 0.72,
    occupantLoadFactor: 200,
    euiKbtuSF: 135,
    coolingSfPerTon: 280,
    electricalWattsPerSF: 19.5,
    maintenanceSFAnnual: 9.6,
    revenueModelLabel: 'Inpatient Rehab Facility ($/SF/Yr)',
    defaultRevPerSFAnnual: 104,
    defaultOpExPerSFAnnual: 23.0,
    isCivilInfrastructure: false,
    complianceParentKey: 'Healthcare_Hospital',
    weights: { d01: 6, d02: 1, d03: 10, d04: 3, d05: 9, d06: 3, d07: 6, d08: 9, d09: 13, d10: 7, d13: 1, d14: 2, d21: 2, d22: 8, d23: 13, d25: 2, d26: 10, d27: 6, d31: 2, d32: 3, d33: 2, d34: 0, d40: 0 },
  },
  Senior_Assisted_Living: {
    key: 'Senior_Assisted_Living',
    shortCode: 'HLT-SNR',
    sector: 'HEALTHCARE',
    label: 'Assisted Living, Memory Care & Skilled Nursing',
    summary: 'Licensed senior care residential community with commercial dining, nurse-call/wander-management systems, accessible wet rooms, and life-safety generators.',
    ibcGroup: 'IBC I-1 / I-2',
    recommendedConstructionType: 'II-A',
    programUnitLabel: 'Resident Suites',
    sfPerProgramUnit: 920,
    baseCostSF: 365,
    efficiencyRatio: 0.77,
    occupantLoadFactor: 180,
    euiKbtuSF: 84,
    coolingSfPerTon: 350,
    electricalWattsPerSF: 14.5,
    maintenanceSFAnnual: 5.8,
    revenueModelLabel: 'Senior Care Lease & Care Equiv ($/SF/Yr)',
    defaultRevPerSFAnnual: 64,
    defaultOpExPerSFAnnual: 21.5,
    isCivilInfrastructure: false,
    complianceParentKey: 'Healthcare_Hospital',
    weights: { d01: 6, d02: 1, d03: 11, d04: 3, d05: 8, d06: 10, d07: 7, d08: 8, d09: 15, d10: 6, d13: 0, d14: 3, d21: 3, d22: 8, d23: 10, d25: 2, d26: 8, d27: 4, d31: 2, d32: 4, d33: 2, d34: 0, d40: 0 },
  },

  // =========================================================================
  // 5. LIFE SCIENCES, INDUSTRIAL & MISSION CRITICAL
  // =========================================================================
  Lab_LifeScience: {
    key: 'Lab_LifeScience',
    shortCode: 'SCI-LAB',
    sector: 'SCIENCE_INDUSTRIAL',
    label: 'Life Sciences & Wet R&D Laboratory',
    summary: 'High-ventilation wet chemistry and biotech R&D building with 100% OA manifolded fume exhaust, vibration-controlled framing, RO/DI water, and acid waste.',
    ibcGroup: 'IBC B / H-2 (NFPA 45)',
    recommendedConstructionType: 'I-B',
    programUnitLabel: 'Lab Benches',
    sfPerProgramUnit: 420,
    baseCostSF: 745,
    efficiencyRatio: 0.66,
    occupantLoadFactor: 100,
    euiKbtuSF: 245,
    coolingSfPerTon: 180,
    electricalWattsPerSF: 32.0,
    maintenanceSFAnnual: 14.8,
    revenueModelLabel: 'Life Science NNN Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 96,
    defaultOpExPerSFAnnual: 28.5,
    isCivilInfrastructure: false,
    weights: { d01: 6, d02: 1, d03: 9, d04: 1, d05: 10, d06: 2, d07: 5, d08: 6, d09: 8, d10: 6, d13: 6, d14: 2, d21: 2, d22: 10, d23: 19, d25: 4, d26: 12, d27: 3, d31: 2, d32: 1, d33: 2, d34: 0, d40: 3 },
  },
  Cleanroom_Semiconductor: {
    key: 'Cleanroom_Semiconductor',
    shortCode: 'SCI-FAB',
    sector: 'SCIENCE_INDUSTRIAL',
    label: 'Semiconductor Fab, ISO Cleanroom & cGMP Pharma',
    summary: 'Ultra-clean ISO Class 4–7 manufacturing facility with FFU fan-filter ceilings, sub-fab waffle slab, ultra-pure water, specialty gases, and dual substations.',
    ibcGroup: 'IBC H-5 / ISO 14644',
    recommendedConstructionType: 'I-B',
    programUnitLabel: 'Clean Bays',
    sfPerProgramUnit: 2500,
    baseCostSF: 1340,
    efficiencyRatio: 0.58,
    occupantLoadFactor: 250,
    euiKbtuSF: 460,
    coolingSfPerTon: 95,
    electricalWattsPerSF: 95.0,
    maintenanceSFAnnual: 28.0,
    revenueModelLabel: 'cGMP / Foundry Output Equiv ($/SF/Yr)',
    defaultRevPerSFAnnual: 210,
    defaultOpExPerSFAnnual: 52.0,
    isCivilInfrastructure: false,
    complianceParentKey: 'Lab_LifeScience',
    weights: { d01: 6, d02: 0, d03: 11, d04: 1, d05: 9, d06: 0, d07: 4, d08: 3, d09: 4, d10: 3, d13: 14, d14: 1, d21: 3, d22: 11, d23: 21, d25: 5, d26: 18, d27: 3, d31: 2, d32: 1, d33: 2, d34: 0, d40: 6 },
  },
  Data_Center: {
    key: 'Data_Center',
    shortCode: 'IND-DC',
    sector: 'SCIENCE_INDUSTRIAL',
    label: 'Hyperscale / Tier-III+ Mission Critical Data Center',
    summary: 'Concurrently maintainable white-space data halls with 2N UPS switchgear, diesel generator yards, chilled-water/liquid cooling, and VESDA clean-agent fire protection.',
    ibcGroup: 'IBC F-1 / TIA-942',
    recommendedConstructionType: 'II-A',
    programUnitLabel: 'Server Racks',
    sfPerProgramUnit: 85,
    baseCostSF: 1180,
    efficiencyRatio: 0.72,
    occupantLoadFactor: 400,
    euiKbtuSF: 420,
    coolingSfPerTon: 55,
    electricalWattsPerSF: 165.0,
    maintenanceSFAnnual: 24.5,
    revenueModelLabel: 'Wholesale kW Equiv ($/SF/Yr)',
    defaultRevPerSFAnnual: 185,
    defaultOpExPerSFAnnual: 44.0,
    isCivilInfrastructure: false,
    weights: { d01: 5, d02: 0, d03: 8, d04: 1, d05: 8, d06: 0, d07: 4, d08: 2, d09: 3, d10: 1, d13: 4, d14: 1, d21: 3, d22: 3, d23: 22, d25: 5, d26: 32, d27: 6, d31: 2, d32: 1, d33: 2, d34: 0, d40: 0 },
  },
  Industrial_Mfg: {
    key: 'Industrial_Mfg',
    shortCode: 'IND-MFG',
    sector: 'SCIENCE_INDUSTRIAL',
    label: 'Industrial Manufacturing & Distribution Hub',
    summary: '36-to-40 ft clear-height concrete tilt-wall industrial plant with superflat slabs, ESFR fire sprinklers, dock levelers, bridge crane bays, and heavy 480V power.',
    ibcGroup: 'IBC F-1 / S-1',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Dock / Mfg Bays',
    sfPerProgramUnit: 10000,
    baseCostSF: 165,
    efficiencyRatio: 0.95,
    occupantLoadFactor: 500,
    euiKbtuSF: 32,
    coolingSfPerTon: 850,
    electricalWattsPerSF: 11.0,
    maintenanceSFAnnual: 1.85,
    revenueModelLabel: 'Industrial NNN Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 16.5,
    defaultOpExPerSFAnnual: 4.4,
    isCivilInfrastructure: false,
    weights: { d01: 5, d02: 1, d03: 22, d04: 2, d05: 18, d06: 1, d07: 9, d08: 4, d09: 3, d10: 2, d13: 1, d14: 1, d21: 3, d22: 3, d23: 7, d25: 1, d26: 10, d27: 2, d31: 6, d32: 4, d33: 4, d34: 0, d40: 4 },
  },
  Cold_Storage_Logistics: {
    key: 'Cold_Storage_Logistics',
    shortCode: 'IND-CLD',
    sector: 'SCIENCE_INDUSTRIAL',
    label: 'Refrigerated Cold Storage & Food Distribution',
    summary: 'Sub-zero freezer/cooler logistics warehouse with insulated metal panels (IMP), under-slab glycol freeze protection, ammonia/CO2 refrigeration, and air-lock docks.',
    ibcGroup: 'IBC S-1 / IIAR Ammonia',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Cold Dock Doors',
    sfPerProgramUnit: 7500,
    baseCostSF: 275,
    efficiencyRatio: 0.92,
    occupantLoadFactor: 500,
    euiKbtuSF: 125,
    coolingSfPerTon: 240,
    electricalWattsPerSF: 26.0,
    maintenanceSFAnnual: 4.2,
    revenueModelLabel: 'Cold-Chain NNN Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 28.5,
    defaultOpExPerSFAnnual: 7.8,
    isCivilInfrastructure: false,
    complianceParentKey: 'Industrial_Mfg',
    weights: { d01: 5, d02: 1, d03: 17, d04: 1, d05: 14, d06: 0, d07: 16, d08: 4, d09: 2, d10: 3, d13: 8, d14: 0, d21: 3, d22: 3, d23: 15, d25: 2, d26: 11, d27: 1, d31: 4, d32: 2, d33: 3, d34: 0, d40: 2 },
  },
  Self_Storage_Flex: {
    key: 'Self_Storage_Flex',
    shortCode: 'IND-STR',
    sector: 'SCIENCE_INDUSTRIAL',
    label: 'Climate-Controlled Self-Storage & Light Flex',
    summary: 'Multi-story light-gauge steel storage facility with roll-up unit partitions, freight elevators, dehumidified HVAC, and automated access control.',
    ibcGroup: 'IBC S-1',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Storage Units',
    sfPerProgramUnit: 135,
    baseCostSF: 138,
    efficiencyRatio: 0.78,
    occupantLoadFactor: 500,
    euiKbtuSF: 21,
    coolingSfPerTon: 1100,
    electricalWattsPerSF: 4.8,
    maintenanceSFAnnual: 1.45,
    revenueModelLabel: 'Self-Storage Unit Rent ($/SF/Yr)',
    defaultRevPerSFAnnual: 21.5,
    defaultOpExPerSFAnnual: 5.4,
    isCivilInfrastructure: false,
    complianceParentKey: 'Industrial_Mfg',
    weights: { d01: 5, d02: 1, d03: 18, d04: 2, d05: 22, d06: 0, d07: 9, d08: 6, d09: 4, d10: 11, d13: 0, d14: 3, d21: 3, d22: 2, d23: 5, d25: 1, d26: 6, d27: 3, d31: 4, d32: 3, d33: 2, d34: 0, d40: 0 },
  },

  // =========================================================================
  // 6. EDUCATION, SPORTS, CIVIC & PUBLIC SAFETY
  // =========================================================================
  Education_Campus: {
    key: 'Education_Campus',
    shortCode: 'EDU-K12',
    sector: 'CIVIC_EDUCATION_ASSEMBLY',
    label: 'K-12 School & Academic Classroom Campus',
    summary: 'Public or charter K-12 school featuring durable masonry envelope, acoustic classrooms, gymnasium/cafetorium, secure vestibule, and ICC 500 storm shelter.',
    ibcGroup: 'IBC E',
    recommendedConstructionType: 'II-A',
    programUnitLabel: 'Classrooms',
    sfPerProgramUnit: 2200,
    baseCostSF: 435,
    efficiencyRatio: 0.74,
    occupantLoadFactor: 35,
    euiKbtuSF: 78,
    coolingSfPerTon: 310,
    electricalWattsPerSF: 13.0,
    maintenanceSFAnnual: 6.1,
    revenueModelLabel: 'Institutional Allocation ($/SF/Yr)',
    defaultRevPerSFAnnual: 44,
    defaultOpExPerSFAnnual: 15.2,
    isCivilInfrastructure: false,
    weights: { d01: 6, d02: 1, d03: 11, d04: 5, d05: 11, d06: 4, d07: 7, d08: 8, d09: 13, d10: 5, d13: 0, d14: 2, d21: 2, d22: 6, d23: 12, d25: 2, d26: 9, d27: 4, d31: 3, d32: 4, d33: 2, d34: 0, d40: 0 },
  },
  HigherEd_University_STEM: {
    key: 'HigherEd_University_STEM',
    shortCode: 'EDU-UNI',
    sector: 'CIVIC_EDUCATION_ASSEMBLY',
    label: 'Higher-Ed University STEM, Lecture & Library Hall',
    summary: 'Institutional 50-to-75 year lifespan academic building with tiered lecture auditoriums, teaching labs, district chilled/steam tie-in, and terracotta/stone facade.',
    ibcGroup: 'IBC B / A-3',
    recommendedConstructionType: 'I-B',
    programUnitLabel: 'Student Seats',
    sfPerProgramUnit: 95,
    baseCostSF: 565,
    efficiencyRatio: 0.69,
    occupantLoadFactor: 45,
    euiKbtuSF: 112,
    coolingSfPerTon: 270,
    electricalWattsPerSF: 18.5,
    maintenanceSFAnnual: 8.4,
    revenueModelLabel: 'Tuition / Endowment Alloc ($/SF/Yr)',
    defaultRevPerSFAnnual: 62,
    defaultOpExPerSFAnnual: 18.8,
    isCivilInfrastructure: false,
    complianceParentKey: 'Education_Campus',
    weights: { d01: 6, d02: 1, d03: 12, d04: 5, d05: 12, d06: 3, d07: 6, d08: 9, d09: 11, d10: 6, d13: 1, d14: 3, d21: 2, d22: 7, d23: 14, d25: 3, d26: 10, d27: 5, d31: 2, d32: 3, d33: 2, d34: 0, d40: 0 },
  },
  Stadium_Arena: {
    key: 'Stadium_Arena',
    shortCode: 'ASM-STD',
    sector: 'CIVIC_EDUCATION_ASSEMBLY',
    label: 'Pro Sports Stadium & Entertainment Arena',
    summary: 'Long-span steel truss bowl venue with precast seating risers, luxury suites, NFPA 101 smoke-protected assembly egress, sports lighting, and DAS/Wi-Fi.',
    ibcGroup: 'IBC A-3 / A-4',
    recommendedConstructionType: 'I-A',
    programUnitLabel: 'Spectator Seats',
    sfPerProgramUnit: 22,
    baseCostSF: 740,
    efficiencyRatio: 0.76,
    occupantLoadFactor: 15,
    euiKbtuSF: 115,
    coolingSfPerTon: 250,
    electricalWattsPerSF: 24.0,
    maintenanceSFAnnual: 9.8,
    revenueModelLabel: 'Event, Suite & Naming ($/SF/Yr)',
    defaultRevPerSFAnnual: 158,
    defaultOpExPerSFAnnual: 24.5,
    isCivilInfrastructure: false,
    weights: { d01: 6, d02: 1, d03: 15, d04: 2, d05: 20, d06: 1, d07: 5, d08: 4, d09: 6, d10: 4, d13: 7, d14: 3, d21: 2, d22: 4, d23: 7, d25: 1, d26: 9, d27: 5, d31: 3, d32: 3, d33: 3, d34: 1, d40: 0 },
  },
  Convention_PerformingArts: {
    key: 'Convention_PerformingArts',
    shortCode: 'ASM-CNV',
    sector: 'CIVIC_EDUCATION_ASSEMBLY',
    label: 'Convention Center, Performing Arts & Exhibition Hall',
    summary: 'Column-free exhibition bays and acoustic theater fly-towers with theatrical rigging, floor utility boxes, pre-function concourses, and catering kitchens.',
    ibcGroup: 'IBC A-1 / A-3',
    recommendedConstructionType: 'I-A',
    programUnitLabel: 'Assembly Capacity',
    sfPerProgramUnit: 30,
    baseCostSF: 645,
    efficiencyRatio: 0.74,
    occupantLoadFactor: 20,
    euiKbtuSF: 105,
    coolingSfPerTon: 260,
    electricalWattsPerSF: 22.0,
    maintenanceSFAnnual: 8.9,
    revenueModelLabel: 'Exhibit, Ticket & Banquet ($/SF/Yr)',
    defaultRevPerSFAnnual: 94,
    defaultOpExPerSFAnnual: 23.0,
    isCivilInfrastructure: false,
    complianceParentKey: 'Stadium_Arena',
    weights: { d01: 6, d02: 1, d03: 13, d04: 2, d05: 18, d06: 3, d07: 6, d08: 6, d09: 11, d10: 6, d13: 4, d14: 3, d21: 2, d22: 5, d23: 10, d25: 2, d26: 10, d27: 5, d31: 3, d32: 2, d33: 2, d34: 0, d40: 0 },
  },
  Public_Safety_Essential: {
    key: 'Public_Safety_Essential',
    shortCode: 'CIV-PSF',
    sector: 'CIVIC_EDUCATION_ASSEMBLY',
    label: 'Fire/EMS Station, Police HQ & 911 EOC (Risk Cat IV)',
    summary: 'ASCE 7 Risk Category IV essential facility engineered for immediate post-disaster operability, apparatus bays, 72-hour generator fuel, and BDA radio.',
    ibcGroup: 'IBC B / I-3 / S-2 (Risk Cat IV)',
    recommendedConstructionType: 'I-B',
    programUnitLabel: 'Apparatus / Ops Bays',
    sfPerProgramUnit: 3800,
    baseCostSF: 540,
    efficiencyRatio: 0.80,
    occupantLoadFactor: 140,
    euiKbtuSF: 96,
    coolingSfPerTon: 300,
    electricalWattsPerSF: 20.0,
    maintenanceSFAnnual: 7.4,
    revenueModelLabel: 'Municipal Debt / Levy Alloc ($/SF/Yr)',
    defaultRevPerSFAnnual: 52,
    defaultOpExPerSFAnnual: 16.5,
    isCivilInfrastructure: false,
    complianceParentKey: 'Education_Campus',
    weights: { d01: 6, d02: 1, d03: 14, d04: 6, d05: 11, d06: 2, d07: 7, d08: 8, d09: 9, d10: 5, d13: 2, d14: 1, d21: 2, d22: 6, d23: 10, d25: 2, d26: 12, d27: 7, d31: 3, d32: 3, d33: 2, d34: 0, d40: 0 },
  },

  // =========================================================================
  // 7. AVIATION, TRANSIT & STRUCTURED PARKING
  // =========================================================================
  Airport_Aviation: {
    key: 'Airport_Aviation',
    shortCode: 'TRN-AIR',
    sector: 'TRANSIT_AVIATION_PARKING',
    label: 'Airport Terminal, Concourse & Airfield Apron',
    summary: 'TSA-secure passenger aviation terminal with passenger boarding bridges, inline EDS baggage handling, blast-mitigated curtainwall, and FAA airfield apron.',
    ibcGroup: 'IBC A-3 / FAA Part 139',
    recommendedConstructionType: 'I-A',
    programUnitLabel: 'Aircraft Gates',
    sfPerProgramUnit: 28000,
    baseCostSF: 865,
    efficiencyRatio: 0.72,
    occupantLoadFactor: 60,
    euiKbtuSF: 145,
    coolingSfPerTon: 240,
    electricalWattsPerSF: 23.0,
    maintenanceSFAnnual: 14.2,
    revenueModelLabel: 'Aero, PFC & Concessions ($/SF/Yr)',
    defaultRevPerSFAnnual: 185,
    defaultOpExPerSFAnnual: 29.0,
    isCivilInfrastructure: false,
    weights: { d01: 7, d02: 2, d03: 10, d04: 1, d05: 13, d06: 1, d07: 5, d08: 7, d09: 6, d10: 3, d13: 2, d14: 8, d21: 2, d22: 3, d23: 9, d25: 2, d26: 10, d27: 6, d31: 4, d32: 4, d33: 4, d34: 9, d40: 0 },
  },
  Rail_Transit_Station: {
    key: 'Rail_Transit_Station',
    shortCode: 'TRN-RAIL',
    sector: 'TRANSIT_AVIATION_PARKING',
    label: 'Passenger Rail / Light-Rail Station & Maintenance Facility',
    summary: 'NFPA 130 fixed-guideway transit station and rolling-stock maintenance shop with traction power substations, platform canopies, escalators, and emergency ventilation.',
    ibcGroup: 'IBC A-3 / NFPA 130',
    recommendedConstructionType: 'I-B',
    programUnitLabel: 'Platform Bays',
    sfPerProgramUnit: 18000,
    baseCostSF: 695,
    efficiencyRatio: 0.78,
    occupantLoadFactor: 50,
    euiKbtuSF: 92,
    coolingSfPerTon: 380,
    electricalWattsPerSF: 25.0,
    maintenanceSFAnnual: 11.4,
    revenueModelLabel: 'Farebox & FTA Transit Alloc ($/SF/Yr)',
    defaultRevPerSFAnnual: 84,
    defaultOpExPerSFAnnual: 24.0,
    isCivilInfrastructure: false,
    complianceParentKey: 'Airport_Aviation',
    weights: { d01: 7, d02: 2, d03: 18, d04: 2, d05: 15, d06: 0, d07: 5, d08: 5, d09: 4, d10: 2, d13: 2, d14: 7, d21: 2, d22: 3, d23: 6, d25: 3, d26: 13, d27: 5, d31: 7, d32: 2, d33: 4, d34: 14, d40: 0 },
  },
  Parking_Transit: {
    key: 'Parking_Transit',
    shortCode: 'TRN-PRK',
    sector: 'TRANSIT_AVIATION_PARKING',
    label: 'Structured Parking Garage & EV Mobility Hub',
    summary: 'Precast double-tee or post-tensioned cast-in-place open/enclosed parking deck with Level-2/DCFC EV charging infrastructure, CO exhaust, and traffic coatings.',
    ibcGroup: 'IBC S-2',
    recommendedConstructionType: 'I-B',
    programUnitLabel: 'Parking Stalls',
    sfPerProgramUnit: 335,
    baseCostSF: 115,
    efficiencyRatio: 0.95,
    occupantLoadFactor: 300,
    euiKbtuSF: 14,
    coolingSfPerTon: 0,
    electricalWattsPerSF: 4.2,
    maintenanceSFAnnual: 1.35,
    revenueModelLabel: 'Parking & EV Charging Rev ($/SF/Yr)',
    defaultRevPerSFAnnual: 13.5,
    defaultOpExPerSFAnnual: 3.4,
    isCivilInfrastructure: false,
    weights: { d01: 6, d02: 1, d03: 41, d04: 2, d05: 12, d06: 0, d07: 6, d08: 2, d09: 2, d10: 2, d13: 0, d14: 4, d21: 2, d22: 3, d23: 2, d25: 1, d26: 7, d27: 3, d31: 5, d32: 3, d33: 3, d34: 3, d40: 0 },
  },

  // =========================================================================
  // 8. HEAVY CIVIL, DOT, WATER, ENERGY & SITE INFRASTRUCTURE
  // =========================================================================
  Bridge_Highway: {
    key: 'Bridge_Highway',
    shortCode: 'DOT-BRG',
    sector: 'HEAVY_CIVIL_SITE',
    label: 'Bridge, Viaduct & Heavy Highway Structure',
    summary: 'AASHTO LRFD multi-span bridge superstructure, drilled shaft/pile foundations, post-tensioned box girders or steel plate girders, approach slabs, and ITS lighting.',
    ibcGroup: 'AASHTO LRFD / FHWA',
    recommendedConstructionType: 'AASHTO LRFD',
    programUnitLabel: 'Deck Lane-Spans',
    sfPerProgramUnit: 12000,
    baseCostSF: 465,
    efficiencyRatio: 1.0,
    occupantLoadFactor: 1000,
    euiKbtuSF: 8,
    coolingSfPerTon: 0,
    electricalWattsPerSF: 1.2,
    maintenanceSFAnnual: 4.9,
    revenueModelLabel: 'Toll / DOT Allocation ($/SF/Yr)',
    defaultRevPerSFAnnual: 58,
    defaultOpExPerSFAnnual: 6.5,
    isCivilInfrastructure: true,
    weights: { d01: 8, d02: 2, d03: 27, d04: 1, d05: 24, d06: 0, d07: 4, d08: 0, d09: 1, d10: 0, d13: 1, d14: 0, d21: 0, d22: 0, d23: 0, d25: 1, d26: 3, d27: 2, d31: 11, d32: 3, d33: 6, d34: 15, d40: 3 },
  },
  Water_Wastewater: {
    key: 'Water_Wastewater',
    shortCode: 'CIV-WTR',
    sector: 'HEAVY_CIVIL_SITE',
    label: 'Water / Wastewater Treatment & Pumping Facility',
    summary: 'Municipal or industrial water process plant with ACI 350 liquid-containing concrete basins, clarifiers, membrane filtration, SCADA telemetry, and chemical feed.',
    ibcGroup: 'IBC F-1 / EPA CWA',
    recommendedConstructionType: 'II-A',
    programUnitLabel: 'Process Trains',
    sfPerProgramUnit: 15000,
    baseCostSF: 610,
    efficiencyRatio: 0.85,
    occupantLoadFactor: 500,
    euiKbtuSF: 180,
    coolingSfPerTon: 900,
    electricalWattsPerSF: 35.0,
    maintenanceSFAnnual: 12.2,
    revenueModelLabel: 'Utility Rate Revenue ($/SF/Yr)',
    defaultRevPerSFAnnual: 64,
    defaultOpExPerSFAnnual: 21.0,
    isCivilInfrastructure: true,
    weights: { d01: 7, d02: 1, d03: 22, d04: 1, d05: 8, d06: 0, d07: 4, d08: 1, d09: 2, d10: 1, d13: 2, d14: 1, d21: 1, d22: 4, d23: 4, d25: 5, d26: 11, d27: 2, d31: 8, d32: 2, d33: 12, d34: 0, d40: 18 },
  },
  Marine_Port_Waterfront: {
    key: 'Marine_Port_Waterfront',
    shortCode: 'CIV-MAR',
    sector: 'HEAVY_CIVIL_SITE',
    label: 'Marine Port Terminal, Pier, Seawall & Bulkhead',
    summary: 'USACE Section 404/10 coastal structure with driven steel/concrete marine piles, cofferdams, cathodic protection, heavy container wharf deck, and shore power.',
    ibcGroup: 'USACE / ASCE 61 Piers',
    recommendedConstructionType: 'AASHTO LRFD',
    programUnitLabel: 'Berth Modules',
    sfPerProgramUnit: 25000,
    baseCostSF: 525,
    efficiencyRatio: 1.0,
    occupantLoadFactor: 1000,
    euiKbtuSF: 18,
    coolingSfPerTon: 0,
    electricalWattsPerSF: 8.5,
    maintenanceSFAnnual: 7.8,
    revenueModelLabel: 'Port Wharfage & Berth Fees ($/SF/Yr)',
    defaultRevPerSFAnnual: 66,
    defaultOpExPerSFAnnual: 12.5,
    isCivilInfrastructure: true,
    complianceParentKey: 'Water_Wastewater',
    weights: { d01: 8, d02: 2, d03: 24, d04: 0, d05: 16, d06: 1, d07: 3, d08: 0, d09: 1, d10: 0, d13: 1, d14: 0, d21: 1, d22: 1, d23: 0, d25: 1, d26: 8, d27: 1, d31: 16, d32: 2, d33: 5, d34: 3, d40: 20 },
  },
  Solar_BESS_Microgrid: {
    key: 'Solar_BESS_Microgrid',
    shortCode: 'NRG-SOL',
    sector: 'HEAVY_CIVIL_SITE',
    label: 'Utility Solar PV, BESS Battery Storage & Substation',
    summary: 'Clean-energy generation and NFPA 855 battery energy storage yard with driven tracker piles, inverters, medium-voltage step-up transformers, and SCADA controls.',
    ibcGroup: 'NEC Art. 690/706 / NFPA 855',
    recommendedConstructionType: 'AASHTO / Open Civil',
    programUnitLabel: 'MW Blocks',
    sfPerProgramUnit: 85000,
    baseCostSF: 76,
    efficiencyRatio: 1.0,
    occupantLoadFactor: 2000,
    euiKbtuSF: 4,
    coolingSfPerTon: 0,
    electricalWattsPerSF: 2.5,
    maintenanceSFAnnual: 1.3,
    revenueModelLabel: 'PPA Energy & Capacity Rev ($/SF/Yr)',
    defaultRevPerSFAnnual: 11.2,
    defaultOpExPerSFAnnual: 2.1,
    isCivilInfrastructure: true,
    complianceParentKey: 'Data_Center',
    weights: { d01: 6, d02: 1, d03: 8, d04: 0, d05: 12, d06: 0, d07: 1, d08: 0, d09: 0, d10: 0, d13: 6, d14: 0, d21: 3, d22: 0, d23: 3, d25: 6, d26: 38, d27: 3, d31: 8, d32: 3, d33: 3, d34: 0, d40: 4 },
  },
  Stormwater_Civil: {
    key: 'Stormwater_Civil',
    shortCode: 'CIV-STM',
    sector: 'HEAVY_CIVIL_SITE',
    label: 'Stormwater Detention Basin, Culverts & MS4 Civil',
    summary: 'Post-construction EPA NPDES/MS4 stormwater retention vaults, hydrodynamic separators, reinforced concrete box culverts, and LID bioretention cells.',
    ibcGroup: 'EPA NPDES / MS4 Civil',
    recommendedConstructionType: 'AASHTO / Open Civil',
    programUnitLabel: 'Drainage Acres',
    sfPerProgramUnit: 43560,
    baseCostSF: 42,
    efficiencyRatio: 1.0,
    occupantLoadFactor: 2000,
    euiKbtuSF: 2,
    coolingSfPerTon: 0,
    electricalWattsPerSF: 0.4,
    maintenanceSFAnnual: 0.85,
    revenueModelLabel: 'Stormwater Utility Credit ($/SF/Yr)',
    defaultRevPerSFAnnual: 3.8,
    defaultOpExPerSFAnnual: 1.1,
    isCivilInfrastructure: true,
    weights: { d01: 6, d02: 2, d03: 15, d04: 2, d05: 3, d06: 0, d07: 2, d08: 0, d09: 0, d10: 0, d13: 0, d14: 0, d21: 0, d22: 0, d23: 0, d25: 1, d26: 2, d27: 1, d31: 28, d32: 11, d33: 34, d34: 0, d40: 5 },
  },
  Landscape_Irrigation: {
    key: 'Landscape_Irrigation',
    shortCode: 'SITE-LND',
    sector: 'HEAVY_CIVIL_SITE',
    label: 'Landscaping, Parks, Athletic Turf & Smart Irrigation',
    summary: 'Engineered civic open space, sports turf fields, permeable hardscape plazas, RPZ backflow preventers, and EPA WaterSense ET-controlled hydrozone irrigation.',
    ibcGroup: 'ASLA / EPA WaterSense',
    recommendedConstructionType: 'AASHTO / Open Civil',
    programUnitLabel: 'Park Acres',
    sfPerProgramUnit: 43560,
    baseCostSF: 28,
    efficiencyRatio: 1.0,
    occupantLoadFactor: 500,
    euiKbtuSF: 3,
    coolingSfPerTon: 0,
    electricalWattsPerSF: 0.5,
    maintenanceSFAnnual: 1.45,
    revenueModelLabel: 'CAM / Park Assessment ($/SF/Yr)',
    defaultRevPerSFAnnual: 2.9,
    defaultOpExPerSFAnnual: 1.75,
    isCivilInfrastructure: true,
    weights: { d01: 5, d02: 2, d03: 6, d04: 4, d05: 2, d06: 2, d07: 0, d08: 0, d09: 0, d10: 3, d13: 1, d14: 0, d21: 0, d22: 2, d23: 0, d25: 2, d26: 4, d27: 0, d31: 18, d32: 43, d33: 12, d34: 0, d40: 0 },
  },
  // =========================================================================
  // ADDITIONAL INCLUSIVE EVERYDAY BUILDING & RENOVATION ARCHETYPES (36–40)
  // =========================================================================
  Tenant_Improvement_Renovation: {
    key: 'Tenant_Improvement_Renovation',
    shortCode: 'COM-TI',
    sector: 'COMMERCIAL',
    label: 'Interior Tenant Improvement (TI), Fit-Out & Adaptive Reuse',
    summary: 'Existing-building IEBC Level 1–3 interior demolition, metal-stud drywall partitions, acoustical ceilings, architectural millwork, VAV/VRF zone re-work, sprinkler head relocation, and LED lighting/IT fit-out.',
    ibcGroup: 'IEBC / IBC B or M',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Workstations / Suites',
    sfPerProgramUnit: 175,
    baseCostSF: 148,
    efficiencyRatio: 0.91,
    occupantLoadFactor: 150,
    euiKbtuSF: 44,
    coolingSfPerTon: 380,
    electricalWattsPerSF: 10.5,
    maintenanceSFAnnual: 2.95,
    revenueModelLabel: 'Commercial Suite Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 44,
    defaultOpExPerSFAnnual: 11.5,
    isCivilInfrastructure: false,
    complianceParentKey: 'Commercial_Office',
    weights: { d01: 7, d02: 8, d03: 1, d04: 0, d05: 2, d06: 10, d07: 1, d08: 8, d09: 26, d10: 6, d13: 0, d14: 0, d21: 4, d22: 5, d23: 10, d25: 2, d26: 10, d27: 5, d31: 0, d32: 0, d33: 0, d34: 0, d40: 0 },
  },
  Auto_Service_Dealership: {
    key: 'Auto_Service_Dealership',
    shortCode: 'RET-AUT',
    sector: 'RETAIL_HOSPITALITY',
    label: 'Automotive Service Center, Repair Bays & Dealership',
    summary: 'IBC S-1/M showroom and high-bay vehicle service shop with hydraulic lifts, carbon-monoxide tailpipe exhaust extraction, sand/oil-water interceptors, compressed air piping, and DCFC EV chargers.',
    ibcGroup: 'IBC S-1 / M / B',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Service Bays',
    sfPerProgramUnit: 1350,
    baseCostSF: 268,
    efficiencyRatio: 0.88,
    occupantLoadFactor: 200,
    euiKbtuSF: 68,
    coolingSfPerTon: 350,
    electricalWattsPerSF: 16.5,
    maintenanceSFAnnual: 4.1,
    revenueModelLabel: 'NNN Dealership / Auto Service Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 46,
    defaultOpExPerSFAnnual: 9.8,
    isCivilInfrastructure: false,
    complianceParentKey: 'Retail_Hospitality',
    weights: { d01: 6, d02: 2, d03: 12, d04: 4, d05: 13, d06: 2, d07: 7, d08: 11, d09: 9, d10: 7, d13: 0, d14: 0, d21: 3, d22: 7, d23: 9, d25: 1, d26: 10, d27: 2, d31: 3, d32: 4, d33: 3, d34: 0, d40: 0 },
  },
  Agri_ControlledEnv_Barn: {
    key: 'Agri_ControlledEnv_Barn',
    shortCode: 'IND-AGR',
    sector: 'SCIENCE_INDUSTRIAL',
    label: 'Agricultural Facility, Controlled-Env Greenhouse & Equestrian',
    summary: 'Pre-engineered steel or polycarbonate controlled-environment agriculture (CEA) greenhouse, packhouse, or agricultural barn with fertigation plumbing, high-output grow lighting, evaporative cooling, and washdown drains.',
    ibcGroup: 'IBC U / F-2',
    recommendedConstructionType: 'II-B',
    programUnitLabel: 'Grow / Ag Bays',
    sfPerProgramUnit: 5000,
    baseCostSF: 142,
    efficiencyRatio: 0.95,
    occupantLoadFactor: 500,
    euiKbtuSF: 72,
    coolingSfPerTon: 450,
    electricalWattsPerSF: 22.0,
    maintenanceSFAnnual: 2.35,
    revenueModelLabel: 'Agribusiness / CEA Crop Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 21,
    defaultOpExPerSFAnnual: 5.4,
    isCivilInfrastructure: false,
    complianceParentKey: 'Industrial_Mfg',
    weights: { d01: 5, d02: 1, d03: 12, d04: 1, d05: 18, d06: 3, d07: 9, d08: 10, d09: 2, d10: 5, d13: 6, d14: 0, d21: 2, d22: 8, d23: 9, d25: 3, d26: 11, d27: 1, d31: 4, d32: 2, d33: 3, d34: 0, d40: 0 },
  },
  Childcare_EarlyEd: {
    key: 'Childcare_EarlyEd',
    shortCode: 'EDU-DAY',
    sector: 'CIVIC_EDUCATION_ASSEMBLY',
    label: 'Childcare, Daycare & Early Childhood Learning Center',
    summary: 'Ground-level Group I-4 / E early-childhood facility with direct exterior classroom exits, low-height child plumbing fixtures, acoustic ceilings, Bottle-warming/warming pantry, secure vestibule, and fenced play yard.',
    ibcGroup: 'IBC I-4 / E',
    recommendedConstructionType: 'V-A',
    programUnitLabel: 'Classrooms',
    sfPerProgramUnit: 1250,
    baseCostSF: 315,
    efficiencyRatio: 0.82,
    occupantLoadFactor: 35,
    euiKbtuSF: 56,
    coolingSfPerTon: 330,
    electricalWattsPerSF: 11.0,
    maintenanceSFAnnual: 4.4,
    revenueModelLabel: 'Childcare Center NNN Lease ($/SF/Yr)',
    defaultRevPerSFAnnual: 48,
    defaultOpExPerSFAnnual: 11.2,
    isCivilInfrastructure: false,
    complianceParentKey: 'Education_Campus',
    weights: { d01: 6, d02: 1, d03: 9, d04: 4, d05: 6, d06: 12, d07: 8, d08: 8, d09: 15, d10: 5, d13: 0, d14: 0, d21: 3, d22: 8, d23: 9, d25: 2, d26: 8, d27: 3, d31: 2, d32: 5, d33: 2, d34: 0, d40: 0 },
  },
  Religious_Community_Center: {
    key: 'Religious_Community_Center',
    shortCode: 'CIV-COM',
    sector: 'CIVIC_EDUCATION_ASSEMBLY',
    label: 'House of Worship, Recreation & Community Fellowship Center',
    summary: 'IBC Group A-3 sanctuary, multipurpose fellowship gymnasium, classroom wings, commercial warming kitchen, acoustic glulam/steel long-span framing, AV reinforcement, and surface parking/drop-off plaza.',
    ibcGroup: 'IBC A-3 / E',
    recommendedConstructionType: 'II-A',
    programUnitLabel: 'Assembly Seats',
    sfPerProgramUnit: 28,
    baseCostSF: 328,
    efficiencyRatio: 0.81,
    occupantLoadFactor: 30,
    euiKbtuSF: 52,
    coolingSfPerTon: 300,
    electricalWattsPerSF: 11.5,
    maintenanceSFAnnual: 3.9,
    revenueModelLabel: 'Community / Stewardship Operating Equiv ($/SF/Yr)',
    defaultRevPerSFAnnual: 34,
    defaultOpExPerSFAnnual: 9.2,
    isCivilInfrastructure: false,
    complianceParentKey: 'Convention_PerformingArts',
    weights: { d01: 6, d02: 1, d03: 10, d04: 6, d05: 13, d06: 9, d07: 8, d08: 8, d09: 14, d10: 4, d13: 0, d14: 1, d21: 3, d22: 5, d23: 10, d25: 2, d26: 8, d27: 4, d31: 3, d32: 4, d33: 2, d34: 0, d40: 0 },
  },
};

export const ARCHETYPE_LIST: FacilityArchetype[] = USE_TYPE_SECTORS.flatMap((sec) =>
  Object.values(FACILITY_ARCHETYPES).filter((a) => a.sector === sec.id)
);

export const ARCHETYPES_BY_SECTOR: Record<UseTypeSectorId, FacilityArchetype[]> =
  USE_TYPE_SECTORS.reduce(
    (acc, sec) => {
      acc[sec.id] = Object.values(FACILITY_ARCHETYPES).filter((a) => a.sector === sec.id);
      return acc;
    },
    {} as Record<UseTypeSectorId, FacilityArchetype[]>
  );

export const TRADES_MASTER_LIST: TradeDefinition[] = [
  { tradeCode: 'TRD-01', tradeName: 'Sitework, Mass Grading & Deep Foundations', csiKeys: ['d02', 'd31'], csiLabel: 'Div 02 / 31', baseCrewRateHr: 94, productivityUnit: '450 CY/Day', equipmentSharePct: 38, materialSharePct: 24, laborSharePct: 38, warrantyYears: 2, role: 'CIVIL' },
  { tradeCode: 'TRD-02', tradeName: 'Stormwater Detention, Culverts & Wet Utilities', csiKeys: ['d33'], csiLabel: 'Div 33', baseCrewRateHr: 96, productivityUnit: '180 LF/Day', equipmentSharePct: 28, materialSharePct: 40, laborSharePct: 32, warrantyYears: 5, role: 'CIVIL' },
  { tradeCode: 'TRD-03', tradeName: 'Landscaping, Sports Turf, Hardscape & Smart Irrigation', csiKeys: ['d32'], csiLabel: 'Div 32', baseCrewRateHr: 78, productivityUnit: '2,400 SF/Day', equipmentSharePct: 16, materialSharePct: 46, laborSharePct: 38, warrantyYears: 2, role: 'CIVIL' },
  { tradeCode: 'TRD-04', tradeName: 'Heavy Bridge, Airfield Pavement & Highway Structures', csiKeys: ['d34', 'd40'], csiLabel: 'Div 34 / 35–48', baseCrewRateHr: 112, productivityUnit: 'Span / Crew-Wk', equipmentSharePct: 30, materialSharePct: 42, laborSharePct: 28, warrantyYears: 10, role: 'CIVIL' },
  { tradeCode: 'TRD-05', tradeName: 'Structural Cast-in-Place & Precast Concrete', csiKeys: ['d03'], csiLabel: 'Div 03', baseCrewRateHr: 90, productivityUnit: '65 CY/Day', equipmentSharePct: 14, materialSharePct: 46, laborSharePct: 40, warrantyYears: 5, role: 'STRUCT' },
  { tradeCode: 'TRD-06', tradeName: 'Structural Steel, Long-Span Trusses & Decking', csiKeys: ['d05', 'd13'], csiLabel: 'Div 05 / 13', baseCrewRateHr: 108, productivityUnit: '14 Tons/Day', equipmentSharePct: 18, materialSharePct: 52, laborSharePct: 30, warrantyYears: 5, role: 'STRUCT' },
  { tradeCode: 'TRD-07', tradeName: 'Unit Masonry & Architectural Stone Veneer', csiKeys: ['d04'], csiLabel: 'Div 04', baseCrewRateHr: 86, productivityUnit: '320 SF/Day', equipmentSharePct: 10, materialSharePct: 40, laborSharePct: 50, warrantyYears: 5, role: 'ARCH' },
  { tradeCode: 'TRD-08', tradeName: 'Carpentry, Mass Timber & Architectural Millwork', csiKeys: ['d06'], csiLabel: 'Div 06', baseCrewRateHr: 84, productivityUnit: '850 BF/Day', equipmentSharePct: 8, materialSharePct: 47, laborSharePct: 45, warrantyYears: 2, role: 'ARCH' },
  { tradeCode: 'TRD-09', tradeName: 'Roofing, Waterproofing, Air Barrier & Deck Membranes', csiKeys: ['d07'], csiLabel: 'Div 07', baseCrewRateHr: 86, productivityUnit: '18 SQ/Day', equipmentSharePct: 10, materialSharePct: 50, laborSharePct: 40, warrantyYears: 20, role: 'ARCH' },
  { tradeCode: 'TRD-10', tradeName: 'Unitized Curtainwall, Glazing, Doors & Hardware', csiKeys: ['d08'], csiLabel: 'Div 08', baseCrewRateHr: 98, productivityUnit: '260 SF/Day', equipmentSharePct: 12, materialSharePct: 58, laborSharePct: 30, warrantyYears: 10, role: 'ARCH' },
  { tradeCode: 'TRD-11', tradeName: 'Interior Framing, Drywall, Ceilings, Flooring & Paint', csiKeys: ['d09', 'd10'], csiLabel: 'Div 09 / 10–12', baseCrewRateHr: 80, productivityUnit: '950 SF/Day', equipmentSharePct: 6, materialSharePct: 45, laborSharePct: 49, warrantyYears: 2, role: 'ARCH' },
  { tradeCode: 'TRD-12', tradeName: 'Elevators, Escalators, Jet Bridges & Conveying', csiKeys: ['d14'], csiLabel: 'Div 14', baseCrewRateHr: 136, productivityUnit: '1.2 Stops/Wk', equipmentSharePct: 15, materialSharePct: 55, laborSharePct: 30, warrantyYears: 5, role: 'MEP' },
  { tradeCode: 'TRD-13', tradeName: 'Fire Suppression, Standpipes & Fire Pumps', csiKeys: ['d21'], csiLabel: 'Div 21', baseCrewRateHr: 99, productivityUnit: '24 Heads/Day', equipmentSharePct: 8, materialSharePct: 44, laborSharePct: 48, warrantyYears: 3, role: 'MEP' },
  { tradeCode: 'TRD-14', tradeName: 'Plumbing, Roof Drainage & Medical/Lab Gas Piping', csiKeys: ['d22'], csiLabel: 'Div 22', baseCrewRateHr: 103, productivityUnit: '115 LF/Day', equipmentSharePct: 10, materialSharePct: 45, laborSharePct: 45, warrantyYears: 2, role: 'MEP' },
  { tradeCode: 'TRD-15', tradeName: 'HVAC Central Plant, Chillers, Piping & Sheet Metal', csiKeys: ['d23'], csiLabel: 'Div 23', baseCrewRateHr: 105, productivityUnit: '520 Lbs/Day', equipmentSharePct: 12, materialSharePct: 50, laborSharePct: 38, warrantyYears: 5, role: 'MEP' },
  { tradeCode: 'TRD-16', tradeName: 'Building Automation (BMS), Controls & TAB/Cx', csiKeys: ['d25'], csiLabel: 'Div 25 / 01', baseCrewRateHr: 118, productivityUnit: '16 Points/Day', equipmentSharePct: 10, materialSharePct: 32, laborSharePct: 58, warrantyYears: 2, role: 'MEP' },
  { tradeCode: 'TRD-17', tradeName: 'Electrical Gear, Substations, Generators & Lighting', csiKeys: ['d26'], csiLabel: 'Div 26', baseCrewRateHr: 107, productivityUnit: '190 LF/Day', equipmentSharePct: 10, materialSharePct: 52, laborSharePct: 38, warrantyYears: 2, role: 'MEP' },
  { tradeCode: 'TRD-18', tradeName: 'Low Voltage IT, DAS, Stadium AV, Security & Fire Alarm', csiKeys: ['d27'], csiLabel: 'Div 27 / 28', baseCrewRateHr: 98, productivityUnit: '32 Drops/Day', equipmentSharePct: 8, materialSharePct: 54, laborSharePct: 38, warrantyYears: 3, role: 'MEP' },
];

export const BLUEPRINT_DISCIPLINES = [
  { prefix: 'G', title: 'General, Code Matrix & Life Safety Plans', checks: ['IBC Occupancy & Construction Type Matrix', 'UL Fire-Resistance Assembly Schedule', 'Egress Travel Distance & Common Path Diagrams', '2010 ADA Mounting Heights & Clearances'] },
  { prefix: 'C', title: 'Civil, Grading, Stormwater MS4 & Utilities', checks: ['Boundary, Easements & Right-of-Way Tie-In', '100-Yr Detention Outfall & SWPPP Erosion Controls', 'ADA Accessible Exterior Slope (<=5% / 8.33% Ramp)', 'Fire Apparatus 20-ft Access Lane & Hydrant Radii'] },
  { prefix: 'L', title: 'Landscaping, Turf & Commercial Irrigation', checks: ['Hydrozone Grouping & ET Smart Controller Schedule', 'RPZ Backflow Preventer & Booster Pump Detail', 'Tree Protection & Pervious Coverage Calculation'] },
  { prefix: 'S', title: 'Structural & Bridge/Foundation Engineering', checks: ['Foundation Bearing vs Geotechnical Report Match', 'Continuous Wind & Seismic Lateral Load Path', 'Slab Depression & MEP Penetration Coordination', 'AASHTO / Special Inspection Schedule (IBC Ch. 17)'] },
  { prefix: 'A', title: 'Architectural Plans, Envelope & Details', checks: ['Closed Overall & Grid Dimension Strings', 'Flashing, Air/Vapor Barrier & Thermal Continuity', 'Door, Hardware & Glazing Schedule Cross-Check', 'Stair Headroom & Elevator Hoistway Clearances'] },
  { prefix: 'M', title: 'Mechanical / HVAC & Smoke Control', checks: ['Ceiling Plenum Duct vs Beam Clearance Check', 'ASHRAE 62.1 Outdoor Air Intake Separation (>=15 ft)', 'Coil Pull & Equipment Maintenance Clearances', 'Fire/Smoke Damper Access Doors & Matrix'] },
  { prefix: 'E', title: 'Electrical Power, Gear & Emergency Systems', checks: ['NEC 110.26 Working Space & Dedicated Clearances', 'Selective Coordination & Arc-Flash Study Notes', 'ASHRAE 90.1 Lighting Power Density & Controls', 'Article 700/701/702 Generator Transfer Separation'] },
  { prefix: 'P', title: 'Plumbing, Interceptor & Roof Drainage', checks: ['IPC Minimum Plumbing Fixture Count Verification', 'Primary & Secondary (Overflow) Scupper Sizing', 'Grease / Oil-Grit Interceptor Sizing & Venting'] },
  { prefix: 'FP', title: 'Fire Suppression, Standpipes & Fire Pump', checks: ['Fire Pump Room 2-Hr Rating & Direct Exterior Access', 'FDC Street Frontage & Hydrant Proximity (<=100 ft)', 'NFPA 13/14 Hydraulic Design Criteria Block'] },
  { prefix: 'T', title: 'Telecom, DAS Radio, AV & Electronic Security', checks: ['MDF/IDF Dedicated 24/7 Cooling & Ground Busbar', 'IFC 510 Emergency Responder Radio (BDA/DAS)', 'Access Control Fail-Safe Egress Door Unlocking'] },
];

export const CAPEX_ASSET_CLASSES = [
  { id: 'CAP-1', assetClass: 'Roofing, Deck Membranes & Expansion Joints', usefulLifeYears: 20, shareOfHardCostPct: 2.2, pmFrequency: 'Semi-Annual' },
  { id: 'CAP-2', assetClass: 'HVAC Central Plant, Chillers, Towers & Air Handlers', usefulLifeYears: 18, shareOfHardCostPct: 4.5, pmFrequency: 'Quarterly' },
  { id: 'CAP-3', assetClass: 'Electrical Switchgear, UPS & Emergency Generators', usefulLifeYears: 22, shareOfHardCostPct: 2.8, pmFrequency: 'Monthly' },
  { id: 'CAP-4', assetClass: 'Building Automation (BMS), SCADA & Fire Alarm Panels', usefulLifeYears: 12, shareOfHardCostPct: 1.4, pmFrequency: 'Quarterly / Annual NFPA 72' },
  { id: 'CAP-5', assetClass: 'Elevators, Escalators & Conveying Modernization', usefulLifeYears: 25, shareOfHardCostPct: 1.8, pmFrequency: 'Monthly ASME A17.1' },
  { id: 'CAP-6', assetClass: 'Stormwater Basins, Outfalls, Pumps & Smart Irrigation', usefulLifeYears: 15, shareOfHardCostPct: 1.5, pmFrequency: 'Seasonal / Post-Storm' },
  { id: 'CAP-7', assetClass: 'Facade Sealants, Glazing Gaskets & Interior Refresh', usefulLifeYears: 10, shareOfHardCostPct: 1.9, pmFrequency: 'Annual Inspection' },
];

export interface ScenarioPreset {
  key: string;
  label: string;
  category: string;
  apply: (base: ProjectState) => ProjectState;
}

// Issues/Problems Found: Projects saved before the exit sale cost field existed had no sale cost, but the missing field was being filled with the 2% default for new projects.
// Fix/Solution Applied: One shared legacy value of 0% for a saved project that has no sale cost field, so it keeps the exit value it showed before. New projects still start at 2%. (Batboy_Supreme)
export const LEGACY_EXIT_SALE_COST_PCT = 0;

export function createInitialProjectState(): ProjectState {
  return {
    projectName: 'Pro Sports Stadium & Entertainment District',
    stateCode: 'TX',
    countyName: '',
    cityName: '',
    localAhjPresetId: '',
    localCciAdjPct: 0,
    localTaxAddPct: 0,
    localCodeNote: '',
    currentPhase: '04_Construction_Documents_And_Blueprint_Review',
    measurementSystem: 'Imperial',
    ibcConstructionType: 'I-A',
    storiesAbove: 6,
    storiesBelow: 1,
    floorHeightFt: 15,
    windowToWallPct: 36,
    sprinklered: true,
    lotAreaSF: 950000,
    imperviousPct: 72,
    irrigatedLandscapeSF: 185000,
    designRainfallInHr: 4.5,
    soilBearingPSF: 4500,
    markupBasisMode: 'STANDARD_COMMERCIAL',
    gcConditionsPct: 7.0,
    gcFeePct: 4.75,
    insuranceBondPct: 2.15,
    designContingencyPct: 8.0,
    constContingencyPct: 5.0,
    ownerContingencyPct: 3.0,
    escalationPct: 3.8,
    aeFeePct: 7.2,
    permitsInspectionPct: 2.4,
    developerFeePct: 3.2,
    landCost: 28000000,
    ffeCost: 18000000,
    fundingMode: 'PRIVATE_LOAN',
    seniorDebtPct: 62,
    seniorRatePct: 6.85,
    originationFeePct: 1.0,
    mezzOrGrantPct: 13,
    mezzRatePct: 10.5,
    permRatePct: 5.95,
    permAmortYrs: 30,
    exitCapRatePct: 6.0,
    // Issues/Problems Found: Stabilized value was the gross cap-rate value, with nothing taken off for a sale.
    // Fix/Solution Applied: Carry a 2% exit sale cost and deduct it from the cap-rate value. (Batboy_Supreme)
    exitSaleCostPct: 2,
    constMonths: 30,
    operatingReserve: 2500000,
    yr2RevEscPct: 3.2,
    yr2OpExEscPct: 3.0,
    warrantyMonths: 12,
    postWarrantyStepPct: 15.0,
    csiUserMultipliers: {},
    useTypes: [
      { id: 1, active: true, type: 'Stadium_Arena', customLabel: 'Main Bowl & Club Suites', gsf: 680000, customCostSF: 0, m1OccPct: 72, monthlyAbsorptionPct: 3.0, stabilizedOccPct: 94, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
      { id: 2, active: true, type: 'Retail_Hospitality', customLabel: 'Entertainment Promenade Retail', gsf: 95000, customCostSF: 0, m1OccPct: 55, monthlyAbsorptionPct: 5.0, stabilizedOccPct: 95, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
      { id: 3, active: true, type: 'Parking_Transit', customLabel: 'East & West Structured Decks', gsf: 320000, customCostSF: 0, m1OccPct: 70, monthlyAbsorptionPct: 4.0, stabilizedOccPct: 95, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
      { id: 4, active: true, type: 'Landscape_Irrigation', customLabel: 'Fan Plaza & Event Lawn', gsf: 185000, customCostSF: 0, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
      { id: 5, active: true, type: 'Stormwater_Civil', customLabel: 'District MS4 Detention Vaults', gsf: 140000, customCostSF: 0, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
      { id: 6, active: false, type: 'Hotel_FullService', customLabel: '', gsf: 0, customCostSF: 0, m1OccPct: 60, monthlyAbsorptionPct: 4.0, stabilizedOccPct: 88, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
      { id: 7, active: false, type: 'Restaurant_Foodservice', customLabel: '', gsf: 0, customCostSF: 0, m1OccPct: 65, monthlyAbsorptionPct: 5.0, stabilizedOccPct: 94, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
      { id: 8, active: false, type: 'Commercial_Office', customLabel: '', gsf: 0, customCostSF: 0, m1OccPct: 40, monthlyAbsorptionPct: 5.5, stabilizedOccPct: 92, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
      { id: 9, active: false, type: 'Medical_Office_ASC', customLabel: '', gsf: 0, customCostSF: 0, m1OccPct: 70, monthlyAbsorptionPct: 4.0, stabilizedOccPct: 96, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
      { id: 10, active: false, type: 'Data_Center', customLabel: '', gsf: 0, customCostSF: 0, m1OccPct: 50, monthlyAbsorptionPct: 6.0, stabilizedOccPct: 95, customRevRateSF: 0, customOpExSF: 0, customMaintSF: 0 },
    ],
    redlines: [
      { id: 'BP-101', sheet: 'C-204', discipline: 'Civil / Stormwater', severity: 'Critical', description: 'Verify 100-yr detention outfall invert & MS4 hydrodynamic separator sizing', codeRef: 'EPA NPDES / MS4', costImpact: 42000, scheduleDays: 4, status: 'Open' },
      { id: 'BP-102', sheet: 'S-301', discipline: 'Structural', severity: 'Major', description: 'Long-span bowl roof truss camber & seismic drift joint clearance at curtainwall', codeRef: 'ASCE 7-22 / AISC 360', costImpact: 68000, scheduleDays: 6, status: 'In Review' },
      { id: 'BP-103', sheet: 'A-112', discipline: 'Architectural', severity: 'Minor', description: 'Verify companion wheelchair sightlines over standing spectators at Concourse 200', codeRef: '2010 ADA Sec 802.2', costImpact: 15000, scheduleDays: 2, status: 'Closed' },
      { id: 'BP-104', sheet: 'L-401', discipline: 'Landscape / Irrigation', severity: 'Minor', description: 'Add master flow sensor & RPZ backflow enclosure freeze protection detail', codeRef: 'IPC 608 / EPA WaterSense', costImpact: 8500, scheduleDays: 1, status: 'Closed' },
      { id: 'BP-105', sheet: 'E-501', discipline: 'Electrical / Life Safety', severity: 'Major', description: 'Separate NFPA 70 Art. 700 emergency life-safety feeders from normal vertical risers', codeRef: 'NEC 700.10(B)', costImpact: 29000, scheduleDays: 3, status: 'Open' },
    ],
    sheetChecks: {
      'G-0': true, 'G-1': true, 'G-2': true, 'G-3': true,
      'C-0': true, 'C-1': false, 'C-2': true, 'C-3': true,
      'L-0': true, 'L-1': true, 'L-2': true,
      'S-0': true, 'S-1': true, 'S-2': false, 'S-3': true,
      'A-0': true, 'A-1': true, 'A-2': true, 'A-3': true,
    },
    bids: [
      { id: 'BID-1', tradeCode: 'TRD-06', bidderName: 'Apex Long-Span Steel Corp', baseBid: 98500000, alternates: -1200000, exclusionsAdj: 450000, bonded: true, awarded: true },
      { id: 'BID-2', tradeCode: 'TRD-06', bidderName: 'Continental Structural Iron', baseBid: 101200000, alternates: -800000, exclusionsAdj: 0, bonded: true, awarded: false },
      { id: 'BID-3', tradeCode: 'TRD-15', bidderName: 'Meridian Mechanical & Central Plant', baseBid: 39400000, alternates: 250000, exclusionsAdj: 180000, bonded: true, awarded: true },
      { id: 'BID-4', tradeCode: 'TRD-02', bidderName: 'Tri-State Civil & Stormwater LLC', baseBid: 14800000, alternates: 0, exclusionsAdj: 95000, bonded: true, awarded: true },
    ],
    milestones: [
      { wbs: '1.0', phase: 'Preconstruction, Geotechnical & AHJ Permitting', durationMonths: 5, predecessor: 'Start', pctComplete: 100 },
      { wbs: '2.0', phase: 'Site Mobilization, Mass Grading, Stormwater & Deep Foundations', durationMonths: 5, predecessor: '1.0', pctComplete: 100 },
      { wbs: '3.0', phase: 'Primary Concrete Structure & Long-Span Steel Erection', durationMonths: 8, predecessor: '2.0', pctComplete: 65 },
      { wbs: '4.0', phase: 'Building Enclosure, Roofing Membrane & Curtainwall Dry-In', durationMonths: 6, predecessor: '3.0', pctComplete: 25 },
      { wbs: '5.0', phase: 'MEP Central Plant, Rough-In, Turf & Smart Irrigation', durationMonths: 7, predecessor: '3.0', pctComplete: 20 },
      { wbs: '6.0', phase: 'Interior Finishes, Conveying, Bowl AV & Specialty Equipment', durationMonths: 5, predecessor: '4.0', pctComplete: 0 },
      { wbs: '7.0', phase: 'TAB, Integrated Commissioning (Cx) & Life Safety Witness Tests', durationMonths: 3, predecessor: '6.0', pctComplete: 0 },
      { wbs: '8.0', phase: 'Substantial Completion, Punchlist, COBie Turnover & CO', durationMonths: 1, predecessor: '7.0', pctComplete: 0 },
    ],
    changeOrders: [
      { id: 'PCO-01', tradeCode: 'TRD-01', reason: 'Unforeseen limestone rock trenching at storm trunk line', amount: 185000, daysAdded: 4, status: 'Approved' },
      { id: 'PCO-02', tradeCode: 'TRD-18', reason: 'Owner upgrade to Wi-Fi 7 high-density bowl antenna array', amount: 420000, daysAdded: 0, status: 'Pending' },
    ],
    commissioningChecks: {
      cx_hvac: true,
      cx_elec: true,
      cx_fire: false,
      cx_env: true,
      cx_storm_irrig: false,
      cx_elev: false,
    },
    closeoutChecks: {
      aia_g704: true,
      final_co: false,
      cobie_bim: true,
      om_manuals: true,
      warranties: true,
      lien_waivers: false,
      swppp_not: false,
      staff_training: true,
    },
    retainageHeldPct: 10.0,
    punchlistTotal: 148,
    punchlistClosed: 112,
    complianceAuditStatus: {},
  };
}

export function createBlankProjectState(stateCode = 'TX'): ProjectState {
  const base = createInitialProjectState();
  return {
    ...base,
    projectName: '',
    stateCode,
    countyName: '',
    cityName: '',
    localAhjPresetId: '',
    localCciAdjPct: 0,
    localTaxAddPct: 0,
    localCodeNote: '',
    currentPhase: '01_Conception_And_Feasibility',
    ibcConstructionType: 'II-B',
    storiesAbove: 1,
    storiesBelow: 0,
    floorHeightFt: 12,
    lotAreaSF: 0,
    imperviousPct: 0,
    irrigatedLandscapeSF: 0,
    windowToWallPct: 30,
    useTypes: base.useTypes.map((u) => ({
      ...u,
      active: false,
      customLabel: '',
      gsf: 0,
      customCostSF: 0,
      customRevRateSF: 0,
      customOpExSF: 0,
      customMaintSF: 0,
      m1OccPct: 50,
      monthlyAbsorptionPct: 5,
      stabilizedOccPct: 95,
    })),
    csiUserMultipliers: {},
    landCost: 0,
    ffeCost: 0,
    operatingReserve: 0,
    constMonths: 18,
    redlines: [],
    sheetChecks: {},
    bids: [],
    milestones: base.milestones.map((m) => ({ ...m, pctComplete: 0 })),
    changeOrders: [],
    commissioningChecks: {},
    closeoutChecks: {},
    punchlistTotal: 0,
    punchlistClosed: 0,
    complianceAuditStatus: {},
  };
}

function clearSlots(state: ProjectState): ProjectState {
  return {
    ...state,
    csiUserMultipliers: {},
    useTypes: state.useTypes.map((u) => ({
      ...u,
      active: false,
      customLabel: '',
      gsf: 0,
      customCostSF: 0,
      customRevRateSF: 0,
      customOpExSF: 0,
      customMaintSF: 0,
    })),
  };
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    key: 'STADIUM',
    label: 'Pro Sports Stadium & Entertainment District',
    category: 'Sports & Assembly',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Pro Sports Stadium & Mixed-Use Entertainment District';
      s.ibcConstructionType = 'I-A';
      s.storiesAbove = 6; s.storiesBelow = 1; s.lotAreaSF = 950000; s.imperviousPct = 72; s.irrigatedLandscapeSF = 185000;
      s.landCost = 28000000; s.ffeCost = 18000000; s.constMonths = 30; s.fundingMode = 'PRIVATE_LOAN';
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Stadium_Arena', customLabel: 'Main Bowl & Club Suites', gsf: 680000, m1OccPct: 72, monthlyAbsorptionPct: 3, stabilizedOccPct: 94 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Retail_Hospitality', customLabel: 'Entertainment Promenade Retail', gsf: 65000, m1OccPct: 55, monthlyAbsorptionPct: 5, stabilizedOccPct: 95 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Restaurant_Foodservice', customLabel: 'District Food Hall & Sports Dining', gsf: 30000, m1OccPct: 68, monthlyAbsorptionPct: 5, stabilizedOccPct: 95 };
      s.useTypes[3] = { ...s.useTypes[3], active: true, type: 'Parking_Transit', customLabel: 'Structured Event Garages', gsf: 320000, m1OccPct: 70, monthlyAbsorptionPct: 4, stabilizedOccPct: 95 };
      s.useTypes[4] = { ...s.useTypes[4], active: true, type: 'Landscape_Irrigation', customLabel: 'Fan Plaza & Event Lawn', gsf: 185000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[5] = { ...s.useTypes[5], active: true, type: 'Stormwater_Civil', customLabel: 'District MS4 Detention Vaults', gsf: 140000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'AIRPORT',
    label: 'Regional International Airport Terminal & Airfield',
    category: 'Aviation & Transit',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Regional International Airport Concourse, Apron & Airfield';
      s.ibcConstructionType = 'I-A';
      s.storiesAbove = 3; s.storiesBelow = 1; s.lotAreaSF = 3200000; s.imperviousPct = 82; s.irrigatedLandscapeSF = 240000;
      s.landCost = 0; s.ffeCost = 25000000; s.constMonths = 36; s.fundingMode = 'PUBLIC_BOND';
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Airport_Aviation', customLabel: 'Concourse B & Apron Gates', gsf: 420000, m1OccPct: 80, monthlyAbsorptionPct: 3, stabilizedOccPct: 96 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Bridge_Highway', customLabel: 'Elevated Departures Flyover', gsf: 65000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Parking_Transit', customLabel: 'Consolidated Rental Car & Garage', gsf: 450000, m1OccPct: 75, monthlyAbsorptionPct: 3, stabilizedOccPct: 95 };
      s.useTypes[3] = { ...s.useTypes[3], active: true, type: 'Stormwater_Civil', customLabel: 'Airfield Glycol & MS4 Detention', gsf: 380000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[4] = { ...s.useTypes[4], active: true, type: 'Restaurant_Foodservice', customLabel: 'Airside Concessions & Lounges', gsf: 48000, m1OccPct: 75, monthlyAbsorptionPct: 4, stabilizedOccPct: 96 };
      return s;
    },
  },
  {
    key: 'BRIDGE',
    label: 'Highway River Bridge, Viaduct & Civil Stormwater',
    category: 'Heavy Civil & DOT',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = '4-Lane Multi-Span River Highway Bridge & Stormwater Approaches';
      s.ibcConstructionType = 'AASHTO LRFD';
      s.storiesAbove = 1; s.storiesBelow = 0; s.lotAreaSF = 520000; s.imperviousPct = 88; s.irrigatedLandscapeSF = 95000;
      s.landCost = 2400000; s.ffeCost = 250000; s.constMonths = 28; s.fundingMode = 'PUBLIC_BOND';
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Bridge_Highway', customLabel: 'Main River Crossing & Approach Spans', gsf: 165000, m1OccPct: 95, monthlyAbsorptionPct: 1, stabilizedOccPct: 100 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Stormwater_Civil', customLabel: 'Approach Bioswales & Outfalls', gsf: 110000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Landscape_Irrigation', customLabel: 'Riparian Buffer & Slope Restoration', gsf: 95000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'HOME',
    label: 'Custom Single-Family Residence, Landscape & Irrigation',
    category: 'Residential',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Custom Single-Family Residence, Terrace, Turf & Smart Irrigation';
      s.ibcConstructionType = 'V-B (IRC)';
      s.storiesAbove = 2; s.storiesBelow = 1; s.lotAreaSF = 22000; s.imperviousPct = 36; s.irrigatedLandscapeSF = 14000;
      s.landCost = 285000; s.ffeCost = 65000; s.constMonths = 12; s.fundingMode = 'PRIVATE_LOAN';
      s.operatingReserve = 25000;
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Residential_Single', customLabel: 'Primary Residence & Garage', gsf: 4200, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Landscape_Irrigation', customLabel: 'Estate Lawn, Terrace & Smart ET', gsf: 14000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Stormwater_Civil', customLabel: 'French Drains & Drywell Infiltration', gsf: 3800, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'HOSPITAL',
    label: 'Acute Care Hospital, Surgical Tower & MOB Campus',
    category: 'Healthcare',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Regional Acute Care Hospital, Surgical Tower & Outpatient MOB';
      s.ibcConstructionType = 'I-A';
      s.storiesAbove = 7; s.storiesBelow = 1; s.lotAreaSF = 650000; s.imperviousPct = 64; s.irrigatedLandscapeSF = 175000;
      s.landCost = 14500000; s.ffeCost = 42000000; s.constMonths = 34; s.fundingMode = 'PRIVATE_LOAN';
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Healthcare_Hospital', customLabel: 'Inpatient Bed & Surgical Tower', gsf: 340000, m1OccPct: 72, monthlyAbsorptionPct: 4, stabilizedOccPct: 96 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Medical_Office_ASC', customLabel: 'Outpatient Ambulatory Surgery & MOB', gsf: 85000, m1OccPct: 68, monthlyAbsorptionPct: 4.5, stabilizedOccPct: 95 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Lab_LifeScience', customLabel: 'Pathology & Clinical Diagnostics Lab', gsf: 45000, m1OccPct: 65, monthlyAbsorptionPct: 4, stabilizedOccPct: 95 };
      s.useTypes[3] = { ...s.useTypes[3], active: true, type: 'Parking_Transit', customLabel: 'Visitor & Staff Medical Deck', gsf: 210000, m1OccPct: 75, monthlyAbsorptionPct: 3, stabilizedOccPct: 95 };
      s.useTypes[4] = { ...s.useTypes[4], active: true, type: 'Landscape_Irrigation', customLabel: 'Therapeutic Healing Gardens', gsf: 175000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[5] = { ...s.useTypes[5], active: true, type: 'Stormwater_Civil', customLabel: 'Campus Retention & Biofiltration', gsf: 95000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'INDUSTRIAL_DC',
    label: 'Industrial Manufacturing, Data Center & Cold Logistics',
    category: 'Industrial & Mission Critical',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Advanced Manufacturing Campus, Tier-III Data Hall & Cold Logistics';
      s.ibcConstructionType = 'II-B';
      s.storiesAbove = 2; s.storiesBelow = 0; s.lotAreaSF = 1400000; s.imperviousPct = 74; s.irrigatedLandscapeSF = 190000;
      s.landCost = 9800000; s.ffeCost = 15000000; s.constMonths = 20; s.fundingMode = 'PRIVATE_LOAN';
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Industrial_Mfg', customLabel: 'Plant A High-Bay Assembly', gsf: 360000, m1OccPct: 65, monthlyAbsorptionPct: 7, stabilizedOccPct: 98 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Cold_Storage_Logistics', customLabel: 'Plant B Automated Cold-Chain Hub', gsf: 90000, m1OccPct: 70, monthlyAbsorptionPct: 6, stabilizedOccPct: 97 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Data_Center', customLabel: 'Tier-III Edge Compute Hall', gsf: 85000, m1OccPct: 55, monthlyAbsorptionPct: 6, stabilizedOccPct: 96 };
      s.useTypes[3] = { ...s.useTypes[3], active: true, type: 'Commercial_Office', customLabel: 'Operations & Engineering HQ', gsf: 35000, m1OccPct: 75, monthlyAbsorptionPct: 5, stabilizedOccPct: 95 };
      s.useTypes[4] = { ...s.useTypes[4], active: true, type: 'Stormwater_Civil', customLabel: 'Industrial Stormwater Detention', gsf: 220000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[5] = { ...s.useTypes[5], active: true, type: 'Landscape_Irrigation', customLabel: 'Perimeter Berm & Native Irrigation', gsf: 190000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'PARK_STORM',
    label: 'Regional Park, Sports Turf Irrigation & MS4 Wetland Basin',
    category: 'Landscape & Stormwater',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Municipal Regional Park, Athletic Turf Irrigation & MS4 Wetland Basin';
      s.ibcConstructionType = 'AASHTO / Open Civil';
      s.storiesAbove = 1; s.storiesBelow = 0; s.lotAreaSF = 1100000; s.imperviousPct = 18; s.irrigatedLandscapeSF = 650000;
      s.landCost = 3200000; s.ffeCost = 650000; s.constMonths = 15; s.fundingMode = 'PUBLIC_BOND';
      s.operatingReserve = 350000;
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Landscape_Irrigation', customLabel: 'Multi-Field Championship Turf & Trails', gsf: 650000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Stormwater_Civil', customLabel: 'Constructed MS4 Wetland Forebay', gsf: 360000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Bridge_Highway', customLabel: 'Pedestrian & Emergency Creek Bridge', gsf: 14000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'MIXED_URBAN',
    label: 'Mixed-Use High-Rise (Condo, Office, Hotel, Dining & Garage)',
    category: 'Commercial Mixed-Use',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Urban Mixed-Use High-Rise (Luxury Condo, Office, Hotel & Podium Dining)';
      s.ibcConstructionType = 'I-A';
      s.storiesAbove = 22; s.storiesBelow = 2; s.lotAreaSF = 95000; s.imperviousPct = 86; s.irrigatedLandscapeSF = 22000;
      s.landCost = 16500000; s.ffeCost = 6800000; s.constMonths = 30; s.fundingMode = 'PRIVATE_LOAN';
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Residential_HighRise_Condo', customLabel: 'Upper Residential Tower (Lvls 12–22)', gsf: 185000, m1OccPct: 30, monthlyAbsorptionPct: 7.0, stabilizedOccPct: 95 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Hotel_FullService', customLabel: 'Boutique Flagship Hotel (Lvls 6–11)', gsf: 110000, m1OccPct: 58, monthlyAbsorptionPct: 4.5, stabilizedOccPct: 89 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Commercial_Office', customLabel: 'Podium Creative Office (Lvls 2–5)', gsf: 95000, m1OccPct: 40, monthlyAbsorptionPct: 5.5, stabilizedOccPct: 92 };
      s.useTypes[3] = { ...s.useTypes[3], active: true, type: 'Restaurant_Foodservice', customLabel: 'Ground-Floor Chef Restaurants', gsf: 18000, m1OccPct: 65, monthlyAbsorptionPct: 6.0, stabilizedOccPct: 95 };
      s.useTypes[4] = { ...s.useTypes[4], active: true, type: 'Retail_Hospitality', customLabel: 'Streetfront Lifestyle Retail', gsf: 16000, m1OccPct: 55, monthlyAbsorptionPct: 6.0, stabilizedOccPct: 95 };
      s.useTypes[5] = { ...s.useTypes[5], active: true, type: 'Parking_Transit', customLabel: 'Subterranean EV Valet Garage', gsf: 120000, m1OccPct: 55, monthlyAbsorptionPct: 6.0, stabilizedOccPct: 95 };
      s.useTypes[6] = { ...s.useTypes[6], active: true, type: 'Landscape_Irrigation', customLabel: 'Skydeck Amenity Terrace & Streetscape', gsf: 22000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'HOTEL_CONVENTION',
    label: 'Full-Service Resort Hotel, Convention Center & Dining',
    category: 'Hospitality & Assembly',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Waterfront Convention Center, 500-Key Resort Hotel & Marina Pier';
      s.ibcConstructionType = 'I-A';
      s.storiesAbove = 14; s.storiesBelow = 1; s.lotAreaSF = 480000; s.imperviousPct = 76; s.irrigatedLandscapeSF = 115000;
      s.landCost = 22000000; s.ffeCost = 29000000; s.constMonths = 32; s.fundingMode = 'PRIVATE_LOAN';
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Hotel_FullService', customLabel: '500-Key Headquarter Resort Tower', gsf: 360000, m1OccPct: 58, monthlyAbsorptionPct: 4.0, stabilizedOccPct: 88 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Convention_PerformingArts', customLabel: 'Exhibition Hall & Grand Ballroom', gsf: 195000, m1OccPct: 62, monthlyAbsorptionPct: 3.5, stabilizedOccPct: 90 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Restaurant_Foodservice', customLabel: 'Signature Dining & Rooftop Lounge', gsf: 32000, m1OccPct: 70, monthlyAbsorptionPct: 4.5, stabilizedOccPct: 94 };
      s.useTypes[3] = { ...s.useTypes[3], active: true, type: 'Marine_Port_Waterfront', customLabel: 'Waterfront Seawall & Excursion Pier', gsf: 45000, m1OccPct: 85, monthlyAbsorptionPct: 2.0, stabilizedOccPct: 98 };
      s.useTypes[4] = { ...s.useTypes[4], active: true, type: 'Parking_Transit', customLabel: 'Convention & Valet Garage', gsf: 220000, m1OccPct: 65, monthlyAbsorptionPct: 4.0, stabilizedOccPct: 94 };
      s.useTypes[5] = { ...s.useTypes[5], active: true, type: 'Landscape_Irrigation', customLabel: 'Resort Pool Deck & Coastal Gardens', gsf: 115000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'OUTPATIENT_SENIOR',
    label: 'Outpatient MOB/ASC, Senior Assisted Living & Townhomes',
    category: 'Healthcare & Continuum Living',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Health & Wellness Continuum Village (ASC/MOB, Assisted Living & BTR)';
      s.ibcConstructionType = 'II-A';
      s.storiesAbove = 4; s.storiesBelow = 0; s.lotAreaSF = 620000; s.imperviousPct = 58; s.irrigatedLandscapeSF = 210000;
      s.landCost = 8400000; s.ffeCost = 9500000; s.constMonths = 22; s.fundingMode = 'PRIVATE_LOAN';
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Senior_Assisted_Living', customLabel: 'Assisted Living & Memory Care Wing', gsf: 138000, m1OccPct: 45, monthlyAbsorptionPct: 5.5, stabilizedOccPct: 94 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Medical_Office_ASC', customLabel: 'Ambulatory Surgery & Specialty Clinic', gsf: 68000, m1OccPct: 70, monthlyAbsorptionPct: 4.5, stabilizedOccPct: 95 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Residential_Townhome', customLabel: 'Active-Adult Attached Cottages', gsf: 74000, m1OccPct: 50, monthlyAbsorptionPct: 6.5, stabilizedOccPct: 96 };
      s.useTypes[3] = { ...s.useTypes[3], active: true, type: 'Landscape_Irrigation', customLabel: 'Walking Trails & Community Pocket Parks', gsf: 210000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[4] = { ...s.useTypes[4], active: true, type: 'Stormwater_Civil', customLabel: 'Village Bioswales & Retention Pond', gsf: 85000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'CLEANROOM_MICROGRID',
    label: 'Semiconductor Cleanroom Fab, R&D Lab & Solar BESS Microgrid',
    category: 'Advanced Mfg & Clean Energy',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'ISO Class-5 Semiconductor Fab, Process Water Plant & BESS Microgrid';
      s.ibcConstructionType = 'I-B';
      s.storiesAbove = 3; s.storiesBelow = 1; s.lotAreaSF = 2400000; s.imperviousPct = 66; s.irrigatedLandscapeSF = 280000;
      s.landCost = 19000000; s.ffeCost = 65000000; s.constMonths = 32; s.fundingMode = 'PRIVATE_LOAN';
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Cleanroom_Semiconductor', customLabel: 'ISO-5 Wafer Cleanroom & Sub-Fab', gsf: 220000, m1OccPct: 65, monthlyAbsorptionPct: 5.0, stabilizedOccPct: 96 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Lab_LifeScience', customLabel: 'Metrology & Failure Analysis R&D Lab', gsf: 65000, m1OccPct: 75, monthlyAbsorptionPct: 4.5, stabilizedOccPct: 96 };
      s.useTypes[2] = { ...s.useTypes[2], active: true, type: 'Water_Wastewater', customLabel: 'Ultra-Pure Water (UPW) & AWN Plant', gsf: 48000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[3] = { ...s.useTypes[3], active: true, type: 'Solar_BESS_Microgrid', customLabel: 'Onsite Solar PV & 40-MWh BESS Yard', gsf: 420000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      s.useTypes[4] = { ...s.useTypes[4], active: true, type: 'Commercial_MassTimber_Creative', customLabel: 'Mass Timber Engineering Administration', gsf: 55000, m1OccPct: 80, monthlyAbsorptionPct: 4.0, stabilizedOccPct: 96 };
      s.useTypes[5] = { ...s.useTypes[5], active: true, type: 'Stormwater_Civil', customLabel: 'Campus Industrial Stormwater Basin', gsf: 260000, m1OccPct: 100, monthlyAbsorptionPct: 0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'TI_FITOUT',
    label: 'Single-Suite Commercial Tenant Improvement (TI) & Interior Renovation',
    category: 'Interior Fit-Out & Renovation',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Suite 400 Corporate Workplace Tenant Improvement (IEBC Level 2)';
      s.ibcConstructionType = 'II-B';
      s.storiesAbove = 1; s.storiesBelow = 0; s.lotAreaSF = 0; s.imperviousPct = 0; s.irrigatedLandscapeSF = 0;
      s.landCost = 0; s.ffeCost = 420000; s.constMonths = 6; s.fundingMode = 'PRIVATE_LOAN';
      s.operatingReserve = 85000;
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Tenant_Improvement_Renovation', customLabel: 'Suite 400 Workplace & Conference Fit-Out', gsf: 18500, m1OccPct: 95, monthlyAbsorptionPct: 5.0, stabilizedOccPct: 100 };
      return s;
    },
  },
  {
    key: 'COMMUNITY_CHILDCARE',
    label: 'Neighborhood Childcare, Early Learning & Community Center',
    category: 'Civic, Education & Community',
    apply: (base) => {
      const s = clearSlots(base);
      s.projectName = 'Neighborhood Early Learning Childcare & Community Fellowship Center';
      s.ibcConstructionType = 'II-A';
      s.storiesAbove = 1; s.storiesBelow = 0; s.lotAreaSF = 135000; s.imperviousPct = 48; s.irrigatedLandscapeSF = 52000;
      s.landCost = 950000; s.ffeCost = 480000; s.constMonths = 14; s.fundingMode = 'PRIVATE_LOAN';
      s.operatingReserve = 140000;
      s.useTypes[0] = { ...s.useTypes[0], active: true, type: 'Childcare_EarlyEd', customLabel: 'Early Childhood Classrooms & Secure Vestibule', gsf: 14500, m1OccPct: 68, monthlyAbsorptionPct: 4.5, stabilizedOccPct: 96 };
      s.useTypes[1] = { ...s.useTypes[1], active: true, type: 'Religious_Community_Center', customLabel: 'Multipurpose Community Hall & Warming Pantry', gsf: 18000, m1OccPct: 80, monthlyAbsorptionPct: 3.0, stabilizedOccPct: 95 };
      return s;
    },
  },
];
