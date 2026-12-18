import {
  CAPEX_ASSET_CLASSES,
  CSI_DIVISIONS_META,
  FACILITY_ARCHETYPES,
  TRADES_MASTER_LIST,
  USE_TYPE_SECTORS,
} from '../data/archetypes';
import { REGULATORY_DOMAINS, US_COMPLIANCE_LIBRARY } from '../data/complianceLibrary';
import { US_JURISDICTIONS } from '../data/jurisdictions';
import { ProjectState } from '../types/project';
import { getEngineIife } from './engineIife';

/**
 * Generates a 100% self-contained, zero-dependency, offline-capable HTML calculator
 * pre-loaded with the user's current project state, all 50 US States + DC + 5 Territories,
 * all 40 Facility, Renovation & Infrastructure Use Types across 8 Sectors, CSI 01-48 divisions, 18 trades,
 * 24-month operations & financial projection engine, local County/City AHJ support, and US Regulatory Compliance Library.
 */
export function generateStandaloneHtml(currentState: ProjectState): string {
  const payload = JSON.stringify({
    initialState: currentState,
    jurisdictions: US_JURISDICTIONS,
    sectors: USE_TYPE_SECTORS,
    archetypes: FACILITY_ARCHETYPES,
    csiMeta: CSI_DIVISIONS_META,
    trades: TRADES_MASTER_LIST,
    capex: CAPEX_ASSET_CLASSES,
    domains: REGULATORY_DOMAINS,
    compliance: US_COMPLIANCE_LIBRARY,
  }).replace(/<\//g, '<\\/');

  const html = `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(currentState.projectName.trim() || 'Untitled Custom Project')} — Meridian AEECDFM Standalone Calculator</title>
<style>
  :root[data-theme="dark"] {
    --bg: #090d16; --panel: #111827; --surface: #162032; --input: #0b111e;
    --border: #233047; --text: #f1f5f9; --muted: #94a3b8;
    --accent: #2563eb; --accent-hover: #1d4ed8; --ok: #10b981; --warn: #f59e0b; --err: #ef4444;
  }
  :root[data-theme="light"] {
    --bg: #f8fafc; --panel: #ffffff; --surface: #ffffff; --input: #f1f5f9;
    --border: #e2e8f0; --text: #0f172a; --muted: #475569;
    --accent: #2563eb; --accent-hover: #1d4ed8; --ok: #059669; --warn: #d97706; --err: #dc2626;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100dvh; width: 100vw; overflow: hidden; font-family: system-ui, -apple-system, Segoe UI, sans-serif; background: var(--bg); color: var(--text); font-size: 13.5px; }
  .num { text-align: right; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
  .shell { display: grid; grid-template-rows: 52px 1fr; grid-template-columns: 245px 1fr; height: 100dvh; }
  header { grid-column: 1 / -1; background: var(--panel); border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; padding: 0 16px; gap: 16px; }
  .brand { font-weight: 700; font-size: 15px; white-space: nowrap; }
  aside { background: var(--panel); border-right: 1px solid var(--border); padding: 12px 8px; overflow-y: auto; display: flex; flex-direction: column; gap: 3px; }
  .nav-btn { background: transparent; color: var(--muted); border: 1px solid transparent; border-radius: 6px; padding: 8px 10px; text-align: left; cursor: pointer; font-size: 13px; font-weight: 500; }
  .nav-btn:hover { color: var(--text); background: var(--surface); }
  .nav-btn.active { background: var(--accent); color: #fff; font-weight: 600; }
  main { display: flex; flex-direction: column; overflow: hidden; }
  .toolbar { background: var(--panel); border-bottom: 1px solid var(--border); padding: 8px 16px; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .kpis { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; padding: 10px 16px; border-bottom: 1px solid var(--border); background: var(--bg); }
  .kpi { background: var(--panel); border: 1px solid var(--border); border-radius: 6px; padding: 8px 10px; }
  .kpi-l { font-size: 11px; color: var(--muted); }
  .kpi-v { font-size: 15px; font-weight: 700; font-family: ui-monospace, monospace; font-variant-numeric: tabular-nums; margin-top: 2px; }
  .viewport { flex: 1; overflow-y: auto; padding: 16px; }
  .panel { background: var(--panel); border: 1px solid var(--border); border-radius: 8px; padding: 16px; margin-bottom: 14px; }
  .panel-h { display: flex; justify-content: space-between; align-items: center; padding-bottom: 10px; margin-bottom: 12px; border-bottom: 1px solid var(--border); font-weight: 700; font-size: 14px; }
  .grid2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
  .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .fgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 10px; }
  label { display: block; font-size: 11.5px; color: var(--muted); margin-bottom: 4px; font-weight: 500; }
  input, select { width: 100%; background: var(--input); color: var(--text); border: 1px solid var(--border); border-radius: 5px; padding: 6px 8px; font-size: 13px; }
  input[type="checkbox"] { width: 16px; height: 16px; }
  button.btn { background: var(--accent); color: #fff; border: 1px solid var(--accent); border-radius: 6px; padding: 6px 12px; cursor: pointer; font-weight: 600; font-size: 12.5px; white-space: nowrap; }
  button.btn-sec { background: var(--surface); color: var(--text); border: 1px solid var(--border); }
  .twrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 6px; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th, td { padding: 8px 10px; border-bottom: 1px solid var(--border); text-align: left; white-space: nowrap; }
  th { background: var(--surface); color: var(--muted); font-size: 11px; font-weight: 600; }
  @media (max-width: 820px) {
    .shell { grid-template-columns: 1fr; grid-template-rows: 48px auto 1fr; }
    aside { flex-direction: row; overflow-x: auto; border-right: none; border-bottom: 1px solid var(--border); padding: 6px 8px; }
    .nav-btn { white-space: nowrap; padding: 6px 10px; font-size: 12px; }
    .kpis { grid-template-columns: repeat(2, 1fr); }
    .kpi:nth-child(n+5) { display: none; }
    .grid2, .grid3 { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
<div class="shell">
  <header>
    <div class="brand">Meridian AEECDFM Standalone</div>
    <div style="display:flex;gap:8px;align-items:center;">
      <button class="btn btn-sec" onclick="toggleTheme()">Switch Theme</button>
      <button class="btn" onclick="window.print()">Print / PDF</button>
    </div>
  </header>
  <aside id="navBar"></aside>
  <main>
    <div class="toolbar">
      <select id="stateSel" style="width:auto;min-width:190px;" onchange="setField('stateCode',this.value)"></select>
      <select id="fundSel" style="width:auto;" onchange="setField('fundingMode',this.value)">
        <option value="PRIVATE_LOAN">Commercial Debt & Equity</option>
        <option value="PUBLIC_BOND">Municipal Bond & Grant</option>
      </select>
      <button class="btn btn-sec" onclick="clearAll()">Clear All</button>
      <button class="btn btn-sec" onclick="exportJson()">Save JSON</button>
    </div>
    <div class="kpis" id="kpiStrip"></div>
    <div class="viewport" id="view"></div>
  </main>
</div>
<script>
const DATA = ${payload};
let S = DATA.initialState;
let activeTab = 'dashboard';
const TABS = [
  ['dashboard','01. Executive Summary'],
  ['intake','02. Program & 10 Use Types'],
  ['design','03. Design, Civil & Blueprints'],
  ['engineering','04. Engineering Calculators'],
  ['estimating','05. Estimating (CSI 01-48)'],
  ['trades','06. All Trades Matrix'],
  ['financing','07. Financing & Capital Stack'],
  ['construction','08. Construction & Closeout'],
  ['projection','09. Maintenance & 2-Yr Cash Flow'],
  ['compliance','10. US Regulatory Library']
];
const fmtC = n => (n<0?'-$':'$') + (Math.abs(n)>=1e9?(Math.abs(n)/1e9).toFixed(2)+'B':Math.abs(n)>=1e6?(Math.abs(n)/1e6).toFixed(2)+'M':Math.round(Math.abs(n)).toLocaleString());
const fmtF = n => (n<0?'-$':'$') + Math.round(Math.abs(n||0)).toLocaleString();
const fmtCents = n => (n<0?'-$':'$') + Math.abs(n||0).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const fmtN = (n,d=0) => Number(n||0).toLocaleString(undefined,{minimumFractionDigits:d,maximumFractionDigits:d});
const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function toggleTheme(){ const h=document.documentElement; h.dataset.theme = h.dataset.theme==='dark'?'light':'dark'; }
function setField(k,v){
  if(k==='stateCode' && v!==S.stateCode){
    S.countyName=''; S.cityName=''; S.localAhjPresetId=''; S.localCciAdjPct=0; S.localTaxAddPct=0;
  }
  S[k]=v; render();
}
function setNum(k,v){ S[k]=Number(v)||0; render(); }
function setSlot(i,k,v){
  S.useTypes[i][k]=v;
  if(k==='gsf' && Number(v)>0 && !S.useTypes[i].active) S.useTypes[i].active=true;
  render();
}
function clearAll(){
  S.projectName='';
  S.countyName=''; S.cityName=''; S.localAhjPresetId=''; S.localCciAdjPct=0; S.localTaxAddPct=0;
  S.lotAreaSF=0; S.imperviousPct=0; S.irrigatedLandscapeSF=0;
  S.landCost=0; S.ffeCost=0; S.operatingReserve=0;
  S.csiUserMultipliers={};
  S.useTypes=S.useTypes.map(u=>({...u,active:false,customLabel:'',gsf:0,customCostSF:0,customRevRateSF:0,customOpExSF:0,customMaintSF:0}));
  activeTab='intake';
  render();
}
function exportJson(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}));
  a.download=(S.projectName||'project').replace(/\\s+/g,'_')+'.json'; a.click();
}
/*__MERIDIAN_ENGINE__*/
function calc(){
  // Issues/Problems Found: This export recalculated cost, debt, interest, and NOI with a second formula that did not match the live project.
  // Fix/Solution Applied: Call the bundled live calculator and only rename fields for this page. (Batboy_Supreme)
  const M = MeridianEngine.calculateProjectModel(S);
  const slots = M.activeSlots.map(function(s){
    return {
      a: s.archetype, g: s.gsf, n: s.nsf, adj: s.adjustedCostSF, dc: s.directCost,
      disp: s.displayLabel, units: s.estimatedProgramUnits,
      rev: s.effectiveRevRateSF, opexRate: s.effectiveOpExSF, maintRate: s.effectiveMaintSF,
      stabilizedOccPct: s.stabilizedOccPct, id: s.id, type: s.type, customLabel: s.customLabel
    };
  });
  const m24 = M.months24.map(function(r){
    return {m:r.month, occ:r.blendedOccupancyPct, egi:r.effectiveGrossIncome, op:r.operatingExpenses, mt:r.maintenanceCost, cx:r.capExReserve, noi:r.netOperatingIncome, debt:r.debtService, ncf:r.netCashFlow, cum:r.cumulativeCashFlow, hasDebt:r.debtService>0, dscr:r.dscr};
  });
  return {
    jur:M.jurisdiction, effCci:M.localContext.effectiveCci, effLabor:M.localContext.effectiveLabor,
    effTax:M.localContext.effectiveTaxPct, locLbl:M.localContext.fullLocationLabel, loc:M.blendedLocationFactor,
    csi:M.csiTotalsMap, slots:slots, gsf:M.totalGSF, nsf:M.totalNSF, bldg:M.totalBuildingGSF, civil:M.totalCivilSiteGSF,
    occ:M.totalOccupants, coolTons:M.coolingTons, peakKva:M.peakElectricalKVA, direct:M.directTradeSubtotal,
    hard:M.totalHardCost, soft:M.totalSoftCost, srLoan:M.seniorDebtAmount, mezzCommit:M.mezzOrGrantAmount, equityCommit:M.sponsorEquityAmount,
    intRes:M.constructionInterestReserve, origFee:M.originationFees,
    seniorOrigFee:M.seniorOriginationFee, mezzOrigFee:M.mezzOriginationFee, bondIssuance:M.bondIssuanceCosts,
    seniorCapInt:M.seniorCapitalizedInterest, mezzCapInt:M.mezzCapitalizedInterest,
    seniorEndBal:M.seniorEndingBalance, mezzEndBal:M.mezzEndingBalance,
    equityFee:M.sponsorEquityUsedForOriginationFee, mezzFee:M.mezzUsedForOriginationFee,
    seniorFee:M.seniorUsedForOriginationFee, tdc:M.totalDevelopmentCost, mDebt:M.monthlyPermanentDebtService, capexYr:M.annualCapExReserveTotal,
    drawSchedule:M.drawSchedule, preFinanceCost:M.preFinanceCost, permRate:M.effectivePermRatePct,
    blocked:M.calculationBlocked, blockingErrors:M.blockingErrors || [],
    m24:m24, y1NOI:M.year1Summary.noi, y2NOI:M.year2Summary.noi, y1DSCR:M.year1DSCR, y2DSCR:M.year2DSCR,
    annDebt:M.annualPermanentDebtService, stormCFS:M.peakStormwaterCFS,
    belowGradeExcavationCY:M.belowGradeExcavationCY, awardedBidsTotal:M.awardedBidsTotal,
    awardedBidsVariance:M.awardedBidsVariance, basisMode:M.markupBasisMode, ownerRes:M.ownerReserve
  };
}
function render(){
  const M = calc();
  // Issues/Problems Found: A blocked project still rendered dollar amounts in the offline page.
  // Fix/Solution Applied: When the live calculator blocks the project, the page shows the blocking errors and no currency figures. (Batboy_Supreme)
  if (M.blocked) {
    document.getElementById('kpiStrip').innerHTML = '<div class="kpi"><div class="kpi-l">Project status</div><div class="kpi-v">Not priced</div></div>';
    document.getElementById('view').innerHTML = '<div class="panel" role="alert"><div class="panel-h">This project is not priced</div><ul>' + (M.blockingErrors||[]).map(function(e){return '<li>'+esc(e)+'</li>';}).join('') + '</ul></div>';
    document.getElementById('navBar').innerHTML = TABS.map(([id,lbl])=>\`<button class="nav-btn \${activeTab===id?'active':''}" onclick="activeTab='\${id}';render()">\${lbl}</button>\`).join('');
    return;
  }
  document.getElementById('stateSel').innerHTML = Object.values(DATA.jurisdictions).map(j=>\`<option value="\${j.code}" \${j.code===S.stateCode?'selected':''}>\${j.code} — \${j.name} (\${j.cci.toFixed(2)}x)</option>\`).join('');
  document.getElementById('fundSel').value = S.fundingMode;
  document.getElementById('navBar').innerHTML = TABS.map(([id,lbl])=>\`<button class="nav-btn \${activeTab===id?'active':''}" onclick="activeTab='\${id}';render()">\${lbl}</button>\`).join('');
  document.getElementById('kpiStrip').innerHTML = \`
    <div class="kpi"><div class="kpi-l">Jurisdiction / AHJ</div><div class="kpi-v">\${esc(M.locLbl)} (\${M.effCci.toFixed(2)}x)</div></div>
    <div class="kpi"><div class="kpi-l">Program Area</div><div class="kpi-v">\${fmtN(M.gsf)} SF</div></div>
    <div class="kpi"><div class="kpi-l">Hard Cost</div><div class="kpi-v">\${fmtC(M.hard)}</div></div>
    <div class="kpi"><div class="kpi-l">Total Dev Budget</div><div class="kpi-v">\${fmtC(M.tdc)}</div></div>
    <div class="kpi"><div class="kpi-l">Year 1 / Year 2 NOI</div><div class="kpi-v">\${fmtC(M.y1NOI)} / \${fmtC(M.y2NOI)}</div></div>
    <div class="kpi"><div class="kpi-l">Peak Stormwater</div><div class="kpi-v">\${M.stormCFS.toFixed(1)} CFS</div></div>
  \`;
  const v = document.getElementById('view');
  if(activeTab==='dashboard'){
    v.innerHTML = \`<div class="panel"><div class="panel-h"><span>\${esc(S.projectName||'Untitled Custom Project')}</span><span>\${esc(M.jur.adoptedCode)}</span></div>
    <div class="grid2"><div><p style="margin-bottom:8px;color:var(--muted)">Active Project Program (\${M.slots.length} Active Scopes)</p>
    <table><thead><tr><th>Identified Use Type</th><th>Code &amp; Yield</th><th class="num">Gross SF</th><th class="num">Direct Cost</th></tr></thead><tbody>
    \${M.slots.map(s=>\`<tr><td><b>\${esc(s.disp)}</b><br><span style="color:var(--muted);font-size:11px">\${s.a.shortCode} · \${esc(s.a.label)}</span></td><td>\${s.a.ibcGroup}\${s.units>0?' · ~'+fmtN(s.units)+' '+s.a.programUnitLabel:''}</td><td class="num">\${fmtN(s.g)}</td><td class="num">\${fmtF(s.dc)}</td></tr>\`).join('')}
    </tbody></table></div>
    <div><p style="margin-bottom:8px;color:var(--muted)">Program Financial Feasibility Summary (Combined Tax: \${M.effTax.toFixed(2)}%)</p>
    <table><tbody>
      <tr><td>Direct Trade Subtotal</td><td class="num">\${fmtF(M.direct)}</td></tr>
      <tr><td>Total Hard Construction</td><td class="num">\${fmtF(M.hard)}</td></tr>
      <tr><td>A&E, Permits & Soft Costs</td><td class="num">\${fmtF(M.soft)}</td></tr>
      <tr><td>Total Development Cost</td><td class="num"><b>\${fmtF(M.tdc)}</b></td></tr>
      <tr><td>Year 2 Stabilized NOI</td><td class="num"><b>\${fmtF(M.y2NOI)}</b></td></tr>
      <tr><td>Yield on Cost</td><td class="num">\${(M.tdc>0?(M.y2NOI/M.tdc)*100:0).toFixed(2)}%</td></tr>
      \${M.awardedBidsTotal>0?\`<tr><td>Awarded Buyout Variance</td><td class="num" style="color:\${M.awardedBidsVariance<=0?'var(--ok)':'var(--warn)'}">\${M.awardedBidsVariance>0?'+':''}\${fmtF(M.awardedBidsVariance)}</td></tr>\`:''}
    </tbody></table></div></div>
    
    <div style="margin-top:16px;padding:12px;background:var(--surface);border:1px solid var(--border);border-radius:6px;font-size:12px;color:var(--muted)">
      <b>Active Assumptions &amp; Disclaimer:</b> Jurisdiction: \${esc(M.jur.name)} (\${esc(S.stateCode)}) · Markup Basis: \${M.basisMode==='STANDARD_COMMERCIAL'?'Standard Commercial (Burdened Basis + Separate Owner Reserve)':'Simple Direct-Trade Basis'} · Blended Location Factor: \${M.loc.toFixed(3)}x · Funding Mode: \${S.fundingMode==='PUBLIC_BOND'?'Public Bond / Grant (Tax-Exempt Sales Tax)':'Commercial Debt &amp; Equity'}. Note: Construction draws occur at month-end. Interest accrues on opening loan balances, capitalizes monthly, and new draws begin accruing in the following month. Principal commitments exclude capitalized interest. <i>Editable Baseline Benchmarks / Conceptual ROM — Not for Permit, Construction, or Binding Bids.</i>
      \${M.belowGradeExcavationCY>0?\`<br><b>Below-Grade Excavation:</b> \${fmtN(M.belowGradeExcavationCY)} CY.\`:''}
      \${M.ownerRes>0?\`<br><b>Owner Contingency Reserve:</b> \${fmtF(M.ownerRes)} (Carried separately outside Hard Cost). \`:''}
    </div></div>\`
  } else if(activeTab==='intake'){
    const opts = sel => (DATA.sectors||[]).map(sec=>\`<optgroup label="\${esc(sec.name)}">\${Object.values(DATA.archetypes).filter(a=>a.sector===sec.id).map(a=>\`<option value="\${a.key}" \${a.key===sel?'selected':''}>[\${a.shortCode}] \${esc(a.label)}</option>\`).join('')}</optgroup>\`).join('');
    v.innerHTML = \`<div class="panel"><div class="panel-h">Project Identity, County / City (AHJ) &amp; Site Inputs</div>
    <div class="fgrid">
      <div><label>Project Name</label><input value="\${esc(S.projectName)}" onchange="setField('projectName',this.value)"></div>
      <div><label>County / Parish / Borough</label><input value="\${esc(S.countyName||'')}" placeholder="Any county..." onchange="setField('countyName',this.value)"></div>
      <div><label>City / Municipality (AHJ)</label><input value="\${esc(S.cityName||'')}" placeholder="Any city..." onchange="setField('cityName',this.value)"></div>
      <div><label>Local Cost/Labor Adj (%)</label><input type="number" step="0.5" value="\${S.localCciAdjPct||0}" onchange="setNum('localCciAdjPct',this.value)"></div>
      <div><label>Local Sales Tax + (%)</label><input type="number" step="0.125" value="\${S.localTaxAddPct||0}" onchange="setNum('localTaxAddPct',this.value)"></div>
      <div><label>Site Area (SF)</label><input type="number" value="\${S.lotAreaSF}" onchange="setNum('lotAreaSF',this.value)"></div>
      <div><label>Impervious %</label><input type="number" value="\${S.imperviousPct}" onchange="setNum('imperviousPct',this.value)"></div>
      <div><label>Irrigated Turf/Landscape (SF)</label><input type="number" value="\${S.irrigatedLandscapeSF}" onchange="setNum('irrigatedLandscapeSF',this.value)"></div>
    </div></div>
    <div class="panel"><div class="panel-h">Project Program &amp; Building / Site Use Types (1 to 10 Active Scopes · 40 Use Types)</div>
    <div class="twrap"><table><thead><tr><th>#</th><th>On</th><th>Identified Use Type</th><th>Wing / Zone Name</th><th class="num">Gross SF</th><th class="num">Custom $/SF</th><th class="num">Rev $/SF</th><th class="num">OpEx $/SF</th><th class="num">Stab Occ%</th></tr></thead><tbody>
    \${S.useTypes.map((u,i)=>\`<tr><td>\${u.id}</td><td><input type="checkbox" \${u.active?'checked':''} onchange="setSlot(\${i},'active',this.checked)"></td>
      <td><select onchange="setSlot(\${i},'type',this.value)">\${opts(u.type)}</select></td>
      <td><input value="\${esc(u.customLabel||'')}" placeholder="Optional zone..." onchange="setSlot(\${i},'customLabel',this.value)"></td>
      <td class="num"><input type="number" value="\${u.gsf}" onchange="setSlot(\${i},'gsf',Number(this.value))"></td>
      <td class="num"><input type="number" value="\${u.customCostSF}" onchange="setSlot(\${i},'customCostSF',Number(this.value))"></td>
      <td class="num"><input type="number" value="\${u.customRevRateSF}" onchange="setSlot(\${i},'customRevRateSF',Number(this.value))"></td>
      <td class="num"><input type="number" value="\${u.customOpExSF||0}" onchange="setSlot(\${i},'customOpExSF',Number(this.value))"></td>
      <td class="num"><input type="number" value="\${u.stabilizedOccPct}" onchange="setSlot(\${i},'stabilizedOccPct',Number(this.value))"></td></tr>\`).join('')}
    </tbody></table></div></div>\`;
  } else if(activeTab==='estimating'){
    v.innerHTML = \`<div class="panel"><div class="panel-h"><span>CSI MasterFormat Divisions 01–48</span><span>Direct Subtotal: \${fmtF(M.direct)}</span></div>
    <div class="twrap"><table><thead><tr><th>Division</th><th>Description</th><th>Primary Trade</th><th class="num">Allocated Cost</th><th class="num">Share %</th></tr></thead><tbody>
    \${DATA.csiMeta.map(d=>\`<tr><td><b>\${d.code}</b></td><td>\${d.name}</td><td>\${d.primaryTrade}</td><td class="num">\${fmtF(M.csi[d.key])}</td><td class="num">\${(M.direct>0?(M.csi[d.key]/M.direct)*100:0).toFixed(1)}%</td></tr>\`).join('')}
    </tbody></table></div></div>\`;
  } else if(activeTab==='financing'){
    const drawRows = (M.drawSchedule||[]).map(r => '<tr><td>M'+r.month+'</td><td class="num">'+fmtF(r.monthlyDraw)+'</td><td class="num">'+fmtF(r.equityFunded)+'</td><td class="num">'+fmtF(r.grantOrMezzFunded)+'</td><td class="num">'+fmtF(r.seniorDebtFunded)+'</td><td class="num">'+fmtF(r.cumulativeSeniorPrincipal)+'</td><td class="num">'+fmtF(r.monthlySeniorInterest)+'</td><td class="num">'+fmtF(r.cumulativeSeniorCapitalizedInterest)+'</td><td class="num">'+fmtF(r.cumulativeSeniorDebt)+'</td><td class="num">'+fmtF(r.cumulativeMezzPrincipal)+'</td><td class="num">'+fmtF(r.monthlyMezzInterest)+'</td><td class="num">'+fmtF(r.cumulativeMezzCapitalizedInterest)+'</td><td class="num">'+fmtF(r.cumulativeMezzDebt)+'</td><td class="num">'+fmtF(r.monthlyInterest)+'</td></tr>').join('');
    v.innerHTML = '<div class="panel"><div class="panel-h">Explicit Financing Closing-Cost Assumptions</div><div class="fgrid">' +
      '<div><label>Senior Origination Fee (%)</label><input type="number" min="0" step="0.01" value="'+(S.seniorOriginationFeePct ?? S.originationFeePct ?? 0)+'" onchange="setNum(&quot;seniorOriginationFeePct&quot;,this.value)"></div>' +
      '<div><label>Senior Fee Basis</label><select onchange="setField(&quot;seniorOriginationFeeBasis&quot;,this.value)"><option value="SENIOR_COMMITMENT" '+((S.seniorOriginationFeeBasis??'SENIOR_COMMITMENT')==='SENIOR_COMMITMENT'?'selected':'')+'>Senior commitment only</option><option value="TOTAL_DEBT_COMMITMENTS" '+(S.seniorOriginationFeeBasis==='TOTAL_DEBT_COMMITMENTS'?'selected':'')+'>Senior + mezz / grant commitments</option></select></div>' +
      '<div><label>Mezzanine Origination Fee (%)</label><input type="number" min="0" step="0.01" value="'+(S.mezzOriginationFeePct??0)+'" onchange="setNum(&quot;mezzOriginationFeePct&quot;,this.value)"></div>' +
      '<div><label>Mezz Fee Basis</label><select onchange="setField(&quot;mezzOriginationFeeBasis&quot;,this.value)"><option value="MEZZ_COMMITMENT" '+((S.mezzOriginationFeeBasis??'MEZZ_COMMITMENT')==='MEZZ_COMMITMENT'?'selected':'')+'>Mezz commitment only</option><option value="TOTAL_DEBT_COMMITMENTS" '+(S.mezzOriginationFeeBasis==='TOTAL_DEBT_COMMITMENTS'?'selected':'')+'>Senior + mezz commitments</option></select></div>' +
      (S.fundingMode==='PUBLIC_BOND' ? '<div><label>Bond Issuance Costs (% of bond commitment)</label><input type="number" min="0" step="0.01" value="'+(S.bondIssuanceCostPct??0)+'" onchange="setNum(&quot;bondIssuanceCostPct&quot;,this.value)"></div><label><input type="checkbox" '+(S.mezzOriginationFeeAppliesToGrant?'checked':'')+' onchange="setField(&quot;mezzOriginationFeeAppliesToGrant&quot;,this.checked)"> Apply mezz fee to grant commitment</label>' : '') +
      '</div><p style="font-size:11px;color:var(--muted);margin-top:8px">Legacy projects retain senior-commitment-only fees. Mezz fees default to 0%; grants are excluded unless explicitly enabled. Bond issuance costs are a separate cost.</p></div>' +
      '<div class="panel"><div class="panel-h">Capital Stack Commitments &amp; Financing Uses</div><div class="grid3">' +
      '<div><label>Project Cost &amp; TDC</label><div>Pre-finance Project Cost: <b>'+fmtF(M.preFinanceCost)+'</b></div><div>Senior Origination Fee: <b>'+fmtF(M.seniorOrigFee)+'</b></div><div>Mezzanine Origination Fee: <b>'+fmtF(M.mezzOrigFee)+'</b></div><div>Bond Issuance Costs: <b>'+fmtF(M.bondIssuance)+'</b></div><div>Total Closing Costs: <b>'+fmtF(M.origFee)+'</b></div><div>Capitalized Construction Interest: <b>'+fmtF(M.intRes)+'</b></div><div>Total Development Cost: <b>'+fmtF(M.tdc)+'</b></div></div>' +
      '<div><label>Principal / Funding Commitments</label><div>Senior Commitment: <b>'+fmtF(M.srLoan)+'</b></div><div>Mezzanine / Grant Commitment: <b>'+fmtF(M.mezzCommit)+'</b></div><div>Sponsor Equity Commitment: <b>'+fmtF(M.equityCommit)+'</b></div></div>' +
      '<div><label>Closing Fee Funding &amp; Ending Balances</label><div>Fee funded by Equity / Mezz / Senior: <b>'+fmtF(M.equityFee)+' / '+fmtF(M.mezzFee)+' / '+fmtF(M.seniorFee)+'</b></div><div>Senior Capitalized Interest: <b>'+fmtF(M.seniorCapInt)+'</b></div><div>Mezzanine Capitalized Interest: <b>'+fmtF(M.mezzCapInt)+'</b></div><div>Senior Ending Balance: <b>'+fmtF(M.seniorEndBal)+'</b></div><div>Mezzanine / Grant Ending Balance: <b>'+fmtF(M.mezzEndBal)+'</b></div><div>Annual Permanent Debt Service: <b>'+fmtF(M.annDebt)+'</b></div><div>Year-2 DSCR: <b>'+(M.y2DSCR==null?'—':M.y2DSCR.toFixed(2)+'x')+'</b></div></div>' +
    '</div></div>' +
    '<div class="panel"><div class="panel-h">EOM Construction Draws &amp; Capitalized Interest</div><p style="font-size:12px;color:var(--muted)">Interest accrues on opening balances and capitalizes monthly. Construction draws occur at month-end and begin accruing the following month. Debt-funded origination fees are closing draws and accrue from month one. Permanent debt service uses ending balances.</p><div class="twrap"><table><thead><tr><th>Month</th><th class="num">Project Cost Draw</th><th class="num">Equity</th><th class="num">Mezz / Grant</th><th class="num">Senior Principal Draw</th><th class="num">Senior Principal to Date</th><th class="num">Senior Monthly Interest</th><th class="num">Senior Capitalized Interest</th><th class="num">Senior Ending Balance</th><th class="num">Mezz Principal to Date</th><th class="num">Mezz Monthly Interest</th><th class="num">Mezz Capitalized Interest</th><th class="num">Mezz Ending Balance</th><th class="num">Total Monthly Interest</th></tr></thead><tbody>' + drawRows + '</tbody></table></div></div>';
  } else if(activeTab==='projection'){
    v.innerHTML = \`<div class="panel"><div class="panel-h"><span>2-Year (24-Month) Operations, Maintenance &amp; Financial Projection</span><span>2-Yr NOI: \${fmtF(M.y1NOI+M.y2NOI)}</span></div>
    <div class="twrap"><table><thead><tr><th>Mo</th><th class="num">Occ %</th><th class="num">Effective Rev</th><th class="num">OpEx</th><th class="num">Maintenance</th><th class="num">CapEx Res</th><th class="num">NOI</th><th class="num">Debt Svc</th><th class="num">Net Cash Flow</th><th class="num">DSCR</th></tr></thead><tbody>
    \${M.m24.map(r=>\`<tr><td>M\${r.m}</td><td class="num">\${r.occ.toFixed(1)}%</td><td class="num">\${fmtF(r.egi)}</td><td class="num">\${fmtF(r.op)}</td><td class="num">\${fmtF(r.mt)}</td><td class="num">\${fmtF(r.cx)}</td><td class="num"><b>\${fmtF(r.noi)}</b></td><td class="num">\${r.debt==null?'—':fmtF(r.debt)}</td><td class="num">\${r.ncf==null?'—':fmtF(r.ncf)}</td><td class="num">\${r.dscr==null?'—':(r.hasDebt?r.dscr.toFixed(2)+'x':'N/A (No Debt)')}</td></tr>\`).join('')}
    </tbody></table></div></div>\`;
  } else if(activeTab==='compliance'){
    const stateStds = DATA.compliance.filter(c=>!c.stateScope || c.stateScope.includes(S.stateCode));
    const activeSubCount = (DATA.domains||[]).reduce((sum,d)=>sum+d.subCategories.filter(sub=>!sub.stateScope||sub.stateScope.includes(S.stateCode)).length,0);
    v.innerHTML = \`<div class="panel"><div class="panel-h"><span>\${M.jur.name} (\${M.jur.code}) Specialty Codes &amp; Enforcement Profile</span><span>\${M.jur.enforcementModel} · \${M.jur.stringencyTier}</span></div>
    <div class="grid3" style="margin-bottom:10px">
      <div><label>Building &amp; Energy</label><div><b>\${M.jur.buildingCodeFamily}</b><br><span style="color:var(--muted)">\${M.jur.energyCode} (Tier \${M.jur.energyRank}/5)</span></div></div>
      <div><label>Plumbing &amp; Accessibility</label><div><b>\${M.jur.plumbingCode}</b><br><span style="color:var(--muted)">\${M.jur.accessibilityCode}</span></div></div>
      <div><label>OSHA &amp; Stormwater</label><div><b>\${M.jur.oshaRegime}</b><br><span style="color:var(--muted)">\${M.jur.stormwaterAuthority}</span></div></div>
    </div>
    <div style="font-size:12px;color:var(--muted)"><b>Specialty Overlays:</b> \${(M.jur.specialtyCodes||[]).join(' · ')}</div></div>
    <div class="panel"><div class="panel-h"><span>15-Domain US Regulatory Compliance Library (\${activeSubCount} Active Sub-Categories in \${M.jur.code})</span><span>\${stateStds.length} Standards</span></div>
    <div class="twrap"><table><thead><tr><th>Domain / Sub-Category</th><th>Standard / Code</th><th>Authority</th><th>Scope &amp; Cross-State Reference</th></tr></thead><tbody>
    \${stateStds.map(c=>\`<tr><td><b>\${c.domainName}</b><br><span style="color:var(--muted);font-size:11px">\${c.subCategoryName||''}</span></td><td><b>\${c.code}</b></td><td>\${c.authority}</td><td style="white-space:normal;min-width:300px">\${c.scope}<br><span style="color:var(--muted);font-size:11px">Cross-Ref: \${c.crossRefNote||''}</span></td></tr>\`).join('')}
    </tbody></table></div></div>\`;
  } else {
    const detCF = M.stormCFS*3600*0.38;
    const irrigGal = S.irrigatedLandscapeSF*0.623*1.25;
    v.innerHTML = \`<div class="panel"><div class="panel-h">Engineering, Civil Stormwater, Trades & Financing Metrics</div>
    <div class="grid3">
      <div><p style="color:var(--muted);margin-bottom:6px">Civil, Stormwater & Irrigation</p>
        <div>Peak Runoff Flow: <b>\${M.stormCFS.toFixed(2)} CFS</b></div>
        <div>Detention Volume: <b>\${fmtN(detCF)} CF</b></div>
        <div>Weekly ET Irrigation: <b>\${fmtN(irrigGal)} Gal/Wk</b></div>
      </div>
      <div><p style="color:var(--muted);margin-bottom:6px">Structural & MEP Demand</p>
        <div>Occupant Load: <b>\${fmtN(M.occ)} Persons</b></div>
        <div>HVAC Cooling Plant: <b>\${fmtN(M.coolTons,1)} Tons</b></div>
        <div>Peak Electrical: <b>\${fmtN(M.peakKva,1)} kVA</b></div>
      </div>
      <div><p style="color:var(--muted);margin-bottom:6px">Capital Stack & Closeout</p>
        <div>Senior Principal Commitment: <b>\${fmtF(M.srLoan)}</b></div>
        <div>Mezzanine / Grant Commitment: <b>\${fmtF(M.mezzCommit)}</b></div>
        <div>Sponsor Equity Commitment: <b>\${fmtF(M.equityCommit)}</b></div>
        <div>Senior Origination Fee (closing use): <b>\${fmtF(M.origFee)}</b></div>
        <div>Fee Funded by Equity / Mezz / Senior: <b>\${fmtF(M.equityFee)} / \${fmtF(M.mezzFee)} / \${fmtF(M.seniorFee)}</b></div>
        <div>Senior Capitalized Interest: <b>\${fmtF(M.seniorCapInt)}</b></div>
        <div>Mezzanine Capitalized Interest: <b>\${fmtF(M.mezzCapInt)}</b></div>
        <div>Senior Ending Balance: <b>\${fmtF(M.seniorEndBal)}</b></div>
        <div>Mezzanine Ending Balance: <b>\${fmtF(M.mezzEndBal)}</b></div>
        <div>Construction Interest Total: <b>\${fmtF(M.intRes)}</b></div>
        <div>Annual CapEx Reserve: <b>\${fmtF(M.capexYr)}/yr</b></div>
      </div>
    </div></div>
    <div class="panel"><div class="panel-h">All Trades Master Matrix (Local Labor Adjusted: \${M.effLabor.toFixed(2)}x)</div>
    <div class="twrap"><table><thead><tr><th>Code</th><th>Trade</th><th>CSI</th><th class="num">Crew $/Hr</th><th class="num">Warranty</th></tr></thead><tbody>
    \${DATA.trades.map(t=>\`<tr><td>\${t.tradeCode}</td><td>\${t.tradeName}</td><td>\${t.csiLabel}</td><td class="num">\${fmtCents(t.baseCrewRateHr*M.effLabor)}/hr</td><td class="num">\${t.warrantyYears} yrs</td></tr>\`).join('')}
    </tbody></table></div></div>\`;
  }
  // Issues/Problems Found: The offline page did not warn when debt service coverage was below 1.0.
  // Fix/Solution Applied: Show the same non-blocking warning the app shows. The ratio is unchanged. (Batboy_Supreme)
  if (M.annDebt != null && M.annDebt > 0) {
    // Issues/Problems Found: The offline page worked out year 1 DSCR itself.
    // Fix/Solution Applied: Use the year1DSCR the engine now reports. (Batboy_Supreme)
    var year1Cover = M.y1DSCR;
    var lowYear1 = year1Cover < 1;
    var lowYear2 = M.y2DSCR != null && M.y2DSCR < 1;
    if (lowYear1 || lowYear2) {
      v.innerHTML = '<div role="status" style="margin-bottom:12px;padding:10px 12px;border:1px solid #f59e0b;border-radius:8px;background:#fffbeb;color:#92400e;font-size:12px">Debt service coverage is below 1.0'
        + (lowYear1 ? ' (year 1 ' + year1Cover.toFixed(2) + 'x)' : '')
        + (lowYear2 ? ' (year 2 ' + M.y2DSCR.toFixed(2) + 'x)' : '')
        + '.</div>' + v.innerHTML;
    }
  }
}
render();
</script>
</body>
</html>`;
  return html.replace('/*__MERIDIAN_ENGINE__*/', getEngineIife().replace(/<\/script/gi, '<\\/script'));

}

function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
