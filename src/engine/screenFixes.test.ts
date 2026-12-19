import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { createInitialProjectState } from '../data/archetypes';
import { evaluateNumericInput } from '../components/NumericField';
import { FinancingTab } from '../components/tabs/FinancingTab';
import { calculateProjectModel } from './calculator';

test('NumericField does not commit values outside its range and explains why', () => {
  assert.deepEqual(evaluateNumericInput('16', { exclusiveMin: 0, max: 15 }), { ok: false, message: 'Must be at most 15.' });
  assert.deepEqual(evaluateNumericInput('0', { exclusiveMin: 0, max: 15 }), { ok: false, message: 'Must be greater than 0.' });
  assert.deepEqual(evaluateNumericInput('-1', { min: 0, max: 30 }), { ok: false, message: 'Must be at least 0.' });
  assert.deepEqual(evaluateNumericInput('31', { min: 0, max: 30 }), { ok: false, message: 'Must be at most 30.' });
  assert.equal(evaluateNumericInput('', { min: 0 }).ok, false);
  assert.equal(evaluateNumericInput('abc', { min: 0 }).ok, false);
});

test('NumericField commits in-range values, including the exact boundaries', () => {
  assert.deepEqual(evaluateNumericInput('15', { exclusiveMin: 0, max: 15 }), { ok: true, value: 15 });
  assert.deepEqual(evaluateNumericInput('0.1', { exclusiveMin: 0, max: 15 }), { ok: true, value: 0.1 });
  assert.deepEqual(evaluateNumericInput('0', { min: 0, max: 30 }), { ok: true, value: 0 });
  assert.deepEqual(evaluateNumericInput('30', { min: 0, max: 30 }), { ok: true, value: 30 });
  assert.deepEqual(evaluateNumericInput('7.25', {}), { ok: true, value: 7.25 });
});

type Props = Record<string, unknown>;
function findById(node: unknown, id: string): Props | undefined {
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = findById(child, id);
      if (hit) return hit;
    }
    return undefined;
  }
  if (!React.isValidElement(node)) return undefined;
  const props = (node as React.ReactElement<Props>).props;
  if (props.id === id) return props;
  return findById(props.children, id);
}

// Types a value into a financing field, whether it is a plain input or a NumericField.
function typeInto(props: Props, raw: string) {
  if (typeof props.onChange === 'function') {
    (props.onChange as (e: { target: { value: string } }) => void)({ target: { value: raw } });
    return;
  }
  const result = evaluateNumericInput(raw, props as { min?: number; max?: number; exclusiveMin?: number });
  if (result.ok) (props.onCommit as (value: number) => void)(result.value);
}

test('an invalid amortization typed on the financing screen is kept for validation instead of becoming 30 years', () => {
  const state = createInitialProjectState();
  const model = calculateProjectModel(state);
  const updates: Array<[string, unknown]> = [];
  const tree = FinancingTab({ state, model, onUpdateState: (key, value) => { updates.push([key, value]); } });
  const amort = findById(tree, 'fin-amort');
  assert.ok(amort);
  for (const [raw, expected] of [['0', 0], ['-5', -5], ['60', 60], ['25', 25]] as const) {
    typeInto(amort, raw);
    assert.deepEqual(updates.at(-1), ['permAmortYrs', expected], 'typed ' + raw);
  }
  const zero = calculateProjectModel({ ...state, permAmortYrs: 0 });
  assert.equal(zero.calculationBlocked, true);
  assert.equal(zero.fieldErrors.permAmortYrs, 'Amortization must be greater than 0.');
  assert.equal(zero.annualPermanentDebtService, null);
  const negative = calculateProjectModel({ ...state, permAmortYrs: -5 });
  assert.equal(negative.calculationBlocked, true);
  const tooLong = calculateProjectModel({ ...state, permAmortYrs: 60 });
  assert.equal(tooLong.fieldErrors.permAmortYrs, 'Amortization must be between 1 and 50 years.');
});
