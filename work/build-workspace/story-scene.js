/* HP Build Workspace -- the scroll story's world.
 *
 * One camera over one world, drawn on one canvas: every site, one site's
 * drawing set, one sheet (T1 C3.1 - Level 1, the promo's drawing) and one
 * wall. story.js owns scroll, words and the promo frames; this file is
 * geometry and drawing only, a pure function of (camera, state).
 *
 * World units are plan px, the promo's own: the plan crop is 2328 x 1608
 * and its +600 mm is 70 px, so a plan px is 8.57 mm. Everything else is
 * built around that sheet:
 *   sheet  3000 x 2120 (ISO's 1 : sqrt 2), the plan at (120, 256), a title
 *          strip down the right
 *   set    8 x 7 sheets, 200 apart; ours is the one site, at the origin,
 *          and T1 C3.1 - Level 1 is its sheet (3, 3), Level 2 beside it
 *   field  sets on a 29 400 x 20 040 pitch, seeded sizes, a few empty
 *          blocks: a city of job sites
 * The scale in the title block is measured, not named: CSS px at 96 dpi
 * against those 8.57 mm, snapped to ISO 5455's scales.
 *
 * Colour says one thing each: grey is paper as it was, amber a drawing
 * that changed after it was printed, HP blue live. The map's pins and the
 * product's marks take iOS's system colours.
 */
window.BWScene = (function () {
  'use strict';

  var MM = 600 / 70;                 /* mm per plan px */
  var CSS_MM = 25.4 / 96;            /* mm per CSS px */
  var SHEET = { w: 3000, h: 2120 };
  var PLAN = { w: 2328, h: 1608 }, PLAN_AT = { x: 120, y: 256 };
  var STRIP_X = 2540, EDGE = 60;
  var GAP = 200, COLS = 8, ROWS = 7;
  var SET = { w: COLS * SHEET.w + (COLS - 1) * GAP, h: ROWS * SHEET.h + (ROWS - 1) * GAP };
  var PITCH = { x: SET.w + 4000, y: SET.h + 4000 };
  var OURS = [3, 3], L2 = [4, 3];

  /* the promo's plan geometry (page.js), in plan px */
  var WALL = { x0: 977.5, x1: 1047.5, x2: 1022.5, y0: 292, y1: 1269, door: [700, 790] };
  var DUCT = { x0: 1000, x1: 1300, y: 745 };
  var DIM_Y = 560;
  var CALLOUT_R = 360;   /* Detail 1's circle, plan px; the vectors behind it reach further (story-trace.js) */

  var C = {
    ground: '#E3E5E9', paper: '#FFFFFF', paperLive: '#F5F8FE',
    line: '#9A9AA0', wall: '#C4C4C9', hair: 'rgba(22, 20, 29, .16)',
    hp: '#024AD8', deep: '#0E3191', hpLine: '#2E66DE', hpPale: '#E6EEFC',
    small: '#FFFFFF', smallLive: '#A9C0F3',
    rev: '#D97706', marker: '#1F1D2B', ink: '#16141D'
  };

  /* three line weights, CSS px, as a drawing set uses them: cut walls and
     outlines, linework, then dimensions, grids, leaders and sheet edges */
  var LW = { thick: 1.6, medium: 1, thin: .5 };

  /* --- scale ------------------------------------------------------------ */
  function ratio(k) { return MM / (k * CSS_MM); }
  function kAt(R) { return MM / (R * CSS_MM); }
  var ISO = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000];
  function isoScale(k) {
    var r = Math.log(ratio(k)), best = ISO[0];
    for (var i = 0; i < ISO.length; i++) if (Math.abs(Math.log(ISO[i]) - r) < Math.abs(Math.log(best) - r)) best = ISO[i];
    return best;
  }
  function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }   /* 20 000, ISO style */
  /* a scale bar of a round length between lo and hi CSS px */
  function bar(k, hi) {   /* the longest round length that fits in hi CSS px */
    var steps = [1, 2, 5], best = null;
    for (var e = 0; e < 9; e++) for (var s = 0; s < 3; s++) {
      var mm = steps[s] * Math.pow(10, e), px = mm / MM * k;
      if (px <= hi) best = { px: px, label: mm >= 1e6 ? group(mm / 1e6) + ' km' : mm >= 1000 ? group(mm / 1000) + ' m' : mm + ' mm' };
    }
    return best || { px: hi, label: '' };
  }

  /* --- the world -------------------------------------------------------- */
  function hash(i, j, s) {
    var h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1103515245); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  var KINDS = ['plan', 'planM', 'rcp', 'elev', 'sect', 'site', 'grid', 'det'];
  /* ours: the cover row, then the floors (plans and their ceilings), then
     elevations, sections and details; the last row short */
  var OUR_KINDS = [
    'site', 'grid', 'site', 'det', 'grid', 'det', 'site', 'grid',
    'plan', 'planM', 'plan', 'planM', 'plan', 'planM', 'plan', 'planM',
    'rcp', 'rcp', 'rcp', 'rcp', 'rcp', 'rcp', 'rcp', 'rcp',
    'planM', 'plan', 'planM', 'ours', 'l2', 'plan', 'planM', 'plan',
    'elev', 'elev', 'elev', 'elev', 'sect', 'sect', 'sect', 'sect',
    'det', 'det', 'det', 'det', 'det', 'det', 'det', 'det',
    'det', 'det', 'sect', 'sect', 'elev', 'elev'
  ];
  var OUR_SET = { i: 0, j: 0, x: 0, y: 0, cols: COLS, rows: ROWS, n: OUR_KINDS.length, w: SET.w, h: SET.h, ours: true };
  var sets = {};
  function setAt(i, j) {
    if (i === 0 && j === 0) return OUR_SET;
    var key = i + ',' + j;
    if (key in sets) return sets[key];
    var s = null;
    if (hash(i, j, 1) >= .12) {
      var cols = 4 + Math.floor(hash(i, j, 2) * 5), rows = 3 + Math.floor(hash(i, j, 3) * 5);
      var w = cols * SHEET.w + (cols - 1) * GAP, h = rows * SHEET.h + (rows - 1) * GAP;
      s = { i: i, j: j, cols: cols, rows: rows, n: cols * (rows - 1) + 1 + Math.floor(hash(i, j, 4) * cols), w: w, h: h, v: Math.floor(hash(i, j, 7) * 4),
            x: i * PITCH.x + (SET.w - w) / 2, y: j * PITCH.y + (SET.h - h) / 2 };
    }
    sets[key] = s;
    return s;
  }
  function sheetXY(s, c, r) { return [s.x + c * (SHEET.w + GAP), s.y + r * (SHEET.h + GAP)]; }
  function kindOf(s, idx) { return s.ours ? OUR_KINDS[idx] : KINDS[Math.floor(hash(s.v * 977 + idx, s.cols * 10 + s.rows, 5) * KINDS.length)]; }
  var OURS_XY = sheetXY(OUR_SET, OURS[0], OURS[1]), L2_XY = sheetXY(OUR_SET, L2[0], L2[1]);
  /* plan px on our sheet -> world */
  function onOurs(x, y) { return [OURS_XY[0] + PLAN_AT.x + x, OURS_XY[1] + PLAN_AT.y + y]; }
  function onL2(x, y) { return [L2_XY[0] + PLAN_AT.x + x, L2_XY[1] + PLAN_AT.y + y]; }

  /* --- framings: { cx, cy, k } ------------------------------------------ */
  function fit(x, y, w, h, Vw, Vh, m) {
    var k = Math.min(Vw * (1 - 2 * m) / w, Vh * (1 - 2 * m) / h);
    return { cx: x + w / 2, cy: y + h / 2, k: k };
  }
  function framings(Vw, Vh) {
    var F = {};
    F.set = fit(0, 0, SET.w, SET.h, Vw, Vh, .05);
    F.sheet = fit(OURS_XY[0], OURS_XY[1], SHEET.w, SHEET.h, Vw, Vh, .06);
    var w = onOurs(990, 515);
    F.wall = fit(w[0], w[1], 150, 290, Vw, Vh, .03);
    /* Act 2, about 1:50: the crossing a little right of centre, the empty
       room west of the wall free for the product's cards */
    var c = onOurs(990, 745);
    F.close = { cx: c[0], cy: c[1], k: Math.min(Vw / 760, Vh / 640) };
    return F;
  }
  /* between two framings: zoom about the one point that stays put on screen,
     so a dive is one straight move */
  function between(A, B, e) {
    if (e <= 0) return A; if (e >= 1) return B;
    if (Math.abs(Math.log(B.k / A.k)) < 1e-4) return { cx: A.cx + (B.cx - A.cx) * e, cy: A.cy + (B.cy - A.cy) * e, k: A.k };
    var fx = (B.cx * B.k - A.cx * A.k) / (B.k - A.k), fy = (B.cy * B.k - A.cy * A.k) / (B.k - A.k);
    var k = A.k * Math.pow(B.k / A.k, e);
    return { cx: fx - (fx - A.cx) * A.k / k, cy: fy - (fy - A.cy) * A.k / k, k: k };
  }

  /* --- sprites: a sheet of each kind, drawn once per look and size ------- */
  var IMG = null, IMG_PRINT = null, IMG_LIVE = null, ready = false, onReady = [];
  function load(src) {
    IMG = new Image();
    IMG.decoding = 'async';
    IMG.onload = function () {
      IMG_PRINT = tinted(false); IMG_LIVE = tinted(true); ready = true;
      onReady.forEach(function (f) { f(); }); onReady = [];
    };
    IMG.src = src;
  }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  /* the promo's blends (page.css .bw-tint): live is black -> HP line blue,
     white -> the sheet; a print stays grey on white */
  function tinted(live) {
    var c = canvas(IMG.naturalWidth, IMG.naturalHeight), g = c.getContext('2d');
    g.drawImage(IMG, 0, 0);
    if (live) {
      g.globalCompositeOperation = 'screen'; g.fillStyle = C.hpLine; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = C.paperLive; g.fillRect(0, 0, c.width, c.height);
    }
    return c;
  }

  /* a whole set, small: its sheets with their linework, drawn once per
     shape, variant and look (sheets 16 px wide) and scaled. Live sets sit on
     an HP-blue tint, so the wave reads at every scale. */
  var SETS = {};
  function setSprite(s, live) {
    var key = s.cols + 'x' + s.rows + 'n' + s.n + 'v' + s.v + (live ? 'l' : 'p');
    if (SETS[key]) return SETS[key];
    var q = 16 / SHEET.w, c = canvas(s.w * q, s.h * q), g = c.getContext('2d');
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (var idx = 0; idx < s.n; idx++) {
      var cc = idx % s.cols, r = Math.floor(idx / s.cols), x = cc * (SHEET.w + GAP) * q, y = r * (SHEET.h + GAP) * q;
      if (live) { g.fillStyle = C.smallLive; g.fillRect(x, y, 16, SHEET.h * q); g.globalAlpha = .5; }
      g.drawImage(sprite(kindOf(s, idx), live, 0), x, y, 16, SHEET.h * q);
      g.globalAlpha = 1;
      g.strokeStyle = live ? 'rgba(2, 74, 216, .5)' : 'rgba(22, 20, 29, .22)'; g.lineWidth = .5; g.strokeRect(x + .25, y + .25, 15.5, SHEET.h * q - .5);
    }
    SETS[key] = c; return c;
  }
  /* the revision triangle, the drawing set's own sign that a sheet has moved on */
  function tri(path, cx, cy, z) { path.moveTo(cx, cy - z * .58); path.lineTo(cx + z * .55, cy + z * .42); path.lineTo(cx - z * .55, cy + z * .42); path.closePath(); }
  /* its size on a sheet sw px wide: 4 px down to sheets of 7.3 px, then
     shrinking with the sheet, so a far field isn't half triangles */
  function triQ(sw) { return Math.max(Math.min(4, sw * .55), sw * .28); }
  /* a sheet's mark as the field's revisions accumulate (st.rev 0..1): each
     sheet that changes grows its triangle in over a short stretch of scroll */
  function grow(rev, hv) { return Math.max(0, Math.min(1, (rev * .18 - hv) / .012)); }
  /* a revision cloud: scallops along a rectangle, drawn on in order (p 0..1) */
  function cloud(g, x, y, w, h, r, p) {
    var pts = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], arcs = [];
    for (var e = 0; e < 4; e++) {
      var ax = pts[e][0], ay = pts[e][1], bx = pts[e + 1][0], by = pts[e + 1][1], len = Math.hypot(bx - ax, by - ay);
      var nA = Math.max(1, Math.round(len / (2 * r))), dx = (bx - ax) / nA, dy = (by - ay) / nA, ang = Math.atan2(dy, dx);
      for (var a = 0; a < nA; a++) arcs.push([ax + dx * (a + .5), ay + dy * (a + .5), Math.hypot(dx, dy) / 2, ang]);
    }
    var upto = p * arcs.length;
    g.beginPath();
    for (var i = 0; i < arcs.length && i < upto; i++) {
      var A = arcs[i], f = Math.min(1, upto - i);   /* each scallop bulges outward: the half-circle away from the rectangle */
      g.moveTo(A[0] - Math.cos(A[3]) * A[2], A[1] - Math.sin(A[3]) * A[2]);
      g.arc(A[0], A[1], A[2], A[3] + Math.PI, A[3] + Math.PI + Math.PI * f, false);
    }
    g.stroke();
  }

  /* --- the sheets' drawings, all from the real Level 1 plan -------------
     (story-plan.js: its walls and lines, traced). A plan sheet is the plan;
     another floor is it mirrored; a ceiling plan its walls with the grid;
     an elevation its facade, bays where its walls meet it; a section a cut
     through it on the duct's line; a site plan its footprint; a grid sheet
     its structural grid; details are enlargements of it. One line language,
     in plan px inside the plan area. */
  var GEO = null;
  function geo() {
    var P = window.BWPlan; if (!P) return null;
    if (GEO) return GEO;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, vx = [], hy = [];
    P.walls.forEach(function (w) {
      x0 = Math.min(x0, w[0]); x1 = Math.max(x1, w[0] + w[2]); y0 = Math.min(y0, w[1]); y1 = Math.max(y1, w[1] + w[3]);
      if (w[3] > 3 * w[2] && w[3] > 140) vx.push(w[0] + w[2] / 2);
      if (w[2] > 3 * w[3] && w[2] > 140) hy.push(w[1] + w[3] / 2);
    });
    function cluster(a, d) {
      a.sort(function (p, q) { return p - q; });
      var out = [];
      a.forEach(function (v) { var c = out[out.length - 1]; if (c && v - c[1] < d) c[1] = v; else out.push([v, v]); });
      return out.map(function (c) { return (c[0] + c[1]) / 2; });
    }
    GEO = { x0: x0, x1: x1, y0: y0, y1: y1, bx: cluster(vx, 70), by: cluster(hy, 70) };
    return GEO;
  }
  function inkOf(live) {
    return live ? { line: C.hpLine, wall: '#B4C7F2', cut: '#2F62D8', faint: 'rgba(46, 102, 222, .3)', text: '#2F62D8' }
                : { line: '#77777F', wall: '#B9B9BF', cut: '#3C3B43', faint: 'rgba(22, 20, 29, .2)', text: '#55545C' };
  }
  function planOf(g, ink, lw, fillWalls) {
    var P = window.BWPlan;
    g.strokeStyle = ink.line; g.lineWidth = lw; g.beginPath();
    P.lines.forEach(function (l) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); });
    g.stroke();
    g.beginPath(); P.walls.forEach(function (w) { g.rect(w[0], w[1], w[2], w[3]); });
    if (fillWalls) { g.fillStyle = ink.wall; g.fill(); }
    g.strokeStyle = ink.cut; g.lineWidth = lw * .9; g.stroke();
  }
  /* a facade or a section across the building's width (x) or depth (y) */
  function upright(g, ink, lw, axis, cut) {
    var G = geo(), a0 = axis === 'x' ? G.x0 : G.y0, a1 = axis === 'x' ? G.x1 : G.y1, bays = axis === 'x' ? G.bx : G.by;
    var m = 2000 / (a1 - a0), X = function (v) { return 164 + (v - a0) * m; };
    var base = 1390, lvl = 330, n = 3, top = base - n * lvl;
    g.lineWidth = lw;
    if (cut == null) {   /* elevation: the facade, its floors, a window in every bay its walls make */
      g.strokeStyle = ink.line; g.strokeRect(X(a0), top, X(a1) - X(a0), n * lvl);
      g.beginPath();
      for (var i = 1; i < n; i++) { g.moveTo(X(a0), base - i * lvl); g.lineTo(X(a1), base - i * lvl); }
      g.stroke();
      var edges = [a0].concat(bays.filter(function (v) { return v > a0 + 40 && v < a1 - 40; })).concat([a1]);
      g.beginPath();
      for (i = 0; i < n; i++) for (var e = 0; e + 1 < edges.length; e++) {
        var l = X(edges[e]) + 26, r = X(edges[e + 1]) - 26;
        if (r - l < 70) continue;
        var wy = base - (i + 1) * lvl + 70, wh = lvl - 130;
        if (i === 0 && e === Math.floor(edges.length / 2) - 1) { g.rect(l + (r - l) / 2 - 60, base - 250, 120, 250); continue; }   /* the way in */
        g.rect(l, wy, r - l, wh); g.moveTo((l + r) / 2, wy); g.lineTo((l + r) / 2, wy + wh);
      }
      g.stroke();
      g.strokeStyle = ink.cut; g.lineWidth = lw * 1.6; g.beginPath(); g.moveTo(X(a0), top - 14); g.lineTo(X(a1), top - 14); g.stroke();   /* the parapet */
    } else {             /* section: on the cut, the walls it crosses, cut through every floor; the slabs */
      var P = window.BWPlan, cuts = [];
      P.walls.forEach(function (w) { if (axis === 'x' ? (w[1] <= cut && w[1] + w[3] >= cut && w[2] < 60) : (w[0] <= cut && w[0] + w[2] >= cut && w[3] < 60)) cuts.push(axis === 'x' ? [w[0], w[2]] : [w[1], w[3]]); });
      g.strokeStyle = ink.faint; g.beginPath();
      bays.forEach(function (v) { if (v > a0 && v < a1) { g.moveTo(X(v), top); g.lineTo(X(v), base); } });   /* walls beyond */
      g.stroke();
      g.fillStyle = ink.cut;
      for (var k = 0; k <= n; k++) g.fillRect(X(a0), base - k * lvl - (k ? 0 : 0), X(a1) - X(a0), 26);   /* slabs and roof */
      cuts.forEach(function (c) { g.fillRect(X(c[0]), top, Math.max(16, c[1] * m), n * lvl); });
    }
    /* the ground, and the earth below it */
    g.strokeStyle = ink.cut; g.lineWidth = lw * 2; g.beginPath(); g.moveTo(80, base + 26); g.lineTo(PLAN.w - 80, base + 26); g.stroke();
    g.strokeStyle = ink.faint; g.lineWidth = lw; g.beginPath();
    for (var h = 100; h < PLAN.w - 120; h += 46) { g.moveTo(h, base + 40); g.lineTo(h + 34, base + 74); }
    g.stroke();
  }
  /* an enlargement of the plan around (cx, cy), into a box */
  function detailOf(g, ink, lw, bx, by, bw, bh, cx, cy, z, no) {
    var T = window.BWTrace;
    g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
    g.translate(bx + bw / 2, by + bh / 2); g.scale(z, z); g.translate(-cx, -cy);
    planOf(g, ink, lw / z, true);
    if (T && T.fx) {   /* the fixtures measured round the west wall: door swings, the stair */
      g.strokeStyle = ink.line; g.lineWidth = lw / z; g.beginPath();
      T.fx.lines.forEach(function (l) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); });
      T.fx.arcs.forEach(function (c) { g.moveTo(c[0] + c[2] * Math.cos(c[3]), c[1] + c[2] * Math.sin(c[3])); g.arc(c[0], c[1], c[2], c[3], c[4]); });
      g.stroke();
    }
    g.restore();
    g.strokeStyle = ink.line; g.lineWidth = lw; g.strokeRect(bx, by, bw, bh);
    g.beginPath(); g.arc(bx + 70, by + bh - 70, 42, 0, 6.2832); g.stroke();
    g.fillStyle = ink.text; g.font = '500 52px Archivo, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(no), bx + 70, by + bh - 68);
  }
  function lines(g, kind, live, s) {
    var ink = inkOf(live), lw = Math.max(2.5, 1 / s), G = geo();
    g.save(); g.translate(PLAN_AT.x, PLAN_AT.y);
    if (!G) { g.restore(); return; }
    if (kind === 'plan' || kind === 'planM' || kind === 'ours') {
      if (kind === 'planM') { g.translate(PLAN.w, 0); g.scale(-1, 1); }   /* another floor */
      planOf(g, ink, lw, true);
    } else if (kind === 'rcp' || kind === 'l2') {
      g.translate(PLAN.w, 0); g.scale(-1, 1);   /* other floors, as page.js's .bw-flip */
      planOf(g, { line: ink.faint, wall: ink.wall, cut: ink.line }, lw, false);
      ceiling(g, live, s, true);
    } else if (kind === 'elev') {
      upright(g, ink, lw, 'x');
    } else if (kind === 'sect') {
      upright(g, ink, lw, 'x', SC_CUT);
    } else if (kind === 'site') {   /* the footprint, the plot, the street, north */
      g.save(); g.translate(PLAN.w / 2, PLAN.h / 2); g.scale(.5, .5); g.translate(-(G.x0 + G.x1) / 2, -(G.y0 + G.y1) / 2);
      g.fillStyle = ink.cut; window.BWPlan.walls.forEach(function (w) { g.fillRect(w[0], w[1], w[2], w[3]); });
      g.restore();
      g.strokeStyle = ink.line; g.lineWidth = lw; g.setLineDash([40, 18, 6, 18]); g.strokeRect(330, 220, PLAN.w - 660, PLAN.h - 440); g.setLineDash([]);
      g.beginPath(); g.moveTo(0, PLAN.h - 130); g.lineTo(PLAN.w, PLAN.h - 130); g.moveTo(0, PLAN.h - 60); g.lineTo(PLAN.w, PLAN.h - 60); g.stroke();
      g.beginPath(); g.arc(PLAN.w - 170, 170, 70, 0, 6.2832); g.stroke();
      g.fillStyle = ink.cut; g.beginPath(); g.moveTo(PLAN.w - 170, 110); g.lineTo(PLAN.w - 145, 200); g.lineTo(PLAN.w - 195, 200); g.closePath(); g.fill();
    } else if (kind === 'grid') {   /* the structural grid the walls sit on, with its bubbles */
      planOf(g, { line: ink.faint, wall: ink.faint, cut: ink.faint }, lw, false);
      g.strokeStyle = ink.line; g.lineWidth = lw; g.setLineDash([60, 18, 8, 18]); g.beginPath();
      G.bx.forEach(function (x) { g.moveTo(x, 90); g.lineTo(x, PLAN.h - 20); });
      G.by.forEach(function (y) { g.moveTo(90, y); g.lineTo(PLAN.w - 20, y); });
      g.stroke(); g.setLineDash([]);
      g.fillStyle = ink.text; g.font = '500 46px Archivo, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      G.bx.forEach(function (x, i) { g.beginPath(); g.arc(x, 50, 38, 0, 6.2832); g.stroke(); g.fillText(String(i + 1), x, 52); });
      G.by.forEach(function (y, i) { g.beginPath(); g.arc(50, y, 38, 0, 6.2832); g.stroke(); g.fillText(String.fromCharCode(65 + i), 50, y + 2); });
    } else {   /* det: four enlargements -- the west wall, the stair, a door, the washrooms */
      [[990, 640, 2.6], [1255, 1015, 2.4], [880, 1130, 2.4], [1340, 600, 2.2]].forEach(function (d, i) {
        detailOf(g, ink, lw, 60 + (i % 2) * 1120, 40 + Math.floor(i / 2) * 780, 1060, 720, d[0], d[1], d[2], i + 1);
      });
    }
    g.restore();
  }
  /* a sheet drawn in full, up close (frames 3-4 and Act 2): the plan itself,
     tinted (page.css .bw-tint); Level 2 mirrored under its ceiling */
  function plate(g, kind, live, s) {
    var src = live ? IMG_LIVE : IMG_PRINT;
    g.save(); g.translate(PLAN_AT.x, PLAN_AT.y);
    if (kind !== 'plan') { g.translate(PLAN.w, 0); g.scale(-1, 1); }
    if (src) g.drawImage(src, 0, 0, PLAN.w, PLAN.h);
    if (kind === 'l2') {
      g.fillStyle = live ? 'rgba(245, 248, 254, .5)' : 'rgba(255, 255, 255, .5)'; g.fillRect(0, 0, PLAN.w, PLAN.h);   /* .bw-veil */
      ceiling(g, live, s, true);
    }
    g.restore();
  }
  var SC_CUT = 830;   /* the section's cut: through the west wall and six more */
  /* Level 2's reflected ceiling: page.js's RCP rooms, grid and lights */
  var RCP = [[0, 320, 960, 1077], [1640, 553, 2163, 1086], [1756, 310, 2163, 533]];
  function ceiling(g, live, s, inPlan) {
    var T = 70;
    g.save(); if (!inPlan) g.translate(PLAN_AT.x, PLAN_AT.y);
    g.strokeStyle = live ? 'rgba(46, 102, 222, .55)' : 'rgba(140, 140, 146, .55)'; g.lineWidth = Math.max(2.2, .6 / s);
    g.beginPath();
    RCP.forEach(function (r) {
      for (var x = r[0]; x <= r[2]; x += T) { g.moveTo(x, r[1]); g.lineTo(x, r[3]); }
      for (var y = r[1]; y <= r[3]; y += T) { g.moveTo(r[0], y); g.lineTo(r[2], y); }
    });
    g.stroke();
    g.strokeStyle = live ? C.hp : '#8E8E93'; g.fillStyle = live ? C.paperLive : C.paper; g.lineWidth = Math.max(4, .8 / s);
    RCP.forEach(function (r) {
      for (var lx = r[0] + T * 1.5; lx < r[2]; lx += T * 3) for (var ly = r[1] + T * 1.5; ly < r[3]; ly += T * 3) {
        g.beginPath(); g.arc(lx, ly, 16, 0, 6.283); g.fill(); g.stroke();
      }
    });
    g.restore();
  }
  /* the sheet's furniture: border, title strip, its cells; a QR once live */
  var TITLES = { ours: ['C3.1', 'Level 1'], l2: ['C3.2', 'Level 2'], plan: ['Plan', 'Level 1'], planM: ['Plan', 'Upper level'],
                 rcp: ['Ceiling', 'Reflected'], elev: ['Elevation', 'South'], sect: ['Section', 'A\u2013A'], site: ['Site', 'Plan'], grid: ['Grid', 'Structure'], det: ['Details', '1\u20134'] };
  function furniture(g, live, s, kind, rev) {
    g.strokeStyle = live ? 'rgba(2, 74, 216, .5)' : 'rgba(22, 20, 29, .32)';
    g.lineWidth = Math.max(3, LW.thin / s);
    g.strokeRect(EDGE, EDGE, SHEET.w - 2 * EDGE, SHEET.h - 2 * EDGE);
    g.beginPath();
    g.moveTo(STRIP_X, EDGE); g.lineTo(STRIP_X, SHEET.h - EDGE);
    [1500, 1640, 1780, 1920].forEach(function (y) { g.moveTo(STRIP_X, y); g.lineTo(SHEET.w - EDGE, y); });
    g.stroke();
    /* the title: what the sheet is, and for ours its number */
    var t = TITLES[kind] || TITLES.plan;
    g.fillStyle = live ? C.hp : '#55545C'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.font = '500 62px Archivo, system-ui, sans-serif'; g.fillText(t[0], STRIP_X + 40, 1735);
    g.fillStyle = live ? 'rgba(2, 74, 216, .7)' : '#8A8990';
    g.font = '400 50px Archivo, system-ui, sans-serif'; g.fillText(t[1] + (rev ? ' \u00b7 ' + rev : ''), STRIP_X + 40, 1870);
    if (live) qr(g, STRIP_X + 40, 1160, 300);
  }
  /* the print's QR (page.js qr()): finder squares and seeded modules */
  var QR_BITS = (function () {
    var n = 21, a = [], seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      var inF = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
      if (!inF && rnd() > .55) a.push([x, y]);
    }
    return a;
  })();
  function qr(g, x, y, w, color) {
    var m = w / 21;
    g.save(); g.translate(x, y); g.scale(m, m); g.fillStyle = color || C.hp;
    g.beginPath();
    QR_BITS.forEach(function (b) { g.rect(b[0], b[1], 1, 1); });
    [[0, 0], [14, 0], [0, 14]].forEach(function (f) { g.rect(f[0], f[1], 7, 7); g.rect(f[0] + 1, f[1] + 1, 5, 5); g.rect(f[0] + 2, f[1] + 2, 3, 3); });
    g.fill('evenodd');
    g.restore();
  }

  var SPRITES = {};
  var SPRITE_W = [128, 320, 720];   /* tiers by the sheet's width in device px: never stretched */
  function sprite(kind, live, wi) {
    var key = kind + (live ? 1 : 0) + wi;
    if (SPRITES[key]) return SPRITES[key];
    var W = SPRITE_W[wi], s = W / SHEET.w, c = canvas(W, W * SHEET.h / SHEET.w), g = c.getContext('2d');
    g.scale(s, s);
    g.fillStyle = live ? C.paperLive : C.paper; g.fillRect(0, 0, SHEET.w, SHEET.h);
    lines(g, kind, live, s);
    furniture(g, live, s, kind);
    if (!document.fonts || document.fonts.status === 'loaded') SPRITES[key] = c;   /* the title's face, once it's there */
    return c;
  }

  /* --- the renderer ----------------------------------------------------- */
  function Renderer(cv) {
    this.cv = cv; this.g = cv.getContext('2d', { alpha: false });
    this.W = 1; this.H = 1; this.dpr = 1;
  }
  Renderer.prototype.size = function (W, H, dpr) {
    this.W = W; this.H = H; this.dpr = dpr;
    this.cv.width = Math.round(W * dpr); this.cv.height = Math.round(H * dpr);
  };
  /* st: { rev 0..1 (how many drawings have changed since print),
           pilot 0..1 (our set going live, nearest first),
           wave (world px: the radius inside which every site is live),
           ours: 'print' | 'split' | 'live', div (0..1 across the plan),
           marks: { ghost, wall, dim } } */
  Renderer.prototype.draw = function (cam, st) {
    var g = this.g, W = this.W, H = this.H, k = cam.k;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    var x0 = cam.cx - W / 2 / k, y0 = cam.cy - H / 2 / k, x1 = cam.cx + W / 2 / k, y1 = cam.cy + H / 2 / k;
    function sx(x) { return (x - cam.cx) * k + W / 2; }
    function sy(y) { return (y - cam.cy) * k + H / 2; }
    var t = st.introT == null ? Infinity : st.introT;
    /* every site is a map: the city, then the sites going up in it, pinned */
    this.map(sx, sy, k, x0, y0, x1, y1, t);
    var sw = SHEET.w * k, sh = SHEET.h * k;
    var pPrint = new Path2D(), pLive = new Path2D(), pStripP = new Path2D(), pStripL = new Path2D(), pRev = new Path2D();
    var blocksP = new Path2D(), blocksL = new Path2D();
    var big = [], loops = [], sweeps = [];
    var stripW = Math.max(.6, (SHEET.w - STRIP_X) * k * .08);
    /* Site T1's drawings: only once the camera is down at the site, unfolding
       from its pin onto the plot (st.unfold), each sheet from the centre out */
    var s = OUR_SET, un = st.unfold || 0;
    if (un > 0) {
      var ccx = sx(SET.w / 2), ccy = sy(SET.h / 2), dmax = Math.hypot(SET.w, SET.h) / 2;
      var sweep = sweepOf(s, st);
      if (sweep > s.x - 600 && sweep < s.x + s.w + 600) sweeps.push([sx(sweep), sy(s.y - 300), sy(s.y + s.h + 300)]);
      for (var idx = 0; idx < s.n; idx++) {
        var c = idx % s.cols, r = Math.floor(idx / s.cols), xy = sheetXY(s, c, r);
        if (xy[0] > x1 || xy[1] > y1 || xy[0] + SHEET.w < x0 || xy[1] + SHEET.h < y0) continue;
        var dd = Math.hypot(xy[0] + SHEET.w / 2 - SET.w / 2, xy[1] + SHEET.h / 2 - SET.h / 2) / dmax;
        var e = un >= 1 ? 1 : ease((un - dd * .45) / .55);
        if (!(e > 0)) continue;
        var kind = kindOf(s, idx), rx = ccx + (sx(xy[0]) - ccx) * e, ry = ccy + (sy(xy[1]) - ccy) * e;
        var live = kind === 'ours' ? st.ours === 'live' : xy[0] + SHEET.w / 2 < sweep;
        /* turning current (frame 10): the moved wall's sheets in turn, from where the wall sits on each; then the rest, a wave out from C3.1 */
        var di = st.deps ? DEPS.indexOf(idx) : -1, wipe = 0, org = null;
        if (!live && di >= 0) { wipe = st.deps[di].live; org = depSpot(kind); }
        else if (!live && st.spread != null && kind !== 'ours') {
          var oc = OURS_XY[0] + SHEET.w / 2, oy = OURS_XY[1] + SHEET.h / 2;
          var dist = Math.hypot((xy[0] + SHEET.w / 2 - oc) / SHEET.w, (xy[1] + SHEET.h / 2 - oy) / SHEET.h);
          wipe = Math.max(0, Math.min(1, (st.spread * 6.2 - dist) / 1.4));
          org = [Math.max(0, Math.min(SHEET.w, oc - xy[0])), Math.max(0, Math.min(SHEET.h, oy - xy[1]))];   /* the edge nearest C3.1 */
        }
        if (wipe >= 1) { live = true; wipe = 0; }
        /* its revision mark: C3.1's always, the rest as the field's revisions grow */
        var changed = live ? 0 : kind === 'ours' ? 1 : grow(st.rev, hash(s.i * 131 + idx, s.j * 7 + 3, 9));
        if (sw * e < 6) {
          (live ? pLive : pPrint).rect(rx, ry, sw * e, sh * e);
          if (changed) { var q = triQ(sw * e) * changed; tri(pRev, rx + sw * e - q * .55, ry + q * .5, q); }
        } else {
          big.push([kind, live, rx, ry, changed, kind === 'ours' || kind === 'l2', xy, s, idx, wipe, e, org]);
        }
        if (!live && e >= 1 && sw >= 30 && sw <= 180 && st.marker && hash(s.i + idx, s.j, 13) < .16) loops.push([rx, ry]);   /* pen on paper: a site's sheets, not a sheet up close */
      }
    }
    g.fillStyle = C.small; g.globalAlpha = .82; g.fill(blocksP); g.fillStyle = C.smallLive; g.fill(blocksL); g.globalAlpha = 1;
    g.fillStyle = C.small; g.fill(pPrint);
    g.fillStyle = C.smallLive; g.fill(pLive);
    g.fillStyle = 'rgba(22, 20, 29, .14)'; g.fill(pStripP);
    g.fillStyle = 'rgba(2, 74, 216, .85)'; g.fill(pStripL);
    /* the larger sheets: sprites, or drawn in full when they're ours and near */
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    var self = this;
    big.forEach(function (b) {
      var sw = SHEET.w * k * b[10], sh = SHEET.h * k * b[10], full = b[5] && sw >= 260 && b[10] >= 1;
      if (full) self.full(b[0], b[2], b[3], k, st, b[1]);
      else {
        var dw = sw * self.dpr, wi = dw > 320 ? 2 : dw > 128 ? 1 : 0;
        g.drawImage(sprite(b[0], b[1], wi), b[2], b[3], sw, sh);
        if (b[9] > 0) {   /* turning current: the live sheet revealed outward from its origin */
          var ox = b[2] + b[11][0] * k * b[10], oy = b[3] + b[11][1] * k * b[10];
          g.save(); g.beginPath(); g.rect(b[2], b[3], sw, sh); g.clip();
          g.beginPath(); g.arc(ox, oy, ease(b[9]) * Math.hypot(sw, sh), 0, 6.2832); g.clip();
          g.drawImage(sprite(b[0], true, wi), b[2], b[3], sw, sh); g.restore();
        }
      }
      /* the paper's edge, thin; live sheets edged in HP blue */
      g.strokeStyle = b[1] ? 'rgba(2, 74, 216, .45)' : 'rgba(22, 20, 29, .22)'; g.lineWidth = LW.thin;
      g.strokeRect(b[2] + .25, b[3] + .25, sw - .5, sh - .5);
      if (b[4]) revMark(g, b[2], b[3], k * b[10], b[4]);
    });
    g.fillStyle = IOS.orange; g.fill(pRev);   /* too small for its mark: the warning's triangle alone */
    this.pins(st, t, sx, sy, k);
    if (st.deps) this.deps(st.deps, sx, sy, k);
    /* the callout chain: where the camera goes next, drawn on before it moves */
    (st.callouts || []).forEach(function (o) {
      if (!(o.p > 0)) return;
      /* rounded as iOS rounds: concentric with what it frames (its radius is
         that shape's plus the gap), drawn on from its tag's corner */
      var bx = boxAt(o, k), X = sx(bx[0]), Y = sy(bx[1]), Wd = bx[2] * k, Hd = bx[3] * k, r = Math.min(bx[4] * k, Wd / 2, Hd / 2), L = 2 * (Wd + Hd) - (8 - 2 * Math.PI) * r;
      g.save(); g.strokeStyle = C.hp; g.lineWidth = 1.25; g.setLineDash([L * Math.min(1, o.p), L + 2]);
      g.beginPath(); g.moveTo(X, Y + r); g.arcTo(X, Y, X + r, Y, r); g.lineTo(X + Wd - r, Y); g.arcTo(X + Wd, Y, X + Wd, Y + r, r);
      g.lineTo(X + Wd, Y + Hd - r); g.arcTo(X + Wd, Y + Hd, X + Wd - r, Y + Hd, r); g.lineTo(X + r, Y + Hd); g.arcTo(X, Y + Hd, X, Y + Hd - r, r);
      g.closePath(); g.stroke(); g.restore();
    });
    /* the vectorize divider, crossing a set */
    sweeps.forEach(function (w) { g.fillStyle = C.hp; g.fillRect(w[0] - 1, w[1], 2, w[2] - w[1]); });
    if (loops.length) {
      g.strokeStyle = 'rgba(31, 29, 43, .75)'; g.lineCap = 'round';
      loops.forEach(function (l) {
        var m = sw / SHEET.w * 6;
        g.save(); g.translate(l[0] + sw * .42, l[1] + sh * .34); g.scale(m, m); g.lineWidth = Math.max(.8, sw * .008) / m; g.stroke(LOOP); g.restore();
      });
    }
  };
  /* a callout box round a shape { x, y, w, h, ri, pad } (world units, at k):
     [x, y, w, h, radius], world. Its gap is pad, but never more than 6 CSS px,
     so up close it stays a selection rather than a margin; its corners are
     concentric with the shape's */
  function boxAt(o, k) { var p = Math.min(o.pad, 6 / k); return [o.x - p, o.y - p, o.w + 2 * p, o.h + 2 * p, (o.ri || 0) + p]; }
  /* the revision delta in the title strip: iOS's warning,
     exclamationmark.triangle.fill (a round-cornered triangle, the mark
     knocked out of it in paper white), once it's big enough to read */
  function revMark(g, x, y, k, f) {
    var s = Math.max(5, Math.min(14, 90 * k)) * (f == null ? 1 : f), cx = x + (STRIP_X + 200) * k, cy = y + 200 * k;
    warn(g, cx, cy, s * 1.15);
  }
  function warn(g, cx, cy, s) {   /* s: the triangle's width */
    var h = s * .88, t = [cx, cy - h * .52], R = [cx + s / 2, cy + h * .48], L = [cx - s / 2, cy + h * .48], r = s * .13;
    g.fillStyle = IOS.orange; g.beginPath(); g.moveTo(cx, R[1]);
    g.arcTo(R[0], R[1], t[0], t[1], r); g.arcTo(t[0], t[1], L[0], L[1], r); g.arcTo(L[0], L[1], R[0], R[1], r); g.closePath(); g.fill();
    if (s < 9) return;
    g.strokeStyle = '#FFFFFF'; g.fillStyle = '#FFFFFF'; g.lineCap = 'round'; g.lineWidth = s * .105;
    g.beginPath(); g.moveTo(cx, cy - h * .16); g.lineTo(cx, cy + h * .14); g.stroke();
    g.beginPath(); g.arc(cx, cy + h * .31, s * .062, 0, 6.2832); g.fill();
  }
  /* --- every site: a city map, the sites going up in it pinned ------------
     Apple Maps' calm in the story's neutrals: white streets, soft blocks with
     their buildings round a courtyard (as the camera nears), pale parks, a
     river, one diagonal avenue. A block per cell of the world; T1's is its
     plot, and other sites' blocks are plots too, each behind a dashed
     hoarding with a pin. The pins are the only colour, iOS's own: a yellow
     dot for a site going up, a red Maps pin for ours, a green check once live. */
  var MAPC = { street: '#FAFAFB', land: '#ECEDF1', bldg: '#E1E2E8', edge: 'rgba(22, 20, 29, .06)', park: '#E2E9E1',
               water: '#D9E2ED', bank: 'rgba(60, 90, 140, .14)', plot: '#EEECE6', fence: 'rgba(22, 20, 29, .28)' };
  var MAJ = 1300, MIN = 650, CELL0 = { x: -2000, y: -2000 };   /* half street widths; the cell grid's origin (T1's cell centred on its set) */
  function cellRect(i, j) { return [CELL0.x + i * PITCH.x, CELL0.y + j * PITCH.y, PITCH.x, PITCH.y]; }
  function water(i, j) { return j === -3 || (j === -4 && (i + 9) % 3 === 0); }   /* the river, north of the site */
  function park(i, j, q) { return !(i === 0 && j === 0) && hash(i * 2 + (q & 1), j * 2 + (q >> 1), 31) < .1; }
  /* the sites: T1, and a block here and there (deterministic) */
  var PINS = (function () {
    var out = [{ x: SET.w / 2, y: SET.h / 2, t1: true, i: 0, j: 0, q: -1 }];
    for (var j = -7; j <= 7; j++) for (var i = -8; i <= 8; i++) {
      if ((i === 0 && j === 0) || water(i, j)) continue;
      for (var q = 0; q < 4; q++) {
        if (park(i, j, q) || hash(i * 2 + (q & 1), j * 2 + (q >> 1), 23) >= .38) continue;
        var c = cellRect(i, j), bw = c[2] / 2, bh = c[3] / 2;
        out.push({ x: c[0] + (q & 1) * bw + bw / 2, y: c[1] + (q >> 1) * bh + bh / 2, i: i, j: j, q: q });
      }
    }
    out.forEach(function (p, n) { p.d = Math.hypot(p.x - SET.w / 2, p.y - SET.h / 2); p.h = hash(n, 5, 41); });
    return out;
  })();
  var PLOTS = {}; PINS.forEach(function (p) { PLOTS[p.i + ',' + p.j + ',' + p.q] = 1; });
  function isPlot(i, j, q) { return PLOTS[i + ',' + j + ',' + q] === 1; }
  function rr(g, x, y, w, h, r) { if (g.roundRect) { g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); } else g.rect(x, y, w, h); }
  Renderer.prototype.map = function (sx, sy, k, x0, y0, x1, y1, t) {
    var g = this.g, W = this.W, H = this.H;
    g.fillStyle = MAPC.street; g.fillRect(0, 0, W, H);
    g.save();
    if (t < INTRO.reveal) {   /* the opening: the city spreads out from the site */
      var R = ease(t / INTRO.reveal) * Math.hypot(W, H);
      g.beginPath(); g.arc(sx(SET.w / 2), sy(SET.h / 2), R, 0, 6.2832); g.clip();
    }
    var i0 = Math.floor((x0 - CELL0.x) / PITCH.x) - 1, i1 = Math.ceil((x1 - CELL0.x) / PITCH.x), j0 = Math.floor((y0 - CELL0.y) / PITCH.y) - 1, j1 = Math.ceil((y1 - CELL0.y) / PITCH.y);
    var near = PITCH.x * k > 220, pLand = new Path2D(), pPark = new Path2D(), pPlot = new Path2D(), pBldg = new Path2D(), pYard = new Path2D(), pFence = new Path2D();
    /* up close a block is thousands of px across: every shape is cut to the
       view (plus a margin that keeps the cut edges and corners off-screen) */
    var M0 = -60, MW = W + 60, MH = H + 60;
    function cut(x, y, w, h) {
      var a = Math.max(x, M0), b = Math.max(y, M0), c = Math.min(x + w, MW), d = Math.min(y + h, MH);
      return c > a && d > b ? [a, b, c - a, d - b] : null;
    }
    function block(path, x, y, w, h, r) { var q = cut(x, y, w, h); if (q) rr(path, q[0], q[1], q[2], q[3], r); }
    function fence(x, y, w, h) {   /* a dashed hoarding, only where its edge crosses the view */
      if (x > W || y > H || x + w < 0 || y + h < 0 || (x < 0 && y < 0 && x + w > W && y + h > H)) return;
      var q = cut(x, y, w, h); if (q) pFence.rect(q[0], q[1], q[2], q[3]);
    }
    for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
      if (water(i, j)) continue;
      var c = cellRect(i, j), bx = sx(c[0]), by = sy(c[1]), cw = c[2] * k, ch = c[3] * k;
      if (i === 0 && j === 0) {   /* T1's plot: the whole block */
        var m = MAJ * k; block(pPlot, bx + m, by + m, cw - 2 * m, ch - 2 * m, 900 * k);
        fence(bx + m + 500 * k, by + m + 500 * k, cw - 2 * m - 1000 * k, ch - 2 * m - 1000 * k);
        continue;
      }
      for (var q = 0; q < 4; q++) {   /* four blocks to a cell, minor streets between them */
        var qx = bx + (q & 1) * cw / 2 + ((q & 1) ? MIN : MAJ) * k, qy = by + (q >> 1) * ch / 2 + ((q >> 1) ? MIN : MAJ) * k;
        var qw = cw / 2 - (MAJ + MIN) * k, qh = ch / 2 - (MAJ + MIN) * k, rad = 700 * k;
        if (park(i, j, q)) { block(pPark, qx, qy, qw, qh, rad); continue; }
        if (isPlot(i, j, q)) { block(pPlot, qx, qy, qw, qh, rad); fence(qx + 400 * k, qy + 400 * k, qw - 800 * k, qh - 800 * k); continue; }
        block(pLand, qx, qy, qw, qh, rad);
        if (near) {   /* close enough: buildings round a courtyard */
          var d = Math.min(qw, qh) * .26;
          block(pBldg, qx, qy, qw, qh, rad); var yq = cut(qx + d, qy + d, qw - 2 * d, qh - 2 * d); if (yq) pYard.rect(yq[0], yq[1], yq[2], yq[3]);
        }
      }
    }
    g.fillStyle = MAPC.land; g.fill(pLand);
    if (near) { g.fillStyle = MAPC.bldg; g.fill(pBldg); g.fillStyle = MAPC.land; g.fill(pYard); }
    g.fillStyle = MAPC.park; g.fill(pPark);
    g.fillStyle = MAPC.plot; g.fill(pPlot);
    g.strokeStyle = MAPC.edge; g.lineWidth = .75; g.stroke(pLand); g.stroke(pPlot);
    g.strokeStyle = MAPC.fence; g.lineWidth = .9; g.setLineDash([3, 3]); g.stroke(pFence); g.setLineDash([]);
    /* the river: a band across the city, north of the site (only when it's in view) */
    var ry = sy(CELL0.y - 3 * PITCH.y), rh = PITCH.y * k;
    if (ry < H + 40 && ry + rh > -40) {
    g.beginPath();
    for (var xx = -40; xx <= W + 40; xx += 20) { var yy = ry + rh * (.18 + .12 * Math.sin((xx / k + cellRect(0, 0)[0]) / 52000)); if (xx === -40) g.moveTo(xx, yy); else g.lineTo(xx, yy); }
    for (xx = W + 40; xx >= -40; xx -= 20) g.lineTo(xx, ry + rh * (.82 + .1 * Math.sin((xx / k) / 47000 + 1.3)));
    g.closePath(); g.fillStyle = MAPC.water; g.fill(); g.strokeStyle = MAPC.bank; g.lineWidth = 1; g.stroke();
    }
    /* one diagonal avenue, clear of the site (only when it crosses the view) */
    var a0 = [sx(-6 * PITCH.x), sy(5.6 * PITCH.y)], a1 = [sx(7 * PITCH.x), sy(-2.6 * PITCH.y)];
    var ax = a1[0] - a0[0], ay = a1[1] - a0[1], al = Math.hypot(ax, ay), off = Math.abs(ax * (H / 2 - a0[1]) - ay * (W / 2 - a0[0])) / al;
    if (off < 1300 * k + Math.hypot(W, H) / 2) {
      g.lineCap = 'butt'; g.strokeStyle = MAPC.edge; g.lineWidth = 2600 * k + 1.5; g.beginPath(); g.moveTo(a0[0], a0[1]); g.lineTo(a1[0], a1[1]); g.stroke();
      g.strokeStyle = MAPC.street; g.lineWidth = 2600 * k; g.stroke();
    }
    g.restore();
  };
  /* the opening, on its own clock (t, ms from when the drawing is ready): the
     city spreads out from the site; the sites going up all over it appear as
     yellow dots, nearest first; then T1's own pin drops in, as a pin drops in
     Maps. The scroll then takes the camera down to it (frame 2). */
  var INTRO = { reveal: 900, dot0: 350, dotSpread: 1000, dotJit: 260, dotDur: 320, t1: 1750, t1Dur: 480 };
  INTRO.end = INTRO.t1 + INTRO.t1Dur;
  /* iOS's system colours: a site going up is a yellow dot, ours a red Maps
     pin, and a site gone live a green check; v.017's compare, pink removed
     and cyan added */
  var IOS = { yellow: '#FFCC00', orange: '#FF9500', green: '#34C759', red: '#FF3B30', pink: '#FF2D55', cyan: '#32ADE6', cyanA: 'rgba(50, 173, 230, .55)' };
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
  function tick(g, r, w) {   /* checkmark.circle.fill's check, in a circle of radius r about the origin */
    g.strokeStyle = '#FFFFFF'; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-r * .42, r * .02); g.lineTo(-r * .1, r * .34); g.lineTo(r * .46, -r * .3); g.stroke();
  }
  function shadow(g, blur, y, a) { g.shadowColor = 'rgba(22, 20, 29, ' + a + ')'; g.shadowBlur = blur; g.shadowOffsetY = y; }
  Renderer.prototype.pins = function (st, t, sx, sy, k) {
    var g = this.g, un = st.unfold || 0, dmax = Math.hypot(this.W, this.H) / 2 / k, band = PITCH.x * .5;
    var RD = 6.5, RT = 10, PR = 14, PH = 25;   /* the dot, the check, the pin's head and its height */
    g.save();
    PINS.forEach(function (p) {
      var x = sx(p.x), y = sy(p.y);
      if (x < -40 || y < -40 || x > this.W + 40 || y > this.H + PH + 40) return;
      if (p.t1) {   /* ours: a Maps pin, its point on the plot; it gives way to its drawings */
        var sc = 1 - ease(un / .3), a = t === Infinity ? 1 : Math.max(0, Math.min(1, (t - INTRO.t1) / INTRO.t1Dur));
        if (!(sc > 0) || !(a > 0)) return;
        var live = (st.ours === 'live' && st.sweep === Infinity) || p.d <= st.wave, fall = 1 - ease(a), th = Math.acos(PR / PH);
        g.save(); g.translate(x, y); g.scale(sc, sc);
        g.fillStyle = 'rgba(22, 20, 29, ' + (.24 * a) + ')'; g.beginPath(); g.ellipse(0, 0, 4.5, 1.8, 0, 0, 6.2832); g.fill();   /* where it touches down */
        g.translate(0, -34 * fall); g.globalAlpha = Math.min(1, a * 4);
        shadow(g, 8, 3, .26);
        g.beginPath(); g.moveTo(0, 0); g.arc(0, -PH, PR, Math.PI / 2 - th, Math.PI / 2 + th, true); g.closePath();
        g.fillStyle = live ? IOS.green : IOS.red; g.fill();
        g.shadowColor = 'transparent'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke();
        g.translate(0, -PH);
        if (live) tick(g, PR * .78, 2.2);
        else { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(0, 0, 4.6, 0, 6.2832); g.fill(); }
        g.restore();
        return;
      }
      var d = t === Infinity ? 1 : ease((t - INTRO.dot0 - Math.min(1, p.d / dmax) * INTRO.dotSpread - p.h * INTRO.dotJit) / INTRO.dotDur);
      var f = Math.max(0, Math.min(1, (st.wave - p.d) / band));   /* the wave passing: a check grows over the dot */
      if (!(d > 0)) return;
      g.save(); g.translate(x, y);
      if (f < 1) {
        g.save(); g.scale(d, d); shadow(g, 4, 1, .2);
        g.fillStyle = IOS.yellow; g.beginPath(); g.arc(0, 0, RD, 0, 6.2832); g.fill();
        g.shadowColor = 'transparent'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.5; g.stroke(); g.restore();
      }
      if (f > 0) {
        var z = ease(f); g.scale(z, z); shadow(g, 5, 1.5, .22);
        g.fillStyle = IOS.green; g.beginPath(); g.arc(0, 0, RT, 0, 6.2832); g.fill();
        g.shadowColor = 'transparent'; g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.5; g.stroke();
        tick(g, RT, 1.9);
      }
      g.restore();
    }, this);
    g.restore();
  };

  /* frame 10, the multiplier: the moved wall is on more sheets than C3.1.
     From the wall on C3.1 a thin HP-blue leader runs to where the same wall
     sits on each of them (the ceiling plan above, Level 2, two sections,
     two detail sheets); a cloud draws round it there, and the sheet turns
     current. Then leaders run back home and the clouds fold to their spot. */
  var DEPS = [19, 28, 36, 37, 43, 44];
  function depSpot(kind) {   /* where the west wall sits on a sheet of this kind, in sheet units */
    var x = 1012, y = 700, G = geo();
    if (kind === 'l2' || kind === 'rcp' || kind === 'planM') return [PLAN_AT.x + PLAN.w - x, PLAN_AT.y + y];
    if (kind === 'sect' && G) return [PLAN_AT.x + 164 + (975 - G.x0) * 2000 / (G.x1 - G.x0), PLAN_AT.y + 1390 - 1.5 * 330];
    if (kind === 'det') return [PLAN_AT.x + 590, PLAN_AT.y + 400];
    return [PLAN_AT.x + x, PLAN_AT.y + y];
  }
  Renderer.prototype.deps = function (deps, sx, sy, k) {   /* a small HP-blue dot where the wall sits: on C3.1, and on each sheet as it turns */
    var g = this.g, h = depSpot('ours');
    g.save(); g.fillStyle = C.hp;
    g.beginPath(); g.arc(sx(OURS_XY[0] + h[0]), sy(OURS_XY[1] + h[1]), 2.4, 0, 6.2832); g.fill();
    deps.forEach(function (d, i) {
      if (!(d.live > 0)) return;
      var idx = DEPS[i], xy = sheetXY(OUR_SET, idx % OUR_SET.cols, Math.floor(idx / OUR_SET.cols)), sp = depSpot(OUR_KINDS[idx]);
      g.beginPath(); g.arc(sx(xy[0] + sp[0]), sy(xy[1] + sp[1]), 2.2 * ease(d.live / .3), 0, 6.2832); g.fill();
    });
    g.restore();
  };
  /* a sheet drawn whole into a canvas (frames 5 and 7: the print in hand).
     The print: C3.1 in grey, its title strip carrying v.015 (its QR is the
     frame's own, drawn on it). The live sheet: v.016 in HP blue, the west
     wall picked up and set 600 mm east, in a cloud */
  function drawSheet(cv, kind, live, opts) {
    var g = cv.getContext('2d'), s = cv.width / SHEET.w;
    g.setTransform(s, 0, 0, s, 0, 0);
    g.fillStyle = live ? C.paperLive : C.paper; g.fillRect(0, 0, SHEET.w, SHEET.h);
    lines(g, kind, live, s);
    if (opts && opts.moved) {
      g.save(); g.translate(PLAN_AT.x, PLAN_AT.y);
      g.fillStyle = C.paperLive; g.fillRect(WALL.x0 - 16, WALL.y0, 32, WALL.y1 - WALL.y0);
      g.fillStyle = C.deep; g.fillRect(WALL.x1 - 6, WALL.y0, 12, WALL.y1 - WALL.y0);
      g.strokeStyle = C.hp; g.lineWidth = Math.max(3, 1.2 / s); g.lineCap = 'round';
      selection(g, WALL.x0 - 70, 470, WALL.x1 - WALL.x0 + 140, 360, s, 1);
      g.restore();
    }
    furniture(g, live, s, kind, opts && opts.rev);
  }
  var LOOP = typeof Path2D !== 'undefined' ? new Path2D('M140 128C124 114 86 116 74 138C62 162 86 186 116 185C146 184 162 162 152 140C146 127 130 121 114 123') : null;

  /* where the site's sweep has reached (world x): every sheet left of it is
     current, live; -Infinity before it starts */
  function sweepOf(s, st) { return s.ours && st.sweep != null ? st.sweep : -Infinity; }

  /* our sheet (or Level 2), drawn in full: paper, the plan, its marks */
  Renderer.prototype.full = function (kind, x, y, k, st, live) {
    var g = this.g, s = k;
    g.save(); g.translate(x, y); g.scale(s, s);
    /* magnified, bilinear is enough (and "high" costs a lot there) */
    g.imageSmoothingQuality = k * this.dpr * SHEET.w / 2328 * (2328 / 1800) > 1.2 ? 'low' : 'high';
    var isOurs = kind === 'ours';
    var mode = isOurs ? st.ours : (live ? 'live' : 'print');
    /* once the callout covers the whole view, nothing outside it shows */
    var T = window.BWTrace, covered = false;
    if (isOurs && st.callout > 0 && T) {
      var ccx = x + (PLAN_AT.x + T.c[0]) * k, ccy = y + (PLAN_AT.y + T.c[1]) * k, cr = Math.min(st.callout * CALLOUT_R, T.c[2]) * k;
      covered = [[0, 0], [this.W, 0], [0, this.H], [this.W, this.H]].every(function (p) { return Math.hypot(p[0] - ccx, p[1] - ccy) < cr - 2; });
    }
    var divX = PLAN_AT.x + (st.div == null ? (mode === 'live' ? 0 : 1) : st.div) * PLAN.w;
    if (covered) {
      detail(g, st, s, mode, divX, true);
      if (st.dim > 0) dimension(g, st.dim, s);
      clouds(g, st, s);
      if (mode === 'split') { g.fillStyle = C.hp; g.fillRect(divX - .75 / s, PLAN_AT.y - 40, 1.5 / s, PLAN.h + 80); }
      g.restore(); return;
    }
    g.fillStyle = mode === 'print' ? C.paper : C.paperLive; g.fillRect(0, 0, SHEET.w, SHEET.h);
    if (!isOurs) {
      plate(g, 'l2', live, s);
    } else {
      if (mode === 'split') {
        g.save(); g.beginPath(); g.rect(0, 0, divX, SHEET.h); g.clip();
        g.fillStyle = C.paper; g.fillRect(0, 0, SHEET.w, SHEET.h);
        plate(g, 'plan', false, s); g.restore();
        g.save(); g.beginPath(); g.rect(divX, 0, SHEET.w, SHEET.h); g.clip();
        plate(g, 'plan', true, s); marks(g, st, s); g.restore();
      } else {
        plate(g, 'plan', mode === 'live', s);
        if (mode === 'live') marks(g, st, s);
      }
    }
    if (isOurs && st.callout > 0) detail(g, st, s, mode, divX, false);
    if (isOurs) clouds(g, st, s);
    furniture(g, mode === 'live', s, kind);   /* a print's title block stays paper until the print is live */
    if (isOurs && st.dim > 0) dimension(g, st.dim, s);
    if (isOurs && mode === 'split') {   /* the divider: print on its left, the source on its right */
      g.fillStyle = C.hp; g.fillRect(divX - 1.2 / s, PLAN_AT.y - 40, 2.4 / s, PLAN.h + 80);
    }
    g.restore();
  };
  /* v.016 on the live plan: the old wall erased, the moved wall, the duct
     (page.css .bw-erase / .bw-wall / .bw-duct, at the same weights) */
  function marks(g, st, s) {
    var m = st.marks || {};
    g.save(); g.translate(PLAN_AT.x, PLAN_AT.y);
    g.lineCap = 'round';
    g.strokeStyle = C.paperLive; g.lineWidth = 26;
    g.beginPath(); g.moveTo(WALL.x0, WALL.y0); g.lineTo(WALL.x0, WALL.y1); g.stroke();
    if (m.ghost > 0) {
      g.strokeStyle = C.hpLine; g.lineWidth = 4; g.setLineDash([14, 12]); g.globalAlpha = m.ghost;
      g.beginPath(); g.moveTo(WALL.x0, WALL.y0); g.lineTo(WALL.x0, WALL.y1); g.stroke();
      g.setLineDash([]); g.globalAlpha = 1;
    }
    g.lineCap = 'butt'; g.strokeStyle = C.deep; g.lineWidth = 11;
    g.beginPath(); g.moveTo(WALL.x1, WALL.y0); g.lineTo(WALL.x1, WALL.y1); g.stroke();
    /* the duct: the run the moved wall crosses, or v.017's, which starts east of the wall */
    var cut = m.cmp == null ? (m.duct17 ? PLAN.w + 100 : -100) : m.cmp;   /* the divider: v.017 left of it, v.016 right */
    g.save(); g.beginPath(); g.rect(cut, -100, PLAN.w + 200, PLAN.h + 200); g.clip(); duct(g, false); clash(g, m.clash); g.restore();
    if (cut > 0) {
      g.save(); g.beginPath(); g.rect(-100, -100, cut + 100, PLAN.h + 200); g.clip(); duct(g, true);
      if (m.cmpOn > 0) {   /* what v.017 removed (pink) and added (cyan), iOS's (story.css overrides page.css's CMY) */
        g.globalAlpha = m.cmpOn; g.lineCap = 'butt';
        g.strokeStyle = IOS.pink; g.lineWidth = 7; g.setLineDash([18, 12]);
        g.beginPath(); g.moveTo(DUCT.x0, DUCT.y); g.lineTo(DUCT17.x, DUCT.y); g.stroke(); g.setLineDash([]);
        g.strokeStyle = IOS.cyan; g.lineWidth = 18;
        g.beginPath(); g.moveTo(DUCT17.x, DUCT17.y); g.lineTo(DUCT17.x, DUCT.y); g.stroke();
        g.globalAlpha = 1;
      }
      g.restore();
      if (m.cmp != null && m.cmp > 0 && m.cmp < PLAN.w) { g.fillStyle = C.hp; g.fillRect(m.cmp - 1.2 / s, -20, 2.4 / s, PLAN.h + 40); }
    }
    g.restore();
  }
  var DUCT17 = { x: 1075, y: 830 };   /* v.017: the run rises east of the moved wall and never meets it */
  function duct(g, v17) {
    g.strokeStyle = C.rev; g.lineWidth = 9; g.setLineDash([22, 12]); g.lineCap = 'round';
    g.beginPath();
    if (v17) { g.moveTo(DUCT17.x, DUCT17.y); g.lineTo(DUCT17.x, DUCT.y); g.lineTo(DUCT.x1, DUCT.y); }
    else { g.moveTo(DUCT.x0, DUCT.y); g.lineTo(DUCT.x1, DUCT.y); }
    g.stroke(); g.setLineDash([]);
  }
  /* the crossing, as the clash Tuesday's photo reports (page.css .bw-clash) */
  function clash(g, o) {
    if (!(o > 0)) return;
    g.globalAlpha = o; g.strokeStyle = '#E5484D'; g.lineWidth = 16; g.lineCap = 'round';
    g.beginPath(); g.moveTo(WALL.x1 - 34, DUCT.y); g.lineTo(WALL.x1 + 34, DUCT.y); g.stroke();
    g.globalAlpha = 1;
  }

  /* Detail 1, a construction detail. Inside the callout the plan is redrawn
     as a drawing would be at 1:10: the west wall built up (two boards each
     side, studs at 600 centres, insulation), the other cut walls hatched,
     the duct drawn to its width with its centreline, the grid line and its
     bubble. Print on the divider's left in grey ink, the source on its right
     in HP blue, as on the sheet. Up close (k >= 2) the build-up shows; at
     1:50 the same walls are hatched bands. */
  var INK = {
    print: { line: '#55555C', hatch: 'rgba(22, 20, 29, .32)', cut: '#1F1D24', fill: '#F0F0F2', paper: '#FFFFFF' },
    live: { line: '#3366DD', hatch: 'rgba(46, 102, 222, .42)', cut: '#1A47B8', fill: '#E3EBFC', paper: '#F5F8FE' },
    moved: { line: '#0E3191', hatch: 'rgba(14, 49, 145, .5)', cut: '#0E3191', fill: '#D3DEF9', paper: '#F5F8FE' }
  };
  var DUCT_W = 300 / MM, INS = 25 / MM;
  function isWest(w) { return w[0] < WALL.x0 && w[0] + w[2] > WALL.x0 && w[3] > 300; }
  function hatch(g, x, y, w, h, step) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.beginPath();
    for (var d = -h; d < w; d += step) { g.moveTo(x + d, y + h); g.lineTo(x + d + h, y); }
    g.stroke(); g.restore();
  }
  /* a stud wall in plan section, centred on xc */
  function buildUp(g, xc, y0, y1, ink, s, full) {
    var t = 180 / MM, b = 12.5 / MM, xL = xc - t / 2, xR = xc + t / 2;
    g.fillStyle = ink.fill; g.fillRect(xL, y0, t, y1 - y0);
    if (full) {
      g.strokeStyle = ink.line; g.lineWidth = LW.thin / s; g.beginPath();
      [xL + b, xL + 2 * b, xR - b, xR - 2 * b].forEach(function (x) { g.moveTo(x, y0); g.lineTo(x, y1); });
      g.stroke();
      var c0 = xL + 2 * b, c1 = xR - 2 * b, sw = 50 / MM, pitch = 600 / MM, first = y0 + 35;
      g.fillStyle = ink.paper;
      for (var y = first; y < y1; y += pitch) {   /* timber in section: a box with its cross */
        g.fillRect(c0, y - sw / 2, c1 - c0, sw);
        g.strokeRect(c0, y - sw / 2, c1 - c0, sw);
        g.beginPath(); g.moveTo(c0, y - sw / 2); g.lineTo(c1, y + sw / 2); g.moveTo(c1, y - sw / 2); g.lineTo(c0, y + sw / 2); g.stroke();
      }
      g.beginPath();   /* insulation: a zigzag between the studs */
      var zz = (c1 - c0) * .8;
      for (y = first; y < y1; y += pitch) {
        var a0 = y + sw / 2 + .6, a1 = Math.min(y1, y + pitch - sw / 2 - .6), side = 0;
        g.moveTo(c0 + .6, a0);
        for (var yy = a0 + zz / 2; yy <= a1; yy += zz / 2) { side = 1 - side; g.lineTo(side ? c1 - .6 : c0 + .6, yy); }
      }
      g.stroke();
    } else {
      g.strokeStyle = ink.hatch; g.lineWidth = LW.thin / s; hatch(g, xL, y0, t, y1 - y0, 6 / s);
    }
    g.strokeStyle = ink.cut; g.lineWidth = LW.thick / s; g.strokeRect(xL, y0, t, y1 - y0);
  }
  /* the duct to its width: insulation edge, the duct, its centreline */
  function ductTrace(g, v17) {
    g.beginPath();
    if (v17) { g.moveTo(DUCT17.x, DUCT17.y + 80); g.lineTo(DUCT17.x, DUCT.y); g.lineTo(DUCT.x1 + 120, DUCT.y); }
    else { g.moveTo(DUCT.x0, DUCT.y); g.lineTo(DUCT.x1 + 120, DUCT.y); }
  }
  function ductDetail(g, s, v17, paper, alpha) {
    g.save(); g.globalAlpha = alpha == null ? 1 : alpha; g.lineJoin = 'miter'; g.lineCap = 'butt';
    var amber = C.rev, thin = LW.thin / s, med = LW.medium / s;
    ductTrace(g, v17); g.strokeStyle = amber; g.lineWidth = DUCT_W + 2 * INS + thin; g.stroke();
    ductTrace(g, v17); g.strokeStyle = paper; g.lineWidth = DUCT_W + 2 * INS - thin; g.stroke();
    ductTrace(g, v17); g.strokeStyle = amber; g.lineWidth = DUCT_W + med; g.stroke();
    ductTrace(g, v17); g.strokeStyle = paper; g.lineWidth = DUCT_W - med; g.stroke();
    ductTrace(g, v17); g.strokeStyle = amber; g.lineWidth = thin; g.setLineDash([14 / s, 3 / s, 2 / s, 3 / s]); g.stroke(); g.setLineDash([]);
    g.restore();
  }
  function label(g, s, x, y, txt, color, align) {
    g.font = '500 ' + (11 / s) + 'px Archivo, system-ui, sans-serif'; g.textAlign = align || 'left'; g.textBaseline = 'middle';
    g.lineWidth = 4 / s; g.strokeStyle = '#FFFFFF'; g.strokeText(txt, x, y); g.fillStyle = color; g.fillText(txt, x, y);
  }
  /* the plan's fixtures at about 1:50: door swings, the spiral stair, showers,
     basins and WCs, the benches' slats, the deck (story-trace.js fx). Up close
     a construction detail leaves them out, so they thin away as the camera
     nears 1:10, gone where the build-up starts (s = 2) */
  var FX_GONE = 2, FX_FADE = .6;
  function fixtures(g, fx, ink, s, a) {
    function segs(ls) { ls.forEach(function (l) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); }); }
    function arcs(cs) { cs.forEach(function (c) { g.moveTo(c[0] + c[2] * Math.cos(c[3]), c[1] + c[2] * Math.sin(c[3])); g.arc(c[0], c[1], c[2], c[3], c[4]); }); }
    function rings(cs) { cs.forEach(function (c) { g.moveTo(c[0] + c[2], c[1]); g.arc(c[0], c[1], c[2], 0, 6.2832); }); }
    g.save(); g.globalAlpha *= a; g.lineWidth = LW.thin / s; g.lineCap = 'butt';
    g.strokeStyle = ink.hatch; g.beginPath(); segs(fx.light); g.stroke();
    g.strokeStyle = ink.line; g.beginPath();
    segs(fx.lines); arcs(fx.arcs); rings(fx.circles);
    fx.ovals.forEach(function (o) { g.moveTo(o[0] + o[2], o[1]); g.ellipse(o[0], o[1], o[2], o[3], 0, 0, 6.2832); });
    g.stroke();
    g.setLineDash([5 / s, 3 / s]); g.beginPath(); segs(fx.dash); rings(fx.dashCircles); g.stroke(); g.setLineDash([]);
    g.fillStyle = ink.line; g.beginPath(); rings(fx.dots); g.fill();
    g.restore();
  }
  function detail(g, st, s, mode, divX, covered) {
    var T = window.BWTrace; if (!T) return;
    var cx = PLAN_AT.x + T.c[0], cy = PLAN_AT.y + T.c[1], r = st.callout * CALLOUT_R, full = s >= 2;
    var m = st.marks || {}, ghost = m.ghost == null ? 1 : m.ghost;
    var halves = mode === 'split' ? [[false, 0, divX], [true, divX, SHEET.w]] : [[mode === 'live', 0, SHEET.w]];
    halves.forEach(function (h) {
      var live = h[0], ink = live ? INK.live : INK.print;
      g.save();
      if (!covered) { g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.clip(); }   /* covering the view, the circle clips nothing */
      g.beginPath(); g.rect(h[1], 0, h[2] - h[1], SHEET.h); g.clip();
      g.fillStyle = ink.paper; g.fillRect(cx - T.c[2], cy - T.c[2], 2 * T.c[2], 2 * T.c[2]);
      g.translate(PLAN_AT.x, PLAN_AT.y);
      /* linework, then the cut walls */
      g.strokeStyle = ink.line; g.lineWidth = LW.thin / s; g.beginPath();
      T.lines.forEach(function (l) { g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); });
      g.stroke();
      if (T.fx && s < FX_GONE) fixtures(g, T.fx, ink, s, Math.min(1, (FX_GONE - s) / FX_FADE));
      T.walls.forEach(function (w) {
        if (isWest(w)) return;
        g.fillStyle = ink.paper; g.fillRect(w[0], w[1], w[2], w[3]);
        g.strokeStyle = ink.hatch; g.lineWidth = LW.thin / s; hatch(g, w[0], w[1], w[2], w[3], 6 / s);
        g.strokeStyle = ink.cut; g.lineWidth = LW.thick / s; g.strokeRect(w[0], w[1], w[2], w[3]);
      });
      /* the duct: v.016's run, or v.017's, compared in behind a divider */
      var cut = m.cmp == null ? (m.duct17 ? PLAN.w + 100 : -100) : m.cmp;
      g.save(); g.beginPath(); g.rect(cut, -100, PLAN.w + 200, PLAN.h + 200); g.clip(); ductDetail(g, s, false, ink.paper); g.restore();
      if (cut > 0) {
        g.save(); g.beginPath(); g.rect(-100, -100, cut + 100, PLAN.h + 200); g.clip(); ductDetail(g, s, true, ink.paper);
        if (m.cmpOn > 0) {   /* v.017 against v.016: removed in pink, added in cyan */
          g.globalAlpha = m.cmpOn; g.lineCap = 'butt';
          g.strokeStyle = IOS.pink; g.lineWidth = 2 / s; g.setLineDash([8 / s, 5 / s]);
          g.beginPath(); g.moveTo(DUCT.x0, DUCT.y); g.lineTo(DUCT17.x, DUCT.y); g.stroke(); g.setLineDash([]);
          g.strokeStyle = IOS.cyanA; g.lineWidth = DUCT_W;
          g.beginPath(); g.moveTo(DUCT17.x, DUCT17.y + 80); g.lineTo(DUCT17.x, DUCT.y); g.stroke();
          g.globalAlpha = 1;
        }
        g.restore();
      }
      /* the west wall: where the print has it, or picked up and moved */
      var moving = live && st.wallX != null;
      if (!moving) buildUp(g, WALL.x0, WALL.y0, WALL.y1, ink, s, full);
      else {
        if (st.wallX > WALL.x0 + 2 && ghost > 0) {
          g.save(); g.globalAlpha = ghost; g.setLineDash([6 / s, 5 / s]); g.strokeStyle = C.hpLine; g.lineWidth = LW.medium / s;
          g.strokeRect(WALL.x0 - 90 / MM, WALL.y0, 180 / MM, WALL.y1 - WALL.y0); g.restore();
        }
        buildUp(g, st.wallX, WALL.y0, WALL.y1, INK.moved, s, full);
      }
      /* the clash, where the moved wall crosses the duct */
      if (m.clash > 0 && !(m.duct17)) {
        g.save(); g.globalAlpha = m.clash; g.strokeStyle = '#E5484D'; g.lineWidth = LW.thick / s;
        g.beginPath(); g.arc(WALL.x1, DUCT.y, 34, 0, 6.2832); g.stroke(); g.restore();
      }
      if (live && s >= 1.5) {   /* the duct's note, on a leader */
        var lx = 1190, ly = DUCT.y - DUCT_W / 2 - INS;
        g.strokeStyle = '#B45309'; g.lineWidth = LW.thin / s;
        g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 18, ly - 34); g.lineTo(lx + 30, ly - 34); g.stroke();
        g.fillStyle = '#B45309'; g.beginPath(); g.arc(lx, ly, 1.6 / s, 0, 6.2832); g.fill();
        label(g, s, lx + 33, ly - 34, 'Duct 300 × 200', '#B45309');
      }
      g.restore();
    });
    /* the grid line the west wall sat on, and its bubble */
    g.save(); g.translate(PLAN_AT.x, PLAN_AT.y);
    g.strokeStyle = 'rgba(22, 20, 29, .45)'; g.lineWidth = LW.thin / s; g.setLineDash([16 / s, 3 / s, 2 / s, 3 / s]);
    g.beginPath(); g.moveTo(WALL.x0, T.c[1] - T.c[2]); g.lineTo(WALL.x0, 780 - 12 / s); g.stroke(); g.setLineDash([]);
    var br = 11 / s;
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(WALL.x0, 780, br, 0, 6.2832); g.fill(); g.stroke();
    g.font = '500 ' + (11 / s) + 'px Archivo, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1F1D24';
    g.fillText('C', WALL.x0, 780 + .5 / s);
    g.restore();
    if (covered) return;
    g.strokeStyle = C.hp; g.lineWidth = 1.25 / s;
    g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.stroke();
  }
  /* what changed, marked the way iOS selects: a rounded outline drawn on in
     HP blue (no scallops); once a fix is in, a round green check settles on
     its corner. In plan px on our sheet; screen-constant weights. */
  var OK = IOS.green;
  function selection(g, x, y, w, h, s, p) {   /* settles in about its centre, never half-drawn */
    var r = Math.min(10 / s, w / 4, h / 4), f = ease(p), z = 1.06 - .06 * f;
    g.save(); g.globalAlpha *= Math.min(1, p * 4);
    g.translate(x + w / 2, y + h / 2); g.scale(z, z); g.translate(-(x + w / 2), -(y + h / 2));
    g.fillStyle = 'rgba(2, 74, 216, .05)'; g.strokeStyle = C.hp; g.lineWidth = 1.5 / s;
    g.beginPath(); rr(g, x, y, w, h, r); g.fill(); g.stroke(); g.restore();
  }
  function check(g, cx, cy, s, f) {   /* checkmark.circle.fill, settling in (f 0..1, no bounce) */
    var r = 9 / s * (.6 + .4 * f);
    g.save(); g.globalAlpha *= Math.min(1, f * 3);
    g.fillStyle = OK; g.beginPath(); g.arc(cx, cy, r, 0, 6.2832); g.fill();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.5 / s; g.stroke();
    g.lineWidth = 1.7 / s; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    g.moveTo(cx - r * .42, cy + r * .02); g.lineTo(cx - r * .1, cy + r * .34); g.lineTo(cx + r * .46, cy - r * .3); g.stroke();
    g.restore();
  }
  function clouds(g, st, s) {
    (st.clouds || []).forEach(function (c) {
      if (!(c.p > 0)) return;
      g.save(); g.translate(PLAN_AT.x, PLAN_AT.y);
      selection(g, c.x, c.y, c.w, c.h, s, c.p);
      if (c.check && c.p > .7) check(g, c.x + c.w, c.y, s, ease((c.p - .7) / .3));
      g.restore();
    });
  }
  /* the 600 mm between the print's wall and the source's, as a drawing
     dimensions it: a thin line from centre to centre, 45-degree ticks, the
     figure set above the line; drawn on from the print's side */
  function dimension(g, p, s) {
    var y = PLAN_AT.y + DIM_Y, a = PLAN_AT.x + WALL.x0, b = PLAN_AT.x + WALL.x1, t = 5 / s, o = 7 / s;
    g.save(); g.strokeStyle = C.hp; g.lineWidth = LW.thin * 1.6 / s; g.lineCap = 'butt';
    var e = a + (b - a) * Math.min(1, p / .85);
    g.beginPath();
    g.moveTo(a - o, y); g.lineTo(e + (p >= .85 ? o : 0), y);
    g.moveTo(a - t, y + t); g.lineTo(a + t, y - t);
    if (p >= .85) { g.moveTo(b - t, y + t); g.lineTo(b + t, y - t); }
    g.stroke();
    if (p >= .9) label(g, s, (a + b) / 2, y - 9 / s, '600', C.hp, 'center');
    g.restore();
  }

  return {
    MM: MM, CALLOUT_R: CALLOUT_R, SHEET: SHEET, PLAN: PLAN, PLAN_AT: PLAN_AT, SET: SET, PITCH: PITCH, WALL: WALL, DUCT: DUCT, DIM_Y: DIM_Y,
    OURS_XY: OURS_XY, L2_XY: L2_XY, onOurs: onOurs, onL2: onL2,
    ratio: ratio, kAt: kAt, isoScale: isoScale, group: group, bar: bar,
    framings: framings, between: between, LW: LW, load: load, whenReady: function (f) { if (ready) f(); else onReady.push(f); },
    Renderer: Renderer, C: C, INTRO: INTRO, boxAt: boxAt, DEPS: DEPS, drawSheet: drawSheet, STRIP_X: STRIP_X,
    drawQR: function (cv, color) { var g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); qr(g, 0, 0, cv.width, color); }
  };
})();
