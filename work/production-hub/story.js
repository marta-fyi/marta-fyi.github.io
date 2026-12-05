/* HP PrintOS Production Hub -- the scroll story, in three acts and eleven frames.
 *
 *   The problem      1  the shop      Every order passes from team to team.
 *                    2  outside       PrintOS ran the presses; the rest lived outside it.
 *                    3  the pieces    The same order, a different story in each place.
 *   Team by team     4  accounts      The quote accepted and paid, as it happens.
 *   (order #39208)   5  pre-press     Approved; the order splits into its print and its cut.
 *                    6  production    Both land in the schedule's free slots.
 *                    7  operations    The courier is called from the same order.
 *                    8  shipping      Shipped; the client can follow it.
 *                    9  owner         The week as it is: a free slot, sold.
 *   What it adds up to 10 every team  A change in one place reaches every job it touches.
 *                   11  every job     Each job carries its whole story.
 *
 * The problem is a desktop (story-desktop.js): the old PrintOS in Safari, one
 * press's status and nothing else, under the tools where the rest of every
 * order lived -- a quotes sheet, the inbox, the shared drive, a team chat, a
 * planner, a board, a dispatch log, a weekly report. They open over it, one
 * after another; the hunt brings each to the front with the order's piece
 * in it; Mission Control spreads them out, each with its own name for the
 * order. Then everything flies into the one window (story-browser.js), which
 * loads the Production Hub (story-scene.js): its rail stays put and the work
 * area slides from team to team, the order selected where it is.
 * One change to the order a beat. The narration is one floating card, a
 * sentence at a time, in a corner of the window each beat picks to keep the
 * action clear.
 *
 * The narration tells what the product lets each team do; never what its
 * designer did (that's in Read more), and no numbers. The engine is
 * work/_shared/story-core.js.
 */
(function () {
  'use strict';

  var SC = window.PHScene, CORE = window.StoryCore, BR = window.PHBrowser, S = window.PHScreens, DK = window.PHDesktop;
  if (!document.querySelector('.st-run') || !SC || !CORE || !BR || !S || !DK || !window.PHVehicle) return;

  /* --- beats ------------------------------------------------------------ */
  /* tell: the beat's sentence, said as the scroll reaches it; label: the small
     line over it; corner: where the card sits in the window (bl, br, tl, tr).
     hold: where in its beat the page rests. index.html's plain read captions
     its stills with the same sentences. */
  var BEATS = [
    { id: 'shop', w: 1.1, kick: CORE.HP_MARK + 'PrintOS Production Hub', corner: 'bl', tell: 'Every order in a print shop passes from team to team, from the first quote to the van at the door.', hold: [0, .6] },
    { id: 'outside', w: 1.6, label: 'The problem', corner: 'bl', tell: 'PrintOS ran the printers, but the rest of every order lived outside it, in spreadsheets, shared folders, inboxes and chats.', hold: [.1, .9] },
    { id: 'pieces', w: 1.4, label: 'The problem', corner: 'bl', tell: 'So each place told a different story about the same order, and nobody could see the whole job.', hold: [.1, .92] },
    { id: 'accounts', w: 2.0, label: 'Accounts', corner: 'br', tell: 'Now the order is the platform: a client uploads the files, accepts the quote and pays, and accounts see the whole order as it happens.', hold: [.6, .92] },
    { id: 'prepress', w: 1.3, label: 'Pre-press', corner: 'bl', tell: 'Pre-press approves it for production, and the order splits into the print and the cut it needs.', hold: [.1, .9] },
    { id: 'production', w: 1.4, label: 'Production', corner: 'bl', tell: 'Production sees both land in the free slots of the schedule, the print on one printer and the cut right after it.', hold: [.1, .9] },
    { id: 'operations', w: 1.2, label: 'Operations', corner: 'br', tell: 'Operations call the courier from the same order and mark their task done.', hold: [.1, .9] },
    { id: 'shipping', w: 1.2, label: 'Shipping', corner: 'bl', tell: 'When the courier picks it up, the client is told automatically, with a link to follow it.', hold: [.1, .9] },
    { id: 'owner', w: 1.4, label: 'Owner', corner: 'bl', tell: 'And the owner sees the week as it is: where the machines are busy, where there’s room, and which slot to sell next.', hold: [.1, .92] },
    { id: 'one', w: 1.4, label: 'Every team', corner: 'bl', tell: 'Every team now works from the same order, so a change made in one place reaches every job it touches.', hold: [.1, .92] },
    { id: 'every', w: 1.8, label: 'Every job', corner: 'bl', tell: 'From the first request to the final delivery, each job carries its whole story, and the automation lives in the workflow itself.', hold: [.1, .97] }
  ];
  var BI = {}; BEATS.forEach(function (bt, i) { BI[bt.id] = i; });

  /* cubic-bezier(.45, 0, .15, 1): slow off the mark, long glide in */
  function bez(x1, y1, x2, y2) {
    function c(a, b, t) { return ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t; }
    return function (x) {
      if (x <= 0) return 0; if (x >= 1) return 1;
      var lo = 0, hi = 1, t = x;
      for (var n = 0; n < 24; n++) { var v = c(x1, x2, t); if (Math.abs(v - x) < 1e-5) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
      return c(y1, y2, t);
    };
  }
  var GLIDE = bez(.45, 0, .15, 1), seg = CORE.seg;
  function B(id, x) { return BI[id] + x; }   /* a point in the story: beat id, x of the way through it */

  /* --- the opening: the desktop ----------------------------------------------- */
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  var ORDER0 = [4, 7, 0, 5, 1, 2, 6, 3];   /* back to front: the order the windows open in (story-desktop.js WINS) */
  var OPEN0 = 650, OPEN_DT = 130, OPEN_D = 240;   /* on load: ms to the first window opening, between windows, each one's growth */
  var NW = 8;
  var HUNT = [1, 4, 7, 5, 0, 6, 2, 3];   /* the hunt, top to bottom: each window comes forward in turn, so every title bar (and its tag) stays in view */
  function desktopAt(b, introT) {
    var open = [], order = ORDER0.slice(), key = -1, sel = [], labels = [], into = [], n;
    var played = introT == null || introT === Infinity;
    /* the windows open over the old PrintOS, one after another; the newest is in front */
    ORDER0.forEach(function (w, k) { var t0 = OPEN0 + k * OPEN_DT; open[w] = played ? 1 : ease((introT - t0) / OPEN_D); if (open[w] > 0) key = w; });
    /* the hunt: each comes to the front in turn, its piece of the order selected */
    HUNT.forEach(function (w, n) { if (past(b, 'outside', .1 + n * .1)) { order.splice(order.indexOf(w), 1); order.push(w); key = w; sel[w] = 1; } });
    /* each place's own name for the order: a tag on each window, one after another (the old PrintOS's last); each
       stays until, at the pum, it leaves as a piece of the order */
    HUNT.concat([NW]).forEach(function (w, n) { labels[w] = b >= B('pieces', .1 + n * .06) && b < pumAt(w) ? 1 : 0; });
    /* the pum: each window docks into its team's place in the hub, one after another */
    for (n = 0; n < NW; n++) into[n] = b < B('accounts', 0) ? 0 : GLIDE(seg(b, pumAt(n), pumAt(n) + WIN_D));
    if (past(b, 'accounts', 0)) key = -1;
    return { open: open, order: order, key: key, sel: sel, tags: labels, dock: into };
  }

  /* --- the pum: the tools connect, the old PrintOS becomes the hub, the order assembles ------------- */
  /* the docking order (the old page first, then the windows), and where each goes: its team's rail item
     (story-screens.js RAIL), or the messages icon (-1) */
  var DOCK_SEQ = [NW, 0, 2, 4, 5, 6, 7, 1, 3];
  var DOCK_TO = [0, -1, 1, -1, 2, 3, 4, 5, 2];   /* sheet, mail, files, chat, planner, board, dispatch, report; the old page */
  var DOCK0 = .1, DOCK_DT = .03, WIN_D = .12, TAG_D = .16;
  function pumAt(n) { return B('accounts', DOCK0 + DOCK_SEQ.indexOf(n) * DOCK_DT); }   /* when tool n (NW: the old page) docks */
  function iconXY(t) {   /* a rail item's (or the messages icon's) centre, on screen */
    var x = t < 0 ? 1429 : 39, y = t < 0 ? 56 : S.RAIL_Y[S.RAIL[t]];
    return [VV[0] + x * KV, VV[1] + y * KV];
  }
  /* the pieces: each tag reshapes into Brownie's card on the empty work area; the card waits there for Accounts */
  var ACC_IN = .5, ACC_D = .14;   /* Accounts slides in under the card */
  function pumVehicles(b) {
    var R = SC.cur(), list = [];
    if (!R || !TAGR || b < pumAt(NW) || b >= B('accounts', ACC_IN + ACC_D)) return list;
    if (!R.docks) R.measure();
    var d = R.docks.acc[0], card = { key: 'card', rect: [VV[0] + d.x * KV, VV[1] + d.y * KV, d.w * KV, d.h * KV], r: d.r * KV, scale: KV, make: function () { return R.clone('acc', 0); } };
    var landed = false;
    DOCK_SEQ.forEach(function (n) {
      var h = GLIDE(seg(b, pumAt(n), pumAt(n) + TAG_D));
      if (h >= 1) { landed = true; return; }
      if (h > 0) list.push({ a: { key: 'tag' + n, rect: TAGR[n], r: 11, scale: 1, make: function () { return DESK.tagNode(n); } }, b: card, h: h, late: true });
    });
    if (landed) list.unshift({ a: card, b: card, h: 1 });
    return list;
  }


  /* --- the hub: the order's journey, team to team --------------------------------- */
  /* where the order is on each screen (story-scene.js DOCKS), and which screen that is */
  var DOCK_PANE = { acc: 0, 'pp-info': 1, 'pp-tasks': 1, prod: 2, ops: 3, 'ops-done': 3, ship: 4, own: 5 };
  /* the journey: [when the hop starts, how long, from, to]. Each hop is the vehicle reshaping from one of the
     order's forms into the next; where they're on different screens, the work area slides with it, the same
     length, so the vehicle travels a straight line while the screens move underneath (the rail item pressed first) */
  var JOURNEY = [
    [B('prepress', .12), .3, 'acc', 'pp-info'], [B('prepress', .62), .16, 'pp-info', 'pp-tasks'],
    [B('production', .12), .3, 'pp-tasks', 'prod'], [B('operations', .12), .3, 'prod', 'ops'],
    [B('shipping', .12), .3, 'ops-done', 'ship'], [B('owner', .12), .3, 'ship', 'own'], [B('one', .1), .38, 'own', 'prod'],
    [B('every', .1), .14, 'prod', 'acc'], [B('every', .3), .1, 'acc', 'pp-info'], [B('every', .46), .1, 'pp-info', 'prod'],
    [B('every', .62), .1, 'prod', 'ops-done'], [B('every', .78), .1, 'ops-done', 'ship']];
  var MOVES = [[B('accounts', ACC_IN), -1, 0, ACC_D]];   /* the hub's work area starts empty: Accounts slides in under the order */
  JOURNEY.forEach(function (j) { var a = DOCK_PANE[j[2]], z = DOCK_PANE[j[3]]; if (a !== z) MOVES.push([j[0], a, z, j[1]]); });
  var TAPR = .06;
  function paneAt(b) {
    var p = -1, on = -1, press = -1;
    MOVES.forEach(function (m) {
      if (b >= m[0]) { p = m[1] + (m[2] - m[1]) * GLIDE(seg(b, m[0], m[0] + m[3])); on = m[2]; }
      else if (b >= m[0] - TAPR) press = m[2];
    });
    return { p: p, on: on, press: press };
  }
  /* where the order rests now (a dock), or null mid-hop; and the hops under way */
  function journeyAt(b) {
    var rest = past(b, 'accounts', ACC_IN + ACC_D) ? 'acc' : null, hops = [];
    JOURNEY.forEach(function (j, n) {
      var h = GLIDE(seg(b, j[0], j[0] + j[1]));
      if (h >= 1) rest = j[3]; else if (h > 0) { rest = null; hops.push({ n: n, from: j[2], to: j[3], h: h }); }
    });
    return { rest: rest, hops: hops };
  }
  /* the vehicles: one per piece of each hop under way, in screen px (the strip at p) */
  function vehiclesAt(J, p) {
    var R = SC.cur(), list = [], hide = [];
    if (!R || !J.hops.length) return { list: list, hide: hide };
    if (!R.docks) R.measure();
    var k = KV, V0 = VV[0], V1 = VV[1];
    function side(name, i, n, ab) {
      var d = R.docks[name][i];
      return { key: n + ab + name + i, rect: [V0 + (d.x + (d.pane - p) * SC.PITCH) * k, V1 + d.y * k, d.w * k, d.h * k], r: d.r * k, scale: k,
               make: function () { return R.clone(name, i); } };
    }
    J.hops.forEach(function (hp) {
      var A = R.docks[hp.from], Z = R.docks[hp.to], m = Math.max(A.length, Z.length);
      for (var j = 0; j < m; j++) list.push({ a: side(hp.from, Math.min(j, A.length - 1), hp.n, 'a'), b: side(hp.to, Math.min(j, Z.length - 1), hp.n, 'b'), h: hp.h });
      hide.push(hp.to);   /* the source stays on its screen (that team keeps its form of the order); the destination waits for the vehicle */
    });
    return { list: list, hide: hide };
  }

  /* --- the state, beat by beat ----------------------------------------------------- */
  function past(b, id, x) { return b >= B(id, x); }
  function during(b, id0, x0, id1, x1) { return b >= B(id0, x0) && b < B(id1, x1); }
  var TOLD = [3, 4, 0, 1, 5];   /* the teams Printer 2 stopping touches, in the order they're told */
  var CHROME = null, VEH = null;
  function stateAt(b, F, ctx) {
    var hub = past(b, 'accounts', .02), all = past(b, 'every', .1), c = [[], [], [], [], [], []], i, introT = ctx.introT;
    /* the order rests on one screen at a time, selected there; at the end, selected on every screen */
    var J = journeyAt(b), at = J.rest;
    if (at === 'acc' || all) c[0].push('is-sel');
    if (at === 'pp-info' || all) c[1].push('is-sel');
    if (at === 'pp-tasks') c[1].push('is-sel2');
    if (at === 'prod' || all) c[2].push('is-sel');
    if (at === 'ops' || at === 'ops-done' || all) c[3].push('is-sel');
    if (at === 'ship' || all) c[4].push('is-sel');
    if (at === 'own' || all) c[5].push('is-sel');
    /* Accounts: the quote accepted; paid */
    if (past(b, 'accounts', .72)) c[0].push('is-accepted');
    if (past(b, 'accounts', .82)) c[0].push('is-paid');
    /* Pre-press: Approve tapped; approved; it splits into its tasks (present from the hop's start, hidden until the vehicle lands) */
    if (during(b, 'prepress', .5, 'prepress', .56)) c[1].push('is-tap');
    if (past(b, 'prepress', .54)) c[1].push('is-approved');
    if (past(b, 'prepress', .62)) c[1].push('is-split');
    /* Production: the free slots light as the runs arrive; they land; the clock runs on and each one is done */
    if (during(b, 'production', .12, 'production', .42)) c[2].push('is-lit');
    if (past(b, 'production', .12)) c[2].push('is-landed');
    var now = b < B('production', .5) ? 9.5 : b < B('production', .85) ? 9.5 + 2.1 * seg(b, B('production', .5), B('production', .85)) : 11.6;
    /* Operations: #39208's card in On Going (from the hop's start); its actions; Notify courier; to Completed */
    if (past(b, 'operations', .12)) c[3].push('is-ours');
    if (during(b, 'operations', .5, 'operations', .74)) c[3].push('is-menu');
    if (during(b, 'operations', .62, 'operations', .74)) c[3].push('is-tapnc');
    if (past(b, 'operations', .78)) c[3].push('is-moved');
    /* Shipping: Ordered, then Printed once Production is done, then Shipped */
    if (past(b, 'production', .95)) c[4].push('is-printed');
    if (past(b, 'shipping', .56)) c[4].push('is-shipped');
    /* the owner: Thursday's free Printer 2 slot; offered; filled */
    if (past(b, 'owner', .5)) c[5].push('is-free');
    if (past(b, 'owner', .62)) c[5].push('is-offered');
    if (past(b, 'owner', .76)) c[5].push('is-filled');
    if (all) { c[5].push('is-all'); c[1].push('is-all'); }
    /* every team: Printer 2 stops and its later jobs move to Printer 3; each team it touches is told, one after another */
    if (past(b, 'one', .52)) { c[2].push('is-stop'); c[5].push('is-stop'); }
    if (past(b, 'one', .58)) c[2].push('is-wave');
    var told = [];
    TOLD.forEach(function (t, n) { if (past(b, 'one', .64 + n * .05)) { told.push(t); c[t].push('is-wave'); } });
    var pa = paneAt(b);
    /* the window: idle while another window is in front; in Mission Control it joins the grid; the hub loads in it */
    var D = desktopAt(b, introT);
    D.to = []; for (i = 0; i < NW; i++) D.to.push(iconXY(DOCK_TO[i]));
    DESK_ST = D;
    CHROME = { addr: 'printos.com', load: introT != null && introT !== Infinity ? seg(introT, 80, 560) : 1, idle: D.key >= 0 };
    /* the hub's frame slides in over the old page; each team's item (and the messages icon) lights as its tool lands */
    var frame = b < B('accounts', 0) ? 0 : GLIDE(seg(b, B('accounts', .02), B('accounts', .12)));
    var lit = [0, 0, 0, 0, 0, 0], msg = 0;
    DOCK_SEQ.forEach(function (n) { if (b >= pumAt(n) + WIN_D) { if (DOCK_TO[n] < 0) msg = 1; else lit[DOCK_TO[n]] = 1; } });
    VEH = vehiclesAt(J, pa.p);
    var pum = pumVehicles(b);
    if (pum.length) { VEH.list = pum.concat(VEH.list); VEH.hide.push('acc'); }
    if (b >= B('accounts', 0) && b < B('accounts', ACC_IN + ACC_D)) VEH.hide.push('acc');
    return { introT: introT, mode: hub ? 'hub' : 'old', pane: pa.p, hide: VEH.hide, frame: frame, lit: lit, msg: msg,
             old: b < B('accounts', 0) ? 0 : GLIDE(seg(b, pumAt(NW), pumAt(NW) + WIN_D)),
             rail: { on: pa.on, press: pa.press, told: told, bell: told.length }, now: now, cls: c.map(function (l) { return l.join(' '); }) };
  }

  /* --- the engine ------------------------------------------------------------------ */
  var BRW = null, DESK = null, VHC = null, WIN = [0, 0, 1, 1], VV = [0, 0, 1, 1], KV = 1, DESK_ST = null, TAGR = null;
  function geometry(g) {
    if (!BRW) return;
    var r = BRW.layout(g.W, g.SH);
    g.frame = r.win.slice(); g.V = r.content.slice();   /* the page: the window under its toolbar */
    g.F = { k: g.V[2] / SC.SCR.w };
    WIN = r.win.slice(); VV = g.V.slice(); KV = g.F.k;
    DESK.layout(g.W, g.SH, WIN, [g.V[0] + 690 * g.F.k, g.V[1] + 32 * g.F.k]);   /* the old PrintOS's tag: in its header, beside its nav */
    TAGR = []; for (var n = 0; n <= NW; n++) TAGR.push(DESK.tagRect(n));   /* where the order's pieces start from */
  }
  CORE.run({
    beats: BEATS,
    world: { Renderer: SC.Renderer, whenReady: SC.whenReady, load: SC.load },
    intro: { end: OPEN0 + NW * OPEN_DT + OPEN_D + 200 },
    geometry: geometry,
    camAt: function (b, F) { return { cx: 0, cy: 0, k: F.k }; },
    stateAt: stateAt,
    build: function (e) { BRW = BR.create(e.stage); DESK = DK.create(e.stage); VHC = window.PHVehicle.create(e.stage); },
    seek: function () { if (BRW && CHROME) BRW.set(CHROME); if (DESK && DESK_ST) DESK.set(DESK_ST); if (VHC && VEH) VHC.set(VEH.list); return null; },
    destroy: function () { BRW = null; DESK = null; VHC = null; },
    narrator: 'card', card: function (k) { return BEATS[k].corner; }, cardBox: function (G) { return G.V; },
    marks: 'none'
  });
})();
