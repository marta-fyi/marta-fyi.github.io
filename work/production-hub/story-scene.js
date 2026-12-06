/* HP PrintOS Production Hub -- the scroll story's page, inside the window
 * (story-browser.js). The window never moves (but once, in the opening's
 * Mission Control); only this does.
 *
 *   old    the old PrintOS: one press's status, print and nothing else
 *          (story-screens.js buildOld), under the desktop of everything else
 *          (story-desktop.js)
 *   hub    the Production Hub: its top bar and rail fixed (buildShell), the
 *          work area a strip of the six teams' panes that slides from one to
 *          the next
 *
 * It keeps the story engine's world interface (story-core.js): Renderer(cv)
 * builds the page in the view beside the canvas, which it hides; draw(cam, st)
 * scales it to the window's width (cam.k) and sets the state.
 *
 * State (story.js stateAt): mode 'old' | 'hub'; pane, the strip's position
 * (0..5, continuous); rail { on, press, told[], bell }; now, Production's
 * clock (hours); cls[i], team i's state classes.
 */
window.PHScene = (function () {
  'use strict';

  var S = window.PHScreens;
  var SCR = { w: 1600, h: 1012 }, PITCH = 1528;   /* pane n's x 72 meets pane n-1's x 1600: the strip is seamless */
  var TEAMS = ['Accounts', 'Pre-press', 'Production', 'Operations', 'Shipping', 'Overview'];
  /* every class a screen's state can carry (story.css) */
  var FLAGS = ['is-sel', 'is-sel2', 'is-selrow', 'is-replan', 'is-accepted', 'is-paid', 'is-tap', 'is-approved', 'is-split', 'is-lit', 'is-landed', 'is-ours', 'is-menu', 'is-tapnc',
               'is-moved', 'is-printed', 'is-shipped', 'is-shipped2', 'is-o', 'is-t0', 'is-t1', 'is-t2', 'is-t3', 'is-t4', 'is-d1', 'is-d2', 'is-d3', 'is-d4', 'is-q', 'is-c', 'is-m', 'is-m2'];

  function el(cls) { var e = document.createElement('div'); e.className = cls; return e; }
  /* the order's place on each screen (its docks), for the vehicle (story-vehicle.js): [pane, selector, corner radius, dx] --
     two elements where it is two pieces (its tasks, its jobs, its week blocks) */
  var DOCKS = { acc: [0, '.ph-cl--brownie', 6], 'o-checked': [0, '.ph-tk--o0', 0], 'o-tasks': [0, '.ph-tk--task', 0], 'q-ours': [0, '.ph-qr--ours', 0],
                'cal-19': [0, '.ph-cal19', 16], 'w-laia': [0, '.ph-msg--laia', 8], 'pp-info': [1, '.ph-oi', 12], 'pp-tasks': [1, '.ph-rel__row', 8], prod: [2, '.ph-job--ours', 6],
                ops: [3, '.ph-bc--ours', 8], 'ops-done': [3, '.ph-bc--ours', 8, 372], ship: [4, '.ph-lr--ours', 8],
                'ov-ship': [5, '.ph-ov__ship', 6], 'ov-row': [5, '.ph-ov__ours', 8], 'ov-order': [5, '.ph-ov__chip--ours', 6] };
  var SHOW = ['is-ours', 'is-split', 'is-landed', 'is-shipped2'];   /* the classes that make every dock's element present, while measuring */
  function offsetIn(e, root) { var x = 0, y = 0; while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; }
  var CUR = null;
  function clockOf(s) {
    return { line: s.querySelector('.ph-now'), pill: s.querySelector('.ph-nowp'), now: null,
             jobs: Array.prototype.map.call(s.querySelectorAll('.ph-job[data-end]'), function (e) { return [e, +e.getAttribute('data-end')]; }) };
  }

  function Renderer(cv) {
    CUR = this;
    cv.style.display = 'none';
    this.w = el('ph-world'); cv.parentNode.insertBefore(this.w, cv.nextSibling);
    this.ol = el('ph-ol'); this.hl = el('ph-hl'); this.strip = el('ph-strip');
    this.w.appendChild(this.ol); this.w.appendChild(this.hl); this.hl.appendChild(this.strip);
    this.old = S.buildOld(); this.ol.appendChild(this.old);
    this.panes = [];
    for (var i = 0; i < 6; i++) { var p = S.build(i, 'pane'); p.style.left = (i * PITCH) + 'px'; this.strip.appendChild(p); this.panes.push(p); }
    this.shell = S.buildShell(); this.hl.appendChild(this.shell);
    this.ri = S.RAIL.map(function (r) { return this.shell.querySelector('.ph-ri--' + r); }, this);
    this.hp = this.shell.querySelector('.ph-hp'); this.pbhp = this.old.querySelector('.pb-hp');
    this.topw = this.shell.querySelector('.ph-topw'); this.railw = this.shell.querySelector('.ph-railw'); this.msgw = this.shell.querySelector('.ph-msgw');
    this.bell = this.shell.querySelector('.ph-ri__n');
    this.clock = clockOf(this.panes[2]);
    /* the board card that moves to Completed: its height, for the gap it leaves and the one it opens */
    /* the clients' column: how far the others move down to make room for Brownie's card (the transformation) */
    var bc = this.panes[0].querySelector('.ph-cl--brownie'), nx = bc && bc.nextElementSibling;
    if (nx) this.panes[0].style.setProperty('--bh', (nx.offsetTop - bc.offsetTop) + 'px');
    var O = this.panes[3]; O.classList.add('is-ours');
    var oc = O.querySelector('.ph-bc--ours'); O.style.setProperty('--oh', (oc ? oc.offsetHeight : 306) + 'px'); O.classList.remove('is-ours');
    this.last = {}; this.on = {}; this.vis = {}; this.docks = null; this.hidden = []; this.lv = [];
  }
  Renderer.prototype.size = function () { this.last = {}; this.docks = null; };
  /* the docks, in each pane's own px (layout offsets: no transforms), measured with every element present */
  Renderer.prototype.measure = function () {
    var R = this, D = {};
    R.panes.forEach(function (p) { p.setAttribute('data-c', p.className); SHOW.forEach(function (c) { p.classList.add(c); }); p.classList.remove('is-moved'); });
    Object.keys(DOCKS).forEach(function (name) {
      var d = DOCKS[name], pane = R.panes[d[0]];
      D[name] = Array.prototype.map.call(pane.querySelectorAll(d[1]), function (e) {
        var o = offsetIn(e, pane), cs = getComputedStyle(e);
        return { pane: d[0], el: e, x: o[0] + (d[3] || 0), y: o[1], w: e.offsetWidth, h: e.offsetHeight, r: d[2], disp: cs.display === 'none' ? 'block' : cs.display };
      });
    });
    R.panes.forEach(function (p) { p.className = p.getAttribute('data-c'); });
    R.on = {};   /* the panes' classes were reset: set them again on the next draw */
    R.docks = D;
    return D;
  };
  /* a copy of a dock's element, in its screen's classes (so it shows the same states), at its own size, present */
  Renderer.prototype.clone = function (name, i) {
    var d = this.docks[name][i], w = document.createElement('div');
    w.className = this.panes[d.pane].className.replace(/\bis-(sel2?|all|moved)\b/g, '') + ' ph-vc';
    var c = d.el.cloneNode(true), st = c.style;
    st.position = 'absolute'; st.left = '0px'; st.top = '0px'; st.margin = '0'; st.width = d.w + 'px'; st.height = d.h + 'px';
    st.transform = 'none'; st.clipPath = 'none'; st.visibility = 'visible'; st.display = d.disp; st.boxShadow = 'none'; st.transition = 'none';
    w.appendChild(c);
    return w;
  };
  /* a copy of a whole team's screen, its work area at 0, 0 (the ending's zoom: Shipping shrinks into its Overview tile) */
  Renderer.prototype.clonePane = function (i) {
    var c = this.panes[i].cloneNode(true), st = c.style;
    c.className = this.panes[i].className + ' ph-vc--pane';
    st.left = '-72px'; st.top = '-102px'; st.visibility = 'visible'; st.transform = 'none';
    return c;
  };
  function show(R, key, e, v) { if (R.vis[key] !== v) { R.vis[key] = v; e.style.visibility = v ? 'visible' : 'hidden'; } }
  function flags(R, key, s, on) {
    if (R.on[key] === on) return;
    R.on[key] = on;
    var set = ' ' + on + ' ';
    FLAGS.forEach(function (f) { s.classList.toggle(f, set.indexOf(' ' + f + ' ') >= 0); });
  }
  /* the teams' state classes; story.js sets them before the vehicles are made too, so their copies show this frame's */
  Renderer.prototype.classes = function (cls) { for (var i = 0; i < 6; i++) flags(this, 'p' + i, this.panes[i], (cls && cls[i]) || ''); };
  Renderer.prototype.draw = function (cam, st) {
    var R = this, k = cam.k, i;
    var tr = 'scale(' + k.toFixed(5) + ')';
    if (tr !== R.last.tr) { R.last.tr = tr; R.w.style.transform = tr; }
    var uk = (1 / k).toFixed(3); if (uk !== R.last.uk) { R.last.uk = uk; R.w.style.setProperty('--uk', uk); }
    var hub = st.mode === 'hub', p = st.pane == null ? 2 : st.pane, old = st.old || 0;
    show(R, 'ol', R.ol, !hub || old < 1); show(R, 'hl', R.hl, hub);
    /* the old PrintOS, Print Beat: cyan low once the press warns */
    var low = !!(st.pb && st.pb.low);
    if (low !== R.last.low) { R.last.low = low; R.old.classList.toggle('pb-low', low); }
    /* the transformation: the hub's top bar comes down over Print Beat's, the HP mark travelling from the old corner to
       its place in it; the hub's rail grows down over the old one; then the page itself leaves as a vehicle (old: 1) */
    var f = st.frame == null ? 1 : st.frame, rl = st.wipe == null ? 1 : st.wipe, ft = f.toFixed(4) + '|' + rl.toFixed(4);
    if (ft !== R.last.ft) {
      R.last.ft = ft;
      var ty = -(1 - f) * 102;
      R.topw.style.transform = f < 1 ? 'translate3d(0,' + ty.toFixed(1) + 'px,0)' : '';
      /* the mark: from Print Beat's (14, 8, 34 px) to the hub's own (83, 35, 40 px), net of the bar's move */
      R.hp.style.transform = f < 1 ? 'translate3d(' + (14 + 69 * f - 83).toFixed(2) + 'px,' + (8 + 27 * f - 35 - ty).toFixed(2) + 'px,0) scale(' + (.85 + .15 * f).toFixed(4) + ')' : '';
      R.railw.style.clipPath = rl < 1 ? 'inset(0 0 ' + ((1 - rl) * 100).toFixed(2) + '% 0)' : '';
    }
    show(R, 'pbhp', R.pbhp, !hub);   /* the old mark hands over to the hub's, which starts where it was */
    var lit = st.lit || [1, 1, 1, 1, 1, 1];
    R.ri.forEach(function (e, n) { e.classList.toggle('is-off', !lit[n]); });
    R.msgw.classList.toggle('is-off', st.msg === 0);
    /* Accounts' dashboard grows down over the old page, after the bar and the rail */
    var dk = st.dash == null || st.dash >= 1 ? '' : 'inset(0 0 ' + ((1 - st.dash) * 100).toFixed(2) + '% 0)';
    if (dk !== R.last.dk) { R.last.dk = dk; R.panes[0].style.clipPath = dk; }
    for (i = 0; i < 6; i++) show(R, 'p' + i, R.panes[i], hub && i > p - 1 && i < p + 1);   /* the pane the strip rests on, and its neighbour while it slides */
    R.classes(st.cls);
    /* the places that move with the scroll: each screen's custom properties (story.js vars) */
    (st.vars || []).forEach(function (o, n) {
      var L = R.lv[n] || (R.lv[n] = {});
      for (var key in o) { var v = o[key].toFixed(4); if (L[key] !== v) { L[key] = v; R.panes[n].style.setProperty(key, v); } }
    });
    /* while the vehicle stands in for the order, its real forms are hidden ('' falls back to the pane's own visibility) */
    if (R.docks) {
      var hide = [];
      (st.hide || []).forEach(function (name) {   /* a dock, or one of its elements (name:i) */
        var i = name.indexOf(':'), list = R.docks[i < 0 ? name : name.slice(0, i)] || [];
        (i < 0 ? list : [list[+name.slice(i + 1)]]).forEach(function (d) { if (d) hide.push(d.el); });
      });
      R.hidden.forEach(function (e) { if (hide.indexOf(e) < 0) e.style.visibility = ''; });
      hide.forEach(function (e) { e.style.visibility = 'hidden'; });
      R.hidden = hide;
    }
    var sx = 'translate3d(' + (-p * PITCH).toFixed(1) + 'px,0,0)';
    if (sx !== R.last.sx) { R.last.sx = sx; R.strip.style.transform = sx; }
    /* the hub's rail: the team in view selected, the one about to be pressed, the teams told of a change; the bell's count */
    var r = st.rail || {}, told = r.told || [];
    R.ri.forEach(function (e, n) {
      e.classList.toggle('is-on', r.on === n); e.classList.toggle('is-press', r.press === n); e.classList.toggle('is-told', told.indexOf(n) >= 0);
    });
    var bell = r.bell ? String(r.bell) : '';
    if (bell !== R.last.bell) { R.last.bell = bell; if (bell) R.bell.textContent = bell; R.bell.classList.toggle('is-on', !!bell); }
    /* Production's clock */
    var c = R.clock, now = st.now == null ? S.NOW : st.now;
    if (now !== c.now) {
      c.now = now;
      var y0 = S.ty(now);
      c.line.style.top = (y0 - 1).toFixed(1) + 'px'; c.pill.style.top = (y0 - 11).toFixed(1) + 'px';
      var lab = S.hm(now); if (c.pill.textContent !== lab) c.pill.textContent = lab;
      c.jobs.forEach(function (j) { j[0].classList.toggle('is-past', j[1] <= now + 1e-6); });
    }
  };

  /* ready once the page's (and the desktop's) images and the face are in, or after 3 s */
  function whenReady(fn) {
    var done = false;
    function go() { if (!done) { done = true; requestAnimationFrame(fn); } }
    var ims = Array.prototype.slice.call(document.querySelectorAll('.ph-world img, .d-desk img'));
    Promise.all(ims.map(function (im) { return im.decode ? im.decode().catch(function () {}) : null; })
      .concat([document.fonts ? document.fonts.ready : null])).then(go, go);
    setTimeout(go, 3000);
  }

  return { Renderer: Renderer, whenReady: whenReady, load: function () {}, SCR: SCR, TEAMS: TEAMS, PITCH: PITCH,
           cur: function () { return CUR; } };
})();
