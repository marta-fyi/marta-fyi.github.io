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
  function geometry(g) { g.F = SC.framings(g.V[2], g.V[3]); }
  function camAt(b, F) { return F.shop; }
  function stateAt(b, F, ctx) { return { b: b, introT: ctx.introT }; }

  /* --- the caption card: what's in view, the order and its state, and when */
  var FOCUS = { shop: 'The shop', apps: 'The apps', pieces: 'Order #39208', accounts: 'Accounts', prepress: 'Pre-press', production: 'Production',
                operations: 'Operations', shipping: 'Shipping', owner: 'Owner', one: 'Every team', every: 'Every shop' };
  /* the order's states as its card shows them (page.js STATES), by the beat that reaches each */
  var STATE = { shop: '—', apps: '—', pieces: '—', accounts: 'Accepted', prepress: 'Scheduled', production: 'Printed',
                operations: 'Courier notified', shipping: 'Shipped', owner: 'Shipped', one: 'Shipped', every: 'Shipped' };
  var WHEN = { accounts: 'Mon 22/04 · 08:31 · Accounts', prepress: 'Mon 22/04 · 09:02 · Pre-press', production: 'Mon 22/04 · 10:45 · Production',
               operations: 'Mon 22/04 · 14:05 · Operations', shipping: 'Mon 22/04 · 17:56 · Shipping', owner: 'Week 22–26/04 · Owner' };
  var CAPTION = '<div class="st-tb__row"><div class="st-tb__c"><span class="st-tb__k">Focus</span><span class="st-roll" data-roll="title"></span></div></div>' +
    '<div class="st-tb__row"><div class="st-tb__c st-tb__c--order"><span class="st-tb__k">Order</span><span class="st-roll" data-roll="order"></span></div>' +
      '<div class="st-tb__c"><span class="st-tb__k">State</span><span class="st-roll" data-roll="state"></span></div></div>' +
    '<div class="st-tb__row st-tb__r--x"><div class="st-tb__c"><span class="st-tb__k" data-x="k"></span><span class="st-roll" data-roll="x"></span></div></div>';
  var T = null, els = null, lastI = 0;
  function caption(cam, b, F, clocks) {
    var a = at(b), i = BI[a.id], dir = i >= lastI ? 1 : -1; lastI = i;
    roll(T.title, FOCUS[a.id], dir);
    roll(T.order, i >= BI.pieces ? '#39208' : '—', dir);
    roll(T.state, STATE[a.id], dir);
    var xr = WHEN[a.id] ? ['When', WHEN[a.id]] : a.id === 'every' && a.u > .5 ? ['Status', 'Live'] : null;
    els.tb.classList.toggle('st-tb--x', !!xr);
    if (xr) { if (T.xk.textContent !== xr[0]) T.xk.textContent = xr[0]; roll(T.xv, xr[1], 1); }
  }

  CORE.run({
    beats: BEATS,
    world: { Renderer: SC.Renderer, whenReady: SC.whenReady },
    intro: { end: 0 },
    geometry: geometry, camAt: camAt, stateAt: stateAt, overlays: [],
    caption: { html: CAPTION, update: caption },
    build: function (e) {
      els = e;
      var q = function (s) { return e.stage.querySelector(s); };
      T = { title: q('[data-roll="title"]'), order: q('[data-roll="order"]'), state: q('[data-roll="state"]'), xk: q('[data-x="k"]'), xv: q('[data-roll="x"]') };
    },
    layout: function (g, e) { els = e; },
    destroy: function () { els = null; },
    marks: 'print'
  });
})();
