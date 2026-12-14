/* HP PrintOS Production Hub -- the scroll story's window: a simplified macOS
 * Safari (light), drawn in HTML. One tab, so no tab bar, as Safari shows it.
 *
 *   toolbar   traffic lights · sidebar · back / forward · the address field
 *             (the domain only) with its load line · share · new tab · tabs
 *
 * It never moves; only the page in it does. Its traffic lights are grey while
 * another window is in front (idle).
 *
 * PHBrowser.create(host) -> { el, layout(W, H, rect?) -> { win, content }, set(c) }   (rect: the window's own place, on desktop)
 *   c: { addr, load 0..1, idle }
 */
window.PHBrowser = (function () {
  'use strict';

  var TB = 52;   /* the toolbar's height */
  /* the toolbar's glyphs: SF Symbols themselves (sidebar.left, chevron.left / .right, arrow.clockwise,
     square.and.arrow.up, plus, square.on.square), their outlines from SF Pro Text Regular, each [width, path] in one
     frame 2263 units tall, so they keep their relative sizes and sit on one line as Safari draws them */
  var SF_H = 2263, SF = {
    sidebar: [2358, 'M422 2112H1961C2213 2112 2358 1960 2358 1690V694C2358 424 2213 271 1961 271H422C153 271 0 424 0 694V1690C0 1960 153 2112 422 2112ZM423 1951C257 1951 161 1856 161 1690V694C161 528 257 432 423 432H762V1951ZM1935 432C2101 432 2197 528 2197 694V1690C2197 1856 2101 1951 1935 1951H919V432ZM570 804C600 804 627 777 627 748C627 718 600 692 570 692H355C325 692 299 718 299 748C299 777 325 804 355 804ZM570 1063C600 1063 627 1036 627 1006C627 976 600 951 570 951H355C325 951 299 976 299 1006C299 1036 325 1063 355 1063ZM570 1321C600 1321 627 1296 627 1266C627 1236 600 1210 570 1210H355C325 1210 299 1236 299 1266C299 1296 325 1321 355 1321Z'],
    back: [978, 'M0 1191C0 1216 9 1238 28 1257L821 2032C838 2050 860 2059 886 2059C938 2059 978 2020 978 1968C978 1942 967 1920 951 1903L223 1191L951 479C967 462 978 439 978 414C978 362 938 323 886 323C860 323 838 332 821 349L28 1125C9 1143 0 1166 0 1191Z'],
    fwd: [978, 'M978 1191C978 1166 968 1143 949 1125L157 349C139 332 117 323 91 323C40 323 0 362 0 414C0 439 10 462 26 479L754 1191L26 1903C10 1920 0 1942 0 1968C0 2020 40 2059 91 2059C117 2059 139 2050 157 2032L949 1257C968 1238 978 1216 978 1191Z'],
    reload: [1766, 'M883 2148C1371 2148 1766 1753 1766 1264C1766 1220 1730 1184 1686 1184C1642 1184 1605 1220 1605 1264C1605 1663 1282 1986 883 1986C484 1986 161 1663 161 1264C161 865 484 542 883 542C953 542 1021 552 1085 571L791 863C774 878 768 898 768 919C768 965 802 1000 846 1000C871 1000 889 991 904 977L1316 563C1334 545 1342 525 1342 503C1342 481 1333 459 1316 443L905 25C889 10 871 0 846 0C802 0 768 37 768 82C768 103 774 125 790 140L1050 398C996 388 940 382 883 382C395 382 0 777 0 1265C0 1753 395 2148 883 2148Z'],
    share: [1775, 'M887 1480C930 1480 967 1445 967 1403V385L960 235L1017 295L1171 460C1185 476 1206 484 1225 484C1267 484 1298 454 1298 414C1298 392 1290 376 1275 361L945 43C925 23 908 17 887 17C867 17 850 23 829 43L500 361C485 376 476 392 476 414C476 454 506 484 548 484C567 484 589 476 603 460L758 295L815 234L808 385V1403C808 1445 844 1480 887 1480ZM418 2263H1356C1625 2263 1775 2113 1775 1845V1075C1775 806 1625 657 1356 657H1154V818H1356C1521 818 1614 910 1614 1075V1845C1614 2010 1521 2102 1356 2102H418C254 2102 161 2010 161 1845V1075C161 910 254 818 418 818H620V657H418C149 657 0 806 0 1075V1845C0 2113 149 2263 418 2263Z'],
    plus: [1650, 'M89 1280H736V1927C736 1975 776 2016 825 2016C874 2016 915 1975 915 1927V1280H1561C1609 1280 1650 1240 1650 1191C1650 1142 1609 1101 1561 1101H915V455C915 407 874 366 825 366C776 366 736 407 736 455V1101H89C41 1101 0 1142 0 1191C0 1240 41 1280 89 1280Z'],
    tabs: [2116, 'M314 1777H485V1930C485 2136 589 2240 799 2240H1803C2011 2240 2116 2136 2116 1930V918C2116 712 2011 608 1803 608H1631V455C1631 249 1526 145 1318 145H314C104 145 0 249 0 455V1467C0 1673 104 1777 314 1777ZM316 1616C216 1616 161 1562 161 1458V464C161 360 216 306 316 306H1315C1414 306 1470 360 1470 464V608H799C589 608 485 711 485 918V1616ZM801 2079C702 2079 646 2025 646 1921V927C646 823 702 769 801 769H1800C1899 769 1955 823 1955 927V1921C1955 2025 1899 2079 1800 2079Z']
  };
  function glyph(name, cls, px) {
    var g = SF[name], h = px || 18, w = g[0] / SF_H * h;
    return '<svg class="b-g ' + (cls || '') + '" viewBox="0 0 ' + g[0] + ' ' + SF_H + '" style="width:' + w.toFixed(2) + 'px;height:' + h + 'px" aria-hidden="true"><path d="' + g[1] + '"/></svg>';
  }

  function create(host) {
    var el = document.createElement('div');
    el.className = 'b-win';
    el.innerHTML =
      '<div class="b-bar">' +
        '<span class="b-lights"><i></i><i></i><i></i></span>' +
        '<span class="b-left">' + glyph('sidebar') + glyph('back') + glyph('fwd', 'is-off') + '</span>' +
        '<span class="b-addr"><span class="b-url"></span>' + glyph('reload', 'b-reload', 14) + '<i class="b-load"></i></span>' +
        '<span class="b-right">' + glyph('share') + glyph('plus') + glyph('tabs') + '</span>' +
      '</div>';
    host.appendChild(el);
    var url = el.querySelector('.b-url'), load = el.querySelector('.b-load');
    var last = {}, R = { win: null, content: null };

    function layout(W, H, rect) {
      var mx = Math.round(Math.max(24, W * .03)), my = Math.round(Math.max(20, H * .03));
      var win = rect ? rect.slice() : [mx, my, W - 2 * mx, H - 2 * my];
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
    }
    return { el: el, layout: layout, set: set, TB: TB };
  }

  return { create: create, TB: TB };
})();
