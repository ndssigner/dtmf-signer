// The DS's board in the page (ds-core.mjs): power and lid wipe, keys and
// touch while off do nothing.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DsSimulator, KEY } from "../static/sim/ds-core.mjs";
import { seedAudio } from "../static/sim/wallet.mjs";
import { SKIP_DS, loadDs } from "./wasm-helpers.mjs";
import { loadUrTones } from "./urtones-helpers.mjs";

const V = JSON.parse(readFileSync(new URL("../../vectors/psbt-v0.json", import.meta.url), "utf8")).vectors
  .find((v) => v.name === "one input with change");
const text = (s) => s.lines().join("\n");
const run = (s, ms) => { const echo = []; for (let t = 0; t < ms; t += 250) echo.push(...s.advance(250).echo); return echo; };
const tap = (s, k) => { s.press(k); run(s, 100); s.release(k); run(s, 400); };
const until = (s, re, ms) => { for (let t = 0; t < ms && !re.test(text(s)); t += 250) run(s, 250); assert.match(text(s), re); };

// Up to the seed's fingerprint, with the PIN typed on the touch grid.
async function toFingerprint() {
  const s = new DsSimulator(await loadDs());
  run(s, 500);
  tap(s, KEY.A); until(s, /Load seed/, 1000);
  tap(s, KEY.A); tap(s, KEY.A); until(s, /Waiting for tones/, 1000);
  s.queueAudio(seedAudio(loadUrTones(), V.entropy, "1234"));
  until(s, /PIN/, 30000);
  for (const c of "1234") {
    const i = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789".indexOf(c);
    assert.equal(s.touch(((i % 10) * 10 + 4) * 2, (20 + Math.floor(i / 10) * 10 + 3) * 2 + 32), true);
    run(s, 250);
  }
  s.press(KEY.A); run(s, 1700); s.release(KEY.A); run(s, 400);
  until(s, /Seed fingerprint/, 20000);
  return s;
}

test("the DS starts on, with the welcome", { skip: SKIP_DS }, async () => {
  const s = new DsSimulator(await loadDs());
  assert.equal(s.on, true);
  assert.equal(s.lidClosed, false);
  run(s, 500);
  assert.match(text(s), /Flashed it yourself\?/);
});

test("power off and on wipes: the welcome again, no seed", { skip: SKIP_DS }, async () => {
  const s = await toFingerprint();
  s.power();
  assert.equal(s.on, false);
  assert.ok(s.bottom().every((p) => p === 0x8000) && s.top().every((p) => p === 0x8000));
  s.power();
  assert.equal(s.on, true);
  run(s, 500);
  assert.match(text(s), /Flashed it yourself\?/);
  assert.doesNotMatch(text(s), /73c5da0a/);
});

test("closing the lid wipes and turns it off; opening it does not turn it on", { skip: SKIP_DS }, async () => {
  const s = await toFingerprint();
  s.lid(true);
  assert.equal(s.on, false);
  s.power();                                   // with the lid closed: nothing
  assert.equal(s.on, false);
  s.lid(false);
  assert.equal(s.on, false);
  s.power();
  assert.equal(s.on, true);
  run(s, 500);
  assert.match(text(s), /Flashed it yourself\?/);
});

test("keys, touch and audio while off do nothing", { skip: SKIP_DS }, async () => {
  const s = new DsSimulator(await loadDs());
  s.power();
  s.press(KEY.A);
  assert.deepEqual(s.advance(250), { dirty: false, echo: [] });
  s.release(KEY.A);
  assert.equal(s.touch(100, 100), false);
  s.queueAudio(new Int16Array(1000));
  assert.equal(s.queued, 0);
  assert.equal(s.listening(), false);
  assert.equal(s.qrKind(), "none");
});

test("B held 3 seconds wipes and turns it off, and says so to the page", { skip: SKIP_DS }, async () => {
  const s = await toFingerprint();
  const seen = [];
  s.onPower = (on) => seen.push(on);
  s.press(KEY.B);
  run(s, 3500);
  assert.equal(s.on, false);
  assert.deepEqual(seen, [false]);
  s.power();
  assert.deepEqual(seen, [false, true]);
});
