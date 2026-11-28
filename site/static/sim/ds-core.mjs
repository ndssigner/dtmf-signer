// The Nintendo DS's board in the page: the same clock, audio queue and
// button handling as the Pico's (core.mjs), driving the DS firmware
// (ports/wasm/ds.c), which turns the DS's keys into the app's buttons,
// takes the touches and draws both screens. On top: the power button and
// the lid. Off, nothing reaches the firmware; switching it off, closing the
// lid or a wipe (B held) starts it again from zero, as the console does.
import { Simulator } from "./core.mjs";

// The DS's key bits (libnds; ports/nds/nds_view.h).
export const KEY = { A: 0x001, B: 0x002, RIGHT: 0x010, LEFT: 0x020, UP: 0x040, DOWN: 0x080 };
export const W = 256, H = 192;
const BLACK = 0x8000;

export class DsSimulator extends Simulator {
  constructor(module) {
    super(module, "dsd");
    this.isOn = true;
    this.closed = false;
    this.black = new Uint16Array(W * H).fill(BLACK);
    this.onPower = null;      // the page's: called with on/off when it changes
  }

  get on() { return this.isOn; }
  get lidClosed() { return this.closed; }

  // Off: a fresh start of the firmware is the wipe; nothing more reaches it.
  off() { this.reset(); this.set(false); }
  set(on) { const was = this.isOn; this.isOn = on; if (was !== on) this.onPower?.(on); }
  power() {
    if (this.isOn) this.off();
    else if (!this.closed) { this.reset(); this.set(true); }
  }
  lid(closed) {
    this.closed = closed;
    if (closed && this.isOn) this.off();
  }
  // A wipe (B held): the DS turns itself off.
  rebooted() { this.off(); }

  press(key) { if (this.isOn) super.press(key); }
  queueAudio(samples) { if (this.isOn) super.queueAudio(samples); }
  advance(ms) {
    if (!this.isOn) { this.releaseAll(); return { dirty: false, echo: [] }; }
    return super.advance(ms);
  }
  // A touch on the bottom screen, in DS pixels: once per touch.
  touch(x, y) { return this.isOn && this.fn("touch")(Math.round(x), Math.round(y)) === 1; }

  screen(name) {
    if (!this.isOn) return this.black;
    return new Uint16Array(this.m.HEAPU8.buffer, this.fn(name)(), W * H);
  }
  bottom() { return this.screen("bottom"); }
  top() { return this.screen("top"); }
  listening() { return this.isOn && super.listening(); }
  qrKind() { return this.isOn ? super.qrKind() : "none"; }
}
