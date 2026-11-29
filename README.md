English · [Español](README.es.md) · [Website](https://ndssigner.github.io/dtmf-signer/)

# DTMF-Signer

**A Bitcoin signer you build yourself from generic parts, so no reseller ever
handles a "Bitcoin device" on its way to you.** It talks to your wallet with
telephone tones, and never shows or stores your seed.

[![Cable and QR on a perfboard: a Raspberry Pi Pico, a small screen asking "Flashed it yourself?" and five buttons](docs/images/perfboard.jpg)](https://odysee.com/@ndssigner:9/dtmf-signer-perfboard-v0-2-0:7)

**[▶ Watch it sign a PSBT](https://odysee.com/@ndssigner:9/dtmf-signer-perfboard-v0-2-0:7)** (5 min), or try it with nothing to build: the
simulators run the real firmware in your browser, with a test wallet:
[Cable and QR](https://ndssigner.github.io/dtmf-signer/en/cable-qr/), [PEX](https://ndssigner.github.io/dtmf-signer/en/pex/) and
[Nintendo DS](https://ndssigner.github.io/dtmf-signer/en/nds/).

| Build | What you need | Parts | State |
| :--- | :--- | :--- | :--- |
| **Cable and QR** (the reference) | A Raspberry Pi Pico, a 1.3" OLED, five buttons, a breadboard | about US$13–45 | Works: signs PSBTs that Sparrow reads ([build](hardware/breadboard/README.md)) |
| **Phone Exchange (PEX)** | A Pico and any second-hand tone telephone: no screen, no buttons | about US$8–35 | Works on a breadboard: reads every output aloud, signs when you hang up ([build](hardware/phone/README.md)) |
| **Nintendo DS** (air only) | A DS or DS Lite with a slot-1 flashcart, or a DSi or 3DS: nothing to build | the console | Signs end to end on a DSi XL; other consoles still to try ([firmware](ports/nds/README.md), [simulator](https://ndssigner.github.io/dtmf-signer/en/nds/)) |
| **Full board** | A Pico 2, screen, buttons, microphone and piezo | | Planned |

> **Working prototype, not reviewed by anyone independent. Do not use it with funds.**

**Why build your own?** In 2026, Ledger and Trezor devices sold through a
reseller carried hidden implants that read the seed from the screen, and a
Coldcard firmware bug generated weak seeds. Here you buy generic parts
anywhere, flash the microcontroller yourself, the seed never appears on any
screen, and the signer has no random number generator that could fail.
[More below](#motivation).

## What it is

A minimal, cheap, open-hardware Bitcoin signer that anyone can build. The
full board: a Raspberry Pi Pico, a small screen, five buttons, a microphone
and a piezo; the reference build that works today, **Cable and QR**, leaves
out the microphone and the piezo: it listens by cable and answers with QR
codes. The cheapest, the **Phone Exchange (PEX)**, has no screen and no
buttons at all: an old tone telephone is its whole interface.
It talks to your wallet with telephone tones (DTMF) through
[ur-tones](https://github.com/ndssigner/ur-tones), through the air or by
cable. No camera, no secure element and no storage: the seed lives in
memory only while you sign. To use it, power it from a charger or a power
bank, never from a computer. From the
[NDS-Signer](https://github.com/ndssigner/nds-signer) project.

**The key idea:** the seed arrives as tones, made by ur-tones on an offline
computer, and **is never shown, on any channel**: only its fingerprint.
From there, you choose: keep everything on audio, for the strongest air
gap, or drive it from a vintage terminal over a serial port. DTMF-Signer
and ur-tones are designed to go together.

**Many ways to build it.** DTMF-Signer is a [specification](SPEC.md) that
can be built in many ways: from a Raspberry Pi Pico, the reference, down to
parts recovered from a scrapyard (an 8-bit microcontroller, a DTMF decoder
chip from an old telephone), knowing what each build gives up and how long
it takes. The [catalog](docs/catalog.md) lists the capabilities and the
profiles that combine them. The prototype uses a Pico (RP2040); the Pico 2
comes later.

## Status

The reference build, Cable and QR, runs on
a breadboard and on a perfboard: it loads a seed by tones with its PIN, shows the
fingerprints, exports the xpub and returns signed PSBTs as QR codes that
Sparrow reads. Its schematic (KiCad), its layout and a printable 1:1
template are in [`hardware/breadboard/`](hardware/breadboard/README.md). Tones through the
air (microphone and speaker), the PCBs and an independent review are still
to come. Do not use it with funds. Videos: [on the breadboard](https://odysee.com/@ndssigner:9/demo-dtmf-signer:c)
and [on a perfboard with v0.2.0-alpha](https://odysee.com/@ndssigner:9/dtmf-signer-perfboard-v0-2-0:7).
The Phone Exchange (PEX) runs on a breadboard too: it loads a seed through
the handset or the keypad, reads out every output, and signs when you hang
up for a moment, byte for byte as the computer build does
([its build](hardware/phone/README.md), with its schematic, its layout
and a printable template; the layout spreads out the parts of the tested
breadboard and has not been built as it stands). Its perfboard is still
to come.

## Motivation

- **A signer for everyone.** It works on its own, with any phone or computer
  that can play and hear sound. No camera, no special cable, no app store.
- **Low cost.** About US$13 in parts for the Cable and QR build when you
  buy multipacks, as hobbyists usually do; around US$45 buying single parts
  at retail. Prices vary a lot by seller
  ([the parts and their cost](hardware/breadboard/README.md#parts-and-cost)).
- **Easy, foolproof DIY.** Plug a Pico into a ready-made board, with no
  soldering, or wire common modules on a breadboard. Generic parts you can
  buy anywhere: the reference decodes the tones in software, so it needs no
  hard-to-find DTMF decoder chips. A slower build can use one salvaged from
  an old telephone.
- **Against supply-chain attacks and fake entropy.**
  - In October 2026, Ledger devices sold through resellers turned out to
    carry a hidden implant that read the recovery phrase from the screen
    during setup and sent it out over the mobile network; losses are
    estimated in the tens of millions of dollars
    ([CoinDesk](https://www.coindesk.com/tech/2026/10/13/ledger-says-spy-chip-inside-cryptobilis-ledger-devices-transmitted-wallet-keys-over-mobile-network)).
    In November, Trezor confirmed the same kind of implant, adapted to its
    screen, in Safe 5 units sold by the same reseller
    ([Trezor](https://trezor.io/blog/news/our-cryptobilis-investigation-what-we-found-and-what-weve-changed)).
    Here you build the signer yourself from generic parts, the
    microcontroller is one you bought, flashed and can pull out of its
    socket, and every part of the board is open and in plain sight. And
    the seed is never shown on its screen: an implant reading it would
    find nothing to steal.
  - Also in 2026, a build error in Coldcard's firmware made it generate
    seeds from a weak software fallback instead of its hardware random
    number generator, and wallets created that way were swept
    ([crypto.news](https://crypto.news/coldcard-firmware-bug-drains-38-million-bitcoin/)).
    DTMF-Signer never generates seeds, and its signatures use deterministic
    nonces: it has no random number generator that could fail.

It also has **no black boxes** (no camera or QR module with closed
firmware: the whole path of the signal, from the microphone to the decoder,
is our own code), and it **likes old machines**: a vintage computer or
calculator can lend it a screen and a keyboard over a serial port.

## How it works

```
  wallet + ur-tones tool               DTMF-Signer
 ┌──────────────────────┐   tones   ┌───────────────────────┐
 │ unsigned PSBT  ──────┼─────────► │ microphone → decoder  │
 │                      │           │ screen + 5 buttons    │
 │ signed PSBT  ◄───────┼───────────┤ piezo ← tone encoder  │
 └──────────────────────┘   tones   └───────────────────────┘
```

1. The seed arrives as tones, encrypted with a PIN. The PIN is typed on the
   signer and never played. A passphrase, if you use one, comes by cable or
   is typed on the signer.
2. The signer shows the seed's fingerprint, to check it is the right one.
   The seed itself is never shown.
3. The unsigned PSBT arrives as tones.
4. The signer shows every output, amount and fee on its screen. You page
   through all of them, and hold a button to sign.
5. The signed PSBT goes back as tones.

Unplug it, and the seed is gone. From step 3 on, the PSBTs can travel as
tones, or through a vintage terminal over the serial port: your choice.

## Everyday use

1. Generate the seed outside the signer: with dice, or with another wallet
   you trust.
2. On an **offline computer**, the ur-tones web tool turns it into tones,
   protected by a **PIN of 12 characters or more** (it can make one up for
   you), and saves them as a **WAV** file.
3. Write the PIN down on paper or keep it in a password manager, **always
   apart from the WAV**.
4. Keep the WAV on an **audio player with no internet connection**, such as
   an MP3 player.
5. To sign: plug the player **by cable** into the signer's input jack and
   play the WAV. Type the PIN on the signer and check the fingerprint.
6. Then sign: PSBTs come and go through the air with your wallet, or
   through a vintage terminal.

The WAV is an encrypted copy of your seed: whoever gets it can try PINs
offline, so make the PIN long. And it **must not be your only backup**:
players break. Keep the seed itself some other way too (paper, metal,
[SeedCraft](https://github.com/ndssigner/seedcraft)…).

## The reference build: Cable and QR

![The breadboard layout: the Pico on the left, the screen at the top, the five buttons below it and the audio terminal block on the right](docs/images/breadboard-layout.png)

What works today, on one full-size breadboard
([layout and template](hardware/breadboard/README.md)):

| Part | What for |
|---|---|
| Raspberry Pi Pico (RP2040) | The microcontroller. You buy it and flash it |
| 1.3" SH1106 OLED, 128 × 64, over SPI | Reviewing what you sign, entering PIN and passphrase, showing QR codes |
| Five buttons on one ADC pin | Moving around, typing, confirming |
| Audio terminal block (IN, COM, OUT) | Tones by cable from a phone or a computer, through a headset cable |

It listens by cable and speaks by QR: the seed and the PSBTs come in as
tones, and the xpub and the signed PSBTs go out as animated QR codes on its
screen. A dozen resistors and capacitors complete it.

**Always power it from a USB charger or a power bank, never from a
computer.** The signer never reads from its USB port, but this prototype's
firmware prints a public echo on it (the xpub, the fingerprints, the signed
PSBTs; never the seed, the PIN or the passphrase), so a computer at the other
end would learn which wallet it is. A build with no echo is on the to-do
list. The only time it goes into a computer is to flash it, in BOOTSEL mode,
with no seed loaded. A USB-A charger with a USB-A to USB-C cable is the one
that always works ([power](ports/pico/README.md#power)).

| ![Listening to a seed's tones: "Receiving", the level bar past its mark, the keys counted](docs/images/screens/seed-receiving.png) | ![Typing the PIN on a grid of letters and digits, the chosen one magnified](docs/images/screens/pin-typing.png) |
| :---: | :---: |
| Listening, with the level meter | The PIN, with its magnifier |
| ![Reviewing an output: "Send to", the amount twice as tall and the whole address in groups of 4](docs/images/screens/review-send.png) | ![The signed PSBT as an animated QR code, with its parts and "looping"](docs/images/screens/signed.png) |
| Each output: amount and whole address | The signed PSBT, as a QR code |

Every screen, and how to move through them: [the screens](docs/screens.md)
(drawn by the firmware's own code).

To flash the Pico, take the UF2 attached to a release and copy it onto the
Pico in BOOTSEL mode, or build it yourself with `tools/build-pico.sh`;
built on Linux x86_64, as the published one is, it gives the same file byte
for byte ([how](ports/pico/README.md#get-the-firmware)).

## The cheapest build: Phone Exchange (PEX)

No screen and no buttons: a tone telephone, handset and all, plugged into
an RJ11 socket on the board, is the whole interface. The signer powers the
telephone's line, as an exchange does, speaks to you in the earpiece and
hears your keys, and your wallet's tones reach it through the handset's
microphone ([the breadboard build](hardware/phone/README.md)):

![The Phone Exchange on a breadboard: a Raspberry Pi Pico wired to an old tone telephone found in the trash](hardware/phone/pex-breadboard.jpg)

| Part | What for |
|---|---|
| Raspberry Pi Pico (RP2040) | The microcontroller. You buy it and flash it (`DS_FIRMWARE=PEX`) |
| A tone telephone with its handset | Keypad, earpiece and microphone: the whole interface. Any second-hand one |
| RJ11 socket | Where the telephone plugs in |
| 5 to 12 V boost module and an LM317 | Power for the telephone's line from the USB, about 24 mA |

A dozen resistors and capacitors complete it. It reads every output of a
transaction aloud, the change and the fee, and signs only when you hang up
for a moment and pick up again: no key can sign. It speaks English, and
other languages as separate packs (Spanish today). While the handset is
held to the wallet, the Pico's LED shows how the reception goes. Try it
first in the [simulator](https://ndssigner.github.io/dtmf-signer/en/pex/).

## The full board (planned)

| Part | What for |
|---|---|
| Raspberry Pi Pico 2 in a socket | The microcontroller. You buy it and flash it |
| 1.3" OLED, 128 × 64 | Reviewing what you sign, entering PIN and passphrase |
| 5-button pad | Moving around, typing, confirming |
| Microphone and piezo | Tones through the air |
| Input-only audio jack | A cable channel for sensitive data |
| USB-C, power only | No data lines at all |

Optional ports come as **unpopulated footprints**, for whoever wants them:
RS-232 or TTL serial, PS/2 keyboard, black-and-white composite video, line
out, batteries, and a header with the free GPIO pins.

## Security in brief

- **The seed is never shown.** Not on the screen, the video output, the
  serial port or the audio. Only its fingerprint.
- **Stateless.** The seed lives in memory only. Nothing is written to flash.
  Unplugging or switching it off wipes it, and so does the emergency wipe
  (hold LEFT for 3 s).
- **PIN and passphrase never go through the air.** Sensitive data comes by
  cable or is typed on the signer, and never leaves it, on any channel.
- **You review it on the signer.** Every output is shown on its own screen,
  and nothing is signed without its physical button.
- **No random number generator to get wrong.** Signatures use deterministic
  nonces (RFC 6979).
- **No secure element, by design.** There is nothing to extract when it is
  off.
- **Buying ties you to Bitcoin.** Any order for a ready-made board leaves
  your name and address in someone's database. Generic parts bought
  separately for the breadboard version are the most private path.

The whole analysis, by distribution format and by use, is in
[the risk analysis](docs/risk-analysis.md).

## Ways to build it

- **Breadboard** (available: the [layout](hardware/breadboard/README.md)),
  with common off-the-shelf modules.
- **Perfboard** (available: the same layout and its printable 1:1
  template; built and running v0.2.0-alpha, [video](https://odysee.com/@ndssigner:9/dtmf-signer-perfboard-v0-2-0:7)): the same modules soldered onto a prototyping board laid out
  like a breadboard, with the Pico and the screen on socket headers. The
  breadboard layout carries over as is. Sturdier and portable, with no PCB
  to order.
- **"Shell" PCB** (planned): factory-assembled, without the Pico or the screen. You buy
  those yourself, flash the Pico and plug them in.
- **The same PCB with the Pico and the screen in their sockets**, the Pico
  unflashed, for convenience. Reflash it before use.
- **A through-hole PCB** to order bare and solder by hand.

The Phone Exchange (PEX) is on a breadboard for now
([its build](hardware/phone/README.md)); its layout files and perfboard are
to come.

## Roadmap

- [x] Hardware-independent specification and capability catalog
- [x] Core: seed to fingerprints and xpub, and a computer build (`ports/host`)
- [x] Core firmware, tested with ur-tones recordings
- [x] Software tone decoder on the Pico reference, tested with ur-tones
- [x] Breadboard layout (DIY Layout Creator), checked by its connections, and a printable 1:1 template for the perfboard
- [x] Schematics in KiCad and bills of materials for both builds
- [ ] Step-by-step assembly guide for Cable and QR (the PEX's guide checks each step)
- [ ] Two PCB layouts: SMD (factory-assembled) and through-hole
- [x] The firmware in the browser: `ports/wasm`, a simulator for each build on the [website](https://ndssigner.github.io/dtmf-signer/) (Cable and QR, PEX, Nintendo DS), with a test wallet
- [ ] Simulation of the analog stages
- [x] Core and computer build: PSBT analysis, signing and the signing session (`ports/host`)
- [x] Firmware for the Pico (`ports/pico`): audio, ur-tones, PSBT, signing, screens. Tested on the breadboard prototype: seed by tones with its PIN, fingerprints, the xpub as a QR read by Sparrow, two PSBTs signed byte for byte as the computer build does, a fake change rejected, and the emergency wipe. On the perfboard, v0.2.0-alpha from the seed by tones to the signed PSBT read by Sparrow
- [x] The Phone Exchange (PEX), the voice firmware (`app/ds_voice`): in the website's simulator, and on the Pico (`DS_FIRMWARE=PEX`). Tested on a breadboard: the menus, the seed by the keypad and by the handset with its PIN, the review read aloud, the signature by a hook flash byte for byte as the computer build does, the account read by ur-tones
- [x] The PEX's layout in DIY Layout Creator, checked by its connections, and a printable 1:1 template
- [ ] The PEX built from that layout, and its perfboard
- [x] The Nintendo DS build (`ports/nds`), released in v0.4.0-alpha: by air, with the touch screen for PINs and passphrases. Tested on a DSi XL, in DSi and DS mode: the seed and a PSBT by air from ur-tones, the signed PSBT read as a QR, the lid's wipe
- [ ] Serial protocol for vintage terminals
- [ ] Porting guide: an invitation to other platforms
- [ ] Independent review

## Notice

DTMF-Signer is an experimental design and is offered as is, without any
warranty. The firmware is tested only on breadboard and perfboard prototypes, it is not
for real funds, and no one independent has reviewed it. We are not liable for any loss of funds or any other harm, nor
for the use anyone makes of this design.

## In this repository

- [`SPEC.md`](SPEC.md) ([Spanish](docs/es/spec.md)): the
  specification: what every build must do, whatever it is made of.
- [`docs/catalog.md`](docs/catalog.md) ([Spanish](docs/es/catalog.md)): the
  capabilities and the profiles that combine them.
- [`docs/minimal-hardware.md`](docs/minimal-hardware.md) ([Spanish](docs/es/minimal-hardware.md)): the
  hardware specification of the full Pico board: pins, audio, screens,
  distribution formats.
- [The screens](docs/screens.md) ([Spanish](docs/es/screens.md)): how the
  Pico build looks on its 128 × 64 OLED and how you move through it, with
  pictures of every screen.
- [Risk analysis](docs/risk-analysis.md) ([Spanish](docs/es/risk-analysis.md)):
  supply chain, buyer privacy, firmware, use and physical threats.
- [`core/`](core/): the portable C99 core: SHA-512, HMAC, PBKDF2, BIP39,
  BIP32 and the BIP84 wallet, from a seed to its fingerprints and xpub; PSBT
  analysis and signing, the channel policy and the session.
- [`ports/host/`](ports/host/): the computer build, `dtmf-signer-host keys`:
  from a UR, tones or a WAV to the fingerprints, the xpub and the descriptor;
  and `dtmf-signer-host sign`: a PSBT (base64, binary, a UR or a WAV of its
  tones) in, the summary on standard error, "yes" on standard input, the
  signed PSBT out. `dtmf-signer-host tones seed|psbt … --out FILE.wav` is a
  test tool that records a seed or a PSBT as tones (cable, fast cable or air
  timing; keypad seeds, `--keypad`, always go at air timing, 80/80/600 ms,
  since ur-tones asks for at least 80 ms + 80 ms there, and any other
  `--timing` is refused with them).
  Warning: its arguments (seed, PIN, passphrase) are visible to other
  processes and are kept in the shell history; use only test seeds with it.
- [`ports/pico/`](ports/pico/): the Raspberry Pi Pico (RP2040) firmware, a
  CMake project of its own:
  `cmake -S ports/pico -B build-pico -DPICO_SDK_PATH=<pico-sdk>`
  gives `dtmf-signer-pico.uf2`. Line-in on GP27,
  buttons on a resistor ladder on GP28, an SH1106 OLED over SPI (pins in
  `board.h`). `-DDS_DISPLAY=SSD1306_SPI` and `SSD1306_I2C` build for the
  SSD1306 but are not tested on hardware; the screen is turned 180 degrees by default, as the breadboard layout
  mounts it (`-DDS_DISPLAY_FLIP=OFF` for the other way round). The USB serial is output only (the public echo and `stack-free`).
  With `-DDS_FIRMWARE=PEX` it builds the Phone Exchange instead,
  `dtmf-signer-pex.uf2`. See the [Pico README](ports/pico/README.md).
- [`ports/wasm/`](ports/wasm/README.md): the same firmware as WebAssembly,
  the board of the website's simulators (Cable and QR, PEX and the Nintendo
  DS). `tools/build-wasm.sh` builds it with
  Emscripten in Docker, pinned by digest: the same commit gives the same file.
- [`site/`](site/TRANSLATING.md): the website, built with no dependencies
  (`node site/build.mjs`) and published on GitHub Pages; its texts are open
  to translation into any language.
- [`hardware/breadboard/`](hardware/breadboard/README.md): the breadboard
  layout of the reference build (DIY Layout Creator, CERN-OHL-S v2) and its
  printable 1:1 templates. `tools/check_diy.py` reads the layout and prints
  what each part connects; `tools/breadboard_template.py` makes the
  templates.
- [`hardware/phone/`](hardware/phone/README.md): the Phone Exchange (PEX)
  on a breadboard: its circuit, its parts list and how to build and check it
  step by step.
- [`vectors/`](vectors/): test vectors (JSON), public test seeds only: keys and PSBTs.
- [`CONTRIBUTING.md`](CONTRIBUTING.md): how to propose changes, add to the
  catalog or port DTMF-Signer. Wanted: a [voice pack in your
  language](docs/voice-packs.md) for the PEX.
- [`AUDIT.md`](AUDIT.md): a map for reviewers: the critical files by
  priority, the pinned dependencies and the known gaps.
  [`SECURITY.md`](SECURITY.md): how to report a vulnerability privately.
  [`THIRD_PARTY.md`](THIRD_PARTY.md): third-party code and its licences.
  [`CHANGELOG.md`](CHANGELOG.md): what has changed.

## How it started

Blame a pop song. In ["Catch Catch"](https://www.youtube.com/watch?v=NOiyDlWl534),
K-pop singer Yena uses the beeps of a telephone keypad as part of the
music. Somewhere between the second chorus and the third replay, a very
unmusical question came up: if a song can carry DTMF, why not a Bitcoin
transaction? Add the freshly finished [NDS-Signer](https://github.com/ndssigner/nds-signer),
which had just taught a Nintendo DSi to sign, and DTMF-Signer was the
obvious next step. So yes: this signer exists because someone could not
stop replaying a song. No regrets.

## Sister projects

- [NDS-Signer](https://github.com/ndssigner/nds-signer): an air-gapped
  signer for the Nintendo DSi, signing PSBTs from QR codes or tones; it
  runs SeedSigner's Python. Not the same as DTMF-Signer's own
  [Nintendo DS build](ports/nds/README.md#dtmf-signer-or-nds-signer), which
  runs on every DS.
- [ur-tones](https://github.com/ndssigner/ur-tones): PSBTs and seeds as
  telephone tones, by cable or through the air.
- [SeedCraft](https://github.com/ndssigner/seedcraft): a seed kept as the
  order of some objects, read back by hand or with a web tool.

## Donate

DTMF-Signer is free and has no funding. Donations help keep it going:

<table>
<tr><td align="center"><img src="docs/images/donate-bitcoin.png" width="180" alt="Bitcoin"><br><b>Bitcoin</b><br><code>bc1qx5snc0wlc8cg9gwxhyx27y6pkru8rnngyq7uja</code></td>
<td align="center"><img src="docs/images/donate-lightning.png" width="180" alt="Lightning"><br><b>Lightning</b><br><code>ndssigner@coinos.io</code></td></tr>
</table>

<sub>Lightning wallets without Lightning addresses can use the LNURL:<br><code>LNURL1DP68GURN8GHJ7CM0D9HX7UEWD9HJ7TNHV4KXCTTTDEHHWM30D3H82UNVWQHKUERNWD5KWMN9WGQ8XE42</code></sub>

The same addresses as [NDS-Signer](https://github.com/ndssigner/nds-signer#donate).

## License

- **Software** (the core, `app/`, the ports, the tools and the tests) and
  its documentation: the [MIT licence](LICENSE).
- **Hardware** (circuits, board layouts, printable templates and, later,
  PCB designs, such as [the breadboard layout](hardware/breadboard/README.md)
  and [docs/minimal-hardware.md](docs/minimal-hardware.md)):
  the [CERN-OHL-S v2](LICENSE-HARDWARE), a strongly reciprocal open hardware
  licence. Whoever makes and distributes a modified design must publish its
  sources too.

Third-party parts keep their own terms: libsecp256k1 and qrcodegen (in
`third_party/`) are under the MIT licence, and
`ports/pico/pico_sdk_import.cmake` comes from the Raspberry Pi Pico SDK
(BSD 3-Clause). The 5×7 screen font (`app/ds_font5x7.h`) is not an original
drawing: its glyphs (0x20–0x7E) are the classic 5×7 character-generator
design, widely published.
