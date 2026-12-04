/* HP PrintOS Production Hub -- the scroll story's world (story.js).
 *
 * One plane: the print shop as Production Hub shows it, a screen per team in
 * the order an order meets them -- Accounts, Pre-press / Production,
 * Operations / Shipping, Owner -- each drawn quietly from the product's real
 * screens (~/Desktop/prodhub visuals/prodhub/*.png, 1600 x 1012 here): the
 * same top bar, rail and views, then the team's own content as skeleton
 * (bars for text, the real art and stations where the camera comes close).
 * Around it, at the end, every other shop's plane.
 *
 * State (story.js stateAt): introT, the opening's clock; split, the plane
 * coming apart into separate apps (0..1); mark[i], #39208's piece on screen
 * i selected; stop, Printer 2 stopping and its jobs moving to Printer 3;
 * wave, the change reaching the affected orders on every screen.
 *
 * A pure function of (camera, state); world units are the screens' own px.
 */
window.PHScene = (function () {
  'use strict';

  var C = {
    ground: '#E6E7EF', win: '#FFFFFF', line: 'rgba(22, 20, 29, .07)', content: '#F7F7FA', card: '#FFFFFF', edge: 'rgba(22, 20, 29, .09)',
    bar: '#E9EAF0', barD: '#D8D9E2', head: '#EFEFF4', indigo: '#4759F5', rail: '#0F5F73', now: '#1E8BF0',
    blue: '#DDEFFA', amber: '#F6C866', pink: '#FBE3E1', mint: '#DDF6E8', ok: '#34C759', red: '#FF3B30', sel: 'rgba(71, 89, 245, .07)'
  };
  /* an order's bar colour is its identity, never its status (page.css) */
  var IDS = ['#4EF5AB', '#40DEFA', '#B9A6FF', '#FF9AD5', '#FFD66B', '#8FD3FF', '#C6F36B', '#FFB38A', '#9FA8FF'];
  var MINT = IDS[0];
  var SCR = { w: 1600, h: 1012 }, GAP = 140, COLS = 2, ROWS = 3;
  var TEAMS = ['Accounts', 'Pre-press', 'Production', 'Operations', 'Shipping', 'Owner'];
  var APPS = ['Quotes', 'Files', 'Scheduler', 'Tasks', 'Shipments', 'Reports'];
  var PLANE = { w: COLS * SCR.w + (COLS - 1) * GAP, h: ROWS * SCR.h + (ROWS - 1) * GAP };
  var SPLIT = { x: 520, y: 420 };   /* how far apart the apps pull, at split 1 */
  /* screen i's top-left: the plane's gaps widen about its centre as it splits */
  function screenXY(i, split) {
    var s = split || 0, gx = GAP + s * SPLIT.x, gy = GAP + s * SPLIT.y, c = i % COLS, r = Math.floor(i / COLS);
    var w = COLS * SCR.w + (COLS - 1) * gx, h = ROWS * SCR.h + (ROWS - 1) * gy;
    return [PLANE.w / 2 - w / 2 + c * (SCR.w + gx), PLANE.h / 2 - h / 2 + r * (SCR.h + gy)];
  }
  /* #39208's piece on each screen, in the screen's own px */
  var PIECE = [[600, 200, 470, 380], [940, 120, 640, 870], [[761, 472, 279, 98], [1354, 570, 212, 73]], [100, 255, 355, 330], [100, 395, 840, 74], [190, 470, 150, 300]];   /* production: its print and its cut (JOBS) */

  function fit(x, y, w, h, Vw, Vh, m) { return window.StoryCore.fit(x, y, w, h, Vw, Vh, m); }
  function framings(Vw, Vh) {
    var F = {};
    var CAP = 150;   /* the caption card's height: the plane sits in the view above it */
    function above(f) { f.cy += CAP / 2 / f.k; return f; }
    F.shop = above(fit(0, 0, PLANE.w, PLANE.h, Vw, Vh - CAP, .06));
    var a = screenXY(0, 1), z = screenXY(COLS * ROWS - 1, 1);
    F.split = above(fit(a[0], a[1], z[0] + SCR.w - a[0], z[1] + SCR.h - a[1], Vw, Vh - CAP, .04));
    /* a team: its screen across the view, in the upper part, room below for its moment */
    var k = Vw * .94 / SCR.w;
    F.team = TEAMS.map(function (t, i) {
      var p = screenXY(i, 0);
      return { cx: p[0] + SCR.w / 2, cy: p[1] + SCR.h / 2 + (Vh * .5 - Vh * .3) / k, k: k };
    });
    F.field = { cx: PLANE.w / 2, cy: PLANE.h / 2, k: F.shop.k / 8 };
    return F;
  }

  /* --- images: the real art and stations, for when the camera comes close -- */
  var IMG = {}, pending = 0, ready = [];
  function load() {
    [['a39208', '/assets/promo/art-39208.webp'], ['a98410', '/assets/promo/art-98410.webp'], ['a618716', '/assets/promo/art-618716.webp'],
     ['printer', '/assets/promo/station-printer.webp'], ['cutter', '/assets/promo/station-cutter.webp']].forEach(function (d) {
      var im = new Image(); pending++;
      im.onload = im.onerror = function () { if (--pending === 0) ready.splice(0).forEach(function (f) { f(); }); };
      im.src = d[1]; IMG[d[0]] = im;
    });
  }
  function whenReady(fn) { if (pending === 0) requestAnimationFrame(fn); else ready.push(fn); }

  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
  function hash(i, j) { var h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else g.rect(x, y, w, h); }
  function box(g, x, y, w, h, r, fill, edge) { rr(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); if (edge) { g.strokeStyle = edge; g.stroke(); } }
  function bar(g, x, y, w, h, c) { rr(g, x, y, w, h, h / 2); g.fillStyle = c || C.bar; g.fill(); }
  function dot(g, x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = c; g.fill(); }
  function img(g, im, x, y, w, h, r) {
    if (!im || !im.naturalWidth) { box(g, x, y, w, h, r, C.head); return; }
    var s = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s;
    g.save(); rr(g, x, y, w, h, r); g.clip(); g.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); g.restore();
  }

  /* --- one screen, in its own px ------------------------------------------ */
  /* the platform's chrome: one top bar, one rail, one set of views. Split into
     apps, each screen grows its own app's strip instead */
  function chrome(g, i, split) {
    box(g, 0, 0, SCR.w, SCR.h, 28, C.win);
    g.fillStyle = C.content; g.fillRect(72, 102, SCR.w - 72, SCR.h - 102 - 28);
    rr(g, 72, 102, SCR.w - 72, SCR.h - 102, 0);
    g.fillStyle = C.line; g.fillRect(0, 101, SCR.w, 1.5); g.fillRect(71, 102, 1.5, SCR.h - 102 - 10);
    dot(g, 103, 55, 22, '#1F1D24');                                   /* the mark */
    box(g, 515, 36, 615, 40, 20, C.win, C.edge); bar(g, 540, 50, 330, 12, C.bar);
    dot(g, 483, 56, 12, C.bar); dot(g, 1432, 56, 13, C.bar); dot(g, 1481, 56, 13, C.bar); dot(g, 1538, 56, 18, C.barD);
    box(g, 19, 122, 40, 40, 6, C.rail);                               /* + */
    for (var r = 0; r < 9; r++) dot(g, 39, 212 + r * 54, 9, C.barD);
    for (var t = 0; t < 5; t++) { dot(g, 112 + t * 115, 143, 9, C.barD); bar(g, 128 + t * 115, 137, 56, 12, t === viewOf(i) ? '#BFC2D0' : C.bar); }
    if (split > 0) {   /* a separate app: its own strip, its own name's place */
      var cols = ['#7FD6A4', '#F7B267', '#7FB5F2', '#C5A3F0', '#F28FB0', '#8AD1D6'];
      g.save(); rr(g, 0, 0, SCR.w, SCR.h, 28); g.clip();
      g.fillStyle = cols[i]; g.fillRect(0, 0, SCR.w, 10 * split);
      g.restore();
    }
  }
  function viewOf(i) { return [0, 3, 3, 2, 1, 0][i]; }   /* Overview, Calendar, Calendar, Board, List, Overview */

  function card(g, x, y, w, h) { box(g, x, y, w, h, 12, C.card, C.edge); }

  /* Accounts: the overview -- clients, my tasks, the calendar, printing and queued, messages */
  function accounts(g, st) {
    [[88, 186], [88, 590]].forEach(function (p, n) {
      card(g, p[0], p[1], 472, 372);
      box(g, p[0] + 26, p[1] + 26, 52, 52, 8, n ? '#F3C9C4' : '#F7D9A8');
      bar(g, p[0] + 96, p[1] + 34, 130, 16, C.barD); bar(g, p[0] + 96, p[1] + 60, 100, 11);
      dot(g, p[0] + 396, p[1] + 52, 18, C.card); box(g, p[0] + 26, p[1] + 106, 74, 28, 4, n ? C.mint : C.blue); box(g, p[0] + 410, p[1] + 106, 54, 28, 4, C.amber);
      bar(g, p[0] + 26, p[1] + 158, 150, 12); bar(g, p[0] + 26, p[1] + 190, 440, 6); bar(g, p[0] + 26, p[1] + 190, n ? 300 : 232, 6, '#2D8FD5');
      box(g, p[0] + 26, p[1] + 214, 86, 28, 4, C.blue); box(g, p[0] + 120, p[1] + 214, 94, 28, 4, C.blue);
      for (var a = 0; a < 5; a++) dot(g, p[0] + 44 + a * 22, p[1] + 280, 15, ['#D9B7A0', '#C7A38A', '#B9C4CF', '#A9B4C2', '#D6CCC2'][a]);
      box(g, p[0] + 26, p[1] + 312, 144, 32, 4, C.pink);
    });
    card(g, 586, 186, 472, 380);
    bar(g, 602, 216, 110, 16, C.barD);
    for (var r = 0; r < 6; r++) {
      var y = 258 + r * 51;
      g.fillStyle = C.line; g.fillRect(586, y - 8, 472, 1.5);
      bar(g, 602, y + 8, 18, 11); bar(g, 638, y + 6, 160 + (r * 37) % 110, 14, r === 3 || r === 4 ? C.bar : C.barD);
      g.beginPath(); g.arc(1026, y + 14, 12, 0, 6.2832);
      if (r === 3 || r === 4) { g.fillStyle = '#19A34A'; g.fill(); } else { g.strokeStyle = C.barD; g.lineWidth = 2; g.stroke(); g.lineWidth = 1; }
    }
    card(g, 586, 600, 472, 312);
    bar(g, 614, 615, 72, 14, C.barD); box(g, 596, 643, 456, 54, 0, '#E4F2FB'); g.fillStyle = '#2D8FD5'; g.fillRect(596, 643, 4, 54);
    bar(g, 638, 664, 100, 11, '#9CC9EA'); bar(g, 912, 662, 60, 14, '#7FB6E0');
    bar(g, 614, 714, 62, 14, C.barD);
    for (r = 0; r < 4; r++) { g.fillStyle = C.line; g.fillRect(596, 740 + r * 43, 456, 1.5); bar(g, 636, 756 + r * 43, 120, 10); bar(g, 938, 756 + r * 43, 40, 10); }
    card(g, 1084, 186, 472, 346);
    bar(g, 1108, 216, 84, 16, C.barD); dot(g, 1487, 224, 11, '#2D8FD5'); dot(g, 1524, 224, 11, '#2D8FD5');
    for (var c = 0; c < 7; c++) { bar(g, 1112 + c * 64, 268, 26, 9, C.barD); for (r = 0; r < 6; r++) bar(g, 1118 + c * 64, 306 + r * 38, 16, 9, r === 0 && c < 6 || r === 5 && c > 1 ? C.head : C.bar); }
    dot(g, 1320, 348, 14, '#2D8FD5');
    card(g, 1084, 565, 472, 348);
    bar(g, 1108, 604, 80, 16, C.barD);
    for (r = 0; r < 4; r++) { dot(g, 1133, 666 + r * 66, 22, ['#F4C7B8', '#F6C48E', '#BFE0EC', '#C9B6E4'][r]); bar(g, 1172, 652 + r * 66, 170 + (r * 31) % 50, 14, C.barD); bar(g, 1172, 676 + r * 66, 120, 10); }
  }

  /* Pre-press: the calendar behind, an approval request in front -- #39208's */
  function prepress(g, st) {
    g.save(); g.globalAlpha = .5; calendar(g, st, true); g.restore();
    box(g, 932, 112, 660, 890, 18, C.win); g.fillStyle = 'rgba(22, 20, 29, .05)'; g.fillRect(932, 112, 1.5, 890);
    bar(g, 958, 148, 200, 20, C.barD); box(g, 1498, 145, 66, 24, 12, C.head);
    card(g, 958, 202, 606, 178); bar(g, 976, 228, 90, 16, C.barD);
    for (var r = 0; r < 4; r++) { bar(g, 976, 268 + r * 27, 50 + (r * 13) % 30, 10); bar(g, 1053, 268 + r * 27, 80, 10, C.barD); bar(g, 1248, 268 + r * 27, 64, 10); bar(g, 1325, 268 + r * 27, 86, 10, C.barD); }
    card(g, 958, 408, 606, 210); g.fillStyle = '#F7B7AE'; g.fillRect(968, 418, 8, 190);
    box(g, 983, 418, 147, 183, 4, '#1E2D34');
    for (r = 0; r < 4; r++) { bar(g, 1148, 432 + r * 37, 70, 10); bar(g, 1245, 432 + r * 37, 160, 10, C.barD); }
    ['Print', 'Lamination', 'Cutting', 'Packaging'].forEach(function (t, n) { box(g, 1148 + [0, 50, 150, 220][n], 583, [46, 92, 62, 82][n], 24, 12, '#C9CAD2'); });
    card(g, 958, 646, 606, 210); bar(g, 972, 662, 92, 12);
    for (r = 0; r < 3; r++) { box(g, 972, 690 + r * 53, 578, 44, 8, C.card, C.edge); g.fillStyle = '#BFC1CC'; g.fillRect(977, 696 + r * 53, 6, 32); bar(g, 998, 707 + r * 53, 74, 11, C.barD); bar(g, 1088, 707 + r * 53, 150, 11); }
    card(g, 958, 880, 606, 120); bar(g, 972, 898, 110, 12);
    box(g, 972, 928, 578, 46, 8, C.card, C.edge); img(g, IMG.printer, 980, 934, 54, 34, 3); bar(g, 1044, 946, 90, 11);
  }

  /* Production: the calendar -- RIP, three printers, a cutter; the now line */
  /* the jobs, on the calendar's clock (07:30 at y 252, 98 px an hour): [column, top, height, colour, art].
     #39208's print is on Printer 2 09:45-10:45, its cut on Cutter 1 10:45-11:30, the now line 11:24 */
  var JOBS = [
    [1, 318, 100, 4, ''], [1, 430, 160, 1, 'a98410'], [1, 604, 110, 3, ''], [1, 730, 150, 5, ''],
    [2, 318, 140, 5, 'a618716'], [2, 472, 98, 0, 'a39208'], [2, 584, 120, 2, ''], [2, 716, 170, 6, ''],
    [3, 318, 104, 7, ''], [3, 434, 130, 8, ''], [3, 905, 70, 4, ''],
    [4, 318, 60, 4, ''], [4, 390, 150, 3, ''], [4, 570, 73, 0, 'a39208'], [4, 660, 110, 1, '']
  ];
  var COLX = [167, 462, 757, 1050, 1350], COLW = [287, 287, 287, 287, 220];
  function calendar(g, st, dim) {
    var stop = st.stop || 0, tl = ease(st.bars == null ? 1 : st.bars);
    var landed = st.landed == null ? 1 : st.landed, lit = st.lit || 0, now = st.now == null ? 11.4 : st.now;
    g.fillStyle = C.card; g.fillRect(96, 192, 52, 790);
    for (var h = 0; h < 15; h++) bar(g, 104, 252 + h * 49, 32, 9, C.bar);
    box(g, 160, 194, 295, 32, 6, '#EDEAF0'); box(g, 460, 194, 878, 32, 6, '#EAEAF1'); box(g, 1344, 194, 226, 32, 6, '#E8EDE6');
    bar(g, 172, 206, 28, 9, C.barD); bar(g, 472, 206, 54, 9, C.barD); bar(g, 1356, 206, 50, 9, C.barD);
    for (var c = 0; c < 5; c++) {   /* the stations' cards */
      var x = COLX[c], w = COLW[c];
      box(g, x - 3, 228, w + 4, 88, 4, C.card);
      if (c === 0) box(g, x + 4, 230, 136, 82, 3, '#C8C3C0'); else img(g, IMG[c === 4 ? 'cutter' : 'printer'], x + 8, 234, 110, 74, 3);
      bar(g, x + 130, 240, 64, 11, C.barD); bar(g, x + 130, 260, 96, 9);
      if (c === 2 && stop > 0) { dot(g, x + w - 26, 252, 9 * ease(stop / .25), C.red); }   /* Printer 2 stops */
    }
    for (var r = 0; r < 13; r++) {   /* the RIP queue */
      var y = 318 + r * 52.6;
      box(g, 167, y, 283, 46, 4, C.card, C.edge); box(g, 172, y + 3, 44, 40, 3, ['#C9B9A8', '#3A3F52', '#5D8A5A', '#D7A5B0', '#9EC6D8', '#E8C9C9'][r % 6]);
      bar(g, 226, y + 10, 80 + (r * 17) % 50, 10, C.barD); bar(g, 226, y + 28, 44, 8);
    }
    JOBS.forEach(function (j, n) {
      var col = j[0], dx = 0, x, w = COLW[col] - 8;
      if (col === 2 && j[1] >= 584 && stop > 0) dx = (COLX[3] - COLX[2]) * ease((stop - .3) / .5);   /* Printer 2 stops: its later jobs move to Printer 3 */
      x = COLX[col] + 4 + dx;
      var grow = dim ? 1 : ease((tl * 1.6) - (n % 5) * .12), ours = j[4] === 'a39208';
      if (ours && !dim && landed < 1) {   /* #39208's free slot: dashed, lit as it's chosen; then its job lands in it */
        g.save(); g.setLineDash([10, 7]); rr(g, x, j[1], w, j[2], 4);
        g.strokeStyle = lit > 0 ? 'rgba(71, 89, 245, ' + (.35 + .5 * lit) + ')' : 'rgba(22, 20, 29, .22)'; g.lineWidth = 2; g.stroke();
        if (lit > 0) { g.fillStyle = 'rgba(71, 89, 245, ' + (.06 * lit) + ')'; g.fill(); }
        g.restore();
        if (!(landed > 0)) return;
      }
      if (ours && !dim) grow = Math.min(grow, ease(landed));
      if (!(grow > 0)) return;
      if (ours && !dim && grow < 1) { g.save(); g.beginPath(); g.rect(x - 2, j[1] - 2, w + 4, (j[2] + 4) * grow); g.clip(); }
      box(g, x, j[1], w, j[2], 4, j[4] === 'a39208' && !dim ? C.card : '#F1F1F5');
      g.fillStyle = IDS[j[3]]; g.fillRect(x, j[1], 6 * grow, j[2]);   /* its colour: who it is */
      if (j[4]) img(g, IMG[j[4]], x + 6, j[1], 60, Math.min(j[2], 150), 0); else box(g, x + 6, j[1], 60, Math.min(j[2], 150), 0, ['#D9CFC9', '#C9D4DD', '#D6D0E2'][n % 3]);
      bar(g, x + 76, j[1] + 14, 60, 10, C.barD); bar(g, x + 76, j[1] + 34, Math.min(w - 90, 140), 10); bar(g, x + 76, j[1] + 52, 110, 8);
      dot(g, x + 86, j[1] + Math.min(j[2] - 18, 132), 9, '#C9C3BC'); dot(g, x + 104, j[1] + Math.min(j[2] - 18, 132), 9, '#B8C0C8');
      if (ours && !dim) {
        if (grow < 1) g.restore();
        /* done once the now line has passed its end: iOS's checkmark.circle.fill */
        var done = now - (col === 4 ? 11.5 : 10.75);
        if (done > 0) { var f = ease(done / .12), cx = x + w - 20, cy = j[1] + 20; dot(g, cx, cy, 13 * (.6 + .4 * f), C.ok);
          g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - 5.5, cy + .5); g.lineTo(cx - 1.5, cy + 4.5); g.lineTo(cx + 6, cy - 4); g.stroke(); g.lineWidth = 1; }
      }
    });
    if (!dim) { var ny = 252 + (now - 7.5) * 98; g.fillStyle = C.now; g.fillRect(96, ny - 1, SCR.w - 130, 2); box(g, 98, ny - 12, 48, 24, 6, C.now); }
  }
  function production(g, st) { calendar(g, st, false); }

  /* Operations: the board -- on going, completed, upcoming, paused */
  function operations(g, st) {
    var heads = ['#2D8FD5', '#34C759', '#F05BA8', '#8E8E93'], counts = [3, 3, 4, 2];
    for (var c = 0; c < 4; c++) {
      var x = 90 + c * 372;
      box(g, x, 186, 352, 800, 14, '#FBFBFD', C.line);
      dot(g, x + 24, 216, 8, heads[c]); bar(g, x + 40, 208, 90, 16, '#C9D6E8'); bar(g, x + 142, 208, 12, 16, C.barD);
      var y = 248;
      for (var n = 0; n < counts[c]; n++) {
        var h = [300, 258, 228, 270][(c + n) % 4];
        if (y + h > 980) break;
        card(g, x + 16, y, 320, h);
        bar(g, x + 34, y + 22, 170, 14, '#BFD3EC'); dot(g, x + 304, y + 29, 3, C.barD); dot(g, x + 314, y + 29, 3, C.barD); dot(g, x + 294, y + 29, 3, C.barD);
        bar(g, x + 34, y + 58, 260, 9); bar(g, x + 34, y + 76, 210, 9);
        box(g, x + 34, y + 100, 56, 22, 4, C.blue); box(g, x + 96, y + 100, 74, 22, 4, C.blue); if ((c + n) % 3 === 0) box(g, x + 176, y + 100, 40, 22, 4, C.amber);
        bar(g, x + 34, y + 140, 120, 9); bar(g, x + 34, y + 168, 90, 9);
        if (h > 240) { bar(g, x + 34, y + 200, 230, 5); bar(g, x + 34, y + 200, 60 + ((c * 3 + n * 5) % 4) * 50, 5, '#2D8FD5'); }
        for (var a = 0; a < 3; a++) dot(g, x + 48 + a * 18, y + h - 28, 12, ['#C9B3A6', '#AFC1CF', '#D3C4B8'][a]);
        y += h + 20;
      }
    }
  }

  /* Shipping: the shipments, and one's tracking */
  function shipping(g, st) {
    card(g, 88, 186, 868, 800);
    bar(g, 112, 214, 120, 16, C.barD);
    for (var r = 0; r < 10; r++) {
      var y = 252 + r * 72;
      g.fillStyle = C.line; g.fillRect(100, y - 1, 844, 1.5);
      g.fillStyle = IDS[(r * 4 + 1) % IDS.length]; if (r === 2) g.fillStyle = MINT; g.fillRect(100, y + 12, 5, 48);
      box(g, 116, y + 12, 48, 48, 4, ['#D9CFC9', '#C9D4DD', '#D6D0E2'][r % 3]);
      bar(g, 182, y + 18, 70, 11, C.barD); bar(g, 182, y + 40, 130, 9); bar(g, 420, y + 28, 90, 10); bar(g, 600, y + 28, 70, 10);
      box(g, 790, y + 22, 96, 26, 13, [C.mint, C.blue, '#FFF1D6'][r % 3]);
    }
    card(g, 984, 186, 572, 520);
    bar(g, 1008, 214, 150, 16, C.barD); box(g, 1452, 210, 80, 26, 13, C.mint);
    g.fillStyle = C.bar; g.fillRect(1030, 300, 480, 4); g.fillStyle = '#2D8FD5'; g.fillRect(1030, 300, 330, 4);
    for (var n = 0; n < 4; n++) { dot(g, 1030 + n * 160, 302, 11, n < 3 ? '#2D8FD5' : C.barD); bar(g, 1004 + n * 160, 330, 52, 9); }
    for (r = 0; r < 3; r++) { g.fillStyle = C.line; g.fillRect(1000, 386 + r * 84, 540, 1.5); bar(g, 1010, 410 + r * 84, 120, 10, C.barD); bar(g, 1230, 410 + r * 84, 100, 10); bar(g, 1010, 434 + r * 84, 180, 9); }
    card(g, 984, 730, 572, 256);
    box(g, 1000, 746, 540, 224, 8, '#EEF1F4');
    g.strokeStyle = '#C9D5E0'; g.lineWidth = 6; g.beginPath(); g.moveTo(1040, 930); g.bezierCurveTo(1160, 860, 1300, 900, 1480, 790); g.stroke(); g.lineWidth = 1;
    dot(g, 1040, 930, 10, '#2D8FD5'); dot(g, 1480, 790, 10, C.barD);
  }

  /* the owner: the week -- capacity, time to ship, what's free */
  function owner(g, st) {
    for (var k = 0; k < 4; k++) { card(g, 88 + k * 372, 186, 352, 130); bar(g, 112 + k * 372, 212, 90, 11); bar(g, 112 + k * 372, 246, 110, 26, C.barD); bar(g, 112 + k * 372, 286, 140, 8); }
    card(g, 88, 340, 724, 646);
    bar(g, 112, 366, 90, 14, C.barD);
    var cap = [[100, 95, 100, 95, 90], [85, 100, 100, 60, 100], [70, 80, 90, 60, 80]];
    for (var s = 0; s < 3; s++) {
      bar(g, 112, 430 + s * 180, 80, 11, C.barD);
      for (var d = 0; d < 5; d++) {
        var x = 220 + d * 112, h = 140 * cap[s][d] / 100;
        box(g, x, 570 + s * 180 - h, 70, h, 6, s === 1 && d === 3 ? '#C9CEFA' : '#B4BBF6');
        if (s === 1 && d === 3) box(g, x, 570 + s * 180 - 140, 70, 140 - h, 6, 'rgba(71, 89, 245, .08)');
      }
    }
    card(g, 836, 340, 720, 400);
    bar(g, 860, 366, 100, 14, C.barD);
    [230, 300, 110, 40].forEach(function (h, n) { box(g, 900 + n * 160, 700 - h, 96, h, 6, n ? '#D6DAFB' : '#4EF5AB'); bar(g, 904 + n * 160, 716, 80, 9); });
    card(g, 836, 764, 720, 222);
    bar(g, 860, 792, 230, 14, C.barD); bar(g, 860, 818, 190, 10);
    box(g, 860, 862, 670, 52, 26, '#EDEEFE'); dot(g, 886, 888, 20, C.indigo); bar(g, 920, 882, 130, 12, '#B9C0F5');
  }
  var CONTENT = [accounts, prepress, production, operations, shipping, owner];

  /* --- the renderer --------------------------------------------------------- */
  function Renderer(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.W = 0; this.H = 0; this.dpr = 1; this.sprites = {}; }
  Renderer.prototype.size = function (w, h, dpr) {
    this.W = w; this.H = h; this.dpr = dpr;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
  };
  /* a whole shop, joined, drawn once small: every other shop in the field */
  Renderer.prototype.sprite = function (px) {
    var tier = px < 160 ? 160 : 420;
    if (this.sprites[tier]) return this.sprites[tier];
    var c = document.createElement('canvas'), s = tier / PLANE.w;
    c.width = tier; c.height = Math.ceil(PLANE.h * s);
    var g = c.getContext('2d');
    for (var i = 0; i < 6; i++) { var p = screenXY(i, 0); g.setTransform(s, 0, 0, s, p[0] * s, p[1] * s); chrome(g, i, 0); CONTENT[i](g, { bars: 1 }); }
    this.sprites[tier] = c;
    return c;
  };
  Renderer.prototype.draw = function (cam, st) {
    var g = this.g, W = this.W, H = this.H, k = cam.k, dpr = this.dpr, self = this;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = C.ground; g.fillRect(0, 0, W, H);
    function sx(x) { return (x - cam.cx) * k + W / 2; }
    function sy(y) { return (y - cam.cy) * k + H / 2; }
    var t = st.introT == null ? Infinity : st.introT;
    /* every other shop: the same plane, on a pitch, once the camera is far enough out */
    if (PLANE.w * k < 900) {
      var PX = PLANE.w * 1.9, PY = PLANE.h * 1.75, x0 = cam.cx - W / 2 / k, x1 = cam.cx + W / 2 / k, y0 = cam.cy - H / 2 / k, y1 = cam.cy + H / 2 / k;
      var spr = this.sprite(PLANE.w * k * dpr), a = (st.field == null ? 1 : st.field);
      for (var j = Math.floor(y0 / PY) - 1; j <= Math.ceil(y1 / PY); j++) for (var i = Math.floor(x0 / PX) - 1; i <= Math.ceil(x1 / PX); i++) {
        if (i === 0 && j === 0) continue;
        if (hash(i, j) < .12) continue;
        var e = ease((a * 2.2) - Math.hypot(i, j) * .22);   /* they open out from ours */
        if (!(e > 0)) continue;
        var jx = (hash(i + 7, j) - .5) * PLANE.w * .5, jy = (hash(i, j + 7) - .5) * PLANE.h * .45, z = .55 + .45 * e;
        var cx = sx(i * PX + jx + PLANE.w / 2), cy = sy(j * PY + jy + PLANE.h / 2), w = PLANE.w * k * z, h = PLANE.h * k * z;
        g.drawImage(spr, cx - w / 2, cy - h / 2, w, h);
      }
    }
    for (var n = 0; n < 6; n++) {
      var p = screenXY(n, st.split), rise = t === Infinity ? 1 : ease((t - n * 90) / 520);
      if (!(rise > 0)) continue;
      var X = sx(p[0]), Y = sy(p[1]) + (1 - rise) * 30;
      if (X > W || Y > H || X + SCR.w * k < 0 || Y + SCR.h * k < 0) continue;
      g.save();
      g.globalAlpha = Math.min(1, rise * 2.5);
      g.setTransform(dpr * k, 0, 0, dpr * k, dpr * X, dpr * Y);
      g.shadowColor = 'rgba(22, 20, 29, .10)'; g.shadowBlur = 24 * dpr; g.shadowOffsetY = 6 * dpr;   /* shadows aren't transformed: device px */
      box(g, 0, 0, SCR.w, SCR.h, 28, C.win);
      g.shadowColor = 'transparent';
      g.lineWidth = 1 / k;
      chrome(g, n, st.split || 0);
      g.save(); rr(g, 72, 102, SCR.w - 72, SCR.h - 102, 0); g.clip();
      CONTENT[n](g, { bars: t === Infinity ? 1 : (t - 650) / 900, stop: st.stop || 0, landed: st.landed, lit: st.lit, now: st.now });
      g.restore();
      /* #39208's piece, selected as iOS selects: a rounded outline, a breath of tint */
      var m = st.mark ? st.mark[n] : 0;
      if (m > 0) {
        (n === 2 ? PIECE[2] : [PIECE[n]]).forEach(function (q) {
          var z = 1.04 - .04 * ease(m);
          g.save(); g.globalAlpha *= Math.min(1, m * 3);
          g.translate(q[0] + q[2] / 2, q[1] + q[3] / 2); g.scale(z, z); g.translate(-(q[0] + q[2] / 2), -(q[1] + q[3] / 2));
          rr(g, q[0] - 8, q[1] - 8, q[2] + 16, q[3] + 16, 16); g.fillStyle = C.sel; g.fill();
          g.strokeStyle = C.indigo; g.lineWidth = 2 / k; g.stroke();
          g.restore();
        });
      }
      /* the change reaching this screen: a quiet indigo dot on each order it touches */
      var wv = st.wave ? st.wave[n] : 0;
      if (wv > 0) TOUCH[n].forEach(function (q) { dot(g, q[0], q[1], Math.min((2 + 2.5 * ease(wv)) / k, 52 * ease(wv)), C.indigo); });   /* about 4.5 px, smaller once far out */
      g.restore();
    }
  };
  /* where the stop touches each screen: the affected orders' places */
  var TOUCH = [[[530, 520], [530, 925]], [[1550, 260]], [[1318, 600], [1318, 732]], [[438, 278], [810, 278], [1182, 548]], [[930, 470], [930, 614]], [[595, 610]]];

  return { Renderer: Renderer, framings: framings, load: load, whenReady: whenReady, screenXY: screenXY,
           PLANE: PLANE, SCR: SCR, TEAMS: TEAMS, APPS: APPS, C: C };
})();
