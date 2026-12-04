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
  if (!document.querySelector('.st-run') || !SC || !CORE || !BR || !S || !DK) return;

  /* --- beats ------------------------------------------------------------ */
  /* tell: the beat's sentence, said as the scroll reaches it; label: the small
     line over it; corner: where the card sits in the window (bl, br, tl, tr).
     hold: where in its beat the page rests. index.html's plain read captions
     its stills with the same sentences. */
  var BEATS = [
    { id: 'shop', w: 1.1, kick: CORE.HP_MARK + 'PrintOS Production Hub', corner: 'bl', tell: 'Every order in a print shop passes from team to team, from the first quote to the van at the door.', hold: [0, .6] },
    { id: 'outside', w: 1.6, label: 'The problem', corner: 'bl', tell: 'PrintOS ran the printers, but the rest of every order lived outside it, in spreadsheets, shared folders, inboxes and chats.', hold: [.1, .9] },
    { id: 'pieces', w: 1.4, label: 'The problem', corner: 'bl', tell: 'So each place told a different story about the same order, and nobody could see the whole job.', hold: [.1, .92] },
    { id: 'accounts', w: 1.8, label: 'Accounts', corner: 'br', tell: 'Now the order is the platform: a client uploads the files, accepts the quote and pays, and accounts see the whole order as it happens.', hold: [.6, .92] },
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
  function desktopAt(b, introT) {
    var open = [], order = ORDER0.slice(), key = -1, sel = [], labels = [], into = [], n;
    var played = introT == null || introT === Infinity;
    /* the windows open over the old PrintOS, one after another; the newest is in front */
    ORDER0.forEach(function (w, k) { var t0 = OPEN0 + k * OPEN_DT; open[w] = played ? 1 : ease((introT - t0) / OPEN_D); if (open[w] > 0) key = w; });
    /* the hunt: each comes to the front in turn, its piece of the order selected */
    for (n = 0; n < NW; n++) if (past(b, 'outside', .1 + n * .1)) { order.splice(order.indexOf(n), 1); order.push(n); key = n; sel[n] = 1; }
    /* Mission Control: they spread out side by side, Safari in the middle; each one's name for the order under it */
    var spread = b < B('pieces', 0) ? 0 : b < B('accounts', 0) ? GLIDE(seg(b, B('pieces', .1), B('pieces', .4))) : 1;
    if (spread > 0) key = -1;
    for (n = 0; n <= NW; n++) labels[n] = b >= B('pieces', .45 + n * .035) && b < B('accounts', .01) ? 1 : 0;
    /* the pum: Safari grows back to its place as the others fly into it, under its edges */
    var safari = b < B('accounts', 0) ? spread : 1 - GLIDE(seg(b, B('accounts', .02), B('accounts', .22)));
    for (n = 0; n < NW; n++) into[n] = b < B('accounts', 0) ? 0 : GLIDE(seg(b, B('accounts', .03 + n * .012), B('accounts', .19 + n * .012)));
    return { open: open, order: order, key: key, sel: sel, spread: spread, labels: labels, into: into, safari: safari, behind: past(b, 'accounts', .02) };
  }

  /* --- the hub: its work area, team to team ------------------------------------ */
  /* [when the slide starts, from, to, how long] -- the rail item is pressed just before */
  var MOVES = [[B('accounts', .42), 2, 0, .18], [B('prepress', .12), 0, 1, .3], [B('production', .12), 1, 2, .3], [B('operations', .12), 2, 3, .3], [B('shipping', .12), 3, 4, .3],
               [B('owner', .12), 4, 5, .3], [B('one', .1), 5, 2, .38],
               [B('every', .1), 2, 0, .14], [B('every', .3), 0, 1, .1], [B('every', .46), 1, 2, .1], [B('every', .62), 2, 3, .1], [B('every', .78), 3, 4, .1]];
  var TAPR = .06;
  function paneAt(b) {
    var p = 2, on = 2, press = -1;
    MOVES.forEach(function (m) {
      if (b >= m[0]) { p = m[1] + (m[2] - m[1]) * GLIDE(seg(b, m[0], m[0] + m[3])); on = m[2]; }
      else if (b >= m[0] - TAPR) press = m[2];
    });
    return { p: p, on: on, press: press };
  }

  /* --- the state, beat by beat ----------------------------------------------------- */
  function past(b, id, x) { return b >= B(id, x); }
  function during(b, id0, x0, id1, x1) { return b >= B(id0, x0) && b < B(id1, x1); }
  var TOLD = [3, 4, 0, 1, 5];   /* the teams Printer 2 stopping touches, in the order they're told */
  var CHROME = null;
  function stateAt(b, F, ctx) {
    var hub = past(b, 'accounts', .28), all = past(b, 'every', .1), c = [[], [], [], [], [], []], i, introT = ctx.introT;
    /* Accounts: Brownie's card selected; the quote accepted; paid */
    if (during(b, 'accounts', .6, 'prepress', .12) || all) c[0].push('is-sel');
    if (past(b, 'accounts', .7)) c[0].push('is-accepted');
    if (past(b, 'accounts', .8)) c[0].push('is-paid');
    /* Pre-press: the approval request selected; Approve tapped; approved; split into its tasks */
    if (during(b, 'prepress', .42, 'production', .12) || all) c[1].push('is-sel');
    if (during(b, 'prepress', .5, 'prepress', .56)) c[1].push('is-tap');
    if (past(b, 'prepress', .54)) c[1].push('is-approved');
    if (past(b, 'prepress', .64)) c[1].push('is-split');
    /* Production: the free slots light; the runs land; the clock runs on and each one is done */
    if (during(b, 'production', .46, 'production', .56)) c[2].push('is-lit');
    if (past(b, 'production', .56)) c[2].push('is-landed');
    if (during(b, 'production', .56, 'operations', .12) || all) c[2].push('is-sel');
    var now = b < B('production', .62) ? 9.5 : b < B('production', .92) ? 9.5 + 2.1 * seg(b, B('production', .62), B('production', .92)) : 11.6;
    /* Operations: #39208's card in On Going, selected; its actions; Notify courier; to Completed */
    if (past(b, 'production', .95)) c[3].push('is-ours');
    if (during(b, 'operations', .44, 'shipping', .12) || all) c[3].push('is-sel');
    if (during(b, 'operations', .5, 'operations', .74)) c[3].push('is-menu');
    if (during(b, 'operations', .62, 'operations', .74)) c[3].push('is-tapnc');
    if (past(b, 'operations', .78)) c[3].push('is-moved');
    /* Shipping: its row selected; Ordered, then Printed once Production is done, then Shipped */
    if (during(b, 'shipping', .42, 'owner', .12) || all) c[4].push('is-sel');
    if (past(b, 'production', .95)) c[4].push('is-printed');
    if (past(b, 'shipping', .56)) c[4].push('is-shipped');
    /* the owner: Thursday's free Printer 2 slot; offered; filled */
    if (past(b, 'owner', .46)) c[5].push('is-free');
    if (past(b, 'owner', .6)) c[5].push('is-offered');
    if (past(b, 'owner', .74)) c[5].push('is-filled');
    if (all) c[5].push('is-all');
    if (all) c[1].push('is-all');
    /* every team: Printer 2 stops and its later jobs move to Printer 3; each team it touches is told, one after another */
    if (past(b, 'one', .52)) { c[2].push('is-stop'); c[5].push('is-stop'); }
    if (past(b, 'one', .58)) c[2].push('is-wave');
    var told = [];
    TOLD.forEach(function (t, n) { if (past(b, 'one', .64 + n * .05)) { told.push(t); c[t].push('is-wave'); } });
    var pa = paneAt(b);
    /* the window: idle while another window is in front; in Mission Control it joins the grid; the hub loads in it */
    var D = desktopAt(b, introT), place = null;
    if (D.safari > 0 && SAFC) place = [(SAFC[0] - WIN[0]) * D.safari, (SAFC[1] - WIN[1]) * D.safari, lerp(1, SAFC[2], D.safari)];
    var k = place ? place[2] : 1, cx = WIN[0] + (place ? place[0] : 0) + WIN[2] * k / 2, cy = WIN[1] + (place ? place[1] : 0) + WIN[3] * k * .45;
    D.targets = []; for (i = 0; i < NW; i++) D.targets.push([cx, cy]);
    DESK_ST = D;
    var load = introT != null && introT !== Infinity ? seg(introT, 80, 560) : b >= B('accounts', .28) && b < B('accounts', .37) ? seg(b, B('accounts', .28), B('accounts', .36)) : 1;
    CHROME = { addr: 'printos.com', load: load, idle: D.key >= 0 || (D.spread > 0 && !D.behind), place: place };
    return { introT: introT, mode: hub ? 'hub' : 'old', pane: pa.p,
             rail: { on: pa.on, press: pa.press, told: told, bell: told.length }, now: now, cls: c.map(function (l) { return l.join(' '); }) };
  }

  /* --- the engine ------------------------------------------------------------------ */
  var BRW = null, DESK = null, WIN = [0, 0, 1, 1], SAFC = null, DESK_ST = null;
  function geometry(g) {
    if (!BRW) return;
    var r = BRW.layout(g.W, g.SH);
    g.frame = r.win.slice(); g.V = r.content.slice();   /* the page: the window under its toolbar */
    g.F = { k: g.V[2] / SC.SCR.w };
    WIN = r.win.slice();
    SAFC = DESK.layout(g.W, g.SH, WIN).grid;   /* Safari's own Mission Control cell */
  }
  CORE.run({
    beats: BEATS,
    world: { Renderer: SC.Renderer, whenReady: SC.whenReady, load: SC.load },
    intro: { end: OPEN0 + NW * OPEN_DT + OPEN_D + 200 },
    geometry: geometry,
    camAt: function (b, F) { return { cx: 0, cy: 0, k: F.k }; },
    stateAt: stateAt,
    build: function (e) { BRW = BR.create(e.stage, e.v); DESK = DK.create(e.stage); },
    seek: function () { if (BRW && CHROME) BRW.set(CHROME); if (DESK && DESK_ST) DESK.set(DESK_ST); return null; },
    destroy: function () { BRW = null; DESK = null; },
    narrator: 'card', card: function (k) { return BEATS[k].corner; }, cardBox: function (G) { return G.V; },
    marks: 'none'
  });
})();
