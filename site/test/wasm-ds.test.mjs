// The DS firmware as WebAssembly (ports/wasm/ds.c): air mode, the DS's keys
// and its touch screen, both screens drawn by the firmware, and a whole
// signature by air with the PIN typed on the touch grid.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { seedAudio, psbtAudio, SignedCollector } from "../static/sim/wallet.mjs";
import { SKIP_DS, loadDs } from "./wasm-helpers.mjs";
import { loadUrTones } from "./urtones-helpers.mjs";

const VECTORS = JSON.parse(readFileSync(new URL("../../vectors/psbt-v0.json", import.meta.url), "utf8")).vectors;
const KEY = { A: 0x001, B: 0x002, RIGHT: 0x010, LEFT: 0x020, UP: 0x040, DOWN: 0x080 };
const PIN_PAGE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

// The firmware, driven at 16 ms steps; its echo collected.
async function ds() {
  const m = await loadDs();
  m._dsd_init();
  const echo = [], signed = new SignedCollector();
  const run = (ms, keys = 0) => {
    for (let t = 0; t < ms; t += 16) {
      m._dsd_advance(Math.min(16, ms - t), keys);
      m._dsd_take_dirty();            // the page draws every frame (the review's arming counts from it)
      while (m._dsd_take_echo() > 0) { const l = m.UTF8ToString(m._dsd_echo()); echo.push(l); signed.push(l); }
    }
  };
  const text = () => { const o = []; for (let r = 0; r < m._dsd_rows(); r++) o.push(m.UTF8ToString(m._dsd_line(r))); return o.join("\n"); };
  const tap = (k) => { run(100, k); run(400); };
  const hold = (k) => { run(1700, k); run(400); };
  const until = (re, ms) => { for (let t = 0; t < ms && !re.test(text()); t += 250) run(250); assert.match(text(), re); };
  const feed = (x) => {
    for (let i = 0; i < x.length; i += 4096) {
      const n = Math.min(4096, x.length - i);
      m.HEAP16.set(x.subarray(i, i + n), m._dsd_audio_buf() >> 1);
      m._dsd_audio(n);
      run(Math.round(n / 16));
    }
  };
  // The centre of a PIN grid cell, in DS pixels (fb ×2, 32 rows down).
  const touchChar = (c) => {
    const i = PIN_PAGE.indexOf(c);
    const fx = (i % 10) * 10 + 4, fy = 20 + Math.floor(i / 10) * 10 + 3;
    assert.equal(m._dsd_touch(fx * 2, fy * 2 + 32), 1);
    run(200);
  };
  return { m, echo, signed, run, text, tap, hold, until, feed, touchChar };
}

test("the DS firmware boots in air mode and warns before a seed", { skip: SKIP_DS }, async () => {
  const d = await ds();
  d.run(500);
  assert.match(d.text(), /Flashed it yourself\?/);
  d.tap(KEY.A);
  d.until(/Load seed/, 1000);
  d.tap(KEY.A);
  d.until(/Seed by air/, 1000);
  assert.ok(d.echo.includes("state air-warning"));
});

test("A with UP held is OK: the firmware maps the keys", { skip: SKIP_DS }, async () => {
  const d = await ds();
  d.run(500);
  d.tap(KEY.A | KEY.UP);
  d.until(/Load seed/, 1000);
});

test("the PIN typed on the touch grid, and a whole signature by air", { skip: SKIP_DS }, async () => {
  const V = VECTORS.find((v) => v.name === "one input with change");
  const U = loadUrTones();
  const d = await ds();
  d.run(500);
  d.tap(KEY.A);
  d.until(/Load seed/, 1000);
  d.tap(KEY.A);                       // the air warning
  d.tap(KEY.A);                       // listen
  d.until(/Waiting for tones/, 1000);
  d.feed(seedAudio(U, V.entropy, "1234"));
  d.until(/PIN/, 30000);
  for (const c of "1234") d.touchChar(c);
  d.hold(KEY.A);
  d.until(/Seed fingerprint/, 20000);
  assert.match(d.text(), /73c5da0a/);
  d.tap(KEY.A);
  d.until(/Passphrase\?/, 2000);
  d.tap(KEY.A);
  d.until(/Wallet fingerprint/, 20000);
  d.tap(KEY.A);
  d.until(/Sign PSBT/, 2000);
  for (let i = 0; i < 8 && !/^>?\s*Sign PSBT/m.test(d.text()); i++) d.tap(KEY.UP);
  d.tap(KEY.A);
  d.until(/PSBT by air/, 2000);
  d.feed(psbtAudio(U, V.psbt));
  d.until(/Send to/, 240000);
  d.run(500);
  for (let i = 0; i < 20 && !/Hold OK: sign/.test(d.text()); i++) d.tap(KEY.DOWN);
  // Taps everywhere on the last page sign nothing (that a tap never arms
  // the review is tests/c/test_app.c's test_app_touch_never_arms; here the
  // paging presses have armed it already).
  for (let y = 0; y < 192; y += 16) for (let x = 0; x < 256; x += 16) { d.m._dsd_touch(x, y); d.run(20); }
  d.run(2000);
  assert.ok(!d.echo.some((l) => l.startsWith("signed-psbt-begin")));
  assert.match(d.text(), /Hold OK: sign/);
  d.hold(KEY.A);
  d.until(/Signed/, 20000);
  d.run(2000);
  const r = d.signed.result;
  assert.ok(r, "no signed PSBT in the echo");
  const hex = Buffer.from(r.base64, "base64").toString("hex");
  for (const s of V.signatures) { assert.ok(hex.includes(s.pubkey)); assert.ok(hex.includes(s.sig)); }
  // The top screen carries the QR: dark and light pixels.
  assert.equal(d.m._dsd_qr_kind(), 3);
  const top = new Uint16Array(d.m.HEAPU8.buffer, d.m._dsd_top(), 256 * 192);
  assert.ok(top.includes(0x8000) && top.includes(0xffff));
});

test("screens: the bottom one is the app ×2 in rows 32-159, the top one black without a QR", { skip: SKIP_DS }, async () => {
  const d = await ds();
  d.run(500);
  d.m._dsd_take_dirty();
  const bottom = new Uint16Array(d.m.HEAPU8.buffer, d.m._dsd_bottom(), 256 * 192);
  const lit = [];
  for (let y = 0; y < 192; y++) for (let x = 0; x < 256; x++) if (bottom[y * 256 + x] === 0xffff) lit.push(y);
  assert.ok(lit.length > 0);
  assert.ok(Math.min(...lit) >= 32 && Math.max(...lit) <= 159);
  const top = new Uint16Array(d.m.HEAPU8.buffer, d.m._dsd_top(), 256 * 192);
  assert.ok(top.every((p) => p === 0x8000));
});

test("touch outside the app's rows does nothing", { skip: SKIP_DS }, async () => {
  const d = await ds();
  d.run(500);
  assert.equal(d.m._dsd_touch(10, 10), 0);
  assert.equal(d.m._dsd_touch(10, 180), 0);
});
