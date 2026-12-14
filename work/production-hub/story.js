/* HP PrintOS Production Hub -- the scroll story, fifteen beats in one Safari window.
 *
 *   The old PrintOS   1 quotes      Every order passes from team to team (Print Beat: one press, no orders).
 *   (Marta's script)  2 mail        A payment, its only proof an email.
 *                     3 won         The quote updated by hand, in a spreadsheet.
 *                     4 files       Which file is the last one?
 *                     5 sched       Planned again, its number typed in again.
 *                     6 ink         The press warns, not knowing the job.
 *                     7 chat        The customer asks; the answer is somewhere else.
 *                     8 problem     Every tool has its own name for the same job.
 *   The PUM           9 new         The old PrintOS turns into the new one; the tools go home; the order is built.
 *   The hub          10 accounts    Accepted and paid, as updates in the order; it adds its tasks.
 *   (order #39208)   11 prepress    Reviewed and approved by the production manager, it splits into its print and its cut.
 *                    12 production  Placed from the timeline once the jobs in the way move.
 *                    13 operations  The courier called from the same order.
 *                    14 shipping    Shipped; the customer's question answered.
 *   The end          15 overview    Every team meets on one page.
 *
 * The intro is a desktop around the window (story-desktop.js): the old PrintOS, Print Beat, under the tools where
 * the rest of every order lived -- Mail, the quotes spreadsheet, Files, the planner, the press's and the customer's
 * notifications -- each with its own name for the job. At the PUM the page becomes the Production Hub
 * (story-scene.js) under them -- Print Beat's own boxes reflow into its widgets -- and each tool's facts become a part
 * of the order, or of a widget.
 * From there the order is the vehicle (story-vehicle.js), hopping from team to team while the work area slides; at
 * the end Shipping shrinks into its tile on the Overview, the page every team meets on, which stays up.
 * The narration is told beside the desktop, as Build Workspace's, in the homepage's first column (Marta, 14 Dec: "exactly
 * the same, but instead of chips, the narration happens outside"); and the page itself is the desktop ("a living page",
 * not a window set into the right): the Safari window in the other two columns, the tools coming in from the page's
 * edges and resting in its free space -- the spreadsheet and Mail under the story's first paragraph, the planner under
 * the window, the banners in the page's corners -- all at the window's scale. On phones the narration is one floating
 * card, a sentence a beat, under the camera.
 *
 * The narration tells what the product lets each team do; never what its designer did (that's in Read more), and
 * no numbers. The engine is work/_shared/story-core.js.
 */
(function () {
  'use strict';

  var SC = window.PHScene, CORE = window.StoryCore, BR = window.PHBrowser, S = window.PHScreens, DK = window.PHDesktop;
  if (!document.querySelector('.st-run') || !SC || !CORE || !BR || !S || !DK || !window.PHVehicle) return;

  /* --- beats ------------------------------------------------------------ */
  /* tell: the beat's sentence, said as the scroll reaches it; act: its paragraph in the told story on desktop (the old
     PrintOS, the new one and the order's journey, the Overview); label: the small line over it in the phone's card;
     corner: where the card sat on desktop before the narration moved beside the desktop (bl, br, tl, tr).
     hold: where in its beat the page rests. index.html's plain read captions
     its stills with the same sentences. */
  var BEATS = [
    { id: 'quotes', act: 0, w: .9, kick: CORE.HP_MARK + 'PrintOS Production Hub', corner: 'br', tell: 'Every order in a print shop passes from team to team, from the first quote to the van at the door.', hold: [0, .6] },
    { id: 'mail', act: 0, w: .9, label: 'Mail', corner: 'br', tell: 'It starts with a payment. The only proof is an email.', hold: [.1, .9] },
    { id: 'won', act: 0, w: .8, label: 'Quotes', corner: 'bl', tell: 'Then someone updates the quote by hand, in a spreadsheet.', hold: [.1, .9] },
    { id: 'files', act: 0, w: .9, label: 'Files', corner: 'bl', tell: 'Which file is the last one? The names don’t say, so people check dates.', hold: [.1, .9] },
    { id: 'sched', act: 0, w: .8, label: 'Planner', corner: 'bl', tell: 'The job is planned in a separate planner, and its number is typed in again.', hold: [.1, .9] },
    { id: 'ink', act: 0, w: .6, label: 'Press', corner: 'bl', tell: 'The press warns that ink is low, but it doesn’t know which job is running.', hold: [.1, .9] },
    { id: 'chat', act: 0, w: .6, label: 'Chat', corner: 'bl', tell: 'Meanwhile the customer asks where their banners are. The answer is in yet another tool.', hold: [.1, .9] },
    { id: 'problem', act: 0, w: 1.1, label: 'The problem', corner: 'bl', tell: 'Every tool has its own name for the same job. None of them has the whole story.', hold: [.1, .92] },
    { id: 'new', act: 1, w: 3.6, label: 'The new PrintOS', corner: 'bl', tell: 'In the new PrintOS, one order carries its whole story, from first request to delivery.', hold: [.14, .99] },
    { id: 'accounts', act: 1, w: 1.5, label: 'Accounts', corner: 'bl', tell: 'Now the order is the platform: a client accepts the quote and pays, and accounts see the whole order as it happens.', hold: [.06, .95] },
    { id: 'prepress', act: 1, w: 1.4, label: 'Pre-press', corner: 'bl', tell: 'The production manager reviews it and approves it for production, and the order splits into the print and the cut it needs.', hold: [.1, .9] },
    { id: 'production', act: 1, w: 1.7, label: 'Production', corner: 'bl', tell: 'Production gets the print and the cut planned automatically, and the jobs in their way move.', hold: [.1, .9] },
    { id: 'operations', act: 1, w: 1.0, label: 'Operations', corner: 'br', tell: 'Operations call the courier from the same order and mark their task done.', hold: [.1, .9] },
    { id: 'shipping', act: 1, w: 1.2, label: 'Shipping', corner: 'bl', tell: 'When the courier picks it up, the client is told automatically, with a link to follow it.', hold: [.1, .9] },
    { id: 'overview', act: 2, w: 1.8, label: 'Overview', corner: 'tl', tell: 'One page for every team: every order, from the first quote to the van at the door.', hold: [.1, .97] }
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
    if (pull > 0) { sheet.peek = pull; files.peek = pull; sched.peek = pull; key = -1; }   /* (Mail, gone since the quotes came in, stays gone) */
    var tags = [];
    for (n = 0; n < 6; n++) tags[n] = ORD[n] >= 0 && past(b, 'problem', .32 + ORD[n] * .06) && b < pumAt(n) ? 1 : 0;   /* in their turns' order; Mail has none */
    /* the transformation: each docks into its team's place in the hub */
    /* the transformation: each tool, emptied of its facts, leaves past its edge */
    var dock = [0, 1, 2, 3, 4, 5].map(function (t) { return b < B('new', 0) ? 0 : GLIDE(seg(b, pumAt(t) + .03, pumAt(t) + .03 + WIN_D)); });   /* .03 after its facts leave */
    return { win: [sheet, mail, files, sched], key: key, sheet: sh, mail: mst, file: hop, sched: sst, toast: [ink, chat], tags: tags, dock: dock };
  }

  /* --- the transformation (the pum): the old PrintOS becomes the new one; the tools' facts build the order ------ */
  /* A, under the tools, Print Beat reflows into the hub, sideways: the shell's copy of its bars and rail turns into the
     hub's (story-scene.js), and its page's boxes glide into Accounts' widgets, left to right (REFLOW) -- live, the
     shop's other work in them; Loaded substrates becomes Brownie's card, empty. Accounts' rail item lights as it lands.
     B, the tools give up their facts, one at a time, in the intro's order: each tag flies into its part of the order
     (story-screens.js CL_SLOTS: the order, its one name and who it's for; what's printed; the due date; its substrate)
     or its widget, and where it holds both, splits in flight -- the spreadsheet names the order, Files' check also goes
     to My Tasks, the planner's date also to the month, the press gives its substrate, the chat's question starts Laia's
     thread in Messages. Then the emptied tool leaves past its edge. C, the
     order rests in its slot, its quote sent and not yet paid; at Accounts (below) it's accepted and paid, and it adds
     its tasks. (The printer is Production's to choose, from its timeline) */
  var SHELL = [.02, .14], MO_D = .11, LAND = .25;
  /* Print Beat's boxes and the widgets they become: [from, to (a dock on Accounts), when it starts, (a region of the page:
     its rect)]. The printer's row splits into the views and Customize, Status Distribution into My Tasks and the month;
     Inks becomes the next client, Printheads Printing, Other supplies Messages */
  var REFLOW = [['head', 'w-views', .06, [88, 116, 612, 98]], ['card0', 'acc', .06], ['card2', 'cl-2', .06],
                ['card1L', 'w-tasks', .09], ['card3', 'w-print', .09],
                ['card1R', 'w-cal', .12], ['card4', 'w-msg', .12], ['headR', 'w-cust', .12, [1356, 116, 226, 98]]];
  var NT = 6, STEP0 = .30, STEP_DT = .125, WIN_D = .08, TAG_D = .10, LIT_REST = STEP0 + 4 * STEP_DT + TAG_D + .02;   /* one tool at a time */
  /* each tool's turn (tools by story-desktop.js TAGS: the spreadsheet, Mail, Files, the planner, the press, the chat): Mail,
     gone since the quotes came in, has none -- the spreadsheet first, the chat last */
  var ORD = [0, -1, 1, 2, 3, 4];
  var CARD = [0, null, 2, 3, 4, null];   /* the order's part each tool fills (the payment is made at Accounts) */
  var SPLIT = [null, null, 'o-checked', 'cal-19', null, 'w-laia'];   /* where each tool's widget piece goes */
  var MAKES = [null, null, 'is-t0', 'is-c', null, 'is-m'];   /* they make room there (and stay hidden until they land): the
                                                                 file checked in My Tasks, the 19th, the chat's Laia's thread */
  function pumAt(t) { return ORD[t] < 0 ? B('new', 99) : B('new', STEP0 + ORD[t] * STEP_DT); }   /* when tool t gives up its facts (and starts to leave) */
  function reflowAt(b) {
    var R = SC.cur(), list = [], hide = [];
    if (!R || b < B('new', 0) || b >= B('new', LAND)) return { list: list, hide: hide };
    if (!R.docks) R.measure();
    var O = R.docks.old;
    REFLOW.forEach(function (r) {
      var h = GLIDE(seg(b, B('new', r[2]), B('new', r[2] + MO_D)));
      if (h >= 1) return;
      var A, mk;
      if (r[3]) { A = r[3]; mk = function () { return R.cloneOld(O.body, A[0], A[1], 215); }; }
      else {
        var c = O.cards[+r[0].charAt(4)], hw = Math.round(c.w / 2), dx = r[0] === 'card1R' ? hw : 0;
        A = [c.x + dx, c.y, r[0].length > 5 ? (dx ? c.w - hw : hw) : c.w, c.h];
        mk = function () { return R.cloneOld(c, c.x + dx, c.y); };
      }
      var d = R.docks[r[1]][0];
      var z = { key: 'n' + r[0], rect: [d.x, d.y, d.w, d.h], r: d.r, scale: 1, make: r[1] === 'acc' ? function () { return cardOf(R, []); } : function () { return R.clone(r[1], 0); } };
      hide.push(r[1]);
      list.push({ a: { key: 'o' + r[0], rect: A, r: 0, scale: 1, make: mk }, b: z, h: h, plain: true, sh: /^card/.test(r[0]),
                  bg: r[0] === 'headR' ? '' : null, fade: [.25, .55, .4, .75] });
    });
    return { list: list, hide: hide };
  }
  function cardOf(R, parts) {   /* Brownie's card, showing only these parts */
    var w = R.clone('acc', 0); w.classList.add('is-build'); parts.forEach(function (t) { w.classList.add('b' + t); }); return w;
  }
  function pumVehicles(b) {
    var R = SC.cur(), list = [], hide = [];
    if (!R || !TAGR || b < B('new', STEP0) || b >= B('new', LIT_REST)) return { list: list, hide: hide };
    if (!R.docks) R.measure();
    var k = KV, V0 = VV[0], V1 = VV[1], d = R.docks.acc[0], X = V0 + d.x * k, Y = V1 + d.y * k;
    function at(name, i, key) { var e = R.docks[name][i]; return { key: key, rect: [V0 + e.x * k, V1 + e.y * k, e.w * k, e.h * k], r: e.r * k, scale: k, make: function () { return R.clone(name, i); } }; }
    function tag(t, key) { return { key: key, rect: TAGR[t], r: 11 * TG, scale: TG, make: function () { return DESK.tagNode(t); } }; }
    var pieces = [];
    for (var t = 0; t < NT; t++) (function (t) {
      var h = GLIDE(seg(b, pumAt(t), pumAt(t) + TAG_D)), p = CARD[t], sl = p == null ? null : S.CL_SLOTS[p];
      if (!(h > 0) || h >= 1) return;
      if (sl) pieces.push({ a: tag(t, 'tag' + t), b: { key: 'part' + p, rect: [X + sl[0] * k, Y + sl[1] * k, sl[2] * k, sl[3] * k], r: 4 * k, scale: k,
                    make: function () { var c = cardOf(R, [p]); c.style.left = -sl[0] + 'px'; c.style.top = -sl[1] + 'px'; return c; } }, h: h, late: true });
      if (SPLIT[t]) { pieces.push({ a: tag(t, 'tagw' + t), b: at(SPLIT[t], 0, 'w' + t), h: h, late: true }); if (MAKES[t]) hide.push(SPLIT[t]); }   /* the split */
    })(t);
    /* the card itself is Accounts' own, built part by part as each piece lands (stateAt: is-bld, is-b0..) */
    return { list: pieces, hide: hide };
  }

  /* --- Accounts: the order updates as it happens, then adds what only it knows -------------------------------------
     The card is selected; the quote is accepted (Quote sent rolls to Accepted) and paid (Paid slides in) -- updates
     in the order, the client's side of it off screen. Paid, its status rolls on to To approve. Then its dependencies,
     each lifting off the part of the card it follows from, into My Tasks with its person: the approval off To approve
     (the production manager's), the courier off the due date (operations'). The card counts them (Task Done 0/1, 0/2)
     and shows the people with the last. The print and the cut are Pre-press's to make, the printer Production's */
  var ACC_SEL = .04, ACCEPT = .12, PAY = .21, TOAPP = .3;
  var TASK_T = [.36, .52], TASK_D = .1;
  var TASKS = [['Approve for production', 'acc-toapp'], ['Notify courier', 'acc-due']];   /* each, and the part it lifts off */
  function taskAt(j) { return B('accounts', TASK_T[j]); }
  function accountsVehicles(b) {
    var R = SC.cur(), list = [], hide = [];
    if (!R || b < taskAt(0) || b >= taskAt(1) + TASK_D) return { list: list, hide: hide };
    if (!R.docks) R.measure();
    var k = KV, V0 = VV[0], V1 = VV[1];
    TASKS.forEach(function (t, j) {
      var h = GLIDE(seg(b, taskAt(j), taskAt(j) + TASK_D));
      if (!(h > 0) || h >= 1) return;
      var s = R.docks[t[1]][0], e = R.docks['o-tasks'][j];   /* a copy of the part lifts off it (the part stays) and becomes the task */
      list.push({ a: { key: 'task' + j, rect: [V0 + s.x * k, V1 + s.y * k, s.w * k, s.h * k], r: 3 * k, scale: k, make: function () { return R.clone(t[1], 0); } },
                  b: { key: 'tk' + j, rect: [V0 + e.x * k, V1 + e.y * k, e.w * k, e.h * k], r: 0, scale: k, make: function () { return R.clone('o-tasks', j); } }, h: h, late: true });
      hide.push('o-tasks:' + j);
    });
    return { list: list, hide: hide };
  }

  /* --- the hub: the order's journey, team to team --------------------------------- */
  /* where the order is on each screen (story-scene.js DOCKS), and which screen that is */
  var DOCK_PANE = { acc: 0, 'pp-info': 1, 'pp-tasks': 1, 'prod-wait': 2, prod: 2, ops: 3, 'ops-done': 3, ship: 4, 'ship-all': 4, 'ov-ship': 5, 'ov-row': 5, 'ov-order': 5 };
  /* the journey: [when the hop starts, how long, from, to]. Each hop is the vehicle reshaping from one of the
     order's forms into the next; where they're on different screens, the work area slides with it, the same
     length, so the vehicle travels a straight line while the screens move underneath (the rail item pressed first) */
  var ZOOM = [.1, .36];   /* the end: the zoom out to the Overview, [start, length] (the rail's Home pressed just before) */
  var JOURNEY = [
    [B('prepress', .12), .3, 'acc', 'pp-info'], [B('prepress', .74), .14, 'pp-info', 'pp-tasks'],
    /* Production: the print and the cut to their stations (the screens slide), and once the jobs in their way have
       moved, down into their slots (MOVE_AT) */
    [B('production', .12), .3, 'pp-tasks', 'prod-wait'], [B('production', .64), .14, 'prod-wait', 'prod'], [B('operations', .12), .3, 'prod', 'ops'],
    [B('shipping', .12), .3, 'ops-done', 'ship'],
    /* the end: Shipping, the whole screen, shrinks into its tile on the Overview (the strip jumps there under it; the
       order rests on its row in the tile), then the order hops up into Orders' Shipped column */
    [B('overview', ZOOM[0]), ZOOM[1], 'ship-all', 'ov-ship', 'fit', 'ov-row'], [B('overview', .54), .24, 'ov-row', 'ov-order']];
  var MOVES = [[B('new', 0), -1, 0, 1e-6]];   /* the work area: none (-1) until the transformation, then Accounts' (its widgets hidden until the reflow lands them) */
  JOURNEY.forEach(function (j) { var a = DOCK_PANE[j[2]], z = DOCK_PANE[j[3]]; if (a !== z) MOVES.push([j[0], a, z, j[4] === 'fit' ? 1e-6 : j[1]]); });
  var TAPR = .06;
  /* Production's replan: when each job in the way moves -- MecanoTwins to Printer 3 (making room below), the two Akatsuki
     jobs down, the lower first (the print's slot clears), Liceu floor down on the cutter (the cut's) -- for MOVE_D each */
  var MOVE_AT = [.44, .48, .52, .54], MOVE_D = .08;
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
      for (var j = 0; j < m; j++) list.push({ a: side(hp.from, Math.min(j, A.length - 1), hp.n, 'a'), b: side(hp.to, Math.min(j, Z.length - 1), hp.n, 'b'), h: hp.h, fit: hp.fit,
                                              fade: hp.fit ? [.84, .97, .8, .95] : null });   /* the zoom: the screen stays itself until it's tile-sized */
      hide.push(hp.to);   /* the source stays on its screen (that team keeps its form of the order); the destination waits for the vehicle */
    });
    return { list: list, hide: hide };
  }

  /* --- the state, beat by beat ----------------------------------------------------- */
  function past(b, id, x) { return b >= B(id, x); }
  function during(b, id0, x0, id1, x1) { return b >= B(id0, x0) && b < B(id1, x1); }
  var CHROME = null, VEH = null, CLS = null, MO = null;
  function stateAt(b, F, ctx) {
    var hub = past(b, 'new', 0), c = [[], [], [], [], [], []], i, introT = ctx.introT;
    /* the order rests on one screen at a time, selected there */
    var J = journeyAt(b), at = J.rest;
    if (at === 'acc') c[0].push('is-sel');
    if (at === 'pp-info') c[1].push('is-sel');
    if (at === 'pp-tasks') c[1].push('is-sel2');
    if (at === 'prod') c[2].push('is-sel');
    if (at === 'prod-wait') c[2].push('is-selw');
    if (at === 'ops' || at === 'ops-done') c[3].push('is-sel');
    var zoom = J.hops.some(function (hp) { return hp.fit; });   /* the end's zoom: the order stays selected on both sides of it */
    if (at === 'ship' || zoom) c[4].push('is-sel');
    if (at === 'ov-row' || zoom) c[5].push('is-selrow');
    if (at === 'ov-order') c[5].push('is-sel');
    /* Accounts: the column makes room for the order; each tool's widget piece makes its room from the tool's step (the
       piece hidden until it lands); the order's tasks from each one's start (is-t), counted once landed (is-d) */
    if (hub) c[0].push('is-o');
    /* Brownie's card, built at the transformation: each part once its piece has landed */
    if (hub && b < B('new', LIT_REST)) c[0].push('is-bld');
    for (i = 0; i < NT; i++) if (CARD[i] != null && b >= pumAt(i) + TAG_D) c[0].push('is-b' + CARD[i]);
    for (i = 0; i < NT; i++) if (MAKES[i] && b >= pumAt(i)) c[0].push(MAKES[i]);
    for (i = 0; i < 2; i++) { if (b >= taskAt(i)) c[0].push('is-t' + (i + 1)); if (b >= taskAt(i) + TASK_D) c[0].push('is-d' + (i + 1)); }
    /* Accounts: the chat's question updates Laia's thread once it lands; the order is accepted, paid, then To approve */
    if (past(b, 'accounts', ACCEPT)) c[0].push('is-accepted');
    if (past(b, 'accounts', PAY)) c[0].push('is-paid');
    if (past(b, 'accounts', TOAPP)) c[0].push('is-toapp');
    /* Pre-press: the production manager reviews it -- the order, the file, the stations, one check at a time -- taps
       Approve; approved, it splits into its tasks (present from the hop's start, hidden until the vehicle lands) */
    for (i = 0; i < 3; i++) if (past(b, 'prepress', .46 + i * .06)) c[1].push('is-rv' + (i + 1));
    if (during(b, 'prepress', .64, 'prepress', .7)) c[1].push('is-tap');
    if (past(b, 'prepress', .68)) c[1].push('is-approved');
    if (past(b, 'prepress', .74)) c[1].push('is-split');
    /* Production: the print and the cut wait on their stations (Printer 2 tells it has the ink for this job as the print
       arrives); the jobs in their way move, one at a time (MOVE_AT); each slot opens as its space clears; both light;
       they drop in; the clock runs on and each one is done */
    if (past(b, 'production', .12)) c[2].push('is-wait');
    if (past(b, 'production', .4)) c[2].push('is-p2');
    if (past(b, 'production', MOVE_AT[2] + MOVE_D)) c[2].push('is-sp');
    if (past(b, 'production', MOVE_AT[3] + MOVE_D)) c[2].push('is-sc');
    if (during(b, 'production', .62, 'production', .78)) c[2].push('is-lit');
    if (past(b, 'production', .64)) c[2].push('is-landed', 'is-placed');
    var now = b < B('production', .8) ? 9.5 : b < B('production', .94) ? 9.5 + 2.1 * seg(b, B('production', .8), B('production', .94)) : 11.6;
    var bell = past(b, 'production', .62) ? 4 : 0;   /* the teams of the four jobs moved, told */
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
    if (past(b, 'overview', .8)) c[5].push('is-kpi1');   /* landed: the insights it moves roll up, one after the other */
    if (past(b, 'overview', .85)) c[5].push('is-kpi2');
    var told = [];
    var pa = paneAt(b);
    /* the window: idle while another window is in front; in Mission Control it joins the grid; the hub loads in it */
    var D = desktopAt(b);
    /* Shipping: where the customer's question sat unanswered, the answer goes out */
    D.toast.push({ in: b < B('overview', 0) ? slide(b, 'shipping', .62, .8) : 1 - slide(b, 'overview', .0, .1), out: 0 });
    DESK_ST = D;
    /* the address: PrintOS, then the Production Hub, loading as the transformation begins */
    CHROME = { addr: hub ? 'productionhub.hp.com' : 'printos.com', load: hub && b < B('new', SHELL[1]) ? seg(b, B('new', 0), B('new', SHELL[1])) : introT != null && introT !== Infinity ? seg(introT, 80, 560) : 1, idle: D.key >= 0 };
    /* the transformation: Print Beat's bars and rail turn into the hub's (story-scene.js, mf), its page reflows into
       Accounts' (REFLOW); the messages icon lights as Mail's piece lands; Accounts' item lights as the reflow lands */
    var mf = b < B('new', 0) ? 0 : seg(b, B('new', SHELL[0]), B('new', SHELL[1])), msg = b >= pumAt(5) + TAG_D ? 1 : 0;
    /* the moves that are places, not states, follow the scroll (CSS custom properties per screen; story.css): Accounts'
       column, My Tasks, Queued and Messages making room; Production's replan; Operations' card to Completed; Shipping's
       tracking and its Picked up row; the Overview's Shipped making room */
    function room(t0, d) { return GLIDE(seg(b, t0, t0 + d)); }
    var V = [{}, {}, {}, {}, {}, {}];
    V[0]['--o'] = 1;
    V[0]['--wb'] = seg(b, B('new', .06), B('new', .23));   /* Accounts' page tone, from Print Beat's white */
    V[0]['--sh'] = room(pumAt(2), .06) + [0, 1].reduce(function (a, j) { return a + room(taskAt(j), .05); }, 0);
    V[0]['--m'] = room(pumAt(5), .06);
    MOVE_AT.forEach(function (t, n) { V[2]['--m' + (n + 1)] = room(B('production', t), MOVE_D); });
    V[3]['--mv'] = room(B('operations', .78), .1);
    V[4]['--tk'] = .5 * room(B('production', .95), .03) + .5 * room(B('shipping', .56), .08);
    V[4]['--up'] = room(B('shipping', .64), .06);
    V[5]['--s2'] = room(B('overview', .54), .1);
    VEH = vehiclesAt(J, pa.p);
    [pumVehicles(b), accountsVehicles(b)].forEach(function (V) { VEH.list = V.list.concat(VEH.list); VEH.hide = VEH.hide.concat(V.hide); });
    MO = reflowAt(b); VEH.hide = VEH.hide.concat(MO.hide);
    var on = pa.on, press = pa.press;
    if (b < B('new', LAND)) { on = -1; press = past(b, 'new', LAND - .03) ? 0 : -1; }   /* Accounts' item: pressed, then on, as the reflow lands */
    CLS = c.map(function (l) { return l.join(' '); });
    return { introT: introT, mode: hub ? 'hub' : 'old', pane: pa.p, hide: VEH.hide, mf: mf, old: hub ? 1 : 0, msg: msg, pb: printBeatAt(b), vars: V,
             rail: { on: on, press: press, told: told, bell: bell }, now: now, cls: CLS };
  }

  /* --- the portrait stage (phones, upright tablets): the same desktop, seen through a camera -------------------------
     The world is laid out as on a 1440 x 900 desktop -- the size its windows are designed at -- on one layer (.ph-cam), and
     a camera frames part of it in the screen above the card, at one zoom (SHOTS, below), the whole desktop where the
     change is the whole page, travelling with the order between screens (the screens slide under both). It always
     moves, never cuts. The tools' names for the job are drawn larger (TG), as a map's labels are,
     so they read in the wide frame; the pum's pieces start from them at that size */
  var VW = 1440, VH = 900, TG_P = 2.6, KW = .5, PAD = 12;
  var PORT = false, CAM = null, FD = null, KP = 1, COL = null, TG = 1, FA = null, CAMK = '', BOXES = null;
  var WIN_W = 1354, WIN_H = 846;   /* the Safari window at a 1440 x 900 stage: the size everything is designed around */
  function U(a, c) { var x = Math.min(a[0], c[0]), y = Math.min(a[1], c[1]); return [x, y, Math.max(a[0] + a[2], c[0] + c[2]) - x, Math.max(a[1] + a[3], c[1] + c[3]) - y]; }
  function grow(r, dx, dy) { return [r[0] - dx, r[1] - (dy == null ? dx : dy), r[2] + 2 * dx, r[3] + 2 * (dy == null ? dx : dy)]; }
  function offsetIn(e, root) { var x = 0, y = 0; while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; }
  /* the boxes the camera frames, in stage px: every dock where it rests (and each of its elements, name:i), a few more parts
     of the screens, the desktop's windows and parts of them where they rest, its banners, the window, the whole desktop */
  function boxes() {
    var R = SC.cur(); if (!R || !DESK) return null;
    if (!R.docks) R.measure();
    if (BOXES && BOXES.d === R.docks) return BOXES;
    var k = KV, V0 = VV[0], V1 = VV[1], X = { d: R.docks };
    function st(d) { return [V0 + d.x * k, V1 + d.y * k, d.w * k, d.h * k]; }
    Object.keys(R.docks).forEach(function (n) {
      if (n === 'old') return;
      var L = R.docks[n].map(st); L.forEach(function (r, i) { X[n + ':' + i] = r; }); if (L.length) X[n] = L.reduce(U);
    });
    /* the review's checks; the two insights the order moves, with their labels */
    [['pp-rv', 1, '.ph-rv', 0], ['ov-kpi', 5, '.ph-ov__k', 34]].forEach(function (q) {
      var p = R.panes[q[1]], L = Array.prototype.map.call(p.querySelectorAll(q[2]), function (e) {
        var o = offsetIn(e, p); return st({ x: o[0], y: o[1], w: e.offsetWidth, h: e.offsetHeight });
      });
      if (L.length) X[q[0]] = grow(L.reduce(U), 0, q[3]);
    });
    X.all = [0, 0, VW, VH]; X.win = WIN.slice();
    X['mail-list'] = DESK.rest(1, '.d-ml__list'); X['mail-msg'] = DESK.rest(1, '.d-ml__msg');
    X['sheet-g8'] = grow(DESK.rest(0, '.d-sh__ours > td:nth-child(n+3):nth-child(-n+8)'), 0, 70);   /* Brownie's row, Customer to Status */
    X['files-rows'] = DESK.rest(2, '.d-fl__r > span:nth-child(-n+2)');   /* the versions' names and dates */
    X['sched-slot'] = U(DESK.rest(3, '.d-pl__row > span:first-child, .d-pl__slot'), DESK.rest(3, '.d-pl__hd > span:nth-child(-n+3)'));   /* the presses, the free slot, its days */
    X.ink = DESK.toastRect(0); X.chat = DESK.toastRect(1); X.sent = DESK.toastRect(2);
    if (X.ship) X['ship-l'] = [X.ship[0], X.ship[1], 440, X.ship[3]];
    if (X['o-tasks']) X['tasks-l'] = [X['o-tasks'][0], X['o-tasks'][1], 220, X['o-tasks'][3]];   /* where My Tasks' two tasks land: their names */
    return (BOXES = X);
  }
  /* the camera (Marta, 7 Dec: closer framings that zoomed and moved every beat were "too much, dizzy"): one zoom for the
     whole story (KW), wide enough that most beats fit in one still frame; one framing a beat, reached a little before its
     sentence arrives (the narrator's trigger, story-core.js); the hops followed at that zoom. The only zoom is out for the
     problem and the pum (every tool's name, Print Beat reflowing) and back in once the order is built.
     SHOTS: [when the move starts, how long, what it frames (boxes joined by +), fit: the box whole, never closer than KW] */
  function said(id) { var k = BI[id]; return k ? (k - 1 + BEATS[k - 1].hold[1] + k + BEATS[k].hold[0]) / 2 - .06 : 0; }
  var MV = .16;
  var SHOTS = [
    [0, 0, 'mail-msg'],   /* Print Beat where Mail will open: Mail comes into the frame */
    [said('won'), MV, 'sheet-g8'], [said('files'), MV, 'files-rows'], [said('sched'), MV, 'sched-slot'],
    [said('ink'), MV, 'ink'], [said('chat'), MV, 'chat'],
    [B('problem', .03), .25, 'all', 1], [B('new', .9), .09, 'acc+tasks-l'],   /* Accounts: the card and where its tasks land, one frame */
    [B('prepress', .12), .3, 'pp-info+pp-rv+pp-tasks'], [B('production', .12), .3, 'prod-wait+prod'],
    [B('operations', .12), .3, 'ops+ops-done'], [B('shipping', .12), .3, 'ship-l'], [B('shipping', .6), .14, 'sent'],
    [B('overview', .08), .34, 'ov-ship'], [B('overview', .52), .2, 'ov-ship+ov-order'], [B('overview', .76), .1, 'ov-kpi', 1]
  ];
  function frameOf(r, fit) {
    var k = Math.min((FA[2] - 2 * PAD) / r[2], (FA[3] - 2 * PAD) / r[3]), C = U(WIN, r);
    k = fit ? Math.min(k, KW) : KW;
    function keep(c, a, len, v) { return v >= len ? a + len / 2 : Math.min(a + len - v / 2, Math.max(a + v / 2, c)); }
    return { cx: keep(r[0] + r[2] / 2, C[0], C[2], FA[2] / k), cy: keep(r[1] + r[3] / 2, C[1], C[3], FA[3] / k), k: k };
  }
  function shot(m) { var X = BOXES; return frameOf(m[2].split('+').map(function (n) { return X[n]; }).filter(Boolean).reduce(U), !!m[3]); }
  function camAt(b) {
    var L = SHOTS, f = shot(L[0]);
    for (var i = 1; i < L.length; i++) {
      var m = L[i]; if (b < m[0]) break;
      f = CORE.between(f, shot(m), GLIDE(seg(b, m[0], m[0] + m[1])));
    }
    return f;
  }
  function camSet(b) {
    if (!CAM || !FA || !boxes()) return;
    var f = camAt(b), tx = FA[0] + FA[2] / 2 - f.cx * f.k, ty = FA[1] + FA[3] / 2 - f.cy * f.k;
    var tr = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + f.k.toFixed(4) + ')';
    if (tr !== CAMK) { CAMK = tr; CAM.style.transform = tr; }
  }
  /* desktop: the page is the desktop. Under the story's first paragraph and the new PrintOS's first sentence (beats 1-9:
     the tools are out until the PUM sends them home, and that sentence arrives while they leave) the column is free:
     measured from the words as laid out (all of them are, unseen, from the start), 2rem below beat 9's last line to the
     frame's foot, in design units. The desktop is laid out again with it, its tags measured unscaled, then
     the layer takes the page's size and the window's scale */
  function pageFit(G, e) {
    if (!CAM || !FD || !e.slots || !e.slots[8]) return;
    var rs = e.slots[8].getClientRects(), b9 = rs.length ? rs[rs.length - 1].bottom - e.col.getBoundingClientRect().top : 0;
    var Hw = G.words[3], off = Math.min(CORE.COL_START * Hw, CORE.COL_FLOOR * Hw - b9);   /* where the column sits while beat 9 is said */
    var y = G.words[1] + off + b9 + 32, foot = FD[1] + FD[3];
    COL = [G.wx / KP, y / KP, G.wordsW / KP, Math.max(0, foot - y) / KP];
    var W = G.W / KP, H = G.SH / KP;
    CAM.style.transform = ''; CAM.style.width = W.toFixed(1) + 'px'; CAM.style.height = H.toFixed(1) + 'px';
    DESK.layout(W, H, WIN, { col: COL });
    TAGR = []; for (var n = 0; n < NT; n++) TAGR.push(DESK.tagRect(n));
    CAM.style.transform = 'scale(' + KP.toFixed(4) + ')';
    if (DESK_ST) DESK.set(DESK_ST);
  }
  /* the screen above the card: the card's inset and its tallest sentence below, a gap between */
  function camLayout(G, e) {
    var cs = getComputedStyle(e.words), pads = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    var hmax = e.slots.reduce(function (m, sl) { return Math.max(m, sl.offsetHeight); }, 0) + pads;
    FA = [0, 0, G.W, G.svh - 12 - hmax - 12];
    BOXES = null; CAMK = '';
  }

  /* --- the engine ------------------------------------------------------------------ */
  var BRW = null, DESK = null, VHC = null, WIN = [0, 0, 1, 1], VV = [0, 0, 1, 1], KV = 1, DESK_ST = null, TAGR = null;
  function geometry(g) {
    if (!BRW) return;
    PORT = !!g.portrait;
    /* desktop: the words take the homepage's first column (the core's g.wx, g.wordsW); the window the other two (the
       core's frame, FD), its width theirs, centred in the page's height (Marta, 14 Dec); the whole page is the desktop, in
       design units at the window's scale (KP), so every tool keeps its size beside the window. A phone: 1440 x 900, under
       the camera */
    var W = VW, H = VH, wr = null;
    if (!PORT) {
      FD = g.frame.slice(); g.words = [g.wx, FD[1], g.wordsW, FD[3]];
      KP = FD[2] / WIN_W; W = g.W / KP; H = g.SH / KP; wr = [FD[0] / KP, (H - WIN_H) / 2, WIN_W, WIN_H];
    }
    if (CAM) { CAM.style.transform = ''; CAMK = ''; }   /* (the tags are measured on screen: unscaled) */
    var r = BRW.layout(W, H, wr);
    g.frame = r.win.slice(); g.V = r.content.slice();   /* the page: the window under its toolbar */
    g.F = { k: g.V[2] / SC.SCR.w };
    WIN = r.win.slice(); VV = g.V.slice(); KV = g.F.k;
    DESK.layout(W, H, WIN, PORT ? null : COL && { col: COL });
    TAGR = []; for (var n = 0; n < NT; n++) TAGR.push(DESK.tagRect(n));   /* where the order's pieces start from */
  }
  CORE.run({
    beats: BEATS,
    world: { Renderer: SC.Renderer, whenReady: SC.whenReady, load: SC.load },
    intro: { end: 700 },
    geometry: geometry,
    camAt: function (b, F) { return { cx: 0, cy: 0, k: F.k }; },
    stateAt: stateAt,
    build: function (e) {
      /* the scene's layer: the window, the desktop and the vehicles, under the words (the card on a phone, the told story
         on desktop, which no tool may cover); on a phone the camera moves it, on desktop it is the page at the window's scale */
      CAM = document.createElement('div'); CAM.className = 'ph-cam';
      e.stage.insertBefore(CAM, e.words); if (e.portrait) TG = TG_P;
      [e.frame, e.zones, e.v].forEach(function (x) { CAM.appendChild(x); });
      var host = CAM;
      BRW = BR.create(host); DESK = DK.create(host); VHC = window.PHVehicle.create(host);
      if (CAM) DESK.el.style.setProperty('--tg', String(TG));
    },
    layout: function (G, e) { if (PORT) camLayout(G, e); else pageFit(G, e); },
    seek: function (b) {
      if (BRW && CHROME) BRW.set(CHROME); if (DESK && DESK_ST) DESK.set(DESK_ST);
      var R = SC.cur(); if (R && CLS) R.classes(CLS);   /* (seek runs before draw: the vehicles copy this frame's states) */
      if (VHC && VEH) VHC.set(VEH.list);
      if (R && MO) R.mo.set(MO.list);
      if (PORT) camSet(b);
      return null;
    },
    destroy: function () { BRW = null; DESK = null; VHC = null; CAM = null; FD = null; COL = null; TG = 1; FA = null; BOXES = null; },
    narrator: function (s) { return s.portrait ? 'card' : 'column'; }, card: function () { return 'bl'; }, cardBox: function (G) { return [0, 0, G.W, G.svh]; },
    cardInset: function (G) { return G.portrait ? 12 : 24; },
    phones: true,
    marks: 'none'
  });
})();
