import { test } from 'node:test';
import assert from 'node:assert/strict';
import { searchErrors } from './core.js';

test('mascara dados pessoais', () => {
  const out = JSON.stringify([...searchErrors('qa'), ...searchErrors('stage')]);
  assert.ok(!out.includes('123.456.789-09') && !out.includes('joao@'));
});

test('bloqueia produção', () => {
  assert.throws(() => searchErrors('prod'), /bloqueado/);
});
