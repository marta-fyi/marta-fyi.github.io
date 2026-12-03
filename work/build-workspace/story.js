/* HP Build Workspace -- the scroll story.
 *
 * One camera, down from every site to one wall to understand the problem,
 * then back up to scale to build the answer. Each scale is met twice:
 *
 *   scale       down: understand                up: build
 *   every site  drawings, and they all change   a new business: every sheet live
 *   a few sites                                 pilots with general contractors
 *   one site    paper everywhere, trusted       AI Vectorization: old prints -> CAD
 *   one sheet   the print can't tell v.015      the drawing becomes the workspace
 *               from v.016                      (the promo's week from Monday, scrubbed)
 *   one wall    600 mm off                      the experiment: the print knows
 *
 * The scaffold is miro.design's (portfolio-manifesto-v3.tsx in the
 * miro26-fall clone), ported to plain JS: beats with weights, one tall run
 * with a sticky stage, a words column that rolls between slots, and a coda
 * that speeds the stage up to page speed before it lets go into the closing
 * text. The world is drawn by story-scene.js; the experiment and the week
 * are promo frames (page.js builders, the shared engine) scrubbed by scroll.
 *
 * Modes: the story (desktop), or the plain read (reduced motion, phones for
 * now, ?stage=plain, no canvas): the decision is made before first paint by
 * the inline script in index.html and kept current here.
 */
(function () {
  'use strict';

  var SC = window.BWScene, E = window.PromoEngine, PR = window.Promo;
  var root = document.documentElement;
  var run = document.querySelector('.st-run'), close = document.querySelector('.st-close'), home = document.querySelector('.home');
  if (!run || !SC || !E || !PR) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var Q = new URLSearchParams(location.search);

  function clamp(v, a, b) { return Math.min(b == null ? 1 : b, Math.max(a == null ? 0 : a, v)); }
  function seg(x, a, b) { return clamp((x - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var GLIDE = E.bez(.45, 0, .15, 1, 'glide'), TRAVEL = E.TRAVEL, ENTER = E.ENTER, EXIT = E.EXIT, LIN = E.LIN, D_IN = E.D_IN;

  /* --- beats ------------------------------------------------------------ */
  /* say: the statement, one line in 500 and an optional second in 400.
     hold: where in its beat the statement rests (the column drifts through
     it slowly, then glides on). */
  var BEATS = [
    { id: 'field', w: 1.2, kick: 'HP Build Workspace', say: ['Every building is built from drawings.', 'And every drawing changes.'], hold: [0, .6] },
    { id: 'site', w: 1.6, say: ['So we went to the sites.', 'Paper was everywhere, trusted more than any tablet.'], hold: [.5, .9] },
    { id: 'sheet', w: 1.5, say: ['Paper wasn’t the problem.', 'Not knowing which paper is current was.'], hold: [.5, .92] },
    { id: 'wall', w: 1.5, say: ['One version behind is 600 mm off.'], hold: [.55, .95] },
    { id: 'turn', w: .9, say: ['Understand it to the millimetre.', 'Then build it back up.'], hold: [.1, .85] },
    { id: 'exp', w: 2.0, say: ['The experiment: a print that knows when it’s old.'], hold: [.08, .9] },
    { id: 'week', w: 6.6, say: ['Then the drawing becomes the workspace.'], steps: ['Store and share', 'Collaborate on site', 'Mark up on paper', 'Review the change', 'Report the week'], hold: [.05, .95] },
    { id: 'cad', w: 1.6, say: ['AI Vectorization turns old prints into editable CAD.'], hold: [.35, .92] },
    { id: 'pilots', w: 1.4, say: ['Piloted with general contractors,', 'on live job sites, before launch.'], hold: [.3, .9] },
    { id: 'market', w: 1.8, say: ['A new business for HP.', 'Every print, a way in.'], hold: [.45, .97] }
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

  /* --- the week: the promo, scrubbed ------------------------------------ */
  /* From mid-Monday: the instant v.016 is saved. The wall is already where
     the descent left it (moved 600 mm, the old one a ghost, the dimension
     and its +600 mm up), so nothing rewinds; then the version rolls to
     Latest, its history opens (what, when, who) and it's shared to site.
     Each day's final frame holds for a moment. */
  var PS = PR.S, PFT = PR.FRAME_T, PEND = PR.END;
  var T0 = 3.16;                                    /* the +600 mm tag has bloomed (2.7 + D_IN); the roll to v.016 is under way */
  var WEEK_IN = .1, WEEK_OUT = .965;                 /* the promo frame shows between these (of the week's beat) */
  var WARP = (function () {
    var spans = [[T0, PFT[0]], [PS[1], PFT[1]], [PS[2], PFT[2]], [PS[3], PFT[3]], [PS[4], PEND]];
    var a = WEEK_IN + .02, z = WEEK_OUT - .01, hold = .028;
    var motion = spans.reduce(function (m, sp) { return m + sp[1] - sp[0]; }, 0), per = (z - a - hold * spans.length) / motion;
    var k = [[a, T0]], u = a;
    spans.forEach(function (sp, i) {
      if (i) k.push([u, sp[0]]);
      u += (sp[1] - sp[0]) * per; k.push([u, sp[1]]);
      u += hold; k.push([u, sp[1]]);
    });
    return k;
  })();
  function weekT(u) {
    if (u <= WARP[0][0]) return WARP[0][1];
    for (var i = 1; i < WARP.length; i++) if (u <= WARP[i][0]) {
      var a = WARP[i - 1], b = WARP[i];
      return b[0] > a[0] ? lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0])) : b[1];
    }
    return PEND;
  }
  function weekU(t) {   /* the first u at which the promo reaches t */
    for (var i = 1; i < WARP.length; i++) if (t <= WARP[i][1] && WARP[i][1] > WARP[i - 1][1]) return lerp(WARP[i - 1][0], WARP[i][0], seg(t, WARP[i - 1][1], WARP[i][1]));
    return WARP[WARP.length - 1][0];
  }

  /* --- the camera and the world's state, per beat ------------------------ */
  var FIELD_R = LOCAL && +Q.get('r') ? +Q.get('r') : 10000;
  var DIV = SC.WALL.x0 / 2 + SC.WALL.x1 / 2;        /* the divider rests between the print's wall and the source's */
  function at(b) { var i = Math.min(Math.floor(b), NB - 1); return { id: BEATS[i].id, u: b >= NB ? 1 : b - i }; }
  function camAt(b, F) {
    var a = at(b), u = a.u, w = F.wall;
    switch (a.id) {
      case 'field': return SC.between(F.field0, F.field, u);             /* the hero creeps in, a little */
      case 'site': return SC.between(F.field, F.set, GLIDE(seg(u, 0, .55)));
      case 'sheet': return SC.between(F.set, F.sheet, GLIDE(seg(u, 0, .45)));
      case 'wall': return SC.between(F.sheet, F.wall, GLIDE(seg(u, .12, .62)));
      case 'turn': return { cx: w.cx, cy: w.cy, k: w.k * (1 + .05 * u) };
      case 'exp': return { cx: w.cx, cy: w.cy, k: w.k * (1.05 + .03 * u) };
      case 'week':
        if (u >= WEEK_OUT) return F.promo2;
        return SC.between({ cx: w.cx, cy: w.cy, k: w.k * 1.08 }, F.promo, GLIDE(seg(u, 0, WEEK_IN)));
      case 'cad': return SC.between(F.promo2, F.set, GLIDE(seg(u, .02, .5)));
      case 'pilots': return SC.between(F.set, F.pilots, GLIDE(seg(u, 0, .45)));
      case 'market': return SC.between(F.pilots, F.fieldUp, GLIDE(seg(u, 0, .8)));
    }
    return F.field;
  }
  function expT(b) { var i = BI.exp; return b < i || b >= i + 1 ? null : 6 * seg(b - i, .04, .96); }
  function stateAt(b, F) {
    var st = { rev: seg(b, .12, .9), sweep: null, pilots: null, wave: -1, ours: 'print', div: 1, callout: 0, dim: 0, marker: true, l2Live: false, marks: null };
    var sh = BI.sheet, ex = BI.exp, wk = BI.week, cd = BI.cad, pl = BI.pilots;
    if (b >= sh + .5) { st.ours = 'split'; st.div = 1 - (1 - DIV / SC.PLAN.w) * GLIDE(seg(b, sh + .5, sh + .85)); }
    /* the experiment's answer: the print is current, so the divider sweeps
       the print side away */
    if (b >= ex + .7) st.div = DIV / SC.PLAN.w * (1 - GLIDE(seg(b, ex + .7, ex + .84)));
    if (b >= ex + .84) { st.ours = 'live'; st.marks = { ghost: 1 }; }
    st.callout = TRAVEL(seg(b, BI.wall, BI.wall + .16)) * (1 - TRAVEL(seg(b, wk, wk + .075)));
    st.dim = seg(b, BI.wall + .64, BI.wall + .84);   /* it stays: the week opens on it */
    /* after the week, Level 1 is as v.017 left it; Level 2 is live */
    if (b >= wk + WEEK_OUT) { st.l2Live = true; st.dim = 0; st.marks = { v17: true }; }
    /* AI Vectorization: one sweep across our set */
    if (b >= cd + .45) st.sweep = b >= cd + 1 ? Infinity : -600 + (SC.SET.w + 1200) * GLIDE(seg(b, cd + .45, cd + .9));
    /* pilots: four neighbouring sites, each its own sweep, staggered */
    if (b >= pl) st.pilots = SC.PILOTS.map(function (o, i) { return b >= pl + 1 ? 1 : seg(b, pl + .3 + i * .12, pl + .52 + i * .12); });
    var m = seg(b, BI.market + .12, BI.market + .95);
    if (m > 0) st.wave = m * m * F.waveMax;
    return st;
  }
  /* the card the week plays on: the canvas closes to it, then opens out of it */
  function maskAt(b) {
    var wk = BI.week, cd = BI.cad;
    if (b >= wk && b < wk + WEEK_IN) return GLIDE(seg(b, wk + .01, wk + WEEK_IN));
    if (b >= wk + WEEK_IN && b < cd) return 1;
    if (b >= cd && b < cd + .25) return 1 - GLIDE(seg(b, cd, cd + .25));
    return 0;
  }

  /* --- overlays: HTML riding the world (chips, the dimension's figure) --- */
  /* at: a world point; ax: which side of it; vis(b): 0..1 (it blooms, then
     rests). Every overlay keeps its size while the world zooms. */
  var OVS = [
    { cls: 'st-chip st-chip--print', html: '<i></i>Print<span>v.015</span>', at: function () { return SC.onOurs(DIV, 40); },
      ax: 'left', vis: function (b) { return seg(b, BI.sheet + .78, BI.sheet + .9) * (1 - seg(b, BI.wall + .08, BI.wall + .14)); } },
    { cls: 'st-chip st-chip--live', html: '<i></i>Latest<span>v.016</span>', at: function () { return SC.onOurs(DIV, 40); },
      ax: 'right', vis: function (b) { return seg(b, BI.sheet + .82, BI.sheet + .94) * (1 - seg(b, BI.wall + .08, BI.wall + .14)); } },
    /* the promo's own +600 mm (page.js dimTag), so the week opens on the same tag */
    { cls: 'pm--bw st-pmchip st-pmdim', html: '<span class="bw-dim"><span>+600 mm</span></span>', at: function () { return SC.onOurs(DIV, SC.DIM_Y); }, ax: 'tag',
      vis: function (b) { return seg(b, BI.wall + .8, BI.wall + .9) * (b >= BI.week + WEEK_OUT ? 0 : 1); } }
  ];

  /* --- the experiment: a print with its QR, and the phone that checks it -- */
  /* a 600 x 600 design-px frame over the wall; the print rises from below the
     sheet and the phone comes in from its right edge, solid, and they leave
     the same way */
  var XG = { paper: [64, 96, 300, 400], phone: [330, 128, 186] };
  var XOFF = { x: 400, y: 600 };                     /* set per layout: how far out they wait */
  var P_EXP = {
    cls: 'pm--bw st-exp', stages: [], captions: [], stageW: { d: 600, m: 600 },
    description: 'An old print of T1 C3.1, Level 1, version 015, is scanned by its QR code: the phone says it is outdated, the latest is version 016, and opens it.',
    rail: function () { return ''; },
    markup: function () {
      return { stage: PR.parts.print(XG, { label: 'T1 C3.1 – Level 1 · v.015' }) +
        PR.parts.phone(XG, { printed: 'Printed v.015 · Latest v.016', open: 'Open v.016', ok: 'Now on v.016', okSub: 'West wall moved 600 mm' }) +
        PR.parts.tap(), float: '' };
    },
    choreography: function (q, rect) {
      var T = [];
      function tr(n, keys) { var el = q(n); if (el) T.push(new E.Track(el, keys)); }
      tr('paper', [[0, { o: 1, y: XOFF.y }], [.2, { y: XOFF.y }], [1.0, { y: 0 }, ENTER], [5.0, { y: 0 }], [5.5, { y: XOFF.y }, EXIT]]);
      tr('phone', [[0, { o: 1, x: XOFF.x }], [.9, { x: XOFF.x }], [1.6, { x: 0 }, ENTER], [4.9, { x: 0 }], [5.35, { x: XOFF.x }, EXIT]]);
      tr('brk', [[0, { o: 0, s: 1.3 }], [2.0, { o: 0, s: 1.3 }], [2.05, { o: 1 }, LIN], [2.35, { s: 1 }, TRAVEL]]);
      tr('qbad', [[0, { o: 0, y: 24 }], [2.5, { o: 0, y: 24 }], [2.5 + D_IN, { o: 1, y: 0 }], [3.85, { o: 1 }], [4.05, { o: 0 }]]);
      tr('qbtn', [[0, { s: 1 }], [3.6, { s: 1 }], [3.68, { s: .94 }, TRAVEL], [3.78, { s: 1 }, TRAVEL]]);
      tr('qok', [[0, { o: 0, s: .96 }], [3.85, { o: 0, s: .96 }], [3.85 + D_IN, { o: 1, s: 1 }]]);
      var r = rect(q('qbtn')), c = [r.x + r.w / 2, r.y + r.h / 2];
      tr('tap', [[0, { o: 0, s: .6, x: c[0], y: c[1] }], [3.59, { o: 0, s: .6 }], [3.68, { o: .6, s: 1 }, LIN], [4.02, { o: 0, s: 1.5, x: c[0], y: c[1] }, TRAVEL]]);
      return { tracks: T, switches: [0] };
    }
  };

  /* --- the stage -------------------------------------------------------- */
  var G = null, R = null, els = null, raf = 0, lastB = -1, built = false, xf = null, pf = null;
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
    var V = [fx + M, fy + M, fw - 2 * M, fh - 2 * M], Vw = V[2], Vh = V[3];
    var F = SC.framings(Vw, Vh);
    F.field = { cx: SC.SET.w / 2, cy: SC.SET.h / 2, k: SC.kAt(FIELD_R) };
    F.field0 = { cx: F.field.cx, cy: F.field.cy, k: F.field.k / 1.3 };
    F.fieldUp = { cx: F.field.cx, cy: F.field.cy, k: F.field.k / 2.2 };   /* the end pulls back further than the start */
    F.pilots = { cx: F.field.cx, cy: F.field.cy, k: Math.min(Vw / (2.6 * SC.PITCH.x), Vh / (2.6 * SC.PITCH.y)) };   /* ours and its neighbours */
    F.waveMax = Math.hypot(Vw, Vh) / 2 / F.fieldUp.k * 1.05;
    /* the week's frame: the promo's 600 x 760, as large as fits */
    var pu = Math.min(Vw * .98 / 600, Vh * .985 / 760), pl = (Vw - 600 * pu) / 2, pt = (Vh - 760 * pu) / 2;
    var g = PR.GEO.d, card = [pl + g.card[0] * pu, pt + g.card[1] * pu, g.card[2] * pu, g.card[3] * pu];
    /* the camera that puts our sheet's plan where the promo draws it: Tuesday
       on, the west framing; Level 2 at the end, the full framing */
    function onCard(cam, origin) {
      var k = g.pw * cam.s * pu / SC.PLAN.w, sx = card[0] + cam.x * pu, sy = card[1] + cam.y * pu;
      return { cx: origin[0] + (Vw / 2 - sx) / k, cy: origin[1] + (Vh / 2 - sy) / k, k: k };
    }
    F.promo = onCard(g.cams.west, SC.onOurs(0, 0));
    F.promo2 = onCard(g.cams.full, SC.onL2(0, 0));
    /* the experiment's frame */
    var xs = Math.min(Vw, Vh) * .94, xu = xs / 600, xl = (Vw - xs) / 2, xt = (Vh - xs) / 2;
    return { W: W, SH: H, gut: gut, wx: wx, wordsW: wordsW, M: M, frame: [fx, fy, fw, fh], V: V, F: F,
             pf: { u: pu, l: pl, t: pt, card: card, r: 20 * pu }, xf: { u: xu, l: xl, t: xt } };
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
        '<div class="st-v"><i class="st-card"></i><canvas class="st-cv"></canvas><div class="st-ov"></div>' +
          '<div class="st-xf"></div><div class="st-pf"></div>' +
          '<div class="st-tb">' +
            '<div class="st-tb__r"><span class="st-tb__k">Focus</span><span class="st-roll st-roll--r" data-roll="title"></span></div>' +
            '<div class="st-tb__r"><span class="st-tb__k">Scale</span><span class="st-roll" data-roll="scale"></span><span class="st-bar"><i></i><b></b></span></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    var st = run.firstChild;
    els = {
      stage: st, frame: st.querySelector('.st-frame'), zones: st.querySelector('.st-zones'),
      words: st.querySelector('.st-words'), win: st.querySelector('.st-win'), col: st.querySelector('.st-col'),
      slots: Array.prototype.slice.call(st.querySelectorAll('.st-slot')),
      steps: Array.prototype.slice.call(st.querySelectorAll('.st-steps li')),
      v: st.querySelector('.st-v'), card: st.querySelector('.st-card'), cv: st.querySelector('.st-cv'), ov: st.querySelector('.st-ov'),
      xf: st.querySelector('.st-xf'), pf: st.querySelector('.st-pf'), tb: st.querySelector('.st-tb'),
      title: st.querySelector('[data-roll="title"]'), scale: st.querySelector('[data-roll="scale"]'),
      barI: st.querySelector('.st-bar i'), barB: st.querySelector('.st-bar b')
    };
    els.ovs = OVS.map(function (o) {
      var e = document.createElement('div'); e.className = 'st-o ' + o.cls; e.innerHTML = o.html; els.ov.appendChild(e); return e;
    });
    /* Level 2's chip, in the promo's own markup and size, riding its sheet out of the week */
    els.l2 = document.createElement('div');
    els.l2.className = 'st-o pm--bw st-pmchip';
    els.l2.innerHTML = '<div class="bw-glass bw-ver"><svg class="bw-ok" viewBox="0 0 24 24" aria-hidden="true"><circle class="bw-ok__ring" cx="12" cy="12" r="9"/></svg>' +
      '<span>Level 2 · Ceilings</span><span class="bw-ver2__v num">v.001</span></div>';
    els.ov.appendChild(els.l2);
    R = new SC.Renderer(els.cv);
    built = true;
    layout();
    SC.whenReady(function () { lastB = -1; frame(); });
  }

  function destroy() { run.innerHTML = ''; run.style.height = ''; close.style.marginTop = ''; built = false; els = null; R = null; xf = pf = null; }

  /* the two promo frames are rebuilt with the layout: their size is the layout's */
  function frames() {
    var X = G.xf, P = G.pf;
    els.xf.innerHTML = ''; els.pf.innerHTML = '';
    place(els.xf, [X.l, X.t, 600 * X.u, 600 * X.u]);
    XOFF.y = (G.V[3] - X.t) / X.u - XG.paper[1] + 40;
    XOFF.x = (G.V[2] - X.l) / X.u - XG.phone[0] + 40;
    xf = E.create(P_EXP, false);
    els.xf.appendChild(xf.el); xf.init();
    place(els.pf, [P.l, P.t, 600 * P.u, 760 * P.u]);
    pf = PR.create(false);
    els.pf.appendChild(pf.el); pf.init();
    pf.cal = pf.el.querySelector('.bw-cal'); pf.ver = pf.q('verc');
    /* the days still go to their day: they scroll the story there */
    pf.nodes.forEach(function (n, i) {
      n.tabIndex = -1;
      n.addEventListener('click', function () { go(BI.week + weekU(PFT[i]) - .001); });
    });
    els.l2.style.setProperty('--u', P.u + 'px');
    els.ovs.forEach(function (e) { if (e.classList.contains('pm--bw')) e.style.setProperty('--u', P.u + 'px'); });
    xf.shown = pf.shown = null;
  }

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
    frames();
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

  function levelName(k, F, b) {
    if (k < Math.sqrt(F.field.k * F.set.k)) return 'Every site';
    if (k < Math.sqrt(F.set.k * F.sheet.k)) return 'One site';
    if (k < Math.sqrt(F.sheet.k * F.wall.k)) return b >= BI.week + WEEK_OUT ? 'T1 C3.2 – Level 2' : 'T1 C3.1 – Level 1';
    return 'Detail 1 · West wall';
  }
  function show(el, on) { var v = on ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; }

  var lastK = 0;
  function render(b) {
    var F = G.F, cam = camAt(b, F), st = stateAt(b, F), Vw = G.V[2], Vh = G.V[3];
    /* the frames first: seeking reads their layout */
    var te = expT(b), wk = at(b).id === 'week' ? b - BI.week : -1, inWeek = wk >= WEEK_IN && wk < WEEK_OUT;
    show(els.xf, te != null && te > .15 && te < 5.6);
    if (te != null) xf.seek(te);
    show(els.pf, inWeek);
    if (inWeek) {
      var tp = weekT(wk);
      pf.seek(tp);
      /* the calendar and the version chip bloom as the week opens */
      var bl = seg(wk, WEEK_IN, WEEK_IN + .03), sc = 'scale(' + (.94 + .06 * bl).toFixed(3) + ')';
      pf.ver.style.opacity = bl >= 1 ? '' : bl.toFixed(3);
      pf.ver.style.transform = bl >= 1 ? '' : sc;
      /* the calendar blooms with the week and dissolves before the card hands back */
      var cb = bl * (1 - seg(wk, WEEK_OUT - .02, WEEK_OUT - .004));
      pf.cal.style.opacity = cb >= 1 ? '' : cb.toFixed(3);
      pf.cal.style.transform = cb >= 1 ? '' : 'scale(' + (.94 + .06 * cb).toFixed(3) + ')';
      var day = tp < PS[1] ? 0 : tp < PS[2] ? 1 : tp < PS[3] ? 2 : tp < PS[4] ? 3 : 4;
      els.steps.forEach(function (li, i) { if (li.hasAttribute('aria-current') !== (i === day)) { if (i === day) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); } });
    } else {
      els.steps.forEach(function (li, i) { if (li.hasAttribute('aria-current') !== (i === 0)) { if (i === 0) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); } });
    }
    /* the card mask: the canvas clipped to the promo's card, its shadow under it */
    var m = maskAt(b), C = G.pf.card;
    if (m > 0) {
      var x = lerp(0, C[0], m), y = lerp(0, C[1], m), w = lerp(Vw, C[2], m), h = lerp(Vh, C[3], m), r = G.pf.r * m;
      els.cv.style.clipPath = 'inset(' + y.toFixed(1) + 'px ' + (Vw - x - w).toFixed(1) + 'px ' + (Vh - y - h).toFixed(1) + 'px ' + x.toFixed(1) + 'px round ' + r.toFixed(1) + 'px)';
      els.card.style.cssText = 'left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + h.toFixed(1) + 'px;border-radius:' + r.toFixed(1) + 'px;opacity:' + m.toFixed(3);
    } else if (els.cv.style.clipPath) { els.cv.style.clipPath = ''; els.card.style.cssText = 'opacity:0'; }
    if (!inWeek) R.draw(cam, st);   /* under the week the promo's card covers it */
    /* overlays */
    OVS.forEach(function (o, n) {
      var e = els.ovs[n], v = o.vis(b);
      if (v <= 0) { show(e, false); return; }
      var w = o.at(), x = (w[0] - cam.cx) * cam.k + Vw / 2, y = (w[1] - cam.cy) * cam.k + Vh / 2;
      var tx = o.ax === 'left' ? 'translate(-100%,-50%) translateX(-12px)' : o.ax === 'right' ? 'translate(0,-50%) translateX(12px)' : '';
      if (o.ax === 'tag') y -= Math.min(55 * cam.k, 30);   /* = the promo's DIM.tag at the week's framing, close to the line at 1:10 */
      show(e, true);
      e.style.opacity = v >= .999 ? '' : v.toFixed(3);
      e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) ' + tx + ' scale(' + (.94 + .06 * v).toFixed(3) + ')';
    });
    /* Level 2's chip: where the promo left it, riding the sheet as the camera pulls back */
    var l2 = b >= BI.week + WEEK_OUT && b < BI.cad + .4;
    show(els.l2, l2);
    if (l2) {
      var P = G.pf, g = PR.GEO.d, F2 = F.promo2;
      var ax = P.l + g.ver[0] * P.u, ay = P.t + g.ver[1] * P.u;
      var wx = F2.cx + (ax - Vw / 2) / F2.k, wy = F2.cy + (ay - Vh / 2) / F2.k;
      var sx = (wx - cam.cx) * cam.k + Vw / 2, sy = (wy - cam.cy) * cam.k + Vh / 2, lv = 1 - seg(b, BI.cad + .2, BI.cad + .4);
      els.l2.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0)';
      els.l2.style.opacity = lv >= .999 ? '' : lv.toFixed(3);
    }
    /* title block: the drawing at this scale, and the scale; it steps out for the week */
    var tbOut = at(b).id === 'week' ? GLIDE(seg(wk, .02, WEEK_IN)) * (1 - GLIDE(seg(wk, WEEK_OUT, 1))) : 0;
    els.tb.style.transform = tbOut ? 'translate3d(0,' + (tbOut * 110).toFixed(1) + '%,0)' : '';
    var dir = cam.k >= lastK ? 1 : -1; lastK = cam.k;
    roll(els.title, levelName(cam.k, F, b), dir);
    roll(els.scale, '1:' + SC.group(SC.isoScale(cam.k)), dir);
    var bar = SC.bar(cam.k, 64);
    els.barI.style.width = px(bar.px);
    if (els.barB.textContent !== bar.label) els.barB.textContent = bar.label;
    /* words */
    els.col.style.transform = 'translate3d(0,' + (-colAt(b) * slotH).toFixed(1) + 'px,0)';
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
  function go(b) { window.scrollTo(0, runTop + pAt(b) * (runH - G.SH)); lastB = -1; frame(); }

  /* --- mode, resize, the mascot ----------------------------------------- */
  /* the plain read plays the promo itself, as the case study always did (once) */
  var plainPromo = document.querySelector('.st-plain__promo'), plainMounted = false;
  function setMode() {
    var plain = plainMode();
    root.classList.toggle('st-plain-on', plain);
    root.classList.toggle('st-on', !plain);
    if (plain && plainPromo && !plainMounted) { plainMounted = true; PR.mount(plainPromo); }
    if (!plain && !built) build();
    else if (plain && built) destroy();
  }
  var rz = 0, lastW = 0, lastH = 0;
  function onResize() {
    if (rz) return;
    rz = requestAnimationFrame(function () {
      rz = 0;
      var was = built, b = B;
      setMode();
      if (!built) return;
      if (was) {
        if (document.documentElement.clientWidth === lastW && window.innerHeight === lastH) return;
        var inside = window.scrollY >= runTop && window.scrollY <= runTop + runH;
        layout();
        if (inside) window.scrollTo(0, runTop + pAt(b) * (runH - G.SH));
      }
      lastW = document.documentElement.clientWidth; lastH = window.innerHeight;
      lastB = -1; frame();
    });
  }

  SC.load('/assets/promo-bw/plan.webp');
  setMode();
  lastW = document.documentElement.clientWidth; lastH = window.innerHeight;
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
      beats: BEATS, BI: BI, weights: WEIGHTS, bAt: bAt, pAt: pAt, warp: WARP, weekT: weekT,
      b: function () { return B; }, goTo: go,
      cam: function () { return camAt(B, G.F); }, geo: function () { return G; }, ready: function () { return built && !!R; }
    };
    if (Q.get('b') != null) SC.whenReady(function () { go(+Q.get('b')); });
  }
})();
