import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createBlankProjectState } from '../data/archetypes';
import { ConstructionCloseoutTab } from '../components/tabs/ConstructionCloseoutTab';
import { ComplianceTab } from '../components/tabs/ComplianceTab';
import { DashboardTab } from '../components/tabs/DashboardTab';
import { DesignBlueprintsTab } from '../components/tabs/DesignBlueprintsTab';
import { EngineeringTab } from '../components/tabs/EngineeringTab';
import { EstimatingTab } from '../components/tabs/EstimatingTab';
import { FinancingTab } from '../components/tabs/FinancingTab';
import { IntakeTab } from '../components/tabs/IntakeTab';
import { buildProjectionCsv, ProjectionTab } from '../components/tabs/ProjectionTab';
import { TradesTab } from '../components/tabs/TradesTab';
import { calculateProjectModel } from './calculator';
import { generateStandaloneHtml } from './standaloneExporter';

const CURRENCY = /\$\s?\d/;

function blockedOffice() {
  const state = createBlankProjectState('TX');
  state.useTypes[0] = { ...state.useTypes[0], active: true, type: 'Commercial_Office', gsf: 20000 };
  state.landCost = Number.NaN;
  return { state, model: calculateProjectModel(state) };
}

function renderExport(state: ReturnType<typeof createBlankProjectState>, tab = 'dashboard') {
  const html = generateStandaloneHtml(state);
  const nodes: Record<string, { innerHTML: string; value: string }> = {};
  const el = (id: string) => {
    if (!nodes[id]) nodes[id] = { innerHTML: '', value: '' };
    return nodes[id];
  };
  const ctx: Record<string, unknown> = {
    document: {
      getElementById: (id: string) => el(id),
      documentElement: { dataset: { theme: 'dark' } },
      createElement: () => ({ click() {} }),
    },
    window: { print() {} },
    URL: { createObjectURL() { return ''; } },
    Blob: class {},
    console,
    activeTab: tab,
  };
  vm.createContext(ctx);
  const script = html.match(/<script>([\s\S]*?)<\/script>/)![1];
  vm.runInContext(`${script}\nactiveTab=${JSON.stringify(tab)};render();`, ctx);
  return `${nodes.view?.innerHTML || ''} ${nodes.kpiStrip?.innerHTML || ''}`;
}

test('a blocked project does not download a projection CSV', () => {
  const { state, model } = blockedOffice();
  assert.equal(model.calculationBlocked, true);
  assert.equal(buildProjectionCsv(model), null);
  const html = renderToStaticMarkup(
    React.createElement(ProjectionTab, {
      state,
      model,
      onUpdateState: () => {},
    })
  );
  assert.match(html, /disabled/);
  assert.match(html, /Land cost must be a number/);
  assert.equal(CURRENCY.test(html), false);
});

test('a blocked project shows a dash for the trade crew rate', () => {
  const { state, model } = blockedOffice();
  const html = renderToStaticMarkup(
    React.createElement(TradesTab, {
      state,
      model,
      roleFilter: 'ALL',
      onUpdateState: () => {},
    })
  );
  assert.match(html, /—/);
  assert.equal(CURRENCY.test(html), false);
  const open = createBlankProjectState('TX');
  open.useTypes[0] = { ...open.useTypes[0], active: true, type: 'Commercial_Office', gsf: 20000 };
  const openModel = calculateProjectModel(open);
  const openHtml = renderToStaticMarkup(
    React.createElement(TradesTab, {
      state: open,
      model: openModel,
      roleFilter: 'ALL',
      onUpdateState: () => {},
    })
  );
  assert.match(openHtml, /\$\d/);
});

test('an empty use-type list does not crash the program screen', () => {
  const state = createBlankProjectState('TX');
  state.useTypes = [];
  const model = calculateProjectModel(state);
  const html = renderToStaticMarkup(
    React.createElement(IntakeTab, {
      state,
      model,
      onUpdateState: () => {},
      onUpdateSlot: () => {},
      onApplyLocalPreset: () => {},
      onClearLocalJurisdiction: () => {},
      onClearSlots: () => {},
      onClearAll: () => {},
    })
  );
  assert.match(html, /No use types are on this project/);
});

test('blocked screens and the export show no currency on any tab', () => {
  const { state, model } = blockedOffice();
  const noop = () => {};
  const screens: Array<[string, string]> = [
    ['dashboard', renderToStaticMarkup(React.createElement(DashboardTab, { state, model, onNavigateTab: noop }))],
    [
      'intake',
      renderToStaticMarkup(
        React.createElement(IntakeTab, {
          state,
          model,
          onUpdateState: noop,
          onUpdateSlot: noop,
          onApplyLocalPreset: noop,
          onClearLocalJurisdiction: noop,
          onClearSlots: noop,
          onClearAll: noop,
        })
      ),
    ],
    ['design', renderToStaticMarkup(React.createElement(DesignBlueprintsTab, { state, model, onUpdateState: noop }))],
    ['engineering', renderToStaticMarkup(React.createElement(EngineeringTab, { state, model, onUpdateState: noop }))],
    [
      'estimating',
      renderToStaticMarkup(
        React.createElement(EstimatingTab, { state, model, roleFilter: 'ALL', onUpdateState: noop })
      ),
    ],
    [
      'trades',
      renderToStaticMarkup(React.createElement(TradesTab, { state, model, roleFilter: 'ALL', onUpdateState: noop })),
    ],
    ['financing', renderToStaticMarkup(React.createElement(FinancingTab, { state, model, onUpdateState: noop }))],
    [
      'construction',
      renderToStaticMarkup(React.createElement(ConstructionCloseoutTab, { state, model, onUpdateState: noop })),
    ],
    ['projection', renderToStaticMarkup(React.createElement(ProjectionTab, { state, model, onUpdateState: noop }))],
    [
      'compliance',
      renderToStaticMarkup(
        React.createElement(ComplianceTab, { state, model, roleFilter: 'ALL', onUpdateState: noop })
      ),
    ],
  ];
  for (const [name, html] of screens) {
    const stripped =
      name === 'compliance'
        ? html.replaceAll('&gt;=$50,000', '').replaceAll('&gt;=$50k', '')
        : html;
    assert.equal(CURRENCY.test(stripped), false, name);
  }
  for (const tab of [
    'dashboard',
    'intake',
    'design',
    'engineering',
    'estimating',
    'trades',
    'financing',
    'construction',
    'projection',
    'compliance',
  ]) {
    const shown = renderExport(state, tab);
    assert.match(shown, /not priced/i, tab);
    assert.equal(CURRENCY.test(shown), false, tab);
  }
});

test('the export warns when debt service coverage is below 1.0', () => {
  const state = createBlankProjectState('TX');
  state.useTypes[0] = { ...state.useTypes[0], active: true, type: 'Commercial_Office', gsf: 80000 };
  state.landCost = 1_000_000;
  const model = calculateProjectModel(state);
  assert.equal(model.calculationBlocked, false);
  assert.ok(model.year2DSCR != null && model.year2DSCR < 1);
  const shown = renderExport(state, 'dashboard');
  assert.match(shown, /Debt service coverage is below 1.0/);
  assert.match(shown, /year 2/);
});
