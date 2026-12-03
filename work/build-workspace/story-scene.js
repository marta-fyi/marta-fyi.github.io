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
 * that changed after it was printed, HP blue live.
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

  /* procedural linework for the other kinds, in plan px inside the plan area */
  function lines(g, kind, live, s) {
    var ln = live ? C.hpLine : C.line, wl = live ? '#A9C0F1' : C.wall;
    g.save(); g.translate(PLAN_AT.x, PLAN_AT.y);
    g.lineWidth = Math.max(4, 1 / s); g.strokeStyle = ln; g.fillStyle = wl;
    var i, x, y;
    if (kind === 'plan' || kind === 'planM' || kind === 'rcp' || kind === 'ours' || kind === 'l2') {
      var src = live ? IMG_LIVE : IMG_PRINT;
      g.save();
      if (kind !== 'plan' && kind !== 'ours') { g.translate(PLAN.w, 0); g.scale(-1, 1); }   /* another floor: page.js .bw-flip */
      if (src) g.drawImage(src, 0, 0, PLAN.w, PLAN.h);
      if (kind === 'rcp' || kind === 'l2') {
        g.fillStyle = live ? 'rgba(245, 248, 254, .5)' : 'rgba(255, 255, 255, .5)'; g.fillRect(0, 0, PLAN.w, PLAN.h);   /* .bw-veil */
        ceiling(g, live, s, true);
      }
      g.restore();
    } else if (kind === 'elev' || kind === 'sect') {
      var base = 1380;
      g.beginPath(); g.moveTo(80, base); g.lineTo(2250, base); g.lineWidth = Math.max(10, 1.5 / s); g.stroke();
      g.lineWidth = Math.max(4, 1 / s);
      for (i = 0; i < 4; i++) {
        y = base - 280 * (i + 1);
        if (kind === 'sect') g.fillRect(260, y - 18, 1800, 36); else { g.beginPath(); g.moveTo(260, y); g.lineTo(2060, y); g.stroke(); }
        for (x = 340; x < 2000; x += 170) if (kind === 'elev') g.strokeRect(x, y + 70, 110, 150);
      }
      g.strokeRect(260, base - 1120, 1800, 1120);
      if (kind === 'sect') for (x = 260; x <= 2060; x += 450) g.fillRect(x - 16, base - 1120, 32, 1120);
    } else if (kind === 'site') {
      g.strokeRect(120, 120, 2088, 1368);
      g.fillRect(620, 420, 980, 700);
      g.beginPath(); g.moveTo(0, 1300); g.lineTo(PLAN.w, 1240); g.moveTo(1900, 0); g.lineTo(1960, PLAN.h); g.stroke();
      for (i = 0; i < 9; i++) { g.beginPath(); g.arc(240 + i * 200, 1420, 44, 0, 6.283); g.stroke(); }
    } else if (kind === 'grid') {
      g.setLineDash([60, 30]);
      for (x = 300; x <= 2100; x += 360) { g.beginPath(); g.moveTo(x, 160); g.lineTo(x, 1460); g.stroke(); }
      for (y = 260; y <= 1360; y += 275) { g.beginPath(); g.moveTo(200, y); g.lineTo(2160, y); g.stroke(); }
      g.setLineDash([]);
      for (x = 300; x <= 2100; x += 360) { g.beginPath(); g.arc(x, 100, 48, 0, 6.283); g.stroke(); }
      for (x = 300; x <= 2100; x += 360) for (y = 260; y <= 1360; y += 275) g.fillRect(x - 22, y - 22, 44, 44);
    } else {   /* det: four details, each a hatched section in a box */
      for (i = 0; i < 4; i++) {
        x = 120 + (i % 2) * 1080; y = 100 + Math.floor(i / 2) * 760;
        g.strokeRect(x, y, 980, 660);
        g.fillRect(x + 160, y + 240, 660, 120);
        g.beginPath(); for (var h = 0; h < 660; h += 60) { g.moveTo(x + 160 + h, y + 240); g.lineTo(x + 160 + h + 60, y + 360); } g.stroke();
        g.beginPath(); g.arc(x + 70, y + 600, 40, 0, 6.283); g.stroke();
      }
    }
    g.restore();
  }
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
  function furniture(g, live, s) {
    g.strokeStyle = live ? 'rgba(2, 74, 216, .5)' : 'rgba(22, 20, 29, .32)';
    g.lineWidth = Math.max(3, LW.thin / s);
    g.strokeRect(EDGE, EDGE, SHEET.w - 2 * EDGE, SHEET.h - 2 * EDGE);
    g.beginPath();
    g.moveTo(STRIP_X, EDGE); g.lineTo(STRIP_X, SHEET.h - EDGE);
    [1500, 1640, 1780, 1920].forEach(function (y) { g.moveTo(STRIP_X, y); g.lineTo(SHEET.w - EDGE, y); });
    g.stroke();
    /* the title text, as bars */
    g.fillStyle = live ? 'rgba(2, 74, 216, .45)' : 'rgba(22, 20, 29, .3)';
    g.fillRect(STRIP_X + 40, 1690, 220, 26); g.fillRect(STRIP_X + 40, 1830, 300, 26); g.fillRect(STRIP_X + 40, 1960, 160, 26);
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
  function qr(g, x, y, w) {
    var m = w / 21;
    g.save(); g.translate(x, y); g.scale(m, m); g.fillStyle = C.hp;
    g.beginPath();
    QR_BITS.forEach(function (b) { g.rect(b[0], b[1], 1, 1); });
    [[0, 0], [14, 0], [0, 14]].forEach(function (f) { g.rect(f[0], f[1], 7, 7); g.rect(f[0] + 1, f[1] + 1, 5, 5); g.rect(f[0] + 2, f[1] + 2, 3, 3); });
    g.fill('evenodd');
    g.restore();
  }

  var SPRITES = {};
  var SPRITE_W = [96, 384];
  function sprite(kind, live, wi) {
    var key = kind + (live ? 1 : 0) + wi;
    if (SPRITES[key]) return SPRITES[key];
    var W = SPRITE_W[wi], s = W / SHEET.w, c = canvas(W, W * SHEET.h / SHEET.w), g = c.getContext('2d');
    g.scale(s, s);
    g.fillStyle = live ? C.paperLive : C.paper; g.fillRect(0, 0, SHEET.w, SHEET.h);
    lines(g, kind === 'ours' ? 'plan' : kind === 'l2' ? 'rcp' : kind, live, s);
    furniture(g, live, s);
    if (ready) SPRITES[key] = c;   /* image kinds wait for the plan */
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
    g.fillStyle = C.ground; g.fillRect(0, 0, W, H);
    var x0 = cam.cx - W / 2 / k, y0 = cam.cy - H / 2 / k, x1 = cam.cx + W / 2 / k, y1 = cam.cy + H / 2 / k;
    function sx(x) { return (x - cam.cx) * k + W / 2; }
    function sy(y) { return (y - cam.cy) * k + H / 2; }
    var i0 = Math.floor(x0 / PITCH.x) - 1, i1 = Math.ceil(x1 / PITCH.x) + 1;
    var j0 = Math.floor(y0 / PITCH.y) - 1, j1 = Math.ceil(y1 / PITCH.y) + 1;
    var sw = SHEET.w * k, sh = SHEET.h * k;
    var pPrint = new Path2D(), pLive = new Path2D(), pStripP = new Path2D(), pStripL = new Path2D(), pRev = new Path2D();
    var blocksP = new Path2D(), blocksL = new Path2D();
    var big = [], loops = [], sweeps = [], drafts = [];
    var t = st.introT == null ? Infinity : st.introT, drafting = t < INTRO.draftEnd;
    var revd = INTRO.rev.filter(function (T0) { return t >= T0 + INTRO.revDur; }).length;   /* the opening's revisions done */
    var stripW = Math.max(.6, (SHEET.w - STRIP_X) * k * .08);
    for (var j = j0; j <= j1; j++) for (var i = i0; i <= i1; i++) {
      var s = setAt(i, j);
      if (!s || s.x > x1 || s.y > y1 || s.x + s.w < x0 || s.y + s.h < y0) continue;
      var dist = Math.hypot(s.x + s.w / 2 - SET.w / 2, s.y + s.h / 2 - SET.h / 2);
      if (drafting) drafts.push(s);
      var sweep = sweepOf(s, st), setLive = !s.ours && (dist <= st.wave || sweep === Infinity);
      if (sweep > s.x - 600 && sweep < s.x + s.w + 600) sweeps.push([sx(sweep), sy(s.y - 300), sy(s.y + s.h + 300)]);
      if (sw < 1.4) {   /* a whole set below a pixel a sheet: one block */
        (setLive ? blocksL : blocksP).rect(sx(s.x), sy(s.y), s.w * k, s.h * k);
        continue;
      }
      var oursLive = s.ours && sweep === Infinity && st.ours === 'live';   /* the whole site current: at a distance, one set among the live */
      if (sw < 10 && (!s.ours || oursLive)) {   /* small: the set's sprite, then what changed on it */
        g.drawImage(setSprite(s, setLive || oursLive), sx(s.x), sy(s.y), s.w * k, s.h * k);
        if (!setLive && !oursLive && st.rev > 0) for (var ri = 0; ri < s.n; ri++) {
          var gr = grow(st.rev, hash(s.i * 131 + ri, s.j * 7 + 3, 9));
          if (!(gr > 0)) continue;
          var rxy = sheetXY(s, ri % s.cols, Math.floor(ri / s.cols)), rq = triQ(sw) * gr;
          tri(pRev, sx(rxy[0]) + sw - rq * .55, sy(rxy[1]) + rq * .5, rq);
        }
        continue;
      }
      for (var idx = 0; idx < s.n; idx++) {
        var c = idx % s.cols, r = Math.floor(idx / s.cols), xy = sheetXY(s, c, r);
        if (xy[0] > x1 || xy[1] > y1 || xy[0] + SHEET.w < x0 || xy[1] + SHEET.h < y0) continue;
        var kind = kindOf(s, idx), live = setLive || xy[0] + SHEET.w / 2 < sweep, rx = sx(xy[0]), ry = sy(xy[1]);
        if (s.ours) live = kind === 'ours' ? st.ours === 'live' : xy[0] + SHEET.w / 2 < sweep;
        /* its revision mark, 0..1: the opening's three sheets once revised, the rest as the field's revisions grow */
        var fi = s.ours ? INTRO.idx.indexOf(idx) : -1;
        var changed = live ? 0 : fi >= 0 ? (revd > fi ? 1 : 0) : grow(st.rev, hash(s.i * 131 + idx, s.j * 7 + 3, 9));
        if (sw < 6) {
          (live ? pLive : pPrint).rect(rx, ry, sw, sh);
          if (sw >= 3.5) (live ? pStripL : pStripP).rect(rx + STRIP_X * k, ry + sh * .08, stripW, sh * .84);
          if (changed) { var q = triQ(sw) * changed; tri(pRev, rx + sw - q * .55, ry + q * .5, q); }
        } else {
          big.push([kind, live, rx, ry, changed, s.ours && (kind === 'ours' || kind === 'l2'), xy, s, idx]);
        }
        if (!live && sw >= 30 && sw <= 180 && st.marker && hash(s.i + idx, s.j, 13) < .16) loops.push([rx, ry]);   /* pen on paper: a site's sheets, not a sheet up close */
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
      var full = b[5] && sw >= 260;
      if (full) self.full(b[0], b[2], b[3], k, st, b[1]);
      else g.drawImage(sprite(b[0], b[1], sw > 150 ? 1 : 0), b[2], b[3], sw, sh);
      /* the paper's edge, thin; live sheets edged in HP blue */
      g.strokeStyle = b[1] ? 'rgba(2, 74, 216, .45)' : 'rgba(22, 20, 29, .22)'; g.lineWidth = LW.thin;
      g.strokeRect(b[2] + .25, b[3] + .25, sw - .5, sh - .5);
      if (b[4]) revMark(g, b[2], b[3], k, b[4]);
    });
    g.fillStyle = C.rev; g.fill(pRev);
    if (t < INTRO.end) this.intro(t, drafts, sx, sy, k);
    /* the callout chain: where the camera goes next, drawn on before it moves */
    (st.callouts || []).forEach(function (o) {
      if (!(o.p > 0)) return;
      var X = sx(o.x), Y = sy(o.y), Wd = o.w * k, Hd = o.h * k, L = 2 * (Wd + Hd);
      g.save(); g.strokeStyle = C.hp; g.lineWidth = 1.25; g.setLineDash([L * Math.min(1, o.p), L + 2]);
      g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Wd, Y); g.lineTo(X + Wd, Y + Hd); g.lineTo(X, Y + Hd); g.closePath(); g.stroke(); g.restore();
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
  /* the revision delta in the title strip: a triangle, the drawing set's
     own sign that a sheet has moved on */
  function revMark(g, x, y, k, f) {
    var s = Math.max(5, Math.min(14, 90 * k)) * (f == null ? 1 : f), cx = x + (STRIP_X + 200) * k, cy = y + 200 * k;
    g.fillStyle = C.rev;
    g.beginPath(); g.moveTo(cx, cy - s * .58); g.lineTo(cx + s * .55, cy + s * .42); g.lineTo(cx - s * .55, cy + s * .42); g.closePath(); g.fill();
  }
  /* the opening, on its own clock (t, ms from when the drawing is ready):
     every set in view drafts itself in from the site outward, each sheet's
     edge traced, then its linework laid down left to right as a pen would;
     then three of the site's sheets are revised one after another, each a
     revision cloud scalloping round the sheet that folds into its triangle */
  var INTRO = { idx: [20, 36, 27], d0: 120, spread: 760, col: 28, dur: 440, rev: [1450, 2100, 2750], revDur: 760, rollAt: 320 };
  INTRO.draftEnd = INTRO.d0 + INTRO.spread + 8 * INTRO.col + INTRO.dur;
  INTRO.end = INTRO.rev[2] + INTRO.revDur;
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
  Renderer.prototype.intro = function (t, drafts, sx, sy, k) {
    var g = this.g, sw = SHEET.w * k, sh = SHEET.h * k, dmax = Math.hypot(this.W, this.H) / 2 / k, L = 2 * (sw + sh);
    if (t < INTRO.draftEnd) {
      g.save(); g.strokeStyle = 'rgba(22, 20, 29, .3)'; g.lineWidth = LW.thin;
      drafts.forEach(function (s) {
        var t0 = INTRO.d0 + Math.min(1, Math.hypot(s.x + s.w / 2 - SET.w / 2, s.y + s.h / 2 - SET.h / 2) / dmax) * INTRO.spread;
        for (var idx = 0; idx < s.n; idx++) {
          var c = idx % s.cols, p = (t - t0 - c * INTRO.col) / INTRO.dur;
          if (p >= 1) continue;
          var xy = sheetXY(s, c, Math.floor(idx / s.cols)), x = sx(xy[0]), y = sy(xy[1]);
          var pb = Math.max(0, Math.min(1, p / .45)), pl = ease((p - .3) / .7);
          g.fillStyle = C.ground; g.fillRect(x + sw * pl - .5, y - 1, sw * (1 - pl) + 1.5, sh + 2);   /* not yet laid down */
          if (pb > 0) { g.setLineDash([L * pb, L + 1]); g.strokeRect(x + .25, y + .25, sw - .5, sh - .5); }   /* the edge, traced */
        }
      });
      g.restore();
    }
    INTRO.rev.forEach(function (T0, i) {
      var u = t - T0; if (u < 0 || u >= INTRO.revDur) return;
      var idx = INTRO.idx[i], xy = sheetXY(OUR_SET, idx % OUR_SET.cols, Math.floor(idx / OUR_SET.cols)), x = sx(xy[0]), y = sy(xy[1]);
      var ax = x + (STRIP_X + 200) * k, ay = y + 200 * k, pad = 3, drawn = ease(u / 380), fold = ease((u - 460) / 300);
      if (fold < 1) {
        g.save(); g.strokeStyle = C.rev; g.lineWidth = 1.25; g.lineCap = 'round';
        g.translate(ax, ay); g.scale(1 - fold, 1 - fold); g.translate(-ax, -ay);
        cloud(g, x - pad, y - pad, sw + 2 * pad, sh + 2 * pad, 2.4, drawn);
        g.restore();
      }
      if (fold > 0) revMark(g, x, y, k, fold);
    });
  };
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
      lines(g, 'l2', live, s);
    } else {
      if (mode === 'split') {
        g.save(); g.beginPath(); g.rect(0, 0, divX, SHEET.h); g.clip();
        g.fillStyle = C.paper; g.fillRect(0, 0, SHEET.w, SHEET.h);
        lines(g, 'plan', false, s); g.restore();
        g.save(); g.beginPath(); g.rect(divX, 0, SHEET.w, SHEET.h); g.clip();
        lines(g, 'plan', true, s); marks(g, st, s); g.restore();
      } else {
        lines(g, 'plan', mode === 'live', s);
        if (mode === 'live') marks(g, st, s);
      }
    }
    if (isOurs && st.callout > 0) detail(g, st, s, mode, divX, false);
    if (isOurs) clouds(g, st, s);
    furniture(g, mode === 'live', s);   /* a print's title block stays paper until the print is live */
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
      if (m.cmpOn > 0) {   /* what v.017 removed (magenta) and added (cyan), page.css .bw-cmp */
        g.globalAlpha = m.cmpOn; g.lineCap = 'butt';
        g.strokeStyle = '#FE6AFF'; g.lineWidth = 7; g.setLineDash([18, 12]);
        g.beginPath(); g.moveTo(DUCT.x0, DUCT.y); g.lineTo(DUCT17.x, DUCT.y); g.stroke(); g.setLineDash([]);
        g.strokeStyle = '#00D3FF'; g.lineWidth = 18;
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
        if (m.cmpOn > 0) {   /* v.017 against v.016: removed in magenta, added in cyan */
          g.globalAlpha = m.cmpOn; g.lineCap = 'butt';
          g.strokeStyle = '#FE6AFF'; g.lineWidth = 2 / s; g.setLineDash([8 / s, 5 / s]);
          g.beginPath(); g.moveTo(DUCT.x0, DUCT.y); g.lineTo(DUCT17.x, DUCT.y); g.stroke(); g.setLineDash([]);
          g.strokeStyle = 'rgba(0, 211, 255, .55)'; g.lineWidth = DUCT_W;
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
  /* revision clouds round what changed, in plan px on our sheet */
  function clouds(g, st, s) {
    (st.clouds || []).forEach(function (c) {
      if (!(c.p > 0)) return;
      g.save(); g.translate(PLAN_AT.x, PLAN_AT.y); g.strokeStyle = c.color || C.rev; g.lineWidth = 1.25 / s; g.lineCap = 'round';
      cloud(g, c.x, c.y, c.w, c.h, 9 / s, c.p); g.restore();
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
    Renderer: Renderer, C: C, INTRO: INTRO
  };
})();
