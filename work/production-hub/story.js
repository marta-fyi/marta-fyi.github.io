/* HP PrintOS Production Hub -- the scroll story, in three acts and eleven frames.
 *
 *   The problem      1  the shop      Every order passes from team to team.
 *                    2  the apps      PrintOS had grown into an app per team.
 *                    3  the pieces    The same order, a different answer in each.
 *   Team by team     4  accounts      Files, quote, payment: the whole order, as it happens.
 *   (order #39208)   5  pre-press     Approved; the order splits into its print and its cut.
 *                    6  production    Both land in the schedule's free slots.
 *                    7  operations    The courier is called from the same order.
 *                    8  shipping      The client is told, automatically.
 *                    9  owner         The week as it is: busy, free, what to sell next.
 *   What it adds up to 10 every team  A change in one place reaches every job it touches.
 *                   11  every shop    Each job carries its whole story.
 *
 * The order is at the centre: one card, #39208's record, in front of
 * everything, that stays and keeps updating -- its state and its history --
 * while the camera moves through the team screens behind it. Each beat
 * shows one change to the order and at most one of the product's surfaces
 * beside it; the screens only say where we are.
 *
 * The narration tells what the product lets each team do; never what its
 * designer did (that's in Read more), and no numbers. The engine is
 * work/_shared/story-core.js; the world is story-scene.js.
 */
(function () {
  'use strict';

  var SC = window.PHScene, CORE = window.StoryCore;
  if (!document.querySelector('.st-run') || !SC || !CORE) return;

  /* --- beats ------------------------------------------------------------ */
  /* tell: the beat's sentence, told as the scroll reaches it; act: which of the
     story's three paragraphs it continues (the problem, team by team, what it
     adds up to). hold: where in its beat the camera rests. index.html's plain
     read captions its stills with the same sentences. */
  var BEATS = [
    { id: 'shop', w: 1.1, kick: CORE.HP_MARK + 'PrintOS Production Hub', act: 0, tell: 'Every order in a print shop passes from team to team, from the first quote to the van at the door.', hold: [0, .6] },
    { id: 'apps', w: 1.3, act: 0, tell: 'Over the years PrintOS had grown into separate apps, one for each team, and each kept its own piece of every order.', hold: [.5, .9] },
    { id: 'pieces', w: 1.3, act: 0, tell: 'So the same order had a different answer in every app, and nobody could see the whole job.', hold: [.5, .92] },
    { id: 'accounts', w: 1.3, act: 1, tell: 'Now the order is the platform: a client uploads the files, accepts the quote and pays, and accounts see the whole order as it happens.', hold: [.12, .9] },
    { id: 'prepress', w: 1.3, act: 1, tell: 'Pre-press approves it for production, and the order splits into the print and the cut it needs.', hold: [.1, .9] },
    { id: 'production', w: 1.4, act: 1, tell: 'Production sees both land in the free slots of the schedule, the print on one printer and the cut right after it.', hold: [.1, .9] },
    { id: 'operations', w: 1.2, act: 1, tell: 'Operations call the courier from the same order and mark their task done.', hold: [.1, .9] },
    { id: 'shipping', w: 1.2, act: 1, tell: 'When the courier picks it up, the client is told automatically, with a link to follow it.', hold: [.1, .9] },
    { id: 'owner', w: 1.4, act: 1, tell: 'And the owner sees the week as it is: where the machines are busy, where there’s room, and which slot to sell next.', hold: [.1, .92] },
    { id: 'one', w: 1.4, act: 2, tell: 'Every team now works from the same order, so a change made in one place reaches every job it touches.', hold: [.35, .92] },
    { id: 'every', w: 1.5, act: 2, tell: 'From the first request to the final delivery, each job carries its whole story, and the automation lives in the workflow itself.', hold: [.45, .97] }
  ];
  var BI = {}; BEATS.forEach(function (bt, i) { BI[bt.id] = i; });
  var NB = BEATS.length;
  function at(b) { var i = Math.min(Math.floor(b), NB - 1); return { id: BEATS[i].id, u: b >= NB ? 1 : b - i }; }

  /* --- the camera and the world's state ---------------------------------- */
  var E = window.PromoEngine, PR = window.Promo, P = PR && PR.parts;
  var GLIDE = E ? E.bez(.45, 0, .15, 1, 'glide') : function (x) { return x; };
  var between = CORE.between, seg = CORE.seg, clamp = CORE.clamp;
  function u(b, id) { return b - BI[id]; }
  var TEAM0 = BI.accounts;   /* beats accounts..owner are the teams, in order */
  function geometry(g) { g.F = SC.framings(g.V[2], g.V[3]); }
  function camAt(b, F) {
    var a = at(b), x = a.u, k = BI[a.id] - TEAM0;
    switch (a.id) {
      case 'shop': return F.shop;
      case 'apps': return between(F.shop, F.split, GLIDE(seg(x, .15, .65)));   /* the plane comes apart into apps */
      case 'pieces': return F.split;
      case 'accounts': return between(F.split, F.team[0], GLIDE(seg(x, 0, .35)));   /* they close up; down to Accounts */
      case 'one': return between(F.team[5], F.shop, GLIDE(seg(x, 0, .35)));   /* back out to the shop */
      case 'every': return F.shop;
    }
    return between(F.team[k - 1], F.team[k], GLIDE(seg(x, 0, .3)));   /* team to team */
  }
  var SPLIT = 0, INTRO_T = Infinity;   /* the plane's split now (the tags follow their screens); the opening's clock */
  function stateAt(b, F, ctx) {
    var a = at(b), x = a.u, t = ctx.introT, n;
    var split = a.id === 'apps' ? seg(x, .15, .65) : a.id === 'pieces' ? 1 : a.id === 'accounts' ? 1 - seg(x, 0, .22) : 0;
    /* Production: #39208's slots light, its runs land in them, and the now line runs on until both are done */
    var kp = BI.production, landed = b < kp ? 0 : a.id === 'production' ? seg(x, .41, .45) : 1;
    var lit = a.id === 'production' ? seg(x, .2, .3) * (1 - landed) : 0;
    var now = b < kp ? 9.5 : a.id === 'production' ? 9.5 + 2.05 * seg(x, .45, .88) : 11.55;
    /* the owner: Thursday's free Printer 2 slot, offered, fills */
    var offered = b < BI.owner ? 0 : a.id === 'owner' ? seg(x, .66, .72) : 1;
    /* a printer stops: its later jobs move to the next printer, and the change
       reaches every screen, out from Production */
    var stop = 0, wave = [0, 0, 0, 0, 0, 0];
    if (a.id === 'one' || a.id === 'every') {
      stop = a.id === 'every' ? 1 : seg(x, .3, .75);
      var order = [2, 1, 3, 0, 4, 5];
      for (n = 0; n < 6; n++) wave[order[n]] = a.id === 'every' ? 1 : seg(x, .55 + n * .05, .66 + n * .05);
    }
    SPLIT = split; INTRO_T = t;
    return { introT: t, split: split, landed: landed, lit: lit, now: now, offered: offered, stop: stop, wave: wave };
  }

  /* --- the tags riding the screens: the teams, the apps they were, the team in view */
  function tag(i, label, vis) {
    return { cls: 'st-tag', html: label, ax: 'tl', vis: vis,
             at: function () { var p = SC.screenXY(i, SPLIT); return [p[0], p[1]]; } };
  }
  var OVS = [];
  SC.TEAMS.forEach(function (name, i) {
    OVS.push(tag(i, name, function (b) {
      var a = at(b), x = a.u, k = BI[a.id] - TEAM0;
      if (a.id === 'shop') return seg(b, .1, .3);
      if (a.id === 'apps') return 1 - seg(x, .05, .25);
      if (k >= 0 && k < 6) return i === k ? seg(x, k ? .25 : .3, k ? .4 : .45) * (1 - seg(x, .92, 1)) : 0;
      return 0;
    }));
  });
  SC.APPS.forEach(function (name, i) {
    OVS.push(tag(i, name, function (b) {
      var a = at(b), x = a.u;
      if (a.id === 'apps') return seg(x, .35, .55);
      if (a.id === 'pieces') return 1;
      if (a.id === 'accounts') return 1 - seg(x, 0, .12);
      return 0;
    }));
  });

  /* --- the order, in front: one engine frame over the view, its clock the
     scroll's (ten units a beat: shop 0-10, apps 10-20 ... every 100-110) --- */
  var BT = 10, DW = 860, OW = 300, L = 21, PW = 150, SW = 380, JW = 300, JH = 86;
  var D_IN = E ? E.D_IN : .45, EXIT = E && E.EXIT, TRAVEL = E && E.TRAVEL, LIN = E && E.LIN;
  var SETTLE = E ? E.bez(.34, 1.45, .64, 1, 'settle') : null;
  var ANSWERS = ['Accepted', '—', 'Unscheduled', 'Unassigned', 'Ordered'];   /* each app's own answer about #39208 */
  /* when the order reaches each state (page.js STATES), on the story's clock */
  var ST = [0, 36.5, 44.0, 54.5, 57.1, 58.7, 65.3, 73.5];
  var FULL = 103.4;   /* the ending: the record opens to the whole story */
  var CH = 14 + 62 + 12 + 3 * L + 14;   /* the card with three lines of history; with all eight, 5 * L taller */
  var AG = null;
  function toDp(F, wx, wy) { var g = GG; return [((wx - F.cx) * F.k + g.V[2] / 2) / AG.du, ((wy - F.cy) * F.k + g.V[3] / 2) / AG.du]; }
  var GG = null;
  /* where everything goes, in design px of a DW-wide frame over the view */
  function storyGeo(G) {
    GG = G;
    var Vw = G.V[2], Vh = G.V[3], du = Vw / DW, H = Vh / du, F = G.F, p0 = SC.screenXY(0, 0);
    AG = { du: du, H: H };
    var bandTop = ((p0[1] + SC.SCR.h - F.team[0].cy) * F.team[0].k + Vh / 2) / du + 12;
    var side = H - (bandTop + CH + 16) < 330;   /* short band: the surface beside the card, not under it */
    AG.C = [DW / 2 - OW / 2, H / 2 - CH / 2];
    AG.B = side ? [DW / 2 - (OW + 16 + SW) / 2, bandTop] : [DW / 2 - OW / 2, bandTop];
    AG.S = side ? [AG.B[0] + OW + 16, bandTop] : [DW / 2 - SW / 2, bandTop + CH + 16];
    AG.A = [26, 26];
    AG.side = side;
    /* the pieces: one on each app, as the plane has come apart */
    AG.pieces = [0, 1, 2, 3, 4].map(function (i) {
      var q = SC.screenXY(i, 1), d = toDp(F.split, q[0] + SC.SCR.w / 2, q[1] + SC.SCR.h * .62);
      return [d[0] - PW / 2, d[1] - 26];
    });
    /* the runs: at rest under (or beside) the card, then in their free slots on Production's calendar */
    AG.runs = side ? [[AG.S[0] + (SW - JW) / 2, bandTop], [AG.S[0] + (SW - JW) / 2, bandTop + JH + 12]]
                   : [[DW / 2 - JW - 8, AG.S[1]], [DW / 2 + 8, AG.S[1]]];
    var p2 = SC.screenXY(2, 0);
    AG.slots = SC.JOBS.filter(function (j) { return j[4] === 'a39208'; }).map(function (j) {
      var x = p2[0] + SC.COLX[j[0]] + 4, y = p2[1] + j[1], w = SC.COLW[j[0]] - 8, a = toDp(F.team[2], x, y), b = toDp(F.team[2], x + w, y + j[2]);
      return [a[0], a[1], b[0] - a[0], b[1] - a[1]];
    });
    return AG;
  }
  function orderHTML() {
    var ic = P.ic, hist = PR.HISTORY.concat([['17:56', 'Shipped']]);
    return '<div class="ph-ord" data-a="ord" style="' + E.at(AG.C[0], AG.C[1], OW) + '">' +
      '<i class="ph-ord__bg" data-a="ordbg"><b></b></i>' +
      '<div class="ph-ord__top"><img src="/assets/promo/art-39208.webp" alt=""><div class="ph-ord__b">' +
        '<p class="ph-ord__id num">#39208</p><p class="ph-ord__c">Brownie · Banner × 10</p>' +
        '<span class="stack ph-ord__st">' + PR.STATES.map(function (s, i) { return '<span class="ph-ord__pill" data-a="st' + i + '">' + s + '</span>'; }).join('') + '</span>' +
      '</div></div>' +
      '<div class="ph-ord__win" data-a="hwin">' + hist.map(function (h, i) {
        return '<p data-a="sh' + i + '">' + ic('check') + '<span class="num">' + h[0] + '</span>' + h[1] + '</p>';
      }).join('') + '</div></div>';
  }
  function piecesHTML() {
    return ANSWERS.map(function (a, i) {
      return '<div class="ph-pc" data-a="pc' + i + '" style="' + E.at(AG.C[0] + OW / 2 - PW / 2, AG.C[1] + CH / 2 - 26, PW) + '"><b></b>' +
        '<span class="num">#39208</span><span class="ph-pc__a"><span data-a="pa' + i + '">' + a + '</span></span></div>';
    }).join('');
  }
  /* the owner's one row: a free slot, and the slide that sells it (page.css's own .own__ins and .slide) */
  function insightHTML(x, y) {
    var ic = P.ic;
    return '<div class="c ph-ins" data-a="ins" style="' + E.at(x, y, SW) + '"><div class="own__ins">' +
      '<div class="own__it"><p>Printer 2 is free Thursday</p><p class="mail__to"><span class="num">14:00–17:00</span> · Fits 4 banner orders</p></div>' +
      '<div class="slide slide--tint own__slide" data-a="oslide"><span class="knob" data-a="oknob">' + ic('check') + '<span class="knob--ok" data-a="oknobok">' + ic('check') + '</span></span>' +
      '<span class="slide__l" data-a="oslabel">Offer rush slots<span class="slide__chev">' + ic('chev') + ic('chev') + ic('chev') + '</span></span>' +
      '<span class="slide__done" data-a="osdone">Offered</span></div></div></div>';
  }
  var P_STORY = {
    cls: 'ph-story', stages: [], captions: [], stageW: { d: DW, m: DW },
    description: 'Order #39208, a Brownie banner, at the centre: in the problem it is in pieces, one in each app, each with its own answer; then it is one record that every team updates -- accepted with its quote paid, queued, split into its print and cut, scheduled into free slots, printed, ready to ship, the courier notified, shipped with the client told -- while the owner sells a free slot; at the end its record holds its whole story.',
    rail: function () { return ''; },
    markup: function () {
      var S = AG.S;
      return { float: '', stage:
        P.quoteCard(S[0], S[1], SW, false) +
        P.job({ x: AG.runs[0][0], y: AG.runs[0][1], w: JW, h: JH, order: '39208', id: '#39208-01', nm: 'Print · Printer 2', a: 'j1' }) +
        P.job({ x: AG.runs[1][0], y: AG.runs[1][1], w: JW, h: JH, order: '39208', id: '#39208-02', nm: 'Cutting · Cutter 1', a: 'j2' }) +
        P.taskMenu(S[0], S[1], SW) + P.mailCard(S[0], S[1], SW, false) + insightHTML(S[0], S[1]) +
        piecesHTML() + orderHTML() };
    },
    choreography: function (q, rect) {
      var T = [], i, k;
      function tr(n, keys) { var el = q(n); if (el) T.push(new E.Track(el, keys)); }
      function life(t0, t1) { return [[-1, { o: 0, y: 12 }], [t0, { o: 0, y: 12 }], [t0 + D_IN, { o: 1, y: 0 }], [t1, { o: 1, y: 0 }], [t1 + .3, { o: 0, y: -8 }, EXIT]]; }
      function on(t0) { return [[-1, { o: 0 }], [t0, { o: 0 }], [t0 + .2, { o: 1 }]]; }
      function pop(t0) { return [[-1, { o: 0, s: .8 }], [t0, { o: 0, s: .8 }], [t0 + D_IN, { o: 1, s: 1 }, SETTLE]]; }
      function rise(t0) { return [[-1, { o: 0, x: 8 }], [t0, { o: 0, x: 8 }], [t0 + D_IN, { o: 1, x: 0 }]]; }
      var C = AG.C, B = AG.B, A = AG.A, dB = [B[0] - C[0], B[1] - C[1]], dA = [A[0] - C[0], A[1] - C[1]];
      /* the order: it lands as the opening ends, breaks into the apps' pieces,
         comes back together at Accounts and stays, steps aside for the change,
         and comes back to the centre to open its whole story */
      /* every key holds all four: a key without x would ease x from the last one that had it */
      function ok(o, x, y, sc) { return { o: o, x: x, y: y, s: sc }; }
      tr('ord', [[-1, ok(0, 0, 24, 1)], [0, ok(1, 0, 0, 1), TRAVEL],
                 [11.5, ok(1, 0, 0, 1)], [12.1, ok(0, 0, 0, .94), EXIT],
                 [32.3, ok(0, dB[0], dB[1], .96)], [32.9, ok(1, dB[0], dB[1], 1), TRAVEL],
                 [92.0, ok(1, dB[0], dB[1], 1)], [93.6, ok(1, dA[0], dA[1], .78), TRAVEL],
                 [101.0, ok(1, dA[0], dA[1], .78)], [103.0, ok(1, 0, 0, 1), TRAVEL]]);
      /* its state, rolling; its history, the newest on top, the older stepping down */
      PR.STATES.forEach(function (s, k) {
        var keys = k === 0 ? [[-1, { o: 1, y: 0 }]] : [[-1, { o: 0, y: 8 }], [ST[k], { o: 0, y: 8 }], [ST[k] + .3, { o: 1, y: 0 }, TRAVEL]];
        if (k < ST.length - 1) keys.push([ST[k + 1], { o: 1, y: 0 }], [ST[k + 1] + .25, { o: 0, y: -8 }, EXIT]);
        tr('st' + k, keys);
      });
      var APPEAR = ST.slice(1).concat([FULL]);   /* line k appears when state k is past; the last (Shipped) with the whole story */
      APPEAR.forEach(function (a, k) {
        var h = [[-1, { o: 0, y: -8 }], [a, { o: 0, y: -8 }], [a + .3, { o: 1, y: 0 }, TRAVEL]];
        for (var j = k + 1; j < APPEAR.length; j++) h.push([APPEAR[j], { y: (j - k - 1) * L }], [APPEAR[j] + .35, { y: (j - k) * L }, TRAVEL]);
        tr('sh' + k, h);
      });
      /* the pieces: out of the card onto their apps; each app's own answer; back together */
      for (i = 0; i < 5; i++) {
        var p0 = [AG.C[0] + OW / 2 - PW / 2, AG.C[1] + CH / 2 - 26], d = [AG.pieces[i][0] - p0[0], AG.pieces[i][1] - p0[1]];
        var back = [B[0] + OW / 2 - PW / 2 - p0[0], B[1] + CH / 2 - 26 - p0[1]];
        tr('pc' + i, [[-1, { o: 0, x: 0, y: 0, s: .9 }], [11.6, { o: 0, x: 0, y: 0, s: .9 }], [11.9, { o: 1, s: 1 }, LIN],
                      [12.0 + i * .12, { x: 0, y: 0 }], [16.4, { x: d[0], y: d[1] }, TRAVEL],
                      [30.1 + i * .06, { o: 1, x: d[0], y: d[1], s: 1 }], [32.6, { x: back[0], y: back[1] }, TRAVEL], [32.9, { o: 0, s: .9 }, EXIT]]);
        tr('pa' + i, [[-1, { o: 0, y: 12 }], [22.0 + i * .45, { o: 0, y: 12 }], [22.0 + i * .45 + .35, { o: 1, y: 0 }, TRAVEL]]);
      }
      /* Accounts: the quote, accepted and paid */
      tr('quote', life(33.6, 39.3));
      for (i = 0; i < 4; i++) tr('ql' + i, rise(33.8 + i * .08));
      tr('qt', rise(34.1));
      tr('sent', [[-1, { o: 1, y: 0 }], [36.0, { o: 1, y: 0 }], [36.2, { o: 0, y: -10 }, EXIT]]);
      tr('accepted', [[-1, { o: 0, y: 10 }], [36.0, { o: 0, y: 10 }], [36.2, { o: 1, y: 0 }]]);
      tr('cardon', on(36.3));
      tr('qby', rise(36.4));
      /* Pre-press approves (Queued); the runs peel out of the order; in Production they fly up into their free slots */
      var cc = [B[0] + OW / 2, B[1] + CH / 2];
      [['j1', 0], ['j2', 1]].forEach(function (r) {
        var at0 = AG.runs[r[1]], sl = AG.slots[r[1]], s1 = sl[2] / JW;
        var from = [cc[0] - JW / 2 - at0[0], cc[1] - JH / 2 - at0[1]];
        tr(r[0], [[-1, { o: 0, x: from[0], y: from[1], s: .9 }], [45.2, { o: 0, x: from[0], y: from[1], s: .9 }], [45.4, { o: 1 }, LIN], [45.9, { x: 0, y: 0, s: 1 }, TRAVEL],
                  [53.0 + r[1] * .15, { o: 1, x: 0, y: 0, s: 1 }], [54.2 + r[1] * .15, { x: sl[0] - at0[0], y: sl[1] - at0[1], s: s1 }, TRAVEL],
                  [54.25 + r[1] * .15, { o: 1 }], [54.5 + r[1] * .15, { o: 0 }, LIN]]);
        q(r[0]).style.transformOrigin = '0 0';
      });
      /* Operations: Task actions, Notify courier tapped */
      tr('menu', life(63.0, 66.2));   /* it leaves just after the order says Courier notified */
      tr('courhl', on(64.4));
      /* Shipping: the client's own email, its tracker catching up */
      tr('mail', life(74.4, 79.3));
      tr('auto', pop(75.0));
      tr('mfill', [[-1, { sx: 0 }], [75.4, { sx: 0 }], [75.9, { sx: 1 / 3 }, TRAVEL], [76.2, { sx: 1 / 3 }], [76.7, { sx: 2 / 3 }, TRAVEL]]);
      [75.3, 75.9, 76.7].forEach(function (t0, n) { tr('mn' + n, on(t0)); });
      tr('mbtn', [[-1, { o: 0, y: 6 }], [77.2, { o: 0, y: 6 }], [77.2 + D_IN, { o: 1, y: 0 }]]);
      /* the owner: Thursday's free slot, slid to Offered */
      tr('ins', life(83.4, 89.3));
      var otravel = rect(q('oslide')).w - 12 - 44;
      tr('oknob', [[-1, { x: 0 }], [85.8, { x: 0 }], [86.5, { x: otravel }, TRAVEL]]);
      tr('oslabel', [[-1, { o: 1 }], [85.9, { o: 1 }], [86.2, { o: 0 }, LIN]]);
      tr('oknobok', on(86.5));
      tr('osdone', [[-1, { o: 0, x: -8 }], [86.5, { o: 0, x: -8 }], [86.5 + D_IN, { o: 1, x: 0 }]]);
      return { tracks: T, switches: [0] };
    },
    /* the record's height: three lines of history, opening to all eight at the end */
    onSeek: function (t, q) {
      var f = seg(t, FULL - .2, FULL + 2.2), n = 3 + 5 * (f * f * (3 - 2 * f));
      var w = q('hwin'), bg = q('ordbg'), hw = E.U(n * L), bh = E.U(14 + 62 + 12 + n * L + 14);
      if (w.style.height !== hw) w.style.height = hw;
      if (bg.style.height !== bh) bg.style.height = bh;
    }
  };
  var sf = null, els = null;
  function frames(G, e) {
    if (!P) return;
    storyGeo(G);
    e.sf.innerHTML = ''; CORE.place(e.sf, [0, 0, G.V[2], G.V[3]]); e.sf.style.setProperty('--ah', AG.H.toFixed(2));
    sf = E.create(P_STORY, false); e.sf.appendChild(sf.el); sf.init();
  }
  /* the frame's clock: the scroll's, except while the opening plays, when the order lands as it ends */
  function seek(b) {
    if (!sf) return null;
    var t = INTRO_T === Infinity ? BT * b : -1 + clamp((INTRO_T - 1500) / 800);
    CORE.show(els.sf, true);
    sf.seek(t);
    return { t: t };
  }

  CORE.run({
    beats: BEATS,
    world: { Renderer: SC.Renderer, whenReady: SC.whenReady, load: SC.load },
    intro: { end: 2400 },
    geometry: geometry, camAt: camAt, stateAt: stateAt, overlays: OVS,
    hosts: '<div class="ph-sf"></div>',
    build: function (e) { els = e; e.sf = e.stage.querySelector('.ph-sf'); },
    layout: function (g, e) { els = e; frames(g, e); },
    seek: seek,
    destroy: function () { els = null; sf = null; },
    marks: 'print'
  });
})();
