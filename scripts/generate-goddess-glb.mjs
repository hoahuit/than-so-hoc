/**
 * Generates an original CC0 Genshin-inspired Crimson Celestial Angel Goddess GLB asset
 * (`public/models/celestial-goddess.glb`) featuring:
 * - High-resolution front-hemisphere UV anime face (768x768 luminous crimson eyes, arched brows, soft lips)
 * - Parted crimson-ruby flowing anime hair with curved bangs & layered locks
 * - Dense 3-tier sculpted S-curved crimson/amber/plum archangel wings
 * - Full 34-bone skeleton + 7 minimal draw-call SkinnedMeshes + looping animations (`idle`, `breathing`, `summon`, `deal`)
 *
 * Run: node scripts/generate-goddess-glb.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// ---------------------------------------------------------------------------
// Minimal Node PNG + Canvas + FileReader shims so GLTFExporter embeds real PNGs
// ---------------------------------------------------------------------------

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  const combined = Buffer.concat([typeBytes, data]);
  crcBuf.writeUInt32BE(crc32(combined), 0);
  return Buffer.concat([lenBuf, combined, crcBuf]);
}

function encodeRGBAtoPNG(width, height, rgbaData) {
  const stride = width * 4;
  const raw = Buffer.alloc(height * (1 + stride));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + stride);
    raw[rowStart] = 0;
    const srcStart = y * stride;
    for (let i = 0; i < stride; i++) {
      raw[rowStart + 1 + i] = rgbaData[srcStart + i];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

if (typeof globalThis.ImageData === 'undefined') {
  globalThis.ImageData = class ImageDataShim {
    constructor(data, width, height) {
      this.data = data;
      this.width = width;
      this.height = height;
    }
  };
}

if (typeof globalThis.OffscreenCanvas === 'undefined') {
  globalThis.OffscreenCanvas = class OffscreenCanvasShim {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this._rgba = new Uint8Array(width * height * 4);
      this._flipY = false;
    }
    getContext() {
      const self = this;
      return {
        translate() {},
        scale(_x, y) {
          if (y < 0) self._flipY = true;
        },
        putImageData(imageData) {
          const w = imageData.width;
          const h = imageData.height;
          self.width = w;
          self.height = h;
          const out = new Uint8Array(w * h * 4);
          const src = imageData.data;
          if (self._flipY) {
            for (let y = 0; y < h; y++) {
              const sy = h - 1 - y;
              out.set(src.subarray(sy * w * 4, (sy + 1) * w * 4), y * w * 4);
            }
          } else {
            out.set(src);
          }
          self._rgba = out;
        },
      };
    }
    async convertToBlob() {
      const png = encodeRGBAtoPNG(this.width, this.height, this._rgba);
      return new Blob([png], { type: 'image/png' });
    }
  };
}

if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReaderShim {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        if (typeof this.onloadend === 'function') {
          this.onloadend({ target: this });
        }
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString('base64');
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
        if (typeof this.onloadend === 'function') {
          this.onloadend({ target: this });
        }
      });
    }
  };
}

// ---------------------------------------------------------------------------
// Math & Procedural Texture Helpers
// ---------------------------------------------------------------------------

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function makeTexture(width, height, paintFn) {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    const v = y / (height - 1);
    for (let x = 0; x < width; x++) {
      const u = x / (width - 1);
      const [r, g, b, a = 255] = paintFn(u, v);
      const idx = (y * width + x) * 4;
      data[idx] = clamp(Math.round(r), 0, 255);
      data[idx + 1] = clamp(Math.round(g), 0, 255);
      data[idx + 2] = clamp(Math.round(b), 0, 255);
      data[idx + 3] = clamp(Math.round(a), 0, 255);
    }
  }
  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-res 768x768 dedicated FRONT-FACE anime texture!
 * Uses planar front projection: u in [0..1] covers face width [-0.115..+0.115],
 * v in [0..1] covers chin-to-forehead [-0.125..+0.125].
 * Every pixel is dedicated strictly to the front face -> ultra crisp Genshin eyes & lips!
 */
function createAnimeFaceTexture() {
  return makeTexture(768, 768, (u, v) => {
    // Luminous porcelain peach skin base
    let r = 255;
    let g = 228;
    let b = 216;

    const fx = u - 0.5;
    const ax = Math.abs(fx);

    // Subtle facial shading: soft warm forehead-to-chin & outer cheek contour
    const sideShade = smoothstep(0.18, 0.45, ax);
    r = lerp(r, 245, sideShade * 0.45);
    g = lerp(g, 206, sideShade * 0.45);
    b = lerp(b, 196, sideShade * 0.45);

    // Rosy peach cheek blush (aligned gently under eye outer corners)
    const blushDx = (ax - 0.21) / 0.12;
    const blushDy = (v - 0.37) / 0.068;
    const blush = Math.exp(-(blushDx * blushDx + blushDy * blushDy) * 1.4) * 0.52;
    r = lerp(r, 244, blush);
    g = lerp(g, 134, blush);
    b = lerp(b, 140, blush);

    // Delicate anime nose: tiny soft bridge highlight + subtle side shadow dot
    const noseHl = Math.hypot(fx / 0.012, (v - 0.415) / 0.045);
    if (noseHl < 1.0) {
      const a = smoothstep(1.0, 0.1, noseHl) * 0.35;
      r = lerp(r, 255, a);
      g = lerp(g, 248, a);
      b = lerp(b, 244, a);
    }
    const noseTip = Math.hypot((fx - 0.008) / 0.011, (v - 0.372) / 0.011);
    if (noseTip < 1.2) {
      const a = smoothstep(1.2, 0.15, noseTip) * 0.52;
      r = lerp(r, 212, a);
      g = lerp(g, 148, a);
      b = lerp(b, 142, a);
    }

    // Soft rose-coral anime lips (upper cupid bow tint + glossy lower lip glow)
    const mouthW = 0.072;
    if (ax < mouthW && Math.abs(v - 0.258) < 0.032) {
      const curve = Math.pow(ax / mouthW, 2) * 0.006;
      const lineDist = Math.abs(v - (0.258 + curve));
      // Parting shadow line
      const partMask = smoothstep(mouthW, 0.01, ax) * smoothstep(0.0045, 0.001, lineDist);
      r = lerp(r, 178, partMask * 0.78);
      g = lerp(g, 76, partMask * 0.78);
      b = lerp(b, 92, partMask * 0.78);

      // Soft tinted upper & plump lower petal lip
      const lipGlow =
        smoothstep(mouthW * 0.92, 0.01, ax) *
        smoothstep(0.022, 0.002, Math.abs(v - (0.252 + curve * 0.4)));
      r = lerp(r, 232, lipGlow * 0.56);
      g = lerp(g, 118, lipGlow * 0.56);
      b = lerp(b, 128, lipGlow * 0.56);
    }

    // ---------------------------------------------------------------------
    // GORGEOUS GENSHIN-STYLE RUBY-CRIMSON EYES
    // Left/Right eye centers at ax = 0.175, v = 0.515 (large expressive ratio!)
    // ---------------------------------------------------------------------
    const exCenter = 0.172;
    const eyCenter = 0.515;
    const ex = (ax - exCenter) / 0.105; // horizontal normalized [-1..1]
    const ey = (v - eyCenter) / 0.068;  // vertical normalized [-1..1]
    // Delicate cat-eye upward tilt near outer corners (ax > exCenter -> positive ex)
    const tiltEy = ey - ex * 0.14;
    const sclShape = Math.hypot(ex * 0.95, tiltEy * 1.06);

    if (ax > 0.045 && ax < 0.315 && v > 0.405 && v < 0.655) {
      // 1. Sclera (bright clean pearl white + soft upper lash drop shadow)
      if (sclShape < 0.94) {
        const dropShadow = smoothstep(0.12, 0.85, tiltEy);
        let sr = lerp(255, 224, dropShadow * 0.55);
        let sg = lerp(254, 214, dropShadow * 0.62);
        let sb = lerp(255, 232, dropShadow * 0.42);

        // Soft rose inner corner accent
        const innerTint = smoothstep(-0.4, -0.95, ex);
        sr = lerp(sr, 250, innerTint * 0.35);
        sg = lerp(sg, 210, innerTint * 0.35);
        sb = lerp(sb, 218, innerTint * 0.35);

        // 2. Ruby-Crimson Jewel Iris (rich vertical gradient + radial fiber shimmer)
        const ix = (ax - 0.168) / 0.062;
        const iy = (v - 0.512) / 0.063;
        const irisR = Math.hypot(ix, iy);
        if (irisR < 1.0) {
          const vert = clamp((iy + 1) * 0.5, 0, 1); // 0 bottom, 1 top
          const angle = Math.atan2(iy, ix);
          const fiber = Math.sin(angle * 22) * 0.5 + 0.5;

          // Upper deep ruby-garnet -> vibrant coral-crimson -> luminous rose-gold crescent bottom
          let ir = lerp(252, 110, smoothstep(0.15, 0.88, vert)) + fiber * 12;
          let ig = lerp(128, 16, smoothstep(0.15, 0.88, vert)) + fiber * 8;
          let ib = lerp(136, 36, smoothstep(0.15, 0.88, vert)) + fiber * 6;

          // Bright lower crescent aura (signature anime jewel glow)
          const crescent = smoothstep(0.56, 0.16, vert) * smoothstep(0.92, 0.38, irisR);
          ir = lerp(ir, 255, crescent * 0.65);
          ig = lerp(ig, 198, crescent * 0.65);
          ib = lerp(ib, 174, crescent * 0.65);

          // Crisp dark crimson outer iris border
          const outerRim = smoothstep(0.76, 0.98, irisR);
          ir = lerp(ir, 48, outerRim * 0.92);
          ig = lerp(ig, 10, outerRim * 0.92);
          ib = lerp(ib, 24, outerRim * 0.92);

          // Deep ruby-black pupil
          const pupil = smoothstep(0.42, 0.28, irisR);
          ir = lerp(ir, 34, pupil);
          ig = lerp(ig, 8, pupil);
          ib = lerp(ib, 20, pupil);

          // Shadow band across top third of iris
          const topShade = smoothstep(0.22, 0.72, iy);
          ir = lerp(ir, 54, topShade * 0.48);
          ig = lerp(ig, 12, topShade * 0.48);
          ib = lerp(ib, 26, topShade * 0.48);

          const irisAlpha = smoothstep(1.0, 0.91, irisR);
          sr = lerp(sr, ir, irisAlpha);
          sg = lerp(sg, ig, irisAlpha);
          sb = lerp(sb, ib, irisAlpha);
        }

        // 3. Multi-Star Anime Eye Catchlights
        const hlBig = Math.hypot((ax - 0.140) / 0.021, (v - 0.542) / 0.022);
        const hlMed = Math.hypot((ax - 0.205) / 0.011, (v - 0.530) / 0.011);
        const hlBot = Math.hypot((ax - 0.194) / 0.009, (v - 0.472) / 0.009);
        const hlAlpha = Math.max(
          smoothstep(1.0, 0.55, hlBig),
          smoothstep(1.0, 0.45, hlMed),
          smoothstep(1.0, 0.4, hlBot) * 0.85
        );
        sr = lerp(sr, 255, hlAlpha);
        sg = lerp(sg, 252, hlAlpha);
        sb = lerp(sb, 250, hlAlpha);

        const sclAlpha = smoothstep(0.94, 0.84, sclShape);
        r = lerp(r, sr, sclAlpha);
        g = lerp(g, sg, sclAlpha);
        b = lerp(b, sb, sclAlpha);
      }

      // 4. Sweeping Winged Upper Eyelashes (dark velvet burgundy-ink)
      const lashCurve = 0.74 - 0.42 * ex * ex + ex * 0.14;
      const lashDist = Math.abs(ey - lashCurve);
      if (ex > -1.05 && ex < 1.24 && lashDist < 0.21) {
        const taper = smoothstep(1.24, 0.65, Math.abs(ex - 0.08));
        const lashAlpha = smoothstep(0.21, 0.06, lashDist) * taper;
        r = lerp(r, 38, lashAlpha);
        g = lerp(g, 12, lashAlpha);
        b = lerp(b, 22, lashAlpha);
      }

      // Delicate double-eyelid crease above eye
      const creaseCurve = 0.96 - 0.36 * ex * ex + ex * 0.14;
      const creaseDist = Math.abs(ey - creaseCurve);
      if (ex > -0.78 && ex < 0.95 && creaseDist < 0.055) {
        const creaseAlpha = smoothstep(0.055, 0.015, creaseDist) * 0.48;
        r = lerp(r, 148, creaseAlpha);
        g = lerp(g, 76, creaseAlpha);
        b = lerp(b, 78, creaseAlpha);
      }

      // Fine lower lash underline
      const lowCurve = -0.68 + 0.32 * ex * ex + ex * 0.12;
      const lowDist = Math.abs(ey - lowCurve);
      if (ex > -0.55 && ex < 0.78 && lowDist < 0.075) {
        const lowAlpha = smoothstep(0.075, 0.02, lowDist) * 0.62;
        r = lerp(r, 98, lowAlpha);
        g = lerp(g, 42, lowAlpha);
        b = lerp(b, 50, lowAlpha);
      }
    }

    // 5. Graceful arched crimson-auburn anime eyebrows
    if (ax > 0.068 && ax < 0.285 && v > 0.59 && v < 0.68) {
      const bx = (ax - 0.175) / 0.105;
      const browCurve = 0.622 - 0.014 * bx * bx + bx * 0.010;
      const browDist = Math.abs(v - browCurve);
      const browTaper = smoothstep(1.0, 0.35, Math.abs(bx));
      const browAlpha = smoothstep(0.010, 0.0025, browDist) * browTaper * 0.88;
      r = lerp(r, 124, browAlpha);
      g = lerp(g, 34, browAlpha);
      b = lerp(b, 42, browAlpha);
    }

    return [r, g, b, 255];
  });
}

/**
 * Rich vibrant crimson-ruby anime hair texture (inspired by reference portrait)
 * with luminous coral-peach angel-ring strand highlights.
 */
function createHairTexture() {
  return makeTexture(256, 256, (u, v) => {
    const strand = Math.sin(u * Math.PI * 38) * 0.5 + 0.5;
    const fine = Math.sin(u * Math.PI * 92 + 1.1) * 0.5 + 0.5;
    // Deep garnet roots/ends -> glowing vermilion-crimson body
    const tipShade = smoothstep(0.35, 0.0, v);
    let r = lerp(212, 128, tipShade) + strand * 18 - fine * 6;
    let g = lerp(58, 22, tipShade) + strand * 8 - fine * 3;
    let b = lerp(68, 42, tipShade) + strand * 6 - fine * 3;

    // Bright sunlit anime hair halo band
    const halo = Math.exp(-Math.pow((v - 0.68) / 0.085, 2)) * (0.4 + 0.6 * strand);
    r = lerp(r, 255, halo * 0.58);
    g = lerp(g, 198, halo * 0.58);
    b = lerp(b, 178, halo * 0.58);
    return [r, g, b, 255];
  });
}

/**
 * Warm ivory ceremonial silk with champagne-gold filigree hem.
 */
function createIvoryRobeTexture() {
  return makeTexture(192, 192, (u, v) => {
    const weave = Math.sin(u * 64) * Math.sin(v * 64) * 3;
    let r = 240 + weave;
    let g = 224 + weave;
    let b = 208 + weave;
    const hemBand = smoothstep(0.14, 0.11, v) * smoothstep(0.01, 0.035, v);
    const pattern = Math.sin(u * Math.PI * 24) * 0.5 + 0.5;
    const goldMask = hemBand * (0.55 + 0.45 * pattern);
    r = lerp(r, 234, goldMask);
    g = lerp(g, 192, goldMask);
    b = lerp(b, 112, goldMask);
    return [r, g, b, 255];
  });
}

/**
 * Deep imperial crimson-burgundy silk with gold diamond brocade motifs.
 */
function createCrimsonRobeTexture() {
  return makeTexture(192, 192, (u, v) => {
    const diamond = Math.abs(((u * 10) % 1) - 0.5) + Math.abs(((v * 10) % 1) - 0.5);
    const motif = smoothstep(0.16, 0.11, diamond) * 0.28;
    const grad = smoothstep(0.0, 1.0, v);
    let r = lerp(84, 158, grad);
    let g = lerp(16, 30, grad);
    let b = lerp(30, 50, grad);
    r = lerp(r, 232, motif);
    g = lerp(g, 190, motif);
    b = lerp(b, 114, motif);
    const trim = smoothstep(0.08, 0.05, v);
    r = lerp(r, 232, trim * 0.9);
    g = lerp(g, 190, trim * 0.9);
    b = lerp(b, 114, trim * 0.9);
    return [r, g, b, 255];
  });
}

/**
 * Lush painted celestial archangel feather texture (inspired by user's crimson-plum-gold wing reference!):
 * deep plum-indigo covert base -> radiant crimson barbs -> molten amber-gold glowing feather tips!
 */
function createWingFeatherTexture() {
  return makeTexture(256, 256, (u, v) => {
    const dx = Math.abs(u - 0.5) * 2.0; // 0 = center quill, 1 = outer vane edge
    // Angled feather barbules fanning outward toward tip (v -> 0 = tip or root depending on geometry)
    const barbWave = Math.sin((dx * 16 - v * 28) * Math.PI) * 0.5 + 0.5;
    const fineBarb = Math.sin((dx * 48 - v * 64) * Math.PI) * 0.5 + 0.5;

    // Color progression from deep twilight plum near root (v=1) -> crimson -> glowing amber-gold tips (v=0)
    const rootPlum = smoothstep(0.45, 0.98, v);
    const tipGold = smoothstep(0.42, 0.04, v);

    let r = lerp(218, 66, rootPlum) + barbWave * 20 - fineBarb * 8;
    let g = lerp(32, 34, rootPlum) + barbWave * 8;
    let b = lerp(52, 82, rootPlum) + barbWave * 12;

    // Fiery amber-gold edge/tip shimmer
    r = lerp(r, 255, tipGold * 0.85);
    g = lerp(g, 186, tipGold * 0.85);
    b = lerp(b, 92, tipGold * 0.85);

    // Center golden quill rib
    const quill = smoothstep(0.065, 0.0, dx);
    r = lerp(r, 255, quill * 0.78);
    g = lerp(g, 224, quill * 0.78);
    b = lerp(b, 165, quill * 0.78);

    // Soft feather edge transparency taper (alpha mask!)
    const silhouetteW = smoothstep(1.0, 0.35, Math.pow(dx, 1.35)) * smoothstep(0.0, 0.08, v);
    const alpha = clamp(silhouetteW * 255, 0, 255);
    return [r, g, b, alpha];
  });
}

// ---------------------------------------------------------------------------
// Skeleton Builder
// ---------------------------------------------------------------------------

function createGoddessSkeleton() {
  const b = {};
  const addBone = (name, parent, x, y, z) => {
    const bone = new THREE.Bone();
    bone.name = name;
    bone.position.set(x, y, z);
    if (parent) parent.add(bone);
    b[name] = bone;
    return bone;
  };

  addBone('Root', null, 0, 0, 0);
  addBone('Hips', b.Root, 0, 0.92, 0);
  addBone('Spine', b.Hips, 0, 0.11, 0);
  addBone('Chest', b.Spine, 0, 0.16, 0);
  addBone('Neck', b.Chest, 0, 0.17, 0);
  addBone('Head', b.Neck, 0, 0.08, 0);

  addBone('HairBackTop', b.Head, 0, 0.09, -0.07);
  addBone('HairBackMid', b.HairBackTop, 0, -0.24, -0.04);
  addBone('HairBackTip', b.HairBackMid, 0, -0.28, -0.02);
  addBone('HairSideL', b.Head, 0.098, 0.04, 0.04);
  addBone('HairSideR', b.Head, -0.098, 0.04, 0.04);
  addBone('Ahoge', b.Head, 0, 0.21, 0.01);

  addBone('ShoulderL', b.Chest, 0.06, 0.13, 0);
  addBone('UpperArmL', b.ShoulderL, 0.08, 0, 0);
  addBone('ForeArmL', b.UpperArmL, 0, -0.23, 0);
  addBone('HandL', b.ForeArmL, 0, -0.22, 0);

  addBone('ShoulderR', b.Chest, -0.06, 0.13, 0);
  addBone('UpperArmR', b.ShoulderR, -0.08, 0, 0);
  addBone('ForeArmR', b.UpperArmR, 0, -0.23, 0);
  addBone('HandR', b.ForeArmR, 0, -0.22, 0);

  addBone('ThighL', b.Hips, 0.08, -0.03, 0);
  addBone('ShinL', b.ThighL, 0, -0.40, 0);
  addBone('FootL', b.ShinL, 0, -0.40, 0);

  addBone('ThighR', b.Hips, -0.08, -0.03, 0);
  addBone('ShinR', b.ThighR, 0, -0.40, 0);
  addBone('FootR', b.ShinR, 0, -0.40, 0);

  addBone('SkirtFront', b.Hips, 0, -0.04, 0.07);
  addBone('SkirtBack', b.Hips, 0, -0.04, -0.07);
  addBone('ObiRibbonL', b.Spine, 0.09, 0.02, -0.09);
  addBone('ObiRibbonR', b.Spine, -0.09, 0.02, -0.09);

  // Articulated 3-segment wings per side
  addBone('WingRootL', b.Chest, 0.065, 0.13, -0.08);
  addBone('WingMidL', b.WingRootL, 0.28, 0.16, -0.08);
  addBone('WingTipL', b.WingMidL, 0.34, 0.04, -0.08);

  addBone('WingRootR', b.Chest, -0.065, 0.13, -0.08);
  addBone('WingMidR', b.WingRootR, -0.28, 0.16, -0.08);
  addBone('WingTipR', b.WingMidR, -0.34, 0.04, -0.08);

  b.Root.updateMatrixWorld(true);

  const orderedBones = Object.values(b);
  const indexMap = new Map(orderedBones.map((bone, idx) => [bone, idx]));
  return { bones: b, orderedBones, indexMap, skeleton: new THREE.Skeleton(orderedBones) };
}

// ---------------------------------------------------------------------------
// Geometry & Skinning Helpers
// ---------------------------------------------------------------------------

function makePart(geom, _unused, indexMap, weightsOrBone) {
  const g = geom.index ? geom.toNonIndexed() : geom;
  g.computeVertexNormals();

  const posAttr = g.getAttribute('position');
  if (!g.getAttribute('uv')) {
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(posAttr.count * 2), 2));
  }

  const count = posAttr.count;
  const skinIndices = new Uint16Array(count * 4);
  const skinWeights = new Float32Array(count * 4);

  if (typeof weightsOrBone === 'function') {
    const v = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      v.fromBufferAttribute(posAttr, i);
      const pairs = weightsOrBone(v);
      let total = 0;
      for (let k = 0; k < 4; k++) {
        if (k < pairs.length) {
          skinIndices[i * 4 + k] = indexMap.get(pairs[k][0]);
          skinWeights[i * 4 + k] = pairs[k][1];
          total += pairs[k][1];
        }
      }
      if (total > 0) {
        for (let k = 0; k < 4; k++) skinWeights[i * 4 + k] /= total;
      } else {
        skinWeights[i * 4] = 1;
      }
    }
  } else if (Array.isArray(weightsOrBone)) {
    for (let i = 0; i < count; i++) {
      let total = 0;
      for (let k = 0; k < 4; k++) {
        if (k < weightsOrBone.length) {
          skinIndices[i * 4 + k] = indexMap.get(weightsOrBone[k][0]);
          skinWeights[i * 4 + k] = weightsOrBone[k][1];
          total += weightsOrBone[k][1];
        }
      }
      if (total > 0) {
        for (let k = 0; k < 4; k++) skinWeights[i * 4 + k] /= total;
      } else {
        skinWeights[i * 4] = 1;
      }
    }
  } else {
    const bIdx = indexMap.get(weightsOrBone);
    for (let i = 0; i < count; i++) {
      skinIndices[i * 4] = bIdx;
      skinWeights[i * 4] = 1;
    }
  }

  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  return g;
}

function posPart(geom, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
  m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
  geom.applyMatrix4(m);
  return geom;
}

/**
 * Sculpts delicate Genshin-style anime skull, soft cheeks & narrow V-chin.
 */
function sculptAnimeHead(geom) {
  const pos = geom.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    y *= 1.09;
    // Slightly flatten front eye plane for crisp anime illustration proportions
    if (z > 0.04) {
      z = lerp(z, 0.108, smoothstep(0.04, 0.118, z) * 0.25);
    }
    // Delicate tapered anime jawline below eyes
    if (y < 0.005) {
      const t = clamp((0.005 - y) / 0.135, 0, 1);
      const jawTaper = 1 - Math.pow(t, 1.15) * 0.54;
      x *= jawTaper;
      if (z > 0) {
        z = z * (1 - t * 0.34) + 0.012 * t;
      } else {
        z *= 1 - t * 0.48;
      }
    }
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  return geom;
}

/**
 * Planar front-hemisphere UV projection for ultra-crisp 768x768 front face!
 * Back vertices sample corner clean skin pixel (0.04, 0.94).
 */
function projectFrontAnimeFaceUVs(geom, centerY) {
  const pos = geom.getAttribute('position');
  const uv = geom.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i) - centerY;
    const z = pos.getZ(i);
    if (z > 0.01) {
      const u = clamp(0.5 + x / 0.225, 0.05, 0.95);
      const v = clamp(0.5 + y / 0.245, 0.05, 0.95);
      uv.setXY(i, u, v);
    } else {
      uv.setXY(i, 0.04, 0.94);
    }
  }
  uv.needsUpdate = true;
}

/**
 * Builds a gracefully arched, cambered 3D wing feather plume (wider middle belly, tapered tip,
 * slight longitudinal arch & natural curl so it reads like lush overlapping plumage instead of flat sticks!).
 */
function createCurvedFeatherGeometry(length, width, archCurve = 0.14) {
  const geom = new THREE.PlaneGeometry(width, length, 2, 7);
  const pos = geom.getAttribute('position');
  const uv = geom.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    const ox = pos.getX(i);
    const oy = pos.getY(i); // [-length/2 .. +length/2]
    // Normalized s from root (0, oy = +length/2) to tip (1, oy = -length/2)
    const s = clamp(0.5 - oy / length, 0, 1);
    // Natural quill profile: swells gently in lower-mid third then tapers smoothly to pointed tip
    const profile = Math.sin(Math.pow(s, 0.65) * Math.PI) * 1.15;
    const nx = ox * Math.max(0.18, profile);
    // Shift down so pivot/root starts at y=0 and extends downwards to y=-length
    const ny = -s * length;
    // Gentle backward S-camber along length
    const nz = -Math.sin(s * Math.PI * 0.85) * archCurve + Math.abs(ox) * 0.18;
    pos.setXYZ(i, nx, ny, nz);
    // Map UV v: root = 1.0, tip = 0.0
    uv.setY(i, 1.0 - s);
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a tapered curved hair lock ribbon that wraps naturally along head/temple curves.
 */
function createCurvedHairLock(length, width, bendZ = 0.025, sweepX = 0.02) {
  const geom = new THREE.PlaneGeometry(width, length, 2, 6);
  const pos = geom.getAttribute('position');
  const uv = geom.getAttribute('uv');
  for (let i = 0; i < pos.count; i++) {
    const ox = pos.getX(i);
    const oy = pos.getY(i);
    const s = clamp(0.5 - oy / length, 0, 1); // 0 top -> 1 tip
    const taper = Math.sin((1 - s * 0.92) * Math.PI * 0.5) * (0.65 + 0.55 * (1 - s));
    const nx = ox * Math.max(0.08, taper) + Math.pow(s, 1.6) * sweepX;
    const ny = -s * length;
    const nz = Math.sin(s * Math.PI * 0.75) * bendZ - Math.abs(ox) * 0.25;
    pos.setXYZ(i, nx, ny, nz);
    uv.setY(i, 1.0 - s);
  }
  geom.computeVertexNormals();
  return geom;
}

// ---------------------------------------------------------------------------
// Character Mesh Builder
// ---------------------------------------------------------------------------

function buildGoddessMeshes(skelData) {
  const { bones, indexMap, skeleton } = skelData;
  const groups = {
    FaceSkin: [],
    Eyelids: [],
    Hair: [],
    IvorySilk: [],
    CrimsonSilk: [],
    GoldOrnament: [],
    WingPlumes: [],
  };

  const wp = (bone) => new THREE.Vector3().setFromMatrixPosition(bone.matrixWorld);

  // -------------------------------------------------------------------------
  // 1. HEAD & FACE (Smooth 44x36 anime head with dedicated 768x768 front UV)
  // -------------------------------------------------------------------------
  const headCenter = wp(bones.Head).add(new THREE.Vector3(0, 0.085, 0));
  const headGeo = sculptAnimeHead(new THREE.SphereGeometry(0.116, 44, 36));
  headGeo.translate(headCenter.x, headCenter.y, headCenter.z);
  projectFrontAnimeFaceUVs(headGeo, headCenter.y);
  groups.FaceSkin.push(makePart(headGeo, null, indexMap, bones.Head));

  // Blinking eyelid shells hidden until periodic blink tick
  for (const side of [-1, 1]) {
    const lid = posPart(
      new THREE.SphereGeometry(0.029, 14, 10, 0, Math.PI, 0, Math.PI * 0.45),
      headCenter.x + side * 0.039,
      headCenter.y + 0.005,
      headCenter.z + 0.095,
      0.12,
      side * 0.22,
      0,
      1.12,
      0.66,
      0.55
    );
    groups.Eyelids.push(makePart(lid, null, indexMap, bones.Head));
  }

  // Slender neck
  const neckGeo = posPart(
    new THREE.CylinderGeometry(0.034, 0.042, 0.11, 16),
    0,
    wp(bones.Neck).y + 0.035,
    0
  );
  groups.FaceSkin.push(makePart(neckGeo, null, indexMap, bones.Neck));

  // Hands
  for (const [_side, handBone] of [
    [1, bones.HandL],
    [-1, bones.HandR],
  ]) {
    const hw = wp(handBone);
    const palm = posPart(
      new THREE.SphereGeometry(0.025, 10, 10),
      hw.x,
      hw.y - 0.028,
      hw.z + 0.005,
      0,
      0,
      0,
      0.72,
      1.5,
      0.55
    );
    groups.FaceSkin.push(makePart(palm, null, indexMap, handBone));
  }

  // Arms & Legs
  for (const [side, thigh, shin, arm] of [
    [1, bones.ThighL, bones.ShinL, bones.UpperArmL],
    [-1, bones.ThighR, bones.ShinR, bones.UpperArmR],
  ]) {
    const tw = wp(thigh);
    const sw = wp(shin);
    const aw = wp(arm);
    const thighGeo = posPart(
      new THREE.CylinderGeometry(0.056, 0.042, 0.42, 14),
      tw.x,
      tw.y - 0.20,
      tw.z
    );
    groups.FaceSkin.push(makePart(thighGeo, null, indexMap, thigh));

    const armSkin = posPart(
      new THREE.CylinderGeometry(0.025, 0.021, 0.23, 12),
      aw.x,
      aw.y - 0.34,
      aw.z
    );
    groups.FaceSkin.push(
      makePart(armSkin, null, indexMap, side > 0 ? bones.ForeArmL : bones.ForeArmR)
    );

    const shinGeo = posPart(
      new THREE.CylinderGeometry(0.042, 0.028, 0.41, 14),
      sw.x,
      sw.y - 0.20,
      sw.z
    );
    groups.CrimsonSilk.push(makePart(shinGeo, null, indexMap, shin));

    const fw = wp(side > 0 ? bones.FootL : bones.FootR);
    const footGeo = posPart(
      new THREE.SphereGeometry(0.035, 12, 10),
      fw.x,
      fw.y + 0.024,
      fw.z + 0.04,
      0,
      0,
      0,
      0.85,
      0.65,
      1.85
    );
    groups.CrimsonSilk.push(
      makePart(footGeo, null, indexMap, side > 0 ? bones.FootL : bones.FootR)
    );
  }

  // -------------------------------------------------------------------------
  // 2. GORGEOUS CRIMSON ANIME HAIR (Center-parted sweeping bangs + flowing locks!)
  // -------------------------------------------------------------------------
  // Hair crown dome sitting cleanly above forehead
  const scalp = posPart(
    new THREE.SphereGeometry(0.128, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56),
    headCenter.x,
    headCenter.y + 0.018,
    headCenter.z - 0.012,
    -0.28,
    0,
    0,
    1.04,
    1.05,
    1.06
  );
  groups.Hair.push(makePart(scalp, null, indexMap, bones.Head));

  // Center-parted sweeping temple bangs (leave eyes & brow center 100% open & expressive!)
  for (const side of [-1, 1]) {
    // Inner wispy bang framing cheek without covering eye
    const innerLock = posPart(
      createCurvedHairLock(0.145, 0.034, 0.02, side * 0.026),
      headCenter.x + side * 0.022,
      headCenter.y + 0.118,
      headCenter.z + 0.098,
      0.16,
      side * 0.22,
      0
    );
    groups.Hair.push(makePart(innerLock, null, indexMap, bones.Head));

    // Mid sweeping bang curving past outer corner of eye
    const midLock = posPart(
      createCurvedHairLock(0.185, 0.046, 0.025, side * 0.034),
      headCenter.x + side * 0.056,
      headCenter.y + 0.112,
      headCenter.z + 0.082,
      0.12,
      side * 0.45,
      0
    );
    groups.Hair.push(makePart(midLock, null, indexMap, bones.Head));

    // Outer temple frame lock hugging jawline cleanly
    const outerLock = posPart(
      createCurvedHairLock(0.24, 0.052, 0.022, side * 0.018),
      headCenter.x + side * 0.088,
      headCenter.y + 0.092,
      headCenter.z + 0.056,
      0.06,
      side * 0.72,
      0
    );
    groups.Hair.push(makePart(outerLock, null, indexMap, bones.Head));
  }

  // Top ahoge strand
  const ahoge = posPart(
    createCurvedHairLock(0.11, 0.022, 0.035, 0.02),
    headCenter.x + 0.008,
    headCenter.y + 0.14,
    headCenter.z + 0.005,
    Math.PI - 0.35,
    0,
    -0.45
  );
  groups.Hair.push(makePart(ahoge, null, indexMap, bones.Ahoge));

  // Long framing side locks cascading over shoulders
  for (const [side, sideBone] of [
    [1, bones.HairSideL],
    [-1, bones.HairSideR],
  ]) {
    const sw = wp(sideBone);
    const lock = posPart(
      createCurvedHairLock(0.42, 0.065, 0.028, side * 0.022),
      sw.x + side * 0.014,
      sw.y + 0.04,
      sw.z + 0.018,
      0.04,
      side * 0.35,
      0
    );
    groups.Hair.push(makePart(lock, null, indexMap, sideBone));
  }

  // Long lush multi-ribbon Back Hair Cascade
  const backStrands = [
    { ox: 0, oz: -0.055, r: 0.135, len: 0.84 },
    { ox: -0.078, oz: -0.038, r: 0.085, len: 0.78 },
    { ox: 0.078, oz: -0.038, r: 0.085, len: 0.78 },
    { ox: -0.042, oz: -0.072, r: 0.092, len: 0.90 },
    { ox: 0.042, oz: -0.072, r: 0.092, len: 0.90 },
  ];
  const topY = wp(bones.HairBackTop).y;
  const midY = wp(bones.HairBackMid).y;
  const tipY = wp(bones.HairBackTip).y;

  for (const st of backStrands) {
    const geom = posPart(
      new THREE.ConeGeometry(st.r, st.len, 12, 10),
      st.ox,
      topY - st.len * 0.44,
      st.oz,
      Math.PI - 0.14,
      0,
      0,
      1,
      1,
      0.40
    );
    groups.Hair.push(
      makePart(geom, null, indexMap, (v) => {
        if (v.y >= midY) {
          const t = smoothstep(topY, midY, v.y);
          return [
            [bones.HairBackTop, 1 - t],
            [bones.HairBackMid, t],
          ];
        }
        const t = smoothstep(midY, tipY, v.y);
        return [
          [bones.HairBackMid, 1 - t],
          [bones.HairBackTip, t],
        ];
      })
    );
  }

  // -------------------------------------------------------------------------
  // 3. TORSO & ELEGANT CELESTIAL SHRINE ROBES
  // -------------------------------------------------------------------------
  const hipsY = wp(bones.Hips).y;
  const spineY = wp(bones.Spine).y;
  const chestY = wp(bones.Chest).y;

  const torsoGeo = posPart(
    new THREE.CylinderGeometry(0.112, 0.086, 0.34, 18, 6),
    0,
    (spineY + chestY) * 0.5 + 0.03,
    0,
    0,
    0,
    0,
    1.08,
    1,
    0.76
  );
  groups.IvorySilk.push(
    makePart(torsoGeo, null, indexMap, (v) => {
      const t = smoothstep(hipsY, chestY + 0.08, v.y);
      return [
        [bones.Spine, 1 - t],
        [bones.Chest, t],
      ];
    })
  );

  const bustGeo = posPart(
    new THREE.SphereGeometry(0.086, 16, 12),
    0,
    chestY + 0.055,
    0.04,
    0,
    0,
    0,
    1.26,
    0.84,
    0.72
  );
  groups.IvorySilk.push(makePart(bustGeo, null, indexMap, bones.Chest));

  const collar = posPart(
    new THREE.TorusGeometry(0.066, 0.015, 10, 20),
    0,
    chestY + 0.14,
    0.012,
    Math.PI * 0.38,
    0,
    0,
    1.05,
    1,
    0.85
  );
  groups.CrimsonSilk.push(makePart(collar, null, indexMap, bones.Chest));

  const obi = posPart(
    new THREE.CylinderGeometry(0.096, 0.102, 0.11, 20),
    0,
    hipsY + 0.075,
    0,
    0,
    0,
    0,
    1.08,
    1,
    0.84
  );
  groups.CrimsonSilk.push(makePart(obi, null, indexMap, bones.Spine));

  const obiBuckle = posPart(
    new THREE.OctahedronGeometry(0.032, 0),
    0,
    hipsY + 0.075,
    0.09,
    0,
    0,
    0,
    1.15,
    1.15,
    0.45
  );
  groups.GoldOrnament.push(makePart(obiBuckle, null, indexMap, bones.Spine));

  const upperSkirt = posPart(
    new THREE.CylinderGeometry(0.104, 0.255, 0.34, 24, 6, true),
    0,
    hipsY - 0.12,
    0,
    0,
    0,
    0,
    1.05,
    1,
    0.92
  );
  groups.IvorySilk.push(
    makePart(upperSkirt, null, indexMap, (v) => {
      const frontBias = clamp(v.z / 0.2, -1, 1);
      const skirtBone = frontBias >= 0 ? bones.SkirtFront : bones.SkirtBack;
      const w = smoothstep(hipsY, hipsY - 0.25, v.y) * 0.72;
      return [
        [bones.Hips, 1 - w],
        [skirtBone, w],
      ];
    })
  );

  const lowerSkirt = posPart(
    new THREE.CylinderGeometry(0.125, 0.34, 0.52, 24, 8, true),
    0,
    hipsY - 0.25,
    -0.01,
    0,
    0,
    0,
    1.04,
    1,
    0.95
  );
  groups.CrimsonSilk.push(
    makePart(lowerSkirt, null, indexMap, (v) => {
      const frontBias = clamp(v.z / 0.24, -1, 1);
      const skirtBone = frontBias >= 0 ? bones.SkirtFront : bones.SkirtBack;
      const w = smoothstep(hipsY - 0.04, hipsY - 0.45, v.y) * 0.85;
      return [
        [bones.Hips, 1 - w],
        [skirtBone, w],
      ];
    })
  );

  for (const [side, upperArm, foreArm] of [
    [1, bones.UpperArmL, bones.ForeArmL],
    [-1, bones.UpperArmR, bones.ForeArmR],
  ]) {
    const uaw = wp(upperArm);
    const faw = wp(foreArm);
    const upperSleeve = posPart(
      new THREE.CylinderGeometry(0.044, 0.072, 0.24, 14),
      uaw.x,
      uaw.y - 0.11,
      uaw.z
    );
    groups.IvorySilk.push(makePart(upperSleeve, null, indexMap, upperArm));

    const bellSleeve = posPart(
      new THREE.ConeGeometry(0.105, 0.29, 12),
      faw.x + side * 0.02,
      faw.y - 0.11,
      faw.z - 0.015,
      0,
      0,
      side * 0.14,
      0.55,
      1,
      1.15
    );
    groups.CrimsonSilk.push(makePart(bellSleeve, null, indexMap, foreArm));
  }

  for (const [side, ribBone] of [
    [1, bones.ObiRibbonL],
    [-1, bones.ObiRibbonR],
  ]) {
    const rw = wp(ribBone);
    const ribbon = posPart(
      new THREE.PlaneGeometry(0.082, 0.62, 4, 10),
      rw.x + side * 0.18,
      rw.y - 0.28,
      rw.z - 0.14,
      0.24,
      side * 0.45,
      side * 0.34
    );
    const ribbonBack = ribbon.clone();
    ribbonBack.rotateY(Math.PI);
    const ribbonMerged = mergeGeometries([ribbon, ribbonBack], false);
    groups.CrimsonSilk.push(makePart(ribbonMerged, null, indexMap, ribBone));
  }

  // -------------------------------------------------------------------------
  // 4. CHAMPAGNE GOLD ORNAMENTS
  // -------------------------------------------------------------------------
  const tiaraArc = posPart(
    new THREE.TorusGeometry(0.116, 0.007, 8, 22, Math.PI * 0.85),
    headCenter.x,
    headCenter.y + 0.086,
    headCenter.z + 0.032,
    Math.PI * 0.35,
    0,
    Math.PI * 0.075
  );
  groups.GoldOrnament.push(makePart(tiaraArc, null, indexMap, bones.Head));

  const crownSpire = posPart(
    new THREE.OctahedronGeometry(0.02, 0),
    headCenter.x,
    headCenter.y + 0.14,
    headCenter.z + 0.09,
    0,
    0,
    0,
    0.75,
    1.55,
    0.42
  );
  groups.GoldOrnament.push(makePart(crownSpire, null, indexMap, bones.Head));

  for (const side of [-1, 1]) {
    const pin = posPart(
      new THREE.OctahedronGeometry(0.017, 0),
      headCenter.x + side * 0.116,
      headCenter.y + 0.048,
      headCenter.z + 0.036,
      0,
      side * 0.4,
      0,
      1,
      1,
      0.45
    );
    groups.GoldOrnament.push(makePart(pin, null, indexMap, bones.Head));
  }

  const haloRing = posPart(
    new THREE.TorusGeometry(0.25, 0.008, 10, 40),
    0,
    headCenter.y + 0.04,
    -0.19
  );
  groups.GoldOrnament.push(makePart(haloRing, null, indexMap, bones.Chest));

  const haloInner = posPart(
    new THREE.TorusGeometry(0.185, 0.005, 8, 32),
    0,
    headCenter.y + 0.04,
    -0.19
  );
  groups.GoldOrnament.push(makePart(haloInner, null, indexMap, bones.Chest));

  // -------------------------------------------------------------------------
  // 5. MAJESTIC 3-TIER SCULPTED CRIMSON-GOLD ARCHANGEL WINGS (32 Curved Plumes!)
  // Matching user's archangel crimson-plum-gold wing reference silhouette:
  // high arched crest rising above shoulders + dense sweeping lower cascading pinions!
  // -------------------------------------------------------------------------
  // Parametric S-curve wing arch points from WingRoot -> WingMid -> WingTip
  const primaryCount = 11; // Long sweeping main arch feathers per wing
  const secondaryCount = 8; // Dense overlapping covert feathers
  const innerCount = 6; // Shoulder collar plumes

  for (const [side, rootBone, midBone, tipBone] of [
    [1, bones.WingRootL, bones.WingMidL, bones.WingTipL],
    [-1, bones.WingRootR, bones.WingMidR, bones.WingTipR],
  ]) {
    const rw = wp(rootBone);

    // Sculpted Golden Filigree Wing Shoulder Crest
    const crestCurve = posPart(
      new THREE.TorusGeometry(0.22, 0.011, 8, 22, Math.PI * 0.78),
      rw.x + side * 0.22,
      rw.y + 0.14,
      rw.z - 0.05,
      0.18,
      side * 0.35,
      side > 0 ? 0.45 : Math.PI - 0.45
    );
    groups.GoldOrnament.push(
      makePart(crestCurve, null, indexMap, [
        [rootBone, 0.65],
        [midBone, 0.35],
      ])
    );

    // Tier A: 11 Long Cascading Primary Pinion Feathers (sweeping high crest -> vertical cascade down past hips!)
    for (let i = 0; i < primaryCount; i++) {
      const u = i / (primaryCount - 1); // 0 = inner shoulder crest -> 1 = high outer tip arcing down
      // S-spline anchor point along the arched wing ridge
      const rx = rw.x + side * (0.08 + u * 0.68 - Math.pow(u, 2.2) * 0.16);
      const ry = rw.y + 0.02 + Math.sin(u * Math.PI * 0.72) * 0.36 - Math.pow(u, 2.4) * 0.18;
      const rz = rw.z - 0.04 - Math.sin(u * Math.PI * 0.6) * 0.14;

      const length = lerp(0.58, 0.96, Math.sin(u * Math.PI * 0.8 + 0.25));
      const width = lerp(0.11, 0.145, Math.sin(u * Math.PI));
      // Angle sweeps from down-inward (~0.15 rad) cleanly out-downward (~0.42..0.72 rad) like archangel wing reference!
      const splayZ = side * lerp(0.18, 0.68, u);
      const twistY = side * lerp(0.28, 0.48, u);

      const feather = posPart(
        createCurvedFeatherGeometry(length, width, 0.16),
        rx,
        ry,
        rz,
        -0.14,
        twistY,
        splayZ
      );
      const wMid = smoothstep(0.0, 0.55, u) * (1 - smoothstep(0.55, 1.0, u));
      const wTip = smoothstep(0.4, 1.0, u);
      const wRoot = Math.max(0, 1 - wMid - wTip);
      groups.WingPlumes.push(
        makePart(feather, null, indexMap, [
          [rootBone, wRoot],
          [midBone, wMid],
          [tipBone, wTip],
        ])
      );
    }

    // Tier B: 8 Dense Overlapping Mid-Covert Feathers (fills wing body luxuriously)
    for (let i = 0; i < secondaryCount; i++) {
      const u = i / (secondaryCount - 1);
      const rx = rw.x + side * (0.06 + u * 0.50);
      const ry = rw.y + 0.04 + Math.sin(u * Math.PI * 0.7) * 0.26;
      const rz = rw.z - 0.01 - u * 0.09;
      const length = lerp(0.42, 0.64, Math.sin(u * Math.PI * 0.8 + 0.2));
      const splayZ = side * lerp(0.22, 0.62, u);
      const feather = posPart(
        createCurvedFeatherGeometry(length, 0.125, 0.12),
        rx,
        ry,
        rz,
        -0.12,
        side * 0.34,
        splayZ
      );
      groups.WingPlumes.push(
        makePart(feather, null, indexMap, [
          [rootBone, 1 - u * 0.7],
          [midBone, u * 0.7],
        ])
      );
    }

    // Tier C: 6 High Golden-Tipped Shoulder Plumes rising crownward behind halo!
    for (let i = 0; i < innerCount; i++) {
      const u = i / (innerCount - 1);
      const rx = rw.x + side * (0.05 + u * 0.34);
      const ry = rw.y + 0.08 + u * 0.28;
      const rz = rw.z + 0.01 - u * 0.05;
      const feather = posPart(
        createCurvedFeatherGeometry(0.32 + u * 0.14, 0.095, 0.08),
        rx,
        ry,
        rz,
        0.15,
        side * 0.26,
        side * lerp(2.2, 1.35, u) // points upward/outward into regal shoulder crest!
      );
      groups.WingPlumes.push(
        makePart(feather, null, indexMap, [
          [rootBone, 1 - u * 0.5],
          [midBone, u * 0.5],
        ])
      );
    }
  }

  // -------------------------------------------------------------------------
  // Merge into 7 Minimal Draw-Call SkinnedMeshes + Materials
  // -------------------------------------------------------------------------
  const faceTex = createAnimeFaceTexture();
  const hairTex = createHairTexture();
  const ivoryTex = createIvoryRobeTexture();
  const crimsonTex = createCrimsonRobeTexture();
  const wingTex = createWingFeatherTexture();

  const materials = {
    FaceSkin: new THREE.MeshStandardMaterial({
      name: 'Mat_Anime_FaceSkin',
      map: faceTex,
      roughness: 0.72,
      metalness: 0.0,
    }),
    Eyelids: new THREE.MeshStandardMaterial({
      name: 'Mat_Anime_Eyelid',
      color: new THREE.Color('#fce0d2'),
      roughness: 0.78,
      metalness: 0.0,
    }),
    Hair: new THREE.MeshStandardMaterial({
      name: 'Mat_Anime_Hair',
      map: hairTex,
      roughness: 0.44,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    IvorySilk: new THREE.MeshStandardMaterial({
      name: 'Mat_Robe_IvorySilk',
      map: ivoryTex,
      roughness: 0.58,
      metalness: 0.04,
      side: THREE.DoubleSide,
    }),
    CrimsonSilk: new THREE.MeshStandardMaterial({
      name: 'Mat_Robe_CrimsonSilk',
      map: crimsonTex,
      roughness: 0.52,
      metalness: 0.08,
      side: THREE.DoubleSide,
    }),
    GoldOrnament: new THREE.MeshStandardMaterial({
      name: 'Mat_Gold_Ornament',
      color: new THREE.Color('#e6bd72'),
      emissive: new THREE.Color('#8f621b'),
      emissiveIntensity: 0.34,
      roughness: 0.24,
      metalness: 0.88,
    }),
    WingPlumes: new THREE.MeshStandardMaterial({
      name: 'Mat_Celestial_Wings',
      map: wingTex,
      transparent: false,
      alphaTest: 0.24,
      emissive: new THREE.Color('#c8364e'),
      emissiveIntensity: 0.32,
      roughness: 0.34,
      metalness: 0.22,
      side: THREE.DoubleSide,
    }),
  };

  const rootGroup = new THREE.Group();
  rootGroup.name = 'CelestialGoddessCharacter';
  rootGroup.add(bones.Root);

  for (const [key, list] of Object.entries(groups)) {
    const rawMerged = mergeGeometries(list, false);
    const merged = mergeVertices(rawMerged, 1e-4);
    rawMerged.dispose();
    const skinned = new THREE.SkinnedMesh(merged, materials[key]);
    skinned.name = `Mesh_${key}`;
    skinned.castShadow = key !== 'WingPlumes';
    skinned.receiveShadow = true;
    skinned.bind(skeleton, new THREE.Matrix4());
    rootGroup.add(skinned);
  }

  return rootGroup;
}

// ---------------------------------------------------------------------------
// Skeletal AnimationClips
// ---------------------------------------------------------------------------

function makeQuatTrack(boneName, times, eulerSamples) {
  const values = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const [rx, ry, rz] of eulerSamples) {
    e.set(rx, ry, rz);
    q.setFromEuler(e);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${boneName}.quaternion`, times, values);
}

function makePosTrack(boneName, times, vecSamples) {
  const values = [];
  for (const [x, y, z] of vecSamples) values.push(x, y, z);
  return new THREE.VectorKeyframeTrack(`${boneName}.position`, times, values);
}

function createAnimationClips(bones) {
  const hipsRestY = bones.Hips.position.y;
  const times4 = [0, 1, 2, 3, 4];

  const idleTracks = [
    makePosTrack('Hips', times4, [
      [0, hipsRestY, 0],
      [0.01, hipsRestY + 0.025, 0],
      [0, hipsRestY + 0.045, 0],
      [-0.01, hipsRestY + 0.025, 0],
      [0, hipsRestY, 0],
    ]),
    makeQuatTrack('Spine', times4, [
      [0.02, 0, 0],
      [0.03, 0.025, -0.02],
      [0.01, 0, 0],
      [0.03, -0.025, 0.02],
      [0.02, 0, 0],
    ]),
    makeQuatTrack('Chest', times4, [
      [0.01, 0, 0],
      [-0.02, 0.02, 0.015],
      [0.02, 0, 0],
      [-0.02, -0.02, -0.015],
      [0.01, 0, 0],
    ]),
    makeQuatTrack('Head', times4, [
      [0.02, 0, 0.02],
      [0.01, 0.04, 0.03],
      [0.03, 0, 0],
      [0.01, -0.04, -0.02],
      [0.02, 0, 0.02],
    ]),
    makeQuatTrack('UpperArmL', times4, [
      [-0.12, 0, 0.34],
      [-0.16, 0.04, 0.38],
      [-0.10, 0, 0.33],
      [-0.15, -0.04, 0.36],
      [-0.12, 0, 0.34],
    ]),
    makeQuatTrack('ForeArmL', times4, [
      [-0.45, 0, -0.18],
      [-0.52, 0, -0.14],
      [-0.42, 0, -0.20],
      [-0.50, 0, -0.15],
      [-0.45, 0, -0.18],
    ]),
    makeQuatTrack('UpperArmR', times4, [
      [-0.12, 0, -0.34],
      [-0.15, 0.04, -0.36],
      [-0.10, 0, -0.33],
      [-0.16, -0.04, -0.38],
      [-0.12, 0, -0.34],
    ]),
    makeQuatTrack('ForeArmR', times4, [
      [-0.45, 0, 0.18],
      [-0.50, 0, 0.15],
      [-0.42, 0, 0.20],
      [-0.52, 0, 0.14],
      [-0.45, 0, 0.18],
    ]),
    makeQuatTrack('HairBackTop', times4, [
      [-0.08, 0, 0],
      [-0.12, 0.04, 0.03],
      [-0.09, 0, 0],
      [-0.12, -0.04, -0.03],
      [-0.08, 0, 0],
    ]),
    makeQuatTrack('HairBackMid', times4, [
      [-0.06, 0, 0],
      [-0.14, 0.05, 0.04],
      [-0.08, 0, 0],
      [-0.13, -0.05, -0.04],
      [-0.06, 0, 0],
    ]),
    makeQuatTrack('ObiRibbonL', times4, [
      [-0.12, 0, 0.12],
      [-0.22, 0.06, 0.22],
      [-0.14, 0, 0.15],
      [-0.20, -0.05, 0.19],
      [-0.12, 0, 0.12],
    ]),
    makeQuatTrack('ObiRibbonR', times4, [
      [-0.12, 0, -0.12],
      [-0.20, -0.05, -0.19],
      [-0.14, 0, -0.15],
      [-0.22, 0.06, -0.22],
      [-0.12, 0, -0.12],
    ]),
    makeQuatTrack('SkirtFront', times4, [
      [-0.04, 0, 0],
      [-0.08, 0, 0.02],
      [-0.05, 0, 0],
      [-0.07, 0, -0.02],
      [-0.04, 0, 0],
    ]),
    makeQuatTrack('SkirtBack', times4, [
      [0.06, 0, 0],
      [0.12, 0, -0.02],
      [0.07, 0, 0],
      [0.11, 0, 0.02],
      [0.06, 0, 0],
    ]),
    // Regal gentle angel wing breathing cycle across 3 joints
    makeQuatTrack('WingRootL', times4, [
      [0.04, -0.10, 0.04],
      [0.08, -0.24, 0.10],
      [0.05, -0.12, 0.05],
      [0.08, -0.22, 0.09],
      [0.04, -0.10, 0.04],
    ]),
    makeQuatTrack('WingMidL', times4, [
      [0, -0.06, 0.02],
      [0, -0.16, 0.06],
      [0, -0.08, 0.02],
      [0, -0.14, 0.05],
      [0, -0.06, 0.02],
    ]),
    makeQuatTrack('WingTipL', times4, [
      [0, -0.05, 0],
      [0, -0.14, 0.05],
      [0, -0.06, 0],
      [0, -0.12, 0.04],
      [0, -0.05, 0],
    ]),
    makeQuatTrack('WingRootR', times4, [
      [0.04, 0.10, -0.04],
      [0.08, 0.24, -0.10],
      [0.05, 0.12, -0.05],
      [0.08, 0.22, -0.09],
      [0.04, 0.10, -0.04],
    ]),
    makeQuatTrack('WingMidR', times4, [
      [0, 0.06, -0.02],
      [0, 0.16, -0.06],
      [0, 0.08, -0.02],
      [0, 0.14, -0.05],
      [0, 0.06, -0.02],
    ]),
    makeQuatTrack('WingTipR', times4, [
      [0, 0.05, 0],
      [0, 0.14, -0.05],
      [0, 0.06, 0],
      [0, 0.12, -0.04],
      [0, 0.05, 0],
    ]),
  ];

  const timesB = [0, 1.5, 3.0];
  const breathingTracks = [
    makeQuatTrack('Chest', timesB, [
      [0.02, 0, 0],
      [-0.045, 0, 0],
      [0.02, 0, 0],
    ]),
    makeQuatTrack('ShoulderL', timesB, [
      [0, 0, 0],
      [0, 0, 0.045],
      [0, 0, 0],
    ]),
    makeQuatTrack('ShoulderR', timesB, [
      [0, 0, 0],
      [0, 0, -0.045],
      [0, 0, 0],
    ]),
  ];

  const timesS = [0, 1.2, 2.4];
  const summonTracks = [
    makePosTrack('Hips', timesS, [
      [0, hipsRestY + 0.06, 0],
      [0, hipsRestY + 0.13, 0],
      [0, hipsRestY + 0.06, 0],
    ]),
    makeQuatTrack('Chest', timesS, [
      [-0.06, 0, 0],
      [-0.12, 0, 0],
      [-0.06, 0, 0],
    ]),
    makeQuatTrack('UpperArmL', timesS, [
      [-0.45, 0, 0.85],
      [-0.58, 0.12, 1.05],
      [-0.45, 0, 0.85],
    ]),
    makeQuatTrack('ForeArmL', timesS, [
      [-0.55, 0, -0.25],
      [-0.40, 0, -0.35],
      [-0.55, 0, -0.25],
    ]),
    makeQuatTrack('UpperArmR', timesS, [
      [-0.45, 0, -0.85],
      [-0.58, -0.12, -1.05],
      [-0.45, 0, -0.85],
    ]),
    makeQuatTrack('ForeArmR', timesS, [
      [-0.55, 0, 0.25],
      [-0.40, 0, 0.35],
      [-0.55, 0, 0.25],
    ]),
    makeQuatTrack('WingRootL', timesS, [
      [0.08, -0.12, 0.06],
      [-0.04, -0.44, 0.22],
      [0.08, -0.12, 0.06],
    ]),
    makeQuatTrack('WingMidL', timesS, [
      [0, -0.06, 0.02],
      [0, -0.28, 0.12],
      [0, -0.06, 0.02],
    ]),
    makeQuatTrack('WingRootR', timesS, [
      [0.08, 0.12, -0.06],
      [-0.04, 0.44, -0.22],
      [0.08, 0.12, -0.06],
    ]),
    makeQuatTrack('WingMidR', timesS, [
      [0, 0.06, -0.02],
      [0, 0.28, -0.12],
      [0, 0.06, -0.02],
    ]),
  ];

  const timesD = [0, 0.8, 1.6];
  const dealTracks = [
    makeQuatTrack('Spine', timesD, [
      [0.02, -0.08, 0],
      [0.04, 0.14, 0],
      [0.02, -0.08, 0],
    ]),
    makeQuatTrack('UpperArmR', timesD, [
      [-0.35, 0, -0.55],
      [-0.78, -0.22, -0.32],
      [-0.35, 0, -0.55],
    ]),
    makeQuatTrack('ForeArmR', timesD, [
      [-0.55, 0, 0.22],
      [-0.22, 0, 0.08],
      [-0.55, 0, 0.22],
    ]),
    makeQuatTrack('UpperArmL', timesD, [
      [-0.18, 0, 0.42],
      [-0.28, 0, 0.56],
      [-0.18, 0, 0.42],
    ]),
  ];

  return [
    new THREE.AnimationClip('idle', 4.0, idleTracks),
    new THREE.AnimationClip('breathing', 3.0, breathingTracks),
    new THREE.AnimationClip('summon', 2.4, summonTracks),
    new THREE.AnimationClip('deal', 1.6, dealTracks),
  ];
}

// ---------------------------------------------------------------------------
// Export GLB
// ---------------------------------------------------------------------------

async function main() {
  const skelData = createGoddessSkeleton();
  const character = buildGoddessMeshes(skelData);
  const animations = createAnimationClips(skelData.bones);

  const scene = new THREE.Scene();
  scene.add(character);
  scene.updateMatrixWorld(true);

  const exporter = new GLTFExporter();
  const glbBuffer = await new Promise((resolve, reject) => {
    exporter.parse(
      scene,
      (result) => resolve(result),
      (err) => reject(err),
      {
        binary: true,
        animations,
        onlyVisible: true,
      }
    );
  });

  const outDir = path.resolve('public/models');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'celestial-goddess.glb');
  fs.writeFileSync(outPath, Buffer.from(glbBuffer));

  const sizeKB = (Buffer.byteLength(glbBuffer) / 1024).toFixed(1);
  console.log(
    `Generated ${outPath} (${sizeKB} KB), animations: ${animations.map((a) => a.name).join(', ')}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
