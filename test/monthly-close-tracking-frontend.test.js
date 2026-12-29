import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../public/seguimiento-cierre.html', import.meta.url), 'utf8');
const target = 'https://cidef-seguimiento-cierre.azurewebsites.net/seguimiento-cierre.html';

test('retired staging screen redirects to the independent closing portal', () => {
  assert.equal(html.match(/<meta http-equiv="refresh" content="0;url=([^"]+)">/)?.[1], target);
  assert.equal(html.match(/<link rel="canonical" href="([^"]+)">/)?.[1], target);
  assert.equal(html.match(/<a href="([^"]+)">/)?.[1], target);
});
test('retired page has no commercial dashboard, API calls or update button', () => {
  assert.doesNotMatch(html, /<script\b|fetch\s*\(|\/api\/|<table\b|<button\b|<iframe\b|<form\b/i);
});
