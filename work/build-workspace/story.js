/* HP Build Workspace -- the scroll story.
 *
 * One camera, down from every site to one wall to understand the problem,
 * then back up to scale to build the answer. Each scale is met twice:
 *
 *   scale       down: understand                up: build
 *   every site  drawings, and they all change   a new business: every sheet live
 *   one site    paper everywhere, trusted       pilots with general contractors
 *   one sheet   the print can't tell v.015      the drawing becomes the workspace
 *               from v.016                      (the promo's week, scrubbed)
 *   one wall    600 mm off                      the experiment: the print knows
 *
 * The scaffold is miro.design's (portfolio-manifesto-v3.tsx in the
 * miro26-fall clone), ported to plain JS: beats with weights, one tall run
 * with a sticky stage, a words column that rolls between slots, and a coda
 * that speeds the stage up to page speed before it lets go into the closing
 * text. The world is drawn by story-scene.js.
 *
 * Modes: the story (desktop), or the plain read (reduced motion, phones for
 * now, ?stage=plain, no canvas): the decision is made before first paint by
 * the inline script in index.html and kept current here.
 */
(function () {
  'use strict';

  var SC = window.BWScene, E = window.PromoEngine;
  var root = document.documentElement;
  var run = document.querySelector('.st-run'), close = document.querySelector('.st-close'), home = document.querySelector('.home');
  if (!run || !SC || !E) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var Q = new URLSearchParams(location.search);

  function clamp(v, a, b) { return Math.min(b == null ? 1 : b, Math.max(a == null ? 0 : a, v)); }
  function seg(x, a, b) { return clamp((x - a) / (b - a)); }
  var GLIDE = E.bez(.45, 0, .15, 1, 'glide');

  /* --- beats ------------------------------------------------------------ */
  /* say: the statement, one line in 500 and an optional second in 400.
     hold: where in its beat the statement rests (the column drifts through
     it slowly, then glides on). */
  var BEATS = [
    { id: 'field', w: 1.2, kick: 'HP Build Workspace', say: ['Every building is built from drawings.', 'And every drawing changes.'], hold: [0, .6] },
    { id: 'site', w: 1.6, say: ['So we went to the sites.', 'Paper was everywhere, trusted more than any tablet.'], hold: [.5, .9] },
    { id: 'sheet', w: 1.5, say: ['Paper wasn\u2019t the problem.', 'Not knowing which paper is current was.'], hold: [.5, .92] },
    { id: 'wall', w: 1.5, say: ['One version behind is 600 mm off.'], hold: [.55, .95] },
    { id: 'turn', w: .9, say: ['Understand it to the millimetre.', 'Then build it back up.'], hold: [.1, .85] }
  ];
  var BI = {}; BEATS.forEach(function (bt, i) { BI[bt.id] = i; });
  var NB = BEATS.length;
  var SIGN_W = .15, CODA_W = .45, CODA_RAMP = .7, SCREENS_PER_BEAT = 1.1;
  var WEIGHTS = BEATS.map(function (bt) { return bt.w; }).concat([SIGN_W, CODA_W]);
  var W_ALL = WEIGHTS.reduce(function (a, w) { return a + w; }, 0);
  var SCREENS_PER_WEIGHT = SCREENS_PER_BEAT - 1 / W_ALL;
  var CODA_AT = NB + 1;
  var CODA_TRAVEL = (CODA_RAMP / 2 + (1 - CODA_RAMP)) * CODA_W * SCREENS_PER_WEIGHT;   /* in stage heights */
  function bAt(p) {
    var pos = p * W_ALL;
    for (var i = 0; i < WEIGHTS.length; i++) {
      if (pos <= WEIGHTS[i] || i === WEIGHTS.length - 1) return i + Math.min(1, pos / WEIGHTS[i]);
      pos -= WEIGHTS[i];
    }
    return WEIGHTS.length;
  }
  function pAt(b) {
    var i = Math.min(WEIGHTS.length - 1, Math.floor(b)), before = 0;
    for (var j = 0; j < i; j++) before += WEIGHTS[j];
    return (before + (b - i) * WEIGHTS[i]) / W_ALL;
  }
  /* distance travelled accelerating from rest to page speed over len, then cruising */
  function rampDist(x, len) { return x <= 0 ? 0 : x < len ? x * x / (2 * len) : len / 2 + (x - len); }

  /* the words column: one slot per beat, plus the sign-off */
  var HOLDS = BEATS.map(function (bt, i) { return [i + bt.hold[0], i + bt.hold[1]]; }).concat([[NB + .5, NB + .5]]);
  function colAt(b) {
    var D = .12, n = HOLDS.length;
    if (b <= HOLDS[0][0]) return (b - HOLDS[0][0]) * D;
    for (var k = 0; k < n; k++) {
      var h0 = HOLDS[k][0], h1 = HOLDS[k][1];
      if (b <= h1) return h1 > h0 ? k - D / 2 + D * (b - h0) / (h1 - h0) : k;
      if (k === n - 1) return k + (b - h1) * D;
      var nx = HOLDS[k + 1][0];
      if (b < nx) {
        var a0 = h1 > h0 ? k + D / 2 : k, a1 = HOLDS[k + 1][1] > nx ? k + 1 - D / 2 : k + 1, q = (b - h1) / (nx - h1);
        return a0 + (a1 - a0) * (D * q + (1 - D) * q * q * (3 - 2 * q));
      }
    }
    return n - 1;
  }

  /* --- the camera and the world's state, per beat ------------------------ */
  var FIELD_R = LOCAL && +Q.get('r') ? +Q.get('r') : 10000;
  function camAt(b, F) {
    var i = Math.floor(b), u = b - i, id = BEATS[Math.min(i, NB - 1)].id;
    if (i >= NB) id = BEATS[NB - 1].id, u = 1;
    switch (id) {
      case 'field': return SC.between(F.field0, F.field, u);             /* the hero creeps in, a little */
      case 'site': return SC.between(F.field, F.set, GLIDE(seg(u, 0, .55)));
      case 'sheet': return SC.between(F.set, F.sheet, GLIDE(seg(u, 0, .45)));
      case 'wall': return SC.between(F.sheet, F.wall, GLIDE(seg(u, .12, .62)));
      case 'turn': var w = F.wall; return { cx: w.cx, cy: w.cy, k: w.k * (1 + .05 * u) };
    }
    return F.field;
  }
  var DIV = SC.WALL.x0 / 2 + SC.WALL.x1 / 2;        /* the divider rests between the print's wall and the source's */
  function stateAt(b) {
    var st = { rev: seg(b, .12, .9), pilot: 0, wave: -1, ours: 'print', div: 1, callout: 0, dim: 0, marker: true };
    var sh = BI.sheet;
    if (b >= sh + .5) { st.ours = 'split'; st.div = 1 - (1 - DIV / SC.PLAN.w) * GLIDE(seg(b, sh + .5, sh + .85)); }
    st.callout = E.TRAVEL(seg(b, BI.wall, BI.wall + .16));
    st.dim = seg(b, BI.wall + .64, BI.wall + .84);
    return st;
  }

  /* --- overlays: HTML riding the world (chips, the dimension's figure) --- */
  /* at: a world point; dx/dy: CSS px from it; vis(b): 0..1 (it blooms, then
     rests). Every overlay keeps its size while the world zooms. */
  var OVS = [
    { cls: 'st-chip st-chip--print', html: '<i></i>Print<span>v.015</span>', at: function () { return SC.onOurs(DIV, 40); },
      ax: 'left', vis: function (b) { return seg(b, BI.sheet + .78, BI.sheet + .9) * (1 - seg(b, BI.wall + .08, BI.wall + .14)); } },
    { cls: 'st-chip st-chip--live', html: '<i></i>Latest<span>v.016</span>', at: function () { return SC.onOurs(DIV, 40); },
      ax: 'right', vis: function (b) { return seg(b, BI.sheet + .82, BI.sheet + .94) * (1 - seg(b, BI.wall + .08, BI.wall + .14)); } },
    { cls: 'st-dim', html: '600 mm', at: function () { return SC.onOurs(DIV, SC.DIM_Y); }, ax: 'above',
      vis: function (b) { return seg(b, BI.wall + .8, BI.wall + .9); } }
  ];

  /* --- the stage -------------------------------------------------------- */
  var G = null, R = null, els = null, raf = 0, lastB = -1, lastKey = '', built = false;
  var ZONES_X = 8, ZONES_Y = 6;

  function plainMode() {
    var m = window.matchMedia;
    return /[?&]stage=plain/.test(location.search) || !window.CanvasRenderingContext2D ||
      m('(prefers-reduced-motion: reduce)').matches || m('(max-width: 767px), (orientation: portrait) and (max-width: 1023px)').matches;
  }

  function geometry() {
    var W = document.documentElement.clientWidth, H = Math.max(640, window.innerHeight);
    /* the words share their left edge with the closing text (.study: 1280 wide, centred) */
    var gut = Math.round(W * .05), wx = Math.round(Math.max(0, (W - 1280) / 2) + gut), wordsW = Math.round(Math.min(W * .34, 500)), M = 18;
    var fx = wx + wordsW + 64, fy = Math.round(Math.max(24, H * .05)), fw = W - fx - gut, fh = H - 2 * fy;
    var V = [fx + M, fy + M, fw - 2 * M, fh - 2 * M];
    var F = SC.framings(V[2], V[3]);
    F.field = { cx: SC.SET.w / 2, cy: SC.SET.h / 2, k: SC.kAt(FIELD_R) };
    F.field0 = { cx: F.field.cx, cy: F.field.cy, k: F.field.k / 1.3 };
    return { W: W, SH: H, gut: gut, wx: wx, wordsW: wordsW, M: M, frame: [fx, fy, fw, fh], V: V, F: F };
  }

  function px(n) { return Math.round(n) + 'px'; }
  function place(el, r) { el.style.left = px(r[0]); el.style.top = px(r[1]); el.style.width = px(r[2]); el.style.height = px(r[3]); }

  function sayHTML(bt) {
    return (bt.kick ? '<p class="st-kick">' + bt.kick + '</p>' : '') +
      '<p class="st-say">' + bt.say.map(function (s) { return '<span>' + s + '</span>'; }).join('') + '</p>' +
      (bt.steps ? '<ol class="st-steps">' + bt.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' : '');
  }

  function build() {
    run.innerHTML =
      '<div class="st-stage">' +
        '<div class="st-frame"></div><div class="st-zones"></div>' +
        '<div class="st-words"><div class="st-win"><div class="st-col">' +
          BEATS.map(function (bt) { return '<div class="st-slot">' + sayHTML(bt) + '</div>'; }).join('') +
          '<div class="st-slot"></div>' +
        '</div></div></div>' +
        '<div class="st-v"><canvas class="st-cv"></canvas><div class="st-ov"></div>' +
          '<div class="st-tb">' +
            '<div class="st-tb__r"><span class="st-tb__k">Project</span><span class="st-tb__t">HP Build Workspace</span></div>' +
            '<div class="st-tb__r"><span class="st-tb__k">Drawing</span><span class="st-roll st-roll--r" data-roll="title"></span></div>' +
            '<div class="st-tb__r"><span class="st-tb__k">Scale</span><span class="st-roll" data-roll="scale"></span><span class="st-bar"><i></i><b></b></span></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    var st = run.firstChild;
    els = {
      stage: st, frame: st.querySelector('.st-frame'), zones: st.querySelector('.st-zones'),
      words: st.querySelector('.st-words'), win: st.querySelector('.st-win'), col: st.querySelector('.st-col'),
      slots: Array.prototype.slice.call(st.querySelectorAll('.st-slot')),
      v: st.querySelector('.st-v'), cv: st.querySelector('.st-cv'), ov: st.querySelector('.st-ov'),
      title: st.querySelector('[data-roll="title"]'), scale: st.querySelector('[data-roll="scale"]'),
      barI: st.querySelector('.st-bar i'), barB: st.querySelector('.st-bar b')
    };
    els.ovs = OVS.map(function (o) {
      var e = document.createElement('div'); e.className = 'st-o ' + o.cls; e.innerHTML = o.html; els.ov.appendChild(e); return e;
    });
    R = new SC.Renderer(els.cv);
    built = true;
    layout();
    SC.whenReady(function () { lastB = -1; frame(); });
  }

  function destroy() { run.innerHTML = ''; run.style.height = ''; close.style.marginTop = ''; built = false; els = null; R = null; }

  var slotH = 0, runTop = 0, runH = 0;
  function layout() {
    G = geometry();
    var st = els.stage;
    st.style.height = px(G.SH);
    run.style.height = px(W_ALL * SCREENS_PER_BEAT * G.SH);
    close.style.marginTop = px(-CODA_TRAVEL * G.SH);
    place(els.frame, G.frame);
    place(els.v, G.V);
    zones();
    /* words: the window is as tall as the tallest statement */
    place(els.words, [G.wx, G.frame[1], G.wordsW, G.frame[3]]);
    els.slots.forEach(function (s) { s.style.position = 'static'; s.style.height = ''; });
    slotH = 0;
    els.slots.forEach(function (s) { slotH = Math.max(slotH, s.offsetHeight); });
    slotH = Math.ceil(slotH + 56);
    els.slots.forEach(function (s, k) { s.style.position = ''; s.style.top = px(k * slotH); s.style.height = px(slotH); });
    els.win.style.height = px(slotH);
    els.win.style.top = px((G.frame[3] - slotH) / 2);
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    R.size(G.V[2], G.V[3], dpr);
    var r = run.getBoundingClientRect();
    runTop = r.top + window.scrollY; runH = r.height;
    lastB = -1;
  }

  function zones() {
    var f = G.frame, M = G.M, h = '', i, x, y;
    for (i = 0; i < ZONES_X; i++) {
      x = f[0] + M + (i + .5) * (f[2] - 2 * M) / ZONES_X;
      h += '<span class="st-zone" style="left:' + px(x) + ';top:' + px(f[1] + M / 2) + '">' + (i + 1) + '</span>' +
           '<span class="st-zone" style="left:' + px(x) + ';top:' + px(f[1] + f[3] - M / 2) + '">' + (i + 1) + '</span>';
      if (i) {
        x = f[0] + M + i * (f[2] - 2 * M) / ZONES_X;
        h += '<i class="st-tick" style="left:' + px(x) + ';top:' + px(f[1]) + ';width:1px;height:' + px(M) + '"></i>' +
             '<i class="st-tick" style="left:' + px(x) + ';top:' + px(f[1] + f[3] - M) + ';width:1px;height:' + px(M) + '"></i>';
      }
    }
    for (i = 0; i < ZONES_Y; i++) {
      y = f[1] + M + (i + .5) * (f[3] - 2 * M) / ZONES_Y;
      var L = String.fromCharCode(65 + i);
      h += '<span class="st-zone" style="left:' + px(f[0] + M / 2) + ';top:' + px(y) + '">' + L + '</span>' +
           '<span class="st-zone" style="left:' + px(f[0] + f[2] - M / 2) + ';top:' + px(y) + '">' + L + '</span>';
      if (i) {
        y = f[1] + M + i * (f[3] - 2 * M) / ZONES_Y;
        h += '<i class="st-tick" style="left:' + px(f[0]) + ';top:' + px(y) + ';width:' + px(M) + ';height:1px"></i>' +
             '<i class="st-tick" style="left:' + px(f[0] + f[2] - M) + ';top:' + px(y) + ';width:' + px(M) + ';height:1px"></i>';
      }
    }
    els.zones.innerHTML = h;
  }

  /* a label that rolls to its new text (up when zooming in, down when out) */
  function roll(el, txt, dir) {
    if (el.getAttribute('data-t') === txt) return;
    el.setAttribute('data-t', txt);
    var spans = el.children;
    while (spans.length > 1) el.removeChild(spans[0]);
    var old = spans[0], n = document.createElement('span');
    n.textContent = txt;
    if (!old) { el.appendChild(n); return; }
    n.style.transition = 'none'; n.style.transform = 'translateY(' + (100 * dir) + '%)';
    el.appendChild(n);
    void n.offsetWidth;
    n.style.transition = ''; n.style.transform = '';
    old.style.transform = 'translateY(' + (-100 * dir) + '%)';
    setTimeout(function () { if (old.parentNode === el) el.removeChild(old); }, 520);
  }

  function levelName(k, F) {
    if (k < Math.sqrt(F.field.k * F.set.k)) return 'Every site';
    if (k < Math.sqrt(F.set.k * F.sheet.k)) return 'One site';
    if (k < Math.sqrt(F.sheet.k * F.wall.k)) return 'T1 C3.1 – Level 1';
    return 'Detail 1 · West wall';
  }

  var lastK = 0;
  function render(b) {
    var F = G.F, cam = camAt(b, F), st = stateAt(b);
    R.draw(cam, st);
    var Vw = G.V[2], Vh = G.V[3];
    OVS.forEach(function (o, n) {
      var e = els.ovs[n], v = o.vis(b);
      if (v <= 0) { if (e.style.visibility !== 'hidden') e.style.visibility = 'hidden'; return; }
      var w = o.at(), x = (w[0] - cam.cx) * cam.k + Vw / 2, y = (w[1] - cam.cy) * cam.k + Vh / 2;
      var tx = o.ax === 'left' ? 'translate(-100%,-50%) translateX(-12px)' : o.ax === 'right' ? 'translate(0,-50%) translateX(12px)' : 'translate(-50%,-100%) translateY(-12px)';
      e.style.visibility = '';
      e.style.opacity = v >= .999 ? '' : v.toFixed(3);
      e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) ' + tx + ' scale(' + (.94 + .06 * v).toFixed(3) + ')';
    });
    /* words */
    els.col.style.transform = 'translate3d(0,' + (-colAt(b) * slotH).toFixed(1) + 'px,0)';
    /* title block: the drawing at this scale, and the scale itself */
    var dir = cam.k >= lastK ? 1 : -1; lastK = cam.k;
    roll(els.title, levelName(cam.k, F), dir);
    roll(els.scale, '1:' + SC.group(SC.isoScale(cam.k)), dir);
    var bar = SC.bar(cam.k, 36);
    els.barI.style.width = px(bar.px);
    if (els.barB.textContent !== bar.label) els.barB.textContent = bar.label;
    /* the coda: the stage speeds up to page speed, then the page takes over */
    var codaY = b > CODA_AT ? -rampDist(b - CODA_AT, CODA_RAMP) * CODA_W * SCREENS_PER_WEIGHT * G.SH : 0;
    els.stage.style.transform = codaY ? 'translate3d(0,' + codaY.toFixed(1) + 'px,0)' : '';
  }

  var B = 0;
  function frame() {
    raf = 0;
    if (!built) return;
    var p = clamp((window.scrollY - runTop) / Math.max(1, runH - G.SH));
    B = bAt(p);
    if (Math.abs(B - lastB) < 1e-5) return;
    lastB = B;
    render(B);
  }
  function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }

  /* --- mode, resize, the mascot ----------------------------------------- */
  function setMode() {
    var plain = plainMode();
    root.classList.toggle('st-plain-on', plain);
    root.classList.toggle('st-on', !plain);
    if (!plain && !built) build();
    else if (plain && built) destroy();
  }
  var rz = 0;
  function onResize() {
    if (rz) return;
    rz = requestAnimationFrame(function () {
      rz = 0;
      var was = built, b = B;
      setMode();
      if (!built) return;
      if (was) {
        var inside = window.scrollY >= runTop && window.scrollY <= runTop + runH;
        layout();
        if (inside) window.scrollTo(0, runTop + pAt(b) * (runH - G.SH));
      }
      lastB = -1; frame();
    });
  }

  SC.load('/assets/promo-bw/plan.webp');
  setMode();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  ['(prefers-reduced-motion: reduce)', '(max-width: 767px), (orientation: portrait) and (max-width: 1023px)'].forEach(function (q) {
    var m = window.matchMedia(q);
    if (m.addEventListener) m.addEventListener('change', onResize);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (built) { layout(); frame(); } });
  if (home && window.IntersectionObserver) {
    new IntersectionObserver(function (es) { home.classList.toggle('st-home-on', es[0].isIntersecting); }).observe(close);
  }
  if (built) frame();

  /* dev only: drive the story from the console or Playwright */
  if (LOCAL) {
    window.__story = {
      beats: BEATS, weights: WEIGHTS, bAt: bAt, pAt: pAt,
      b: function () { return B; },
      goTo: function (b) { window.scrollTo(0, runTop + pAt(b) * (runH - G.SH)); lastB = -1; frame(); },
      cam: function () { return camAt(B, G.F); }, geo: function () { return G; }, ready: function () { return built && !!R; }
    };
    if (Q.get('b') != null) SC.whenReady(function () { window.__story.goTo(+Q.get('b')); });
  }
})();
