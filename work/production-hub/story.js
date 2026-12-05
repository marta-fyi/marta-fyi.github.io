/* HP PrintOS Production Hub -- the scroll story, fifteen beats in one Safari window.
 *
 *   The old PrintOS   1 quotes      Every order passes from team to team (Print Beat: one press, no orders).
 *   (Marta's script)  2 mail        A payment, its only proof an email.
 *                     3 won         The quote updated by hand, in a spreadsheet.
 *                     4 files       Which file is the last one?
 *                     5 sched       Planned again, its number typed in again.
 *                     6 ink         The press warns, not knowing the job.
 *                     7 chat        The customer asks; the answer is somewhere else.
 *                     8 problem     Six tools, six names for the same job.
 *   The PUM           9 new         The old PrintOS turns into the new one; the tools go home; the order is built.
 *   The hub          10 accounts    The order settles into Accounts.
 *   (order #39208)   11 prepress    Approved, it splits into its print and its cut.
 *                    12 production  Planned automatically; the jobs in the way move.
 *                    13 operations  The courier called from the same order.
 *                    14 shipping    Shipped; the customer's question answered.
 *   The end          15 overview    Every team meets on one page.
 *
 * The intro is a desktop around the window (story-desktop.js): the old PrintOS, Print Beat, under the tools where
 * the rest of every order lived -- Mail, the quotes spreadsheet, Files, the planner, the press's and the customer's
 * notifications -- each with its own name for the job. At the PUM the page becomes the Production Hub
 * (story-scene.js) under them, each tool goes home into its team's place, and its name becomes a part of the order.
 * From there the order is the vehicle (story-vehicle.js), hopping from team to team while the work area slides; at
 * the end Shipping shrinks into its tile on the Overview, the page every team meets on, which stays up.
 * The narration is one floating card, a sentence a beat, in a corner of the window each beat picks.
 *
 * The narration tells what the product lets each team do; never what its designer did (that's in Read more), and
 * no numbers. The engine is work/_shared/story-core.js.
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
    { id: 'quotes', w: 1.1, kick: CORE.HP_MARK + 'PrintOS Production Hub', corner: 'bl', tell: 'Every order in a print shop passes from team to team, from the first quote to the van at the door.', hold: [0, .6] },
    { id: 'mail', w: 1.2, label: 'Mail', corner: 'br', tell: 'It starts with a payment. The only proof is an email.', hold: [.1, .9] },
    { id: 'won', w: 1.1, label: 'Quotes', corner: 'bl', tell: 'Then someone updates the quote by hand, in a spreadsheet.', hold: [.1, .9] },
    { id: 'files', w: 1.2, label: 'Files', corner: 'bl', tell: 'Which file is the last one? The names don’t say, so people check dates.', hold: [.1, .9] },
    { id: 'sched', w: 1.2, label: 'Scheduler', corner: 'bl', tell: 'The job is planned in a separate planner, and its number is typed in again.', hold: [.1, .9] },
    { id: 'ink', w: 1.0, label: 'Press', corner: 'bl', tell: 'The press warns that ink is low, but it doesn’t know which job is running.', hold: [.1, .9] },
    { id: 'chat', w: 1.0, label: 'Chat', corner: 'bl', tell: 'Meanwhile the customer asks where their banners are. The answer is in yet another tool.', hold: [.1, .9] },
    { id: 'problem', w: 1.3, label: 'The problem', corner: 'bl', tell: 'Six tools, six names for the same job. None of them has the whole story.', hold: [.1, .92] },
    { id: 'new', w: 3.0, label: 'The new PrintOS', corner: 'bl', tell: 'In the new PrintOS, one order carries its whole story, from first request to delivery.', hold: [.92, .99] },
    { id: 'accounts', w: 1.1, label: 'Accounts', corner: 'bl', tell: 'Now the order is the platform: a client uploads the files, accepts the quote and pays, and accounts see the whole order as it happens.', hold: [.1, .9] },
    { id: 'prepress', w: 1.3, label: 'Pre-press', corner: 'bl', tell: 'Pre-press approves it for production, and the order splits into the print and the cut it needs.', hold: [.1, .9] },
    { id: 'production', w: 1.6, label: 'Production', corner: 'bl', tell: 'Production sees both planned automatically, and the jobs around them move to make room, each one updated for its team.', hold: [.1, .9] },
    { id: 'operations', w: 1.2, label: 'Operations', corner: 'br', tell: 'Operations call the courier from the same order and mark their task done.', hold: [.1, .9] },
    { id: 'shipping', w: 1.4, label: 'Shipping', corner: 'bl', tell: 'When the courier picks it up, the client is told automatically, with a link to follow it.', hold: [.1, .9] },
    { id: 'overview', w: 2.0, label: 'Overview', corner: 'br', tell: 'Every team meets on one page: every order, where it is and what comes next, from the first quote to the van at the door.', hold: [.1, .97] }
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

  /* --- the intro: the old PrintOS, and the tools around it (Marta's script) -------- */
  function ease(x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function slide(b, id, x0, x1) { return GLIDE(seg(b, B(id, x0), B(id, x1))); }
  function typed(text, b, id, x0, dx) { var n = 0; for (var i = 0; i < text.length; i++) if (b >= B(id, x0 + i * dx)) n = i + 1; return text.slice(0, n); }
  var FILE_HOPS = DK.FILE_HOPS;
  /* the old PrintOS, Print Beat: the cyan cartridge drops and warns as the press's banner comes in */
  function printBeatAt(b) { return { low: past(b, 'ink', .14) }; }
  function desktopAt(b) {
    var key = -1, n;
    /* Mail slides in from the left, scrolls to the payment, opens it; slides back out as the quotes come in */
    var mail = { in: past(b, 'won', 0) ? 1 - slide(b, 'won', .04, .24) : slide(b, 'mail', .04, .3), peek: 0 };
    var mst = { scroll: ease(seg(b, B('mail', .36), B('mail', .6))), open: past(b, 'mail', .66) };
    if (past(b, 'mail', .04)) key = 1;
    /* the quotes spreadsheet slides in from the left after it: Brownie's status cell selected, Won typed in by hand, Enter */
    var sheet = { in: slide(b, 'won', .1, .34), peek: 0 };
    var sh = { sel: past(b, 'won', .38) && !past(b, 'new', .1), text: typed('Won', b, 'won', .46, .07), won: past(b, 'won', .74) };
    if (past(b, 'won', .1)) key = 0;
    /* Files slides in from the right; the selection hops through the versions, settles on the newest */
    var files = { in: slide(b, 'files', .04, .3), peek: 0 }, hop = -1;
    FILE_HOPS.forEach(function (r, k) { if (past(b, 'files', .36 + k * .07)) hop = r; });
    if (past(b, 'files', .04)) key = 2;
    /* the scheduler slides up from the bottom; the job number typed into a free slot; the block */
    var sched = { in: slide(b, 'sched', .04, .3), peek: 0 };
    var sst = { caret: past(b, 'sched', .36) && !past(b, 'sched', .72), text: past(b, 'sched', .72) ? '' : typed('8812', b, 'sched', .42, .06), block: past(b, 'sched', .72) };
    if (past(b, 'sched', .04)) key = 3;
    /* the press: a banner drops in, holds, leaves right; the customer: a banner that stays */
    var ink = { in: slide(b, 'ink', .1, .26), out: past(b, 'problem', 0) ? 1 - slide(b, 'problem', .05, .3) : slide(b, 'ink', .62, .8) };
    var chat = { in: slide(b, 'chat', .1, .28), out: 0 };
    /* the problem: every window pulls back to its edge; each tool's own name for the job, one after another */
    var pull = slide(b, 'problem', .05, .3);
    if (pull > 0) { mail.in = pull; mail.peek = 1; sheet.peek = pull; files.peek = pull; sched.peek = pull; key = -1; }   /* Mail, gone since the quotes came in, comes back to its edge */
    var tags = [];
    for (n = 0; n < 6; n++) tags[n] = past(b, 'problem', .32 + n * .06) && b < pumAt(n) ? 1 : 0;
    /* the transformation: each docks into its team's place in the hub */
    var dock = [0, 1, 2, 3, 4, 5].map(function (t) { return b < B('new', 0) ? 0 : GLIDE(seg(b, pumAt(t), pumAt(t) + WIN_D)); });
    var gone = dock.map(function (f, t) { return t !== 4 && f > 0; });   /* a vehicle carries it into its widget */
    return { win: [sheet, mail, files, sched], key: key, sheet: sh, mail: mst, file: hop, sched: sst, toast: [ink, chat], tags: tags, dock: dock, gone: gone };
  }

  /* --- the transformation (the pum): the old PrintOS becomes the new one, built right where it lives ------------- */
  /* A, the frame, under the tools: the hub's top bar comes down over Print Beat's (the HP mark travels into it) and its
     rail grows down over the old one; then the work area is Accounts' -- its frame only -- and the Print Beat page
     itself shrinks into Accounts' Printing: the press's page becomes the dashboard's printing.
     B, the tools build their widgets, one at a time, in the intro's order: each window reshapes into its widget
     (the spreadsheet the clients' cards, Brownie's an empty frame; Mail the messages; Files my tasks; the planner the
     month), the press's banner docks into the bell, the chat's lands as Laia's message on top of the others; and each
     tag flies into its own part of Brownie's card in its place (story-screens.js CL_SLOTS: the order, paid, what's
     printed, the due date, the progress, who's on it). C, Accounts, built; Beat 10 selects the order there */
  var BAR = [.03, .13], RAIL_IN = [.09, .2], PAGE = [.18, .32];
  var NT = 6, STEP0 = .3, STEP_DT = .085, WIN_D = .12, TAG_D = .15, LIT_REST = STEP0 + 5 * STEP_DT + TAG_D + .02;   /* the last part has landed */
  var WIDGET = ['w-clients', 'w-msg', 'w-tasks', 'w-cal', null, 'w-laia'];   /* what each tool becomes (the press's banner: the bell) */
  function pumAt(t) { return B('new', STEP0 + t * STEP_DT); }   /* when tool t sets off (its tag leaves with it) */
  function bellXY() { return [VV[0] + 39 * KV, VV[1] + S.RAIL_Y.bell * KV]; }
  function pumVehicles(b) {
    var R = SC.cur(), list = [], hide = [];
    if (!R || !TAGR || !DESK || b < B('new', PAGE[0]) || b >= B('new', LIT_REST)) return { list: list, hide: hide };
    if (!R.docks) R.measure();
    var k = KV, V0 = VV[0], V1 = VV[1], d = R.docks.acc[0], X = V0 + d.x * k, Y = V1 + d.y * k, mask = [], pieces = [];
    function at(name, i, key, make) {   /* a widget (pane 0, the strip at 0) as a vehicle's side */
      var e = R.docks[name][i];
      return { key: key, rect: [V0 + e.x * k, V1 + e.y * k, e.w * k, e.h * k], r: e.r * k, scale: k, make: make || function () { return R.clone(name, i); } };
    }
    function cardOf(parts) {   /* Brownie's card, showing only these parts */
      var w = R.clone('acc', 0); w.classList.add('is-build'); parts.forEach(function (t) { w.classList.add('b' + t); }); return w;
    }
    /* the press's page into Printing */
    var hp = GLIDE(seg(b, B('new', PAGE[0]), B('new', PAGE[1])));
    if (hp < 1) {
      var vis = Math.min(1012, VV[3] / k);
      list.push({ a: { key: 'page', rect: [V0 + 72 * k, V1 + 102 * k, 1528 * k, (vis - 102) * k], r: 0, scale: k, make: function () { return R.clonePage(); } },
                  b: at('w-print', 0, 'w-print'), h: hp, fit: true, low: true, fade: [.45, .8, .4, .75] });   /* under the tools */
      hide.push('w-print');
    }
    /* each tool into its widget (the spreadsheet splits into the clients' three cards, Brownie's an empty frame) */
    var card = false;
    for (var t = 0; t < NT; t++) (function (t) {
      var h = GLIDE(seg(b, pumAt(t), pumAt(t) + WIN_D));
      if (t === 0 && h >= 1) card = true;
      if (!WIDGET[t] || !(h > 0) || h >= 1) return;
      R.docks[WIDGET[t]].forEach(function (e, j) {
        var ours = t === 0 && j === 0;
        list.push({ a: DESK.side(t, 'win' + t), b: at(WIDGET[t], j, 'w' + t + j, ours ? function () { return cardOf([]); } : null), h: h, fit: true, fade: [.3, .62, .28, .66] });
      });
      hide.push(WIDGET[t]);
    })(t);
    /* the tags, into their parts of Brownie's card */
    for (t = 0; t < NT; t++) (function (t) {
      var h = GLIDE(seg(b, pumAt(t), pumAt(t) + TAG_D)), sl = S.CL_SLOTS[t];
      if (h >= 1) { mask.push(t); return; }
      if (!(h > 0)) return;
      pieces.push({ a: { key: 'tag' + t, rect: TAGR[t], r: 11, scale: 1, make: function () { return DESK.tagNode(t); } },
                    b: { key: 'part' + t, rect: [X + sl[0] * k, Y + sl[1] * k, sl[2] * k, sl[3] * k], r: 4 * k, scale: k,
                         make: function () { var c = cardOf([t]); c.style.left = -sl[0] + 'px'; c.style.top = -sl[1] + 'px'; return c; } },
                    h: h, late: true });
    })(t);
    /* the card itself, once its frame has landed: built part by part, not yet selected */
    if (card) { var cd = { key: 'card' + mask.join(''), rect: [X, Y, d.w * k, d.h * k], r: d.r * k, scale: k, make: function () { return cardOf(mask); } }; list.push({ a: cd, b: cd, h: 1, fit: true }); }
    return { list: list.concat(pieces), hide: hide };
  }

  /* --- the hub: the order's journey, team to team --------------------------------- */
  /* where the order is on each screen (story-scene.js DOCKS), and which screen that is */
  var DOCK_PANE = { acc: 0, 'pp-info': 1, 'pp-tasks': 1, prod: 2, ops: 3, 'ops-done': 3, ship: 4, 'ship-all': 4, 'ov-ship': 5, 'ov-row': 5, 'ov-order': 5 };
  /* the journey: [when the hop starts, how long, from, to]. Each hop is the vehicle reshaping from one of the
     order's forms into the next; where they're on different screens, the work area slides with it, the same
     length, so the vehicle travels a straight line while the screens move underneath (the rail item pressed first) */
  var ZOOM = [.1, .36];   /* the end: the zoom out to the Overview, [start, length] (the rail's Home pressed just before) */
  var JOURNEY = [
    [B('prepress', .12), .3, 'acc', 'pp-info'], [B('prepress', .62), .16, 'pp-info', 'pp-tasks'],
    [B('production', .12), .3, 'pp-tasks', 'prod'], [B('operations', .12), .3, 'prod', 'ops'],
    [B('shipping', .12), .3, 'ops-done', 'ship'],
    /* the end: Shipping, the whole screen, shrinks into its tile on the Overview (the strip jumps there under it; the
       order rests on its row in the tile), then the order hops up into Orders' Shipped column */
    [B('overview', ZOOM[0]), ZOOM[1], 'ship-all', 'ov-ship', 'fit', 'ov-row'], [B('overview', .54), .24, 'ov-row', 'ov-order']];
  var MOVES = [[B('new', PAGE[0]), -1, 0, 1e-6]];   /* the work area: none (-1) until the transformation lays out Accounts */
  JOURNEY.forEach(function (j) { var a = DOCK_PANE[j[2]], z = DOCK_PANE[j[3]]; if (a !== z) MOVES.push([j[0], a, z, j[4] === 'fit' ? 1e-6 : j[1]]); });
  var TAPR = .06, ACC_SEL = .1;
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
    var rest = past(b, 'accounts', ACC_SEL) ? 'acc' : null, hops = [];   /* built at the transformation; selected at Accounts */
    JOURNEY.forEach(function (j, n) {
      var h = GLIDE(seg(b, j[0], j[0] + j[1]));
      if (h >= 1) rest = j[5] || j[3]; else if (h > 0) { rest = null; hops.push({ n: n, from: j[2], to: j[3], h: h, fit: j[4] === 'fit' }); }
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
      if (name === 'ship-all') {   /* Shipping's whole work area, where it was (what's visible of it) */
        var vis = Math.min(1012, VV[3] / KV);
        return { key: n + ab + name, rect: [V0 + 72 * k, V1 + 102 * k, 1528 * k, (vis - 102) * k], r: 0, scale: k, make: function () { return R.clonePane(4); } };
      }
      var d = R.docks[name][i];
      return { key: n + ab + name + i, rect: [V0 + (d.x + (d.pane - p) * SC.PITCH) * k, V1 + d.y * k, d.w * k, d.h * k], r: d.r * k, scale: k,
               make: function () { return R.clone(name, i); } };
    }
    J.hops.forEach(function (hp) {
      var A = R.docks[hp.from] || [0], Z = R.docks[hp.to] || [0], m = Math.max(A.length, Z.length);
      for (var j = 0; j < m; j++) list.push({ a: side(hp.from, Math.min(j, A.length - 1), hp.n, 'a'), b: side(hp.to, Math.min(j, Z.length - 1), hp.n, 'b'), h: hp.h, fit: hp.fit });
      hide.push(hp.to);   /* the source stays on its screen (that team keeps its form of the order); the destination waits for the vehicle */
    });
    return { list: list, hide: hide };
  }

  /* --- the state, beat by beat ----------------------------------------------------- */
  function past(b, id, x) { return b >= B(id, x); }
  function during(b, id0, x0, id1, x1) { return b >= B(id0, x0) && b < B(id1, x1); }
  var CHROME = null, VEH = null, CLS = null;
  function stateAt(b, F, ctx) {
    var hub = past(b, 'new', 0), c = [[], [], [], [], [], []], i, introT = ctx.introT;
    /* the order rests on one screen at a time, selected there */
    var J = journeyAt(b), at = J.rest;
    if (at === 'acc') c[0].push('is-sel');
    if (at === 'pp-info') c[1].push('is-sel');
    if (at === 'pp-tasks') c[1].push('is-sel2');
    if (at === 'prod') c[2].push('is-sel');
    if (at === 'ops' || at === 'ops-done') c[3].push('is-sel');
    var zoom = J.hops.some(function (hp) { return hp.fit; });   /* the end's zoom: the order stays selected on both sides of it */
    if (at === 'ship' || zoom) c[4].push('is-sel');
    if (at === 'ov-row' || zoom) c[5].push('is-selrow');
    if (at === 'ov-order') c[5].push('is-sel');
    /* Accounts, built at the transformation: each widget present from its tool's step (hidden until its vehicle lands) */
    if (past(b, 'new', PAGE[0])) c[0].push('is-wp');
    for (i = 0; i < NT; i++) if (b >= pumAt(i)) c[0].push('is-w' + i);
    /* Accounts: the order is built with what each tool knew: the quote won, paid */
    if (past(b, 'new', 0)) { c[0].push('is-accepted'); c[0].push('is-paid'); }
    /* Pre-press: Approve tapped; approved; it splits into its tasks (present from the hop's start, hidden until the vehicle lands) */
    if (during(b, 'prepress', .5, 'prepress', .56)) c[1].push('is-tap');
    if (past(b, 'prepress', .54)) c[1].push('is-approved');
    if (past(b, 'prepress', .62)) c[1].push('is-split');
    /* Production: as the order's tasks come, the planner makes room (the jobs in their way move, each with its dot);
       the slots open and light; the print and cut land; the clock runs on and each one is done */
    if (past(b, 'production', .16)) c[2].push('is-replan');
    if (during(b, 'production', .28, 'production', .42)) c[2].push('is-lit');
    if (past(b, 'production', .12)) c[2].push('is-landed');
    var now = b < B('production', .5) ? 9.5 : b < B('production', .85) ? 9.5 + 2.1 * seg(b, B('production', .5), B('production', .85)) : 11.6;
    var bell = past(b, 'production', .42) ? 4 : 0;   /* the teams of the four jobs moved, told */
    /* Operations: #39208's card in On Going (from the hop's start); its actions; Notify courier; to Completed */
    if (past(b, 'operations', .12)) c[3].push('is-ours');
    if (during(b, 'operations', .5, 'operations', .74)) c[3].push('is-menu');
    if (during(b, 'operations', .62, 'operations', .74)) c[3].push('is-tapnc');
    if (past(b, 'operations', .78)) c[3].push('is-moved');
    /* Shipping: Ordered, then Printed once Production is done, then Shipped */
    if (past(b, 'production', .95)) c[4].push('is-printed');
    if (past(b, 'shipping', .56)) c[4].push('is-shipped');
    /* the end, the Overview: Shipped makes room for the order from its hop's start (hidden until it lands) */
    if (past(b, 'overview', .54)) c[5].push('is-shipped2');
    var told = [];
    var pa = paneAt(b);
    /* the window: idle while another window is in front; in Mission Control it joins the grid; the hub loads in it */
    var D = desktopAt(b);
    D.to = [0, 0, 0, 0, bellXY(), 0];   /* the press's banner docks into the bell */
    /* Shipping: where the customer's question sat unanswered, the answer goes out */
    D.toast.push({ in: b < B('overview', 0) ? slide(b, 'shipping', .62, .8) : 1 - slide(b, 'overview', .0, .1), out: 0 });
    DESK_ST = D;
    CHROME = { addr: 'printos.com', load: introT != null && introT !== Infinity ? seg(introT, 80, 560) : 1, idle: D.key >= 0 };
    /* the transformation: the hub's bar comes down and its rail grows over Print Beat's (its items lit); the bell lights
       as the press's banner docks into it, the messages icon as the chat lands; Accounts' item lights at Accounts */
    function part(r) { return b < B('new', 0) ? 0 : GLIDE(seg(b, B('new', r[0]), B('new', r[1]))); }
    var frame = part(BAR), rail = part(RAIL_IN), msg = b >= pumAt(5) + WIN_D ? 1 : 0, bellLit = b >= pumAt(4) + WIN_D ? 1 : 0;
    VEH = vehiclesAt(J, pa.p);
    var PV = pumVehicles(b);
    VEH.list = PV.list.concat(VEH.list); VEH.hide = VEH.hide.concat(PV.hide);
    if (b >= B('new', 0) && b < B('new', LIT_REST)) VEH.hide.push('acc');   /* the card is the vehicle's while it's built */
    var on = pa.on, press = pa.press;
    if (b < B('accounts', ACC_SEL)) { on = -1; press = past(b, 'accounts', ACC_SEL - TAPR) ? 0 : -1; }
    CLS = c.map(function (l) { return l.join(' '); });
    return { introT: introT, mode: hub ? 'hub' : 'old', pane: pa.p, hide: VEH.hide, frame: frame, wipe: rail, old: past(b, 'new', PAGE[0]) ? 1 : 0, msg: msg, bellLit: bellLit, pb: printBeatAt(b),
             rail: { on: on, press: press, told: told, bell: bell }, now: now, cls: CLS };
  }

  /* --- the engine ------------------------------------------------------------------ */
  var BRW = null, DESK = null, VHC = null, WIN = [0, 0, 1, 1], VV = [0, 0, 1, 1], KV = 1, DESK_ST = null, TAGR = null;
  function geometry(g) {
    if (!BRW) return;
    var r = BRW.layout(g.W, g.SH);
    g.frame = r.win.slice(); g.V = r.content.slice();   /* the page: the window under its toolbar */
    g.F = { k: g.V[2] / SC.SCR.w };
    WIN = r.win.slice(); VV = g.V.slice(); KV = g.F.k;
    DESK.layout(g.W, g.SH, WIN);
    TAGR = []; for (var n = 0; n < NT; n++) TAGR.push(DESK.tagRect(n));   /* where the order's pieces start from */
  }
  CORE.run({
    beats: BEATS,
    world: { Renderer: SC.Renderer, whenReady: SC.whenReady, load: SC.load },
    intro: { end: 700 },
    geometry: geometry,
    camAt: function (b, F) { return { cx: 0, cy: 0, k: F.k }; },
    stateAt: stateAt,
    build: function (e) { BRW = BR.create(e.stage); DESK = DK.create(e.stage); VHC = window.PHVehicle.create(e.stage, DESK.el); },
    seek: function () {
      if (BRW && CHROME) BRW.set(CHROME); if (DESK && DESK_ST) DESK.set(DESK_ST);
      var R = SC.cur(); if (R && CLS) R.classes(CLS);   /* (seek runs before draw: the vehicles copy this frame's states) */
      if (VHC && VEH) VHC.set(VEH.list);
      return null;
    },
    destroy: function () { BRW = null; DESK = null; VHC = null; },
    narrator: 'card', card: function (k) { return BEATS[k].corner; }, cardBox: function (G) { return G.V; },
    marks: 'none'
  });
})();
