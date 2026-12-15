import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

// "Deny Everything" - an editorial cartoon drawn pixel by pixel.
// A golden retriever sits proudly in the crater of an exploded sofa
// cushion, fluff everywhere, one paw raised as if swearing innocence.

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 3);

type RGB = [number, number, number];

const INK: RGB = [58, 38, 28];
const WALL: RGB = [246, 222, 178];
const WALL_LOW: RGB = [238, 205, 152];
const FLOOR: RGB = [176, 118, 74];
const FLOOR_LINE: RGB = [148, 94, 56];
const RUG: RGB = [172, 66, 58];
const RUG_IN: RGB = [196, 92, 76];
const SOFA: RGB = [38, 116, 118];
const SOFA_DARK: RGB = [26, 88, 92];
const SOFA_LIGHT: RGB = [62, 142, 142];
const CUSHION: RGB = [48, 132, 130];
const CRATER: RGB = [24, 62, 66];
const FLUFF: RGB = [255, 252, 244];
const FLUFF_SHADE: RGB = [232, 222, 200];
const GOLD: RGB = [232, 168, 76];
const GOLD_DARK: RGB = [196, 128, 48];
const GOLD_LIGHT: RGB = [248, 200, 116];
const CREAM: RGB = [255, 238, 204];
const NOSE: RGB = [44, 30, 30];
const TONGUE: RGB = [240, 128, 140];
const WHITE: RGB = [255, 255, 255];

function set(x: number, y: number, c: RGB): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= W || iy < 0 || iy >= H) return;
  const i = (iy * W + ix) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function rect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  for (let y = Math.floor(y0); y <= y1; y++)
    for (let x = Math.floor(x0); x <= x1; x++) set(x, y, c);
}

function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) set(x, y, c);
    }
  }
}

// Ellipse with a cartoon ink outline.
function blob(cx: number, cy: number, rx: number, ry: number, c: RGB, ow = 5): void {
  ellipse(cx, cy, rx + ow, ry + ow, INK);
  ellipse(cx, cy, rx, ry, c);
}

function rrect(x0: number, y0: number, x1: number, y1: number, r: number, c: RGB): void {
  for (let y = Math.floor(y0); y <= y1; y++) {
    for (let x = Math.floor(x0); x <= x1; x++) {
      const qx = Math.max(x0 + r - x, 0, x - (x1 - r));
      const qy = Math.max(y0 + r - y, 0, y - (y1 - r));
      if (qx * qx + qy * qy <= r * r) set(x, y, c);
    }
  }
}

function rblob(x0: number, y0: number, x1: number, y1: number, r: number, c: RGB, ow = 5): void {
  rrect(x0 - ow, y0 - ow, x1 + ow, y1 + ow, r + ow, INK);
  rrect(x0, y0, x1, y1, r, c);
}

function line(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w / 2, w / 2, c);
  }
}

// Deterministic pseudo-random so the cartoon is identical every run.
let seed = 20261215;
function rnd(): number {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}

// A puff of cushion stuffing: overlapping soft circles with a shaded base.
function fluff(cx: number, cy: number, s: number): void {
  const puffs: Array<[number, number, number]> = [
    [0, 0, 1],
    [-0.8, 0.25, 0.7],
    [0.8, 0.25, 0.72],
    [-0.4, -0.45, 0.66],
    [0.45, -0.42, 0.62],
    [0, 0.45, 0.8],
  ];
  for (const [ox, oy, os] of puffs) {
    ellipse(cx + ox * s, cy + oy * s + 3, s * os, s * os * 0.82, FLUFF_SHADE);
  }
  for (const [ox, oy, os] of puffs) {
    ellipse(cx + ox * s, cy + oy * s, s * os, s * os * 0.82, FLUFF);
  }
}

// ---- room -------------------------------------------------------------
rect(0, 0, W - 1, 700, WALL);
rect(0, 640, W - 1, 700, WALL_LOW);
rect(0, 700, W - 1, H - 1, FLOOR);
for (let i = 0; i < 7; i++) rect(0, 724 + i * 44, W - 1, 727 + i * 44, FLOOR_LINE);
for (let i = 0; i < 9; i++) rect(60 + i * 118, 700, 63 + i * 118, H - 1, FLOOR_LINE);
rect(0, 694, W - 1, 700, INK);

// rug
ellipse(512, 912, 470, 96, INK);
ellipse(512, 908, 462, 90, RUG);
ellipse(512, 908, 396, 70, RUG_IN);
ellipse(512, 908, 330, 52, RUG);

// crooked picture frame, knocked askew by the blast
function picture(): void {
  const cx = 826;
  const cy = 176;
  const ang = 0.16;
  const cos = Math.cos(ang);
  const sin = Math.sin(ang);
  for (let y = cy - 110; y <= cy + 110; y++) {
    for (let x = cx - 140; x <= cx + 140; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const u = dx * cos + dy * sin;
      const v = -dx * sin + dy * cos;
      if (Math.abs(u) <= 118 && Math.abs(v) <= 88) set(x, y, INK);
      if (Math.abs(u) <= 108 && Math.abs(v) <= 78) set(x, y, [122, 74, 44]);
      if (Math.abs(u) <= 94 && Math.abs(v) <= 64) set(x, y, [188, 220, 226]);
      // tiny painted hill + sun inside the frame
      if (Math.abs(u) <= 94 && v > 18 && v <= 64) set(x, y, [116, 168, 96]);
      const sd = (u - 52) * (u - 52) + (v + 34) * (v + 34);
      if (sd <= 18 * 18) set(x, y, [250, 198, 74]);
    }
  }
}
picture();

// floor lamp with fluff landed on the shade
line(128, 700, 128, 330, 10, INK);
ellipse(128, 706, 58, 14, INK);
for (let y = 196; y <= 330; y++) {
  const t = (y - 196) / 134;
  const half = 52 + t * 34;
  rect(128 - half, y, 128 + half, y, [250, 190, 92]);
}
line(76, 196, 180, 196, 7, INK);
line(42, 330, 214, 330, 7, INK);
line(76, 196, 42, 330, 7, INK);
line(180, 196, 214, 330, 7, INK);
fluff(168, 196, 26);

// ---- sofa -------------------------------------------------------------
// legs
rect(168, 756, 196, 812, INK);
rect(828, 756, 856, 812, INK);
// backrest
rblob(150, 330, 874, 640, 56, SOFA_DARK, 6);
rrect(176, 354, 848, 470, 44, SOFA);
// back cushions
rblob(196, 372, 470, 596, 40, CUSHION, 5);
rblob(554, 372, 828, 596, 40, CUSHION, 5);
rrect(222, 396, 444, 470, 32, SOFA_LIGHT);
rrect(580, 396, 802, 470, 32, SOFA_LIGHT);
// seat base
rblob(150, 596, 874, 782, 40, SOFA, 6);
// side seat cushions (survivors)
rblob(188, 576, 420, 700, 34, CUSHION, 5);
rblob(604, 576, 836, 700, 34, CUSHION, 5);
rrect(212, 592, 396, 640, 26, SOFA_LIGHT);
rrect(628, 592, 812, 640, 26, SOFA_LIGHT);
// arms
rblob(108, 470, 232, 760, 52, SOFA_DARK, 6);
rblob(792, 470, 916, 760, 52, SOFA_DARK, 6);
rrect(130, 492, 210, 580, 36, SOFA);
// exploded middle cushion: dark crater with torn rim, wide enough that
// the torn hole still reads around the dog planted in the middle of it
ellipse(512, 650, 178, 88, INK);
ellipse(512, 646, 168, 80, CRATER);
ellipse(512, 660, 132, 56, [16, 44, 48]);
// torn fabric flaps around the crater
const flaps: Array<[number, number, number]> = [
  [398, 612, -0.7],
  [452, 588, -0.25],
  [560, 586, 0.3],
  [626, 614, 0.75],
  [420, 692, -2.6],
  [606, 694, 2.6],
];
for (const [fx, fy, a] of flaps) {
  for (let i = 0; i < 46; i++) {
    const wdt = 20 * (1 - i / 46);
    line(
      fx + Math.cos(a) * i - Math.sin(a) * wdt,
      fy + Math.sin(a) * i + Math.cos(a) * wdt,
      fx + Math.cos(a) * i + Math.sin(a) * wdt,
      fy + Math.sin(a) * i - Math.cos(a) * wdt,
      5,
      CUSHION,
    );
  }
}

// ---- the dog ----------------------------------------------------------
// tail, wagging hard enough to blur, sticking out of the crater's right
for (let i = 0; i < 5; i++) {
  const a = -0.5 + i * 0.24;
  line(606, 640, 606 + Math.cos(a) * 150, 640 + Math.sin(a) * 150, 30 - i * 3, GOLD_DARK);
}
line(606, 640, 742, 566, 34, GOLD);
ellipse(748, 562, 30, 24, GOLD_LIGHT);

// haunches planted in the crater
blob(430, 660, 78, 62, GOLD, 5);
blob(594, 660, 78, 62, GOLD, 5);
// hind paws splayed out front
blob(404, 724, 52, 28, GOLD_LIGHT, 5);
blob(620, 724, 52, 28, GOLD_LIGHT, 5);
for (const px0 of [404, 620]) {
  line(px0 - 18, 706, px0 - 18, 730, 5, GOLD_DARK);
  line(px0 + 4, 704, px0 + 4, 732, 5, GOLD_DARK);
  line(px0 + 24, 706, px0 + 24, 730, 5, GOLD_DARK);
}
// body: proud upright chest
blob(512, 560, 118, 142, GOLD, 6);
ellipse(512, 596, 76, 104, CREAM);
// chest fluff ruff (his own, plus evidence)
fluff(512, 500, 34);

// left front leg down, paw resting on a pile of stuffing like a trophy
line(448, 600, 428, 706, 52, INK);
line(448, 600, 428, 706, 42, GOLD);
blob(426, 716, 40, 26, GOLD_LIGHT, 5);
line(410, 702, 410, 726, 5, GOLD_DARK);
line(432, 700, 432, 728, 5, GOLD_DARK);

// right front leg RAISED: the oath of innocence
line(578, 586, 668, 470, 52, INK);
line(578, 586, 668, 470, 42, GOLD);
blob(678, 452, 42, 48, GOLD_LIGHT, 5);
// toe beans on the raised paw
ellipse(678, 466, 17, 13, [214, 130, 120]);
ellipse(652, 438, 9, 11, [214, 130, 120]);
ellipse(678, 430, 9, 11, [214, 130, 120]);
ellipse(704, 438, 9, 11, [214, 130, 120]);

// ears: long, floppy, darker gold
blob(408, 372, 52, 108, GOLD_DARK, 6);
blob(616, 372, 52, 108, GOLD_DARK, 6);
ellipse(414, 388, 30, 78, GOLD);
ellipse(610, 388, 30, 78, GOLD);

// head
blob(512, 368, 122, 112, GOLD, 6);
ellipse(512, 322, 96, 62, GOLD_LIGHT);
// muzzle
blob(512, 430, 74, 54, CREAM, 5);
// nose
blob(512, 404, 30, 22, NOSE, 4);
ellipse(502, 396, 10, 6, WHITE);
// grin: wide, unbothered, tongue out the side
for (let i = 0; i <= 60; i++) {
  const t = i / 60;
  const a = Math.PI * (0.12 + 0.76 * t);
  ellipse(512 + Math.cos(a) * 56, 424 + Math.sin(a) * 40, 5, 5, INK);
}
line(512, 426, 512, 448, 6, INK);
blob(566, 472, 24, 34, TONGUE, 4);
line(566, 452, 566, 494, 4, [214, 96, 110]);
// eyes: big, shiny, glancing sideways at nobody in particular
blob(458, 356, 21, 25, WHITE, 4);
blob(566, 356, 21, 25, WHITE, 4);
ellipse(466, 360, 12, 15, NOSE);
ellipse(574, 360, 12, 15, NOSE);
ellipse(470, 352, 5, 6, WHITE);
ellipse(578, 352, 5, 6, WHITE);
// raised innocent eyebrows
line(428, 316, 486, 304, 11, GOLD_DARK);
line(538, 304, 596, 316, 11, GOLD_DARK);
// rosy cheeks of a dog with nothing to hide
ellipse(424, 420, 24, 14, [246, 170, 130]);
ellipse(600, 420, 24, 14, [246, 170, 130]);

// torn crater mouths gaping on both sides of the dog, so the exploded
// cushion reads even with him planted in the middle of it
blob(348, 662, 72, 44, CRATER, 5);
blob(676, 662, 72, 44, CRATER, 5);
ellipse(348, 670, 48, 28, [16, 44, 48]);
ellipse(676, 670, 48, 28, [16, 44, 48]);
// jagged torn-fabric ticks around the crater rim
for (let i = 0; i < 14; i++) {
  const a = (i / 14) * Math.PI * 2;
  const x0 = 512 + Math.cos(a) * 196;
  const y0 = 664 + Math.sin(a) * 62;
  if (y0 < 612) continue;
  line(x0, y0, x0 + Math.cos(a) * 26, y0 + Math.sin(a) * 18, 7, SOFA_LIGHT);
}

// ---- evidence, everywhere --------------------------------------------
// fluff wig perched on his head
fluff(512, 252, 44);
fluff(452, 272, 30);
fluff(574, 270, 30);
// fluff moustache under the nose
fluff(476, 448, 15);
fluff(550, 448, 15);
// fluff stuck to ears and chest
fluff(398, 452, 22);
fluff(628, 440, 22);
// drifts piled in the crater and on the seat, kept off the crater rim
fluff(356, 676, 30);
fluff(672, 680, 30);
fluff(300, 640, 32);
fluff(724, 636, 32);
fluff(512, 724, 30);
// drifts on arms and floor
fluff(170, 492, 30);
fluff(854, 488, 30);
fluff(238, 838, 48);
fluff(786, 846, 52);
fluff(512, 866, 44);
fluff(120, 920, 40);
fluff(902, 922, 42);
// airborne fluff, still settling - kept clear of the dog's face so the
// innocent expression stays readable
for (let i = 0; i < 30; i++) {
  const x = 70 + rnd() * 884;
  const y = 70 + rnd() * 580;
  const dx = (x - 512) / 250;
  const dy = (y - 410) / 290;
  if (dx * dx + dy * dy < 1) continue;
  const s = 7 + rnd() * 15;
  fluff(x, y, s);
}
// a few hero puffs framing the dog
fluff(318, 300, 36);
fluff(706, 286, 38);
fluff(262, 520, 32);
fluff(764, 528, 32);

// fluff footprints trailing away from the scene of the crime he did not do
const prints: Array<[number, number, number]> = [
  [640, 792, 0.4],
  [706, 828, 0.5],
  [772, 872, 0.45],
  [846, 908, 0.55],
  [392, 796, -0.4],
  [322, 836, -0.5],
  [252, 880, -0.45],
];
for (const [fx, fy, a] of prints) {
  ellipse(fx, fy, 26, 17, FLUFF_SHADE);
  ellipse(fx, fy - 3, 24, 15, FLUFF);
  for (let t = -1; t <= 1; t++) {
    ellipse(fx + Math.sin(a) * 26 + t * 17, fy - Math.cos(a) * 24, 8, 10, FLUFF);
  }
}
// a tiny halo of innocence over the fluff wig
for (let j = 0; j <= 80; j++) {
  const a = (j / 80) * Math.PI * 2;
  ellipse(512 + Math.cos(a) * 74, 196 + Math.sin(a) * 20, 6, 6, [250, 206, 92]);
}

// ---- PNG encoder (no dependencies) ------------------------------------
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

const raw = new Uint8Array(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
}
const ihdr = new Uint8Array(13);
const ihdrView = new DataView(ihdr.buffer);
ihdrView.setUint32(0, W);
ihdrView.setUint32(4, H);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // color type RGB
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", new Uint8Array(0)),
]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote entry.png (${W}x${H}, ${png.length} bytes)`);
