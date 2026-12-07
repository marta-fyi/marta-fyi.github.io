/* HP PrintOS Production Hub -- the order as the vehicle (story.js).
 *
 * Between two of the order's forms -- Brownie's client card, the approval's
 * Order Info, its two tasks, its two jobs on the calendar, its board card, its
 * shipping row, its row and its chip on the Overview -- the order lifts off one
 * screen and reshapes into the next while the screens slide underneath it.
 * One vehicle per piece: it splits into two for print and cut, and joins back.
 *
 * Each vehicle is a card in screen px on the stage: its rect and corner
 * interpolated, the selection ring, a lift mid-flight. Inside it the two forms
 * (copies of the real elements, story-scene.js clone) at their own size,
 * anchored top-left and clipped by it; the first dissolves out as the second
 * dissolves in. At both ends it looks exactly like the real one, which
 * story-scene.js hides while the vehicle stands in for it.
 *
 * PHVehicle.create(host) -> { set(list) }
 *   list: [{ a: side, b: side, h 0..1, late? }], side: { key, rect [x, y, w, h], r, scale, make() -> node }
 *   late: a piece of the order (the pum) -- it keeps its size on the way and opens into the form as it lands
 *   fit: a whole screen into its tile (the ending's zoom) -- the forms scale with the card instead of being
 *        clipped by it; no selection ring, a card's own shadow (also the transformation: a window into its widget)
 *   fade: [a0, a1, b0, b1], when the first form dissolves out and the second in (as fractions of h)
 *   plain: a box of the page itself (the pum's reflow: one of Print Beat's boxes into its widget) -- no ring, no lift;
 *          sh: it gains the widget's card shadow as the widget dissolves in; bg: its own background ('' for none)
 *
 * PHVehicle.create(host, cls): cls, an extra class for the layer (the reflow's sits inside the page, under its shell)
 */
window.PHVehicle = (function () {
  'use strict';

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function seg(x, a, b) { return clamp((x - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function create(host, cls) {
    var layer = document.createElement('div');
    layer.className = 'ph-veh' + (cls ? ' ' + cls : '');
    host.appendChild(layer);
    var pool = [];
    function slot(i) {
      if (pool[i]) return pool[i];
      var e = document.createElement('div'); e.className = 'ph-v';
      var a = document.createElement('div'); a.className = 'ph-v__c';
      var b = document.createElement('div'); b.className = 'ph-v__c';
      e.appendChild(a); e.appendChild(b); layer.appendChild(e);
      return (pool[i] = { e: e, a: a, b: b, ka: null, kb: null, on: false });
    }
    function fill(wrap, s, side, key) {
      if (s[key] === side.key) return;
      s[key] = side.key;
      wrap.innerHTML = '';
      wrap.appendChild(side.make());
    }
    function set(list) {
      var n = Math.max(pool.length, list.length);
      for (var i = 0; i < n; i++) {
        var v = list[i], s = slot(i);
        if (!v) { if (s.on) { s.on = false; s.e.style.display = 'none'; } continue; }
        if (!s.on) { s.on = true; s.e.style.display = 'block'; }   /* not '': the stylesheet's display is none */
        fill(s.a, s, v.a, 'ka'); fill(s.b, s, v.b, 'kb');
        var h = v.h, A = v.a.rect, B = v.b.rect, st = s.e.style, x, y, w, ht, g = h, fit = !!v.fit;
        if (v.late) {   /* a piece: it travels at its own size, centre to centre, and opens into the form only as it arrives */
          g = seg(h, .74, 1); g = g * g * (3 - 2 * g);
          w = lerp(A[2], B[2], g); ht = lerp(A[3], B[3], g);
          x = lerp(A[0] + A[2] / 2, B[0] + B[2] / 2, h) - w / 2; y = lerp(A[1] + A[3] / 2, B[1] + B[3] / 2, h) - ht / 2;
        } else { x = lerp(A[0], B[0], h); y = lerp(A[1], B[1], h); w = lerp(A[2], B[2], h); ht = lerp(A[3], B[3], h); }
        st.left = x.toFixed(1) + 'px'; st.top = y.toFixed(1) + 'px'; st.width = w.toFixed(1) + 'px'; st.height = ht.toFixed(1) + 'px';
        st.borderRadius = lerp(v.a.r, v.b.r, g).toFixed(1) + 'px';
        var lift = Math.sin(Math.PI * h);
        var ring = v.late ? 2.4 * (1 - seg(h, .88, 1)) : 2.4;   /* a piece's ring goes as it lands (its place has none) */
        if (v.plain) {   /* the page's own box: the widget's card shadow comes in with the widget */
          var gs = v.sh ? seg(h, .35, .8) : 0;
          st.boxShadow = gs > 0 ? '0 0 0 1px rgba(0, 0, 0, ' + (.035 * gs).toFixed(4) + '), 0 1px 5px rgba(0, 0, 0, ' + (.09 * gs).toFixed(4) + ')' : 'none';
          if (s.bg !== v.bg) { s.bg = v.bg; st.background = v.bg == null ? '' : v.bg || 'none'; }
        } else
        st.boxShadow = (fit ? '0 0 0 1px rgba(0, 0, 0, .035)' : '0 0 0 ' + ring.toFixed(2) + 'px #0096D6') + ', 0 1px 5px rgba(0, 0, 0, .09), 0 ' + (16 * lift).toFixed(1) + 'px ' + (36 * lift).toFixed(1) + 'px rgba(22, 20, 29, ' + (.2 * lift).toFixed(3) + ')';
        s.a.style.transform = 'scale(' + (v.a.scale * (fit ? w / A[2] : 1)).toFixed(5) + ')'; s.b.style.transform = 'scale(' + (v.b.scale * (fit ? w / B[2] : 1)).toFixed(5) + ')';
        var fa = v.fade ? v.fade.slice(0, 2) : v.late ? [.76, .9] : fit ? [.72, .94] : [.2, .55], fb = v.fade ? v.fade.slice(2) : v.late ? [.84, 1] : fit ? [.62, .9] : [.45, .8];
        s.a.style.opacity = (1 - seg(h, fa[0], fa[1])).toFixed(3); s.b.style.opacity = seg(h, fb[0], fb[1]).toFixed(3);
      }
    }
    return { el: layer, set: set };
  }
  return { create: create };
})();
