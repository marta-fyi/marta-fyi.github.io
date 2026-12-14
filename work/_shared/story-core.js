/* The scroll story's engine, shared by the case studies told as stories
 * (work/build-workspace/, work/production-hub/).
 *
 * The scaffold is miro.design's (portfolio-manifesto-v3.tsx in the
 * miro26-fall clone), ported to plain JS: beats with weights, one tall run
 * with a sticky stage, the words said beside it by a narrator, and a coda
 * that speeds the stage up to page speed before it lets go into the closing
 * text. A story brings its world (a canvas renderer), its camera and state
 * per beat, the overlays riding the world, the caption card's rows, and any
 * promo-engine frames scrubbed by scroll:
 *
 *   StoryCore.run({
 *     beats: [{ id, w, act, tell, hold, kick? }],
 *     world: { Renderer, whenReady(fn), load() },    canvas world: new Renderer(cv), .size(w, h, dpr), .draw(cam, st)
 *     intro: { end },                                the opening's clock, ms (state gets ctx.introT)
 *     geometry(G),                                   adds G.F (framings) and anything else to the layout
 *     camAt(b, F), stateAt(b, F, ctx),
 *     overlays: [{ cls, html, at(cam), ax, dy?(cam), vis(b) }],
 *     hosts: '<div class=…>',                        frame hosts inside the view, before the caption
 *     caption?: { html, update(cam, b, F, clocks, dir) },   optional
 *     build(els), layout(G, els), seek(b) -> clocks, destroy(),
 *     marks: 'zones' | 'print' | 'none',             the stage's border: a drawing sheet's zones, a print's marks, or none (full bleed)
 *     narrator: 'column' | 'card', card(k)           the words beside the world, or in one floating card, a sentence at a time
 *       (or fn({ portrait }) -> one of them)         (chosen for the stage's shape: a column on desktop, a card on phones)
 *                                                    (card(k): its corner for beat k, 'bl' 'br' 'tl' 'tr';
 *     cardBox?(G) -> [x, y, w, h]                     the box whose corners it sits in, by default the stage;
 *     cardInset?(G) -> px                             how far in from them, by default 24)
 *   phones?: true                                    phones and upright tablets play the story too, on a portrait stage
 *                                                    (geometry may then set G.words, the column's own box, for narrator 'column')
 *   })
 *
 * Modes: the story (desktop), or the plain read (reduced motion, ?stage=plain,
 * no canvas, and phones unless the story plays on them): the decision is made
 * before first paint by the inline script in each index.html (it repeats
 * PLAIN_Q where phones get the plain read) and kept current here.
 * A story with phones: true plays on them (PLAIN_Q, or ?stage=portrait to try
 * it on a desktop) on a portrait stage: G.portrait, the screen's own height
 * with no floor, its small and large viewport heights (G.svh, G.lvh: steady
 * while iOS's toolbar comes and goes), and els.portrait at build. The story
 * lays its world out for it; a switch between the two shapes builds the stage again.
 */
window.StoryCore = (function () {
  'use strict';

  var PLAIN_Q = '(max-width: 767px), (orientation: portrait) and (max-width: 1023px)';

  function clamp(v, a, b) { return Math.min(b == null ? 1 : b, Math.max(a == null ? 0 : a, v)); }
  function seg(x, a, b) { return clamp((x - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function px(n) { return Math.round(n) + 'px'; }
  function place(el, r) { el.style.left = px(r[0]); el.style.top = px(r[1]); el.style.width = px(r[2]); el.style.height = px(r[3]); }
  function show(el, on) { var v = on ? 'visible' : 'hidden'; if (el.style.visibility !== v) el.style.visibility = v; }

  /* framings { cx, cy, k }: a box fitted to the view with a margin */
  function fit(x, y, w, h, Vw, Vh, m) {
    var k = Math.min(Vw * (1 - 2 * m) / w, Vh * (1 - 2 * m) / h);
    return { cx: x + w / 2, cy: y + h / 2, k: k };
  }
  /* between two framings: zoom about the one point that stays put on screen,
     so a dive is one straight move */
  function between(A, B, e) {
    if (e <= 0) return A; if (e >= 1) return B;
    if (Math.abs(Math.log(B.k / A.k)) < 1e-4) return { cx: A.cx + (B.cx - A.cx) * e, cy: A.cy + (B.cy - A.cy) * e, k: A.k };
    var fx = (B.cx * B.k - A.cx * A.k) / (B.k - A.k), fy = (B.cy * B.k - A.cy * A.k) / (B.k - A.k);
    var k = A.k * Math.pow(B.k / A.k, e);
    return { cx: fx - (fx - A.cx) * A.k / k, cy: fy - (fy - A.cy) * A.k / k, k: k };
  }

  /* a label that rolls to its new text (up when zooming in, down when out) */
  function roll(el, txt, dir) {
    if (el.getAttribute('data-t') === txt) return;
    el.setAttribute('data-t', txt);
    var spans = el.children;
    while (spans.length > 1) el.removeChild(spans[0]);
    var old = spans[0], n = document.createElement('span');
    n.textContent = txt;
    if (!old) { el.appendChild(n); return; }
    n.style.transition = 'none'; n.style.transform = 'translateY(' + (100 * dir) + '%)';
    el.appendChild(n);
    void n.offsetWidth;
    n.style.transition = ''; n.style.transform = '';
    old.style.transform = 'translateY(' + (-100 * dir) + '%)';
    setTimeout(function () { if (old.parentNode === el) el.removeChild(old); }, 520);
  }

  /* HP's mark, in ink, before the product's name (each index.html's plain h1 carries the same) */
  /* the told story's column: where its first line starts, and how low its newest line may reach, as parts of its height
     (exported: a story laying things out under the words needs them) */
  var COL_START = .16, COL_FLOOR = .86;
  var HP_MARK = '<svg class="st-hp" viewBox="0 0 100 100" fill="currentColor" role="img" aria-label="HP"><g transform="matrix(1.25,0,0,-1.25,-67.822513,702.43127)"><g transform="matrix(1.5180439,0,0,1.5180439,-28.149474,-249.71011)"><g transform="translate(106.93201,508.32201)"><path d="m 0,0 c 0,14.524 -11.773,26.297 -26.297,26.297 -0.396,0 -0.79,-0.01 -1.182,-0.028 l -5.379,-14.784 4.685,0 c 2.787,0 4.289,-2.146 3.335,-4.767 l -6.635,-18.234 -5.571,10e-4 7.12,19.544 -4.189,0 -7.12,-19.544 -5.573,0 8.372,23 10e-4,0 5.036,13.841 C -44.471,22.228 -52.594,12.063 -52.594,0 c 0,-12.421 8.613,-22.83 20.192,-25.583 l 4.88,13.411 0.004,0 8.609,23.657 10.261,0 c 2.79,0 4.291,-2.146 3.337,-4.767 l -5.83,-16.015 c -0.444,-1.22 -1.869,-2.218 -3.167,-2.218 l -7.396,0 -5.374,-14.77 c 0.259,-0.007 0.52,-0.012 0.781,-0.012 C -11.773,-26.297 0,-14.523 0,0"/></g><g transform="translate(96.546997,516.36501)"><path d="m 0,0 -4.187,0 -5.864,-16.089 4.187,0 L 0,0"/></g></g></g></svg>';

  function run(cfg) {
    var root = document.documentElement;
    var runEl = document.querySelector('.st-run'), close = document.querySelector('.st-close');
    if (!runEl) return;
    var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var Q = new URLSearchParams(location.search);
    var world = cfg.world, overlays = cfg.overlays || [], CARD = false;   /* the card or the column: set at each build, for the stage's shape */

    /* --- beats ------------------------------------------------------------ */
    var BEATS = cfg.beats;
    var BI = {}; BEATS.forEach(function (bt, i) { BI[bt.id] = i; });
    var NB = BEATS.length;
    var SIGN_W = .15, CODA_W = .45, CODA_RAMP = .7, SCREENS_PER_BEAT = 1.1;
    var WEIGHTS = BEATS.map(function (bt) { return bt.w; }).concat([SIGN_W, CODA_W]);
    var W_ALL = WEIGHTS.reduce(function (a, w) { return a + w; }, 0);
    var SCREENS_PER_WEIGHT = SCREENS_PER_BEAT - 1 / W_ALL;
    var CODA_AT = NB + 1;
    var CODA_TRAVEL = (CODA_RAMP / 2 + (1 - CODA_RAMP)) * CODA_W * SCREENS_PER_WEIGHT;   /* in stage heights */
    function bAt(p) {
      var pos = p * W_ALL;
      for (var i = 0; i < WEIGHTS.length; i++) {
        if (pos <= WEIGHTS[i] || i === WEIGHTS.length - 1) return i + Math.min(1, pos / WEIGHTS[i]);
        pos -= WEIGHTS[i];
      }
      return WEIGHTS.length;
    }
    function pAt(b) {
      var i = Math.min(WEIGHTS.length - 1, Math.floor(b)), before = 0;
      for (var j = 0; j < i; j++) before += WEIGHTS[j];
      return (before + (b - i) * WEIGHTS[i]) / W_ALL;
    }
    /* distance travelled accelerating from rest to page speed over len, then cruising */
    function rampDist(x, len) { return x <= 0 ? 0 : x < len ? x * x / (2 * len) : len / 2 + (x - len); }

    /* --- the narrator ------------------------------------------------------ */
    /* The story is told beside the world, as the scroll reaches each beat
       (halfway from the last beat's hold to its own): a sentence a beat, in the
       closing text's size, each one continuing the line where the last ended,
       a new paragraph only where the story turns. It arrives on its own clock,
       a word or two at a time, about reading pace, longer after a comma or a
       full stop; each word fades up into place. The text grows down the
       column; once the next sentence wouldn't fit, the column slides up just
       enough before its first word, and the oldest lines leave under the top
       edge. What's been said turns grey. Scrolled back to, a sentence is
       already there: it never streams backwards or twice. */
    var HOLDS = BEATS.map(function (bt, i) { return [i + bt.hold[0], i + bt.hold[1]]; });
    var TRIG = HOLDS.map(function (h, k) { return k ? (HOLDS[k - 1][1] + h[0]) / 2 : -Infinity; });
    var HYS = .03;                 /* beats: how far back past a trigger before the beat before is the latest again */
    var FIRST = 300, LEAD = 400;   /* ms before a beat's first word: on load; otherwise (covers the column's 360 ms slide) */
    var CARD_MOVE = 640;           /* ...and when the card changes corner (its move is 600 ms, story-core.css) */
    var PACE = 30;                 /* ms a word, give or take a fifth */
    var START = COL_START, FLOOR = COL_FLOOR;  /* of the window: where the story starts; how low its newest line may reach */
    var CLOSE_GAP = 32;            /* px from the story's last line to the closing text's top (its own 1.5rem padding follows) */
    var SAY = [];                  /* per beat, ms from its first word to its last word in */
    function rng(seed) {           /* seeded, so every load (and screenshot) speaks with the same rhythm */
      return function () {
        seed = (seed + 0x6D2B79F5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    /* a line as words, each with its moment: about base ms apart, give or take a
       fifth, 100 more after a comma, 250 after a full stop */
    function spoken(text, base, t, rnd) {
      var last = t;
      var html = text.split(' ').map(function (w) {
        last = t;
        t += base * (.8 + .4 * rnd());
        if (/,$/.test(w)) t += 100;
        if (/[.?!:]$/.test(w)) t += 250;
        return '<span class="st-w" style="--d:' + Math.round(last) + 'ms">' + w + '</span>';
      }).join(' ');
      return { html: html, t: t, last: last };
    }

    /* --- the opening's clock ------------------------------------------------ */
    /* ms since the world was ready; Infinity once it has played, or when the
       page opens anywhere but the top */
    var introT = 0, introT0 = 0, introEnd = cfg.intro ? cfg.intro.end : 0;
    function introStart() {
      if (B > .25) { introT = Infinity; return; }
      introT0 = performance.now(); introT = 0;
      (function tick() {
        if (!els || introT === Infinity) return;
        introT = performance.now() - introT0;
        if (introT >= introEnd || B > .6) introT = Infinity;   /* scrolled well on: the opening completes */
        lastB = -1; frame();
        if (introT !== Infinity) requestAnimationFrame(tick);
      })();
    }
    var ctx = { get introT() { return introT; } };

    /* --- the stage -------------------------------------------------------- */
    var G = null, R = null, els = null, raf = 0, lastB = -1, built = false;
    var ZONES_X = 8, ZONES_Y = 6;

    function plainMode() {
      var m = window.matchMedia;
      return /[?&]stage=plain/.test(location.search) || !window.CanvasRenderingContext2D ||
        m('(prefers-reduced-motion: reduce)').matches || (!cfg.phones && m(PLAIN_Q).matches);
    }
    /* the portrait stage (a story with phones: true): phones and upright tablets */
    var PORT = false, probes = null, lastVP = '';
    function portraitMode() { return !!cfg.phones && (window.matchMedia(PLAIN_Q).matches || /[?&]stage=portrait/.test(location.search)); }
    /* the small and large viewport heights (iOS's toolbar shown, hidden): steady while it comes and goes */
    function viewport() {
      var o = window.__stVP;
      if (o) return { svh: o.svh, lvh: o.lvh };
      if (!probes) probes = ['svh', 'lvh'].map(function (u) {
        var e = document.createElement('div');
        e.style.cssText = 'position:absolute;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:100' + u;
        document.body.appendChild(e); return e;
      });
      var s = probes[0].offsetHeight || window.innerHeight, l = probes[1].offsetHeight || window.innerHeight;
      return { svh: s, lvh: Math.max(s, l) };
    }
    function vpKey() { var v = viewport(); return v.svh + 'x' + v.lvh; }

    function geometry() {
      var W = document.documentElement.clientWidth, H = Math.max(640, window.innerHeight);
      /* the words take the homepage's first column, as every text on the site does (style.css .study: the window less
         its gutters, three columns 4rem apart); the world takes the other two */
      var gut = Math.round(W * .05), wx = gut, wordsW = Math.round((W - 2 * gut - 2 * 64) / 3), M = 18;
      var fx = wx + wordsW + 64, fy = Math.round(Math.max(24, H * .05)), fw = W - fx - gut, fh = H - 2 * fy;
      var V = [fx + M, fy + M, fw - 2 * M, fh - 2 * M];
      var g = { W: W, SH: H, gut: gut, wx: wx, wordsW: wordsW, M: M, frame: [fx, fy, fw, fh], V: V };
      if (PORT) { var vp = viewport(); g.SH = vp.lvh; g.svh = vp.svh; g.lvh = vp.lvh; g.portrait = true; }   /* the screen's own height, no floor */
      if (cfg.geometry) cfg.geometry(g);
      return g;
    }

    /* the story: one paragraph per act, each beat a span continuing the line
       where the last one ended; the kick arrives with the first word */
    function tellHTML() {
      if (CARD) return BEATS.map(function (bt, k) {   /* a card: each beat its own block, a label over its sentence */
        var a = spoken(bt.tell, PACE, 0, rng(k + 7));
        SAY[k] = a.last + 220;
        return '<div class="st-beat"><p class="st-lab"><span class="st-w" style="--d:0ms">' + (k ? bt.label || '' : bt.kick || bt.label || '') + '</span></p>' +
          '<p class="st-say">' + a.html + '</p></div>';
      }).join('');
      var acts = [];
      BEATS.forEach(function (bt, k) {
        var a = spoken(bt.tell, PACE, 0, rng(k + 7));
        SAY[k] = a.last + 220;
        (acts[bt.act] = acts[bt.act] || []).push('<span class="st-beat">' + a.html + '</span>');
      });
      return '<p class="st-kick"><span class="st-w" style="--d:0ms">' + BEATS[0].kick + '</span></p>' +
        acts.map(function (a) { return '<p class="st-p">' + a.join(' ') + '</p>'; }).join('');
    }

    function build() {
      CARD = (typeof cfg.narrator === 'function' ? cfg.narrator({ portrait: PORT }) : cfg.narrator) === 'card';
      runEl.innerHTML =
        '<div class="st-stage' + (cfg.marks === 'print' ? ' st-stage--print' : cfg.marks === 'none' ? ' st-stage--bare' : '') + '">' +
          '<div class="st-frame"></div><div class="st-zones"></div>' +
          (CARD ? '<div class="st-words st-words--card"><div class="st-col">' + tellHTML() + '</div></div>'
                : '<div class="st-words"><div class="st-win"><div class="st-col">' + tellHTML() + '</div></div></div>') +
          '<div class="st-v"><canvas class="st-cv"></canvas><div class="st-ov"></div>' +
            (cfg.hosts || '') +
            (cfg.caption ? '<div class="st-tb">' + cfg.caption.html + '</div>' : '') +
          '</div>' +
        '</div>';
      var st = runEl.firstChild;
      els = {
        stage: st, frame: st.querySelector('.st-frame'), zones: st.querySelector('.st-zones'),
        words: st.querySelector('.st-words'), win: st.querySelector('.st-win'), col: st.querySelector('.st-col'),
        slots: Array.prototype.slice.call(st.querySelectorAll('.st-beat')), kick: st.querySelector('.st-kick'),
        v: st.querySelector('.st-v'), cv: st.querySelector('.st-cv'), ov: st.querySelector('.st-ov'), tb: st.querySelector('.st-tb')
      };
      if (PORT) { els.portrait = true; st.classList.add('st-stage--portrait'); }
      els.ovs = overlays.map(function (o) {
        var e = document.createElement('div'); e.className = 'st-o ' + o.cls; e.innerHTML = o.html; els.ov.appendChild(e); return e;
      });
      if (cfg.build) cfg.build(els);
      R = new world.Renderer(els.cv);
      built = true;
      layout();
      world.whenReady(function () { drawn = true; lastB = -1; frame(); introStart(); });
    }

    function destroy() {
      runEl.innerHTML = ''; runEl.style.height = ''; close.style.marginTop = ''; close.style.marginBottom = ''; built = false; els = null; R = null;
      if (cfg.destroy) cfg.destroy();
      cur = -1; said = []; drawn = false;
    }

    /* the narrator's state: the latest beat, which have been said, where each one's last line ends */
    var cur = -1, said = [], BOT = [], snapNext = false, unsnap = 0, drawn = false;   /* drawn: it speaks once the world is there */
    function speaking(s, j, now) { return s.classList.contains('is-on') && +s.getAttribute('data-t0') + SAY[j] > now; }
    /* the story starts just under the window's soft top edge and grows down; the
       column slides up only as far as the latest beat's last line needs to clear the floor */
    function scroll() {
      if (CARD) { cardPlace(); return; }
      var c = Math.max(cur, 0), H = G.words ? G.words[3] : G.frame[3];
      var y = Math.min(START * H, FLOOR * H - BOT[c]);
      els.col.style.transform = 'translate3d(0,' + Math.round(y) + 'px,0)';
    }
    /* is-snap (all the words) and is-now (one message): no transitions until two
       frames from now, so a jump (goTo, a resize) or a message passed over lands
       at once, and later changes move again */
    function soon() {
      if (unsnap) cancelAnimationFrame(unsnap);
      unsnap = requestAnimationFrame(function () {
        unsnap = requestAnimationFrame(function () {
          unsnap = 0; if (!els) return;
          els.words.classList.remove('is-snap', 'is-still');
          Array.prototype.forEach.call(els.words.querySelectorAll('.is-now'), function (s) { s.classList.remove('is-now'); });
        });
      });
    }
    function snap() { els.words.classList.add('is-snap'); soon(); }
    /* the card: as tall as the beat being said, in that beat's corner (it moves there) */
    var CH = [], CPAD = [0, 0], CW = 0, CI = 24;
    function cardPlace() {
      var c = Math.max(cur, 0), h = CH[c] || 0, a = cfg.card ? cfg.card(c) : 'bl';
      var bx = cfg.cardBox ? cfg.cardBox(G) : [0, 0, G.W, G.SH];   /* the corners it sits in: the stage, or the story's own box */
      var ci = cfg.cardInset ? cfg.cardInset(G) : CI;
      var x = a.charAt(1) === 'r' ? bx[0] + bx[2] - ci - CW : bx[0] + ci, y = a.charAt(0) === 'b' ? bx[1] + bx[3] - ci - h - CPAD[0] - CPAD[1] : bx[1] + ci;
      if (cur < 0) y = G.SH + 24;   /* before it has anything to say, it waits under the stage's bottom edge, and rises with its first sentence */
      els.col.style.height = px(h);
      els.words.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
    }
    function speak(k, jump) {
      var prev = cur, now = performance.now(), lead = prev < 0 ? FIRST : LEAD;
      if (CARD && (prev < 0 || cfg.card && cfg.card(prev) !== cfg.card(k))) lead = CARD_MOVE;   /* the card reaches its corner first */
      cur = k;
      if (jump) snap();
      els.slots.forEach(function (s, j) {
        var on = j <= k, was = s.classList.contains('is-on'), fast = j < k && (!was || speaking(s, j, now));
        (j || !els.kick ? [s] : [s, els.kick]).forEach(function (e) {   /* the kick goes with the first beat */
          if (fast) { e.classList.add('is-now'); soon(); }   /* passed over, or still arriving when the next starts: said at once */
          if (j === k && !was) {
            e.classList.toggle('is-again', !!said[k]);   /* said before: back in one move, not word by word */
            e.style.setProperty('--lead', lead + 'ms');
          }
          e.classList.toggle('is-past', j < k);
          e.classList.toggle('is-on', on);
        });
        if (j === k && !was) s.setAttribute('data-t0', String(now + lead));
        if (on) said[j] = true;
      });
      if (CARD && prev < 0 && !jump) { els.words.classList.remove('is-still'); void els.words.offsetWidth; }   /* its first rise moves, even right after a layout */
      scroll();
    }
    function narrate(b) {
      if (!drawn) return;
      var t = 0, jump = snapNext;
      snapNext = false;
      for (var k = 1; k < TRIG.length; k++) if (b >= TRIG[k]) t = k;
      if (cur > 0 && t === cur - 1 && b >= TRIG[cur] - HYS) t = cur;
      if (t !== cur) speak(t, jump);
      else if (jump) snap();
    }

    var runTop = 0, runH = 0;
    function layout() {
      G = geometry();
      var st = els.stage;
      st.style.height = px(G.SH);
      runEl.style.height = px(W_ALL * SCREENS_PER_BEAT * G.SH);
      close.style.marginTop = px(-CODA_TRAVEL * G.SH);   /* (column mode moves it up further, below, once the words are measured) */
      place(els.frame, G.frame);
      place(els.v, G.V);
      if (cfg.marks === 'print') printMarks(); else if (cfg.marks === 'none') els.zones.innerHTML = ''; else zones();
      if (CARD) {   /* the card: every beat's block laid out from the start, so each one's height is known */
        var cs = getComputedStyle(els.words);
        CPAD = [parseFloat(cs.paddingTop) || 0, parseFloat(cs.paddingBottom) || 0]; CW = els.words.offsetWidth;
        CH = els.slots.map(function (s) { return s.offsetHeight; });
      } else {
      /* words: the window is the frame's height; the whole reply is laid out from
         the start (its words there but unseen), so every paragraph's place is
         known before it's said and nothing reflows as it arrives */
      place(els.words, G.words || [G.wx, G.frame[1], G.wordsW, G.frame[3]]);   /* (a story may give the column its own box: G.words) */
      var top = els.col.getBoundingClientRect().top;
      BOT = els.slots.map(function (s) { var r = s.getClientRects(); return r[r.length - 1].bottom - top; });
      /* the closing text starts just under the told story's last line, not under the frame: the empty part of the
         stage below that line is taken back (Marta, 14 Dec: "too much blank space"), so its details land CLOSE_GAP
         below the words at any screen height. It comes up from below as the stage reaches page speed, so it never
         passes them */
      var Hw = G.words ? G.words[3] : G.frame[3], last = BOT[NB - 1];
      var lastY = (G.words ? G.words[1] : G.frame[1]) + Math.min(START * Hw, FLOOR * Hw - last) + last;
      close.style.marginTop = px(-CODA_TRAVEL * G.SH - Math.max(0, G.SH - lastY - CLOSE_GAP));
      /* and the page ends with its footer: where the run reaches past it (a tall window), Previous and Next and the footer
         come down to the run's end, so the mascot sits in the same place as on every page (Marta, 14 Dec) */
      close.style.marginBottom = '';
      var foot = document.querySelector('body > footer');
      if (foot) { var over = runEl.getBoundingClientRect().bottom - foot.getBoundingClientRect().bottom; if (over > 0.5) close.style.marginBottom = px(over); }
      }
      els.words.classList.add('is-still'); soon();   /* a resize: the column lands where it now belongs; words keep arriving */
      scroll();
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      R.size(G.V[2], G.V[3], dpr);
      if (cfg.layout) cfg.layout(G, els);
      var r = runEl.getBoundingClientRect();
      runTop = r.top + window.scrollY; runH = r.height;
      lastB = -1;
    }

    /* a drawing sheet's border: zone numbers and letters between the trim and the inner line */
    function zones() {
      var f = G.frame, M = G.M, h = '', i, x, y;
      for (i = 0; i < ZONES_X; i++) {
        x = f[0] + M + (i + .5) * (f[2] - 2 * M) / ZONES_X;
        h += '<span class="st-zone" style="left:' + px(x) + ';top:' + px(f[1] + M / 2) + '">' + (i + 1) + '</span>' +
             '<span class="st-zone" style="left:' + px(x) + ';top:' + px(f[1] + f[3] - M / 2) + '">' + (i + 1) + '</span>';
        if (i) {
          x = f[0] + M + i * (f[2] - 2 * M) / ZONES_X;
          h += '<i class="st-tick" style="left:' + px(x) + ';top:' + px(f[1]) + ';width:1px;height:' + px(M) + '"></i>' +
               '<i class="st-tick" style="left:' + px(x) + ';top:' + px(f[1] + f[3] - M) + ';width:1px;height:' + px(M) + '"></i>';
        }
      }
      for (i = 0; i < ZONES_Y; i++) {
        y = f[1] + M + (i + .5) * (f[3] - 2 * M) / ZONES_Y;
        var L = String.fromCharCode(65 + i);
        h += '<span class="st-zone" style="left:' + px(f[0] + M / 2) + ';top:' + px(y) + '">' + L + '</span>' +
             '<span class="st-zone" style="left:' + px(f[0] + f[2] - M / 2) + ';top:' + px(y) + '">' + L + '</span>';
        if (i) {
          y = f[1] + M + i * (f[3] - 2 * M) / ZONES_Y;
          h += '<i class="st-tick" style="left:' + px(f[0]) + ';top:' + px(y) + ';width:' + px(M) + ';height:1px"></i>' +
               '<i class="st-tick" style="left:' + px(f[0] + f[2] - M) + ';top:' + px(y) + ';width:' + px(M) + ';height:1px"></i>';
        }
      }
      els.zones.innerHTML = h;
    }
    /* a print's border instead: no trim line, crop marks in the band at the
       view's corners (on the lines its edges would cut along, stopping short of
       it as crop marks do), and a colour bar in the band on the right */
    function printMarks() {
      var V = G.V, M = G.M, h = '', L = 11, O = 4;
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (c) {
        var x = V[0] + c[0] * V[2], y = V[1] + c[1] * V[3], sx = c[0] ? 1 : -1, sy = c[1] ? 1 : -1;
        h += '<i class="st-crop" style="left:' + px(sx > 0 ? x + O : x - O - L) + ';top:' + px(y) + ';width:' + px(L) + ';height:1px"></i>' +
             '<i class="st-crop" style="left:' + px(x) + ';top:' + px(sy > 0 ? y + O : y - O - L) + ';width:1px;height:' + px(L) + '"></i>';
      });
      var p = 7, bx = V[0] + V[2] + (M - p) / 2, by = V[1] + V[3] / 2 - 2 * p;
      ['c', 'm', 'y', 'k'].forEach(function (k, i) {
        h += '<i class="st-patch st-patch--' + k + '" style="left:' + px(bx) + ';top:' + px(by + i * p) + ';width:' + px(p) + ';height:' + px(p) + '"></i>';
      });
      els.zones.innerHTML = h;
    }

    var lastK = 0;
    function render(b) {
      var F = G.F, cam = cfg.camAt(b, F), st = cfg.stateAt(b, F, ctx), Vw = G.V[2], Vh = G.V[3];
      /* the frames first: seeking reads their layout */
      var clocks = cfg.seek ? cfg.seek(b) : null;
      R.draw(cam, st);
      /* overlays */
      overlays.forEach(function (o, n) {
        var e = els.ovs[n], v = o.vis(b);
        if (v <= 0) { show(e, false); return; }
        var w = o.at(cam), x = (w[0] - cam.cx) * cam.k + Vw / 2, y = (w[1] - cam.cy) * cam.k + Vh / 2;
        var tx = o.ax === 'left' ? 'translate(-100%,-50%) translateX(-12px)' : o.ax === 'right' ? 'translate(0,-50%) translateX(12px)' : o.ax === 'tl' ? 'translate(0,-100%) translateY(-6px)' : '';
        if (o.dy) y += o.dy(cam);
        show(e, true);
        e.style.opacity = v >= .999 ? '' : v.toFixed(3);
        e.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) ' + tx + ' scale(' + (.94 + .06 * v).toFixed(3) + ')';
      });
      /* the caption card, if the story has one */
      var dir = cam.k >= lastK ? 1 : -1; lastK = cam.k;
      if (cfg.caption) cfg.caption.update(cam, b, F, clocks, dir);
      /* words */
      narrate(b);
      /* the coda: the stage speeds up to page speed, then the page takes over */
      var codaY = b > CODA_AT ? -rampDist(b - CODA_AT, CODA_RAMP) * CODA_W * SCREENS_PER_WEIGHT * G.SH : 0;
      els.stage.style.transform = codaY ? 'translate3d(0,' + codaY.toFixed(1) + 'px,0)' : '';
    }

    var B = 0;
    function frame() {
      raf = 0;
      if (!built) return;
      var p = clamp((window.scrollY - runTop) / Math.max(1, runH - G.SH));
      B = bAt(p);
      if (Math.abs(B - lastB) < 1e-5) return;
      lastB = B;
      render(B);
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(frame); }
    function go(b) { snapNext = true; introT = Infinity; window.scrollTo(0, runTop + pAt(b) * (runH - G.SH)); lastB = -1; frame(); }   /* a jump: the words land at once */
    /* --- mode, resize, the mascot ----------------------------------------- */
    function setMode() {
      var plain = plainMode();
      root.classList.toggle('st-plain-on', plain);
      root.classList.toggle('st-on', !plain);
      var port = !plain && portraitMode();
      if (built && port !== PORT) destroy();   /* the stage is built for one shape: built again for the other */
      PORT = port;
      if (!plain && !built) build();
      else if (plain && built) destroy();
    }
    var rz = 0, lastW = 0, lastH = 0;
    function onResize() {
      if (rz) return;
      rz = requestAnimationFrame(function () {
        rz = 0;
        var was = built, b = B;
        setMode();
        if (!built) return;
        if (was) {
          if (document.documentElement.clientWidth === lastW && (PORT ? vpKey() === lastVP : window.innerHeight === lastH)) return;   /* (portrait: iOS's toolbar alone changes nothing) */
          var inside = window.scrollY >= runTop && window.scrollY <= runTop + runH;
          layout();
          if (inside) window.scrollTo(0, runTop + pAt(b) * (runH - G.SH));
        }
        lastW = document.documentElement.clientWidth; lastH = window.innerHeight; if (PORT) lastVP = vpKey();
        lastB = -1; frame();
      });
    }

    if (world.load) world.load();
    setMode();
    lastW = document.documentElement.clientWidth; lastH = window.innerHeight; if (PORT) lastVP = vpKey();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    ['(prefers-reduced-motion: reduce)', PLAIN_Q].forEach(function (q) {
      var m = window.matchMedia(q);
      if (m.addEventListener) m.addEventListener('change', onResize);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (built) { layout(); frame(); } });
    if (built) frame();

    /* dev only: drive the story from the console or Playwright */
    if (LOCAL) {
      window.__story = {
        beats: BEATS, BI: BI, weights: WEIGHTS, bAt: bAt, pAt: pAt,
        b: function () { return B; }, goTo: go,
        cam: function () { return cfg.camAt(B, G.F); }, geo: function () { return G; }, ready: function () { return built && !!R; }
      };
      if (Q.get('b') != null) world.whenReady(function () { go(+Q.get('b')); });
    }
  }

  return { run: run, clamp: clamp, seg: seg, lerp: lerp, px: px, place: place, show: show, roll: roll,
           fit: fit, between: between, HP_MARK: HP_MARK, PLAIN_Q: PLAIN_Q, COL_START: COL_START, COL_FLOOR: COL_FLOOR };
})();
