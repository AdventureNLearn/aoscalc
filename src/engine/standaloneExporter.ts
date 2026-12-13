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

  return `<!DOCTYPE html>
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
function calc(){
  const jur = DATA.jurisdictions[S.stateCode] || DATA.jurisdictions.TX;
  const cciMult = 1 + (Math.min(60, Math.max(-35, Number(S.localCciAdjPct)||0))/100);
  const effCci = jur.cci * cciMult;
  const effLabor = jur.labor * cciMult;
  const effTax = Math.max(0, jur.tax + (Number(S.localTaxAddPct)||0));
  const loc = effCci*0.58 + effLabor*0.42;
  const cityClean = String(S.cityName||'').trim();
  const countyClean = String(S.countyName||'').trim();
  const locLbl = cityClean && countyClean ? \`\${cityClean} (\${countyClean}), \${S.stateCode}\` : cityClean ? \`\${cityClean}, \${S.stateCode}\` : countyClean ? \`\${countyClean}, \${S.stateCode}\` : S.stateCode;
  const csi = {}; DATA.csiMeta.forEach(d=>csi[d.key]=0);
  let gsf=0,nsf=0,bldg=0,civil=0,occ=0,coolTons=0,peakKva=0;
  const slots = S.useTypes.filter(u=>u.active && Number(u.gsf)>0).map(u=>{
    const a = DATA.archetypes[u.type] || DATA.archetypes.Commercial_Office;
    const g = Number(u.gsf)||0; const n = g*a.efficiencyRatio;
    const base = Number(u.customCostSF)>0?Number(u.customCostSF):a.baseCostSF;
    const adj = base*loc; const dc = g*adj;
    const disp = (u.customLabel && String(u.customLabel).trim()) ? String(u.customLabel).trim() : a.label;
    const units = (g>0 && a.sfPerProgramUnit>0) ? Math.round(g/a.sfPerProgramUnit) : 0;
    gsf+=g; nsf+=n; if(a.isCivilInfrastructure) civil+=g; else bldg+=g;
    occ+=Math.ceil(g/Math.max(1,a.occupantLoadFactor));
    if(a.coolingSfPerTon>0) coolTons += g/a.coolingSfPerTon;
    peakKva += (g*(a.electricalWattsPerSF||12)*0.8)/1000;
    const wt = Object.values(a.weights).reduce((x,y)=>x+y,0)||100;
    DATA.csiMeta.forEach(d=>{ csi[d.key]+= dc*((a.weights[d.key]||0)/wt)*(S.csiUserMultipliers[d.key]??1); });
    return {
      ...u, a, g, n, adj, dc, disp, units,
      rev: Number(u.customRevRateSF)>0?Number(u.customRevRateSF):a.defaultRevPerSFAnnual,
      opexRate: Number(u.customOpExSF)>0?Number(u.customOpExSF):a.defaultOpExPerSFAnnual,
      maintRate: Number(u.customMaintSF)>0?Number(u.customMaintSF):a.maintenanceSFAnnual
    };
  });
  const basisMode = S.markupBasisMode || 'STANDARD_COMMERCIAL';
  const direct = Object.values(csi).reduce((x,y)=>x+y,0);
  const gcCond = direct*(S.gcConditionsPct/100);
  const gcFee = (direct+gcCond)*(S.gcFeePct/100);
  const ins = (direct+gcCond+gcFee)*(S.insuranceBondPct/100);
  const tax = S.fundingMode==='PUBLIC_BOND'?0:direct*0.48*(effTax/100);
  const burdenedSub = direct+gcCond+gcFee+ins+tax;
  const contBase = basisMode==='STANDARD_COMMERCIAL'?burdenedSub:direct;
  const designC = contBase*(S.designContingencyPct/100);
  const constC = contBase*(S.constContingencyPct/100);
  const ownerC = contBase*(S.ownerContingencyPct/100);
  const escC = contBase*(S.escalationPct/100);
  const ownerRes = basisMode==='STANDARD_COMMERCIAL'?ownerC:0;
  const hard = basisMode==='STANDARD_COMMERCIAL'? burdenedSub+designC+constC+escC : burdenedSub+designC+constC+ownerC+escC;
  const soft = hard*((S.aeFeePct+S.permitsInspectionPct+S.developerFeePct)/100);
  const preFin = Number(S.landCost)+hard+ownerRes+soft+Number(S.ffeCost)+Number(S.operatingReserve);
  const srLoan = preFin*(S.seniorDebtPct/100);
  const srRate = S.fundingMode==='PUBLIC_BOND'?Math.max(2.8,S.seniorRatePct-2.1):S.seniorRatePct;
  const intRes = srLoan*0.56*(srRate/100)*(S.constMonths/12);
  const orig = srLoan*(S.originationFeePct/100);
  const tdc = preFin+intRes+orig;
  const pRate = (S.fundingMode==='PUBLIC_BOND'?Math.max(3.1,S.permRatePct-1.75):S.permRatePct)/100/12;
  const nM = (S.permAmortYrs||30)*12;
  const mDebt = srLoan>0&&pRate>0 ? srLoan*(pRate*Math.pow(1+pRate,nM))/(Math.pow(1+pRate,nM)-1) : 0;
  const capexYr = DATA.capex.reduce((s,c)=>s+(hard*(c.shareOfHardCostPct/100))/c.usefulLifeYears,0);
  const m24=[]; let cum=0;
  for(let m=1;m<=24;m++){
    const y2=m>12; const rE=y2?1+S.yr2RevEscPct/100:1; const oE=y2?1+S.yr2OpExEscPct/100:1;
    const wM=m>S.warrantyMonths?1+S.postWarrantyStepPct/100:1;
    let egi=0,op=0,mt=0,wOcc=0;
    slots.forEach(s=>{
      const oc=Math.min(s.stabilizedOccPct, s.m1OccPct+(m-1)*s.monthlyAbsorptionPct);
      wOcc+=oc*s.g;
      egi+=((s.n*s.rev)/12)*rE*(oc/100);
      op+=((s.g*s.opexRate)/12)*(0.65+0.35*(oc/100))*oE*effCci;
      mt+=((s.g*s.maintRate)/12)*wM*oE*effLabor;
    });
    const noi=egi-op-mt-(capexYr/12); const ncf=noi-mDebt; cum+=ncf;
    const hasDebt = mDebt > 0;
    const dscr = hasDebt ? noi/mDebt : 0;
    m24.push({m, occ:gsf>0?wOcc/gsf:0, egi, op, mt, cx:capexYr/12, noi, debt:mDebt, ncf, cum, hasDebt, dscr});
  }
  const y1NOI=m24.slice(0,12).reduce((s,r)=>s+r.noi,0);
  const y2NOI=m24.slice(12,24).reduce((s,r)=>s+r.noi,0);
  const runoffC = 0.15+0.75*(S.imperviousPct/100);
  const stormCFS = runoffC*S.designRainfallInHr*(S.lotAreaSF/43560);
  const totalBldgGSF = bldg;
  const footprint = totalBldgGSF > 0 && S.storiesAbove > 0 ? totalBldgGSF / S.storiesAbove : 0;
  const belowGradeExcavationCY = (totalBldgGSF > 0 && Number(S.storiesBelow) > 0) ? (footprint * Number(S.storiesBelow) * 12 * 1.15) / 27 : 0;
  const awardedBids = (S.bids || []).filter(b => b.awarded);
  const awardedBidsTotal = awardedBids.reduce((sum, b) => sum + (Number(b.baseBid||0) + Number(b.alternates||0) + Number(b.exclusionsAdj||0)), 0);
  const awardedTradesBudgetTotal = awardedBids.reduce((sum, b) => {
    const t = DATA.trades.find(tr => tr.tradeCode === b.tradeCode);
    const tBudget = t ? t.csiKeys.reduce((s, k) => s + (csi[k]||0), 0) : 0;
    return sum + tBudget;
  }, 0);
  const awardedBidsVariance = awardedBidsTotal - awardedTradesBudgetTotal;
  return {jur,effCci,effLabor,effTax,locLbl,loc,csi,slots,gsf,nsf,bldg,civil,occ,coolTons,peakKva,direct,hard,soft,srLoan,intRes,tdc,mDebt,capexYr,m24,y1NOI,y2NOI,stormCFS,belowGradeExcavationCY,awardedBidsTotal,awardedBidsVariance,basisMode,ownerRes};
}
function render(){
  const M = calc();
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
      <b>Active Assumptions &amp; Disclaimer:</b> Jurisdiction: \${esc(M.jur.name)} (\${esc(S.stateCode)}) · Markup Basis: \${M.basisMode==='STANDARD_COMMERCIAL'?'Standard Commercial (Burdened Basis + Separate Owner Reserve)':'Simple Direct-Trade Basis'} · Blended Location Factor: \${M.loc.toFixed(3)}x · Funding Mode: \${S.fundingMode==='PUBLIC_BOND'?'Public Bond / Grant (Tax-Exempt Sales Tax)':'Commercial Debt &amp; Equity'}. Note: Construction interest is calculated as simple monthly accrual on end-of-month cumulative debt balances. <i>Editable Baseline Benchmarks / Conceptual ROM — Not for Permit, Construction, or Binding Bids.</i>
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
  } else if(activeTab==='projection'){
    v.innerHTML = \`<div class="panel"><div class="panel-h"><span>2-Year (24-Month) Operations, Maintenance &amp; Financial Projection</span><span>2-Yr NOI: \${fmtF(M.y1NOI+M.y2NOI)}</span></div>
    <div class="twrap"><table><thead><tr><th>Mo</th><th class="num">Occ %</th><th class="num">Effective Rev</th><th class="num">OpEx</th><th class="num">Maintenance</th><th class="num">CapEx Res</th><th class="num">NOI</th><th class="num">Debt Svc</th><th class="num">Net Cash Flow</th><th class="num">DSCR</th></tr></thead><tbody>
    \${M.m24.map(r=>\`<tr><td>M\${r.m}</td><td class="num">\${r.occ.toFixed(1)}%</td><td class="num">\${fmtF(r.egi)}</td><td class="num">\${fmtF(r.op)}</td><td class="num">\${fmtF(r.mt)}</td><td class="num">\${fmtF(r.cx)}</td><td class="num"><b>\${fmtF(r.noi)}</b></td><td class="num">\${fmtF(r.debt)}</td><td class="num">\${fmtF(r.ncf)}</td><td class="num">\${r.hasDebt?r.dscr.toFixed(2)+'x':'N/A (No Debt)'}</td></tr>\`).join('')}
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
        <div>Senior Debt / Bond: <b>\${fmtF(M.srLoan)}</b></div>
        <div>Construction Interest: <b>\${fmtF(M.intRes)}</b></div>
        <div>Annual CapEx Reserve: <b>\${fmtF(M.capexYr)}/yr</b></div>
      </div>
    </div></div>
    <div class="panel"><div class="panel-h">All Trades Master Matrix (Local Labor Adjusted: \${M.effLabor.toFixed(2)}x)</div>
    <div class="twrap"><table><thead><tr><th>Code</th><th>Trade</th><th>CSI</th><th class="num">Crew $/Hr</th><th class="num">Warranty</th></tr></thead><tbody>
    \${DATA.trades.map(t=>\`<tr><td>\${t.tradeCode}</td><td>\${t.tradeName}</td><td>\${t.csiLabel}</td><td class="num">\${fmtF(t.baseCrewRateHr*M.effLabor)}/hr</td><td class="num">\${t.warrantyYears} yrs</td></tr>\`).join('')}
    </tbody></table></div></div>\`;
  }
}
render();
</script>
</body>
</html>`;
}

function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
