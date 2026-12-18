import { test } from 'node:test';
import assert from 'node:assert/strict';
import { medianAngle, foldNight, addSample, closeNight, spread, emptyLearn } from '../docs/js/compasslearn.js';

test('median of angles copes with the 0/360 seam and ignores one wild value', () => {
  assert.equal(medianAngle([359, 1, 3]), 1);
  assert.equal(medianAngle([4, 5, 6, 80]), 5.5);
});
test('first night sets it, later nights move it a third of the way, at most 3°', () => {
  let r = foldNight(emptyLearn(), 'n1', 6).rec; assert.equal(r.off, 6);
  r = foldNight(r, 'n2', 9).rec; assert.equal(r.off, 7);          // a third of 3°
  r = foldNight(r, 'n3', 22).rec; assert.equal(r.off, 10);        // 15° away: capped at 3°
});
test('one wild night is not used; two agreeing wild nights replace the value', () => {
  let r = foldNight(emptyLearn(), 'n1', 5).rec;
  let o = foldNight(r, 'n2', 60); assert.equal(o.used, false); assert.equal(o.rec.off, 5); r = o.rec;
  o = foldNight(r, 'n3', 6); assert.equal(o.why, 'step'); r = o.rec;   // a good night clears the pending one
  o = foldNight(r, 'n4', 60); r = o.rec; assert.equal(o.why, 'gated');
  o = foldNight(r, 'n5', 64); assert.equal(o.why, 'replaced'); assert.equal(o.rec.off, 62);
});
test('samples gather per night and fold when the next night starts', () => {
  let { rec } = addSample(emptyLearn(), '2026-12-16', 4);
  ({ rec } = addSample(rec, '2026-12-16', 40));                     // a wild sample in the same night
  ({ rec } = addSample(rec, '2026-12-16', 5));
  const o = addSample(rec, '2026-12-17', 6);
  assert.equal(o.folded.rec.off, 5); assert.equal(o.rec.open.night, '2026-12-17');
  assert.equal(closeNight(o.rec, '2026-12-17'), null);              // tonight stays open
  assert.ok(closeNight(o.rec, '2026-12-18'));
  assert.equal(spread(o.rec), null);
});
