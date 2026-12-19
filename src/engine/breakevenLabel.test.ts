import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createBlankProjectState, createInitialProjectState } from '../data/archetypes';
import { ProjectionTab } from '../components/tabs/ProjectionTab';
import { calculateProjectModel } from './calculator';

const noop = () => {};

function renderProjection(state: ReturnType<typeof createInitialProjectState>) {
  const model = calculateProjectModel(state);
  const html = renderToStaticMarkup(React.createElement(ProjectionTab, { state, model, onUpdateState: noop }));
  return { model, html };
}

test('projection card labels breakeven as cumulative and says when it is not reached by month 24', () => {
  const { model, html } = renderProjection(createInitialProjectState());
  assert.equal(model.breakevenMonth, null);
  assert.ok(html.includes('Cumulative Breakeven / Exit Value (net of sale cost)'));
  assert.ok(html.includes('Not reached by M24'));
  assert.equal(html.includes('Post-M24'), false);
  assert.ok(html.includes('cumulative net cash flow reaches zero or better'));
});

test('projection card shows the cumulative breakeven month when the project recovers within 24 months', () => {
  const state = createBlankProjectState('TX');
  state.useTypes[0] = {
    ...state.useTypes[0],
    active: true,
    type: 'Commercial_Office',
    gsf: 50000,
    m1OccPct: 15,
    monthlyAbsorptionPct: 7,
    stabilizedOccPct: 95,
    customRevRateSF: 55,
    customOpExSF: 8,
  };
  state.seniorDebtPct = 25;
  state.mezzOrGrantPct = 0;
  state.landCost = 500000;
  state.constMonths = 12;
  const { model, html } = renderProjection(state);
  assert.ok(model.breakevenMonth != null);
  assert.ok(html.includes('Month ' + model.breakevenMonth));
  assert.equal(html.includes('Not reached by M24'), false);
});
