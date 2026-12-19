import assert from 'node:assert/strict';
import test from 'node:test';
import { loadModule, shouldLoadCalculatorEngine } from '../moduleLoading';

test('the calculator engine loads once and is not imported again on later tab changes', () => {
  assert.equal(shouldLoadCalculatorEngine('landing', false), false);
  assert.equal(shouldLoadCalculatorEngine('dashboard', false), true);
  assert.equal(shouldLoadCalculatorEngine('financing', true), false);
  assert.equal(shouldLoadCalculatorEngine('projection', true), false);
});

test('a failed engine load leaves the engine unloaded so the next tab change retries', async () => {
  let loaded: string | null = null;
  let errors = 0;
  await loadModule(() => Promise.reject(new Error('chunk failed')), (mod: string) => { loaded = mod; }, () => { errors += 1; });
  assert.equal(loaded, null);
  assert.equal(errors, 1);
  assert.equal(shouldLoadCalculatorEngine('financing', loaded != null), true);
  await loadModule(() => Promise.resolve('engine'), (mod: string) => { loaded = mod; }, () => { errors += 1; });
  assert.equal(loaded, 'engine');
  assert.equal(errors, 1);
  assert.equal(shouldLoadCalculatorEngine('financing', loaded != null), false);
});

test('a cancelled load runs neither the success nor the failure callback', async () => {
  let calls = 0;
  await loadModule(() => Promise.resolve('engine'), () => { calls += 1; }, () => { calls += 1; }, () => true);
  await loadModule(() => Promise.reject(new Error('x')), () => { calls += 1; }, () => { calls += 1; }, () => true);
  assert.equal(calls, 0);
});

test('an error inside the export step after a successful import shows the failure notice', async () => {
  let notice = '';
  await loadModule(
    () => Promise.resolve({ generate: () => { throw new Error('bad state'); } }),
    (mod) => { mod.generate(); notice = 'Downloaded'; },
    () => { notice = 'Standalone export could not be loaded.'; }
  );
  assert.equal(notice, 'Standalone export could not be loaded.');
});
