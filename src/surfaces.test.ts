import { test } from 'node:test';
import assert from 'node:assert/strict';
import { printText, shows, webText } from './surfaces.ts';

test('an item tagged for a résumé variant never reaches the web', () => {
  const web = shows('web');
  assert.equal(web('plain bullet'), true);
  assert.equal(web({ text: 'x' }), true);
  assert.equal(web({ text: 'x', only: ['pdf'] }), false);
  assert.equal(web({ text: 'x', hide: ['web'] }), false);
  assert.equal(web({ text: 'x', only: ['web', 'pdf'], hide: ['web'] }), false);
  assert.equal(shows('pdf')({ text: 'x', only: ['web'] }), false);
  assert.equal(shows('pdf')({ text: 'x', hide: ['other'] }), true);
});

test('print wording is for PDFs only', () => {
  const b = { text: 'site', resume: 'print' };
  assert.equal(webText(b), 'site');
  assert.equal(printText(b), 'print');
  assert.equal(printText({ text: 'site' }), 'site');
});
