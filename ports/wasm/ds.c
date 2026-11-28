/* DTMF-Signer's Nintendo DS build as WebAssembly: the website's DS
 * simulator.
 *
 * Like ports/nds, it runs core/ and app/ unchanged in air mode and does
 * what the console's port does with the same code (ports/nds/nds_view.c):
 * the DS's keys become button classes, a touch on the bottom screen goes to
 * the app, the app's 128x64 screen is drawn doubled on the bottom screen
 * and the current QR large on the top one. JavaScript only moves samples,
 * key masks, touch points and pixels. All state is static, with no malloc;
 * a wipe (or the power button and the lid, in the page) starts it again
 * with dsd_init. */
#include <emscripten/emscripten.h>
#include <stdint.h>

#include "ds_app.h"
#include "ds_btn.h"
#include "nds_view.h"

#define DSD_RATE 16000u      /* the samples' rate, as the other simulators */
#define DSD_AUDIO_MAX 4096u  /* samples per dsd_audio call */

/* The colours of ports/nds/arm9/main.c: 15-bit, bit 15 set. */
#define DSD_BLACK 0x8000u
#define DSD_WHITE 0xffffu

static ds_app app;
static ds_btn btn;
static uint32_t now_ms;
static int16_t audio[DSD_AUDIO_MAX];
static uint8_t fb[8][128];
static uint16_t bottom[NDS_W * NDS_H];
static uint16_t top[NDS_W * NDS_H];
static char echo[DS_APP_ECHO_MAX];

static void draw(void)
{
    int i;
    ds_app_draw(&app, fb);
    nds_view_scale(fb, bottom, DSD_WHITE, DSD_BLACK);
    if (app.screen.qr) {
        nds_view_qr(&app.qr, top, DSD_BLACK, DSD_WHITE);
    } else {
        for (i = 0; i < NDS_W * NDS_H; i++) {
            top[i] = DSD_BLACK;
        }
    }
}

EMSCRIPTEN_KEEPALIVE void dsd_init(void)
{
    ds_app_init(&app, DSD_RATE);
    ds_app_set_channel(&app, DS_AIR);
    ds_btn_init(&btn);
    now_ms = 0;
    echo[0] = '\0';
    draw();
}

EMSCRIPTEN_KEEPALIVE int16_t *dsd_audio_buf(void) { return audio; }

EMSCRIPTEN_KEEPALIVE void dsd_audio(int n)
{
    if (n > 0) {
        ds_app_audio(&app, audio, (size_t)n > DSD_AUDIO_MAX ? DSD_AUDIO_MAX : (size_t)n);
    }
}

/* ms milliseconds with the DS keys held (NDS_KEY_* bits): the firmware
 * turns them into a button class, as on the console. */
EMSCRIPTEN_KEEPALIVE void dsd_advance(uint32_t ms, uint32_t keys)
{
    uint32_t i;
    int cls = nds_view_button(keys);
    for (i = 0; i < ms; i++) {
        int kind = 0;
        int b;
        now_ms++;
        b = ds_btn_feed(&btn, cls, now_ms, &kind);
        if (b != DS_BTN_NONE) {
            ds_app_button(&app, b, kind);
        }
        ds_app_tick(&app, now_ms);
    }
}

/* A touch on the bottom screen in DS pixels (0-255, 0-191), once per
 * touch: 1 if it lands on the app's screen, else 0. */
EMSCRIPTEN_KEEPALIVE int dsd_touch(int tx, int ty)
{
    int x, y;
    if (!nds_view_touch(tx, ty, &x, &y)) {
        return 0;
    }
    ds_app_touch(&app, x, y);
    return 1;
}

/* 1 if the screens changed: they are redrawn, read them with dsd_bottom and
 * dsd_top before the next dsd_advance. */
EMSCRIPTEN_KEEPALIVE int dsd_take_dirty(void)
{
    if (!ds_app_take_dirty(&app)) {
        return 0;
    }
    draw();
    return 1;
}

EMSCRIPTEN_KEEPALIVE const uint16_t *dsd_bottom(void) { return bottom; }
EMSCRIPTEN_KEEPALIVE const uint16_t *dsd_top(void) { return top; }

/* The text on the app's screen, row by row; for the tests. */
EMSCRIPTEN_KEEPALIVE int dsd_rows(void) { return DS_UI_ROWS; }

EMSCRIPTEN_KEEPALIVE const char *dsd_line(int r)
{
    return r >= 0 && r < DS_UI_ROWS ? app.screen.line[r] : "";
}

/* The next echo line into dsd_echo(): its length, or 0 when there is none. */
EMSCRIPTEN_KEEPALIVE int dsd_take_echo(void)
{
    int32_t n = ds_app_take_echo(&app, echo, sizeof echo);
    if (n <= 0) {
        echo[0] = '\0';
        return 0;
    }
    return (int)n;
}

EMSCRIPTEN_KEEPALIVE const char *dsd_echo(void) { return echo; }
EMSCRIPTEN_KEEPALIVE uint32_t dsd_keys(void) { return ds_app_keys(&app); }
EMSCRIPTEN_KEEPALIVE int dsd_listening(void) { return ds_app_listening(&app); }
EMSCRIPTEN_KEEPALIVE int dsd_qr_kind(void) { return ds_app_qr_kind(&app); }
EMSCRIPTEN_KEEPALIVE int dsd_wants_reboot(void) { return ds_app_wants_reboot(&app); }
EMSCRIPTEN_KEEPALIVE const char *dsd_version(void) { return DS_VERSION; }
