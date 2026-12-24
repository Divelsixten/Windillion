/*
 * Windillion — True 60 FPS Articulated Pixel-Art Cheetah Rig (v2 · ZERO outline)
 * Pure RGBA pixel-buffer renderer: runs identically in Browser (60 FPS putImageData)
 * and Node.js (frame-by-frame PNG visual QA).
 *
 * v2 Upgrades after visual QA:
 *  - Clean, separated oval spots in real pixel space (ZERO overlapping blotches!)
 *  - Seamless rounded rump, smooth-union hip/shoulder sockets (NO pasted cylinder seams!)
 *  - Full straight soaring front & hind extensions at 0.00 (no cramped frog/elbow bends!)
 *  - Natural horizontal S-wave counterweight tail (no scorpion antenna!)
 *  - Seamless white throat curving continuously from jaw down the racing chest
 *  - Exact 100% locked spots in UV space (zero swimming/flicker at 60 FPS)
 */
(function (root) {
  'use strict';

  const HeadData = (typeof module !== 'undefined' && module.exports)
    ? require('./cheetah-head-data.js')
    : root.CheetahHeadData;

  const W = 280;
  const H = 148;
  const GROUND_Y = 128;

  // Palette matched directly to approved outline-free head.png (avg [223,150,44])
  const COL = {
    rimHi:      [252, 224, 152],
    rim:        [244, 194,  96],
    furHi:      [234, 168,  60],
    fur:        [223, 150,  44],
    furMid:     [196, 122,  32],
    furSh:      [158,  90,  24],
    furDeep:    [118,  62,  18],
    farFur:     [170, 104,  30],
    farMid:     [134,  76,  22],
    farSh:      [ 96,  50,  15],
    belly:      [246, 236, 212],
    bellySh:    [214, 196, 166],
    farBelly:   [198, 178, 146],
    spot:       [ 42,  21,  10],
    spotSoft:   [ 74,  38,  16],
    farSpot:    [ 38,  19,   9],
    pawPad:     [ 72,  42,  24],
    tailWhite:  [250, 244, 228],
    tailWhiteSh:[218, 206, 182],
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Generate cleanly SEPARATED oval/round spots measured directly in approximate PIXELS!
  // This guarantees ZERO blotchy clusters and crisp handcrafted pixel-art rhythm!
  function makeSpotsPx(seed, count, uMin, uMax, vMin, vMax, lenScale, radScale, rMin, rMax, minGapPx) {
    const rnd = mulberry32(seed);
    const out = [];
    let tries = 0;
    while (out.length < count && tries < count * 80) {
      tries++;
      const u = uMin + rnd() * (uMax - uMin);
      const v = vMin + rnd() * (vMax - vMin);
      const r = rMin + rnd() * (rMax - rMin);
      const rx = r * (0.9 + rnd() * 0.35);
      const ry = r * (0.85 + rnd() * 0.30);
      const px = u * lenScale;
      const py = v * radScale;
      let ok = true;
      for (let i = 0; i < out.length; i++) {
        const s = out[i];
        const dx = px - s.px, dy = py - s.py;
        const need = Math.max(rx, ry) + Math.max(s.rx, s.ry) + minGapPx;
        if (dx * dx + dy * dy < need * need) { ok = false; break; }
      }
      if (ok) out.push({ u, v, rx, ry, px, py });
    }
    return out;
  }

  // Cleanly separated pixel-accurate UV-locked spots (never overlap into blobs!)
  const TORSO_SPOTS = [
    // Main torso & flank (len ~ 76px, half-height ~ 14px)
    ...makeSpotsPx(1041, 68, 0.01, 0.99, -0.84, 0.56, 76, 14, 0.95, 1.48, 2.3),
    // Fill any subtle gaps on muscular rump & shoulder
    ...makeSpotsPx(2063, 20, 0.00, 0.24, -0.60, 0.45, 76, 14, 0.95, 1.40, 2.6),
  ];
  // Remove overlaps between the two passes cleanly
  const TORSO_CLEAN = [];
  for (const s of TORSO_SPOTS) {
    let ok = true;
    for (const t of TORSO_CLEAN) {
      const dx = s.px - t.px, dy = s.py - t.py;
      const need = Math.max(s.rx, s.ry) + Math.max(t.rx, t.ry) + 2.0;
      if (dx * dx + dy * dy < need * need) { ok = false; break; }
    }
    if (ok) TORSO_CLEAN.push(s);
  }

  const NECK_SPOTS   = makeSpotsPx(5051, 14, 0.05, 0.92, -0.78, 0.25, 22, 9, 0.85, 1.25, 2.0);
  const THIGH_SPOTS_N= makeSpotsPx(6011, 14, 0.06, 0.92, -0.78, 0.72, 26, 9, 0.95, 1.38, 2.2);
  const CALF_SPOTS_N = makeSpotsPx(6022,  8, 0.08, 0.88, -0.60, 0.60, 24, 5, 0.78, 1.15, 2.0);
  const SHIN_SPOTS_N = makeSpotsPx(6033,  4, 0.12, 0.80, -0.45, 0.45, 15, 3, 0.65, 0.95, 1.9);
  const UARM_SPOTS_N = makeSpotsPx(6044, 11, 0.06, 0.92, -0.72, 0.68, 24, 7, 0.88, 1.28, 2.1);
  const FARM_SPOTS_N = makeSpotsPx(6055,  8, 0.08, 0.88, -0.58, 0.58, 26, 4, 0.74, 1.08, 2.0);

  const THIGH_SPOTS_F= makeSpotsPx(7011, 12, 0.06, 0.92, -0.78, 0.72, 26, 9, 0.95, 1.32, 2.3);
  const CALF_SPOTS_F = makeSpotsPx(7022,  7, 0.08, 0.88, -0.60, 0.60, 24, 5, 0.78, 1.10, 2.1);
  const SHIN_SPOTS_F = makeSpotsPx(7033,  4, 0.12, 0.80, -0.45, 0.45, 15, 3, 0.65, 0.92, 2.0);
  const UARM_SPOTS_F = makeSpotsPx(7044, 10, 0.06, 0.92, -0.72, 0.68, 24, 7, 0.88, 1.22, 2.2);
  const FARM_SPOTS_F = makeSpotsPx(7055,  7, 0.08, 0.88, -0.58, 0.58, 26, 4, 0.74, 1.05, 2.1);

  // Smooth periodic cubic interpolation (Catmull-Rom)
  function catmullCyclic(arr, phase) {
    const n = arr.length;
    const p = ((phase % 1) + 1) % 1 * n;
    const i1 = Math.floor(p) % n;
    const i0 = (i1 - 1 + n) % n;
    const i2 = (i1 + 1) % n;
    const i3 = (i1 + 2) % n;
    const t = p - Math.floor(p);
    const t2 = t * t, t3 = t2 * t;
    const p0 = arr[i0], p1 = arr[i1], p2 = arr[i2], p3 = arr[i3];
    return 0.5 * (
      (2 * p1) +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3
    );
  }

  function solveIK(ax, ay, tx, ty, L1, L2, bendSign) {
    let dx = tx - ax, dy = ty - ay;
    const maxD = (L1 + L2) * 0.988;
    const minD = Math.abs(L1 - L2) + 0.01;
    let d = Math.hypot(dx, dy);
    if (d < minD) {
      if (d < 1e-4) { dx = 0; dy = 1; d = 1; }
      tx = ax + (dx / d) * minD;
      ty = ay + (dy / d) * minD;
      d = minD;
    } else if (d > maxD) {
      tx = ax + (dx / d) * maxD;
      ty = ay + (dy / d) * maxD;
      d = maxD;
    }
    const baseAng = Math.atan2(ty - ay, tx - ax);
    const cosA = Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)));
    const angA = Math.acos(cosA);
    const jAng = baseAng + bendSign * angA;
    return {
      jx: ax + Math.cos(jAng) * L1,
      jy: ay + Math.sin(jAng) * L1,
      ex: tx,
      ey: ty,
    };
  }

  // 8-keyframe biomechanical rotary gallop splines (tuned to real slow-mo cheetah footage!)
  //  0.000 = FULL EXTENDED SUSPENSION (long arrow-straight reach forward & straight kick back!)
  //  0.125 = front reach down (near front touches dirt ahead)
  //  0.250 = front stance / pull (weight over shoulder, hind thighs driving under)
  //  0.375 = GATHERED SUSPENSION (tightly coiled C-spine, all 4 paws airborne crossing under belly!)
  //  0.500 = hind reach forward (hind paws shoot past elbows)
  //  0.625 = hind plant / strike (back paw plants ahead of hips)
  //  0.750 = explosive hind push-off (back leg drives straight behind, spine uncoiling!)
  //  0.875 = airborne launch (toes flick off dirt, front legs shooting long forward!)
  const K_BODY_Y    = [-16.5,  -7.5,  -4.0, -12.5, -13.5,  -7.5,  -6.0, -13.5];
  const K_PITCH     = [  0.01,  0.10,  0.05, -0.05, -0.08, -0.05, -0.10, -0.03];
  const K_SPINE_LEN = [ 82.0,  76.0,  68.0,  58.0,  57.0,  66.0,  75.0,  81.0];
  const K_SPINE_ARC = [  6.0,   2.0,  -4.0, -11.5, -11.5,  -5.0,   1.5,   5.5];
  const K_HIP_DY    = [  1.5,   1.0,   2.0,   4.0,   2.5,   0.0,  -2.0,  -0.5];
  const K_SHL_DY    = [ -1.0,   3.0,   2.0,  -1.5,  -4.0,  -4.5,  -3.5,  -2.5];
  const K_HEAD_DY   = [ -1.0,   1.5,   2.0,  -1.0,  -2.5,  -3.0,  -2.5,  -2.0];
  const K_HEAD_ANG  = [  0.01,  0.05,  0.03, -0.02, -0.03, -0.03, -0.02,  0.00];

  // Long sweeping cheetah paws! (Extended 0.0 reaches STRAIGHT out to +82 & -85!)
  // Front NEAR (leading right)
  const K_FN_X = [ 82,  66,  20,  -8, -10,  16,  54,  79];
  const K_FN_Y = [-14,  -1,   0, -10, -16, -20, -20, -21];
  // Front FAR (trailing front)
  const K_FF_X = [ 71,  72,  35,   2,  -8,   4,  40,  67];
  const K_FF_Y = [-10,  -9,   0,  -5, -15, -20, -15, -14];

  // Hind NEAR (leading back)
  const K_HN_X = [-85, -60, -16,  10,  16,  -6, -56, -84];
  const K_HN_Y = [-18, -22, -12,  -9,  -1,   0,  -1, -14];
  // Hind FAR (trailing back)
  const K_HF_X = [-73, -68, -30,   2,  20,   6, -36, -72];
  const K_HF_Y = [-12, -18, -14,  -8,   0,  -2,  -8, -11];

  // Natural horizontal S-wave counterweight tail (NEVER points straight up like an antenna!)
  // Angles around -PI (-3.14 = straight left), slightly up (-2.88) when extended, slightly lower (-3.32) when coiled
  const K_TAIL_ANG  = [-2.88, -2.96, -3.08, -3.32, -3.38, -3.18, -2.98, -2.90];
  const K_TAIL_CURL = [  0.07,  0.10,  0.14,  0.16,  0.12,  0.10,  0.08,  0.06];

  function putPx(buf, x, y, col) {
    x |= 0; y |= 0;
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const i = (y * W + x) * 4;
    buf[i]     = col[0];
    buf[i + 1] = col[1];
    buf[i + 2] = col[2];
    buf[i + 3] = 255;
  }

  function mixCol(a, b, t) {
    return [
      (a[0] + (b[0] - a[0]) * t) | 0,
      (a[1] + (b[1] - a[1]) * t) | 0,
      (a[2] + (b[2] - a[2]) * t) | 0,
    ];
  }

  // Draw tapered anatomical capsule with optional smooth fade-in at top socket (no hard seam!)
  function drawBoneCapsule(buf, ax, ay, bx, by, rA, rB, spots, isFar, opts) {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    if (len < 0.5) return;
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;
    const maxR = Math.max(rA, rB) + 2.0;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - maxR));
    const x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + maxR));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - maxR));
    const y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by) + maxR));
    const bulge = (opts && opts.bulge) || 0;
    const bellyWhite = (opts && opts.bellyWhite) || false;
    const softShade = (opts && opts.softShade) || false;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - ax, py = y + 0.5 - ay;
        const proj = px * ux + py * uy;
        const u = proj / len;
        if (u < -0.22 || u > 1.18) continue;
        const uc = Math.max(0, Math.min(1, u));
        const r = rA + (rB - rA) * uc + bulge * Math.sin(uc * Math.PI);
        const cx = ax + ux * (uc * len);
        const cy = ay + uy * (uc * len);
        const rx = x + 0.5 - cx, ry = y + 0.5 - cy;
        const dist = Math.hypot(rx, ry);
        const perp = rx * nx + ry * ny;
        if (dist > r) continue;

        const invD = dist > 0.01 ? 1 / dist : 0;
        const wx = rx * invD, wy = ry * invD;
        const sun = (-wy * 0.85 + wx * 0.25) * (dist / Math.max(0.5, r));

        let c;
        if (isFar) {
          if (bellyWhite && wy > 0.50 && dist > r * 0.42) c = COL.farBelly;
          else if (sun > 0.42) c = COL.farFur;
          else if (sun > -0.18) c = COL.farMid;
          else c = COL.farSh;
        } else if (softShade) {
          // Seamless upper-limb golden-ochre shading (NO dark horizontal rim on top!)
          const topGlow = (1 - uc) * 0.25;
          if (sun - topGlow > 0.80) c = COL.rim;
          else if (sun > 0.22) c = COL.furHi;
          else if (sun > -0.42) c = COL.fur;
          else c = COL.furMid;
        } else {
          if (bellyWhite && wy > 0.36 && dist > r * 0.26) c = wy > 0.68 ? COL.belly : COL.bellySh;
          else if (sun > 0.65) c = COL.rim;
          else if (sun > 0.32) c = COL.furHi;
          else if (sun > -0.12) c = COL.fur;
          else if (sun > -0.48) c = COL.furMid;
          else c = COL.furSh;
        }

        const vNorm = perp / Math.max(1, r);
        if (spots && !(bellyWhite && wy > 0.32)) {
          for (let i = 0; i < spots.length; i++) {
            const s = spots[i];
            const su = (u - s.u) * len;
            const sv = (vNorm - s.v) * r;
            const q = (su * su) / (s.rx * s.rx) + (sv * sv) / (s.ry * s.ry);
            if (q <= 1.0) {
              c = isFar ? COL.farSpot : (q < 0.72 ? COL.spot : COL.spotSoft);
              break;
            }
          }
        }
        putPx(buf, x, y, c);
      }
    }
  }

  function drawPaw(buf, x, y, angle, isFar, stretch) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const rx = 4.6 + (stretch || 0);
    const ry = 2.4;
    const x0 = Math.max(0, Math.floor(x - 7)), x1 = Math.min(W - 1, Math.ceil(x + 7));
    const y0 = Math.max(0, Math.floor(y - 5)), y1 = Math.min(H - 1, Math.ceil(y + 5));
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const dx = px + 0.5 - x, dy = py + 0.5 - y;
        const lx = dx * c + dy * s;
        const ly = -dx * s + dy * c;
        const d = (lx * lx) / (rx * rx) + (ly * ly) / (ry * ry);
        if (d > 1) continue;
        let col;
        if (ly > 0.85) col = COL.pawPad;
        else if (isFar) col = ly < -0.6 ? COL.farFur : COL.farMid;
        else col = ly < -0.8 ? COL.rim : (ly < 0.1 ? COL.furHi : COL.fur);
        putPx(buf, px, py, col);
      }
    }
  }

  // Flexible spine-driven torso with SMOOTH rounded rump & chest caps (zero square cuts!)
  function drawTorso(buf, sp) {
    const bx0 = sp.hx, by0 = sp.hy;
    const bx1 = sp.hx + (sp.sx - sp.hx) * 0.33, by1 = sp.hy + (sp.sy - sp.hy) * 0.33 + sp.arc * 1.12;
    const bx2 = sp.hx + (sp.sx - sp.hx) * 0.67, by2 = sp.hy + (sp.sy - sp.hy) * 0.67 + sp.arc * 1.04;
    const bx3 = sp.sx, by3 = sp.sy;

    const SAMPLES = 72;
    const pts = new Array(SAMPLES + 1);
    for (let i = 0; i <= SAMPLES; i++) {
      const u = i / SAMPLES, om = 1 - u;
      const x = om*om*om*bx0 + 3*om*om*u*bx1 + 3*om*u*u*bx2 + u*u*u*bx3;
      const y = om*om*om*by0 + 3*om*om*u*by1 + 3*om*u*u*by2 + u*u*u*by3;
      const tx = 3*om*om*(bx1-bx0) + 6*om*u*(bx2-bx1) + 3*u*u*(bx3-bx2);
      const ty = 3*om*om*(by1-by0) + 6*om*u*(by2-by1) + 3*u*u*(by3-by2);
      const tl = Math.hypot(tx, ty) || 1;
      const topR = 11.4
        + 2.5 * Math.exp(-Math.pow((u - 0.13) / 0.16, 2))
        - 1.8 * Math.exp(-Math.pow((u - 0.44) / 0.18, 2))
        + 2.5 * Math.exp(-Math.pow((u - 0.85) / 0.18, 2));
      const botR = 12.6
        + 2.6 * Math.exp(-Math.pow((u - 0.13) / 0.17, 2))
        - 4.9 * Math.exp(-Math.pow((u - 0.37) / 0.18, 2))
        + 5.2 * Math.exp(-Math.pow((u - 0.80) / 0.22, 2));
      pts[i] = { x, y, nx: -ty / tl, ny: tx / tl, topR, botR };
    }

    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    for (let i = 0; i <= SAMPLES; i++) {
      const p = pts[i];
      const pad = Math.max(p.topR, p.botR) + 5;
      if (p.x - pad < x0) x0 = p.x - pad;
      if (p.x + pad > x1) x1 = p.x + pad;
      if (p.y - pad < y0) y0 = p.y - pad;
      if (p.y + pad > y1) y1 = p.y + pad;
    }
    x0 = Math.max(0, Math.floor(x0)); x1 = Math.min(W - 1, Math.ceil(x1));
    y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(H - 1, Math.ceil(y1));

    const spineLen = Math.hypot(sp.sx - sp.hx, sp.sy - sp.hy) || 74;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        let bestI = 0, bestD2 = 1e9;
        for (let i = 0; i <= SAMPLES; i += 2) {
          const dx = px - pts[i].x, dy = py - pts[i].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestD2) { bestD2 = d2; bestI = i; }
        }
        for (let i = Math.max(0, bestI - 2); i <= Math.min(SAMPLES, bestI + 2); i++) {
          const dx = px - pts[i].x, dy = py - pts[i].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < bestD2) { bestD2 = d2; bestI = i; }
        }
        const p = pts[bestI];
        const u = bestI / SAMPLES;
        const dx = px - p.x, dy = py - p.y;
        const signed = dx * p.nx + dy * p.ny;
        const rad = signed < 0 ? p.topR : p.botR;

        // Smooth rounded rump/chest sphere caps (ZERO vertical stump!)
        let dNorm;
        if (bestI === 0) dNorm = Math.hypot(dx, dy) / rad;
        else if (bestI === SAMPLES) dNorm = Math.hypot(dx, dy) / rad;
        else dNorm = Math.abs(signed) / rad;
        if (dNorm > 1.0) continue;

        const v = Math.max(-1, Math.min(1, signed / Math.max(1, rad)));
        const bellyLine = 0.50 - 0.14 * Math.exp(-Math.pow((u - 0.37) / 0.20, 2)) - 0.22 * Math.pow(u, 2.4);

        let c;
        if (v > bellyLine + 0.08) {
          c = v > 0.80 ? COL.bellySh : COL.belly;
        } else if (v > bellyLine - 0.04) {
          c = COL.furHi;
        } else if (v < -0.85) {
          c = COL.rimHi;
        } else if (v < -0.66) {
          c = COL.rim;
        } else if (v < -0.26) {
          c = COL.furHi;
        } else if (v < 0.20) {
          c = COL.fur;
        } else if (v < 0.44) {
          c = COL.furMid;
        } else {
          c = COL.furSh;
        }

        // Subtle muscle contour shading on rump curve
        if (bestI === 0 && dNorm > 0.72) {
          c = mixCol(c, dy < 0 ? COL.rim : COL.furSh, 0.32);
        }

        // Crisp separated UV-locked spots across entire torso (use real tangent distance on end caps so spots NEVER streak!)
        if (v < bellyLine + 0.18) {
          const tnx = p.ny, tny = -p.nx; // spine forward tangent
          const capDist = (bestI === 0 || bestI === SAMPLES) ? (dx * tnx + dy * tny) : 0;
          for (let i = 0; i < TORSO_CLEAN.length; i++) {
            const s = TORSO_CLEAN[i];
            const su = (u - s.u) * spineLen + capDist;
            const sv = (v - s.v) * rad;
            const q = (su * su) / (s.rx * s.rx) + (sv * sv) / (s.ry * s.ry);
            if (q <= 1.0) {
              c = q < 0.70 ? COL.spot : COL.spotSoft;
              break;
            }
          }
        }
        putPx(buf, x, y, c);
      }
    }
  }

  function drawNeck(buf, sx, sy, hx, hy) {
    drawBoneCapsule(buf, sx, sy, hx, hy, 10.6, 8.2, NECK_SPOTS, false, {
      bellyWhite: true,
      bulge: 1.0,
    });
  }

  // Graceful horizontal S-wave counterweight tail with alternating rings & bright white tip
  function drawTail(buf, rx, ry, baseAngle, curl, phase) {
    const SEGS = 13;
    const SEG_LEN = 5.4;
    let cx = rx, cy = ry;
    let ang = baseAngle;
    const wave = Math.sin(phase * Math.PI * 2 + 0.4) * 0.05;
    const pts = [{ x: cx, y: cy, r: 4.1 }];
    for (let i = 1; i <= SEGS; i++) {
      const f = i / SEGS;
      // Curves smoothly upward toward the white tip like a real sprinting cheetah rudder!
      ang += curl * (0.04 + Math.pow(f, 1.35) * 0.24) + wave * Math.sin(f * Math.PI * 1.5);
      cx += Math.cos(ang) * SEG_LEN;
      cy += Math.sin(ang) * SEG_LEN;
      const r = 4.0 - f * 1.4 + (i >= SEGS - 1 ? 0.35 : 0);
      pts.push({ x: cx, y: cy, r });
    }
    for (let i = 0; i < SEGS; i++) {
      const a = pts[i], b = pts[i + 1];
      const f0 = i / SEGS;
      const maxR = Math.max(a.r, b.r) + 1;
      const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - maxR));
      const x1 = Math.min(W - 1, Math.ceil(Math.max(a.x, b.x) + maxR));
      const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - maxR));
      const y1 = Math.min(H - 1, Math.ceil(Math.max(a.y, b.y) + maxR));
      const dx = b.x - a.x, dy = b.y - a.y, l2 = dx*dx + dy*dy || 1;
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const t = Math.max(0, Math.min(1, ((x + 0.5 - a.x)*dx + (y + 0.5 - a.y)*dy) / l2));
          const px = a.x + dx * t, py = a.y + dy * t;
          const r = a.r + (b.r - a.r) * t;
          const d = Math.hypot(x + 0.5 - px, y + 0.5 - py);
          if (d > r) continue;
          const u = f0 + t / SEGS;
          const sun = -((y + 0.5 - py) / Math.max(0.5, r));
          let c;
          if (u > 0.87) {
            c = sun > -0.25 ? COL.tailWhite : COL.tailWhiteSh;
          } else {
            const ringWave = Math.sin((u - 0.14) * 32.5);
            const isRing = u > 0.24 && ringWave > 0.12;
            const isBaseSpot = u <= 0.24 && Math.sin(u * 46) > 0.40 && Math.abs(sun) < 0.70;
            if (isRing || isBaseSpot) c = sun > 0.45 ? COL.spotSoft : COL.spot;
            else c = sun > 0.45 ? COL.rim : (sun > -0.25 ? COL.furHi : COL.furMid);
          }
          putPx(buf, x, y, c);
        }
      }
    }
  }

  function drawHeadSprite(buf, hx, hy, angle, scale) {
    if (!HeadData) return;
    const sw = HeadData.w, sh = HeadData.h, pal = HeadData.pal, px = HeadData.px;
    const pivotX = 11.5, pivotY = 20.5;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const dw = Math.ceil(sw * scale) + 4;
    const dh = Math.ceil(sh * scale) + 4;
    const x0 = Math.max(0, Math.floor(hx - dw * 0.45));
    const x1 = Math.min(W - 1, Math.ceil(hx + dw * 0.90));
    const y0 = Math.max(0, Math.floor(hy - dh * 0.82));
    const y1 = Math.min(H - 1, Math.ceil(hy + dh * 0.55));
    const invS = 1 / scale;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x + 0.5 - hx) * invS;
        const dy = (y + 0.5 - hy) * invS;
        const sx = Math.floor(pivotX + dx * cos + dy * sin);
        const sy = Math.floor(pivotY - dx * sin + dy * cos);
        if (sx < 0 || sx >= sw || sy < 0 || sy >= sh) continue;
        const idx = px[sy * sw + sx];
        if (idx < 0) continue;
        putPx(buf, x, y, pal[idx]);
      }
    }
  }

  function drawHindLeg(buf, hipX, hipY, pawX, pawY, isFar) {
    const reach = Math.hypot(pawX - hipX, pawY - hipY);
    const hockBack = Math.max(2, 11 - Math.max(0, (pawX - hipX) * 0.18));
    const hockUp = Math.min(18, Math.max(8, 12 + (reach - 50) * 0.05));
    const hockX = pawX - hockBack * 0.60;
    const hockY = pawY - hockUp;
    // Knee bends forward (+X, bendSign -1)
    const ik = solveIK(hipX, hipY, hockX, hockY, 29.0, 29.0, -1);

    drawBoneCapsule(buf, hipX, hipY, ik.jx, ik.jy, 9.6, 4.7, isFar ? THIGH_SPOTS_F : THIGH_SPOTS_N, isFar, {
      bulge: 1.4,
      softShade: !isFar,
    });
    drawBoneCapsule(buf, ik.jx, ik.jy, ik.ex, ik.ey, 4.6, 2.8, isFar ? CALF_SPOTS_F : CALF_SPOTS_N, isFar);
    drawBoneCapsule(buf, ik.ex, ik.ey, pawX, pawY - 1.2, 2.8, 2.4, isFar ? SHIN_SPOTS_F : SHIN_SPOTS_N, isFar);
    const planted = pawY >= GROUND_Y - 2;
    const pAng = planted ? 0 : Math.max(-0.55, Math.min(0.65, (hipX - pawX) * 0.008));
    drawPaw(buf, pawX + 1.5, pawY - 0.5, pAng, isFar, planted ? 0.6 : 0.0);
  }

  function drawFrontLeg(buf, shX, shY, pawX, pawY, isFar) {
    // Sleek racing proportions: slender longer forearm!
    const ik = solveIK(shX, shY, pawX, pawY - 1.5, 25.5, 31.0, +1);
    drawBoneCapsule(buf, shX, shY, ik.jx, ik.jy, 6.8, 3.9, isFar ? UARM_SPOTS_F : UARM_SPOTS_N, isFar, {
      bulge: 0.6,
      softShade: !isFar,
    });
    drawBoneCapsule(buf, ik.jx, ik.jy, ik.ex, ik.ey, 4.0, 2.5, isFar ? FARM_SPOTS_F : FARM_SPOTS_N, isFar);
    const planted = pawY >= GROUND_Y - 2;
    const pAng = planted ? 0 : Math.max(-0.45, Math.min(0.55, (pawX - shX) * 0.006));
    drawPaw(buf, pawX + 1.8, pawY - 0.5, pAng, isFar, planted ? 0.5 : 0.0);
  }

  function getKinematics(phase) {
    const p = ((phase % 1) + 1) % 1;
    const cx = W * 0.50;
    const bodyY = GROUND_Y - 40 + catmullCyclic(K_BODY_Y, p);
    const span  = catmullCyclic(K_SPINE_LEN, p);
    const arc   = catmullCyclic(K_SPINE_ARC, p);
    const hipDY = catmullCyclic(K_HIP_DY, p);
    const shlDY = catmullCyclic(K_SHL_DY, p);
    const pitch = catmullCyclic(K_PITCH, p);

    const hx = cx - span * 0.48;
    const hy = bodyY + hipDY + Math.sin(pitch) * -10;
    const sx = cx + span * 0.52;
    const sy = bodyY + shlDY + Math.sin(pitch) * 10;

    // Nestled tightly onto forward shoulder ridge for sleek predator silhouette
    const neckX = sx + 14.0;
    const neckY = sy - 5.2 + catmullCyclic(K_HEAD_DY, p) * 0.50;
    const headAng = catmullCyclic(K_HEAD_ANG, p);

    const paw = (kx, ky) => ({
      x: cx + catmullCyclic(kx, p),
      y: Math.min(GROUND_Y, GROUND_Y + catmullCyclic(ky, p)),
    });

    const fn = paw(K_FN_X, K_FN_Y);
    const ff = paw(K_FF_X, K_FF_Y);
    const hn = paw(K_HN_X, K_HN_Y);
    const hf = paw(K_HF_X, K_HF_Y);

    const spread = Math.max(fn.x, ff.x, hn.x, hf.x) - Math.min(fn.x, ff.x, hn.x, hf.x);
    const anyPlanted = (fn.y >= GROUND_Y - 1.5 || ff.y >= GROUND_Y - 1.5 || hn.y >= GROUND_Y - 1.5 || hf.y >= GROUND_Y - 1.5);
    const lift = Math.max(0, GROUND_Y - 40 - bodyY);

    return {
      cx, bodyY, hx, hy, sx, sy, arc,
      neckX, neckY, headAng,
      fn, ff, hn, hf,
      tailAng: catmullCyclic(K_TAIL_ANG, p),
      tailCurl: catmullCyclic(K_TAIL_CURL, p),
      spread, anyPlanted, lift, phase: p,
    };
  }

  function renderFrame(buf, phase) {
    buf.fill(0);
    const k = getKinematics(phase);

    // 1. Tail rooted smoothly on upper rump
    drawTail(buf, k.hx - 4, k.hy - 7, k.tailAng, k.tailCurl, k.phase);

    // 2. Far legs (shaded warm-umber for clear 3D depth)
    drawHindLeg(buf, k.hx + 4, k.hy + 2, k.hf.x, k.hf.y, true);
    drawFrontLeg(buf, k.sx - 2, k.sy + 4, k.ff.x, k.ff.y, true);

    // 3. Spine-driven torso (sunlit rim, golden ochre, cream tucked belly, separated locked spots)
    drawTorso(buf, k);

    // 4. Sleek arched neck seamlessly carrying head & white throat
    drawNeck(buf, k.sx + 2, k.sy + 1, k.neckX, k.neckY + 2.5);

    // 5. Near legs (rounded seamless sockets melted into torso fur!)
    drawHindLeg(buf, k.hx + 4, k.hy + 2, k.hn.x, k.hn.y, false);
    drawFrontLeg(buf, k.sx - 3, k.sy + 4, k.fn.x, k.fn.y, false);

    // 6. Verified crisp outline-free portrait anchored seamlessly on neck
    drawHeadSprite(buf, k.neckX + 1.0, k.neckY + 2.0, k.headAng, 0.72);

    return k;
  }

  const API = { W, H, GROUND_Y, renderFrame, getKinematics };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.CheetahRig = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
