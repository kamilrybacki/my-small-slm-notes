import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(JSON.parse(readFileSync(join(ROOT, 'schema', 'model.schema.json'), 'utf8')));

const base = {
  name: 'X', params: 1, license: 'mit', context_len: 512, modality: 'text',
  release_date: '2026-01-01', url: 'https://huggingface.co/x/x', quick_facts: ['a'], quant_available: false,
};

test('schema: kind is optional and existing entries stay valid', () => {
  assert.ok(validate(base));
});
test('schema: decision with role is valid', () => {
  assert.ok(validate({ ...base, kind: 'decision', decision_role: 'guard' }));
});
test('schema: decision_role without kind=decision is rejected', () => {
  assert.ok(!validate({ ...base, decision_role: 'guard' }));
  assert.ok(!validate({ ...base, kind: 'slm', decision_role: 'guard' }));
});
test('schema: unknown kind/role rejected', () => {
  assert.ok(!validate({ ...base, kind: 'other' }));
  assert.ok(!validate({ ...base, kind: 'decision', decision_role: 'oracle' }));
});
