/* HP PrintOS Production Hub -- the hub's screens and the old PrintOS, rebuilt
 * in HTML for the scroll story (story-scene.js puts them in the world).
 *
 * Every position, size and colour is read from the real screens, at the
 * 1600 x 1012 scale of ~/Desktop/prodhub visuals/prodhub/*.png (4323 px wide,
 * / 2.702) -- accounts, prepress, production, operations -- and, for Shipping,
 * which the PNGs don't have, from Marta's deck ~/Desktop/PH.pdf: the list
 * (p.15) with the tracking (p.7), the task actions (p.16). The Overview, the
 * ending's page every team meets on, is composed from those screens' own
 * parts and palette, so the six read as one product. The old PrintOS is Print
 * Beat, from Marta's screenshot (5 Dec).
 *
 * The order the story follows is #39208, Brownie's banner (Brownie_Autumn,
 * the bulb): the mock's other cards called #39208 or Brownie_Autumn are
 * renamed, so it appears only where the story puts it.
 *
 * PHScreens.build(i) -> a 1600 x 1012 <section class="ph-scr">, i in TEAMS
 * order. Story states are classes on the section (story.css, ph-ui).
 */
window.PHScreens = (function () {
  'use strict';

  var U = '/assets/story-ph/ui/';
  var TEAMS = ['accounts', 'prepress', 'production', 'operations', 'shipping', 'overview'];

  /* --- little builders -------------------------------------------------- */
  function px(v) { return v == null ? '' : v + 'px'; }
  function at(x, y, w, h) {
    return 'left:' + px(x) + ';top:' + px(y) + ';' + (w != null ? 'width:' + px(w) + ';' : '') + (h != null ? 'height:' + px(h) + ';' : '');
  }
  function div(cls, x, y, w, h, inner, more) {
    return '<div class="ph-a ' + cls + '" style="' + at(x, y, w, h) + (more || '') + '">' + (inner || '') + '</div>';
  }
  /* a line of text whose middle sits at cy (line box 1.25 em) */
  function t(cls, x, cy, size, text, more) {
    var lh = Math.round(size * 1.25);
    return '<span class="ph-t ' + cls + '" style="left:' + px(x) + ';top:' + px(cy - lh / 2) + ';font-size:' + px(size) + ';line-height:' + px(lh) + ';' + (more || '') + '">' + text + '</span>';
  }
  /* right-aligned: x is the right edge */
  function tr(cls, x, cy, size, text, W) {
    var lh = Math.round(size * 1.25);
    return '<span class="ph-t ' + cls + '" style="right:' + px((W || 1600) - x) + ';top:' + px(cy - lh / 2) + ';font-size:' + px(size) + ';line-height:' + px(lh) + '">' + text + '</span>';
  }
  function img(src, x, y, w, h, cls, more) {
    return '<img class="ph-a ph-im ' + (cls || '') + '" src="' + src + '" alt="" style="' + at(x, y, w, h) + (more || '') + '" decoding="async">';
  }
  /* an icon, centred on (cx, cy), drawn at s px from a 24 px grid */
  function ic(name, cx, cy, s, cls) {
    s = s || 24;
    return '<svg class="ph-a ph-ic ' + (cls || '') + '" viewBox="0 0 24 24" style="' + at(cx - s / 2, cy - s / 2, s, s) + '" aria-hidden="true">' + ICON[name] + '</svg>';
  }
  function icIn(name, s, cls) { return '<svg class="ph-ic ph-ic--in ' + (cls || '') + '" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true">' + ICON[name] + '</svg>'; }

  /* line icons on a 24 grid, 1.5 stroke (ph-ic); f = filled */
  var ICON = {
    menu: '<path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.2 2.6"/>',
    up: '<path d="M12 21V3.5M5.5 10L12 3.5 18.5 10"/>',
    chat: '<path d="M2.8 6.2h11.6v7.6H8.6l-3 2.6v-2.6H2.8z"/><path d="M16.6 9.4h4.6v7.8h-2.4v2.4l-2.6-2.4h-6.6v-1.6"/>',
    help: '<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.4a2.8 2.8 0 1 1 3.9 2.6c-.7.3-1.2.9-1.2 1.7v.8"/><path d="M12 17.2v.3"/>',
    plus: '<path d="M12 3.5v17M3.5 12h17"/>',
    home: '<path d="M3.5 11.2L12 3.8l8.5 7.4"/><path d="M5.8 9.4v10.8h4.4v-5.6a1.8 1.8 0 0 1 3.6 0v5.6h4.4V9.4"/>',
    search: '<circle cx="10.4" cy="10.4" r="6.6"/><path d="M15.2 15.2l5.6 5.6"/>',
    notes: '<rect x="6.2" y="3" width="13.6" height="18" rx="1.6"/><path d="M4 7.2h4.2M4 12h4.2M4 16.8h4.2M10.6 7.6h6.2M10.6 10.8h6.2M10.6 14h6.2M10.6 17.2h4"/>',
    bell: '<path d="M6.2 16.6v-5.4a5.8 5.8 0 0 1 11.6 0v5.4l1.8 2.2H4.4z"/><path d="M10 21a2.1 2.1 0 0 0 4 0"/><circle cx="12" cy="3.6" r=".9" class="f"/>',
    list: '<rect x="5" y="2.8" width="14" height="18.4" rx="1.6"/><path d="M10.2 7.6h6M10.2 12h6M10.2 16.4h6"/><circle cx="7.9" cy="7.6" r=".9" class="f"/><circle cx="7.9" cy="12" r=".9" class="f"/><circle cx="7.9" cy="16.4" r=".9" class="f"/>',
    hex: '<path d="M12 3.2l3.1 1.8v3.6L12 10.4 8.9 8.6V5zM7.6 11.2l3.1 1.8v3.6l-3.1 1.8-3.1-1.8V13zM16.4 11.2l3.1 1.8v3.6l-3.1 1.8-3.1-1.8V13z"/><circle cx="12" cy="6.8" r=".8" class="f"/><circle cx="7.6" cy="14.8" r=".8" class="f"/><circle cx="16.4" cy="14.8" r=".8" class="f"/>',
    devices: '<rect x="2.6" y="3.6" width="13" height="9.4" rx="1"/><path d="M2.6 6.4h13M5 15.6h3.2"/><path d="M10.6 11.4h8.6a2 2 0 0 1 2 2v4.4h-2.4M10.6 17.8H8.4v-4.4a2 2 0 0 1 2-2"/><path d="M12 9.2h6.6v2.2M10.8 15.6h8.4v5.4h-8.4z"/>',
    roll: '<circle cx="12" cy="11" r="8.4"/><circle cx="12" cy="11" r="3.6"/><path d="M3.8 19.6H12"/>',
    people: '<circle cx="9" cy="8.4" r="3.6"/><path d="M2.8 20c0-3.6 2.8-6.4 6.2-6.4s6.2 2.8 6.2 6.4"/><circle cx="16.8" cy="6.6" r="2.7"/><path d="M15.4 12.2c3.2 0 5.8 2.4 5.8 5.8"/>',
    chart: '<path d="M2.5 20.5h19M5.6 20.5v-6M9.2 20.5v-8M12.8 20.5v-6M16.4 20.5v-9.5M4 13.2l5.2-4 3.6 2.8L20.4 4.6M17 4.4h3.6V8"/>',
    overview: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    listv: '<rect x="3.5" y="3.5" width="17" height="17" rx="1"/><path d="M3.5 7.8h17M3.5 12h17M3.5 16.2h17"/>',
    board: '<rect x="2.5" y="4.5" width="19" height="15" rx="1"/><path d="M2.5 8.6h19M2.5 12.4h19M2.5 16.2h19M8.8 4.5v15M15.2 4.5v15"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.2"/><path d="M3.5 9.6h17M8 3v4M16 3v4"/>',
    gant: '<path d="M12 6.6c-1.2-.9-3.4-1.2-5.2-.2C4 7.8 3 10.6 3.4 13.6c.5 3.6 3.1 5.8 5.8 5.8 1.2 0 2.1-.4 2.8-.9.7.5 1.6.9 2.8.9 2.7 0 5.3-2.2 5.8-5.8.4-3-.6-5.8-3.4-7.2-1.8-1-4-.7-5.2.2z"/><path d="M12 6.6c0-1.6.6-2.8 1.8-3.4"/><path d="M8 11.4l1.4-1.2 1.2 1.2zM13.4 11.4l1.2-1.2 1.4 1.2z" class="f"/><path d="M7.6 14.4c1.2 1.6 2.8 2.2 4.4 2.2s3.2-.6 4.4-2.2l-1.2.4-.8.8-.8-.6-.8.6-.8-.6-.8.6-.8-.8z" class="f"/>',
    star: '<path d="M12 3.4l2.6 5.5 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6-4.5-4.1 6-.7z" class="f"/>',
    kebab: '<circle cx="12" cy="4.6" r="1.9" class="f"/><circle cx="12" cy="12" r="1.9" class="f"/><circle cx="12" cy="19.4" r="1.9" class="f"/>',
    dots: '<circle cx="4.6" cy="12" r="1.7" class="f"/><circle cx="12" cy="12" r="1.7" class="f"/><circle cx="19.4" cy="12" r="1.7" class="f"/>',
    checkc: '<circle cx="12" cy="12" r="10.6"/><path d="M7.4 12.4l3.1 3 6.2-6.4"/>',
    play: '<circle cx="12" cy="12" r="10.6"/><path d="M9.8 7.8l6 4.2-6 4.2z"/>',
    timer: '<circle cx="12" cy="13.6" r="7.6"/><path d="M12 6V3.6M9.6 3.2h4.8M18 7.4l1.4-1.4"/><path d="M12 13.6V8.4a5.2 5.2 0 1 1-5.2 5.2z" class="f"/>',
    comment: '<path d="M3.5 4.5h17v11.6h-9.6l-4.6 3.6v-3.6H3.5z"/>',
    subtask: '<path d="M5 3.5v14.6h9.4M5 10.6h9.4"/><circle cx="17" cy="10.6" r="1.8" class="f"/><circle cx="17" cy="18.1" r="1.8" class="f"/>',
    pencil: '<path d="M15.4 4.6l4 4L8.6 19.4 3.6 20.4l1-5z M13.2 6.8l4 4"/>',
    down: '<path d="M4.6 8.6L12 16l7.4-7.4"/>',
    upc: '<path d="M4.6 15.4L12 8l7.4 7.4"/>',
    left: '<path d="M14.6 6.4L9 12l5.6 5.6"/>',
    right: '<path d="M9.4 6.4L15 12l-5.6 5.6"/>',
    zoom: '<circle cx="10.2" cy="10.2" r="7"/><path d="M15.2 15.2l5.8 5.8M10.2 6.8v6.8M6.8 10.2h6.8"/>',
    sort: '<path d="M7.6 20V4M3.6 8l4-4 4 4M16.4 4v16M12.4 16l4 4 4-4"/>',
    calsm: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.2"/><path d="M3.5 9.6h17M8 3v4M16 3v4"/>',
    peoplesm: '<circle cx="9" cy="8.4" r="3.6"/><path d="M2.8 20c0-3.6 2.8-6.4 6.2-6.4s6.2 2.8 6.2 6.4"/><circle cx="17" cy="7" r="2.6"/><path d="M15.6 12.4c3 0 5.6 2.4 5.6 5.6"/>',
    clip: '<path d="M16.4 7.4v8.8a4.4 4.4 0 0 1-8.8 0V6.6a2.9 2.9 0 0 1 5.8 0v9.2a1.4 1.4 0 0 1-2.8 0V7.4"/>',
    warn: '<path d="M12 3.2L22 20.4H2z" class="f"/><path d="M12 9.6v5.2M12 17.2v.4" class="w"/>',
    pin: '<path d="M12 21.2s6.8-6.2 6.8-11.6a6.8 6.8 0 0 0-13.6 0C5.2 15 12 21.2 12 21.2z"/><circle cx="12" cy="9.6" r="2.4"/>',
    check: '<path d="M5.6 12.6l4.2 4.2 8.6-9"/>',
    pause: '<path d="M9.4 7.6v8.8M14.6 7.6v8.8"/>',
    rocket: '<path d="M14.4 4.2c2.4-1 4.6-1 5.6-.4.6 1 .6 3.2-.4 5.6-1.2 2.8-3.8 5.4-7 7.2l-3.4-3.4c1.8-3.2 4.4-5.8 7.2-7z"/><circle cx="15.4" cy="8.6" r="1.6"/><path d="M9.2 13.2l-3.4-.6 2.6-3 3.2.2M10.8 14.8l.6 3.4 3-2.6-.2-3.2M6.6 16.2l-2.8 2.8M8 17.6l-1.8 1.8"/>',
    gauge: '<circle cx="12" cy="12" r="9"/><path d="M12 12l4.2-3.4M12 3v2.4M3 12h2.4M18.6 12H21"/>',
    drop: '<path d="M12 3.4s6.4 6.8 6.4 11a6.4 6.4 0 0 1-12.8 0c0-4.2 6.4-11 6.4-11z"/>',
    trophy: '<path d="M7.6 3.8h8.8v5a4.4 4.4 0 0 1-8.8 0zM12 13.2v3.6M8.4 20.2h7.2M9.6 16.8h4.8v3.4H9.6zM7.6 5.6H4.4c0 2.6 1.4 4 3.4 4.2M16.4 5.6h3.2c0 2.6-1.4 4-3.4 4.2"/>',
    arrowup: '<path d="M12 18.4V5.6M6.8 10.8L12 5.6l5.2 5.2"/>',
    close: '<path d="M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
    assign: '<circle cx="10" cy="8" r="3.8"/><path d="M3.6 20c0-3.8 2.8-6.6 6.4-6.6 1.2 0 2.2.3 3.2.8"/><circle cx="17.2" cy="17.2" r="3.8"/><path d="M17.2 15.4v3.6M15.4 17.2H19"/>',
    remind: '<path d="M4.4 19.6h15.2M15.6 4.8l3.6 3.6-9.4 9.4H6.2v-3.6z"/>',
    due: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.2"/><path d="M3.5 9.6h17M8 3v4M16 3v4"/><circle cx="16" cy="16" r="3" class="f-bg"/><path d="M16 14.6V16l1 .8"/>',
    truck: '<path d="M2.8 6.2h11.4v10.6H2.8zM14.2 9.6h3.8l3.2 3.6v3.6h-7"/><circle cx="6.8" cy="17.6" r="1.9" class="f-bg"/><circle cx="17.4" cy="17.6" r="1.9" class="f-bg"/>',
    chevs: '<path d="M4.4 7.4L9 12l-4.6 4.6M10.2 7.4l4.6 4.6-4.6 4.6M16 7.4l4.6 4.6-4.6 4.6"/>'
  };

  /* --- the shell: top bar, rail, views ------------------------------------ */
  var VIEWS = [['overview', 'Overview', 113, 136], ['listv', 'List', 243, 265], ['board', 'Board', 330, 353], ['cal', 'Calendar', 436, 459], ['gant', 'Gant', 565, 588]];
  function views(view) {   /* in one box (88, 119), so the pum's reflow can carry it whole */
    var h = div('ph-views', 0, 0, 548, 49);
    VIEWS.forEach(function (v) {
      var on = v[0] === view;
      h += ic(v[0], v[2] - 88, 24.5, 22, on ? '' : 'ph-ic--ink2') + t('ph-view' + (on ? ' is-on' : ''), v[3] - 88, 24.5, 16, v[1]);
    });
    return div('ph-viewsw', 88, 119, 548, 49, h);
  }
  var PANE = false;   /* building a hub pane: the work area only (the hub's one top bar and rail are buildShell's) */
  function shell(view, right) {
    var h = PANE ? '' : chrome();
    if (view) h += views(view);
    if (right) h += right;
    return h;
  }
  /* the top bar's glyphs: SF Symbols themselves (bubble.left.and.bubble.right, questionmark.circle, clock,
     line.3.horizontal), outlines from SF Pro Text Regular, each [width, height, path] in font units */
  var SFG = {
    chat: [2872, 2288, 'M1504 1923H1828L2162 2209C2223 2261 2256 2288 2304 2288C2373 2288 2412 2239 2412 2163V1923H2433C2721 1923 2872 1768 2872 1485V944C2872 660 2721 505 2433 505H2204V458C2204 165 2044 0 1746 0H458C160 0 0 165 0 458V1225C0 1518 160 1682 458 1682H506V1943C506 2020 545 2069 615 2069C664 2069 698 2043 759 1990L1099 1688C1158 1841 1295 1923 1504 1923ZM656 1597C656 1542 635 1521 581 1521H458C256 1521 161 1419 161 1224V459C161 264 256 161 458 161H1746C1947 161 2043 264 2043 459V505H1504C1216 505 1065 660 1065 944V1485C1065 1498 1066 1511 1066 1523C1030 1526 1006 1538 976 1569L656 1886ZM1507 1762C1311 1762 1227 1670 1227 1483V946C1227 759 1311 666 1507 666H2431C2626 666 2711 759 2711 946V1482C2711 1670 2626 1762 2431 1762H2339C2296 1762 2262 1788 2262 1844V2106L1924 1804C1891 1773 1863 1762 1822 1762Z'],
    help: [2040, 2040, 'M1020 2040C1583 2040 2040 1583 2040 1020C2040 457 1583 0 1020 0C457 0 0 457 0 1020C0 1583 457 2040 1020 2040ZM1020 1870C550 1870 170 1490 170 1020C170 550 550 170 1020 170C1490 170 1870 550 1870 1020C1870 1490 1490 1870 1020 1870ZM999 1227C1049 1227 1080 1195 1080 1156V1144C1080 1088 1112 1052 1182 1006C1279 942 1348 884 1348 764C1348 598 1200 508 1030 508C858 508 745 590 718 682C713 698 710 714 710 731C710 776 745 800 778 800C812 800 834 784 852 760L870 736C905 678 957 644 1024 644C1115 644 1174 696 1174 772C1174 840 1132 873 1045 934C973 984 919 1037 919 1135V1148C919 1200 948 1227 999 1227ZM997 1525C1055 1525 1105 1479 1105 1421C1105 1363 1056 1317 997 1317C938 1317 889 1364 889 1421C889 1478 939 1525 997 1525Z'],
    clock: [2040, 2040, 'M1020 2040C1583 2040 2040 1583 2040 1020C2040 457 1583 0 1020 0C457 0 0 457 0 1020C0 1583 457 2040 1020 2040ZM1020 1870C550 1870 170 1490 170 1020C170 550 550 170 1020 170C1490 170 1870 550 1870 1020C1870 1490 1490 1870 1020 1870ZM497 1128H1019C1058 1128 1089 1098 1089 1058V384C1089 345 1058 315 1019 315C980 315 950 345 950 384V989H497C457 989 427 1019 427 1058C427 1098 457 1128 497 1128Z'],
    menu: [2023, 1024, 'M75 151H1947C1989 151 2023 118 2023 76C2023 34 1989 0 1947 0H75C33 0 0 34 0 76C0 118 33 151 75 151ZM75 587H1947C1989 587 2023 554 2023 512C2023 469 1989 435 1947 435H75C33 435 0 469 0 512C0 554 33 587 75 587ZM75 1024H1947C1989 1024 2023 990 2023 947C2023 905 1989 872 1947 872H75C33 872 0 905 0 947C0 990 33 1024 75 1024Z']
  };
  function sfSvg(name, hpx, cls, pos) {
    var g = SFG[name], w = g[0] / g[1] * hpx;
    return '<svg class="ph-sf ' + (pos ? 'ph-a ' : '') + (cls || '') + '" viewBox="0 0 ' + g[0] + ' ' + g[1] + '" style="' + (pos ? at(pos[0] - w / 2, pos[1] - hpx / 2, w, hpx) : 'width:' + w.toFixed(2) + 'px;height:' + hpx + 'px') + '" aria-hidden="true"><path d="' + g[2] + '"/></svg>';
  }
  function chrome() {
    var h = '<div class="ph-a ph-topw" style="' + at(0, 0, 1600, 102) + '">';
    /* top bar */
    h += div('ph-bar', 0, 0, 1600, 101);
    h += div('ph-menu', 21, 37, 36, 36, sfSvg('menu', 10, 'ph-ic--ink'));
    h += '<svg class="ph-a ph-hp" viewBox="0 0 100 100" style="' + at(79, 39, 32, 32) + '" aria-hidden="true"><g transform="matrix(1.25,0,0,-1.25,-67.822513,702.43127)"><g transform="matrix(1.5180439,0,0,1.5180439,-28.149474,-249.71011)"><g transform="translate(106.93201,508.32201)"><path d="m 0,0 c 0,14.524 -11.773,26.297 -26.297,26.297 -0.396,0 -0.79,-0.01 -1.182,-0.028 l -5.379,-14.784 4.685,0 c 2.787,0 4.289,-2.146 3.335,-4.767 l -6.635,-18.234 -5.571,10e-4 7.12,19.544 -4.189,0 -7.12,-19.544 -5.573,0 8.372,23 10e-4,0 5.036,13.841 C -44.471,22.228 -52.594,12.063 -52.594,0 c 0,-12.421 8.613,-22.83 20.192,-25.583 l 4.88,13.411 0.004,0 8.609,23.657 10.261,0 c 2.79,0 4.291,-2.146 3.337,-4.767 l -5.83,-16.015 c -0.444,-1.22 -1.869,-2.218 -3.167,-2.218 l -7.396,0 -5.374,-14.77 c 0.259,-0.007 0.52,-0.012 0.781,-0.012 C -11.773,-26.297 0,-14.523 0,0"/></g><g transform="translate(96.546997,516.36501)"><path d="m 0,0 -4.187,0 -5.864,-16.089 4.187,0 L 0,0"/></g></g></g></svg>';
    h += t('ph-ink ph-m ph-brand', 121, 55.5, 17, 'HP Production Hub');
    h += '<div class="ph-a ph-srchw" style="' + at(0, 0, 1600, 101) + '">' + sfSvg('clock', 21, 'ph-ic--ink2', [483, 56]);
    h += div('ph-search', 515, 36, 615, 39, '<span>Hey there, Phil</span>') + '</div>';
    h += '<div class="ph-a ph-msgw" style="' + at(0, 0, 1600, 101) + '">' + sfSvg('chat', 21, 'ph-ic--ink2', [1429, 56]) + div('ph-badge', 1439, 41, 9, 9, '') + '</div>';   /* new: a dot, no count */
    h += '<div class="ph-a ph-helpw" style="' + at(0, 0, 1600, 101) + '">' + sfSvg('help', 22, 'ph-ic--ink2', [1481, 56]) + '</div>';
    h += div('ph-co ph-topav', 1520, 38, 36, 36, 'SC') + '</div>';   /* the shop, the same badge as in Print Beat */
    /* rail */
    h += '<div class="ph-a ph-railw" style="' + at(0, 0, 72, 1012) + '">' + div('ph-rail', 0, 102, 71, 910);
    h += div('ph-new', 19, 122, 40, 40, icIn('plus', 26));
    h += div('ph-rule', 10, 181, 61, 1) + div('ph-rule', 10, 402, 61, 1);
    /* the rail's items; in the hub each team has one (RAIL), which can be selected and carry a badge */
    [['home', 212], ['search', 264], ['notes', 318], ['bell', 371], ['list', 432], ['hex', 485], ['devices', 538], ['roll', 590], ['people', 643], ['chart', 697]]
      .forEach(function (r) { h += '<span class="ph-a ph-ri ph-ri--' + r[0] + '" style="' + at(17, r[1] - 22, 44, 44) + '">' + icIn(r[0], 24) + '<b class="ph-ri__b"></b>' + (r[0] === 'bell' ? '<b class="ph-ri__n"></b>' : '') + '</span>'; });
    h += '</div>';
    return h;
  }
  function outlineBtn(x, w, label) { return div('ph-obtn', x, 125, w, 40, label); }

  /* --- shared pieces ----------------------------------------------------- */
  /* people, as badges only: their initials on their colour, the same person the same everywhere -- the production
     manager (NR) approves, AL runs operations; each station has its own people (TC and KO Printer 2, MB and HW Cutter 1,
     COLCREW); the rest are the shop's clients and teams */
  /* iOS's system colours, as iOS tints them: the colour at 22% on white, its letters in the colour's increased-contrast
     variant [colour, letters] */
  var IOS = { red: ['#FF3B30', '#D70015'], orange: ['#FF9500', '#C93400'], green: ['#34C759', '#248A3D'], mint: ['#00C7BE', '#0C817B'],
              teal: ['#30B0C7', '#008299'], cyan: ['#32ADE6', '#0071A4'], blue: ['#007AFF', '#0040DD'], indigo: ['#5856D6', '#3634A3'],
              purple: ['#AF52DE', '#8944AB'], pink: ['#FF2D55', '#D30F45'], brown: ['#A2845E', '#7F6545'], gray: ['#8E8E93', '#6C6C70'] };
  function tint(c) { var n = parseInt(c.slice(1), 16), m = function (v) { return Math.round(255 - (255 - v) * .22); }; return 'rgb(' + m(n >> 16) + ',' + m(n >> 8 & 255) + ',' + m(n & 255) + ')'; }
  var PPL = { NR: 'indigo', TC: 'pink', AL: 'orange', JG: 'green', HW: 'teal', JB: 'orange', AM: 'red', GM: 'blue', PS: 'mint', RV: 'purple',
              EC: 'cyan', JA: 'indigo', MB: 'purple', SF: 'green', LT: 'blue', KO: 'red', DV: 'gray' };   /* no two alike in one row */
  function crew(list, x, y, s, cls, more) {   /* overlapping badges (x null: in the flow) */
    var o = s < 24 ? -1 : Math.round(s * .12), h = list.map(function (ini, n) {   /* overlapped only past their letters; small ones side by side */
      return '<span class="ph-pp" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .4) + 'px;background:' + tint(IOS[PPL[ini]][0]) + ';color:' + IOS[PPL[ini]][1] + (n ? ';margin-left:' + (-o) + 'px' : '') + '">' + ini + '</span>';
    }).join('') + (more ? '<span class="ph-pp ph-pp--more" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .34) + 'px;margin-left:' + (-o) + 'px">' + more + '</span>' : '');
    return '<span class="' + (x == null ? '' : 'ph-a ') + 'ph-crew ' + (cls || '') + '"' + (x == null ? '' : ' style="' + at(x, y, null, s) + '"') + '>' + h + '</span>';
  }
  function pill(cls, x, y, w, h, label) { return div('ph-pill ' + cls, x, y, w, h, label); }
  function card(cls, x, y, w, h, inner) { return div('ph-card ' + (cls || ''), x, y, w, h, inner); }

  /* ======================================================================= */
  /* Accounts: Overview -- the clients, my tasks, the month, printing, messages */
  var CLIENTS = [
    { cls: 'ph-cl--brownie', logo: null, name: 'Brownie', who: 'Laia Ferrer', st: ['ph-pill--quote', 'Quote sent'], pr: ['ph-pill--high', 'High'],
      done: '0', of: '2', fill: 0, tags: ['Banner', 'Lamination'], vinyl: 1, av: [['NR', 'AL'], 32], due: 'DUE DATE: 19 NOV' },
    { logo: 'ac-miro', name: 'Fundació Miró', who: 'Georgina Montmeló', st: ['ph-pill--on', 'Ongoing'], pr: ['ph-pill--high', 'High'],
      done: '25', of: '50', fill: 233, tags: ['Banner', 'Lamination'], av: [['GM', 'PS', 'RV', 'EC'], 36, '+5'], due: 'DUE DATE: 20 JUNE' },
    { logo: 'ac-circuit', name: 'Circuit de Catalunya', who: 'Jordi Arràs', st: ['ph-pill--done', 'Done'], pr: ['ph-pill--med', 'Medium'],
      done: '20', of: '30', fill: 300, tags: ['Printing', 'Packaging'], av: [['JA', 'MB', 'SF', 'LT'], 36, '+3'], due: 'DUE DATE: 15 JULY' }
  ];
  /* a client's card. Brownie's parts carry where each came from (ph-cl__s0..s7), so the order can be built piece by
     piece (story.js): at the transformation, from the tools -- s0 the order and who it's for (the spreadsheet), s2
     what's printed (Files), s3 the due date (the planner), s4 its substrate (the press); s1, paid, arrives at Accounts;
     at Accounts, from the order itself -- s6 its tasks, counted, s7 the people they're assigned to */
  var CL_SLOTS = [[25, 24, 196, 53], [328, 104, 72, 30], [25, 214, 172, 30], [25, 312, 152, 32], [205, 214, 55, 30], [95, 57, 82, 18], [24, 148, 440, 52], [25, 262, 61, 32]];
  function clientCard(c) {
    var h = '';
    var of = c.vinyl ? '<span class="ph-roll ph-cl__of"><b>1</b><b>2</b></span>' : c.of;   /* Brownie's tasks, counted as the order makes them */
    h += c.logo ? img(U + c.logo + '.webp', 25, 24, 53, 53, 'ph-logo ph-cl__s0') : div('ph-logo ph-logo--b ph-cl__s0', 25, 24, 53, 53, 'B');
    h += t('ph-ink ph-m ph-cl__s0', 95, 41, 18, c.name + (c.vinyl ? '<span class="ph-cl__id">#39208</span>' : '')) + t('ph-mute ph-cl__s0', 95, 66, 14, c.who);
    h += div('ph-star ph-cl__s0', 377, 32, 36, 36, icIn('star', 21));
    h += ic('kebab', 444, 50, 22, 'ph-ic--mute2 ph-cl__s0');
    h += '<div class="ph-a ph-roll ph-cl__st ph-cl__s0" style="' + at(24, 104, null, 30) + '"><span class="ph-pill ' + c.st[0] + '">' + c.st[1] + '</span><span class="ph-pill ph-pill--acc">Accepted</span>' + (c.vinyl ? '<span class="ph-pill ph-pill--toapp">To approve</span>' : '') + '</div>';
    h += '<span class="ph-a ph-pill ph-pill--paid ph-cl__s1" style="' + at(null, 104, null, 30) + 'right:' + px(472 - 400) + '">' + icIn('check', 14) + 'Paid</span>';
    h += pill(c.pr[0] + ' ph-cl__s0', c.pr[1] === 'High' ? 410 : 389, 104, c.pr[1] === 'High' ? 55 : 76, 30, c.pr[1]);
    h += '<span class="ph-t ph-mute2 ph-cl__s6" style="' + at(24, 152, null, 20) + 'font-size:16px;line-height:20px">Task Done&nbsp;<b class="ph-colon">:</b>&nbsp;<span class="ph-black">' + c.done + '</span>/' + of + '</span>';
    h += div('ph-prog ph-cl__s6', 24, 190, 440, 7, '<i style="width:' + px(c.fill) + '"></i>');
    h += '<div class="ph-a ph-row ph-cl__s2" style="' + at(25, 214, null, 30) + '">' + c.tags.map(function (g) { return '<span class="ph-pill ph-pill--tag">' + g + '</span>'; }).join('') +
         (c.vinyl ? '<span class="ph-pill ph-pill--tag ph-cl__s4">Vinyl</span>' : '') + '</div>';
    h += crew(c.av[0], 25, 262, c.av[1], 'ph-cl__s7', c.av[2]);
    h += '<div class="ph-a ph-row ph-cl__s3" style="' + at(25, 312, null, 32) + '"><span class="ph-pill ph-pill--due">' + c.due + '</span></div>';
    return h;
  }

  var TASKS = [['01', 'Poster Paradise Press - Bezoya', ''], ['02', 'Decal Dynasty Graphics', 'cs'], ['03', 'CardCraft Creations', 's'],
               ['04', 'Magnet Magic Imaging - Circuit Catalunya', 'done'], ['05', 'Bookworm Bindery - Bezoya', 'done'], ['06', 'Packaging Prestige Pans &amp; Co.', '']];
  var QUEUED = [['Banc Sabadell Posters', '13m 0s'], ['Bezoya Banners', '32m 0s'], ['Condis Banners', '18m 0s'], ['Pans &amp; Co Stickers', '16m 0s']];
  var MSGS = [['JG', 'Josep Gutierres - Condis', 'Hi Angelina! How are you?'], ['HW', 'Herman Weiss', 'Do you need that design?'],
              ['JB', 'Jerome Bell', 'What is the price of hourly...'], ['AM', 'Arlene McCoy', 'Awesome!!']];
  function accounts() {
    var h = shell('overview', outlineBtn(1366, 190, 'Customize dashboard'));
    /* the clients' column: Brownie's card waits above the first (story: it arrives) */
    h += '<div class="ph-a ph-clw" style="' + at(80, 178, 492, 834) + '"><div class="ph-a ph-clients" style="' + at(8, 8, 472, null) + '">';
    CLIENTS.forEach(function (c, n) { h += '<div class="ph-card ph-cl ' + (c.cls || '') + '">' + clientCard(c) + '</div>'; });
    h += '</div></div>';
    /* my tasks: the shop's rows; the order's -- the file checked (from Files, at the transformation) and its two
       tasks with their people (from the order, at Accounts: the approval, for the production manager; the courier, for
       operations) -- arrive at the top and the rest move down */
    var m = '', TK = 51;
    m += t('ph-black ph-m', 16, 38, 18, 'My Tasks') + '<span class="ph-a ph-roll ph-tk__n" style="' + at(97, 29, null, 19) + '"><span class="ph-faint">(05)</span><span class="ph-faint">(06)</span><span class="ph-faint">(08)</span></span>';
    m += ic('plus', 440, 38, 26, 'ph-ic--mute2');
    function row(cls, slot, inner) { return '<div class="ph-a ph-tk ' + cls + '" style="' + at(0, 61 + slot * TK, 472, TK) + '">' + inner + div('ph-hr', 0, TK - 1, 472, 1) + '</div>'; }
    TASKS.forEach(function (r, n) {
      var cy = 25, done = r[2] === 'done', x = '';
      x += t('ph-mute2', 16, cy, 15, r[0]) + t(done ? 'ph-struck' : 'ph-ink', n ? 52 : 50, cy, 18, r[1]);
      if (r[2] === 'cs') x += t('ph-mute2', 317, cy, 16, '3') + ic('comment', 346, cy, 19, 'ph-ic--mute2') + t('ph-mute2', 366, cy, 16, '5') + ic('subtask', 395, cy, 19, 'ph-ic--mute2');
      if (r[2] === 's') x += t('ph-mute2', 317, cy, 16, '5') + ic('subtask', 346, cy, 19, 'ph-ic--mute2');
      x += done ? div('ph-okc', 428, cy - 12, 24, 24, icIn('check', 15)) : ic('checkc', 440, cy, 26, 'ph-ic--ink');
      m += row('ph-tk--shop', n, x);
    });
    function mine(title, extra, end) { return div('ph-logo ph-logo--b ph-tk__b', 16, 14, 22, 22, 'B') + t(extra || 'ph-ink', 52, 25, 18, title + '<span class="ph-tk__id">#39208</span>') + end; }
    m += row('ph-tk--o0', 0, mine('File checked', 'ph-struck', div('ph-okc', 428, 13, 24, 24, icIn('check', 15))));
    [['Approve for production', 'NR'], ['Notify courier', 'AL']].forEach(function (r, j) {
      var face = crew([r[1]], 388, 12, 26);
      m += row('ph-tk--task ph-tk--o' + (j + 1), j, mine(r[0], '', face + ic('checkc', 440, 25, 26, 'ph-ic--ink')));
    });
    h += card('ph-acw ph-acw--tasks', 586, 186, 472, 381, m);
    /* printing, queued */
    var p = '';
    p += t('ph-black ph-m', 28, 22, 18, 'Printing') + ic('play', 415, 21, 24, 'ph-ic--ink2');
    p += div('ph-run', 4, 43, 463, 54, '<b></b>') + ic('timer', 34, 70, 20, 'ph-ic--blue') + t('ph-black', 53, 70, 14, 'FundMiro Banners');
    p += tr('ph-black ph-sb', 976 - 586, 70, 16, '25m 20s', 472) + div('ph-pause', 401, 58, 24, 24, icIn('pause', 16)) + ic('kebab', 441, 70, 18, 'ph-ic--mute2');
    p += t('ph-black ph-m', 28, 120, 18, 'Queued') + ic('play', 415, 119, 24, 'ph-ic--ink2');
    /* queued: the shop's prints (#39208's is planned at Production, from the timeline) */
    function qrow(cls, n, name, time) {
      return '<div class="ph-a ph-qr ' + cls + '" style="' + at(0, 140.5 + n * 43, 472, 43) + '">' + div('ph-hr', 4, 0, 463, 1) + ic('timer', 30, 21.5, 18, 'ph-ic--mute2') + t('ph-mute2', 48, 21.5, 14, name) +
             tr('ph-mute2', 979 - 586, 21.5, 14, time, 472) + ic('play', 415, 21.5, 24, 'ph-ic--ink2') + ic('kebab', 441, 21.5, 18, 'ph-ic--mute2') + '</div>';
    }
    QUEUED.forEach(function (q, n) { p += qrow('ph-qr--shop', n, q[0], q[1]); });
    h += card('ph-acw ph-acw--print', 586, 600, 472, 312, p);
    /* the month: November 2024, the story's -- today the 14th, the order due on the 19th */
    var c = '';
    c += t('ph-black', 24, 38, 21, 'Nov 2024');
    c += div('ph-nav', 392, 27, 22, 22, icIn('left', 16)) + div('ph-nav', 429, 27, 22, 22, icIn('right', 16));
    var DX = [46, 109, 172, 236, 299, 362, 425];
    ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].forEach(function (d, n) { c += t('ph-black ph-m ph-c', DX[n] - 30, 87, 12, d, 'width:60px'); });
    var DOTS = { 9: ['#FD7B38'], 16: ['#FBBC04', '#007AFF'], 22: ['#007AFF'] };   /* the 19th's is the order's due date: it arrives (ph-cal19) */
    for (var r = 0; r < 6; r++) for (var n = 0; n < 7; n++) {
      var k = r * 7 + n - 5, lab = k < 0 ? 31 + k + 1 : k < 30 ? k + 1 : k - 29, out = k < 0 || k >= 30, cy = 124 + r * 38, cx = DX[n], today = !out && lab === 14;   /* 1 Nov 2024 is a Friday */
      if (today) c += div('ph-mday', cx - 15, cy - 15, 30, 30);
      if (!out && lab === 19) c += div('ph-cal19', cx - 16, cy - 16, 32, 32, '<i></i>' + t('ph-c ph-mute2', -4, 16, 13, '19', 'width:40px'));   /* its own number: the marker lands with it */
      c += t('ph-c ' + (today ? 'ph-white' : out ? 'ph-out' : 'ph-mute2'), cx - 20, cy, 13, (lab < 10 ? '0' : '') + lab, 'width:40px');
      (!out && DOTS[lab] || []).forEach(function (col, i, all) { c += div('ph-dot', cx - (all.length * 10 - 5) / 2 + i * 10, cy + 9.5, 5, 5, '', 'background:' + col); });
    }
    h += card('ph-acw ph-acw--cal', 1084, 186, 472, 347, c);
    /* messages: the customer's question arrives at the top (the transformation: the chat lands there), the rest move down */
    var g = t('ph-black', 24, 43, 18, 'Message');
    g += '<div class="ph-a ph-msg ph-msg--laia" style="' + at(12, 66, 448, 54) + '"><span class="ph-a ph-msg__ini" style="' + at(12, 5, 44, 44) + '">LF</span>' +
         t('ph-black ph-m', 76, 20, 16, 'Laia Ferrer - Brownie') +
         t('ph-mute2', 76, 40, 12, '<span class="ph-msg__pv">Any news on our banners? Could you send the…</span>') + '</div>';   /* her thread: the chat's question starts it (is-m) */
    MSGS.forEach(function (s, n) {
      var cy = 148 + n * 56;
      g += '<div class="ph-a ph-msg ph-msg--below" style="' + at(0, 0, 472, 347) + '">' + crew([s[0]], 24, cy - 22, 44) + t('ph-black ph-m', 88, cy - 7, 16, s[1]) + t('ph-mute2', 88, cy + 13, 12, s[2]) + '</div>';
    });
    h += card('ph-acw ph-acw--msg', 1084, 566, 472, 347, g);
    return h;
  }

  /* ======================================================================= */
  /* Production: the calendar -- RIP, three printers, a cutter; now 11:24 */
  var T0 = 256, PXH = 98.46;                    /* 07:30 sits at y 256, 98.46 px an hour */
  function ty(hh) { return T0 + (hh - 7.5) * PXH; }
  var NOW = 9.5;
  function hy(y) { return 7.5 + (y - T0) / PXH; }
  var COL = { p1: [462, 746], p2: [757, 1041], p3: [1050, 1336], c1: [1348, 1562] };
  /* [column, top, bottom, bar colour, art, lines, layout, move] -- lines: [id, name, file]; move [dx, dy, n]: where the
     planner moves a job to make room for the order, the nth to move (story.js --m1..--m4, one at a time) */
  var NEP = 'NEPTUNE_Vinyl_345x543';
  var JOBS = [
    ['p1', 348, 393, '#FFC107', 'pr-j1', ['#83920', 'Casa_Racan'], 'half'],
    ['p1h', 318, 415, '#919BF9', 'pr-j2', ['#83920', 'Racan V.12'], 'narrow'],
    ['p1', 433, 583, '#D3FB66', 'pr-j3', ['#41207', 'Akatsuki Asuma Mogato', NEP], 'done'],
    ['p1', 590, 713, '#95F9CD', 'pr-j4', ['#52310', 'Mecano', NEP]],
    ['p1', 780, 890, '#FFA9FF', 'pr-j5', ['#241561', 'Akatsuki Asuma Mogato', NEP]],
    ['p2', 318, 395, '#83F8C4', 'pr-j6', ['#618716', 'Europeana Mar Rana', NEP], 'done right'],
    ['p2', 480, 600, '#FFE6FF', 'pr-j11', ['#24156', 'Akatsuki Asuma Mogato', NEP], 'right two', [0, 106, 3]],
    ['p2', 610, 750, '#FFA9FF', 'pr-j8', ['#241561', 'Akatsuki Asuma Mogato', NEP], 'right two', [0, 106, 2]],
    ['p2', 760, 848, '#E2BBFB', 'pr-r0', ['#12819', 'MecanoTwins', NEP], 'right', [293, -60, 1]],
    ['p3', 318, 415, '#FFA9FF', 'pr-j10', ['#241561', 'Akatsuki Asuma Mogato', NEP], 'done'],
    ['p3', 425, 535, '#FFE6FF', 'pr-j11', ['#241561', 'Akatsuki Asuma Mogato', NEP], 'done'],
    ['p3', 578, 690, '#D3FB66', 'pr-j15', ['#61530', 'Akatsuki Asuma Mogato', NEP]],
    ['c1', 318, 357, '#919BF9', 'pr-j14', ['#83920', 'Casa_Racan'], 'done short'],
    ['c1', 365, 455, '#D3FB66', 'pr-j15', ['#24116', 'Akatsuki Asuma', 'Mogato'], 'done'],
    ['c1', 580, 650, '#FFC9C4', 'pr-j15', ['#83955', 'Liceu floor'], '', [0, 80, 4]],
    ['c1', 740, 815, '#95F9CD', 'pr-j4', ['#52310', 'Mecano']]
  ];
  /* #39208: the print on Printer 2 09:45-10:45, the cut on Cutter 1 10:45-11:30 -- each waits first on its station (its
     chip in the station's band, story.js) while the jobs in its way move */
  var OURS = [['p2', 9.75, 10.75, 'print', 'Print'], ['c1', 10.75, 11.5, 'cut', 'Cut']];
  var RIP = [['Casa_Racan', '#83920', 'pr-j1'], ['MecanoTwins', '#12819', 'pr-r0'], ['Elephantman sticked', '#90990', 'pr-r1'], ['MicMoussAy_2', '#98192', 'pr-r2'],
             ['SheetFaolch_Pr', '#28374', 'pr-r3'], ['CacktusKlan', '#98274', 'pr-r4'], ['TheFifthOfTheVulture', '#98331', 'pr-r5'], ['MiroBeatMondrian', '#98410', 'pr-r6'],
             ['FindingTremo', '#87281', 'pr-r7'], ['RickyMorti_3.9', '#33450', 'pr-r8'], ['MoriartyWins', '#77892', 'pr-r9'], ['SherlochkHoles', '#74821', 'pr-r10'], ['SheFunk', '#83733', 'pr-r11']];
  /* each station's people: a job has one or two of them, in turn down its column */
  var COLCREW = { p1: [['DV'], ['DV', 'JG'], ['JG'], ['DV']], p1h: [['JG']], p2: [['TC', 'KO'], ['TC'], ['KO'], ['TC']],
                  p3: [['SF'], ['SF', 'LT'], ['LT'], ['SF']], c1: [['MB'], ['HW'], ['MB', 'HW'], ['MB']] };
  var JCREW = (function () {   /* a job the planner moves to another printer has that printer's people (MecanoTwins, Printer 3's) */
    var k = {}; return JOBS.map(function (j) { var col = j[7] && j[7][0] ? 'p3' : j[0], c = COLCREW[col], n = k[col] || 0; k[col] = n + 1; return c[n % c.length]; });
  })();
  function job(j, i) {
    var c = COL[j[0] === 'p1h' ? 'p1' : j[0]], x = c[0], w = c[1] - c[0], y = j[1], hgt = j[2] - j[1], lay = j[6] || '', L = j[5];
    if (lay.indexOf('half') >= 0) w = 138;
    if (j[0] === 'p1h') { x = 607; w = 139; }
    var mv = j[7], end = hy(j[2] + (mv ? mv[1] : 0)), cls = 'ph-job' + (end <= NOW ? ' is-past' : '') + (mv ? ' ph-job--mv' : '');   /* a moved job ends where it was moved to */
    var h = '<b style="background:' + j[3] + '"></b>';
    var aw = lay.indexOf('half') >= 0 || lay.indexOf('narrow') >= 0 ? 40 : 55, ah = Math.min(hgt, lay.indexOf('half') >= 0 ? 38 : hgt);
    h += img(U + j[4] + '.webp', 8, lay.indexOf('half') >= 0 ? 3 : 0, aw, ah, 'ph-job__art');
    var tx0 = aw + 16;
    if (lay.indexOf('right') >= 0) {          /* name first, the id at the right */
      if (lay.indexOf('two') >= 0) { h += t('ph-black', tx0, 18, 14, 'Akatsuki Asuma') + t('ph-black', tx0, 36, 14, 'Mogato') + t('ph-mute', tx0, 57, 14, L[2]); }
      else { h += t('ph-black', tx0, 16, 14, L[1]) + t('ph-mute', tx0, 36, 14, L[2]); }
      h += '<span class="ph-t ph-mute ph-jid" style="right:10px;top:' + px(16 - 9) + ';font-size:14px;line-height:18px">' + L[0] + '</span>';
    } else if (lay.indexOf('half') >= 0 || lay.indexOf('narrow') >= 0 || lay.indexOf('short') >= 0) {
      h += t('ph-mute', tx0, lay.indexOf('short') >= 0 ? 7 : 13, 14, L[0]) + t('ph-black ph-ell', tx0, lay.indexOf('short') >= 0 ? 27 : 33, 14, L[1], 'max-width:' + px(w - tx0 - 6));
    } else {
      var tight = L[2] === 'Mogato';   /* a name over two lines sits tighter (the cutter's card) */
      h += t('ph-mute', tx0, tight ? 15 : 17, 14, L[0]) + t('ph-black', tx0, tight ? 34 : 37, 14, L[1]) + (L[2] ? t(tight ? 'ph-black' : 'ph-mute', tx0, tight ? 52 : 57, 14, L[2]) : '');
    }
    if (hgt > 60 && lay.indexOf('half') < 0) h += crew(JCREW[i], tx0 - 2, Math.min(hgt - 26, lay.indexOf('narrow') >= 0 ? 74 : lay.indexOf('right') >= 0 && lay.indexOf('two') < 0 ? 52 : 125), 18);
    return div(cls, x, y, w, hgt, h, (mv ? '--mx:' + mv[0] + 'px;--my:' + mv[1] + 'px;--mp:var(--m' + mv[2] + ', 0);' : '') + '" data-end="' + end.toFixed(3));
  }
  function ourJob(o) {
    var c = COL[o[0]], x = c[0], w = c[1] - c[0], y = ty(o[1]), hgt = ty(o[2]) - y, h = '';
    h += '<b></b>' + img(U + 'order-art.webp', 8, 0, 55, Math.min(hgt, 100), 'ph-job__art');   /* Brownie's artwork */
    h += t('ph-mute', 71, 17, 14, '#39208') + t('ph-black', 71, 37, 14, 'Autumn banners');
    h += o[3] === 'print' ? t('ph-mute', 71, 57, 14, 'Generic_Vinyl_400x300') : '';
    h += crew(o[3] === 'print' ? ['TC'] : ['MB'], 69, hgt - 26, 18);   /* the station's own: TC prints it, MB cuts it */
    h += '<i class="ph-job__ok">' + icIn('check', 14) + '</i>';
    return '<div class="ph-a ph-slot ph-slot--' + o[3] + '" style="' + at(x, y, w, hgt) + '"></div>' + div('ph-job ph-job--ours ph-job--' + o[3], x, y, w, hgt, h, '" data-end="' + o[2]);
  }
  function waitChip(o) {   /* where it waits: in its station's band, at the column's right */
    return '<div class="ph-a ph-wait ph-wait--' + o[3] + '" style="' + at(COL[o[0]][1] - 154, 198, 150, 24) + '"><b></b><span>#39208</span>' + o[4] + '</div>';
  }
  function calendar() {
    var h = '';
    /* the timeline's own toolbar */
    h += div('ph-views', 715, 119, 855, 49);
    h += div('ph-today', 719, 124, 68, 39, 'Today', 'border-radius:6px');
    h += t('ph-faint', 809, 143.5, 16, 'Tomorrow') + t('ph-faint', 914, 143.5, 16, 'Week') + t('ph-faint', 988, 143.5, 16, 'Month');
    h += ic('zoom', 1236, 143, 22, 'ph-ic--ink') + t('ph-faint', 1258, 143.5, 16, 'Zoom');
    h += ic('sort', 1343, 143, 22, 'ph-ic--ink') + t('ph-faint', 1365, 143.5, 16, 'Sort');
    h += ic('pencil', 1440, 143, 22, 'ph-ic--ink') + t('ph-faint', 1462, 143.5, 16, 'Edit Timeline');
    /* the bands, the clock */
    [411, 629, 846].forEach(function (y) { h += div('ph-band', 455, y, 1111, 108); });
    h += div('ph-axis', 97, 194, 50, 783, ic('upc', 25, 21, 22, 'ph-ic--faint') + div('ph-hr', 0, 42, 50, 1) + ic('down', 25, 762, 22, 'ph-ic--faint'));
    for (var k = 0; k < 14; k++) h += t('ph-faint ph-c', 97, T0 + k * PXH / 2, 13, (k < 5 ? '0' : '') + Math.floor(7.5 + k / 2) + ':' + ((k % 2) ? '00' : '30'), 'width:50px');
    /* the RIP queue (under the stations' sticky row) */
    RIP.forEach(function (r, n) {
      var y = 304 + n * 52.7;
      h += div('ph-rip', 168, y, 284, 46, '<b></b>' + img(U + r[2] + '.webp', 6, 3, 42, 40) + t('ph-black', 55, 14, 13, r[0]) + t('ph-light', 55, 33, 13, r[1]));
    });
    JOBS.forEach(function (j, i) { h += job(j, i); });
    OURS.forEach(function (o) { h += ourJob(o); });
    /* the stations, sticky over the queue */
    h += div('ph-grp ph-grp--rip', 162, 194, 293, 124, t('ph-black', 9, 17, 13, 'RIP'));
    h += div('ph-grp ph-grp--pr', 461, 194, 877, 124, t('ph-black', 9, 17, 13, 'Printers'));
    h += div('ph-grp ph-grp--cut', 1344, 194, 256, 124, t('ph-black', 9, 17, 13, 'Cutters'));
    [[166, 286, 'pr-rip', 'RIP E.T.', 'RichMint Potosí', 136], [465, 285, 'pr-printer', 'Printer 1', 'HP Latex 800W', 115], [758, 285, 'pr-printer', 'Printer 2', 'HP Latex 800W', 115],
     [1050, 285, 'pr-printer', 'Printer 3', 'HP Latex 800W', 115], [1348, 252, 'pr-cutter', 'Cutter 1', 'Latex 64 Plus', 110]].forEach(function (s, n) {
      var w = s[1], iw = s[5], tx0 = iw + 13;
      var inner = n === 0 ? img(U + s[2] + '.webp', 5, 2, iw, 83) : div('ph-st__im', 5, 4, iw, 81, img(U + s[2] + '.webp', 0, n === 4 ? 4 : 10, iw, n === 4 ? 75 : 61, '', 'object-fit:contain'));
      inner += t('ph-ink', tx0, 14, 15, s[3]) + t('ph-mute', tx0, 34, 13, s[4]);
      inner += div('ph-hr ph-hr--st', tx0 - 4, 47, w - tx0, 1);
      if (n === 2) inner += t('ph-st__ink', tx0, 61, 12, icIn('warn', 13, 'ph-ic--warn2') + 'Cyan 12%') +
                            '<span class="ph-t ph-mute ph-roll ph-st__job" style="left:' + tx0 + 'px;top:71px;font-size:11px;line-height:14px"><span>Ink low</span><span>enough for #39208</span></span>';   /* the press knows its job, once it's given it */
      else inner += ic('pencil', n === 4 ? 217 : w - 62, 67, 22, 'ph-ic--link') + (n === 4 ? '' : ic('down', w - 23, 67, 22, 'ph-ic--link'));
      h += div('ph-st', s[0], 226, w, 91, inner);
    });
    OURS.forEach(function (o) { h += waitChip(o); });
    h += div('ph-sticky', 150, 317, 1450, 4);
    /* now */
    h += div('ph-now', 146, ty(NOW) - 1, 1420, 2) + div('ph-nowp', 98, ty(NOW) - 11, 48, 22, hm(NOW));
    return h;
  }
  function hm(hh) { var m = Math.round(hh * 60); return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
  function production() { return shell('cal') + '<div class="ph-calw">' + calendar() + '</div>'; }

  /* ======================================================================= */
  /* Pre-press: the approval request, over the calendar -- its reviewer the production manager (the face on the approval
     task, at Accounts), who checks the order, the file and the stations one by one, then approves */
  var INFO = [['Client', 'Brownie', 'Order ID', '#39208'], ['Delivery', '19 Nov 2024', 'Job type', 'Banner'], ['Priority', 'High', 'Size', '400 x 300 mm'], ['Quantity', '10', 'Quality', 'High']];
  function prepress() {
    var h = shell(null);
    h += '<div class="ph-a ph-blur"><div class="ph-blur__in">' + views('cal') + calendar() + '</div></div>';
    var p = '';
    p += t('ph-ink ph-m', 26, 45, 26, 'Approval request');
    p += '<div class="ph-a ph-roll ph-ap__st" style="' + at(null, 33, null, 25) + 'right:28px"><span class="ph-pill ph-pill--q">To approve</span><span class="ph-pill ph-pill--ok">Approved</span></div>';
    p += crew(['NR'], 290, 32, 26) + t('ph-mute', 324, 45, 13, 'Production manager');
    p += div('ph-btn ph-ap__go', 446, 140 - 112 + 2, 98, 30, 'Approve', 'left:auto;right:108px');
    var o = t('ph-ink', 18, 34, 20, 'Order Info');
    INFO.forEach(function (r, n) { var cy = 71 + n * 26.6; o += t('ph-ink2', 18, cy, 15, r[0]) + t('ph-mute', 95, cy, 15, r[1]) + t('ph-ink2', 290, cy, 15, r[2]) + t('ph-mute', 367, cy, 15, r[3]); });
    function rv(n) { return div('ph-okc ph-rv ph-rv--' + n, 562, 14, 24, 24, icIn('check', 15)); }   /* reviewed */
    p += card('ph-card--r12 ph-oi', 26, 90, 606, 179, o + rv(1));
    var f = div('ph-file__bar', 10, 10, 9, 190) + img(U + 'order-art.webp', 25, 9, 147, 183);   /* Brownie's artwork */
    [['File name', 'Brownie_Autumn_FINAL_2.pdf'], ['Print mode', '600dpi-6P-Bidi-&amp;=ips-INK100'], ['Substrate', 'Generic Self-Adhesive Vinyl']].forEach(function (r, n) {
      var cy = [29, 66, 102][n]; f += t('ph-ink2', 190, cy, 15, r[0]) + t('ph-mute', 287, cy, 15, r[1]);
    });
    f += t('ph-ink2', 190, 142, 15, 'Assigned People') + crew(['TC', 'MB'], 327, 126, 32);   /* who prints it and who cuts it */
    var cx = 190; [['Print', 47], ['Lamination', 85], ['Cutting', 64], ['Packaging', 81]].forEach(function (c) { f += pill('ph-pill--proc', cx, 175, c[1], 24, c[0]); cx += c[1] + 9; });
    p += card('ph-card--r12', 26, 296, 606, 209, f + rv(2));
    var r = t('ph-ink', 13, 23, 15, 'Related tasks') + t('ph-faint ph-rel__none', 13, 68, 14, 'Tasks appear here once the order is approved.') + '<div class="ph-a ph-rel" style="' + at(13, 46, 580, null) + '">';
    [['#39208-01', 'Print · Autumn banners'], ['#39208-02', 'Cut · Autumn banners']].forEach(function (k) {
      r += '<div class="ph-rel__row"><b></b><span class="ph-ink">' + k[0] + '</span><span class="ph-mute">' + k[1] + '</span></div>';
    });
    r += '</div>';
    p += card('ph-card--r12 ph-relc', 26, 533, 606, 157, r);
    var s = t('ph-ink', 13, 24, 15, 'Assigned stations');
    s += div('ph-stn', 13, 48, 580, 47, div('ph-stn__im', 6, 6, 54, 34, img(U + 'pp-station.webp', 0, 0, 54, 34)) + t('ph-ink', 73, 23, 13, 'HP Latex 800W') + ic('warn', 557, 23, 22, 'ph-ic--warn'));
    s += div('ph-stn', 13, 107, 580, 47, div('ph-stn__im', 6, 6, 54, 34, img(U + 'pr-cutter.webp', 0, 0, 54, 34, '', 'object-fit:contain')) + t('ph-ink', 73, 23, 13, 'Latex 64 Plus'));
    p += card('ph-card--r12', 26, 715, 606, 200, s + rv(3));
    h += div('ph-panel', 932, 112, 668, 900, p);
    return h;
  }

  /* ======================================================================= */
  /* Operations: the board -- on going, completed, upcoming, paused */
  var BOARD = [
    ['On Going', '#3C79D6', 'ph-col--on', [
      { cls: 'ph-bc--ours', title: '#39208 · Autumn banners', desc: 'Ten banners on self-adhesive vinyl, laminated and cut to size.', tags: ['Banner', 'Lamination', '!High'], date: 'November 19, 2024', who: 'Brownie', prog: 90, av: ['pp-people', 61, 32], clip: 1 },
      { title: 'Banner Bliss Fundació Miró', desc: 'Transforming ideas into impressive banners and large-format prints for a bold visual impact.', tags: ['Banner', 'Lamination', '!High'], date: 'September 28, 2024', who: 'Fundació Miró', prog: 90, av: ['op-av0', 44, 26], clip: 1 },
      { title: 'CardCraft Creations - Circuit Catalunya', desc: 'Makers of professional and memorable business cards and greeting cards.', tags: ['Card', 'Cutter', '~Low'], date: 'September 28, 2024', who: 'Circuit de Catalunya', prog: 30, av: ['op-av1', 44, 26], clip: 3 },
      { title: 'Chupa-Chups - Design', desc: 'Expressing personality through vibrant window graphics and custom decals.', tags: ['Window', 'Decals', '~Low'], date: 'September 29, 2024', who: 'Chupa Chups', prog: 60, av: ['op-av0', 44, 26], clip: 2 }]],
    ['Completed', '#55DD4A', 'ph-col--done', [
      { title: 'Poster Paradise Press', desc: 'Elevate your space with high-quality posters and wall art prints that captivate.', tags: ['Graphic Design'], date: 'September 26, 2024', who: 'Bezoya', av: ['op-av2', 57, 26], clip: 3 },
      { title: 'Decal Dynasty Graphics', tags: ['Memory', 'Stapled'], date: 'September 26, 2024', who: 'Condis', av: ['op-av3', 57, 26], clip: 2 },
      { title: 'Packaging Prestige Pans &amp; Co.', tags: ['UI Design', 'Website'], date: 'September 26, 2024', who: 'Pans &amp; Co.', av: ['op-av4', 57, 26], clip: 2 }]],
    ['Upcoming', '#FF63BB', 'ph-col--up', [
      { title: 'Invitation Impressions Inks', tags: ['UI Design', 'Mobile App', '~Low'], who: 'Fundació Miró', av: ['op-av5', 73, 26], clip: 1 },
      { title: 'Photo Finale Print Labs', tags: ['UI Design', 'Mobile App', '~Low'], who: 'Correos', av: ['op-av6', 73, 26], clip: 2 },
      { title: 'Bookworm Bindery', tags: ['UI Design', 'Mobile App', '~Low'], who: 'Bezoya', av: ['op-av7', 73, 26], clip: 2 },
      { title: 'Magnet Magic Imaging', tags: ['UI Design', 'Mobile App', '~Low'], who: 'Circuit de Catalunya', av: ['op-av6', 73, 26], clip: 1 }]],
    ['Paused', null, 'ph-col--pause', [
      { title: 'Canvas Carnival Prints', tags: ['UI Design', 'Mobile App', '+Medium'], date: 'September 25, 2024', who: 'Pans &amp; Co.', prog: 30, av: ['op-av8', 73, 26], clip: 1 },
      { title: 'Poster Revival Press', tags: ['UI Design', 'Mobile App', '+Medium'], date: 'September 25, 2024', who: 'Correos', prog: 30, av: ['op-av9', 73, 26], clip: 2 }]]
  ];
  var BCREW = { 'pp-people': ['NR', 'AL'], 'op-av0': ['GM', 'PS'], 'op-av1': ['JA', 'MB'], 'op-av2': ['HW', 'JB', 'AM'], 'op-av3': ['SF', 'LT', 'KO'],
                'op-av4': ['PS', 'RV', 'EC'], 'op-av5': ['AL', 'DV', 'TC', 'JG'], 'op-av6': ['MB', 'SF', 'HW', 'KO'], 'op-av7': ['EC', 'JA', 'DV', 'LT'],
                'op-av8': ['RV', 'GM', 'JB', 'AM'], 'op-av9': ['JG', 'KO', 'PS', 'TC'] };   /* each board card's people, by its old avatar row */
  function boardCard(c) {
    var h = '<div class="ph-bc ' + (c.cls || '') + '">';
    h += '<div class="ph-bc__h"><span class="ph-bc__t">' + c.title + '</span>' + icIn('dots', 22, 'ph-ic--ink2 ph-bc__k') + '</div>';
    if (c.desc) h += '<p class="ph-bc__d">' + c.desc + '</p>';
    h += '<div class="ph-bc__tags">' + c.tags.map(function (g) {
      var k = g[0] === '!' ? ' ph-pill--high' : g[0] === '~' ? ' ph-pill--low' : g[0] === '+' ? ' ph-pill--med' : ' ph-pill--tag';
      return '<span class="ph-pill' + k + '">' + g.replace(/^[!~+]/, '') + '</span>';
    }).join('') + '</div>';
    if (c.date) h += '<div class="ph-bc__m">' + icIn('calsm', 17, 'ph-ic--ink2') + c.date + '</div>';
    h += '<div class="ph-bc__m">' + icIn('peoplesm', 17, 'ph-ic--ink2') + c.who + '</div>';
    if (c.prog != null) h += '<div class="ph-bc__p"><span class="ph-prog"><i style="width:' + c.prog + '%"></i></span><span>' + c.prog + '%</span></div>';
    h += '<div class="ph-bc__f">' + crew(BCREW[c.av[0]], null, null, c.av[2]) + '<span>' + icIn('clip', 17, 'ph-ic--mute') + c.clip + '</span></div>';
    return h + '</div>';
  }
  var ACTIONS = [['assign', 'Assign', 'Add or remove assignees'], ['remind', 'Reminder notification', 'Add when to receive a notification before a reminder is due'],
                 ['due', 'Due date', 'Type any date or time for a deadline'], ['truck', 'Notify courier', 'Tell the courier it’s ready to pick up']];
  function operations() {
    var h = shell('board', outlineBtn(1439, 118, 'Add column'));
    BOARD.forEach(function (col, n) {
      var x = 88 + n * 372, inner = '';
      inner += '<div class="ph-col__h">' + (col[1] ? '<i style="background:' + col[1] + '"></i>' : '<i class="ph-col__pz">' + icIn('pause', 12) + '</i>') +
               '<span class="ph-col__t">' + col[0] + '</span><span class="ph-col__n ph-roll">' + [['4', '5'], ['2', '3'], ['3'], ['2']][n].map(function (v) { return '<b>' + v + '</b>'; }).join('') + '</span></div>';
      inner += '<div class="ph-col__cards">' + (n === 1 ? '<i class="ph-bc__gap"></i>' : '') + col[3].map(boardCard).join('') + '</div>';
      h += div('ph-col ' + col[2], x, 186, 352, n === 3 ? 588 : 900, inner);
    });
    /* task actions, from the ⋯ of #39208's card (story) */
    var m = '<div class="ph-ta__h"><span>Task actions</span>' + icIn('close', 20, 'ph-ic--ink2') + '</div>';
    ACTIONS.forEach(function (a) { m += '<div class="ph-ta__i' + (a[0] === 'truck' ? ' ph-ta__i--go' : '') + '"><i>' + icIn(a[0], 20, 'ph-ic--blue') + '</i><b>' + a[1] + '</b><span>' + a[2] + '</span></div>'; });
    h += div('ph-ta', 330, 300, 316, null, m);
    return h;
  }

  /* ======================================================================= */
  /* Shipping: the orders' list, and one order's tracking */
  var ORDERS = [
    ['ac-miro', 'Fundació Miró', '#39184', '~Low', 'Banner', '16/11/2024', 'ph-pill--on', 'Ongoing'],
    ['sh-pans', 'Pans &amp; Co.', '#39191', '!High', 'Banner', '16/11/2024', 'ph-pill--on', 'Ongoing'],
    [null, 'Brownie', '#39208', '!High', 'Banner', '19/11/2024', 'ph-pill--printed', 'Printed', 'ours'],
    ['ac-circuit', 'Circuit de Catalunya', '#39163', '!High', 'Banner', '15/11/2024', 'ph-pill--done', 'Shipped'],
    ['sh-liceu', 'Liceu', '#39187', '~Low', 'Poster', '15/11/2024', 'ph-pill--done', 'Shipped'],
    ['sh-bezoya', 'Bezoya', '#39153', '~Low', 'Poster', '17/11/2024', 'ph-pill--printed', 'Printed'],
    ['sh-condis', 'Condis', '#39164', '!High', 'Stickers', '18/11/2024', 'ph-pill--q', 'Ordered'],
    ['sh-correos', 'Correos', '#39124', '!High', 'Poster', '19/11/2024', 'ph-pill--q', 'Ordered'],
    ['ac-miro', 'Fundació Miró', '#39213', '~Low', 'Poster', '20/11/2024', 'ph-pill--q', 'Ordered'],
    ['sh-pans', 'Pans &amp; Co.', '#39220', '+Medium', 'Stickers', '20/11/2024', 'ph-pill--q', 'Ordered']
  ];
  function shipping() {
    var h = shell('listv');
    var l = '<div class="ph-lh"><span></span><span>Client</span><span>Order ID</span><span>Priority</span><span>Type</span><span>Delivery</span><span>Status</span><span></span></div>';
    ORDERS.forEach(function (o) {
      var pk = o[3][0] === '!' ? 'ph-pill--high' : o[3][0] === '~' ? 'ph-pill--low' : 'ph-pill--med';
      l += '<div class="ph-lr' + (o[8] ? ' ph-lr--ours' : '') + '"><span class="ph-box"></span>' +
           '<span class="ph-lr__c">' + (o[0] === 'sh-correos' ? '<span class="ph-logo ph-logo--correos"><img src="' + U + o[0] + '.webp" alt=""></span>' : o[0] ? '<img class="ph-im" src="' + U + o[0] + '.webp" alt="">' : '<span class="ph-logo ph-logo--b ph-logo--s">B</span>') + o[1] + '</span>' +
           '<span class="ph-ink">' + o[2] + '</span><span><span class="ph-pill ' + pk + '">' + o[3].slice(1) + '</span></span>' +
           '<span>' + o[4] + '</span><span>' + o[5] + '</span>' +
           '<span class="ph-lr__st' + (o[8] ? ' ph-roll' : '') + '">' + (o[8] ? '<span class="ph-pill ph-pill--q">Ordered</span><span class="ph-pill ph-pill--printed">Printed</span><span class="ph-pill ph-pill--done">Shipped</span>' : '<span class="ph-pill ' + o[6] + '">' + o[7] + '</span>') + '</span>' +
           icIn('kebab', 18, 'ph-ic--mute2') + '</div>';
    });
    h += div('ph-list', 88, 186, 970, 800, l);
    /* the tracking: the selected order's */
    var k = '';
    k += t('ph-mute', 24, 34, 13, 'Order') + t('ph-black', 24, 58, 21, '#39208') + t('ph-mute2', 24, 84, 14, 'Autumn banners · Brownie · 400 x 300 mm');
    k += div('ph-hr', 0, 110, 472, 1);
    k += ic('pin', 36, 141, 22, 'ph-ic--blue') + t('ph-black ph-m', 56, 141, 15, 'Tracking');
    k += div('ph-trk', 24, 178, 424, 6, '<i></i><span class="ph-trk__k">' + icIn('check', 10) + '</span>');
    [['Ordered', '13/11/2024', '12:23', 0], ['Printed', '14/11/2024', '10:45', 1], ['Shipped', '14/11/2024', '17:56', 2]].forEach(function (s, n) {
      var x = [24, 182, 340][n];
      k += '<div class="ph-a ph-trk__s ph-trk__s--' + n + '" style="' + at(x, 198, 108, 60) + '"><b>' + s[0] + '</b><span>' + s[1] + '</span><span>' + s[2] + '</span></div>';
    });
    k += t('ph-black ph-m', 24, 290, 14, 'Updates:');
    k += t('ph-mute ph-up', 24, 318, 11, 'DATE') + t('ph-mute ph-up', 200, 318, 11, 'WHERE') + t('ph-mute ph-up', 360, 318, 11, 'STATUS');
    k += '<div class="ph-a ph-upd" style="' + at(24, 332, 424, null) + '">' +
         '<div class="ph-upd__r ph-upd__r--new"><span>14/11/2024 · 17:56</span><span>Sant Cugat, ES</span><span>Picked up</span></div>' +
         '<div class="ph-upd__r ph-upd__r--pr"><span>14/11/2024 · 10:45</span><span>Sant Cugat, ES</span><span>Printed</span></div>' +
         '<div class="ph-upd__r"><span>13/11/2024 · 12:23</span><span>Accounts</span><span>Quote accepted</span></div></div>';
    h += card('ph-trkc', 1084, 186, 472, 520, k);
    /* the courier */
    var c = t('ph-black ph-m', 24, 34, 15, 'Courier') + ic('truck', 448, 34, 22, 'ph-ic--ink2');
    c += t('ph-ink', 24, 70, 14, 'Pick-up') + t('ph-mute', 160, 70, 14, '14/11/2024 · 17:30 – 18:30');
    c += t('ph-ink', 24, 98, 14, 'From') + t('ph-mute', 160, 98, 14, 'Sant Cugat, ES');
    c += t('ph-ink', 24, 126, 14, 'To') + t('ph-mute', 160, 126, 14, 'Brownie · Barcelona, ES');
    c += t('ph-ink', 24, 154, 14, 'Tracking') + t('ph-ink ph-m', 160, 154, 14, 'SEUR 0912 8873 4410');
    h += card('ph-courc', 1084, 730, 472, 184, c);
    return h;
  }

  /* ======================================================================= */
  /* The Overview (the rail's Home): the page every team meets on -- the shop's orders by stage, what waits for
     pre-press, the stations now, today's pick-ups, the week's insights. The story's ending: Shipping shrinks into its
     tile here, and #39208 hops into Orders' Shipped column (story.js). Laid out to fit what stays visible of the
     page at 1280 x 720 (to y 820). Counts and figures are placeholders, in the product's own style */
  var STAGES = [
    ['Quote', [['sh-pans', 'Pans &amp; Co.', '#39220'], ['ac-miro', 'Fundació Miró', '#39213'], ['sh-bezoya', 'Bezoya', '#39231']]],
    ['Paid', [['sh-condis', 'Condis', '#39164'], ['sh-correos', 'Correos', '#39124']]],
    ['Pre-press', [['sh-liceu', 'Liceu', '#39226'], ['ac-circuit', 'Circuit de Catalunya', '#39229']]],
    ['Production', [['ac-miro', 'Fundació Miró', '#39184'], ['sh-pans', 'Pans &amp; Co.', '#39191'], ['sh-bezoya', 'Bezoya', '#39153']]],
    ['Shipped', [['ours', 'Brownie', '#39208'], ['ac-circuit', 'Circuit de Catalunya', '#39163'], ['sh-liceu', 'Liceu', '#39187']]]];
  function logo(src, cls) {
    return src === 'ours' ? '<span class="ph-logo ph-logo--b ph-logo--xs ' + (cls || '') + '">B</span>'
         : src === 'sh-correos' ? '<span class="ph-logo ph-logo--correos ph-logo--xs"><img src="' + U + src + '.webp" alt=""></span>'
         : '<img class="ph-im ph-ov__lg" src="' + U + src + '.webp" alt="">';
  }
  function overview() {
    var h = t('ph-black ph-m', 88, 143, 22, 'Overview') + t('ph-faint', 202, 144, 16, 'Thursday, 14 Nov');
    h += outlineBtn(1366, 190, 'Customize dashboard');
    /* orders, by stage: #39208's chip waits at the top of Shipped (story: it lands), its count rolls */
    var o = t('ph-black ph-m', 24, 30, 18, 'Orders') + t('ph-faint', 92, 30, 15, '(13)');
    STAGES.forEach(function (st, n) {
      var x = 24 + n * 286, ours = n === 4;
      o += '<div class="ph-a ph-ov__st" style="' + at(x, 56, 270, 30) + '"><span>' + st[0] + '</span>' +
           (ours ? '<span class="ph-roll ph-ov__n"><b>2</b><b>3</b></span>' : '<b class="ph-ov__n">' + st[1].length + '</b>') + '</div>';
      if (n) o += div('ph-ov__vr', x - 9, 60, 1, 140);
      st[1].forEach(function (c, k) {
        o += '<div class="ph-a ph-ov__chip' + (c[0] === 'ours' ? ' ph-ov__chip--ours' : ours ? ' ph-ov__chip--below' : '') + '" style="' + at(x, 94 + k * 38, 262, 32) + '">' + logo(c[0]) + '<b>' + c[2] + '</b><span>' + c[1] + '</span></div>';
      });
    });
    h += card('ph-ov', 88, 186, 1468, 214, o);
    /* pre-press: what waits to be approved */
    var p = t('ph-black ph-m', 24, 30, 18, 'Pre-press') + t('ph-faint', 118, 30, 15, 'To approve (3)');
    [['pr-j3', 'Liceu_floor_v2.pdf', 'Liceu · #39226'], ['pr-j6', 'Circuit_cards_print.pdf', 'Circuit de Catalunya · #39229'], ['pr-j10', 'Condis_stickers_FINAL.pdf', 'Condis · #39164']].forEach(function (r, n) {
      var cy = 82 + n * 62;
      if (n) p += div('ph-hr', 24, cy - 31, 424, 1);
      p += img(U + r[0] + '.webp', 24, cy - 22, 44, 44, 'ph-ov__art') + t('ph-ink', 82, cy - 9, 15, r[1]) + t('ph-mute', 82, cy + 11, 13, r[2]);
      p += div('ph-btn ph-btn--s ph-ov__go', 380, cy - 13, 68, 26, 'Approve');
    });
    h += card('', 88, 418, 472, 281, p);
    /* production: the stations, now -- Printer 2's ink warning names the job it's running */
    var d = t('ph-black ph-m', 24, 30, 18, 'Production') + t('ph-faint', 128, 30, 15, 'Now');
    [['Printer 1', 'pr-printer', 'Printing', '#39184 Fundació Miró'], ['Printer 2', 'pr-printer', 'Printing', '#39191 Pans &amp; Co.', 1], ['Printer 3', 'pr-printer', 'Idle', ''], ['Cutter 1', 'pr-cutter', 'Cutting', '#39153 Bezoya']].forEach(function (r, n) {
      var cy = 78 + n * 50;
      if (n) d += div('ph-hr', 24, cy - 25, 424, 1);
      d += div('ph-wk__im', 24, cy - 16, 50, 32, img(U + r[1] + '.webp', 0, 0, 50, 32, '', 'object-fit:contain')) + t('ph-ink', 86, cy - 8, 14, r[0]);
      d += '<span class="ph-t ph-dev' + (r[2] === 'Idle' ? ' is-idle' : '') + '" style="left:86px;top:' + px(cy + 2) + ';font-size:13px;line-height:16px"><i></i>' + r[2] + '</span>';
      if (r[3]) d += tr('ph-ink2', 448, cy - 8, 14, r[3], 472);
      if (r[4]) d += '<span class="ph-t ph-ov__warn" style="right:24px;top:' + px(cy + 3) + ';font-size:12px;line-height:16px">' + icIn('warn', 14, 'ph-ic--warn2') + 'Cyan 12%</span>';
    });
    h += card('', 586, 418, 472, 281, d);
    /* shipping, today: the courier's pick-ups, #39208's among them (the order rests here once Shipping lands) */
    var s = t('ph-black ph-m', 24, 30, 18, 'Shipping') + t('ph-faint', 112, 30, 15, 'Today') + ic('truck', 448, 30, 22, 'ph-ic--ink2');
    s += t('ph-mute', 24, 62, 14, 'SEUR · pick-up 17:30 – 18:30');
    [['ours', 'Brownie', '#39208', 'Picked up', 1], ['ac-circuit', 'Circuit de Catalunya', '#39163', 'Picked up', 1], ['sh-liceu', 'Liceu', '#39187', 'Ready', 0]].forEach(function (r, n) {
      s += '<div class="ph-a ph-ov__row' + (r[0] === 'ours' ? ' ph-ov__ours' : '') + '" style="' + at(16, 84 + n * 58, 440, 50) + '">' + logo(r[0]) +
           '<b>' + r[2] + '</b><span>' + r[1] + '</span><em class="' + (r[4] ? 'is-ok' : '') + '">' + (r[4] ? icIn('check', 13) : '') + r[3] + '</em></div>';
    });
    h += card('ph-ov__ship', 1084, 418, 472, 281, s);
    /* insights: the week -- once #39208 is shipped, what one order moves rolls up: on time (14 of 15 shipped on time, now
       15 of 16) and orders shipped (15, now 16; 14 last week); the week's capacity and ink don't move */
    var k = '';
    function up(a, b, n) { return b ? '<span class="ph-roll ph-ov__k ph-ov__k' + n + '"><b>' + a + '</b><b>' + b + '</b></span>' : a; }
    [['On time', 'this week', '93%', '', '94%'], ['Capacity booked', 'this week', '75%', ''], ['Orders shipped', 'this week', '15', '+7%', '16', '+14%'], ['Ink per m²', 'vs last week', '−8%', '']].forEach(function (r, n) {
      var x = 24 + n * 367;
      if (n) k += div('ph-ov__vr', x - 18, 18, 1, 60);
      k += t('ph-mute', x, 28, 14, r[0] + ' · ' + r[1]) + t('ph-black ph-ov__kpi', x, 62, 30, up(r[2], r[4], n ? 2 : 1));   /* on time first, then orders shipped */
      if (r[3]) k += '<span class="ph-a ph-pill ph-ov__up" style="' + at(x + 52, 50, null, 24) + '">' + icIn('arrowup', 12) + up(r[3], r[5], 2) + '</span>';
    });
    h += card('', 88, 717, 1468, 96, k);
    return h;
  }

  var BUILD = [accounts, prepress, production, operations, shipping, overview];
  var RAIL = ['notes', 'hex', 'devices', 'people', 'list', 'home'];   /* each team's rail item, in the hub (the Overview is Home) */
  var RAIL_Y = { notes: 318, hex: 485, devices: 538, people: 643, list: 432, home: 212, bell: 371 };   /* their centres (x 39); the messages icon is at 1429, 56 */
  function build(i, mode) {
    var s = document.createElement('section');
    PANE = mode === 'pane';
    s.className = 'ph-scr ph-scr--' + TEAMS[i] + (PANE ? ' ph-pane' : '');
    s.innerHTML = BUILD[i]();
    PANE = false;
    return s;
  }
  /* the old PrintOS: Print Beat, one press's page and nothing else (the story's opening, in Safari). Marta's
     reference (5 Dec), every position read from it at x 0.8, its content the story's: Printer 2, the order's
     vinyl loaded, today's status, the inks (cyan about to warn, story.js: pb-low). No job anywhere: the press
     is all it knows. Its parts carry classes for the transformation (story-scene.js): pb-top, pb-sub, pb-rail,
     pb-body, and the HP mark (pb-hp) that travels to the hub's */
  var HPW = '<svg class="ph-a ph-hp pb-hp" viewBox="0 0 100 100" style="' + at(14, 8, 34, 34) + '" aria-hidden="true"><g transform="matrix(1.25,0,0,-1.25,-67.822513,702.43127)"><g transform="matrix(1.5180439,0,0,1.5180439,-28.149474,-249.71011)"><g transform="translate(106.93201,508.32201)"><path d="m 0,0 c 0,14.524 -11.773,26.297 -26.297,26.297 -0.396,0 -0.79,-0.01 -1.182,-0.028 l -5.379,-14.784 4.685,0 c 2.787,0 4.289,-2.146 3.335,-4.767 l -6.635,-18.234 -5.571,10e-4 7.12,19.544 -4.189,0 -7.12,-19.544 -5.573,0 8.372,23 10e-4,0 5.036,13.841 C -44.471,22.228 -52.594,12.063 -52.594,0 c 0,-12.421 8.613,-22.83 20.192,-25.583 l 4.88,13.411 0.004,0 8.609,23.657 10.261,0 c 2.79,0 4.291,-2.146 3.337,-4.767 l -5.83,-16.015 c -0.444,-1.22 -1.869,-2.218 -3.167,-2.218 l -7.396,0 -5.374,-14.77 c 0.259,-0.007 0.52,-0.012 0.781,-0.012 C -11.773,-26.297 0,-14.523 0,0"/></g><g transform="translate(96.546997,516.36501)"><path d="m 0,0 -4.187,0 -5.864,-16.089 4.187,0 L 0,0"/></g></g></g></svg>';
  var PBI = {   /* Print Beat's own line icons, on the same 24 grid */
    gauge: '<path d="M3.4 17.2a8.8 8.8 0 1 1 17.2 0"/><path d="M12 16l4.6-5"/><circle cx="12" cy="16.2" r="1.5" class="f"/><path d="M6.6 6.4l1.2 1.2M17.4 6.4l-1.2 1.2M12 3.6v1.8"/>',
    bars: '<path d="M3.5 20.5h17M6.4 20.5v-6.6M9.8 20.5V7.8M13.2 20.5V11M16.6 20.5V5.4"/>',
    easel: '<rect x="3.2" y="3.4" width="17.6" height="12.2" rx=".8"/><path d="M6.6 12.4l3.4-3.6 2.8 2.4 4.4-4.8M12 15.6v2.8M8 21.2l4-2.8 4 2.8"/>',
    stack: '<path d="M3.4 14.6l8.6 3.8 8.6-3.8M3.4 17.8l8.6 3.8 8.6-3.8"/><circle cx="12" cy="8.2" r="4.8"/><path d="M9.8 8.3l1.6 1.6 2.9-3.1"/>',
    gears: '<circle cx="9" cy="9" r="2.6"/><path d="M9 2.8v2M9 13.2v2M2.8 9h2M13.2 9h2M4.6 4.6L6 6M12 12l1.4 1.4M4.6 13.4L6 12M12 6l1.4-1.4"/><circle cx="16.6" cy="16.6" r="2"/><path d="M16.6 12.4v1.4M16.6 19.4v1.4M12.4 16.6h1.4M19.4 16.6h1.4M13.6 13.6l1 1M18.6 18.6l1 1M13.6 19.6l1-1M18.6 14.6l1-1"/>',
    store: '<path d="M3.6 9.4L5 4h14l1.4 5.4"/><path d="M3.6 9.4a2.8 2.8 0 0 0 5.6 0 2.8 2.8 0 0 0 5.6 0 2.8 2.8 0 0 0 5.6 0"/><path d="M5 11.8V20h14v-8.2M9.6 20v-4.6h4.8V20"/>',
    moon: '<path d="M15.6 15.4A6.4 6.4 0 0 1 8.6 5.2a6.6 6.6 0 1 0 7 10.2z"/>',
    ext: '<path d="M13.4 3.6h7v7M20.4 3.6l-9 9"/><path d="M17.6 13.6v6.8H3.6V6.4h6.8"/>',
    info: '<circle cx="12" cy="12" r="9.6"/><path d="M12 10.8v6"/><circle cx="12" cy="7.6" r="1.1" class="f"/>',
    dl: '<path d="M12 3.4v12M7 10.6l5 5 5-5M4 15.4v4.8h16v-4.8"/>',
    smile: '<path d="M4.4 4.6h15.2v11.6H13l-4.4 3.6v-3.6H4.4z" class="f"/><path d="M9 9.2v.4M15 9.2v.4M9 12.2a3.6 3.6 0 0 0 6 0" class="w"/>'
  };
  function pbIc(name, cx, cy, s, cls) { return '<svg class="ph-a ph-ic ' + (cls || '') + '" viewBox="0 0 24 24" style="' + at(cx - s / 2, cy - s / 2, s, s) + '" aria-hidden="true">' + PBI[name] + '</svg>'; }
  function pbIn(name, s, cls) { return '<svg class="ph-ic ph-ic--in ' + (cls || '') + '" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true">' + PBI[name] + '</svg>'; }
  var PBWARN = '<svg class="pb-warn" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6L23 21.4H1z"/><path d="M12 9.4v6.2M12 17.8v.6"/></svg>';
  /* a card: the grey title band over its body (warn: the yellow top it gets when something on it warns) */
  function pbCard(cls, x, y, w, h, title, inner) {
    return div('pb-card ' + (cls || ''), x, y, w, h, '<div class="pb-card__h">' + title + '</div>' + inner);
  }
  /* the inks: [label, colour, level before, level once cyan warns] */
  var INKS = [['C', '#249ED1', 16, 12], ['M', '#ED0973', 55], ['Y', '#FFD100', 35], ['K', '#231F20', 31], ['LC', '#90D7EC', 30], ['LM', '#F9C5DB', 46], ['OP', '#C9CDD2', 69]];
  /* the printheads: the two colours each carries, and whether it warns */
  var HEADS = [['#249ED1', '#90D7EC'], ['#ED0973', '#F9C5DB', 1], ['#231F20', '#FFD100'], ['#C9CDD2', '#C9CDD2'], ['#249ED1', '#ED0973'], ['#FFD100', '#231F20']];
  function buildOld() {
    var s = document.createElement('section');
    s.className = 'ph-scr ph-old';
    /* the page: the press, its substrate, its day, its supplies */
    var b = '';
    b += ic('left', 104, 168, 28, 'pb-ic--blue') + img(U + 'pr-printer.webp', 124, 121, 140, 88, 'pb-photo') + '<span class="ph-a pb-pwarn" style="' + at(246, 124, 22, 20) + '">' + PBWARN + '</span>';
    b += t('pb-name', 290, 151, 19, '<b>Printer 2</b>&nbsp; HP Latex 800W') + t('pb-ink', 290, 180, 15.5, 'Printing');
    b += div('pb-vr', 505, 138, 1, 64) + t('pb-ink', 527, 160, 15, '<span class="pb-l">Site:</span> Sant Cugat');
    b += tr('pb-ink', 1576, 160, 15, '<span class="pb-l">Printed today:</span> 6/120 m²') + tr('pb-ink', 1576, 185, 15, '<span class="pb-l">Last update:</span> 2 minutes ago');
    /* loaded substrates: the order's own vinyl */
    var c = div('pb-roll', 31, 76, 44, 44, '<i>1</i>') + t('pb-ink pb-sb', 107, 98, 18, 'Generic Self-Adhesive Vinyl');
    c += t('pb-l', 33, 144, 14, 'Width') + t('pb-ink', 33, 165, 15, '1,625.6 mm') + div('pb-hr', 0, 196, 476, 1);
    c += t('pb-ink', 12, 222, 14.5, 'Deploy and backup') + t('pb-ink', 12, 240, 14.5, 'substrates installed');
    c += div('pb-obtn', 257, 207, 202, 46, 'Configuration Center' + pbIn('ext', 20));
    b += pbCard('', 96, 222, 476, 278, 'Loaded substrates', c);
    /* today's status: ready overnight, printing since the morning */
    var HX = 78.2, d = '';
    d += t('pb-ink', 12, 72, 15, 'Status distribution Nov 14, 2024 12:00 AM - 7:28 AM') + t('pb-l', 12, 104, 15, 'Select relevant time to zoom in and report');
    d += pbIc('dl', 929, 74, 26, 'pb-ic--blue') + pbIc('info', 935, 26, 24, 'pb-ic--blue');
    var NOWH = 7.47;   /* 7:28: ready overnight, optimizing, printing since 6:33 */
    d += div('pb-sbar', 38, 152, Math.round(NOWH * HX), 30, '<i class="pb-s--ready" style="width:' + (6.4 / NOWH * 100).toFixed(2) + '%"></i><i class="pb-s--opt" style="width:' + (.15 / NOWH * 100).toFixed(2) + '%"></i><i class="pb-s--print"></i>');
    for (var k = 0; k <= 3; k++) d += t('pb-ink', 38 + k * 2 * HX - 2, 204, 14, '0'.slice(k > 4 ? 1 : 0) + (2 * k) + ':00');
    d += '<div class="ph-a pb-leg" style="' + at(0, 236, 962, 22) + '">' + [['dis', 'DISCONNECTED (0%)'], ['err', 'ERROR (0%)'], ['opt', 'OPTIMIZING (2%)'], ['print', 'PRINTING (12%)'], ['ready', 'READY (86%)']]
      .map(function (l) { return '<span class="pb-leg--' + l[0] + '"><i></i>' + l[1] + '</span>'; }).join('') + '</div>';
    b += pbCard('', 595, 222, 962, 278, 'Status Distribution', d);
    /* the inks: cyan low once the press warns (pb-low) */
    var n = t('pb-ink pb-sb', 21, 74, 15, 'Estimated Ink Levels');
    INKS.forEach(function (ink, i) {
      var x = 22 + i * 48, cy = i ? '' : ' pb-cy';
      n += '<span class="ph-a pb-inkl' + cy + '" style="' + at(x - 6, 106, 48, 20) + '"><span class="pb-inkw">' + PBWARN + '</span><b style="background:' + ink[1] + (ink[0] === 'K' ? ';color:#fff' : '') + '">' + ink[0] + '</b></span>';
      n += '<div class="ph-a pb-cart' + cy + '" style="' + at(x, 130, 36, 94) + '--c:' + ink[1] + ';--l:' + ink[2] + '%;--l2:' + (ink[3] || ink[2]) + '%"><i></i></div>';
      n += '<span class="ph-a pb-pct' + cy + '" style="' + at(x - 6, 232, 48, 18) + '"><span>' + ink[2] + '%</span><span>' + (ink[3] || ink[2]) + '%</span></span>';
    });
    b += pbCard('pb-card--ink', 96, 520, 486, 280, 'Inks', n);
    /* the printheads */
    var p = '';
    HEADS.forEach(function (hd, i) {
      var x = 83 + i * 53;
      p += '<span class="ph-a pb-inkl" style="' + at(x - 6, 106, 50, 20) + '">' + (hd[2] ? '<span class="pb-inkw is-on">' + PBWARN + '</span>' : '') + '<b class="pb-hn">' + (i + 1) + '</b></span>';
      p += div('pb-head' + (hd[2] ? ' is-warn' : ''), x, 130, 37, 98, '<i style="background:' + hd[0] + '"></i><i style="background:' + hd[1] + '"></i>');
    });
    b += pbCard('pb-card--warn', 596, 520, 468, 280, 'Printheads', p);
    /* other supplies */
    var o = div('pb-thumb', 16, 70, 64, 54, '<i></i>') + '<span class="ph-a pb-inkw is-on" style="' + at(86, 88, 20, 18) + '">' + PBWARN + '</span>';
    o += t('pb-ink pb-sb', 112, 97, 15, 'Maintenance cartridge') + t('pb-l', 86, 122, 14, 'Remaining capacity:&nbsp; <b class="pb-ink">8%</b>');
    o += div('pb-hr', 16, 168, 437, 1) + div('pb-thumb pb-thumb--roll', 16, 192, 64, 54, '<i></i>');
    o += t('pb-ink pb-sb', 86, 212, 15, 'Printhead cleaning roll') + t('pb-l', 86, 236, 14, 'Remaining capacity:&nbsp; <b class="pb-ink">62%</b>');
    b += pbCard('', 1088, 520, 469, 280, 'Other supplies', o);
    /* the page under the bars: its boxes (pb-head, the cards) are what the pum's reflow carries into the hub's
       widgets (story.js), the bars stay, under the hub's */
    s.innerHTML = '<div class="ph-a pb-body" style="' + at(0, 0, 1600, 1012) + '">' + b + '</div>' + oldBars(true);
    return s;
  }
  /* Print Beat's bars and rail. The hub's shell carries a copy of them (without the HP mark, the shell's own travels) and
     the pum turns that copy into the hub's: its items slide out sideways (pb-lft, pb-rgt) as the hub's come in, the
     avatar travels to its new place, the rail slides out as the hub's slides in (story-scene.js) */
  function oldBars(mark) {
    /* the top bar: PrintOS, the light/dark toggle, the store, notifications, help, who's signed in */
    var h = '<div class="ph-a pb-top" style="' + at(0, 0, 1600, 51) + '">' + t('pb-brand pb-lft', 62, 26, 17, 'PrintOS');
    h += div('pb-tog pb-rgt', 1170, 15, 44, 22, pbIn('moon', 14, 'pb-tog__m') + '<i></i>');
    h += pbIc('store', 1254, 26, 24, 'pb-ic pb-rgt') + ic('bell', 1304, 26, 24, 'pb-ic pb-rgt') + div('pb-bellb pb-rgt', 1309, 8, 17, 17, '1') + ic('help', 1355, 26, 24, 'pb-ic pb-rgt');
    h += tr('pb-ink pb-rgt', 1542, 19, 15, 'Sant Cugat Print') + tr('pb-ink pb-rgt', 1542, 37, 11.5, 'Large Format');
    h += div('ph-co pb-me', 1555, 9, 35, 35, 'SC') + '</div>' + (mark ? HPW : '');   /* the shop, a badge in its colour (the same in the new PrintOS) */
    /* the app's bar, the rail */
    h += '<div class="ph-a pb-sub" style="' + at(0, 51, 1600, 34) + '">' + ic('menu', 27, 17, 22, 'pb-ic pb-lft') + t('pb-ink pb-lft', 68, 17, 15.5, 'Print Beat') + '</div>';
    h += '<div class="ph-a pb-rail" style="' + at(0, 85, 59, 927) + '">' + div('pb-rail__on', 0, 5, 59, 46);
    [['gauge', 28, 'pb-ic--on'], ['bars', 78], ['easel', 128], ['stack', 179], ['gears', 229]].forEach(function (r) { h += pbIc(r[0], 29, r[1], 26, 'pb-ic ' + (r[2] || '')); });
    return h + '</div>';
  }
  /* the hub's one top bar and rail, over its panes; under them, the copy of Print Beat's that the pum turns into them */
  function buildShell() {
    var s = document.createElement('section');
    s.className = 'ph-scr ph-shell';
    s.innerHTML = '<div class="ph-a ph-pbw ph-old pb-low" style="' + at(0, 0, 1600, 1012) + '">' + oldBars(false) + '</div>' + chrome();
    return s;
  }
  return { build: build, buildShell: buildShell, buildOld: buildOld, CL_SLOTS: CL_SLOTS, TEAMS: TEAMS, RAIL: RAIL, RAIL_Y: RAIL_Y, ty: ty, hm: hm, COL: COL, OURS: OURS, NOW: NOW };
})();
