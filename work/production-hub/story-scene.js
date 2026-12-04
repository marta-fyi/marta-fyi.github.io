/* HP PrintOS Production Hub -- the scroll story's world (story.js).
 *
 * One plane: the print shop as Production Hub shows it, a screen per team in
 * the order an order meets them, each the real screen rebuilt in HTML
 * (story-screens.js). Three across and two down, along the top and back
 * along the bottom, so every move from one team to the next is to a
 * neighbour:
 *
 *     Accounts    Pre-press   Production
 *     Owner       Shipping    Operations
 *
 * It keeps the story engine's world interface (story-core.js): Renderer(cv)
 * builds the screens in a world element beside the canvas, which it hides;
 * draw(cam, st) moves the world for the camera and sets each screen's state
 * as classes (story.css: ph-ui states). Screens out of view are hidden, so a
 * pan paints two.
 *
 * State (story.js stateAt): introT, the opening's clock; split, the plane
 * coming apart into separate apps (0..1); now, Production's clock (hours);
 * cls, each screen's state classes.
 */
window.PHScene = (function () {
  'use strict';

  var S = window.PHScreens;
  var SCR = { w: 1600, h: 1012 }, GAP = 140, COLS = 3, ROWS = 2;
  var TEAMS = ['Accounts', 'Pre-press', 'Production', 'Operations', 'Shipping', 'Owner'];
  var APPS = S ? S.APPS : [];
  var SLOT = [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]];   /* team i's column and row */
  var PLANE = { w: COLS * SCR.w + (COLS - 1) * GAP, h: ROWS * SCR.h + (ROWS - 1) * GAP };
  var SPLIT = { x: 420, y: 360 };   /* how far apart the apps pull, at split 1 */
  /* screen i's top-left: the plane's gaps widen about its centre as it splits */
  function screenXY(i, split) {
    var s = split || 0, gx = GAP + s * SPLIT.x, gy = GAP + s * SPLIT.y, c = SLOT[i][0], r = SLOT[i][1];
    var w = COLS * SCR.w + (COLS - 1) * gx, h = ROWS * SCR.h + (ROWS - 1) * gy;
    return [PLANE.w / 2 - w / 2 + c * (SCR.w + gx), PLANE.h / 2 - h / 2 + r * (SCR.h + gy)];
  }

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(x) { x = clamp(x); return 1 - Math.pow(1 - x, 3); }
  /* the wide views keep a band at the bottom clear for the narration card */
  var BAND = 150;
  function fitUp(x, y, w, h, Vw, Vh, m) {
    var k = Math.min(Vw * (1 - 2 * m) / w, (Vh - BAND) * (1 - 2 * m) / h);
    return { cx: x + w / 2, cy: y + h / 2 + BAND / 2 / k, k: k };
  }
  function framings(Vw, Vh) {
    var F = {};
    F.shop = fitUp(0, 0, PLANE.w, PLANE.h, Vw, Vh, .05);
    var a = screenXY(0, 1), z = screenXY(3, 1);
    F.split = fitUp(a[0], a[1], z[0] + SCR.w - a[0], z[1] + SCR.h - a[1], Vw, Vh, .04);
    /* a team: its screen full bleed, covering the view, held by its top-left (the rail and the top bar stay) */
    var k = Math.max(Vw / SCR.w, Vh / SCR.h);
    F.team = TEAMS.map(function (t, i) { var p = screenXY(i, 0); return { cx: p[0] + Vw / 2 / k, cy: p[1] + Vh / 2 / k, k: k }; });
    return F;
  }

  /* every class a screen's state can carry (story.css) */
  var FLAGS = ['is-app', 'is-brownie', 'is-sel', 'is-accepted', 'is-paid', 'is-tap', 'is-approved', 'is-split', 'is-lit', 'is-landed',
               'is-ours', 'is-menu', 'is-tapnc', 'is-moved', 'is-shipped', 'is-free', 'is-offered', 'is-filled', 'is-stop', 'is-wave', 'is-all'];

  /* --- the renderer: a DOM world ----------------------------------------- */
  function Renderer(cv) {
    var self = this;
    cv.style.display = 'none';
    this.w = document.createElement('div'); this.w.className = 'ph-world';
    cv.parentNode.insertBefore(this.w, cv.nextSibling);
    this.wr = []; this.s = []; this.on = []; this.vis = [];
    for (var i = 0; i < 6; i++) {
      var wr = document.createElement('div'); wr.className = 'ph-wr';
      var s = S.build(i); wr.appendChild(s); this.w.appendChild(wr);
      this.wr.push(wr); this.s.push(s); this.on.push(''); this.vis.push(null);
    }
    /* Production's clock: the now line, its pill, and every job that turns grey once it's done */
    var P = this.s[2];
    this.clock = { line: P.querySelector('.ph-now'), pill: P.querySelector('.ph-nowp'), now: null,
                   jobs: Array.prototype.map.call(P.querySelectorAll('.ph-job[data-end]'), function (e) { return [e, +e.getAttribute('data-end')]; }) };
    /* the board card that moves to Completed: its height, for the gap it leaves and the one it opens */
    var O = this.s[3]; O.classList.add('is-ours');
    var oc = O.querySelector('.ph-bc--ours'); O.style.setProperty('--oh', (oc ? oc.offsetHeight : 306) + 'px');
    O.classList.remove('is-ours');
    this.W = 0; this.H = 0; this.uk = ''; this.t = '';
  }
  Renderer.prototype.size = function (w, h) { this.W = w; this.H = h; };
  Renderer.prototype.draw = function (cam, st) {
    var k = cam.k, W = this.W, H = this.H, tx = W / 2 - cam.cx * k, ty = H / 2 - cam.cy * k;
    var tr = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0) scale(' + k.toFixed(5) + ')';
    if (tr !== this.t) { this.t = tr; this.w.style.transform = tr; }
    var uk = (1 / k).toFixed(3);   /* one screen px, in world px: rings and dots stay the same size at every zoom */
    if (uk !== this.uk) { this.uk = uk; this.w.style.setProperty('--uk', uk); }
    var kT = Math.max(W / SCR.w, H / SCR.h), rad = (12 / k * clamp((kT - k) / (kT * .25))).toFixed(1) + 'px';
    var intro = st.introT == null ? Infinity : st.introT;
    for (var i = 0; i < 6; i++) {
      var p = screenXY(i, st.split), rise = intro === Infinity ? 1 : ease((intro - i * 90) / 520);
      var x = p[0], y = p[1] + (1 - rise) * 30 / k;
      var X = x * k + tx, Y = y * k + ty, vis = rise > 0 && X < W && Y < H && X + SCR.w * k > 0 && Y + SCR.h * k > 0;
      var wr = this.wr[i];
      if (vis !== this.vis[i]) { this.vis[i] = vis; wr.style.visibility = vis ? 'visible' : 'hidden'; }
      if (!vis) continue;
      wr.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      wr.style.opacity = rise >= 1 ? '' : Math.min(1, rise * 2.5).toFixed(3);
      if (wr.style.borderRadius !== rad) wr.style.borderRadius = rad;
    }
    /* each screen's state */
    for (i = 0; i < 6; i++) {
      var on = (st.cls && st.cls[i]) || '';
      if (on === this.on[i]) continue;
      this.on[i] = on;
      var set = ' ' + on + ' ', s = this.s[i];
      FLAGS.forEach(function (f) { s.classList.toggle(f, set.indexOf(' ' + f + ' ') >= 0); });
    }
    /* Production's clock */
    var c = this.clock, now = st.now == null ? S.NOW : st.now;
    if (now !== c.now) {
      c.now = now;
      var y0 = S.ty(now);
      c.line.style.top = (y0 - 1).toFixed(1) + 'px'; c.pill.style.top = (y0 - 11).toFixed(1) + 'px';
      var lab = S.hm(now); if (c.pill.textContent !== lab) c.pill.textContent = lab;
      c.jobs.forEach(function (j) { j[0].classList.toggle('is-past', j[1] <= now + 1e-6); });
    }
  };

  /* ready once the screens' images and the face are in (or after 3 s) */
  function whenReady(fn) {
    var done = false, w = document.querySelector('.ph-world');
    function go() { if (!done) { done = true; requestAnimationFrame(fn); } }
    var ims = w ? Array.prototype.slice.call(w.querySelectorAll('img')) : [];
    Promise.all(ims.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; })
      .concat([document.fonts ? document.fonts.ready : null])).then(go, go);
    setTimeout(go, 3000);
  }

  return { Renderer: Renderer, framings: framings, whenReady: whenReady, load: function () {}, screenXY: screenXY,
           PLANE: PLANE, SCR: SCR, TEAMS: TEAMS, APPS: APPS };
})();
