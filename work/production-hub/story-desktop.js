/* HP PrintOS Production Hub -- the scroll story's opening: the desktop.
 *
 * The old PrintOS ran the printing; the rest of every order lived outside it.
 * So the problem is a desktop crowded with the windows where that rest lives,
 * over the Safari window (story-browser.js) with the old print app in it:
 *
 *   sheet   a spreadsheet, Quotes 2023.xlsx        #39208: Quote sent
 *   mail    the inbox                               #39208: Paid
 *   finder  the Brownie folder of print files       #39208: three versions
 *   chat    a team chat, # prepress                 #39208: waiting for approval
 *   print   the print dialog                        #39208: low on ink
 *
 * Drawn in HTML as macOS (Sequoia, light) draws them; the spreadsheet and the
 * chat are recognisable but carry no product's marks. Each is designed at a
 * 1440 stage and scaled with the Safari window.
 *
 * PHDesktop.create(host) -> { layout(W, H, win) -> { grid }, set(st) }
 *   st: { open[5] 0..1, order[5] (back to front), key, sel[5], spread 0..1,
 *         pum 0..1, labels[6] 0..1, behind }
 * Each window has three places: at rest (the clutter), its Mission Control
 * cell (spread), and Safari's content centre (pum, into the one window).
 */
window.PHDesktop = (function () {
  'use strict';

  var U = '/assets/story-ph/ui/', BASE = 1354;   /* the Safari window's width at a 1440 stage: the windows' design scale */
  var LABELS = [['Quotes 2023.xlsx', 'Quote sent'], ['Inbox', 'Paid'], ['Brownie', 'Three versions'], ['# prepress', 'Waiting for approval'],
                ['Print', 'Low on ink'], ['PrintOS', 'Unscheduled']];

  var G = {
    back: '<path d="M14.6 5.6L8.2 12l6.4 6.4"/>', fwd: '<path d="M9.4 5.6l6.4 6.4-6.4 6.4"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4"/>',
    list: '<path d="M8.5 6.5h11.5M8.5 12h11.5M8.5 17.5h11.5"/><circle cx="4.6" cy="6.5" r="1" class="f"/><circle cx="4.6" cy="12" r="1" class="f"/><circle cx="4.6" cy="17.5" r="1" class="f"/>',
    share: '<path d="M12 3.4v11.2M8.2 7.2L12 3.4l3.8 3.8"/><path d="M8.6 10.4H6.4v9.8h11.2v-9.8h-2.2"/>',
    tag: '<path d="M3.6 12.4V4.2h8.2l8.6 8.6-8.2 8.2z"/><circle cx="7.8" cy="8.4" r="1.4"/>',
    search: '<circle cx="10.4" cy="10.4" r="6.4"/><path d="M15.2 15.2l5.4 5.4"/>',
    compose: '<path d="M18.6 13.2v5.6a1.6 1.6 0 0 1-1.6 1.6H5.2a1.6 1.6 0 0 1-1.6-1.6V7a1.6 1.6 0 0 1 1.6-1.6h5.6"/><path d="M16.6 3.6l3.8 3.8-8.6 8.6H8v-3.8z"/>',
    archive: '<rect x="3.4" y="4.4" width="17.2" height="4.6" rx="1"/><path d="M5 9v9.4a1.6 1.6 0 0 0 1.6 1.6h10.8a1.6 1.6 0 0 0 1.6-1.6V9M10 12.6h4"/>',
    trash: '<path d="M4.4 6.6h15.2M9.4 6.6V4.4h5.2v2.2M6.4 6.6l.9 13a1.6 1.6 0 0 0 1.6 1.4h6.2a1.6 1.6 0 0 0 1.6-1.4l.9-13"/>',
    reply: '<path d="M9.6 6.2L4 11.6l5.6 5.4"/><path d="M4.4 11.6h9.4a6.2 6.2 0 0 1 6.2 6.2v.6"/>',
    flag: '<path d="M5.6 21V4.2M5.6 4.6c4.4-2 7.4 2.4 12.4.4v8.6c-5 2-8-2.4-12.4-.4"/>',
    sidebar: '<rect x="2.6" y="4.6" width="18.8" height="14.8" rx="3"/><path d="M8.6 4.6v14.8"/>',
    warn: '<path d="M12 3.4L22 20.4H2z" class="f"/><path d="M12 9.6v5.2M12 17.4v.3" class="w"/>',
    chevd: '<path d="M7 9.8l5 5 5-5"/>',
    updown: '<path d="M8 9.6l4-4 4 4M8 14.4l4 4 4-4"/>',
    undo: '<path d="M8.6 5.2L4 9.8l4.6 4.6"/><path d="M4.4 9.8h10a5.6 5.6 0 0 1 0 11.2H11"/>',
    bold: '<path d="M7 4.6h6a3.6 3.6 0 0 1 0 7.2H7zM7 11.8h7a3.8 3.8 0 0 1 0 7.6H7z"/>',
    sum: '<path d="M17.4 5H6.6l6 7-6 7h10.8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', at: '<circle cx="12" cy="12" r="3.6"/><path d="M15.6 8.4v5a2.4 2.4 0 0 0 4.8 0V12a8.4 8.4 0 1 0-3.4 6.8"/>',
    paper: '<path d="M7.6 3.6h6.6l4.2 4.2v12.6H7.6z"/><path d="M14.2 3.6v4.2h4.2"/>'
  };
  function g(name, cls) { return '<svg class="d-g ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + G[name] + '</svg>'; }
  function lights() { return '<span class="d-lights"><i></i><i></i><i></i></span>'; }
  function face(src) { return '<span class="d-face"><img src="' + U + src + '.webp" alt=""></span>'; }

  /* --- the spreadsheet ---------------------------------------------------- */
  var ROWS = [['#39163', 'Circuit de Catalunya', 'Banner 200 × 100', '6', '1.380 €', '06/11', 'Accepted'],
              ['#39184', 'Fundació Miró', 'Banner 120 × 80', '4', '920 €', '08/11', 'Accepted'],
              ['#39187', 'Liceu', 'Poster A1', '50', '640 €', '09/11', 'Accepted'],
              ['#39191', 'Pans & Co.', 'Banner 150 × 50', '12', '1.150 €', '10/11', 'Accepted'],
              ['#39208', 'Brownie', 'Banner 400 × 300', '10', '2.180 €', '13/11', 'Quote sent'],
              ['#39213', 'Fundació Miró', 'Poster 70 × 100', '30', '510 €', '13/11', 'Quote sent'],
              ['#39220', 'Pans & Co.', 'Stickers', '500', '340 €', '14/11', 'Draft'],
              ['#39224', 'Condis', 'Stickers', '1000', '420 €', '14/11', 'Draft']];
  function sheet() {
    var cols = ['A', 'B', 'C', 'D', 'E', 'F', 'G'], head = ['Order', 'Client', 'Item', 'Qty', 'Total', 'Sent', 'Status'];
    var h = '<div class="d-title">' + lights() + '<b>Quotes 2023.xlsx</b></div>';
    h += '<div class="d-sh__tools">' + g('undo') + '<i class="d-sep"></i>' + g('bold') + '<span class="d-sh__font">Body 12 ' + g('chevd') + '</span><i class="d-sep"></i>' + g('sum') + g('plus') + '</div>';
    h += '<div class="d-sh__fx"><span class="d-sh__ref">G6</span><i>fx</i><span>Quote sent</span></div>';
    h += '<table class="d-sh__t"><tr><th></th>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>';
    h += '<tr class="d-sh__h"><td>1</td>' + head.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
    ROWS.forEach(function (r, n) {
      h += '<tr' + (r[0] === '#39208' ? ' class="d-sh__ours"' : '') + '><td>' + (n + 2) + '</td>' + r.map(function (c, k) {
        return '<td class="' + (k === 3 || k === 4 ? 'd-r' : '') + (k === 6 && r[0] === '#39208' ? ' d-sh__cell' : '') + '">' + c.replace('&', '&amp;') + '</td>';
      }).join('') + '</tr>';
    });
    for (var n = ROWS.length + 2; n < 13; n++) h += '<tr><td>' + n + '</td>' + cols.map(function () { return '<td></td>'; }).join('') + '</tr>';
    return h + '</table>';
  }

  /* --- Mail: the inbox -------------------------------------------------------- */
  var MAILS = [['Laia Ferrer', 'LF', '09:41', 'Payment received for order #39208', 'Hi! We’ve just paid the invoice for the autumn banners. Can you confirm…', 1],
               ['Condis', 'C', 'Yesterday', 'Re: Stickers proof', 'The colours look great, but could the logo be a little…', 0],
               ['Correos', 'C', 'Yesterday', 'Pick-up confirmed', 'Your pick-up is booked for Thursday between 17:00 and…', 0],
               ['Fundació Miró', 'FM', 'Monday', 'Banner sizes for the exhibition', 'Attached are the final sizes for the three banners in…', 0]];
  function mail() {
    var h = '<div class="d-bar">' + lights() + g('sidebar', 'd-bar__sb') + '<span class="d-bar__t"><b>Inbox</b><small>4 messages, 1 unread</small></span>' +
            '<span class="d-bar__r">' + g('compose') + g('archive') + g('trash') + g('reply') + g('flag') + g('search') + '</span></div>';
    h += '<div class="d-ml"><div class="d-ml__list">' + MAILS.map(function (m, n) {
      return '<div class="d-ml__i' + (n === 0 ? ' d-ml__ours' : '') + '">' + (m[5] ? '<i class="d-ml__dot"></i>' : '') +
        '<p class="d-ml__f"><b>' + m[0] + '</b><span>' + m[2] + '</span></p><p class="d-ml__s">' + m[3] + '</p><p class="d-ml__p">' + m[4] + '</p></div>';
    }).join('') + '</div>';
    h += '<div class="d-ml__msg"><div class="d-ml__hd"><span class="d-ini">LF</span><p><b>Laia Ferrer</b><span>To: Accounts</span></p><time>09:41</time></div>' +
         '<p class="d-ml__subj">Payment received for order #39208</p>' +
         '<p>Hi!</p><p>We’ve just paid the invoice for the autumn banners, order #39208. Can you confirm they’re on their way?</p><p>Thanks,<br>Laia · Brownie</p></div></div>';
    return h;
  }

  /* --- Finder: the Brownie folder ----------------------------------------------- */
  var FILES = [['Brownie_Autumn.pdf', 0], ['Brownie_Autumn_v2.pdf', 0], ['Brownie_Autumn_v3.pdf', 0], ['Brownie_Autumn_FINAL.pdf', 1], ['Brownie_Autumn_FINAL_2.pdf', 1], ['Quote_39208.pdf', 0, 'doc']];
  function finder() {
    var h = '<div class="d-fd"><div class="d-fd__side">' + lights() +
      '<p class="d-fd__h">Favourites</p>' + ['AirDrop', 'Recents', 'Applications', 'Desktop', 'Documents', 'Downloads'].map(function (s) { return '<p class="d-fd__it">' + s + '</p>'; }).join('') +
      '<p class="d-fd__h">Locations</p><p class="d-fd__it is-on">Jobs</p><p class="d-fd__it">Network</p></div>';
    h += '<div class="d-fd__main"><div class="d-bar d-bar--in">' + g('back') + g('fwd', 'is-off') + '<span class="d-bar__t"><b>Brownie</b></span>' +
      '<span class="d-bar__r"><span class="d-seg">' + g('grid', 'is-on') + g('list') + '</span>' + g('share') + g('tag') + g('search') + '</span></div>';
    h += '<div class="d-fd__grid">' + FILES.map(function (f) {
      return '<div class="d-fd__f' + (f[1] ? ' d-fd__ours' : '') + '"><span class="d-fd__th">' +
        (f[2] ? '<span class="d-doc">' + g('paper') + '</span>' : '<span class="d-pdf"><img src="' + U + 'pp-bulb.webp" alt=""></span>') +
        '</span><span class="d-fd__n">' + f[0].replace(/_/g, '_<wbr>') + '</span></div>';
    }).join('') + '</div><p class="d-fd__path">Jobs ▸ 2023 ▸ Brownie</p></div></div>';
    return h;
  }

  /* --- the team chat: # prepress -------------------------------------------------- */
  function chat() {
    var h = '<div class="d-ch"><div class="d-ch__side">' + lights() + '<p class="d-ch__ws">Print shop ' + g('chevd') + '</p>' +
      '<p class="d-ch__h">Channels</p>' + ['general', 'prepress', 'production', 'shipping'].map(function (c) { return '<p class="d-ch__it' + (c === 'prepress' ? ' is-on' : '') + '"># ' + c + '</p>'; }).join('') +
      '<p class="d-ch__h">Direct messages</p><p class="d-ch__it">Laia Ferrer</p><p class="d-ch__it">Marc Puig</p></div>';
    h += '<div class="d-ch__main"><div class="d-ch__top"><b># prepress</b><span>8 members</span></div>';
    h += '<div class="d-ch__msgs">' +
      '<div class="d-ch__m">' + face('ac-m3') + '<div><p><b>Jordi Vidal</b><time>09:58</time></p><p>Fundació Miró’s banners are on Printer 1.</p></div></div>' +
      '<div class="d-ch__m d-ch__ours">' + face('ac-m1') + '<div><p><b>Marc Puig</b><time>10:12</time></p><p>Is Brownie’s banner approved? Which file goes to print, v3 or FINAL?</p></div></div>' +
      '<div class="d-ch__m">' + face('ac-m2') + '<div><p><b>Laia Ferrer</b><time>10:14</time></p><p>They paid this morning. FINAL_2, I think.</p></div></div>' +
      '</div><div class="d-ch__in">Message # prepress' + g('at') + '</div></div></div>';
    return h;
  }

  /* --- the print dialog ------------------------------------------------------------ */
  function print() {
    function row(k, v, cls) { return '<p class="d-pr__r' + (cls ? ' ' + cls : '') + '"><span>' + k + '</span>' + v + '</p>'; }
    function pop(t) { return '<span class="d-pop">' + t + g('updown') + '</span>'; }
    var h = '<div class="d-pr"><div class="d-pr__pv"><span class="d-pr__pg"><img src="' + U + 'pp-bulb.webp" alt=""></span><p>1 of 1</p></div><div class="d-pr__form">';
    h += row('Printer', pop('<i class="d-pr__led"></i>Printer 2'));
    h += '<p class="d-pr__warn">' + g('warn', 'd-g--warn') + '<span>Printer 2 is low on cyan ink. The job may stop before it finishes.</span></p>';
    h += row('Presets', pop('Default Settings')) + row('Copies', '<span class="d-cp"><span class="d-num">10</span>' + g('updown', 'd-step') + '</span>') + row('Pages', pop('All Pages')) + row('Paper Size', pop('400 × 300 mm'));
    h += '</div><div class="d-pr__foot"><span class="d-help">?</span><span class="d-btn">PDF ' + g('chevd') + '</span><span class="d-pr__sp"></span><span class="d-btn">Cancel</span><span class="d-btn d-btn--def">Print</span></div></div>';
    return h;
  }

  /* [key, builder, design width, height, at rest: x, y as fractions of the Safari window] */
  var WINS = [['sheet', sheet, 600, 318, .05, .16], ['mail', mail, 600, 330, .53, .08], ['finder', finder, 540, 318, .44, .45],
              ['chat', chat, 470, 300, .65, .53], ['print', print, 520, 292, .2, .42]];

  function create(host) {
    var root = document.createElement('div'); root.className = 'd-desk';
    var els = WINS.map(function (w) {
      var e = document.createElement('div');
      e.className = 'd-win d-win--' + w[0];
      e.style.width = w[2] + 'px'; e.style.height = w[3] + 'px';
      e.innerHTML = w[1]();
      root.appendChild(e);
      return e;
    });
    var labs = LABELS.map(function (l) {
      var e = document.createElement('div'); e.className = 'd-lab';
      e.innerHTML = '<b>' + l[0] + '</b><span><em>#39208</em> · ' + l[1] + '</span>';
      root.appendChild(e); return e;
    });
    host.appendChild(root);
    var L = null, last = {};

    /* the three places: rest, Mission Control cell, into Safari */
    function layout(W, H, win) {
      var s = win[2] / BASE;
      var rest = WINS.map(function (w) { return [win[0] + w[4] * win[2], win[1] + w[5] * win[3], s]; });
      /* Mission Control: a 3 x 2 grid above the card's corner, each window fitted in its cell keeping its shape, its label under it */
      var gx = W * .05, gy = H * .05, gw = W * .9, gh = H * .7, cw = gw / 3, ch = gh / 2, pad = 20, lab = 46;
      var sizes = WINS.map(function (w) { return [w[2], w[3]]; }).concat([[win[2], win[3]]]);
      var grid = sizes.map(function (sz, n) {
        var c = n % 3, r = Math.floor(n / 3), k = Math.min((cw - 2 * pad) / sz[0], (ch - 2 * pad - lab) / sz[1]);
        var x = gx + c * cw + (cw - sz[0] * k) / 2, y = gy + r * ch + pad + (ch - 2 * pad - lab - sz[1] * k) / 2;
        return [x, y, k, sz[0] * k, sz[1] * k];
      });
      var into = [win[0] + win[2] / 2, win[1] + win[3] * .45];
      L = { s: s, rest: rest, grid: grid, into: into, win: win };
      labs.forEach(function (e, n) { var q = grid[n]; e.style.left = (q[0] + q[3] / 2) + 'px'; e.style.top = (q[1] + q[4] + 10) + 'px'; });
      last = {};
      return { grid: grid[5] };
    }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function set(st) {
      if (!L) return;
      var spread = st.spread || 0, pum = st.pum || 0;
      els.forEach(function (e, n) {
        var w = WINS[n], r = L.rest[n], q = L.grid[n];
        var x = lerp(r[0], q[0], spread), y = lerp(r[1], q[1], spread), k = lerp(r[2], q[2], spread);
        if (pum > 0) {   /* into the one window: its centre goes to Safari's, as it shrinks */
          var cx = x + w[2] * k / 2, cy = y + w[3] * k / 2, k1 = k * lerp(1, .18, pum);
          cx = lerp(cx, L.into[0], pum); cy = lerp(cy, L.into[1], pum);
          x = cx - w[2] * k1 / 2; y = cy - w[3] * k1 / 2; k = k1;
        }
        var o = st.open ? st.open[n] : 1, g0 = .86 + .14 * o;   /* opening: it grows from a little smaller, as macOS opens a window */
        var tr = 'translate3d(' + x.toFixed(1) + 'px,' + (y + (1 - o) * 18).toFixed(1) + 'px,0) scale(' + (k * g0).toFixed(4) + ')';
        if (last['t' + n] !== tr) { last['t' + n] = tr; e.style.transform = tr; }
        var vis = o > 0 && pum < 1;
        if (last['v' + n] !== vis) { last['v' + n] = vis; e.style.visibility = vis ? 'visible' : 'hidden'; }
        e.style.zIndex = String(1 + (st.order ? st.order.indexOf(n) : n));
        e.classList.toggle('is-key', st.key === n);
        e.classList.toggle('is-sel', !!(st.sel && st.sel[n]));
      });
      root.classList.toggle('is-behind', !!st.behind);
      labs.forEach(function (e, n) { e.classList.toggle('is-on', !!(st.labels && st.labels[n] > 0)); });
    }
    return { el: root, layout: layout, set: set, WINS: WINS };
  }
  return { create: create, LABELS: LABELS };
})();
