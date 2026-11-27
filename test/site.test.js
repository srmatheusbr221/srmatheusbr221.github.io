import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');

test('every local file referenced by index.html exists', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)]
    .map((m) => m[1])
    .filter((u) => !u.startsWith('http') && !u.startsWith('//') && u !== './');
  assert.ok(refs.length >= 3, 'expected css, js and favicon references');
  for (const ref of refs) assert.ok(existsSync(resolve(root, ref)), `missing ${ref}`);
});

test('every in-page anchor has a target', () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(m[1]), `no element with id="${m[1]}"`);
});

test('relative imports in main.js resolve', () => {
  const js = readFileSync(resolve(root, 'js/main.js'), 'utf8');
  for (const m of js.matchAll(/from '(\.[^']+)'/g)) assert.ok(existsSync(resolve(root, 'js', m[1])), `missing ${m[1]}`);
});

test('the bundled brdocs copy works', async () => {
  const { isValidCnpj, isValidCpf } = await import('../js/brdocs/index.js');
  assert.equal(isValidCnpj('12.ABC.345/01DE-35'), true);
  assert.equal(isValidCpf('529.982.247-25'), true);
});
