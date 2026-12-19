import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createInitialProjectState } from '../data/archetypes';
import { NumericField } from '../components/NumericField';
import { FinancingTab } from '../components/tabs/FinancingTab';
import { calculateProjectModel } from './calculator';
import { collectInputErrors } from './validateProject';

type AnyElement = React.ReactElement<Record<string, unknown>>;

function collectNumericFields(node: unknown, found: Map<string, Record<string, unknown>>) {
  if (Array.isArray(node)) {
    for (const child of node) collectNumericFields(child, found);
    return;
  }
  if (!React.isValidElement(node)) return;
  const element = node as AnyElement;
  if (element.type === NumericField) found.set(String(element.props.id), element.props);
  collectNumericFields(element.props.children, found);
}

function financingFields(fundingMode: 'PRIVATE_LOAN' | 'PUBLIC_BOND') {
  const state = { ...createInitialProjectState(), fundingMode };
  const model = calculateProjectModel(state);
  const updates: Array<[string, unknown]> = [];
  const tree = FinancingTab({ state, model, onUpdateState: (key, value) => { updates.push([key, value]); } });
  const found = new Map<string, Record<string, unknown>>();
  collectNumericFields(tree, found);
  return { state, model, found, updates };
}

const EXPECTED: Array<[string, string, number | undefined, number | undefined]> = [
  ['fin-land', 'landCost', 0, undefined],
  ['fin-ffe', 'ffeCost', 0, undefined],
  ['fin-res', 'operatingReserve', 0, undefined],
  ['fin-sr-ltc', 'seniorDebtPct', 0, 95],
  ['fin-sr-rate', 'seniorRatePct', 0, 25],
  ['fin-mezz', 'mezzOrGrantPct', 0, 100],
  ['fin-months', 'constMonths', 3, 72],
  ['fin-perm-rate', 'permRatePct', 0, 20],
  ['fin-amort', 'permAmortYrs', undefined, undefined],
  ['fin-sale-cost', 'exitSaleCostPct', 0, 15],
  ['fin-senior-fee', 'seniorOriginationFeePct', 0, 20],
  ['fin-mezz-fee', 'mezzOriginationFeePct', 0, 20],
];

test('financing inputs use NumericField with the validation ranges and commit values unchanged', () => {
  const { found, updates } = financingFields('PRIVATE_LOAN');
  for (const [id, key, min, max] of EXPECTED) {
    const props = found.get(id);
    assert.ok(props, id + ' should be a NumericField');
    assert.equal(props.min, min, id + ' min');
    assert.equal(props.max, max, id + ' max');
    (props.onCommit as (value: number) => void)(12.5);
    assert.deepEqual(updates.at(-1), [key, 12.5], id + ' commits the typed value without clamping');
  }
  const bond = financingFields('PUBLIC_BOND').found.get('fin-bond-issuance');
  assert.ok(bond);
  assert.equal(bond.min, 0);
  assert.equal(bond.max, 20);
});

test('the financing screen has no plain number inputs left', () => {
  for (const fundingMode of ['PRIVATE_LOAN', 'PUBLIC_BOND'] as const) {
    const state = { ...createInitialProjectState(), fundingMode };
    const model = calculateProjectModel(state);
    const html = renderToStaticMarkup(React.createElement(FinancingTab, { state, model, onUpdateState: () => {} }));
    assert.equal(html.includes('type="number"'), false);
  }
});

test('field ranges match the engine validation boundaries', () => {
  const base = createInitialProjectState();
  const cases: Array<[keyof typeof base, number, number]> = [
    ['seniorDebtPct', 95, 95.5],
    ['mezzOrGrantPct', 25, 100.5],
    ['constMonths', 72, 73],
    ['permRatePct', 20, 20.5],
    ['seniorRatePct', 25, 25.5],
    ['exitSaleCostPct', 15, 15.5],
  ];
  for (const [key, ok, bad] of cases) {
    const fine = collectInputErrors({ ...base, mezzOrGrantPct: key === 'seniorDebtPct' ? 0 : base.mezzOrGrantPct, [key]: ok });
    const out = collectInputErrors({ ...base, mezzOrGrantPct: key === 'seniorDebtPct' ? 0 : base.mezzOrGrantPct, [key]: bad });
    assert.equal(fine.fieldErrors[key as string], undefined, key + ' at ' + ok);
    assert.ok(out.fieldErrors[key as string], key + ' at ' + bad);
  }
});

test('an invalid amortization typed in the financing screen still reaches validation and blocks the calculation', () => {
  const { state, found, updates } = financingFields('PRIVATE_LOAN');
  const amort = found.get('fin-amort');
  assert.ok(amort);
  (amort.onCommit as (value: number) => void)(0);
  assert.deepEqual(updates.at(-1), ['permAmortYrs', 0]);
  const model = calculateProjectModel({ ...state, permAmortYrs: 0 });
  assert.equal(model.calculationBlocked, true);
  assert.equal(model.fieldErrors.permAmortYrs, 'Amortization must be greater than 0.');
  assert.equal(model.annualPermanentDebtService, null);
});
