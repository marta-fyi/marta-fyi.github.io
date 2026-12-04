/* HP PrintOS Production Hub -- the scroll story's window: a simplified macOS
 * Safari (light), drawn in HTML. It never moves; only its content does.
 *
 *   toolbar   traffic lights · sidebar · back / forward · the address field
 *             (the domain only, as Safari shows it) · share · new tab · tabs
 *   tab bar   one tab per app, the HP mark as favicon; it folds away when
 *             one tab is left, as Safari's does
 *
 * PHBrowser.create(host) -> { el, layout(W, H) -> { win, content }, set(c) }
 *   c: { titles[], active, pressed, merge 0..1, fold 0..1, addr, load 0..1 }
 * The tab bar sits over the top of the content: while it shows, story-scene.js
 * offsets the page down by TABH, so folding it never changes the layout.
 */
window.PHBrowser = (function () {
  'use strict';

  var TB = 52, TABH = 28;   /* the toolbar's height; the tab bar's */
  var G = {
    sidebar: '<rect x="2.6" y="4.6" width="18.8" height="14.8" rx="3"/><path d="M8.6 4.6v14.8"/><path d="M4.8 8.2h1.8M4.8 10.8h1.8M4.8 13.4h1.8" class="b-thin"/>',
    back: '<path d="M14.6 5.6L8.2 12l6.4 6.4"/>',
    fwd: '<path d="M9.4 5.6l6.4 6.4-6.4 6.4"/>',
    reload: '<path d="M18.2 12.6a6.2 6.2 0 1 1-1.9-5.1"/><path d="M17.2 3.8v4h-4"/>',
    share: '<path d="M12 3.4v11.2M8.2 7.2L12 3.4l3.8 3.8"/><path d="M8.6 10.4H6.4v9.8h11.2v-9.8h-2.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    tabs: '<rect x="3.4" y="7.4" width="12.2" height="12.2" rx="2.6"/><path d="M8.4 4.4h9.6a2.6 2.6 0 0 1 2.6 2.6v9.6"/>'
  };
  function glyph(name, cls) { return '<svg class="b-g ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + G[name] + '</svg>'; }
  /* a title that rolls up to its new text, the tab keeping the newest one's width */
  function roll(r, txt) {
    if (r.getAttribute('data-t') === txt) return;
    r.setAttribute('data-t', txt);
    while (r.children.length > 1) r.removeChild(r.firstChild);
    var old = r.firstChild, nu = document.createElement('span'); nu.textContent = txt;
    if (!old) { r.appendChild(nu); return; }
    nu.style.transition = 'none'; nu.style.transform = 'translateY(110%)'; r.appendChild(nu);
    void nu.offsetWidth; nu.style.transition = ''; nu.style.transform = '';
    old.style.transform = 'translateY(-110%)';
    setTimeout(function () { if (old.parentNode === r) r.removeChild(old); }, 480);
  }
  function fav() { return '<span class="b-fav">' + (window.StoryCore ? window.StoryCore.HP_MARK : '') + '</span>'; }

  function create(host, n) {
    n = n || 6;
    var el = document.createElement('div');
    el.className = 'b-win';
    el.innerHTML =
      '<div class="b-bar">' +
        '<span class="b-lights"><i></i><i></i><i></i></span>' +
        '<span class="b-left">' + glyph('sidebar') + glyph('back') + glyph('fwd', 'is-off') + '</span>' +
        '<span class="b-addr"><span class="b-url"></span>' + glyph('reload', 'b-reload') + '<i class="b-load"></i></span>' +
        '<span class="b-right">' + glyph('share') + glyph('plus') + glyph('tabs') + '</span>' +
      '</div>';
    /* the tab bar: its own layer, over the page (the page is over the window) */
    var bar = document.createElement('div');
    bar.className = 'b-tabs';
    bar.innerHTML = Array.apply(null, { length: n }).map(function (x, i) {
      return '<span class="b-tab" data-i="' + i + '">' + fav() + '<span class="b-title"></span></span>';
    }).join('');
    host.appendChild(el); host.appendChild(bar);
    var tabs = Array.prototype.slice.call(bar.querySelectorAll('.b-tab'));
    var url = el.querySelector('.b-url'), load = el.querySelector('.b-load');
    var last = {}, R = { win: null, content: null };

    function layout(W, H) {
      var mx = Math.round(Math.max(24, W * .03)), my = Math.round(Math.max(20, H * .03));
      var win = [mx, my, W - 2 * mx, H - 2 * my];
      el.style.left = win[0] + 'px'; el.style.top = win[1] + 'px'; el.style.width = win[2] + 'px'; el.style.height = win[3] + 'px';
      bar.style.left = win[0] + 'px'; bar.style.top = (win[1] + TB) + 'px'; bar.style.width = win[2] + 'px';
      R.win = win; R.content = [win[0], win[1] + TB, win[2], win[3] - TB];
      last = {};
      return R;
    }
    /* the tabs: equal widths; merging, the others slide in under the first, which widens to the whole bar */
    function set(c) {
      var W = R.win ? R.win[2] : 0, w = W / n, m = c.merge || 0;
      var key = [W, m.toFixed(4), c.active, c.pressed, (c.fold || 0).toFixed(4)].join();
      if (key !== last.key) {
        last.key = key;
        tabs.forEach(function (t, i) {
          var x = i * w * (1 - m), tw = i === 0 ? w + (W - w) * m : w;
          t.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
          t.style.width = tw.toFixed(1) + 'px';
          t.classList.toggle('is-on', i === c.active);
          t.classList.toggle('is-press', i === c.pressed);
          t.classList.toggle('is-lead', m > 0 && i === 0);
        });
        var f = c.fold || 0;
        bar.style.height = (TABH * (1 - f)).toFixed(1) + 'px';
      }
      (c.titles || []).forEach(function (s, i) {
        if (!tabs[i]) return;
        var r = tabs[i].querySelector('.b-title');
        roll(r, s);
      });
      if (c.addr !== last.addr) { last.addr = c.addr; url.textContent = c.addr; }
      var l = c.load == null ? 1 : c.load, lk = l.toFixed(3);
      if (lk !== last.load) { last.load = lk; load.style.transform = 'scaleX(' + lk + ')'; load.style.opacity = l > 0 && l < 1 ? '1' : '0'; }
    }
    return { el: el, bar: bar, layout: layout, set: set, TB: TB, TABH: TABH };
  }

  return { create: create, TB: TB, TABH: TABH };
})();
