import { test } from 'node:test';
import assert from 'node:assert/strict';
import { posToMetres, metresToPos, webCamPossible } from '../docs/js/webcam.js';

test('focus position maps to metres like a focus ring (linear in dioptres)', () => {
  assert.equal(posToMetres(0, 0.1, Infinity), 0.1);               // nearest
  assert.ok(posToMetres(1, 0.1, Infinity) >= 1e5);                // infinity
  assert.ok(Math.abs(posToMetres(0.5, 0.1, Infinity) - 0.2) < 1e-9);
  for (const p of [0, 0.25, 0.8, 1]) assert.ok(Math.abs(metresToPos(posToMetres(p, 0.1, 5), 0.1, 5) - p) < 1e-9);
});

test('not offered outside a browser', () => { assert.equal(webCamPossible(), false); });
