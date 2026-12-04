/* HP PrintOS Production Hub -- the scroll story, in three acts and eleven frames.
 *
 *   The problem      1  the shop      Every order passes from team to team.
 *                    2  the apps      PrintOS had grown into an app per team.
 *                    3  the pieces    The same order, a different answer in each.
 *   Team by team     4  accounts      The quote accepted and paid, as it happens.
 *   (order #39208)   5  pre-press     Approved; the order splits into its print and its cut.
 *                    6  production    Both land in the schedule's free slots.
 *                    7  operations    The courier is called from the same order.
 *                    8  shipping      Shipped; the client can follow it.
 *                    9  owner         The week as it is: a free slot, sold.
 *   What it adds up to 10 every team  A change in one place reaches every job it touches.
 *                   11  every shop    Each job carries its whole story.
 *
 * Full bleed: the real screens (story-screens.js, in story-scene.js's world)
 * fill the view, one team at a time; the camera pulls out to the whole shop
 * for the problem and the ending. There is no order card: each screen shows
 * the order -- its card, its slot, its row -- selected where the camera is.
 * One change to the order a beat. The narration is one floating card, a
 * sentence at a time, in a corner each beat picks to keep the action clear.
 *
 * The narration tells what the product lets each team do; never what its
 * designer did (that's in Read more), and no numbers. The engine is
 * work/_shared/story-core.js.
 */
(function () {
  'use strict';

  var SC = window.PHScene, CORE = window.StoryCore;
  if (!document.querySelector('.st-run') || !SC || !CORE || !window.PHScreens) return;

  /* --- beats ------------------------------------------------------------ */
  /* tell: the beat's sentence, said as the scroll reaches it; label: the small
     line over it; corner: where the card sits (bl, br, tl, tr). hold: where in
     its beat the camera rests. index.html's plain read captions its stills
     with the same sentences. */
  var BEATS = [
    { id: 'shop', w: 1.1, kick: CORE.HP_MARK + 'PrintOS Production Hub', corner: 'bl', tell: 'Every order in a print shop passes from team to team, from the first quote to the van at the door.', hold: [0, .6] },
    { id: 'apps', w: 1.3, label: 'The problem', corner: 'bl', tell: 'Over the years PrintOS had grown into separate apps, one for each team, and each kept its own piece of every order.', hold: [.5, .9] },
    { id: 'pieces', w: 1.3, label: 'The problem', corner: 'bl', tell: 'So the same order had a different answer in every app, and nobody could see the whole job.', hold: [.5, .92] },
    { id: 'accounts', w: 1.3, label: 'Accounts', corner: 'br', tell: 'Now the order is the platform: a client uploads the files, accepts the quote and pays, and accounts see the whole order as it happens.', hold: [.12, .9] },
    { id: 'prepress', w: 1.3, label: 'Pre-press', corner: 'bl', tell: 'Pre-press approves it for production, and the order splits into the print and the cut it needs.', hold: [.1, .9] },
    { id: 'production', w: 1.4, label: 'Production', corner: 'bl', tell: 'Production sees both land in the free slots of the schedule, the print on one printer and the cut right after it.', hold: [.1, .9] },
    { id: 'operations', w: 1.2, label: 'Operations', corner: 'br', tell: 'Operations call the courier from the same order and mark their task done.', hold: [.1, .9] },
    { id: 'shipping', w: 1.2, label: 'Shipping', corner: 'bl', tell: 'When the courier picks it up, the client is told automatically, with a link to follow it.', hold: [.1, .9] },
    { id: 'owner', w: 1.4, label: 'Owner', corner: 'bl', tell: 'And the owner sees the week as it is: where the machines are busy, where there’s room, and which slot to sell next.', hold: [.1, .92] },
    { id: 'one', w: 1.4, label: 'Every team', corner: 'bl', tell: 'Every team now works from the same order, so a change made in one place reaches every job it touches.', hold: [.35, .92] },
    { id: 'every', w: 1.5, label: 'Every job', corner: 'bl', tell: 'From the first request to the final delivery, each job carries its whole story, and the automation lives in the workflow itself.', hold: [.45, .97] }
  ];
  var BI = {}; BEATS.forEach(function (bt, i) { BI[bt.id] = i; });
  var NB = BEATS.length;
  function at(b) { var i = Math.min(Math.floor(b), NB - 1); return { id: BEATS[i].id, u: b >= NB ? 1 : b - i }; }

  /* --- the camera ---------------------------------------------------------- */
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
  var GLIDE = bez(.45, 0, .15, 1);
  var between = CORE.between, seg = CORE.seg;
  var TEAM0 = BI.accounts;   /* beats accounts..owner are the teams, in order */
  function geometry(g) {
    g.V = [0, 0, g.W, g.SH]; g.frame = g.V.slice();   /* full bleed: the world is the whole stage */
    g.F = SC.framings(g.W, g.SH);
  }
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

  /* --- the world's state ----------------------------------------------------- */
  /* each beat's change, at its point in the beat (b: the story's position, beats
     from 0). Once a team's change has happened it stays; the order is selected
     on a screen while the camera is there, and on every screen at the end. */
  function past(b, id, x) { return b >= BI[id] + x; }
  function during(b, id0, x0, id1, x1) { return b >= BI[id0] + x0 && b < BI[id1] + x1; }
  var SPLIT = 0;   /* the plane's split now: the tags follow their screens */
  function stateAt(b, F, ctx) {
    var a = at(b), x = a.u;
    var split = a.id === 'apps' ? seg(x, .15, .65) : a.id === 'pieces' ? 1 : a.id === 'accounts' ? 1 - seg(x, 0, .22) : 0;
    var all = past(b, 'every', .3), c = [[], [], [], [], [], []], n;
    if (split > .5) for (n = 0; n < 6; n++) c[n].push('is-app');   /* each its own app: its name, no shared rail */
    /* Accounts: Brownie's card arrives first and is selected; the quote accepted; paid */
    if (past(b, 'accounts', .45)) c[0].push('is-brownie');
    if (past(b, 'accounts', .58)) c[0].push('is-accepted');
    if (past(b, 'accounts', .7)) c[0].push('is-paid');
    if (during(b, 'accounts', .45, 'prepress', .3) || all) c[0].push('is-sel');
    /* Pre-press: Approve is tapped; approved; the order splits into its print and its cut */
    if (during(b, 'prepress', .4, 'prepress', .48)) c[1].push('is-tap');
    if (past(b, 'prepress', .46)) c[1].push('is-approved');
    if (past(b, 'prepress', .6)) c[1].push('is-split');
    if (all) c[1].push('is-all');
    /* Production: the two free slots light; the runs land; the clock runs on and each one is done */
    if (during(b, 'production', .36, 'production', .5)) c[2].push('is-lit');
    if (past(b, 'production', .5)) c[2].push('is-landed');
    if (during(b, 'production', .5, 'operations', .3) || all) c[2].push('is-sel');
    var now = b < BI.production + .58 ? 9.5 : a.id === 'production' ? 9.5 + 2.1 * seg(x, .58, .9) : 11.6;
    /* Operations: #39208's card in On Going, selected; its actions; Notify courier; to Completed */
    if (past(b, 'production', .95)) c[3].push('is-ours');
    if (during(b, 'operations', .3, 'shipping', .3) || all) c[3].push('is-sel');
    if (during(b, 'operations', .42, 'operations', .68)) c[3].push('is-menu');
    if (during(b, 'operations', .55, 'operations', .68)) c[3].push('is-tapnc');
    if (past(b, 'operations', .72)) c[3].push('is-moved');
    /* Shipping: its row selected; shipped, the tracking caught up */
    if (during(b, 'shipping', .3, 'owner', .3) || all) c[4].push('is-sel');
    if (past(b, 'shipping', .5)) c[4].push('is-shipped');
    /* the owner: Thursday's free Printer 2 slot; offered; filled */
    if (past(b, 'owner', .38)) c[5].push('is-free');
    if (past(b, 'owner', .55)) c[5].push('is-offered');
    if (past(b, 'owner', .7)) c[5].push('is-filled');
    if (all) c[5].push('is-all');
    /* every team: Printer 2 stops, its later jobs move to Printer 3, and the change reaches every screen, out from Production */
    if (past(b, 'one', .42)) { c[2].push('is-stop'); c[5].push('is-stop'); }
    [2, 1, 3, 0, 4, 5].forEach(function (i, n) { if (past(b, 'one', .55 + n * .04)) c[i].push('is-wave'); });
    SPLIT = split;
    return { introT: ctx.introT, split: split, now: now, cls: c.map(function (l) { return l.join(' '); }) };
  }

  /* --- tags riding the screens, the problem only: the teams, the apps they were,
     and each app's own answer about #39208 ---------------------------------- */
  var ANSWERS = ['Accepted', 'Awaiting files', 'Unscheduled', 'Unassigned', 'Ordered', 'No data'];
  function tag(i, html, vis, right) {
    return { cls: right ? 'st-tag ph-ans' : 'st-tag', html: html, ax: right ? 'left' : 'tl', vis: vis,
             at: function () { var p = SC.screenXY(i, SPLIT); return [p[0] + (right ? SC.SCR.w : 0), p[1]]; },
             dy: right ? function () { return -16; } : null };
  }
  var OVS = [];
  SC.TEAMS.forEach(function (name, i) {
    OVS.push(tag(i, name, function (b) { var a = at(b), x = a.u; return a.id === 'shop' ? seg(b, .1, .3) : a.id === 'apps' ? 1 - seg(x, .05, .25) : 0; }));
  });
  SC.APPS.forEach(function (name, i) {
    OVS.push(tag(i, name, function (b) {
      var a = at(b), x = a.u;
      return a.id === 'apps' ? seg(x, .35, .55) : a.id === 'pieces' ? 1 : a.id === 'accounts' ? 1 - seg(x, 0, .12) : 0;
    }));
    OVS.push(tag(i, '<b>#39208</b> · ' + ANSWERS[i], function (b) {
      var a = at(b), x = a.u;
      return a.id === 'pieces' ? seg(x, .3 + i * .06, .38 + i * .06) : a.id === 'accounts' ? 1 - seg(x, 0, .12) : 0;
    }, true));
  });

  CORE.run({
    beats: BEATS,
    world: { Renderer: SC.Renderer, whenReady: SC.whenReady, load: SC.load },
    intro: { end: 1400 },
    geometry: geometry, camAt: camAt, stateAt: stateAt, overlays: OVS,
    narrator: 'card', card: function (k) { return BEATS[k].corner; },
    marks: 'none'
  });
})();
