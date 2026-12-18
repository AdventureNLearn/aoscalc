import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createInitialProjectState } from '../data/archetypes';
import { DscrWarning } from '../components/DscrWarning';
import { TradesTab } from '../components/tabs/TradesTab';
import { calculateProjectModel, formatCurrencyCents } from './calculator';
import { generateStandaloneHtml } from './standaloneExporter';

function exportDashboard(state: ReturnType<typeof createInitialProjectState>, tab = 'dashboard') {
  const html = generateStandaloneHtml(state);
  const nodes: Record<string, { innerHTML: string; value: string }> = {};
  const el = (id: string) => (nodes[id] ??= { innerHTML: '', value: '' });
  const ctx: Record<string, unknown> = {
    document: { getElementById: (id: string) => el(id), documentElement: { dataset: { theme: 'dark' } }, createElement: () => ({ click() {} }) },
    window: { print() {} },
    URL: { createObjectURL() { return ''; } },
    Blob: class {},
    console,
  };
  vm.createContext(ctx);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)![1];
  vm.runInContext(script + '\nactiveTab=' + JSON.stringify(tab) + ';render();', ctx);
  return nodes.view?.innerHTML || '';
}

test('year1DSCR is computed in the engine from year 1 NOI and annual permanent debt service', () => {
  const state = createInitialProjectState();
  const model = calculateProjectModel(state);
  assert.ok(model.annualPermanentDebtService != null && model.annualPermanentDebtService > 0);
  assert.equal(model.year1DSCR, model.year1Summary.noi / model.annualPermanentDebtService);
  assert.equal(model.year1DSCR, 54657641.38 / 54483704.4);

  const invalidAmortization = calculateProjectModel({ ...state, permAmortYrs: 0 });
  assert.equal(invalidAmortization.annualPermanentDebtService, null);
  assert.equal(invalidAmortization.year1DSCR, null);
  assert.equal(invalidAmortization.year2DSCR, null);

  const noDebt = calculateProjectModel({ ...state, seniorDebtPct: 0, mezzOrGrantPct: 0 });
  assert.equal(noDebt.annualPermanentDebtService, 0);
  assert.equal(noDebt.year1DSCR, 0);
  assert.equal(noDebt.year2DSCR, 0);
});

test('the DSCR warning reads year1DSCR from the model instead of calculating it', () => {
  const model = calculateProjectModel(createInitialProjectState());
  const html = renderToStaticMarkup(React.createElement(DscrWarning, { model: { ...model, year1DSCR: 0.5 } }));
  assert.ok(html.includes('year 1 0.50x'));
  const none = renderToStaticMarkup(React.createElement(DscrWarning, { model }));
  assert.equal(none, '');
});

test('the offline export warning uses the engine year 1 DSCR', () => {
  const state = { ...createInitialProjectState(), permRatePct: 12 };
  const model = calculateProjectModel(state);
  assert.ok(model.year1DSCR != null && model.year1DSCR < 1);
  const html = exportDashboard(state);
  assert.ok(html.includes('(year 1 ' + model.year1DSCR.toFixed(2) + 'x)'));
});

test('hourly crew rates show cents in the trades screen and the offline export', () => {
  const state = createInitialProjectState();
  const model = calculateProjectModel(state);
  const rate = model.tradeBreakdowns[0].adjustedCrewRateHr;
  assert.notEqual(Math.round(rate * 100) % 100, 0, 'sample rate has cents');
  const html = renderToStaticMarkup(React.createElement(TradesTab, { state, model, roleFilter: 'ALL', onUpdateState: () => {} }));
  assert.ok(html.includes(formatCurrencyCents(rate)));
  assert.match(formatCurrencyCents(rate), /^\$\d{1,3}(,\d{3})*\.\d{2}$/);
  assert.equal(formatCurrencyCents(1234.5), '$1,234.50');
  assert.equal(formatCurrencyCents(-87.456), '-$87.46');
  const exported = exportDashboard(state, 'trades');
  assert.ok(exported.includes(formatCurrencyCents(rate) + '/hr'));
});
