/* HP Build Workspace -- the scroll story, in three acts and eleven frames.
 *
 *   Problem          1  every site   Every building is drawn before it's built.
 *   (down to 1:10)   2  one site     On site, paper runs the job.
 *                    3  one sheet    Paper isn't the problem.
 *                    4  one wall     One version behind is 600 mm off.
 *   Solution         5  the wall     So the paper stays.          (the print, its QR drawing itself)
 *   (the wall, then  6  the wall     Every change is on record.   (Mon: the wall moves; history, share)
 *    one sheet)      7  the wall     A print that knows when it's old.  (Mon: John's scan)
 *                    8  one sheet    Problems get pinned where they are. (Tue photo + task; Wed markup)
 *                    9  one sheet    The fix lands on the same drawing.  (Thu v.017; Fri report)
 *   Why it matters  10  one site     Paper is still everywhere.   (one sweep: every sheet current)
 *   (back up)       11  every site   A new business for HP.       (blue spreading through the amber)
 *
 * Frames 10 and 11 answer frames 2 and 1 at the same scales. Copy rules:
 * present tense, no "we", the headline a statement and the grey line why
 * it matters. Day and time live in the caption box (When), not on a chip.
 *
 * The scaffold is miro.design's (portfolio-manifesto-v3.tsx in the
 * miro26-fall clone), ported to plain JS: beats with weights, one tall run
 * with a sticky stage, the words said beside it by a narrator, and a coda
 * that speeds the stage up to page speed before it lets go into the closing
 * text. The world is drawn by story-scene.js; the print and phone, and the
 * act's cards, are frames on the shared promo engine (page.js's builders,
 * set in Archivo), scrubbed by scroll.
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
  var SETTLE = E.bez(.34, 1.4, .64, 1, 'settle');

  /* --- beats ------------------------------------------------------------ */
  /* HP's mark, in ink, before the product's name (index.html's plain h1 carries the same) */
  var HP_MARK = '<svg class="st-hp" viewBox="0 0 100 100" fill="currentColor" role="img" aria-label="HP"><g transform="matrix(1.25,0,0,-1.25,-67.822513,702.43127)"><g transform="matrix(1.5180439,0,0,1.5180439,-28.149474,-249.71011)"><g transform="translate(106.93201,508.32201)"><path d="m 0,0 c 0,14.524 -11.773,26.297 -26.297,26.297 -0.396,0 -0.79,-0.01 -1.182,-0.028 l -5.379,-14.784 4.685,0 c 2.787,0 4.289,-2.146 3.335,-4.767 l -6.635,-18.234 -5.571,10e-4 7.12,19.544 -4.189,0 -7.12,-19.544 -5.573,0 8.372,23 10e-4,0 5.036,13.841 C -44.471,22.228 -52.594,12.063 -52.594,0 c 0,-12.421 8.613,-22.83 20.192,-25.583 l 4.88,13.411 0.004,0 8.609,23.657 10.261,0 c 2.79,0 4.291,-2.146 3.337,-4.767 l -5.83,-16.015 c -0.444,-1.22 -1.869,-2.218 -3.167,-2.218 l -7.396,0 -5.374,-14.77 c 0.259,-0.007 0.52,-0.012 0.781,-0.012 C -11.773,-26.297 0,-14.523 0,0"/></g><g transform="translate(96.546997,516.36501)"><path d="m 0,0 -4.187,0 -5.864,-16.089 4.187,0 L 0,0"/></g></g></g></svg>';
  /* tell: the beat's sentence, told as the scroll reaches it; act: which of the
     story's three paragraphs it continues (the problem, what we built, why it
     matters). hold: where in its beat the camera rests. */
  var BEATS = [
    { id: 'field', w: 1.1, kick: HP_MARK + 'Build Workspace', act: 0, tell: 'Every building is drawn before it’s built, and the drawings keep changing until the end.', hold: [0, .6] },
    { id: 'site', w: 1.3, act: 0, tell: 'On site, though, the work runs on paper, because crews trust the print in their hands more than any tablet.', hold: [.5, .9] },
    { id: 'sheet', w: 1.3, act: 0, tell: 'The trouble starts when the drawing changes and the print doesn’t: nothing on the paper says it’s out of date.', hold: [.5, .92] },
    { id: 'wall', w: 1.4, act: 0, tell: 'One version behind, a wall goes up 600 mm from where it should be, and nobody notices until it’s built.', hold: [.55, .95] },
    { id: 'stays', w: 1.0, act: 1, tell: 'So instead of replacing paper, we gave every print a QR code that leads to its latest version.', hold: [.12, .9] },
    { id: 'record', w: 1.3, act: 1, tell: 'When the office moves the wall on Monday morning, the change is saved with who made it and why, and shared with the site.', hold: [.1, .9] },
    { id: 'knows', w: 1.3, act: 1, tell: 'An hour later, one scan of the old print shows it’s out of date and opens the new one.', hold: [.1, .9] },
    { id: 'pinned', w: 1.6, act: 1, tell: 'When the duct then clashes with the new wall, the crew pins a photo and a task right where it is, and pen notes on paper are scanned back onto the drawing.', hold: [.1, .92] },
    { id: 'fix', w: 1.6, act: 1, tell: 'The fix comes back as the next version of the same drawing, and Friday’s report is written from it, not from memory.', hold: [.08, .92] },
    { id: 'siteUp', w: 1.4, act: 2, tell: 'That wall sits on more than one sheet, so the ceiling plan, the floor above, two sections and the details update with it, then the rest, until every sheet on site is current.', hold: [.35, .92] },
    { id: 'market', w: 1.5, act: 2, tell: 'HP has printed and scanned for construction teams for more than 30 years. Now every print is a way in, and pilots with general contractors made it a new business.', hold: [.45, .97] },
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

  /* --- the narrator ------------------------------------------------------ */
  /* The story is told beside the drawing, as the scroll reaches each beat
     (halfway from the last beat's hold to its own): a sentence a beat, in the
     closing text's size, each one continuing the line where the last ended,
     a new paragraph only where the story turns. It arrives on its own clock,
     a word or two at a time, about reading pace, longer after a comma or a
     full stop; each word fades up into place. The text grows down the
     column; once the next sentence wouldn't fit, the column slides up just
     enough before its first word, and the oldest lines leave under the top
     edge. What's been said turns grey. Scrolled back to, a sentence is
     already there: it never streams backwards or twice. */
  var HOLDS = BEATS.map(function (bt, i) { return [i + bt.hold[0], i + bt.hold[1]]; });
  var TRIG = HOLDS.map(function (h, k) { return k ? (HOLDS[k - 1][1] + h[0]) / 2 : -Infinity; });
  var HYS = .03;                 /* beats: how far back past a trigger before the beat before is the latest again */
  var FIRST = 300, LEAD = 400;   /* ms before a beat's first word: on load; otherwise (covers the column's 360 ms slide) */
  var PACE = 30;                 /* ms a word, give or take a fifth */
  var START = .16, FLOOR = .86;  /* of the window: where the story starts; how low its newest line may reach */
  var SAY = [];                  /* per beat, ms from its first word to its last word in */
  function rng(seed) {           /* seeded, so every load (and screenshot) speaks with the same rhythm */
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* a line as words, each with its moment: about base ms apart, give or take a
     fifth, 100 more after a comma, 250 after a full stop */
  function spoken(text, base, t, rnd) {
    var last = t;
    var html = text.split(' ').map(function (w) {
      last = t;
      t += base * (.8 + .4 * rnd());
      if (/,$/.test(w)) t += 100;
      if (/[.?!:]$/.test(w)) t += 250;
      return '<span class="st-w" style="--d:' + Math.round(last) + 'ms">' + w + '</span>';
    }).join(' ');
    return { html: html, t: t, last: last };
  }
  function at(b) { var i = Math.min(Math.floor(b), NB - 1); return { id: BEATS[i].id, u: b >= NB ? 1 : b - i }; }
  function u(b, id) { return b - BI[id]; }   /* where b is within beat id (may be < 0 or > 1) */

  /* --- the camera ------------------------------------------------------- */
  var FIELD_R = LOCAL && +Q.get('r') ? +Q.get('r') : 6000;   /* every site: about twenty sets in view, each sheet readable as a drawing */
  var DIV = SC.WALL.x0 / 2 + SC.WALL.x1 / 2;        /* the divider rests between the print's wall and the source's */
  function camAt(b, F) {
    var a = at(b), x = a.u;
    switch (a.id) {
      case 'field': return SC.between(F.field0, F.field, x);              /* the hero creeps in, a little */
      case 'site': return SC.between(F.field, F.set, GLIDE(seg(x, 0, .55)));
      case 'sheet': return SC.between(F.set, F.sheet, GLIDE(seg(x, 0, .45)));
      case 'wall': return SC.between(F.sheet, F.wall, GLIDE(seg(x, .12, .62)));
      case 'stays': case 'record': case 'knows': return F.wall;            /* still: the act's cards sit on it */
      case 'pinned': return SC.between(F.wall, F.close, GLIDE(seg(x, 0, .3)));   /* out to about 1:50, still all vector */
      case 'fix': return F.close;
      case 'siteUp': return SC.between(F.close, F.set, GLIDE(seg(x, .02, .45)));
      case 'market': return SC.between(F.set, F.field, GLIDE(seg(x, 0, .7)));   /* back to frame 1's view */
    }
    return F.field;
  }

  /* --- the world's state ------------------------------------------------- */
  /* the opening's clock: ms since the drawing was ready; Infinity once it has
     played, or when the page opens anywhere but the top (story-scene.js INTRO) */
  var introT = 0, introT0 = 0;
  function introStart() {
    if (B > .25) { introT = Infinity; return; }
    introT0 = performance.now(); introT = 0;
    (function tick() {
      if (!els || introT === Infinity) return;
      introT = performance.now() - introT0;
      if (introT >= SC.INTRO.end || B > .6) introT = Infinity;   /* scrolled well on: the opening completes */
      lastB = -1; frame();
      if (introT !== Infinity) requestAnimationFrame(tick);
    })();
  }
  function stateAt(b, F) {
    var W = SC.WALL, PW = SC.PLAN.w;
    /* rev: the field's revisions, none at the top, accumulating as the reader scrolls frame 1 */
    /* unfold: Site T1's drawings laid out on its plot as the camera comes down to it, folded back into its pin as it leaves */
    var st = { rev: seg(b, .04, .9), introT: introT, unfold: b < BI.site ? 0 : b < BI.market ? GLIDE(seg(u(b, 'site'), .22, .7)) : 1 - GLIDE(seg(u(b, 'market'), .04, .42)), sweep: null, wave: -1, ours: 'print', div: 1, callout: 0, dim: 0,
               marker: true, wallX: W.x1, marks: null };
    /* 3: the print on the left of a divider, the source on its right */
    if (b >= BI.sheet + .5) { st.ours = 'split'; st.div = 1 - (1 - DIV / PW) * GLIDE(seg(b, BI.sheet + .5, BI.sheet + .85)); }
    /* 4: into the callout; the 600 mm */
    /* the callout opens to the detail; in Act 2 it widens with the camera so
       the drawing stays vector; it closes as the camera leaves for the site */
    st.callout = TRAVEL(seg(b, BI.wall, BI.wall + .16)) * (1 + 1.05 * GLIDE(seg(u(b, 'pinned'), 0, .3))) * (1 - TRAVEL(seg(u(b, 'siteUp'), 0, .16)));
    st.dim = seg(b, BI.wall + .64, BI.wall + .84);
    /* 5: the paper stays: the divider sweeps the source away, it's all print */
    var us = u(b, 'stays');
    if (us >= 0) { st.div = lerp(DIV / PW, 1, GLIDE(seg(us, 0, .35))); st.dim *= 1 - seg(us, 0, .2); }
    /* 6: Monday, the office: the source again (v.015), then the wall moves */
    var ur = u(b, 'record');
    if (ur >= 0) {
      st.wallX = null;
      st.div = 1 - GLIDE(seg(ur, .1, .28));
      if (ur >= .28) st.ours = 'live';
      if (ur >= .3) st.wallX = lerp(W.x0, W.x1, GLIDE(seg(ur, .3, .48)));
      st.dim = seg(ur, .48, .6);
    }
    /* 7 on: v.016 is the source; the sheet carries the ghost until Tuesday */
    if (u(b, 'knows') >= 0) { st.wallX = W.x1; st.dim = 1; }
    var up = u(b, 'pinned'), uf = u(b, 'fix');
    if (up >= 0) {
      st.dim = 1 - seg(up, 0, .1);
      st.marks = { ghost: 1 - seg(up, 0, .1), clash: seg(up, .36, .42) };
    }
    /* 9: v.017 compared in, the duct rerouted, the clash gone */
    if (uf >= 0) {
      st.marks.clash = 1;
      if (uf >= .06 && uf < .32) st.marks.cmp = lerp(250, 1600, GLIDE(seg(uf, .06, .32)));
      if (uf >= .32) st.marks.duct17 = true;
      st.marks.cmpOn = 1 - seg(uf, .55, .65);
    }
    /* 10: the moved wall's sheets, then one sweep: every sheet on site current */
    var uu = u(b, 'siteUp');
    if (uu >= 1) st.sweep = Infinity;   /* after frame 10: the whole site current */
    /* the multiplier, quietly: the sheets the moved wall is on turn current one
       after another, each from where the wall sits on it; then the rest of the
       site, in one soft wave out from C3.1 */
    if (uu >= .36 && uu < 1) {
      st.deps = SC.DEPS.map(function (idx, i) { var a = .4 + i * .035; return { live: GLIDE(seg(uu, a, a + .11)) }; });
      st.spread = GLIDE(seg(uu, .64, .93));
    }
    /* 11: blue spreads through the amber from the site out, past the edge of
       frame 1's view, until no amber is left; then the field holds, live */
    var um = u(b, 'market');
    if (um >= 0) { var m = seg(um, .1, .72); st.wave = m * m * F.waveMax; }
    /* the callout chain: the site, then the sheet, mark where the camera goes */
    var cs = calls(b);
    st.callouts = [cbox(BOX.site, cs.site), cbox(BOX.sheet, cs.sheet)];
    /* no revision clouds: the moved wall carries its +600 mm and its ghost, the duct's fix note 1's check */
    st.clouds = [];
    return st;
  }
  /* what each box frames (world units, with that shape's corner radius) and
     its gap: T1's plot (its corners 900), then the square sheet. The gap
     stops growing at 6 CSS px up close (story-scene.js boxAt) */
  var BOX = { site: { x: -700, y: -700, w: SC.SET.w + 1400, h: SC.SET.h + 1400, ri: 900, pad: 200 },
              sheet: { x: SC.OURS_XY[0], y: SC.OURS_XY[1], w: SC.SHEET.w, h: SC.SHEET.h, ri: 0, pad: 170 } };
  function cbox(B, p) { return { x: B.x, y: B.y, w: B.w, h: B.h, ri: B.ri, pad: B.pad, p: p }; }
  function calls(b) {
    var site = b < BI.sheet ? GLIDE(seg(b, .25, .6)) : 0;
    var sheet = b >= BI.site && b < BI.wall + .3 ? GLIDE(seg(u(b, 'site'), .62, .9)) : 0;   /* on the way up the sweep carries the site; only the site's box returns */
    return { site: site, sheet: sheet };
  }
  /* the drawing's revision, as its title block would carry it */
  function revAt(b) {
    if (b < BI.sheet) return '\u2014';   /* every site, one site: no one drawing yet */
    if (b < BI.record + .6) return 'v.015';   /* v.016 is saved as the history takes it */
    if (b < BI.fix + .32) return 'v.016';
    if (b < BI.siteUp) return 'v.017';
    return 'Current';
  }

  /* --- the caption box: Focus, Scale, and When in the solution act -------- */
  var DAYS = { mon: 'Mon 14 Apr · 09:12 · Office', mon2: 'Mon 14 Apr · 10:30 · Site', tue: 'Tue 15 Apr · 08:42 · Site',
               wed: 'Wed 16 Apr · 11:08 · Site', thu: 'Thu 17 Apr · 10:05 · Office', fri: 'Fri 18 Apr · 16:56 · Office' };
  function extraRow(b, ta) {
    var a = at(b).id;
    if (a === 'record') return ['When', DAYS.mon];
    if (a === 'knows') return ['When', DAYS.mon2];
    if (a === 'pinned' && u(b, 'pinned') > .3) return ['When', ta < 7.9 ? DAYS.tue : DAYS.wed];
    if (a === 'fix') return ['When', ta < 15.2 ? DAYS.thu : DAYS.fri];
    if (a === 'market' && u(b, 'market') > .5) return ['Status', 'Live'];
    return null;
  }

  /* --- overlays: HTML riding the world ------------------------------------ */
  var OVS = [
    { cls: 'st-tag', html: 'Site T1', at: function (cam) { return SC.boxAt(BOX.site, cam.k); }, ax: 'tl',
      vis: function (b) { return seg(calls(b).site, .9, 1); } },
    { cls: 'st-tag', html: 'Sheet C3.1', at: function (cam) { return SC.boxAt(BOX.sheet, cam.k); }, ax: 'tl',
      vis: function (b) { return seg(calls(b).sheet, .9, 1); } },
    { cls: 'st-tag', html: 'Detail 1', at: function () { var T = window.BWTrace, r = SC.CALLOUT_R * .71; return SC.onOurs(T.c[0] - r, T.c[1] - r); }, ax: 'tl',
      vis: function (b) { return seg(b, BI.wall + .1, BI.wall + .18) * (1 - seg(b, BI.wall + .3, BI.wall + .36)); } },
    { cls: 'st-chip st-chip--print', html: '<i></i>Print<span>v.015</span>', at: function () { return SC.onOurs(DIV, 40); },
      ax: 'left', vis: function (b) { return seg(b, BI.sheet + .78, BI.sheet + .9) * (1 - seg(b, BI.wall + .08, BI.wall + .14)); } },
    { cls: 'st-chip st-chip--live', html: '<i></i>Latest<span>v.016</span>', at: function () { return SC.onOurs(DIV, 40); },
      ax: 'right', vis: function (b) { return seg(b, BI.sheet + .82, BI.sheet + .94) * (1 - seg(b, BI.wall + .08, BI.wall + .14)); } },
    /* the promo's own +600 mm (page.js dimTag), the same size at every scale */
    { cls: 'pm--bw st-pmchip st-pmdim', html: '<span class="bw-dim"><span>+600 mm</span></span>', at: function () { return SC.onOurs(DIV, SC.DIM_Y); }, ax: 'tag',
      vis: function (b) {   /* the product's tag: Act 2 only (the drawing's own dimension carries frame 4) */
        var v = 0;
        if (u(b, 'record') >= 0) v = seg(u(b, 'record'), .58, .66);
        if (u(b, 'pinned') >= 0) v *= 1 - seg(u(b, 'pinned'), 0, .06);
        return v;
      } }
  ];

  /* --- the print (frames 5 and 7) ------------------------------------------ */
  /* A print of C3.1 in a 600 x 600 design-px frame over the wall, lying a
     little askew like paper on site; it rises from below the sheet and leaves
     the same way. 5: its QR prints itself. 7: no phone -- the print opens
     itself: scan corners close on the QR and lock, a chip says it's out of
     date, and the story's thin HP-blue divider sweeps from the QR across the
     print, turning it into the live v.016 with the wall moved; the chip rolls
     to say so. The sheets are drawn by the scene (SC.drawSheet). */
  var XG = { print: [70, 140, 460, 325] };
  var XOFF = { y: 600 };                             /* set per layout: how far below it waits */
  function qrBox() {   /* the QR's square on the print: furniture()'s (STRIP_X + 40, 1160, 300) on a 3000 x 2120 sheet */
    var P = XG.print, k = P[2] / SC.SHEET.w;
    return [(SC.STRIP_X + 40) * k, 1160 * k, 300 * k];
  }
  var P_EXP = {
    cls: 'pm--bw st-exp', stages: [], captions: [], stageW: { d: 600, m: 600 },
    description: 'A print of T1 C3.1, Level 1, version 015, carries a QR code. On site it is scanned: it is out of date, the latest is version 016, and the print turns into it, with the west wall moved 600 mm.',
    rail: function () { return ''; },
    markup: function () {
      var P = XG.print, q = qrBox(), m = 7, W = P[2];
      return { stage:
        '<div class="st-print" data-a="paper" style="' + E.at(P[0], P[1], P[2], P[3]) + '">' +
          '<div class="st-print__sheet">' +
            '<canvas data-a="pc0"></canvas>' +
            '<span class="st-print__qr" data-a="pqr" style="' + E.at(q[0], q[1], q[2], q[2]) + '"><canvas data-a="pqc"></canvas></span>' +
            '<i class="st-print__brk" data-a="brk" style="' + E.at(q[0] - m, q[1] - m, q[2] + 2 * m, q[2] + 2 * m) + '"><b></b><b></b><b></b><b></b></i>' +
            '<div class="st-print__win" data-a="pwin"><div class="st-print__in" data-a="pin"><canvas data-a="pc1"></canvas></div><i class="st-print__div"></i></div>' +
          '</div>' +
          '<span class="bw-glass st-print__chip" data-a="chip" style="top:' + E.U(P[3] + 14) + '">' +
            '<span class="st-print__row" data-a="ca"><i class="st-print__dot"></i>Printed v.015 \u00b7 Latest v.016</span>' +
            '<span class="st-print__row" data-a="cb"><i class="st-print__dot st-print__dot--live"></i>Now on v.016 \u00b7 West wall moved 600&nbsp;mm</span>' +
          '</span>' +
        '</div>', float: '' };
    },
    choreography: function (q) {
      var T = [], W = XG.print[2] + 4;
      function tr(n, keys) { var el = q(n); if (el) T.push(new E.Track(el, keys)); }
      /* 5: in, and its QR prints itself; 6: out (the office); 7: back, and it opens */
      tr('paper', [[0, { o: 1, y: XOFF.y }], [.2, { y: XOFF.y }], [1.0, { y: 0 }, ENTER], [1.9, { y: 0 }], [2.4, { y: XOFF.y }, EXIT],
                   [2.7, { y: XOFF.y }], [3.5, { y: 0 }, ENTER], [7.4, { y: 0 }], [7.9, { y: XOFF.y }, EXIT]]);
      tr('pqr', [[0, { cp: 0 }], [1.1, { cp: 0 }], [1.7, { cp: 1 }, TRAVEL]]);
      tr('brk', [[0, { o: 0, s: 1.35 }], [3.9, { o: 0, s: 1.35 }], [3.95, { o: 1 }, LIN], [4.3, { s: 1 }, TRAVEL]]);   /* the scan locks on; the sweep covers it */
      tr('chip', [[0, { o: 0, y: 10 }], [4.4, { o: 0, y: 10 }], [4.4 + D_IN, { o: 1, y: 0 }]]);
      tr('pwin', [[0, { x: W }], [4.95, { x: W }], [6.25, { x: 0 }, TRAVEL]]);
      tr('pin', [[0, { x: -W }], [4.95, { x: -W }], [6.25, { x: 0 }, TRAVEL]]);
      tr('ca', [[0, { y: 0 }], [6.3, { y: 0 }], [6.6, { y: -32 }, TRAVEL]]);
      tr('cb', [[0, { y: 32 }], [6.3, { y: 32 }], [6.6, { y: 0 }, TRAVEL]]);
      return { tracks: T, switches: [0] };
    }
  };
  /* the print's sheets, drawn once the frame is built (and again once the face is in) */
  function printArt() {
    if (!xf) return;
    var P = XG.print, u = G.xf.u, d = Math.min(2, window.devicePixelRatio || 1), el = xf.el;
    var w = Math.round(P[2] * u * d), h = Math.round(P[3] * u * d), q = qrBox();
    [['pc0', false, { rev: 'v.015' }], ['pc1', true, { rev: 'v.016', moved: true }]].forEach(function (c) {
      var cv = el.querySelector('[data-a="' + c[0] + '"]'); if (!cv) return;
      cv.width = w; cv.height = h; SC.drawSheet(cv, 'ours', c[1], c[2]);
    });
    var qc = el.querySelector('[data-a="pqc"]');
    if (qc) { qc.width = qc.height = Math.round(q[2] * u * d); SC.drawQR(qc, '#16141D'); }
  }
  function expT(b) {
    var us = u(b, 'stays'), ur = u(b, 'record'), uk = u(b, 'knows');
    if (us < 0 || uk > 1) return null;
    if (ur < 0) return 1.8 * seg(us, .1, .75);
    if (uk < 0) return 1.8 + .7 * seg(ur, 0, .14);
    return 2.5 + 5.6 * seg(uk, .03, .97);
  }

  /* --- the act's cards (frames 6, 8, 9): history, share, photo, task, the
     printed markup, note 1, v.017, the report -------------------------------- */
  /* One frame over the whole sheet view, its design px = V's width / 600;
     positions come from the world through the act's still camera. */
  var AG = null;                                     /* set per layout */
  function chip17() {
    return '<div class="bw-glass bw-cmpc" data-a="c17" style="' + E.at(AG.c17[0], AG.c17[1]) + '">' +
      '<span class="bw-cmpc__k"><i class="bw-dot bw-dot--rem"></i><span class="num">v.016</span></span>' +
      '<span class="bw-cmpc__k"><i class="bw-dot bw-dot--add"></i><span class="num">v.017</span> · Duct rerouted · EM</span></div>';
  }
  var REP = [['Outdated prints caught', '1'], ['Clash', 'found Tue, fixed Thu'], ['Markups from paper', '1'], ['Site photos', '1'], ['Versions', 'v.016, v.017']];
  function report() {
    var r = AG.rep;
    return '<div class="bw-glass bw-rep" data-a="rep" style="' + E.at(r[0], r[1], r[2]) + '">' +
      '<div class="bw-rep__h"><div><div class="bw-rep__t">Weekly report</div><div class="bw-rep__s">Level 1 · <span class="num">14–18 Apr</span></div></div>' +
      '<span class="bw-rep__pdf">PDF</span></div>' +
      REP.map(function (x, i) { return '<div class="bw-rrow" data-a="rr' + i + '"><span>' + x[0] + '</span><span class="num">' + x[1] + '</span></div>'; }).join('') +
      '<div class="bw-rto"><span>To</span><span class="bw-rto__av"><b data-a="ra0">DF</b><b data-a="ra1">KE</b><b data-a="ra2">ND</b></span><span>Level 1 contractors</span></div>' +
      '<div class="st-rep__st" data-a="rst">' + PR.parts.ic('check') + 'Scheduled · <span class="num">Fri 17:00</span></div></div>';
  }
  /* Monday's share: who, what they can do, a tap, and the sheet on its way to site */
  function share2() {
    var h = AG.hist, ic = PR.parts.ic;
    return '<div class="bw-glass sa-share" data-a="shr" style="' + E.at(h[0], 330, h[2]) + '">' +
      '<div class="sa-share__h"><span>Share</span><span class="sa-share__d"><span class="num">v.016</span> \u00b7 T1 C3.1 \u2013 Level 1</span></div>' +
      '<div class="sa-share__r"><span class="sa-share__k">To</span><span class="sa-share__to" data-a="shrTo"><span class="bw-av">JW</span>John Williams<span class="sa-share__s">Site</span></span></div>' +
      '<div class="sa-share__r"><span class="sa-share__k">Can</span><span class="stack sa-share__roll"><span data-a="shrP0">view</span><span data-a="shrP1">mark up</span></span></div>' +
      '<div class="sa-share__btn" data-a="shrBtn"><span class="stack"><span class="sa-share__b0" data-a="shrB0">' + ic('send') + 'Share</span>' +
        '<span class="sa-share__b1" data-a="shrB1">' + ic('check') + 'Shared \u00b7 <span class="num">09:13</span></span></span></div></div>' +
      '<div class="sa-thumb" data-a="shrThumb"><i></i><b></b></div>';
  }
  /* leaders: a thin line from a card to the spot it's about, drawn on. A
     target with no y (a wall, which runs the height of the view) is met
     level with the card: one straight line, the dot on the wall */
  function leaders(names) {
    return '<svg class="sa-leads" viewBox="0 0 600 ' + AG.H.toFixed(1) + '" style="width:' + E.U(600) + ';height:' + E.U(AG.H) + '" aria-hidden="true">' +
      names.map(function (n) { return '<path data-a="L' + n + '" pathLength="1" d="M0 0"/><circle data-a="D' + n + '" r="2.4" cx="0" cy="0"/>'; }).join('') + '</svg>';
  }
  function leaderFor(q, rect, tr) {
    return function (n, card, target, t0, t1) {
      var r = rect(q(card)), right = target[0] > r.x + r.w / 2;
      var x0 = right ? r.x + r.w : r.x, y0 = r.y + Math.min(r.h / 2, 24), sh = right ? x0 + 14 : x0 - 14;
      if (target[1] == null) target = [target[0], y0];
      q('L' + n).setAttribute('d', 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + (target[1] === y0 ? '' : 'H' + sh.toFixed(1)) + 'L' + target[0].toFixed(1) + ' ' + target[1].toFixed(1));
      var d = q('D' + n); d.setAttribute('cx', target[0].toFixed(1)); d.setAttribute('cy', target[1].toFixed(1));
      /* hidden until it starts to draw: a 0-length dash can still leave a tick */
      tr('L' + n, [[0, { dp: 0, o: 0 }], [t0, { dp: 0, o: 0 }], [t0 + .01, { o: 1 }, LIN], [t0 + .4, { dp: 1 }, TRAVEL], [t1, { o: 1 }], [t1 + .25, { o: 0 }, EXIT]]);
      tr('D' + n, [[0, { o: 0 }], [t0 + .35, { o: 0 }], [t0 + .45, { o: 1 }], [t1, { o: 1 }], [t1 + .25, { o: 0 }]]);
    };
  }
  function cardMotion(q, rect, tr) {
    return {
      bloom: function (t0) { return [[0, { o: 0, s: .94 }], [t0, { o: 0, s: .94 }], [t0 + D_IN, { o: 1, s: 1 }]]; },
      dissolve: function (t0) { return [[t0, { o: 1, s: 1 }], [t0 + .25, { o: 0, s: .98 }, EXIT]]; },
      origin: function (el, p) { var r = rect(el); el.style.transformOrigin = E.U(p[0] - r.x) + ' ' + E.U(p[1] - r.y); }
    };
  }

  /* Monday (frame 6): the history and the share, on their own clock */
  var P_MON = {
    cls: 'pm--bw st-act', stages: [], captions: [], stageW: { d: 600, m: 600 },
    description: 'Monday: Elena moves the west wall 600 mm and version 016 is saved with who changed it; then she shares it with John Williams on site, who can mark it up.',
    rail: function () { return ''; },
    markup: function () { return { stage: leaders(['hist']) + PR.parts.history(AG) + share2() + PR.parts.tap(), float: '' }; },
    choreography: function (q, rect) {
      var T = [];
      function tr(n, keys) { var el = q(n); if (el) T.push(new E.Track(el, keys)); }
      var M = cardMotion(q, rect, tr), leader = leaderFor(q, rect, tr), OUT = 5.05;
      /* the wall has moved (the canvas); now it's saved: the history opens
         on v.015, and v.016 slides in on top of it */
      M.origin(q('hist'), [AG.hist[0], AG.hist[1] + 24]);
      var R0 = rect(q('hr0'));
      tr('hist', M.bloom(2.6).concat(M.dissolve(OUT)));
      leader('hist', 'hist', [AG.wm[0], null], 2.45, OUT);
      tr('hr1', [[0, { o: 1, y: -R0.h }], [2.95, { y: -R0.h }], [3.35, { y: 0 }, TRAVEL]]);
      tr('hr0', [[0, { o: 0, y: -10 }], [3.0, { o: 0, y: -10 }], [3.4, { o: 1, y: 0 }, TRAVEL]]);
      /* and shared to site: John, what he can do, a tap, and it's on its way */
      var hr = rect(q('hist')), shr = q('shr');
      shr.style.top = E.U(hr.y + hr.h + 12);
      M.origin(shr, [AG.hist[0] + 24, hr.y + hr.h]);
      tr('shr', M.bloom(3.45).concat(M.dissolve(OUT + .05)));
      tr('shrTo', [[0, { o: 0, x: -14 }], [3.6, { o: 0, x: -14 }], [3.95, { o: 1, x: 0 }, TRAVEL]]);
      tr('shrP0', [[0, { o: 1, y: 0 }], [4.0, { o: 1, y: 0 }], [4.25, { o: 0, y: -12 }, TRAVEL]]);
      tr('shrP1', [[0, { o: 0, y: 12 }], [4.0, { o: 0, y: 12 }], [4.25, { o: 1, y: 0 }, TRAVEL]]);
      var bt = rect(q('shrBtn')), bc = [bt.x + bt.w / 2, bt.y + bt.h / 2];
      tr('tap', [[0, { o: 0, s: .6, x: bc[0], y: bc[1] }], [4.39, { o: 0, s: .6 }], [4.47, { o: .6, s: 1 }, LIN], [4.8, { o: 0, s: 1.5, x: bc[0], y: bc[1] }, TRAVEL]]);
      tr('shrBtn', [[0, { s: 1 }], [4.42, { s: 1 }], [4.5, { s: .96 }, TRAVEL], [4.6, { s: 1 }, TRAVEL]]);
      tr('shrB0', [[0, { o: 1, y: 0 }], [4.55, { o: 1, y: 0 }], [4.8, { o: 0, y: -12 }, TRAVEL]]);
      tr('shrB1', [[0, { o: 0, y: 12 }], [4.55, { o: 0, y: 12 }], [4.8, { o: 1, y: 0 }, TRAVEL]]);
      /* a copy of the sheet leaves for site, out past the drawing's edge */
      tr('shrThumb', [[0, { o: 0, x: bc[0] - 20, y: bc[1] - 14, s: .8 }], [4.6, { o: 0, s: .8 }], [4.66, { o: 1 }, LIN], [4.75, { s: 1 }, ENTER],
                      [5.25, { x: 600 + 60, y: bc[1] - 60 }, EXIT]]);
      return { tracks: T, switches: [0] };
    }
  };
  function monT(b) {
    var ur = u(b, 'record'), uk = u(b, 'knows');
    if (ur < 0 || uk > .12) return null;
    if (uk < 0) return 4.9 * seg(ur, .05, .96);
    return 4.9 + .55 * seg(uk, 0, .1);   /* the sheet on its way; Monday's cards step aside */
  }
  var P_ACT = {
    cls: 'pm--bw st-act', stages: [], captions: [], stageW: { d: 600, m: 600 },
    description: 'Tuesday: John pins a photo of the duct clash, with a task for Elena. Wednesday: his pen markup is scanned back and becomes note 1. Thursday: version 017 reroutes the duct and note 1 closes. Friday: the weekly report.',
    rail: function () { return ''; },
    markup: function () {
      var P = PR.parts;
      return { stage: P.bubble(AG) + P.task(AG) + P.pin() + P.keynote() + P.notes(AG) + chip17() + report() +
        P.paper(AG) + P.mark(), float: '' };
    },
    choreography: function (q, rect) {
      var T = [], K = PR.KN_OFF, B = PR.BADGE, X = AG.x;
      function tr(n, keys) { var el = q(n); if (el) T.push(new E.Track(el, keys)); }
      function bloom(t0) { return [[0, { o: 0, s: .94 }], [t0, { o: 0, s: .94 }], [t0 + D_IN, { o: 1, s: 1 }]]; }
      function dissolve(t0) { return [[t0, { o: 1, s: 1 }], [t0 + .25, { o: 0, s: .98 }, EXIT]]; }
      function rise(t0) { return [[0, { o: 0, y: 8 }], [t0, { o: 0, y: 8 }], [t0 + D_IN, { o: 1, y: 0 }]]; }
      function origin(el, p) { var r = rect(el); el.style.transformOrigin = E.U(p[0] - r.x) + ' ' + E.U(p[1] - r.y); }
      var END = 19.6;   /* no leaders: the cards are the pin's task, open */
      /* 8, Tuesday: John's pin where wall meets duct, his photo, a task for Elena */
      tr('pin', [[0, { o: 0, s: .6, x: X[0], y: X[1] }], [5.0, { o: 0, s: .6 }], [5.1, { o: 1 }, LIN], [5.45, { s: 1 }, SETTLE]].concat(dissolve(END)));
      origin(q('bub'), [AG.bub[0] + AG.bub[2], AG.bub[1] + 24]);
      tr('bub', bloom(5.55).concat(dissolve(7.6)));
      origin(q('task'), [AG.task[0] + AG.task[2], AG.task[1] + 24]);
      tr('task', bloom(6.15).concat(dissolve(7.65)));
      tr('asg0', [[0, { o: 1, y: 0 }], [6.6, { o: 1, y: 0 }], [6.8, { o: 0, y: -8 }, TRAVEL]]);
      tr('asg1', [[0, { o: 0, y: 8 }], [6.6, { o: 0, y: 8 }], [6.8, { o: 1, y: 0 }, TRAVEL]]);
      tr('asgav', [[0, { s: .5 }], [6.65, { s: .5 }], [7.0, { s: 1 }, SETTLE]]);
      tr('notif', [[0, { o: 0, x: -4 }], [6.9, { o: 0, x: -4 }], [6.9 + D_IN, { o: 1, x: 0 }]]);
      tr('st0', [[0, { o: 1, y: 0 }], [7.1, { o: 1, y: 0 }], [7.3, { o: 0, y: -10 }, TRAVEL]]);
      tr('st1', [[0, { o: 0, y: 10 }], [7.1, { o: 0, y: 10 }], [7.3, { o: 1, y: 0 }, TRAVEL]]);
      tr('tb', [[0, { o: 0, s: .4, x: X[0] + B[0], y: X[1] + B[1] }], [7.8, { o: 0, s: .4 }], [7.9, { o: 1 }, LIN], [8.15, { s: 1 }, SETTLE]].concat(dissolve(END)));
      /* Wednesday: the pen markup on a printout, scanned on the DesignJet, lands as note 1 */
      var prt = rect(q('pscan').parentNode), PL = PR.PLAN, CR = PR.CROSS;
      var bw = prt.w * 3.2, bh = bw * PL.h / PL.w, bx = (prt.w - bw) * .42, by = (prt.h - bh) * .44;
      ['pw0', 'pw1'].forEach(function (k) { var e = q(k); e.style.left = E.U(bx); e.style.top = E.U(by); e.style.width = E.U(bw); e.style.height = E.U(bh); });
      var cx = bx + CR[0] / PL.w * bw, cy = by + CR[1] / PL.h * bh;
      var sk = Math.min(prt.w / 228, prt.h / 300), skx = (cx - (prt.w - 228 * sk) / 2) / sk, sky = (cy - (prt.h - 300 * sk) / 2) / sk;
      ['skg', 'vkg'].forEach(function (k) { q(k).setAttribute('transform', 'translate(' + (skx - 112).toFixed(1) + ' ' + (sky - 154).toFixed(1) + ')'); });
      var off = AG.H - AG.paper[1] + 40;
      tr('paper', [[0, { o: 1, y: off }], [8.0, { y: off }], [8.6, { y: 0 }, ENTER], [11.0, { y: 0 }], [11.45, { y: off }, EXIT]]);
      tr('sk0', [[0, { dp: 0 }], [8.7, { dp: 0 }], [9.25, { dp: 1 }, TRAVEL]]);
      /* the scan: the story's divider moves down the print, and behind it the
         print becomes the live drawing, John's markup on it */
      tr('pscan', [[0, { o: 0, y: 0 }], [9.3, { o: 0, y: 0 }], [9.32, { o: 1 }, LIN], [10.0, { y: prt.h }, TRAVEL], [10.02, { o: 0 }, LIN]]);
      tr('pvec', [[0, { cp: 0 }], [9.32, { cp: 0 }], [10.0, { cp: 1 }, TRAVEL]]);
      q('pc1').innerHTML = PR.parts.ic('scan') + 'Scanned back \u00b7 1 markup';
      T.push(new E.Track(q('pc1').closest('.bw-pchip'), [[0, { o: 0, y: 6 }], [9.6, { o: 0, y: 6 }], [9.6 + D_IN, { o: 1, y: 0 }]]));   /* the chip comes with its words */
      tr('pc2', [[0, { o: 0 }]]);
      tr('pdiv', [[0, { o: 0 }]]);
      var va = rect(q('pvloop')), c0 = [va.x + va.w / 2, va.y + va.h / 2], KN = [X[0] + K[0], X[1] + K[1]], loopW = 64 * 80 / 88;
      tr('vkg', [[0, { o: 1 }], [10.1, { o: 1 }], [10.11, { o: 0 }, LIN]]);   /* the markup leaves the paper for the drawing */
      tr('mk', [[0, { o: 0, x: c0[0], y: c0[1], s: va.w / loopW }], [10.1, { o: 0 }], [10.11, { o: 1 }, LIN], [10.55, { o: 1 }],
                [10.7, { x: KN[0], y: KN[1], s: PR.KN_D / loopW, o: 0 }, TRAVEL]]);
      /* the note and v.017's key sit beside the pin: the note's 1 level with
         the drawing's, the key under it and as wide */
      var nt = q('notes'), nr = rect(nt), kr = rect(nt.querySelector('.bw-kn--s')), ny = KN[1] - (kr.y + kr.h / 2 - nr.y), ck = q('c17');
      nt.style.top = E.U(ny); ck.style.top = E.U(ny + nr.h + 8); ck.style.width = E.U(nr.w);
      tr('kn', [[0, { o: 0, s: .6, x: KN[0], y: KN[1] }], [10.55, { o: 0, s: .6 }], [10.65, { o: 1 }, LIN], [10.95, { s: 1 }, SETTLE]].concat(dissolve(END)));
      tr('notes', bloom(10.95).concat(dissolve(END)));
      tr('nrow', [[0, { o: 0, y: 6 }], [11.05, { o: 0, y: 6 }], [11.05 + D_IN, { o: 1, y: 0 }]]);
      /* 9, Thursday: v.017 (the canvas compares it in); note 1 and the task close */
      tr('c17', bloom(13.35).concat(dissolve(END)));
      tr('knok', [[0, { o: 0 }], [13.9, { o: 0 }], [14.15, { o: 1 }]]);
      tr('nkok', [[0, { o: 0 }], [13.9, { o: 0 }], [14.15, { o: 1 }]]);
      tr('nok', [[0, { o: 0, x: -4 }], [13.95, { o: 0, x: -4 }], [13.95 + D_IN, { o: 1, x: 0 }]]);
      tr('tbok', [[0, { o: 0 }], [13.9, { o: 0 }], [14.1, { o: 1 }]]);
      /* Friday: the report, from the drawing, scheduled */
      origin(q('rep'), [AG.rep[0] + AG.rep[2] / 2, AG.rep[1] + 40]);
      tr('rep', bloom(15.4).concat(dissolve(END)));
      for (var i = 0; i < REP.length; i++) tr('rr' + i, [[0, { o: 0, y: 6 }], [15.6 + i * .1, { o: 0, y: 6 }], [15.6 + i * .1 + D_IN, { o: 1, y: 0 }]]);
      for (i = 0; i < 3; i++) tr('ra' + i, [[0, { o: 0, s: .5 }], [16.3 + i * .08, { o: 0, s: .5 }], [16.4 + i * .08, { o: 1 }, LIN], [16.7 + i * .08, { s: 1 }, SETTLE]]);
      tr('rst', [[0, { o: 0, x: -6 }], [16.9, { o: 0, x: -6 }], [16.9 + D_IN, { o: 1, x: 0 }]]);
      return { tracks: T, switches: [0] };
    }
  };
  function actT(b) {
    var up = u(b, 'pinned'), uf = u(b, 'fix'), uu = u(b, 'siteUp');
    if (up < 0 || uu > .07) return null;
    if (uf < 0) return 4 + 8 * seg(up, .3, .97);
    if (uu < 0) return 12 + 7.6 * seg(uf, .02, .95);
    return 19.6 + .4 * seg(uu, 0, .06);
  }

  /* --- the stage -------------------------------------------------------- */
  var G = null, R = null, els = null, raf = 0, lastB = -1, built = false, xf = null, af = null, mf = null;
  var ZONES_X = 8, ZONES_Y = 6;

  function plainMode() {
    var m = window.matchMedia;
    return /[?&]stage=plain/.test(location.search) || !window.CanvasRenderingContext2D ||
      m('(prefers-reduced-motion: reduce)').matches || m('(max-width: 767px), (orientation: portrait) and (max-width: 1023px)').matches;
  }

  function geometry() {
    var W = document.documentElement.clientWidth, H = Math.max(640, window.innerHeight);
    /* the words share their left edge with the text (.study: 1280 wide, centred) */
    var gut = Math.round(W * .05), wx = Math.round(Math.max(0, (W - 1280) / 2) + gut), wordsW = Math.round(Math.min(W * .34, 500)), M = 18;
    var fx = wx + wordsW + 64, fy = Math.round(Math.max(24, H * .05)), fw = W - fx - gut, fh = H - 2 * fy;
    var V = [fx + M, fy + M, fw - 2 * M, fh - 2 * M], Vw = V[2], Vh = V[3];
    var F = SC.framings(Vw, Vh);
    F.field = { cx: SC.SET.w / 2, cy: SC.SET.h / 2, k: SC.kAt(FIELD_R) };
    F.field0 = { cx: F.field.cx, cy: F.field.cy, k: F.field.k / 1.3 };
    F.waveMax = Math.hypot(Vw, Vh) / 2 / F.field.k + Math.hypot(SC.PITCH.x, SC.PITCH.y);   /* every set frame 1's view touches */
    /* the print and phone's frame */
    var xs = Math.min(Vw, Vh) * .94, xu = xs / 600, xl = (Vw - xs) / 2, xt = (Vh - xs) / 2;
    return { W: W, SH: H, gut: gut, wx: wx, wordsW: wordsW, M: M, frame: [fx, fy, fw, fh], V: V, F: F, xf: { u: xu, l: xl, t: xt } };
  }
  /* the act's card layout, design px of a 600-wide frame over V */
  function actGeo() {
    var Vw = G.V[2], Vh = G.V[3], du = Vw / 600, H = Vh / du;
    function toD(F, px, py) { var w = SC.onOurs(px, py); return [((w[0] - F.cx) * F.k + Vw / 2) / du, ((w[1] - F.cy) * F.k + Vh / 2) / du]; }
    var x = toD(G.F.close, PR.CROSS[0], PR.CROSS[1]);            /* where the moved wall crosses the duct, at 1:50 */
    var wm = toD(G.F.wall, SC.WALL.x1, 640);                      /* the moved wall, at 1:10 */
    var riser = toD(G.F.close, 1075, 805);                        /* v.017's duct, rising east of the wall */
    var gridC = toD(G.F.close, SC.WALL.x0, 780);                  /* grid C's bubble, west of the pin (11 CSS px round) */
    var col = Math.max(190, Math.min(250, x[0] - 96)), right = Math.min(600 - 214, x[0] + 30), hx = Math.max(wm[0] + 92, 348);
    return {
      du: du, H: H, x: x, wm: wm, riser: riser, m: false,
      /* frame 6, at 1:10: to the right of the moved wall and its cloud */
      hist: [hx, 150, 600 - hx - 16], share: { left: hx, top: 318 },
      /* frames 8 and 9, at 1:50: the cards in the empty room west of the wall, the print and the report east of it */
      bub: [28, Math.max(24, x[1] - 262), col], task: [28, x[1] + 46, col + 14],
      /* 9: the note beside the pin (its top set in P_ACT), clear of grid C's bubble; v.017's key under it */
      notes: [28, 28, Math.min(col + 20, gridC[0] - 11 / du - 12 - 28)], c17: [28, 120],
      paper: [right + 8, 30, 600 - right - 26, 372],
      rep: [right + 10, Math.max(16, Math.min(28, x[1] - 44 - 300)), 600 - right - 26]   /* above the pin at every size */
    };
  }

  function px(n) { return Math.round(n) + 'px'; }
  function place(el, r) { el.style.left = px(r[0]); el.style.top = px(r[1]); el.style.width = px(r[2]); el.style.height = px(r[3]); }

  /* the story: three paragraphs, one per act, each beat a span continuing
     the line where the last one ended; the kick arrives with the first word */
  function tellHTML() {
    var acts = [];
    BEATS.forEach(function (bt, k) {
      var a = spoken(bt.tell, PACE, 0, rng(k + 7));
      SAY[k] = a.last + 220;
      (acts[bt.act] = acts[bt.act] || []).push('<span class="st-beat">' + a.html + '</span>');
    });
    return '<p class="st-kick"><span class="st-w" style="--d:0ms">' + BEATS[0].kick + '</span></p>' +
      acts.map(function (a) { return '<p class="st-p">' + a.join(' ') + '</p>'; }).join('');
  }

  function build() {
    run.innerHTML =
      '<div class="st-stage">' +
        '<div class="st-frame"></div><div class="st-zones"></div>' +
        '<div class="st-words"><div class="st-win"><div class="st-col">' +
          tellHTML() +
        '</div></div></div>' +
        '<div class="st-v"><canvas class="st-cv"></canvas><div class="st-ov"></div>' +
          '<div class="st-mf"></div><div class="st-af"></div><div class="st-xf"></div>' +
          '<div class="st-tb">' +
            '<div class="st-tb__row"><div class="st-tb__c"><span class="st-tb__k">Focus</span><span class="st-roll" data-roll="title"></span></div></div>' +
            '<div class="st-tb__row"><div class="st-tb__c"><span class="st-tb__k">Scale</span><span class="st-tb__v"><span class="st-roll" data-roll="scale"></span><span class="st-bar"><i></i><b></b></span></span></div>' +
              '<div class="st-tb__c st-tb__c--rev"><span class="st-tb__k">Rev</span><span class="st-roll" data-roll="rev"></span></div></div>' +
            '<div class="st-tb__row st-tb__r--x"><div class="st-tb__c"><span class="st-tb__k" data-x="k"></span><span class="st-roll" data-roll="x"></span></div></div>' +
          '</div>' +
        '</div>' +
      '</div>';
    var st = run.firstChild;
    els = {
      stage: st, frame: st.querySelector('.st-frame'), zones: st.querySelector('.st-zones'),
      words: st.querySelector('.st-words'), win: st.querySelector('.st-win'), col: st.querySelector('.st-col'),
      slots: Array.prototype.slice.call(st.querySelectorAll('.st-beat')), kick: st.querySelector('.st-kick'),
      v: st.querySelector('.st-v'), cv: st.querySelector('.st-cv'), ov: st.querySelector('.st-ov'),
      mf: st.querySelector('.st-mf'), af: st.querySelector('.st-af'), xf: st.querySelector('.st-xf'), tb: st.querySelector('.st-tb'),
      title: st.querySelector('[data-roll="title"]'), scale: st.querySelector('[data-roll="scale"]'), rev: st.querySelector('[data-roll="rev"]'),
      xk: st.querySelector('[data-x="k"]'), xv: st.querySelector('[data-roll="x"]'),
      barI: st.querySelector('.st-bar i'), barB: st.querySelector('.st-bar b')
    };
    els.ovs = OVS.map(function (o) {
      var e = document.createElement('div'); e.className = 'st-o ' + o.cls; e.innerHTML = o.html; els.ov.appendChild(e); return e;
    });
    R = new SC.Renderer(els.cv);
    built = true;
    layout();
    SC.whenReady(function () { drawn = true; lastB = -1; frame(); introStart(); });
  }

  function destroy() { run.innerHTML = ''; run.style.height = ''; close.style.marginTop = ''; built = false; els = null; R = null; xf = af = mf = null; cur = -1; said = []; drawn = false; }

  /* the two engine frames are rebuilt with the layout: their size is the layout's */
  function frames() {
    var X = G.xf;
    els.xf.innerHTML = ''; els.af.innerHTML = '';
    place(els.xf, [X.l, X.t, 600 * X.u, 600 * X.u]);
    XOFF.y = (G.V[3] - X.t) / X.u - XG.print[1] + 40;
    xf = E.create(P_EXP, false);
    els.xf.appendChild(xf.el); xf.init();
    printArt(); if (document.fonts) document.fonts.ready.then(printArt);
    AG = actGeo();
    [els.af, els.mf].forEach(function (h) { h.innerHTML = ''; place(h, [0, 0, G.V[2], G.V[3]]); h.style.setProperty('--ah', AG.H.toFixed(2)); });
    mf = E.create(P_MON, false);
    els.mf.appendChild(mf.el); mf.init();
    af = E.create(P_ACT, false);
    els.af.appendChild(af.el); af.init();
    els.ovs.forEach(function (e) { if (e.classList.contains('pm--bw')) e.style.setProperty('--u', AG.du + 'px'); });
  }

  /* the narrator's state: the latest beat, which have been said, where each one's last line ends */
  var cur = -1, said = [], BOT = [], snapNext = false, unsnap = 0, drawn = false;   /* drawn: it speaks once the drawing is there */
  function speaking(s, j, now) { return s.classList.contains('is-on') && +s.getAttribute('data-t0') + SAY[j] > now; }
  /* the story starts just under the window's soft top edge and grows down; the
     column slides up only as far as the latest beat's last line needs to clear the floor */
  function scroll() {
    var c = Math.max(cur, 0), H = G.frame[3];
    var y = Math.min(START * H, FLOOR * H - BOT[c]);
    els.col.style.transform = 'translate3d(0,' + Math.round(y) + 'px,0)';
  }
  /* is-snap (all the words) and is-now (one message): no transitions until two
     frames from now, so a jump (goTo, a resize) or a message passed over lands
     at once, and later changes move again */
  function soon() {
    if (unsnap) cancelAnimationFrame(unsnap);
    unsnap = requestAnimationFrame(function () {
      unsnap = requestAnimationFrame(function () {
        unsnap = 0; if (!els) return;
        els.words.classList.remove('is-snap', 'is-still');
        Array.prototype.forEach.call(els.words.querySelectorAll('.is-now'), function (s) { s.classList.remove('is-now'); });
      });
    });
  }
  function snap() { els.words.classList.add('is-snap'); soon(); }
  function speak(k, jump) {
    var prev = cur, now = performance.now(), lead = prev < 0 ? FIRST : LEAD;
    cur = k;
    if (jump) snap();
    els.slots.forEach(function (s, j) {
      var on = j <= k, was = s.classList.contains('is-on'), fast = j < k && (!was || speaking(s, j, now));
      (j ? [s] : [s, els.kick]).forEach(function (e) {   /* the kick goes with the first beat */
        if (fast) { e.classList.add('is-now'); soon(); }   /* passed over, or still arriving when the next starts: said at once */
        if (j === k && !was) {
          e.classList.toggle('is-again', !!said[k]);   /* said before: back in one move, not word by word */
          e.style.setProperty('--lead', lead + 'ms');
        }
        e.classList.toggle('is-past', j < k);
        e.classList.toggle('is-on', on);
      });
      if (j === k && !was) s.setAttribute('data-t0', String(now + lead));
      if (on) said[j] = true;
    });
    scroll();
  }
  function narrate(b) {
    if (!drawn) return;
    var t = 0, jump = snapNext;
    snapNext = false;
    for (var k = 1; k < TRIG.length; k++) if (b >= TRIG[k]) t = k;
    if (cur > 0 && t === cur - 1 && b >= TRIG[cur] - HYS) t = cur;
    if (t !== cur) speak(t, jump);
    else if (jump) snap();
  }

  var runTop = 0, runH = 0;
  function layout() {
    G = geometry();
    var st = els.stage;
    st.style.height = px(G.SH);
    run.style.height = px(W_ALL * SCREENS_PER_BEAT * G.SH);
    close.style.marginTop = px(-CODA_TRAVEL * G.SH);
    place(els.frame, G.frame);
    place(els.v, G.V);
    zones();
    /* words: the window is the frame's height; the whole reply is laid out from
       the start (its words there but unseen), so every paragraph's place is
       known before it's said and nothing reflows as it arrives */
    place(els.words, [G.wx, G.frame[1], G.wordsW, G.frame[3]]);
    var top = els.col.getBoundingClientRect().top;
    BOT = els.slots.map(function (s) { var r = s.getClientRects(); return r[r.length - 1].bottom - top; });
    els.words.classList.add('is-still'); soon();   /* a resize: the column lands where it now belongs; words keep arriving */
    scroll();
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

  function levelName(k, F) {
    if (k < Math.sqrt(F.field.k * F.set.k)) return 'Every site';
    if (k < Math.sqrt(F.set.k * F.sheet.k)) return 'One site';
    if (k < Math.sqrt(F.sheet.k * F.close.k)) return 'T1 C3.1 – Level 1';
    if (k < Math.sqrt(F.close.k * F.wall.k)) return 'Level 1 · West wall';   /* about 1:50, Act 2's view */
    return 'Detail 1 · West wall';
  }
  function show(el, on) { var v = on ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; }

  var lastK = 0;
  function render(b) {
    var F = G.F, cam = camAt(b, F), st = stateAt(b, F), Vw = G.V[2], Vh = G.V[3];
    /* the frames first: seeking reads their layout */
    var te = expT(b), ta = actT(b), tm = monT(b);
    show(els.xf, te != null && te > .15 && te < 7.95 && !(te > 2.42 && te < 2.68));
    if (te != null) xf.seek(te);
    show(els.mf, tm != null);
    if (tm != null) mf.seek(tm);
    show(els.af, ta != null);
    if (ta != null) af.seek(ta);
    R.draw(cam, st);
    /* overlays */
    OVS.forEach(function (o, n) {
      var e = els.ovs[n], v = o.vis(b);
      if (v <= 0) { show(e, false); return; }
      var w = o.at(cam), x = (w[0] - cam.cx) * cam.k + Vw / 2, y = (w[1] - cam.cy) * cam.k + Vh / 2;
      var tx = o.ax === 'left' ? 'translate(-100%,-50%) translateX(-12px)' : o.ax === 'right' ? 'translate(0,-50%) translateX(12px)' : o.ax === 'tl' ? 'translate(0,-100%) translateY(-6px)' : '';
      if (o.ax === 'tag') y -= Math.min(55 * cam.k, 30);   /* = the promo's DIM.tag at the sheet's framing, close to the line at 1:10 */
      show(e, true);
      e.style.opacity = v >= .999 ? '' : v.toFixed(3);
      e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) ' + tx + ' scale(' + (.94 + .06 * v).toFixed(3) + ')';
    });
    /* the caption box: the drawing at this scale, the scale, and when */
    var dir = cam.k >= lastK ? 1 : -1; lastK = cam.k;
    roll(els.title, levelName(cam.k, F), dir);
    roll(els.scale, '1:' + SC.group(SC.isoScale(cam.k)), dir);
    roll(els.rev, revAt(b), 1);
    var bar = SC.bar(cam.k, 56);
    els.barI.style.width = px(bar.px);
    if (els.barB.textContent !== bar.label) els.barB.textContent = bar.label;
    var xr = extraRow(b, ta == null ? 0 : ta);
    els.tb.classList.toggle('st-tb--x', !!xr);
    if (xr) { if (els.xk.textContent !== xr[0]) els.xk.textContent = xr[0]; roll(els.xv, xr[1], 1); }
    /* words */
    narrate(b);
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
  function go(b) { snapNext = true; introT = Infinity; window.scrollTo(0, runTop + pAt(b) * (runH - G.SH)); lastB = -1; frame(); }   /* a jump: the words land at once */
  /* --- mode, resize, the mascot ----------------------------------------- */
  function setMode() {
    var plain = plainMode();
    root.classList.toggle('st-plain-on', plain);
    root.classList.toggle('st-on', !plain);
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
  /* the mascot steps aside while the story is pinned, and comes back with the closing text */
  if (home && window.IntersectionObserver) {
    new IntersectionObserver(function (es) { home.classList.toggle('st-home-on', es[0].isIntersecting); }).observe(close);
  }
  if (built) frame();

  /* dev only: drive the story from the console or Playwright */
  if (LOCAL) {
    window.__story = {
      beats: BEATS, BI: BI, weights: WEIGHTS, bAt: bAt, pAt: pAt,
      b: function () { return B; }, goTo: go,
      cam: function () { return camAt(B, G.F); }, geo: function () { return G; }, ready: function () { return built && !!R; }
    };
    if (Q.get('b') != null) SC.whenReady(function () { go(+Q.get('b')); });
  }
})();
