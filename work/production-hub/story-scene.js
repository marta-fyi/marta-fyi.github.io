/* HP PrintOS Production Hub -- the scroll story's page, inside the window
 * (story-browser.js). The window never moves; only this does.
 *
 *   tabs   six separate apps, one per team, a tab each (story-screens.js full
 *          screens, in app mode until the tabs merge): only the active one shows,
 *          a tab swap is a cut, as in Safari
 *   hub    one app: its top bar and rail fixed (buildShell), the work area a
 *          strip of the six teams' panes that slides from one to the next
 *
 * It keeps the story engine's world interface (story-core.js): Renderer(cv)
 * builds the page in the view beside the canvas, which it hides; draw(cam, st)
 * scales it to the window's width (cam.k), lowers it under the tab bar while
 * that shows, and sets the state.
 *
 * State (story.js stateAt): mode 'tabs' | 'hub'; tab, the active tab; pane, the
 * strip's position (0..5, continuous); fold, the tab bar folding away (0..1);
 * rail { on, press, told[], bell }; now, Production's clock (hours); cls[i],
 * team i's state classes; app, the tabs in app mode.
 */
window.PHScene = (function () {
  'use strict';

  var S = window.PHScreens, BR = window.PHBrowser;
  var SCR = { w: 1600, h: 1012 }, PITCH = 1528;   /* pane n's x 72 meets pane n-1's x 1600: the strip is seamless */
  var TEAMS = ['Accounts', 'Pre-press', 'Production', 'Operations', 'Shipping', 'Owner'];
  /* every class a screen's state can carry (story.css) */
  var FLAGS = ['is-app', 'is-sel', 'is-accepted', 'is-paid', 'is-tap', 'is-approved', 'is-split', 'is-lit', 'is-landed', 'is-ours', 'is-menu', 'is-tapnc',
               'is-moved', 'is-printed', 'is-shipped', 'is-free', 'is-offered', 'is-filled', 'is-stop', 'is-wave', 'is-all'];

  function el(cls) { var e = document.createElement('div'); e.className = cls; return e; }
  function clockOf(s) {
    return { line: s.querySelector('.ph-now'), pill: s.querySelector('.ph-nowp'), now: null,
             jobs: Array.prototype.map.call(s.querySelectorAll('.ph-job[data-end]'), function (e) { return [e, +e.getAttribute('data-end')]; }) };
  }

  function Renderer(cv) {
    cv.style.display = 'none';
    this.w = el('ph-world'); cv.parentNode.insertBefore(this.w, cv.nextSibling);
    this.tl = el('ph-tl'); this.hl = el('ph-hl'); this.strip = el('ph-strip');
    this.w.appendChild(this.tl); this.w.appendChild(this.hl); this.hl.appendChild(this.strip);
    this.tabs = []; this.panes = [];
    for (var i = 0; i < 6; i++) {
      var t = S.build(i); this.tl.appendChild(t); this.tabs.push(t);
      var p = S.build(i, 'pane'); p.style.left = (i * PITCH) + 'px'; this.strip.appendChild(p); this.panes.push(p);
    }
    this.shell = S.buildShell(); this.hl.appendChild(this.shell);
    this.ri = S.RAIL.map(function (r) { return this.shell.querySelector('.ph-ri--' + r); }, this);
    this.bell = this.shell.querySelector('.ph-ri__n');
    this.clocks = [clockOf(this.tabs[2]), clockOf(this.panes[2])];
    /* the board card that moves to Completed: its height, for the gap it leaves and the one it opens */
    [this.tabs[3], this.panes[3]].forEach(function (O) {
      O.classList.add('is-ours'); var oc = O.querySelector('.ph-bc--ours');
      O.style.setProperty('--oh', (oc ? oc.offsetHeight : 306) + 'px'); O.classList.remove('is-ours');
    });
    this.W = 0; this.H = 0; this.last = {}; this.on = {}; this.vis = {};
  }
  Renderer.prototype.size = function (w, h) { this.W = w; this.H = h; this.last = {}; };
  function show(R, key, e, v) { if (R.vis[key] !== v) { R.vis[key] = v; e.style.visibility = v ? 'visible' : 'hidden'; } }
  function flags(R, key, s, on) {
    if (R.on[key] === on) return;
    R.on[key] = on;
    var set = ' ' + on + ' ';
    FLAGS.forEach(function (f) { s.classList.toggle(f, set.indexOf(' ' + f + ' ') >= 0); });
  }
  Renderer.prototype.draw = function (cam, st) {
    var R = this, k = cam.k, off = BR.TABH * (1 - (st.fold || 0));
    var tr = 'translate3d(0,' + off.toFixed(2) + 'px,0) scale(' + k.toFixed(5) + ')';
    if (tr !== R.last.tr) { R.last.tr = tr; R.w.style.transform = tr; }
    var uk = (1 / k).toFixed(3); if (uk !== R.last.uk) { R.last.uk = uk; R.w.style.setProperty('--uk', uk); }
    var hub = st.mode === 'hub', i;
    show(R, 'tl', R.tl, !hub); show(R, 'hl', R.hl, hub);
    for (i = 0; i < 6; i++) {
      var cls = (st.cls && st.cls[i]) || '';
      show(R, 't' + i, R.tabs[i], !hub && i === st.tab);
      flags(R, 't' + i, R.tabs[i], cls + (st.app ? ' is-app' : ''));
      /* a pane shows while it's in view: the one the strip rests on, and its neighbour while it slides */
      var p = st.pane || 0, inView = hub && i > p - 1 && i < p + 1;
      show(R, 'p' + i, R.panes[i], inView);
      flags(R, 'p' + i, R.panes[i], cls);
    }
    var sx = 'translate3d(' + (-(st.pane || 0) * PITCH).toFixed(1) + 'px,0,0)';
    if (sx !== R.last.sx) { R.last.sx = sx; R.strip.style.transform = sx; }
    /* the hub's rail: the team in view selected, the one about to be pressed, the teams told of a change; the bell's count */
    var r = st.rail || {}, told = r.told || [];
    R.ri.forEach(function (e, n) {
      e.classList.toggle('is-on', r.on === n); e.classList.toggle('is-press', r.press === n); e.classList.toggle('is-told', told.indexOf(n) >= 0);
    });
    var bell = r.bell ? String(r.bell) : '';
    if (bell !== R.last.bell) { R.last.bell = bell; if (bell) R.bell.textContent = bell; R.bell.classList.toggle('is-on', !!bell); }
    /* Production's clock, in its tab and its pane */
    var now = st.now == null ? S.NOW : st.now;
    R.clocks.forEach(function (c) {
      if (now === c.now) return;
      c.now = now;
      var y0 = S.ty(now);
      c.line.style.top = (y0 - 1).toFixed(1) + 'px'; c.pill.style.top = (y0 - 11).toFixed(1) + 'px';
      var lab = S.hm(now); if (c.pill.textContent !== lab) c.pill.textContent = lab;
      c.jobs.forEach(function (j) { j[0].classList.toggle('is-past', j[1] <= now + 1e-6); });
    });
  };

  /* ready once the page's images and the face are in (or after 3 s) */
  function whenReady(fn) {
    var done = false, w = document.querySelector('.ph-world');
    function go() { if (!done) { done = true; requestAnimationFrame(fn); } }
    var ims = w ? Array.prototype.slice.call(w.querySelectorAll('img')) : [];
    Promise.all(ims.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; })
      .concat([document.fonts ? document.fonts.ready : null])).then(go, go);
    setTimeout(go, 3000);
  }

  return { Renderer: Renderer, whenReady: whenReady, load: function () {}, SCR: SCR, TEAMS: TEAMS, PITCH: PITCH };
})();
