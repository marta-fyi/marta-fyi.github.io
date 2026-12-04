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
 * The narration tells what the product lets each team do; never what its
 * designer did (that's in Read more), and no numbers. The engine is
 * work/_shared/story-core.js; the world is story-scene.js.
 */
(function () {
  'use strict';

  var SC = window.PHScene, CORE = window.StoryCore;
  if (!document.querySelector('.st-run') || !SC || !CORE) return;
  var roll = CORE.roll;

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
  var GLIDE = window.PromoEngine ? window.PromoEngine.bez(.45, 0, .15, 1, 'glide') : function (x) { return x; };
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
      case 'every': return between(F.shop, F.field, GLIDE(seg(x, .05, .6)));   /* and to every shop */
    }
    return between(F.team[k - 1], F.team[k], GLIDE(seg(x, 0, .3)));   /* team to team */
  }
  var SPLIT = 0;   /* the plane's split now: the tags follow their screens */
  function stateAt(b, F, ctx) {
    var a = at(b), x = a.u, k = BI[a.id] - TEAM0, t = ctx.introT, n;
    var split = a.id === 'apps' ? seg(x, .15, .65) : a.id === 'pieces' ? 1 : a.id === 'accounts' ? 1 - seg(x, 0, .22) : 0;
    var mark = [0, 0, 0, 0, 0, 0], wave = [0, 0, 0, 0, 0, 0], stop = 0, field = 0;
    if (a.id === 'shop') { var m = t === Infinity ? 1 : Math.max(0, Math.min(1, (t - 1900) / 400)); for (n = 0; n < 6; n++) mark[n] = m; }
    else if (a.id === 'apps' || a.id === 'pieces') { for (n = 0; n < 6; n++) mark[n] = 1; }
    else if (k >= 0 && k < 6) {   /* team by team: only the team in view has the order selected */
      for (n = 0; n < 6; n++) mark[n] = n === k ? (k === 0 ? 1 : seg(x, .2, .4)) : n === k - 1 ? 1 - seg(x, 0, .15) : 0;
      if (k === 0) for (n = 1; n < 6; n++) mark[n] = 1 - seg(x, 0, .2);
    }
    else if (a.id === 'one' || a.id === 'every') {
      /* a printer stops: its later jobs move to the next printer, and the change
         reaches every order it touches, screen by screen out from Production */
      stop = a.id === 'every' ? 1 : seg(x, .3, .75);
      var order = [2, 1, 3, 0, 4, 5];
      for (n = 0; n < 6; n++) wave[order[n]] = a.id === 'every' ? 1 : seg(x, .55 + n * .05, .66 + n * .05);
      if (a.id === 'one') mark[5] = 1 - seg(x, 0, .15);
      field = a.id === 'every' ? seg(x, .1, .7) : 0;
    }
    /* Production: #39208's slots light, its print and its cut land in them, and the now line runs on until both are done */
    var kp = BI.production, landed = b < kp ? 0 : a.id === 'production' ? seg(x, .3, .45) : 1;
    var lit = a.id === 'production' ? seg(x, .2, .3) : 0;
    var now = b < kp ? 9.5 : a.id === 'production' ? 9.5 + 2.05 * seg(x, .45, .88) : 11.55;
    SPLIT = split;
    return { introT: t, split: split, mark: mark, stop: stop, wave: wave, field: field, landed: landed, lit: lit, now: now };
  }

  /* --- the tags riding the screens: the teams, or the apps they were --------- */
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
      if (a.id === 'one') return seg(x, .3, .45);
      if (a.id === 'every') return 1 - seg(x, .05, .2);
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

  /* --- the teams' moments: the product's own cards (page.js), on one engine
     frame over the view, set in the story's face. Its clock is the scroll's:
     ten units a team beat (Accounts 0-10 ... Owner 50-60); each team's cards
     come after the camera arrives and leave before it moves on */
  var E = window.PromoEngine, PR = window.Promo, P = PR && PR.parts;
  var TT = 10, D_IN = E ? E.D_IN : .45, EXIT = E && E.EXIT, TRAVEL = E && E.TRAVEL, LIN = E && E.LIN;
  var SETTLE = E ? E.bez(.34, 1.45, .64, 1, 'settle') : null;
  function teamT(b) { var a = at(b), k = BI[a.id] - TEAM0; return k < 0 || k > 5 ? null : k * TT + a.u * TT; }
  var AG = null;
  /* the band under the team's screen, above the caption card, in design px of
     an 860-wide frame (the product's cards at about 70% of the promo's size) */
  var DW = 860;
  function teamGeo(G) {
    var Vw = G.V[2], Vh = G.V[3], du = Vw / DW, F = G.F.team[0], p = SC.screenXY(0, 0);
    var bot = ((p[1] + SC.SCR.h - F.cy) * F.k + Vh / 2) / du;
    return { du: du, H: Vh / du, y: bot + 16, cap: (Vh - 12 - 128) / du };
  }
  var P_TEAM = {
    cls: 'ph-team', stages: [], captions: [], stageW: { d: DW, m: DW },
    description: 'Order #39208, team by team: Accounts (the files, the quote accepted and paid), Pre-press (approved; split into its print and its cut), Production (printed on Printer 2, cut on Cutter 1), Operations (the courier called, the task marked done), Shipping (picked up; the client told, with a tracker), and the owner (the week, and a free slot offered as rush slots).',
    rail: function () { return ''; },
    markup: function () {
      var Y = AG.y, L = 30, R = 450, W = 380;
      return { float: '', stage:
        P.uploadCard(L, Y, W, false) + P.dropPill() + P.orderCard(R, Y, W, false) + P.quoteCard(L, Y, W, false) +
        P.toast('t1', 250, Y + 8, 360, 'req', 'Approve #39208 for production', 'Sent by Account Manager') +
        P.job({ x: L, y: Y + 110, w: W, h: 86, order: '39208', id: '#39208-01', nm: 'Print · Printer 2', a: 'j1' }) +
        P.job({ x: R, y: Y + 110, w: W, h: 86, order: '39208', id: '#39208-02', nm: 'Cutting · Cutter 1', a: 'j2' }) +
        P.toast('t3', L, Y + 14, 360, 'ok', '#39208-01 printed', 'Ready for cutting on Cutter 1') +
        P.toast('t4', R - 60, Y + 104, 360, 'ok', '#39208-02 cut', 'Ready to pack and ship') +
        P.doneCard(L, Y, W) + P.taskMenu(R, Y, W) + P.courierCard(R, Y, W) +
        P.shipmentCard(L, Y, W, false) + P.mailCard(R, Y, W, false) +
        P.ownerCard(240, Y, W, false) + P.toast('t5', 250, Y, 360, 'req', 'New rush order #39241', 'Thu 14:00 · Printer 2') };
    },
    choreography: function (q, rect) {
      var T = [];
      function tr(n, keys) { var el = q(n); if (el) T.push(new E.Track(el, keys)); }
      /* a card's life: in (a short rise), held, out; hidden outside it */
      function life(t0, t1) { return [[0, { o: 0, y: 12 }], [t0, { o: 0, y: 12 }], [t0 + D_IN, { o: 1, y: 0 }], [t1, { o: 1, y: 0 }], [t1 + .3, { o: 0, y: -8 }, EXIT]]; }
      function on(t0) { return [[0, { o: 0 }], [t0, { o: 0 }], [t0 + .2, { o: 1 }]]; }
      function off(t0) { return [[0, { o: 1 }], [t0, { o: 1 }], [t0 + .2, { o: 0 }]]; }
      function pop(t0) { return [[0, { o: 0, s: .8 }], [t0, { o: 0, s: .8 }], [t0 + D_IN, { o: 1, s: 1 }, SETTLE]]; }
      function rise(t0) { return [[0, { o: 0, x: 8 }], [t0, { o: 0, x: 8 }], [t0 + D_IN, { o: 1, x: 0 }]]; }
      function grow(n, from, t0, axis) { var a = {}, b = {}; a[axis] = from; b[axis] = .99999; tr(n, [[0, { o: 0 }], [t0, ext({ o: 0 }, a)], [t0 + .15, { o: 1 }], [t0 + .1, a], [t0 + .7, b, TRAVEL]]); }
      function ext(a, b) { for (var k in b) a[k] = b[k]; return a; }
      /* the right column clears the caption card: its cards sit on the card's top and rise over the screen */
      ['order', 'menu', 'cour', 'mail'].forEach(function (n) { var el = q(n); el.style.top = E.U(AG.cap - 14 - rect(el).h); });
      /* the left column stays inside the view on short screens */
      ['up', 'quote', 'done', 'track'].forEach(function (n) { var el = q(n), r = rect(el); if (r.y + r.h > AG.H - 14) el.style.top = E.U(AG.H - 14 - r.h); });
      /* Accounts (0-10): the file in, the order's details, the quote accepted and paid */
      tr('up', life(2.6, 5.1));
      var dropi = rect(q('dropi')), pill = q('pill'), pw = rect(pill).w, pAt = [dropi.x + dropi.w / 2 - pw / 2, dropi.y + dropi.h / 2 - 15];
      pill.style.left = E.U(pAt[0]); pill.style.top = E.U(pAt[1]);
      var from = { x: 30, y: AG.cap - pAt[1] };
      tr('pill', [[0, { o: 0, x: from.x, y: from.y }], [3.0, { o: 0, x: from.x, y: from.y }], [3.1, { o: 1 }, LIN], [3.8, { x: 0, y: 0 }, TRAVEL], [3.85, { o: 1, s: 1 }], [4.0, { o: 0, s: .92 }, EXIT]]);
      tr('drophl', [[0, { o: 0 }], [3.5, { o: 0 }], [3.65, { o: 1 }], [3.8, { o: 1 }], [4.1, { o: 0 }]]);
      tr('dropi', [[0, { o: 1 }], [3.5, { o: 1 }], [3.65, { o: 0 }], [3.8, { o: 0 }], [4.1, { o: 1 }]]);
      tr('frowup', on(3.85));
      tr('pfill', [[0, { sx: 0 }], [3.85, { sx: 0 }], [4.6, { sx: .99999 }, TRAVEL]]);
      tr('pcheck', rise(4.6));
      tr('order', life(4.2, 9.3));
      tr('queued', [[0, { o: 0 }]]);
      tr('quote', life(5.4, 9.2));
      for (var i = 0; i < 4; i++) tr('ql' + i, rise(5.6 + i * .08));
      tr('qt', rise(5.9));
      tr('sent', [[0, { o: 1, y: 0 }], [6.6, { o: 1, y: 0 }], [6.8, { o: 0, y: -10 }, EXIT]]);
      tr('accepted', [[0, { o: 0, y: 10 }], [6.6, { o: 0, y: 10 }], [6.8, { o: 1, y: 0 }]]);
      tr('cardon', on(6.9));
      tr('qby', rise(7.0));
      /* Pre-press (10-20): asked to approve it; approved, it splits into its print and its cut */
      tr('t1', life(12.6, 15.0));
      var j1 = rect(q('j1')), j2 = rect(q('j2')), mid = (j1.x + j2.x) / 2;
      tr('j1', [[0, { o: 0, x: mid - j1.x }], [15.3, { o: 0, x: mid - j1.x }], [15.45, { o: 1 }, LIN], [16.1, { x: 0 }, TRAVEL], [19.2, { o: 1, x: 0 }], [19.5, { o: 0 }, EXIT]]);
      tr('j2', [[0, { o: 0, x: mid - j2.x }], [15.3, { o: 0, x: mid - j2.x }], [15.45, { o: 1 }, LIN], [16.1, { x: 0 }, TRAVEL], [19.2, { o: 1, x: 0 }], [19.5, { o: 0 }, EXIT]]);
      /* Production (20-30): the world lands them and runs the clock; the product says when each is done */
      tr('t3', life(27.2, 29.5));
      tr('t4', life(28.8, 29.5));
      /* Operations (30-40): Task actions from the job's dots, Notify courier, the request sent, marked done */
      tr('done', life(32.6, 39.3));
      var mr = rect(q('menu')), dots = rect(q('dots'));
      q('menu').style.transformOrigin = E.U(dots.x + dots.w / 2 - mr.x) + ' ' + E.U(dots.y + dots.h / 2 - mr.y);
      tr('menu', [[0, { o: 0, s: .96 }], [33.5, { o: 0, s: .96 }], [33.75, { o: 1, s: 1 }], [35.0, { o: 1, s: 1 }], [35.2, { o: 0, s: .98 }, EXIT]]);
      tr('courhl', on(34.2));
      tr('cour', life(35.3, 39.3));
      tr('csent', pop(36.0));
      var travel = rect(q('slide')).w - 12 - 44;
      tr('knob', [[0, { x: 0 }], [36.8, { x: 0 }], [37.5, { x: travel }, TRAVEL]]);
      tr('slabel', [[0, { o: 1 }], [36.9, { o: 1 }], [37.2, { o: 0 }, LIN]]);
      tr('knobok', on(37.5));
      tr('sdone', [[0, { o: 0, x: -8 }], [37.5, { o: 0, x: -8 }], [37.5 + D_IN, { o: 1, x: 0 }]]);
      /* Shipping (40-50): Seur has it; the client's own email, its tracker catching up */
      tr('track', life(42.6, 49.3));
      tr('shp', pop(43.2));
      for (i = 0; i < 3; i++) tr('ur' + i, rise(43.4 + i * .06));
      tr('mail', life(44.6, 49.3));
      tr('auto', pop(45.2));
      tr('mfill', [[0, { sx: 0 }], [45.6, { sx: 0 }], [46.1, { sx: 1 / 3 }, TRAVEL], [46.4, { sx: 1 / 3 }], [46.9, { sx: 2 / 3 }, TRAVEL]]);
      [45.5, 46.1, 46.9].forEach(function (t0, k) { tr('mn' + k, on(t0)); });
      tr('mbtn', [[0, { o: 0, y: 6 }], [47.4, { o: 0, y: 6 }], [47.4 + D_IN, { o: 1, y: 0 }]]);
      /* the owner (50-60): the week grows by the order; Thursday's free slot, offered, fills; a rush order arrives */
      var own = q('own'), oh = rect(own).h; own.style.top = E.U(AG.cap - 14 - oh);   /* up against the caption, over the screen if it must */
      q('t5').style.top = E.U(AG.cap - 14 - oh - rect(q('t5')).h - 12);
      tr('own', life(52.6, 59.4));
      grow('oh1', .9, 53.3, 'sx'); grow('oh2', .9, 53.5, 'sx'); grow('ohc', .96, 54.0, 'sy');
      tr('ogap', [[0, { o: 0 }], [54.8, { o: 0 }], [55.05, { o: 1 }], [57.4, { o: 1 }], [57.6, { o: 0 }, EXIT]]);
      tr('oins', [[0, { o: 0, y: 12 }], [55.2, { o: 0, y: 12 }], [55.2 + D_IN, { o: 1, y: 0 }]]);
      var otravel = rect(q('oslide')).w - 12 - 44;
      tr('oknob', [[0, { x: 0 }], [56.2, { x: 0 }], [56.9, { x: otravel }, TRAVEL]]);
      tr('oslabel', [[0, { o: 1 }], [56.3, { o: 1 }], [56.6, { o: 0 }, LIN]]);
      tr('oknobok', on(56.9));
      tr('osdone', [[0, { o: 0, x: -8 }], [56.9, { o: 0, x: -8 }], [56.9 + D_IN, { o: 1, x: 0 }]]);
      grow('ohg', .6, 57.2, 'sx');
      tr('t5', life(58.0, 59.4));
      return { tracks: T, switches: [0] };
    }
  };
  var tf = null;
  function frames(G, e) {
    if (!P) return;
    AG = teamGeo(G);
    e.tf.innerHTML = ''; CORE.place(e.tf, [0, 0, G.V[2], G.V[3]]); e.tf.style.setProperty('--ah', AG.H.toFixed(2));
    tf = E.create(P_TEAM, false); e.tf.appendChild(tf.el); tf.init();
  }
  function seek(b) {
    var t = teamT(b);
    if (tf) { CORE.show(els.tf, t != null); if (t != null) tf.seek(t); }
    return { t: t };
  }

  /* --- the caption card: the order, in the product's own view of it -------
     Not a drawing's title block: #39208 as Production Hub shows an order, a
     timeline of its teams.
     Its progress is the scroll's: in the problem act the line is in pieces,
     one per app, and each app gives its own answer; then the pieces close up
     and the order moves team by team; at the end it's live. */
  var STAGES = [['Accounts', '08:31', 'Accepted'], ['Pre-press', '09:02', 'Scheduled'], ['Production', '10:45', 'Printed'],
                ['Operations', '14:05', 'Courier notified'], ['Shipping', '17:56', 'Shipped']];
  var ANSWERS = ['Accepted', '—', 'Unscheduled', 'Unassigned', 'Ordered'];   /* each app's own answer about #39208 */
  /* the order's progress: nodes done (0..5), continuous; join: the pieces closed up (0..1); answers: each app's answer showing */
  function progress(b) {
    var a = at(b), k = BI[a.id] - BI.accounts;
    var pos = k < 0 ? 0 : k < STAGES.length ? k + seg(a.u, .25, .75) : STAGES.length;
    var join = a.id === 'shop' ? 1 : a.id === 'apps' ? 1 - seg(a.u, .2, .6) : a.id === 'pieces' ? 0 : a.id === 'accounts' ? seg(a.u, 0, .22) : 1;
    var ans = a.id === 'pieces' ? seg(a.u, .15, .45) : a.id === 'accounts' ? 1 - seg(a.u, 0, .12) : 0;
    var state = k < 0 ? (a.id === 'pieces' ? '—' : 'New order') : pos >= 1 ? STAGES[Math.min(STAGES.length, Math.floor(pos)) - 1][2] : 'New order';
    if (a.id === 'every' && a.u > .5) state = 'Live';
    return { pos: pos, join: join, ans: ans, state: state };
  }
  function head() {
    return '<div class="ph-cap__h"><span class="ph-cap__o"><i></i>#39208 · Brownie</span>' +
      '<span class="ph-cap__p"><span class="st-roll" data-roll="state"></span></span></div>';
  }
  function timelineHTML() {
    var h = '<div class="ph-cap ph-tl">' + head() + '<div class="ph-tl__track">', k;
    for (k = 0; k < STAGES.length - 1; k++) h += '<span class="ph-tl__s" style="left:' + (k * 25) + '%"><i></i></span>';
    for (k = 0; k < STAGES.length; k++) h += '<span class="ph-tl__n" style="left:' + (k * 25) + '%"><b></b></span>';
    h += '</div><div class="ph-tl__labels">';
    for (k = 0; k < STAGES.length; k++)
      h += '<span class="ph-tl__l ph-tl__l--' + (k ? k < STAGES.length - 1 ? 'm' : 'r' : 'l') + '" style="left:' + (k * 25) + '%"><em>' + STAGES[k][0] + '</em>' +
           '<span class="ph-tl__sub"><u>' + STAGES[k][1] + '</u><s>' + ANSWERS[k] + '</s></span></span>';
    return h + '</div></div>';
  }
  var CAPTION = timelineHTML();
  var T = null, els = null, lastI = 0;
  function caption(cam, b) {
    var a = at(b), i = BI[a.id], dir = i >= lastI ? 1 : -1; lastI = i;
    var P = progress(b), n = STAGES.length;
    roll(T.state, P.state, dir);
    T.cap.classList.toggle('is-live', P.state === 'Live');
    T.cap.style.setProperty('--join', P.join.toFixed(3));
    T.cap.style.setProperty('--ans', P.ans.toFixed(3));
    T.segs.forEach(function (e, k) { e.style.setProperty('--f', clamp(P.pos - 1 - k).toFixed(3)); });
    T.nodes.forEach(function (e, k) {
      e.classList.toggle('is-done', P.pos >= k + 1);
      e.classList.toggle('is-now', P.pos > k && P.pos < k + 1 && P.join >= 1);
    });
    T.labels.forEach(function (e, k) { e.classList.toggle('is-done', P.pos >= k + 1); });
  }

  CORE.run({
    beats: BEATS,
    world: { Renderer: SC.Renderer, whenReady: SC.whenReady, load: SC.load },
    intro: { end: 2400 },
    geometry: geometry, camAt: camAt, stateAt: stateAt, overlays: OVS,
    hosts: '<div class="ph-tf"></div>',
    caption: { html: CAPTION, update: caption },
    build: function (e) {
      els = e;
      var q = function (s) { return e.stage.querySelector(s); };
      var all = function (s) { return Array.prototype.slice.call(e.stage.querySelectorAll(s)); };
      e.tf = q('.ph-tf');
      T = { cap: q('.ph-cap'), state: q('[data-roll="state"]'), segs: all('.ph-tl__s'), nodes: all('.ph-tl__n'), labels: all('.ph-tl__l') };
    },
    layout: function (g, e) { els = e; frames(g, e); },
    seek: seek,
    destroy: function () { els = null; tf = null; },
    marks: 'print'
  });
})();
