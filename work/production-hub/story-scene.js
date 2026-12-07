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
               'is-moved', 'is-printed', 'is-shipped', 'is-shipped2', 'is-o', 'is-t0', 'is-t1', 'is-t2', 'is-t3', 'is-t4', 'is-d1', 'is-d2', 'is-d3', 'is-d4', 'is-c', 'is-m', 'is-m2',
               'is-bld', 'is-b0', 'is-b2', 'is-b3', 'is-b4', 'is-toapp', 'is-rv1', 'is-rv2', 'is-rv3', 'is-wait', 'is-placed', 'is-selw', 'is-p2', 'is-sp', 'is-sc', 'is-kpi1', 'is-kpi2'];

  function el(cls) { var e = document.createElement('div'); e.className = cls; return e; }
  /* the order's place on each screen (its docks), for the vehicle (story-vehicle.js): [pane, selector, corner radius, dx] --
     two elements where it is two pieces (its tasks, its jobs, its week blocks) */
  var DOCKS = { acc: [0, '.ph-cl--brownie', 6], 'o-checked': [0, '.ph-tk--o0', 0], 'o-tasks': [0, '.ph-tk--task', 0],
                /* Accounts' widgets: where the pum's reflow carries Print Beat's boxes */
                'w-views': [0, '.ph-viewsw', 4], 'w-cust': [0, '.ph-obtn', 6], 'w-tasks': [0, '.ph-acw--tasks', 6], 'w-cal': [0, '.ph-acw--cal', 6],
                'w-print': [0, '.ph-acw--print', 6], 'w-msg': [0, '.ph-acw--msg', 6], 'cl-2': [0, '.ph-clients > .ph-cl:nth-child(2)', 6],
                /* the parts of Brownie's card its tasks lift off, at Accounts */
                'acc-toapp': [0, '.ph-cl--brownie .ph-pill--toapp', 3], 'acc-due': [0, '.ph-cl--brownie .ph-pill--due', 3],
                'cal-19': [0, '.ph-cal19', 16], 'w-laia': [0, '.ph-msg--laia', 8], 'pp-info': [1, '.ph-oi', 12], 'pp-tasks': [1, '.ph-rel__row', 8], 'prod-wait': [2, '.ph-wait', 6], prod: [2, '.ph-job--ours', 6],
                ops: [3, '.ph-bc--ours', 8], 'ops-done': [3, '.ph-bc--ours', 8, 372], ship: [4, '.ph-lr--ours', 8],
                'ov-ship': [5, '.ph-ov__ship', 6], 'ov-row': [5, '.ph-ov__ours', 8], 'ov-order': [5, '.ph-ov__chip--ours', 6] };
  var SHOW = ['is-ours', 'is-split', 'is-landed', 'is-shipped2', 'is-wait'];   /* the classes that make every dock's element present, while measuring */
  function seg(x, a, b) { return Math.max(0, Math.min(1, (x - a) / (b - a))); }
  function ez(x) { return x * x * (3 - 2 * x); }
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
    this.mo = window.PHVehicle.create(this.hl, 'ph-veh--mo');   /* the pum's reflow: Print Beat's boxes into Accounts' widgets */
    this.shell = S.buildShell(); this.hl.appendChild(this.shell);
    this.ri = S.RAIL.map(function (r) { return this.shell.querySelector('.ph-ri--' + r); }, this);
    this.hp = this.shell.querySelector('.ph-hp'); this.pbhp = this.old.querySelector('.pb-hp');
    this.topw = this.shell.querySelector('.ph-topw'); this.railw = this.shell.querySelector('.ph-railw'); this.msgw = this.shell.querySelector('.ph-msgw');
    /* the pum: the shell's copy of Print Beat's bars and rail, and the hub's own pieces that come in as it goes */
    var sh = this.shell, all = function (q) { return Array.prototype.slice.call(sh.querySelectorAll(q)); };
    this.pb = { w: sh.querySelector('.ph-pbw'), l: all('.ph-pbw .pb-lft'), r: all('.ph-pbw .pb-rgt'), keep: all('.ph-pbw .pb-me'), brand: sh.querySelector('.ph-brand'), helpw: sh.querySelector('.ph-helpw'),
                sub: sh.querySelector('.ph-pbw .pb-sub'), rail: sh.querySelector('.ph-pbw .pb-rail'),
                bar: sh.querySelector('.ph-bar'), menu: sh.querySelector('.ph-menu'), srch: sh.querySelector('.ph-srchw'),
                av: sh.querySelector('.ph-topav') };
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
    /* Print Beat's boxes, for the pum's reflow: its page (the printer's row is a region of it), its five cards */
    var O = R.old, box = function (e) { var o = offsetIn(e, O); return { el: e, x: o[0], y: o[1], w: e.offsetWidth, h: e.offsetHeight }; };
    D.old = { body: box(O.querySelector('.pb-body')), cards: Array.prototype.map.call(O.querySelectorAll('.pb-card'), box) };
    R.docks = D;
    return D;
  };
  /* a copy of a region of Print Beat's page, its (x, y) at the copy's top left: one of its boxes (a card, Rate), or of the
     page itself, only what's above y `top` (the printer's row) */
  Renderer.prototype.cloneOld = function (b, x, y, top) {
    var w = document.createElement('div'); w.className = this.old.className + ' ph-vc';
    var c = b.el.cloneNode(!top);
    if (top) Array.prototype.forEach.call(b.el.children, function (k) { if (k.offsetTop < top) c.appendChild(k.cloneNode(true)); });
    var st = c.style; st.left = (b.x - x) + 'px'; st.top = (b.y - y) + 'px'; st.visibility = 'visible'; st.transform = 'none';
    w.appendChild(c);
    return w;
  };
  /* a copy of a dock's element, in its screen's classes (so it shows the same states), at its own size, present */
  Renderer.prototype.clone = function (name, i) {
    var d = this.docks[name][i], w = document.createElement('div');
    w.className = this.panes[d.pane].className.replace(/\bis-(sel2?|all|moved|bld|b\d)\b/g, '') + ' ph-vc';
    var L = this.lv[d.pane] || {}; for (var key in L) w.style.setProperty(key, L[key]);   /* the places that move with the scroll, as they are now */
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
    /* the transformation: the shell's copy of Print Beat's bars and rail turns into the hub's, sideways -- what only the
       old bar has slides out (its name and Print Beat's left, the toggle, store, bell and who's signed in right), the
       grey app bar whitens into the taller top bar, the HP mark, help and the avatar travel to their places, the hub's
       menu and messages come in from the sides, the search opens from its middle; the old rail slides out as the
       hub's slides in. Print Beat's page itself is the reflow's (story.js), so the old page is gone (old: 1) */
    var f = st.mf == null ? 1 : st.mf, mk = f.toFixed(4);
    if (mk !== R.last.mf) {
      R.last.mf = mk;
      var P = R.pb, m = f < 1, go = ez(seg(f, 0, .5)), come = ez(seg(f, .4, 1)), op = ez(seg(f, .5, 1)), tv = ez(f);
      var tx = function (e, dx) { e.style.transform = m && dx ? 'translate3d(' + dx.toFixed(1) + 'px,0,0)' : ''; };
      P.w.style.display = m ? 'block' : 'none';
      P.l.forEach(function (e) { tx(e, -300 * go); }); P.r.forEach(function (e) { tx(e, 440 * go); });
      P.keep.forEach(function (e) { e.style.visibility = m ? 'hidden' : ''; });   /* the hub's avatar stands in for it */
      var bt = seg(f, .2, .65), g = Math.round(235 + 20 * bt);
      P.sub.style.background = m ? 'rgb(' + g + ',' + g + ',' + g + ')' : ''; P.sub.style.borderBottomColor = m ? 'rgba(222,222,222,' + (1 - bt).toFixed(3) + ')' : '';
      P.bar.style.opacity = m ? seg(f, .5, .9).toFixed(3) : '';
      tx(P.rail, -64 * go); tx(R.railw, -74 * (1 - come)); tx(P.menu, -110 * (1 - come)); tx(R.msgw, 260 * (1 - come)); tx(P.helpw, 200 * (1 - come));
      /* travellers, from Print Beat's place and size to the hub's: the mark (14, 8, 34 px to 79, 39, 32), the shop's
         badge (1555, 9, 35 to 1520, 38, 36) */
      var trv = function (e, x0, y0, s0, x1, y1, s1) {
        e.style.transform = m ? 'translate3d(' + ((x0 - x1) * (1 - tv)).toFixed(2) + 'px,' + ((y0 - y1) * (1 - tv)).toFixed(2) + 'px,0) scale(' + ((s0 + (s1 - s0) * tv) / s1).toFixed(4) + ')' : '';
      };
      trv(R.hp, 14, 8, 34, 79, 39, 32); trv(P.av, 1555, 9, 35, 1520, 38, 36);
      var L0 = 470 + 331 * (1 - op), R0 = 468 + 331 * (1 - op);   /* the clock to the arrow, 470..1132, from its middle */
      P.srch.style.clipPath = m ? 'inset(0 ' + R0.toFixed(1) + 'px 0 ' + L0.toFixed(1) + 'px)' : '';
      P.brand.style.clipPath = m ? 'inset(-4px ' + (100 * (1 - op)).toFixed(2) + '% -4px 0)' : '';   /* the name opens from beside the mark, once it's there */
    }
    show(R, 'pbhp', R.pbhp, !hub);   /* the old mark hands over to the hub's, which starts where it was */
    var lit = st.lit || [1, 1, 1, 1, 1, 1];
    R.ri.forEach(function (e, n) { e.classList.toggle('is-off', !lit[n]); });
    R.msgw.classList.toggle('is-off', st.msg === 0);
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
    if (bell !== R.last.bell) { R.last.bell = bell; R.bell.classList.toggle('is-on', !!bell); }   /* a dot, no count */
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
