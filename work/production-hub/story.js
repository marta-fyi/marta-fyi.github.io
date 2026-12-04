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
    SPLIT = split;
    return { introT: t, split: split, mark: mark, stop: stop, wave: wave, field: field };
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
    caption: { html: CAPTION, update: caption },
    build: function (e) {
      els = e;
      var q = function (s) { return e.stage.querySelector(s); };
      var all = function (s) { return Array.prototype.slice.call(e.stage.querySelectorAll(s)); };
      T = { cap: q('.ph-cap'), state: q('[data-roll="state"]'), segs: all('.ph-tl__s'), nodes: all('.ph-tl__n'), labels: all('.ph-tl__l') };
    },
    layout: function (g, e) { els = e; },
    destroy: function () { els = null; },
    marks: 'print'
  });
})();
