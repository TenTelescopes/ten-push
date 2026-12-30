// Build 295: a still phone on Android sends no deviceorientation events (Chromium's 0.1° threshold) but keeps sending
// devicemotion; the readings must still count as fresh.
import assert from 'node:assert/strict';
const handlers = {};
globalThis.window = { addEventListener: (t, f) => { handlers[t] = f; } };
globalThis.DeviceOrientationEvent = function () {};
let now = 0; globalThis.performance = { now: () => now };
const { Sensors } = await import('../docs/js/sensors.js');
const s = new Sensors(); await s.start();
assert.equal(s.fresh(), false, 'no readings yet');
handlers.deviceorientation({ alpha: 10, beta: 40, gamma: 0 });
assert.ok(s.fresh(), 'just read');
now = 5000; assert.equal(!!s.fresh(), false, 'silent for 5 s: stale');
handlers.devicemotion({ rotationRate: { alpha: 0, beta: 0, gamma: 0 }, accelerationIncludingGravity: { x: 0, y: 6, z: 7 } });
assert.ok(s.fresh(), 'orientation unchanged but motion still arriving: fresh');
now = 7000; assert.equal(!!s.fresh(), false, 'motion stopped too: stale');
console.log('ok   sensors: a still phone (no orientation events, motion events arriving) counts as fresh');
