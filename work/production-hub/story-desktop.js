/* HP PrintOS Production Hub -- the scroll story's intro: the old PrintOS and
 * everything around it (Marta's script, 5 Dec).
 *
 * The old PrintOS (story-screens.js buildOld, in Safari) is Print Beat: one
 * press, nothing about orders. Around it, the tools where the rest of the
 * order lives come and go: Mail slides in from the left with the payment, the
 * quotes spreadsheet after it, where Won is typed by hand; Files from the
 * right with its versions, the scheduler up from the bottom where the job
 * number is typed in again; the press and the customer only as notifications.
 * At the problem every window pulls back to its edge and each tool shows its
 * own name for the job. Mac windows and banners, the legacy in their content;
 * no product's names or marks.
 *
 * PHDesktop.create(host) -> { layout(W, H, win, quotesTag), set(st), tagRect(n), tagNode(n) }
 * At the transformation (story.js) each tool gives up its facts -- its tag
 * leaves, splitting where it feeds a widget as well as the order -- and then
 * leaves itself, past its edge (the banners slide out right).
 */
window.PHDesktop = (function () {
  'use strict';

  var U = '/assets/story-ph/ui/', BASE = 1354;   /* the Safari window's width at a 1440 stage: the windows' design scale */
  var G = {
    printer: '<path d="M6.4 9V3.6h11.2V9M6.4 17.4H3.8V10.4a1.4 1.4 0 0 1 1.4-1.4h13.6a1.4 1.4 0 0 1 1.4 1.4v7H17.6"/><path d="M6.4 14.4h11.2v6H6.4z"/>',
    sent: '<circle cx="12" cy="12" r="8.6"/><path d="M8.2 12.3l2.6 2.6 5-5.2"/>',
    bubble: '<path d="M4 5.6h16v10.4h-8.6L7 19.6V16H4z" class="f"/>',
    back: '<path d="M14.6 5.6L8.2 12l6.4 6.4"/>', fwd: '<path d="M9.4 5.6l6.4 6.4-6.4 6.4"/>',
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4"/>',
    list: '<path d="M8.5 6.5h11.5M8.5 12h11.5M8.5 17.5h11.5"/><circle cx="4.6" cy="6.5" r="1" class="f"/><circle cx="4.6" cy="12" r="1" class="f"/><circle cx="4.6" cy="17.5" r="1" class="f"/>',
    share: '<path d="M12 3.4v11.2M8.2 7.2L12 3.4l3.8 3.8"/><path d="M8.6 10.4H6.4v9.8h11.2v-9.8h-2.2"/>',
    search: '<circle cx="10.4" cy="10.4" r="6.4"/><path d="M15.2 15.2l5.4 5.4"/>',
    compose: '<path d="M18.6 13.2v5.6a1.6 1.6 0 0 1-1.6 1.6H5.2a1.6 1.6 0 0 1-1.6-1.6V7a1.6 1.6 0 0 1 1.6-1.6h5.6"/><path d="M16.6 3.6l3.8 3.8-8.6 8.6H8v-3.8z"/>',
    archive: '<rect x="3.4" y="4.4" width="17.2" height="4.6" rx="1"/><path d="M5 9v9.4a1.6 1.6 0 0 0 1.6 1.6h10.8a1.6 1.6 0 0 0 1.6-1.6V9M10 12.6h4"/>',
    trash: '<path d="M4.4 6.6h15.2M9.4 6.6V4.4h5.2v2.2M6.4 6.6l.9 13a1.6 1.6 0 0 0 1.6 1.4h6.2a1.6 1.6 0 0 0 1.6-1.4l.9-13"/>',
    reply: '<path d="M9.6 6.2L4 11.6l5.6 5.4"/><path d="M4.4 11.6h9.4a6.2 6.2 0 0 1 6.2 6.2v.6"/>',
    flag: '<path d="M5.6 21V4.2M5.6 4.6c4.4-2 7.4 2.4 12.4.4v8.6c-5 2-8-2.4-12.4-.4"/>',
    sidebar: '<rect x="2.6" y="4.6" width="18.8" height="14.8" rx="3"/><path d="M8.6 4.6v14.8"/>',
    chevd: '<path d="M7 9.8l5 5 5-5"/>', at: '<circle cx="12" cy="12" r="3.6"/><path d="M15.6 8.4v5a2.4 2.4 0 0 0 4.8 0V12a8.4 8.4 0 1 0-3.4 6.8"/>',
    folder: '<path d="M3 6.6a1.6 1.6 0 0 1 1.6-1.6h4.6l2 2.2h8.2A1.6 1.6 0 0 1 21 8.8v9a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.8z" class="f"/>',
    doc: '<path d="M6.4 3h7.4l4 4v14H6.4z"/><path d="M13.8 3v4h4"/>',
    img: '<rect x="3.6" y="5" width="16.8" height="14" rx="1.6"/><circle cx="9" cy="10" r="1.6"/><path d="M4.4 17.4l5-4.6 3.6 3 3-2.4 4.4 3.8"/>'
  };
  function g(name, cls) { return '<svg class="d-g ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + G[name] + '</svg>'; }
  function lights() { return '<span class="d-lights"><i></i><i></i><i></i></span>'; }
  function title(t) { return '<div class="d-title">' + lights() + '<b>' + t + '</b></div>'; }
  function face(src) { return '<span class="d-face"><img src="' + U + src + '.webp" alt=""></span>'; }
  function esc(s) { return String(s).replace(/&/g, '&amp;'); }


  /* --- the quotes: a spreadsheet, every status typed by hand; Brownie's quote is row 8, its status G8 --------- */
  var QROWS = [['Q-2034', 'Fundació Miró', 'Banner 3x2 PVC', '8', '71,50', '572,00', 'WON', '02/11', 'LF'],
               ['Q-2035', 'Banc Sabadell', 'Posters A1', '40', '6,50', '260,00', 'WON', '03/11', 'JM'],
               ['Q-2036', 'Bezoya', 'Rollup 85x200', '12', '38,00', '456,00', 'WON', '06/11', 'JM'],
               ['Q-2037', 'Liceu', 'Floor graphics', '4', '112,00', '448,00', 'SENT', '07/11', 'JM'],
               ['Q-2038', 'CONDIS', 'Banners PVC', '6', '54,00', '324,00', 'LOST', '07/11', 'LF'],
               ['Q-2039', 'Pans & Co.', 'Vinyl stickers', '500', '0,18', '90,00', 'WON', '08/11', 'LF'],
               ['Q-2041', 'Brownie', 'Banner 400x300', '10', '21,80', '218,00', 'SENT', '13/11', 'LF', 'ours'],
               ['Q-2041 rev', 'Brownie banners', 'Banner 400x300', '10', '23,50', '235,00', 'pending??', '14/11', 'LF'],
               ['Q-2042', 'Fundació Miró', 'Posters B1', '25', '9,80', '245,00', 'SENT', '14/11', 'JM'],
               ['Q-2043', 'Correos', 'Window decal', '3', '64,00', '192,00', '???', '', 'JM'],
               ['Q-2044', 'CardCraft', 'Business cards', '1000', '0,07', '70,00', 'WON', '15/11', 'LF'],
               ['Q-2045', 'Pans & Co.', 'Box sleeves', '200', '0,95', '190,00', 'SENT', '15/11', 'JM'],
               ['Q-2046', 'Condis', 'Stickers', '1000', '0,42', '420,00', '', '', 'LF']];
  var QCOLS = [26, 64, 104, 112, 34, 50, 56, 64, 42, 32];   /* the row numbers, then A..I */
  function sheet() {
    var h = title('Quotes_MASTER_2023 (2).xls');
    h += '<div class="d-sh__tb"><span class="d-sel3">Arial ▾</span><span class="d-sel3">10 ▾</span><span class="d-btn3"><b>B</b></span><span class="d-btn3"><i>I</i></span>' +
         '<span class="d-btn3"><u>U</u></span><span class="d-btn3">€</span><span class="d-btn3">%</span><span class="d-btn3">Σ</span><span class="d-btn3">Sort A–Z</span></div>';
    h += '<div class="d-sh__fx"><span class="d-sh__ref">A1</span><i>fx</i><span class="d-sh__val">Quote #</span></div>';
    var g = '<table class="d-sh"><colgroup>' + QCOLS.map(function (w) { return '<col style="width:' + w + 'px">'; }).join('') + '</colgroup>';
    g += '<tr class="d-sh__c"><th></th>' + 'ABCDEFGHI'.split('').map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>';
    g += '<tr class="d-sh__h"><td>1</td>' + ['Quote #', 'Customer', 'Description', 'Qty', 'Unit €', 'Total €', 'Status', 'Sent', 'Rep'].map(function (c, k) { return '<td' + (k > 2 && k < 6 ? ' class="d-r"' : '') + '>' + c + '</td>'; }).join('') + '</tr>';
    QROWS.forEach(function (r, n) {
      g += '<tr' + (r[9] ? ' class="d-sh__ours"' : '') + '><td>' + (n + 2) + '</td>' + r.slice(0, 9).map(function (c, k) {
        var cls = k > 2 && k < 6 ? 'd-r' : '', st = r[6];
        if (k === 6) cls += st === 'WON' ? ' d-sh--won' : st === 'LOST' ? ' d-sh--lost' : st === 'SENT' ? ' d-sh--sent' : st ? ' d-sh--q' : '';
        if (k === 6 && r[9]) return '<td class="d-sh__cell d-sh--sent"><span class="d-sh__was">SENT</span><span class="d-sh__typed"></span><span class="d-sh__won">WON</span></td>';
        return '<td class="' + cls + '">' + esc(c) + '</td>';
      }).join('') + '</tr>';
    });
    g += '<tr><td>15</td>' + QCOLS.slice(1).map(function () { return '<td></td>'; }).join('') + '</tr>';
    g += '<tr class="d-sh__tot"><td>16</td><td>TOTAL WON</td><td></td><td class="d-mute">=SUMIF(G2:G14;"WON";F2:F14)</td><td></td><td></td><td class="d-r">1.866,00</td><td></td><td></td><td></td></tr></table>';
    h += '<div class="d-sh__g">' + g + '</div>';
    h += '<div class="d-sh__tabs"><span class="is-on">Quotes 2023</span><span>Quotes 2022 (old)</span><span>Prices</span><span>Rep codes</span><span>Sheet3</span></div>';
    h += '<div class="d-st3"><span>Ready</span><span>Last saved by JM, 13/11 17:20</span></div>';
    return h;
  }

  /* --- Mail: the inbox; the payment is yesterday's, under today's mail --------- */
  var MAILS = [['Fundació Miró', '07:20', 'Re: Banner sizes', 'The three sizes are confirmed, please go ahead with…'],
               ['Correos', '07:02', 'Pick-up confirmed', 'Your pick-up is booked for Thursday between 17:00…'],
               ['Condis', '06:41', 'Re: Stickers proof', 'The colours look great, but could the logo be a…'],
               ['Bezoya', '06:25', 'Invoice 2023-118', 'Please find attached the invoice for the rollups…'],
               ['Pans & Co.', '06:08', 'Artwork for box sleeves', 'Here is the artwork for the two hundred sleeves…'],
               ['Banc Sabadell', '05:50', 'Posters A1, delivery', 'Could the posters arrive before Friday? We…'],
               ['Laia Ferrer', 'Yesterday', 'Payment received, PO 4471-B', 'Hi! We’ve just paid PO 4471-B for the autumn banners…', 'ours'],
               ['Liceu', 'Yesterday', 'Floor graphics', 'Thanks for the quote. We would like to change…'],
               ['CardCraft', 'Monday', 'Business cards reprint', 'The last batch had a cut line visible on…']];
  var MAIL_OURS = 6;
  function mail() {
    var h = '<div class="d-bar">' + lights() + g('sidebar', 'd-bar__sb') + '<span class="d-bar__t"><b>Inbox</b><small>9 messages, 2 unread</small></span>' +
            '<span class="d-bar__r">' + g('compose') + g('archive') + g('trash') + g('reply') + g('flag') + g('search') + '</span></div>';
    h += '<div class="d-ml"><div class="d-ml__list"><div class="d-ml__scroll">' + MAILS.map(function (m, n) {
      return '<div class="d-ml__i' + (m[4] ? ' d-ml__ours' : '') + '">' + (n < 2 || m[4] ? '<i class="d-ml__dot"></i>' : '') +
        '<p class="d-ml__f"><b>' + esc(m[0]) + '</b><span>' + m[1] + '</span></p><p class="d-ml__s">' + esc(m[2]) + '</p><p class="d-ml__p">' + m[3] + '</p></div>';
    }).join('') + '</div></div>';
    h += '<div class="d-ml__msg"><p class="d-ml__none">No Message Selected</p><div class="d-ml__open"><div class="d-ml__hd"><span class="d-ini">LF</span><p><b>Laia Ferrer</b><span>Brownie · To: Accounts</span></p><time>Yesterday, 17:02</time></div>' +
         '<p class="d-ml__subj">Payment received, PO 4471-B</p><p>Hi!</p><p>We’ve just paid PO 4471-B for the autumn banners. Can you confirm they’re on their way?</p><p>Thanks,<br>Laia</p></div></div></div>';
    return h;
  }

  /* --- Files: the shared drive, its versions -------------------------------- */
  var FILES = [['folder', '_old', '12/10/2023 09:14', '--', ''], ['folder', 'proofs', '13/11/2023 17:40', '--', ''],
               ['pdf', 'Brownie_Autumn_v1.pdf', '06/11/2023 11:02', '12,5 MB', 'not checked'], ['pdf', 'Brownie_Autumn_v2.pdf', '08/11/2023 16:25', '12,5 MB', 'not checked'],
               ['pdf', 'Brownie_Autumn_v3.pdf', '13/11/2023 10:48', '14,9 MB', 'checked - LF'], ['pdf', 'Brownie_Autumn_v3 copy.pdf', '13/11/2023 10:51', '14,9 MB', '?'],
               ['pdf', 'Brownie_Autumn_FINAL.pdf', '13/11/2023 13:07', '15,2 MB', 'RGB!! fix colours', 'red'], ['pdf', 'Brownie_Autumn_FINAL_2.pdf', '13/11/2023 18:31', '15,2 MB', 'checked - JM'],
               ['doc', 'logo_brownie_OLD.ai', '14/02/2022 12:00', '3,3 MB', ''], ['img', 'proof_signed_scan.jpg', '14/11/2023 08:55', '1,6 MB', ''],
               ['doc', 'READ ME FIRST.txt', '13/11/2023 10:50', '1 KB', '']];
  function files() {
    var h = '<div class="d-fd"><div class="d-fd__side">' + lights() +
      '<p class="d-fd__h">Favourites</p>' + ['Recents', 'Desktop', 'Documents', 'Downloads'].map(function (x) { return '<p class="d-fd__it">' + x + '</p>'; }).join('') +
      '<p class="d-fd__h">Locations</p><p class="d-fd__it is-on">PRINT-SRV01</p><p class="d-fd__it">Network</p></div>';
    h += '<div class="d-fd__main"><div class="d-bar d-bar--in">' + g('back') + g('fwd', 'is-off') + '<span class="d-bar__t"><b>BROWNIE</b></span>' +
      '<span class="d-bar__r"><span class="d-seg">' + g('grid') + g('list', 'is-on') + '</span>' + g('share') + g('search') + '</span></div>';
    h += '<div class="d-fl"><p class="d-fl__h"><span>Name</span><span class="d-fl__date">Date Modified <i>▾</i></span><span>Size</span><span>Comments</span></p>' + FILES.map(function (f) {
      var ic = f[0] === 'folder' ? g('folder', 'd-g--fold') : f[0] === 'pdf' ? '<i class="d-fl__pdf"></i>' : g(f[0] === 'img' ? 'img' : 'doc', 'd-g--doc');
      return '<p class="d-fl__r"><span>' + ic + esc(f[1]) + '</span><span>' + f[2] + '</span><span>' + f[3] + '</span>' +
        '<span' + (f[5] === 'red' ? ' class="d-red"' : '') + '>' + f[4] + '</span></p>';
    }).join('') + '</div><p class="d-fd__path">PRINT-SRV01 ▸ jobs ▸ 2023 ▸ BROWNIE <span>11 items, 1 selected</span></p></div></div>';
    return h;
  }
  var FILE_HOPS = [2, 3, 4, 5, 6, 7];   /* the selection's hops through the versions; it settles on the newest (FINAL_2) */

  /* --- the scheduler: a week of presses, half days; #8812 typed into a free slot -------- */
  var PLAN = [[0, 0, 2, '8809 Bezoya', 'g'], [0, 2, 3, '8790 Banc Sab.', 'o'], [0, 7, 8, 'MAINT', 'n', 1],
              [1, 0, 2, '8815 RUSH!!', 'r'], [1, 5, 7, '8820 Liceu', 'y'],
              [2, 0, 4, '8801 Pans & Co', 'y'], [2, 5, 8, '8803', 'g'],
              [3, 4, 5, '8809 cut', 'g'], [3, 6, 7, '8803 cut', 'g']];
  var SLOT = [1, 2, 4];   /* Printer 2, Tue AM to Wed AM: the free slot the job is typed into */
  function planner() {
    var h = title('Production Planner v2.3 — plan_week46.mdb');
    h += '<div class="d-pl__bar"><span class="d-btn3">&lt;&lt; Prev</span><b>Week 46 (13/11 – 17/11)</b><span class="d-btn3">Next &gt;&gt;</span>' +
         '<span class="d-btn3">Refresh</span><span class="d-btn3">Print plan</span><span class="d-btn3">Lock plan</span><span class="d-pl__sp"></span>Press: <span class="d-sel3">(all) ▾</span></div>';
    h += '<div class="d-pl__g"><div class="d-pl__hd"><span>Press</span>' + ['Mon 13/11', 'Tue 14/11', 'Wed 15/11', 'Thu 16/11', 'Fri 17/11'].map(function (d) { return '<span><b>' + d + '</b><small>AM</small><small>PM</small></span>'; }).join('') + '</div>';
    [['Printer 1', 'Latex 800W'], ['Printer 2', 'Latex 800W'], ['Printer 3', 'Latex 800W'], ['Cutter 1', 'finishing']].forEach(function (p, r) {
      h += '<div class="d-pl__row"><span><b>' + p[0] + '</b><small>' + p[1] + '</small></span><span class="d-pl__lane">' + PLAN.filter(function (b) { return b[0] === r; }).map(function (b) {
        return '<i class="d-pl__b d-pl__b--' + b[4] + (b[5] ? ' is-dash' : '') + '" style="left:' + (b[1] * 10) + '%;width:' + ((b[2] - b[1]) * 10) + '%">' + esc(b[3]) + '</i>';
      }).join('') + (r === SLOT[0] ? '<i class="d-pl__slot" style="left:' + (SLOT[1] * 10) + '%;width:' + ((SLOT[2] - SLOT[1]) * 10) + '%"><span class="d-pl__typed"></span></i>' +
        '<i class="d-pl__b d-pl__b--b d-pl__ours" style="left:' + (SLOT[1] * 10) + '%;width:' + ((SLOT[2] - SLOT[1]) * 10) + '%">8812 Brownie</i>' : '') + '</span></div>';
    });
    h += '</div><div class="d-pl__un"><b>Unplanned:</b><span>8823 ???</span><span>8824 Condis rush</span></div>';
    h += '<div class="d-st3"><span>plan_week46.mdb is locked by JM — opened read-only</span><span>Last saved: LF 13/11 17:20</span></div>';
    return h;
  }

  /* --- the client's side: Laia's portal on her iPhone (Accounts, story.js) -- her file uploads, she accepts the quote,
     she pays. iOS's own parts: the status bar and island, a large title, an inset grouped list, a tinted and a filled
     button; a touch shows where she taps ---------------------------------------------------------------------------- */
  var PH = [300, 620];   /* the phone's design size (at the windows' scale) */
  function portal() {
    var ok = '<svg class="d-ph__ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
    var h = '<div class="d-ph__scr"><div class="d-ph__sb"><b>9:41</b><span class="d-ph__ic"><i></i><i></i><i></i><i></i></span></div><div class="d-ph__di"></div>';
    h += '<p class="d-ph__back">‹ Orders</p><p class="d-ph__t">Autumn banners</p><p class="d-ph__s">#39208 · Sant Cugat Print</p>';
    h += '<div class="d-ph__grp"><div class="d-ph__row d-ph__file"><i class="d-ph__doc"></i><span class="d-ph__fn"><b>Brownie_Autumn_FINAL_2.pdf</b><i class="d-ph__bar"><i></i></i></span><em>' + ok + '</em></div>' +
         '<div class="d-ph__row"><span class="d-ph__fn"><b>Quote Q-2041</b><small>10 × Banner 400×300</small></span><span class="d-ph__amt">€218,00</span></div>' +
         '<div class="d-ph__row d-ph__row--btn"><span class="d-ph__btn d-ph__btn--t"><span class="d-ph__roll"><span>Accept quote</span><span>' + ok + 'Accepted</span></span><i class="d-ph__tap"></i></span></div></div>';
    h += '<div class="d-ph__pay"><span class="d-ph__btn d-ph__btn--f"><span class="d-ph__roll"><span>Pay €218,00</span><span>' + ok + 'Paid</span></span><i class="d-ph__tap"></i></span></div>';
    return h + '<i class="d-ph__home"></i></div>';
  }

  /* --- the notifications: the press, and the customer in the chat ------------------- */
  function toast(cls, icon, app, from, text) {
    return '<span class="d-toast__ic d-toast__ic--' + cls + '">' + g(icon) + '</span><div class="d-toast__b"><p class="d-toast__h"><b>' + app + '</b><span>now</span></p>' +
      (from ? '<p class="d-toast__f">' + from + '</p>' : '') + '<p class="d-toast__t">' + text + '</p></div>';
  }

  /* the windows, back to front: [key, builder, design width, height, the edge it comes from ('l' 'r' 'b'), at rest: x, y as
     fractions of the Safari window, and (if it differs) y when it has pulled back to its edge] -- the spreadsheet peeks
     under Mail */
  var WINS = [['sheet', sheet, 600, 478, 'l', .04, .2, .6], ['mail', mail, 720, 440, 'l', .03, .12], ['files', files, 760, 420, 'r', .97, .14], ['sched', planner, 880, 370, 'b', .3, .97]];
  var TOASTS = [['ink', 380, 84], ['chat', 380, 96], ['sent', 380, 96]];   /* the press, the customer's question, and (at Shipping) the answer going out */
  /* each tool's own name for the job: the spreadsheet, Mail, Files, the scheduler, the press, the chat */
  var TAGS = ['Q-2041', 'PO 4471-B', 'Brownie_Autumn_FINAL_2.pdf', '8812', 'Job n/a', 'our banners'];
  var PEEK = 150;   /* px of a window still in view once it has pulled back to its edge */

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
    var tst = TOASTS.map(function (t, n) {
      var e = document.createElement('div');
      e.className = 'd-toast d-toast--' + t[0];
      e.style.width = t[1] + 'px';
      e.innerHTML = n === 0 ? toast('ink', 'printer', 'Printer 2 · HP Latex 800W', '', 'Ink low: Cyan cartridge (12%). Job: n/a')
                  : n === 1 ? toast('chat', 'bubble', 'Chat', 'Laia Ferrer (Brownie)', 'Any news on our banners? Could you send the tracking number?')
                  : toast('sent', 'sent', 'PrintOS', 'Sent to Laia Ferrer (Brownie)', 'Your banners are on their way. SEUR 0912 8873 4410');
      root.appendChild(e);
      return e;
    });
    var tags = TAGS.map(function (t) { var e = document.createElement('div'); e.className = 'd-tag'; e.innerHTML = '<span>' + esc(t) + '</span>'; root.appendChild(e); return e; });
    var ph = document.createElement('div'); ph.className = 'd-ph'; ph.style.width = PH[0] + 'px'; ph.style.height = PH[1] + 'px'; ph.innerHTML = portal(); root.appendChild(ph);
    var phBar = ph.querySelector('.d-ph__bar > i');
    host.appendChild(root);
    var SH = 0, ML = 1, FL = 2, PL = 3;   /* the windows, by place in WINS */
    var q = function (n, sel) { return els[n].querySelector(sel); };
    var mailScroll = q(ML, '.d-ml__scroll'), fileRows = els[FL].querySelectorAll('.d-fl__r'), typed = q(PL, '.d-pl__typed');
    var shRef = q(SH, '.d-sh__ref'), shVal = q(SH, '.d-sh__val'), shTyped = q(SH, '.d-sh__typed');
    var L = null, last = {};

    /* each window's three places: beyond its edge, at rest, pulled back so it only peeks in; the toasts' corners */
    function layout(W, H, win) {
      var s = win[2] / BASE;
      L = { s: s, W: W, H: H, win: [], toast: [] };
      WINS.forEach(function (w, n) {
        var ww = w[2] * s, hh = w[3] * s, e = w[4];
        var rx = e === 'r' ? win[0] + w[5] * win[2] - ww : win[0] + w[5] * win[2], ry = e === 'b' ? win[1] + w[6] * win[3] - hh : win[1] + w[6] * win[3];
        var off = e === 'l' ? [-ww - 40, ry] : e === 'r' ? [W + 40, ry] : [rx, H + 40];
        var py = w[7] != null ? win[1] + w[7] * win[3] : ry;
        var peek = e === 'l' ? [win[0] + PEEK - ww, py] : e === 'r' ? [win[0] + win[2] - PEEK, py] : [win[0] + win[2] * .38, H - PEEK * .8];   /* the scheduler peeks clear of both corners' cards (and its tag of the narration's) */
        L.win.push({ w: ww, h: hh, off: off, rest: [rx, ry], peek: peek });
      });
      TOASTS.forEach(function (t, n) {
        var ww = t[1] * s, hh = t[2] * s, x = W - 16 - ww, y = n ? H - 16 - hh : 16;
        L.toast.push({ w: ww, h: hh, rest: [x, y], above: [x, -hh - 20], right: [W + 20, y] });
      });
      /* the tags, where each tool is at the problem: on the peeks' visible part (the spreadsheet's under Mail's), beside the toasts */
      var P = L.win.map(function (v) { return v.peek; }), T = L.toast;
      var at = [[P[SH][0] + L.win[SH].w - 12, Math.max(P[SH][1] + 44 * s, P[ML][1] + L.win[ML].h + 22 * s), 'r'],
                [P[ML][0] + L.win[ML].w - 12, P[ML][1] + 44 * s, 'r'],
                [W - 12, P[FL][1] + 44 * s, 'r'],
                [P[PL][0] + 14, P[PL][1] + 4, 'l'],
                [T[0].rest[0] + 16, T[0].rest[1] + T[0].h + 4, 'l'],
                [T[1].rest[0] + 16, T[1].rest[1] - 4, 'l']];
      tags.forEach(function (e, n) {
        e.style.left = at[n][0].toFixed(1) + 'px'; e.style.top = at[n][1].toFixed(1) + 'px';
        e.classList.toggle('d-tag--r', at[n][2] === 'r');
      });
      /* the phone: up from the stage's bottom edge, at the right, over Safari's corner */
      var pw = PH[0] * s, phh = PH[1] * s, px0 = W - Math.max(24, W * .03) - pw;
      L.ph = { rest: [px0, Math.max(16, H - phh - Math.max(20, H * .03))], off: [px0, H + 30] };
      last = {};
      return L;
    }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function lerp2(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; }
    function place(e, key, x, y, k, vis) {
      var tr = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + k.toFixed(4) + ')';
      if (last[key] !== tr) { last[key] = tr; e.style.transform = tr; }
      if (last['v' + key] !== vis) { last['v' + key] = vis; e.style.visibility = vis ? 'visible' : 'hidden'; }
    }
    /* st: { win[4] {in, peek} (the spreadsheet, Mail, Files, the scheduler), key, sheet {sel, text, won}, mail {scroll, open},
             file (hop index, -1), sched {text, caret, block}, toast[3] {in, out}, tags[6],
             dock[6] 0..1 (the four windows, the press, the chat): emptied, leaving past its edge } */
    function set(st) {
      if (!L) return;
      els.forEach(function (e, n) {
        var v = L.win[n], w = st.win[n], p = lerp2(lerp2(v.off, v.rest, w.in), v.peek, w.peek), k = L.s;
        var f = (st.dock && st.dock[n]) || 0;
        if (f > 0) p = lerp2(p, v.off, f);
        place(e, 'w' + n, p[0], p[1], k, w.in > 0 && f < 1);
        e.classList.toggle('is-key', st.key === n);
      });
      tst.forEach(function (e, n) {
        var v = L.toast[n], t = st.toast[n], p = n === 0 ? lerp2(lerp2(v.above, v.rest, t.in), v.right, t.out) : lerp2(v.right, v.rest, t.in), k = L.s;
        var f = (st.dock && st.dock[4 + n]) || 0;
        if (f > 0) p = lerp2(p, v.right, f);
        place(e, 't' + n, p[0], p[1], k, t.in > 0 && t.out < 1 && f < 1);
      });
      /* the spreadsheet: Brownie's status cell selected, typed into by hand, won */
      var q = st.sheet || {}, qk = [q.sel ? 1 : 0, q.text || '', q.won ? 1 : 0].join('|');
      if (last.q !== qk) {
        last.q = qk;
        var e = els[SH].classList; e.toggle('q-sel', !!q.sel); e.toggle('q-typing', !!q.text && !q.won); e.toggle('q-won', !!q.won);
        shRef.textContent = q.sel ? 'G8' : 'A1';
        shVal.textContent = q.won ? 'Won' : q.text ? q.text : q.sel ? 'SENT' : 'Quote #';
        shTyped.textContent = q.text || '';
      }
      /* Mail: the list scrolls to the payment, which is selected and opens */
      var sc = (st.mail.scroll * MAIL_OURS * 64).toFixed(1);
      if (last.sc !== sc) { last.sc = sc; mailScroll.style.transform = 'translate3d(0,' + (-sc) + 'px,0)'; }
      if (last.mo !== st.mail.open) { last.mo = st.mail.open; els[ML].classList.toggle('is-open', !!st.mail.open); }
      /* Files: the selection hops through the versions */
      if (last.fh !== st.file) { last.fh = st.file; Array.prototype.forEach.call(fileRows, function (r, n) { r.classList.toggle('is-hop', n === st.file); }); els[FL].classList.toggle('is-dated', st.file === 7); }
      /* the scheduler: the job number typed into the free slot; the block */
      if (last.ty !== st.sched.text) { last.ty = st.sched.text; typed.textContent = st.sched.text; }
      els[PL].classList.toggle('is-typing', !!st.sched.caret); els[PL].classList.toggle('is-planned', !!st.sched.block);
      tags.forEach(function (e, n) { e.classList.toggle('is-on', !!(st.tags && st.tags[n])); });
      /* Laia's portal: in, the upload, her taps, accepted, paid */
      var q = st.phone || { in: 0 }, pp = lerp2(L.ph.off, L.ph.rest, q.in || 0);
      place(ph, 'ph', pp[0], pp[1], L.s, (q.in || 0) > 0);
      var up = ((q.up || 0) * 100).toFixed(1) + '%';
      if (last.up !== up) { last.up = up; phBar.style.width = up; }
      var pk = [q.up >= 1 ? 1 : 0, q.acc ? 1 : 0, q.pay ? 1 : 0, q.tap || ''].join('|');
      if (last.pk !== pk) {
        last.pk = pk; var c = ph.classList;
        c.toggle('is-up', q.up >= 1); c.toggle('is-acc', !!q.acc); c.toggle('is-pay', !!q.pay); c.toggle('is-tapa', q.tap === 'a'); c.toggle('is-tapp', q.tap === 'p');
      }
    }
    function tagRect(n) { var r = tags[n].firstChild.getBoundingClientRect(), h = host.getBoundingClientRect(); return [r.left - h.left, r.top - h.top, r.width, r.height]; }
    function tagNode(n) { var c = tags[n].firstChild.cloneNode(true); c.className = 'd-tag__c'; return c; }
    return { el: root, layout: layout, set: set, tagRect: tagRect, tagNode: tagNode, NT: tags.length, FILE_HOPS: FILE_HOPS };
  }
  return { create: create, TAGS: TAGS, FILE_HOPS: FILE_HOPS };
})();
