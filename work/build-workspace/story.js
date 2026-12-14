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
 * Frames 10 and 11 answer frames 2 and 1 at the same scales. Day and time
 * live in the caption box (When), not on a chip.
 *
 * The engine (beats and weights, the sticky stage, the narrator, the caption
 * card, the coda, the plain read) is work/_shared/story-core.js; this file is
 * the story: its camera and state per beat, the overlays riding the drawing,
 * the caption's rows, and the print and the act's cards, frames on the shared
 * promo engine (page.js's builders, set in Archivo), scrubbed by scroll. The
 * world is drawn by story-scene.js.
 */
(function () {
  'use strict';

  var SC = window.BWScene, E = window.PromoEngine, PR = window.Promo, CORE = window.StoryCore;
  if (!document.querySelector('.st-run') || !SC || !E || !PR || !CORE) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var Q = new URLSearchParams(location.search);

  var clamp = CORE.clamp, seg = CORE.seg, lerp = CORE.lerp, px = CORE.px, place = CORE.place, show = CORE.show, roll = CORE.roll;
  var GLIDE = E.bez(.45, 0, .15, 1, 'glide'), TRAVEL = E.TRAVEL, ENTER = E.ENTER, EXIT = E.EXIT, LIN = E.LIN, D_IN = E.D_IN;
  var SETTLE = E.bez(.34, 1.4, .64, 1, 'settle');

  /* --- beats ------------------------------------------------------------ */
  var HP_MARK = CORE.HP_MARK;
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
    { id: 'market', w: 1.5, act: 2, tell: 'HP has printed and scanned for construction teams for more than 30 years. Now every print is a way back in the platform.', hold: [.45, .97] },
  ];
  var BI = {}; BEATS.forEach(function (bt, i) { BI[bt.id] = i; });
  var NB = BEATS.length;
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
  /* introT: the opening's clock (story-core.js), ms since the drawing was ready; Infinity once played */
  function stateAt(b, F, ctx) {
    var W = SC.WALL, PW = SC.PLAN.w;
    /* rev: the field's revisions, none at the top, accumulating as the reader scrolls frame 1 */
    /* unfold: Site T1's drawings laid out on its plot as the camera comes down to it, folded back into its pin as it leaves */
    var st = { rev: seg(b, .04, .9), introT: ctx.introT, unfold: b < BI.site ? 0 : b < BI.market ? GLIDE(seg(u(b, 'site'), .22, .7)) : 1 - GLIDE(seg(u(b, 'market'), .04, .42)), sweep: null, wave: -1, ours: 'print', div: 1, callout: 0, dim: 0,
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
    { cls: 'pm--bw st-pmchip st-pmdim', html: '<span class="bw-dim"><span>+600 mm</span></span>', at: function () { return SC.onOurs(DIV, SC.DIM_Y); }, ax: 'tag', dy: function (cam) { return -Math.min(55 * cam.k, 30); },   /* = the promo's DIM.tag at the sheet's framing, close to the line at 1:10 */
     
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
  /* One frame over the whole sheet view, its design px = V's width / 600 up to
     DU_MAX CSS px: a larger view shows more drawing around the cards, not
     larger cards (Marta, 14 Dec); positions come from the world through the
     act's still camera. */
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
    return '<svg class="sa-leads" viewBox="0 0 ' + AG.W.toFixed(1) + ' ' + AG.H.toFixed(1) + '" style="width:' + E.U(AG.W) + ';height:' + E.U(AG.H) + '" aria-hidden="true">' +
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
      /* a short view: the history and the share rise together so the share ends above the caption (in the frame's
         corner on desktop, under it on a phone) */
      var foot = AG.H - (G.portrait ? 16 : (12 + TB_H + 16) / AG.du);
      var top = Math.max(16, Math.min(AG.hist[1], foot - rect(q('shr')).h - 12 - rect(q('hist')).h));
      if (top !== AG.hist[1]) { AG.hist[1] = top; q('hist').style.top = E.U(top); }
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
                      [5.25, { x: AG.W + 60, y: bc[1] - 60 }, EXIT]]);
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

  /* --- the stage (story-core.js lays it out; these are its BW parts) ------- */
  var G = null, els = null, xf = null, af = null, mf = null, T = null;

  /* the layout's framings, and the print and phone's frame */
  /* the caption card on a portrait stage: its tallest (three 42 px rows, story-core.css .st-tb__c), its scale there
     (story.css), the gap above it */
  var TB_H = 126, TB_K = .72, TB_GAP = 12;
  function geometry(g) {
    if (g.portrait) {   /* a phone (or an upright tablet): the drawing in a square at the top, its zones around it; under it,
                           on the right, the caption card (out of the drawing's way, Marta 7 Dec), room kept for all its rows;
                           then the told story in the band below (as wide as the square, a reading width at most, five lines
                           at least -- on a short phone the square gives way) */
      var top = Math.round(Math.max(16, g.gut)), gap = 20, tbh = Math.ceil(TB_H * TB_K);
      var side = Math.min(g.W - 2 * g.gut, Math.round(g.svh * .6), g.svh - top - TB_GAP - tbh - gap - 8 - 120), x0 = Math.round((g.W - side) / 2);
      g.frame = [x0, top, side, side]; g.V = [x0 + g.M, top + g.M, side - 2 * g.M, side - 2 * g.M];
      g.tb = [x0 + side, top + side + TB_GAP];   /* the card's top right */
      var wy = top + side + TB_GAP + tbh + gap;
      g.words = [x0, wy, Math.min(side, 560), g.svh - wy - 8];
    }
    var Vw = g.V[2], Vh = g.V[3];
    var F = SC.framings(Vw, Vh);
    F.field = { cx: SC.SET.w / 2, cy: SC.SET.h / 2, k: SC.kAt(FIELD_R) };
    F.field0 = { cx: F.field.cx, cy: F.field.cy, k: F.field.k / 1.3 };
    F.waveMax = Math.hypot(Vw, Vh) / 2 / F.field.k + Math.hypot(SC.PITCH.x, SC.PITCH.y);   /* every set frame 1's view touches */
    var xs = Math.min(Vw, Vh) * .94, xu = xs / 600, xl = (Vw - xs) / 2, xt = (Vh - xs) / 2;
    g.F = F; g.xf = { u: xu, l: xl, t: xt };
  }
  /* the act's card layout, in design px over V: 600 across, or more where V is wider than 600 x DU_MAX; the cards keep the
     widths they have in a 600 frame */
  var DU_MAX = 1;
  function actGeo() {
    var Vw = G.V[2], Vh = G.V[3], du = Math.min(Vw / 600, DU_MAX), W = Vw / du, H = Vh / du;
    function toD(F, px, py) { var w = SC.onOurs(px, py); return [((w[0] - F.cx) * F.k + Vw / 2) / du, ((w[1] - F.cy) * F.k + Vh / 2) / du]; }
    var x = toD(G.F.close, PR.CROSS[0], PR.CROSS[1]);            /* where the moved wall crosses the duct, at 1:50 */
    var wm = toD(G.F.wall, SC.WALL.x1, 640);                      /* the moved wall, at 1:10 */
    var riser = toD(G.F.close, 1075, 805);                        /* v.017's duct, rising east of the wall */
    var gridC = toD(G.F.close, SC.WALL.x0, 780);                  /* grid C's bubble, west of the pin (11 CSS px round) */
    var col = Math.max(190, Math.min(250, x[0] - 96)), right = Math.min(W - 214, x[0] + 30), hx = Math.max(wm[0] + 92, 348);
    return {
      du: du, W: W, H: H, x: x, wm: wm, riser: riser, m: false,
      /* frame 6, at 1:10: to the right of the moved wall and its cloud */
      hist: [hx, 150, Math.min(W - hx - 16, 236)], share: { left: hx, top: 318 },
      /* frames 8 and 9, at 1:50: the cards in the empty room west of the wall, the print and the report east of it */
      bub: [28, Math.max(24, x[1] - 262), col], task: [28, x[1] + 46, col + 14],
      /* 9: the note beside the pin (its top set in P_ACT), clear of grid C's bubble; v.017's key under it */
      notes: [28, 28, Math.min(col + 20, gridC[0] - 11 / du - 12 - 28)], c17: [28, 120],
      paper: [right + 8, 30, Math.min(W - right - 26, 200), 372],
      rep: [right + 10, Math.max(16, Math.min(28, x[1] - 44 - 300)), Math.min(W - right - 26, 200)]   /* above the pin at every size */
    };
  }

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
    mf = E.create(P_MON, false); mf.el.style.setProperty('--u', AG.du + 'px');   /* (not the frame's width / 600: capped) */
    els.mf.appendChild(mf.el); mf.init();
    af = E.create(P_ACT, false); af.el.style.setProperty('--u', AG.du + 'px');
    els.af.appendChild(af.el); af.init();
    els.ovs.forEach(function (e) { if (e.classList.contains('pm--bw')) e.style.setProperty('--u', AG.du + 'px'); });
  }

  function levelName(k, F) {
    if (k < Math.sqrt(F.field.k * F.set.k)) return 'Every site';
    if (k < Math.sqrt(F.set.k * F.sheet.k)) return 'One site';
    if (k < Math.sqrt(F.sheet.k * F.close.k)) return 'T1 C3.1 – Level 1';
    if (k < Math.sqrt(F.close.k * F.wall.k)) return 'Level 1 · West wall';   /* about 1:50, Act 2's view */
    return 'Detail 1 · West wall';
  }

  /* the engine frames, seeked before the drawing (seeking reads their layout); their clocks feed the caption */
  function seek(b) {
    var te = expT(b), ta = actT(b), tm = monT(b);
    show(els.xf, te != null && te > .15 && te < 7.95 && !(te > 2.42 && te < 2.68));
    if (te != null) xf.seek(te);
    show(els.mf, tm != null);
    if (tm != null) mf.seek(tm);
    show(els.af, ta != null);
    if (ta != null) af.seek(ta);
    return { ta: ta };
  }

  /* the caption box: the drawing at this scale, the scale, and when */
  var CAPTION = '<div class="st-tb__row"><div class="st-tb__c"><span class="st-tb__k">Focus</span><span class="st-roll" data-roll="title"></span></div></div>' +
    '<div class="st-tb__row"><div class="st-tb__c"><span class="st-tb__k">Scale</span><span class="st-tb__v"><span class="st-roll" data-roll="scale"></span><span class="st-bar"><i></i><b></b></span></span></div>' +
      '<div class="st-tb__c st-tb__c--rev"><span class="st-tb__k">Rev</span><span class="st-roll" data-roll="rev"></span></div></div>' +
    '<div class="st-tb__row st-tb__r--x"><div class="st-tb__c"><span class="st-tb__k" data-x="k"></span><span class="st-roll" data-roll="x"></span></div></div>';
  function caption(cam, b, F, clocks, dir) {
    roll(T.title, levelName(cam.k, F), dir);
    roll(T.scale, '1:' + SC.group(SC.isoScale(cam.k)), dir);
    roll(T.rev, revAt(b), 1);
    var bar = SC.bar(cam.k, 56);
    T.barI.style.width = px(bar.px);
    if (T.barB.textContent !== bar.label) T.barB.textContent = bar.label;
    var ta = clocks.ta, xr = extraRow(b, ta == null ? 0 : ta);
    els.tb.classList.toggle('st-tb--x', !!xr);
    if (xr) { if (T.xk.textContent !== xr[0]) T.xk.textContent = xr[0]; roll(T.xv, xr[1], 1); }
  }

  CORE.run({
    beats: BEATS,
    world: { Renderer: SC.Renderer, whenReady: SC.whenReady, load: function () { SC.load('/assets/promo-bw/plan.webp'); } },
    intro: { end: SC.INTRO.end },
    geometry: geometry, camAt: camAt, stateAt: stateAt, overlays: OVS,
    hosts: '<div class="st-mf"></div><div class="st-af"></div><div class="st-xf"></div>',
    caption: { html: CAPTION, update: caption },
    build: function (e) {
      els = e;
      var q = function (s) { return e.stage.querySelector(s); };
      e.mf = q('.st-mf'); e.af = q('.st-af'); e.xf = q('.st-xf');
      T = { title: q('[data-roll="title"]'), scale: q('[data-roll="scale"]'), rev: q('[data-roll="rev"]'),
            xk: q('[data-x="k"]'), xv: q('[data-roll="x"]'), barI: q('.st-bar i'), barB: q('.st-bar b') };
    },
    layout: function (g, e) {
      G = g; els = e; frames();
      if (g.tb) {   /* the portrait stage: the caption card leaves the drawing for its place under it */
        if (e.tb.parentNode !== e.stage) e.stage.appendChild(e.tb);
        e.tb.style.left = (g.tb[0] - e.tb.offsetWidth) + 'px'; e.tb.style.top = g.tb[1] + 'px';
      }
    },   /* the engine frames are rebuilt with the layout: their size is the layout's */
    seek: seek,
    destroy: function () { els = null; xf = af = mf = null; },
    phones: true,
    marks: 'zones'
  });
})();
