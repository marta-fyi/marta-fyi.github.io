/* HP PrintOS Production Hub -- the scroll story's window: a simplified macOS
 * Safari (light), drawn in HTML. One tab, so no tab bar, as Safari shows it.
 *
 *   toolbar   traffic lights · sidebar · back / forward · the address field
 *             (the domain only) with its load line · share · new tab · tabs
 *
 * It stays in its place for the whole story except once: in the opening's
 * Mission Control it joins the grid with the other windows (place), then
 * grows back as everything flies into it. Its traffic lights are grey while
 * another window is in front (idle).
 *
 * PHBrowser.create(host, page) -> { el, layout(W, H) -> { win, content }, set(c) }
 *   page: the view the page is drawn in (story-core's .st-v), moved with it
 *   c: { addr, load 0..1, idle, place: [dx, dy, k] | null }
 */
window.PHBrowser = (function () {
  'use strict';

  var TB = 52;   /* the toolbar's height */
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

  function create(host, page) {
    var el = document.createElement('div');
    el.className = 'b-win';
    el.innerHTML =
      '<div class="b-bar">' +
        '<span class="b-lights"><i></i><i></i><i></i></span>' +
        '<span class="b-left">' + glyph('sidebar') + glyph('back') + glyph('fwd', 'is-off') + '</span>' +
        '<span class="b-addr"><span class="b-url"></span>' + glyph('reload', 'b-reload') + '<i class="b-load"></i></span>' +
        '<span class="b-right">' + glyph('share') + glyph('plus') + glyph('tabs') + '</span>' +
      '</div>';
    host.appendChild(el);
    var url = el.querySelector('.b-url'), load = el.querySelector('.b-load');
    var last = {}, R = { win: null, content: null };

    function layout(W, H) {
      var mx = Math.round(Math.max(24, W * .03)), my = Math.round(Math.max(20, H * .03));
      var win = [mx, my, W - 2 * mx, H - 2 * my];
      el.style.left = win[0] + 'px'; el.style.top = win[1] + 'px'; el.style.width = win[2] + 'px'; el.style.height = win[3] + 'px';
      R.win = win; R.content = [win[0], win[1] + TB, win[2], win[3] - TB];
      last = {};
      return R;
    }
    function set(c) {
      if (c.addr !== last.addr) { last.addr = c.addr; url.textContent = c.addr; }
      var l = c.load == null ? 1 : c.load, lk = l.toFixed(3);
      if (lk !== last.load) { last.load = lk; load.style.transform = 'scaleX(' + lk + ')'; load.style.opacity = l > 0 && l < 1 ? '1' : '0'; }
      if (!!c.idle !== last.idle) { last.idle = !!c.idle; el.classList.toggle('is-idle', !!c.idle); }
      /* its place: the window and the page in it, as one */
      var p = c.place, tr = p ? 'translate3d(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px,0) scale(' + p[2].toFixed(4) + ')' : '';
      if (tr !== last.tr) { last.tr = tr; el.style.transform = tr; if (page) page.style.transform = tr; }
    }
    return { el: el, layout: layout, set: set, TB: TB };
  }

  return { create: create, TB: TB };
})();
