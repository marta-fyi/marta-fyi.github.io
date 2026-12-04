/* HP PrintOS Production Hub -- the scroll story's opening: the desktop.
 *
 * The old PrintOS ran the presses (in Safari: one press's status, print and
 * nothing else). The rest of every order lived outside it, in the tools a
 * print shop grows: a spreadsheet of quotes, a shared drive, an inbox, a team
 * chat, a planner, a board, a dispatch log, a weekly report. Each knows the
 * same order by a different name and gives it a different answer:
 *
 *   sheet     Quotes_MASTER_2023 (2).xls     Q-2041 · Sent (and a rev, pending??)
 *   mail      Inbox                          Paid
 *   files     the BROWNIE folder             v3? FINAL? FINAL_2?
 *   chat      # prepress                     Which file?
 *   planner   Production Planner v2.3        Job 8812 (cont.?)
 *   kanban    ProdBoard                      8812 · Rush
 *   dispatch  PrintShop Dispatch             DN-4471 · 8812?
 *   reports   the weekly summary             not counted per order
 *
 * (Marta's references, 4 Dec: the tools of a real shop, every one of them
 * holding a piece.) Mac windows throughout, the legacy in their content; no
 * product's names or marks. Each is designed at a 1440 stage and scaled with
 * the Safari window.
 *
 * PHDesktop.create(host) -> { layout(W, H, win) -> { grid }, set(st) }
 *   st: { open[8] 0..1, order[8] (back to front), key, sel[8], spread 0..1,
 *         labels[9] 0..1, behind, into[8] 0..1, targets[8] [x, y] }
 * Each window has its place at rest (the clutter over Safari), its Mission
 * Control cell (3 x 3, Safari in the middle), and the place it flies into.
 */
window.PHDesktop = (function () {
  'use strict';

  var U = '/assets/story-ph/ui/', BASE = 1354;   /* the Safari window's width at a 1440 stage: the windows' design scale */
  var G = {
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

  /* --- the quotes spreadsheet ------------------------------------------- */
  var QUOTES = [['Q-2036', 'Bezoya', 'Rollup 85x200', '12', '38,00', '456,00', 'WON', '06/11', 'JM'],
                ['Q-2037', 'Banc Sabadell', 'Posters A1', '40', '6,50', '260,00', 'WON', '07/11', 'JM'],
                ['Q-2038', 'CONDIS', 'Banners PVC', '6', '54,00', '324,00', 'LOST', '07/11', 'LF'],
                ['Q-2039', 'Pans & Co.', 'Vinyl stickers', '500', '0,18', '90,00', 'WON', '08/11', 'LF'],
                ['Q-2040', 'Liceu', 'Floor graphics', '4', '112,00', '448,00', 'SENT', '10/11', 'JM'],
                ['Q-2041', 'Brownie', 'Banner 400x300', '10', '21,80', '218,00', 'SENT', '13/11', 'LF', 'ours'],
                ['Q-2041 rev', 'Brownie banners', 'Banner 400x300', '10', '23,50', '235,00', 'pending??', '14/11', 'LF'],
                ['Q-2042', 'Fundació Miró', 'Posters B1', '25', '9,80', '245,00', 'SENT', '14/11', 'JM'],
                ['Q-2043', 'Correos', 'Window decal', '3', '64,00', '192,00', '???', '', 'JM']];
  function sheet() {
    var h = title('Quotes_MASTER_2023 (2).xls — Compatibility Mode');
    h += '<div class="d-sh__tabs"><span class="d-sh__file">File</span><span class="is-on">Home</span><span>Insert</span><span>Page Layout</span><span>Formulas</span><span>Data</span><span>Review</span><span>View</span></div>';
    h += '<div class="d-sh__rib">' + [['Clipboard', ['Paste', 'Cut', 'Copy']], ['Font', ['Body', '11', '<b>B</b>', '<i>I</i>', '<u>U</u>']], ['Alignment', ['Wrap Text', 'Merge']],
      ['Number', ['General', '%', '000']], ['Editing', ['Sort &amp; Filter', 'Find']]].map(function (gr) {
        return '<span class="d-sh__grp"><span>' + gr[1].map(function (b) { return '<i>' + b + '</i>'; }).join('') + '</span><small>' + gr[0] + '</small></span>';
      }).join('') + '</div>';
    h += '<div class="d-sh__fx"><span class="d-sh__ref">B7</span><i>fx</i><span>Brownie</span></div>';
    var cols = 'ABCDEFGHI'.split('');
    h += '<table class="d-sh__t"><colgroup><col style="width:26px"><col style="width:58px"><col style="width:92px"><col style="width:92px"><col style="width:30px"><col style="width:46px"><col style="width:50px"><col style="width:60px"><col style="width:38px"><col></colgroup>';
    h += '<tr class="d-sh__c"><th></th>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>';
    h += '<tr class="d-sh__h"><td>1</td>' + ['Quote #', 'Customer', 'Description', 'Qty', 'Unit €', 'Total €', 'Status', 'Sent', 'Rep'].map(function (c, k) { return '<td' + (k > 2 && k < 6 ? ' class="d-r"' : '') + '>' + c + '</td>'; }).join('') + '</tr>';
    QUOTES.forEach(function (r, n) {
      var st = r[6], sc = st === 'WON' ? 'd-won' : st === 'LOST' ? 'd-lost' : st === 'SENT' ? 'd-sent' : 'd-q';
      h += '<tr' + (r[9] ? ' class="d-sh__ours"' : '') + '><td>' + (n + 2) + '</td>' + r.slice(0, 9).map(function (c, k) {
        return '<td class="' + (k > 2 && k < 6 ? 'd-r' : '') + (k === 6 ? ' ' + sc : '') + (k === 1 && r[9] ? ' d-sh__cell' : '') + '">' + esc(c) + '</td>';
      }).join('') + '</tr>';
    });
    h += '<tr><td>11</td>' + cols.map(function () { return '<td></td>'; }).join('') + '</tr>';
    h += '<tr class="d-sh__tot"><td>12</td><td>TOTAL WON</td><td></td><td class="d-mute">=SUMIF(G2…</td><td></td><td></td><td class="d-r">806,00</td><td></td><td></td><td></td></tr></table>';
    h += '<div class="d-sh__sheets"><span class="is-on">Quotes 2023</span><span>Quotes 2022 (old)</span><span>Prices</span><span>Rep codes</span><span>Sheet3</span></div>';
    h += '<div class="d-sh__st"><span>Ready</span><span>Count: 1 &nbsp; Sum: 218,00 &nbsp; 100%</span></div>';
    return h;
  }

  /* --- Mail: the inbox -------------------------------------------------- */
  var MAILS = [['Laia Ferrer', '09:41', 'Payment received', 'Hi! We’ve just paid for the banners (your ref. Q-2041?). When do they ship?', 1],
               ['Condis', 'Yesterday', 'Re: Stickers proof', 'The colours look great, but could the logo be a little…', 0],
               ['Correos', 'Yesterday', 'Pick-up confirmed', 'Your pick-up is booked for Thursday between 17:00 and…', 0],
               ['Fundació Miró', 'Monday', 'Banner sizes', 'Attached are the final sizes for the three banners in…', 0]];
  function mail() {
    var h = '<div class="d-bar">' + lights() + g('sidebar', 'd-bar__sb') + '<span class="d-bar__t"><b>Inbox</b><small>4 messages, 1 unread</small></span>' +
            '<span class="d-bar__r">' + g('compose') + g('archive') + g('trash') + g('reply') + g('flag') + g('search') + '</span></div>';
    h += '<div class="d-ml"><div class="d-ml__list">' + MAILS.map(function (m, n) {
      return '<div class="d-ml__i' + (n === 0 ? ' d-ml__ours' : '') + '">' + (m[4] ? '<i class="d-ml__dot"></i>' : '') +
        '<p class="d-ml__f"><b>' + m[0] + '</b><span>' + m[1] + '</span></p><p class="d-ml__s">' + m[2] + '</p><p class="d-ml__p">' + m[3] + '</p></div>';
    }).join('') + '</div>';
    h += '<div class="d-ml__msg"><div class="d-ml__hd"><span class="d-ini">LF</span><p><b>Laia Ferrer</b><span>Brownie · To: Accounts</span></p><time>09:41</time></div>' +
         '<p class="d-ml__subj">Payment received</p><p>Hi!</p><p>We’ve just paid for the autumn banners (your ref. Q-2041?). Can you tell us when they ship?</p><p>Thanks,<br>Laia</p></div></div>';
    return h;
  }

  /* --- the shared drive, in Finder ---------------------------------------- */
  var FILES = [['folder', '_old', '12/10/2023 09:14', '--', ''], ['folder', 'proofs', '13/11/2023 17:40', '--', ''],
               ['pdf', 'Brownie_Autumn_v1.pdf', '06/11/2023 11:02', '12,5 MB', 'not checked'], ['pdf', 'Brownie_Autumn_v2.pdf', '08/11/2023 16:25', '12,5 MB', 'not checked'],
               ['pdf', 'Brownie_Autumn_v3.pdf', '13/11/2023 10:48', '14,9 MB', 'checked - LF', 'ours'], ['pdf', 'Brownie_Autumn_v3 copy.pdf', '13/11/2023 10:51', '14,9 MB', '?'],
               ['pdf', 'Brownie_Autumn_FINAL.pdf', '13/11/2023 13:07', '15,2 MB', 'RGB!! fix colours', 'red'], ['pdf', 'Brownie_Autumn_FINAL_2.pdf', '13/11/2023 18:31', '15,2 MB', 'checked - JM'],
               ['doc', 'logo_brownie_OLD.ai', '14/02/2022 12:00', '3,3 MB', ''], ['img', 'proof_signed_scan.jpg', '14/11/2023 08:55', '1,6 MB', ''],
               ['doc', 'READ ME FIRST.txt', '13/11/2023 10:50', '1 KB', '']];
  function files() {
    var h = '<div class="d-fd"><div class="d-fd__side">' + lights() +
      '<p class="d-fd__h">Favourites</p>' + ['Recents', 'Desktop', 'Documents', 'Downloads'].map(function (s) { return '<p class="d-fd__it">' + s + '</p>'; }).join('') +
      '<p class="d-fd__h">Locations</p><p class="d-fd__it is-on">PRINT-SRV01</p><p class="d-fd__it">Network</p></div>';
    h += '<div class="d-fd__main"><div class="d-bar d-bar--in">' + g('back') + g('fwd', 'is-off') + '<span class="d-bar__t"><b>BROWNIE</b></span>' +
      '<span class="d-bar__r"><span class="d-seg">' + g('grid') + g('list', 'is-on') + '</span>' + g('share') + g('search') + '</span></div>';
    h += '<div class="d-fl"><p class="d-fl__h"><span>Name</span><span>Date Modified</span><span>Size</span><span>Comments</span></p>' + FILES.map(function (f) {
      var ic = f[0] === 'folder' ? g('folder', 'd-g--fold') : f[0] === 'pdf' ? '<i class="d-fl__pdf"></i>' : g(f[0] === 'img' ? 'img' : 'doc', 'd-g--doc');
      return '<p class="d-fl__r' + (f[5] === 'ours' ? ' d-fl__ours' : '') + '"><span>' + ic + esc(f[1]) + '</span><span>' + f[2] + '</span><span>' + f[3] + '</span>' +
        '<span' + (f[5] === 'red' ? ' class="d-red"' : '') + '>' + f[4] + '</span></p>';
    }).join('') + '</div><p class="d-fd__path">PRINT-SRV01 ▸ jobs ▸ 2023 ▸ BROWNIE <span>13 items, 1 selected</span></p></div></div>';
    return h;
  }

  /* --- the team chat ------------------------------------------------------ */
  function chat() {
    var h = '<div class="d-ch"><div class="d-ch__side">' + lights() + '<p class="d-ch__ws">Print shop ' + g('chevd') + '</p>' +
      '<p class="d-ch__h">Channels</p>' + ['general', 'prepress', 'production', 'shipping'].map(function (c) { return '<p class="d-ch__it' + (c === 'prepress' ? ' is-on' : '') + '"># ' + c + '</p>'; }).join('') +
      '<p class="d-ch__h">Direct messages</p><p class="d-ch__it">Laia Ferrer</p><p class="d-ch__it">Jordi Vidal</p></div>';
    h += '<div class="d-ch__main"><div class="d-ch__top"><b># prepress</b><span>8 members</span></div><div class="d-ch__msgs">' +
      '<div class="d-ch__m d-ch__ours">' + face('ac-m1') + '<div><p><b>Marc Puig</b><time>10:12</time></p><p>Which Brownie file goes to print? The drive has v3, FINAL and FINAL_2.</p></div></div>' +
      '<div class="d-ch__m">' + face('ac-m3') + '<div><p><b>Jordi Vidal</b><time>10:14</time></p><p>Planner says job 8812, the quote says Q-2041. Same order?</p></div></div>' +
      '<div class="d-ch__m">' + face('ac-m2') + '<div><p><b>Laia Ferrer</b><time>10:15</time></p><p>Same one. They paid this morning.</p></div></div>' +
      '</div><div class="d-ch__in">Message # prepress' + g('at') + '</div></div></div>';
    return h;
  }

  /* --- the planner ------------------------------------------------------------ */
  /* blocks: [row, from half-day, to half-day (Mon AM = 0 .. Fri PM = 9), label, colour, dashed] */
  var PLAN = [[0, 0, 2, '8809 Bezoya', 'g'], [0, 2, 3, '8790 Banc Sab.', 'o'], [0, 7, 8, 'MAINT', 'n', 1],
              [1, 1, 3, '8815 RUSH!!', 'r'], [1, 3, 4, '8812 Brownie', 'b', 0, 'ours'], [1, 6, 8, '8812 (cont.?)', 'b', 1],
              [2, 0, 4, '8801 Pans & Co', 'y'], [2, 5, 8, '8803', 'g'],
              [3, 4, 5, '8812 cut + lam.', 'b'], [3, 6, 7, '8809 cut', 'g']];
  function planner() {
    var h = title('Production Planner v2.3 — plan_week46.mdb');
    h += '<div class="d-pl__bar"><span class="d-btn3">&lt;&lt; Prev</span><b>Week 46 (13/11 – 17/11)</b><span class="d-btn3">Next &gt;&gt;</span>' +
         '<span class="d-btn3">Refresh</span><span class="d-btn3">Print plan</span><span class="d-btn3">Lock plan</span><span class="d-pl__sp"></span>Press: <span class="d-sel3">(all) ▾</span></div>';
    h += '<div class="d-pl__g"><div class="d-pl__hd"><span>Press</span>' + ['Mon 13/11', 'Tue 14/11', 'Wed 15/11', 'Thu 16/11', 'Fri 17/11'].map(function (d) { return '<span><b>' + d + '</b><small>AM</small><small>PM</small></span>'; }).join('') + '</div>';
    [['Printer 1', 'Latex 800W'], ['Printer 2', 'Latex 800W'], ['Printer 3', 'Latex 800W'], ['Cutter 1', 'finishing']].forEach(function (p, r) {
      h += '<div class="d-pl__row"><span><b>' + p[0] + '</b><small>' + p[1] + '</small></span><span class="d-pl__lane">' + PLAN.filter(function (b) { return b[0] === r; }).map(function (b) {
        return '<i class="d-pl__b d-pl__b--' + b[4] + (b[5] ? ' is-dash' : '') + (b[6] ? ' d-pl__ours' : '') + '" style="left:' + (b[1] * 10) + '%;width:' + ((b[2] - b[1]) * 10) + '%">' + esc(b[3]) + '</i>';
      }).join('') + '</span></div>';
    });
    h += '</div><div class="d-pl__un"><b>Unplanned:</b><span>8820 Liceu</span><span>8823 ???</span><span>8824 Condis rush</span></div>';
    h += '<div class="d-st3"><span>plan_week46.mdb is locked by JM — opened read-only</span><span>Last saved: LF 13/11 17:20</span></div>';
    return h;
  }

  /* --- the production board ------------------------------------------------------ */
  var CARDS = [['To print', '3', [['Condis banners', 'due 16/11 · MG'], ['Pans&amp;Co stickers (reprint?)', 'due 17/11 · JM', 'WAITING', 'w'], ['8823 ???', 'no date · nobody']]],
               ['Printing', '3 (limit 2)', [['Brownie banners 8812', 'due 14/11 · LF', 'RUSH', 'r', 'ours'], ['Bezoya rollups 8809', 'due 15/11 · MG'], ['Banc Sab. posters', 'due 14/11 · JM']]],
               ['Finishing', '2', [['Brownie - lam + cut', 'due 14/11 · MG', 'RUSH', 'r'], ['Liceu decal 8798', 'due 13/11 · JM', 'LATE', 'w']]],
               ['Ready', '2', [['Bezoya 8809 pallet', 'due 15/11 · MG'], ['Fund. Miró - tubes x3', 'due 14/11 · Marc']]]];
  function kanban() {
    var h = '<div class="d-kb__top">' + lights() + '<b>ProdBoard</b><span>Board</span><span>Archive</span><span>Settings</span><span class="d-kb__me">laia | Sign out</span></div>';
    h += '<div class="d-kb__sub"><b>Production board - Week 46</b><span>Show: <span class="d-sel3">All presses ▾</span></span><span class="d-kb__add">+ Add card</span></div>';
    h += '<div class="d-kb__cols">' + CARDS.map(function (c) {
      return '<div class="d-kb__col"><p class="d-kb__h"><b>' + c[0] + '</b><span>' + c[1] + '</span></p>' + c[2].map(function (k) {
        return '<div class="d-kb__c' + (k[4] ? ' d-kb__ours' : '') + '"><b>' + k[0] + '</b><span>' + k[1] + '</span>' + (k[2] ? '<i class="d-kb__t d-kb__t--' + k[3] + '">' + k[2] + '</i>' : '') + '</div>';
      }).join('') + '</div>';
    }).join('') + '</div>';
    h += '<div class="d-kb__foot"><span>Last edited by LF at 10:40. Changes are saved when you click Save board.</span><span class="d-btn3">Save board</span></div>';
    return h;
  }

  /* --- the dispatch log --------------------------------------------------------------- */
  var DNS = [['DN-4471', 'Brownie', 'SEUR', 'Dispatched', '8812? Q-2041?', 'ours'], ['DN-4470', 'BEZOYA S.A.', 'Own van', 'Dispatched', 'job 8809'],
             ['DN-4469', 'Banc Sabadell', 'MRW', 'Delivered?', 'ask carrier', 'red'], ['DN-4468', 'CONDIS', 'Own van', 'Delivered', ''],
             ['DN-4467', 'Pans &amp; Co', 'SEUR', 'Dispatched', 'stickers']];
  function dispatch() {
    var h = title('PrintShop Dispatch — Intranet');
    h += '<div class="d-dp__hd"><p><b>PrintShop Dispatch</b><span>Internal logistics module v1.8</span></p><span>User: marc &nbsp;|&nbsp; Logout</span></div>';
    h += '<div class="d-dp__nav"><b>Dispatch log</b><span>New delivery note</span><span>Carriers</span><span>Customers</span><span>Reports</span><span>Admin</span></div>';
    h += '<div class="d-dp__form"><b>Enter delivery</b><p><span>Delivery note</span><i>DN-4471</i><span>Customer</span><i>Brownie</i></p>' +
         '<p><span>Carrier</span><i>SEUR (typed)</i><span>Tracking no.</span><i>0912 8873 4410</i></p>' +
         '<p class="d-dp__act"><span class="d-btn3">Save</span><span class="d-btn3">Print DN</span><span class="d-btn3">Clear</span><em>Job reference is not stored. Write it in Remarks.</em></p></div>';
    h += '<table class="d-dp__t"><tr><th>DN</th><th>Customer</th><th>Carrier</th><th>Status</th><th>Remarks</th></tr>' + DNS.map(function (d) {
      return '<tr' + (d[5] === 'ours' ? ' class="d-dp__ours"' : '') + '><td>' + d[0] + '</td><td>' + d[1] + '</td><td>' + d[2] + '</td><td' + (d[5] === 'red' ? ' class="d-red d-bold"' : '') + '>' + d[3] + '</td><td>' + d[4] + '</td></tr>';
    }).join('') + '</table>';
    h += '<div class="d-dp__foot"><span>Showing 5 of 1.482 records &nbsp; &lt;&lt; 1 2 3 … 297 &gt;&gt;</span><span>Best viewed at 1024 × 768</span></div>';
    return h;
  }

  /* --- the weekly report ----------------------------------------------------------- */
  var REP = [['BANC SABA', '-', '62,4', '-', '62,4', '1'], ['BEZOYA', '118,0', '-', '-', '118,0', '2'], ['BROWNIE', '-', '1,2', '-', '1,2', '1', 'ours'],
             ['CONDIS', '-', '41,5', '-', '41,5', '1'], ['PANS & CO', '-', '-', '12,6', '12,6', '1']];
  function reports() {
    var h = title('Report Viewer — ProdSummary_Weekly.rpt');
    h += '<div class="d-rp__bar">Week <span class="d-sel3">46 ▾</span> Customer <span class="d-sel3">(All) ▾</span> Press <span class="d-sel3">(All) ▾</span><span class="d-btn3">View Report</span>' +
         '<span class="d-pl__sp"></span>Export: <span class="d-btn3">CSV</span><span class="d-btn3">XLS</span><span class="d-btn3">PDF</span></div>';
    h += '<div class="d-rp__bg"><div class="d-rp__pg"><p class="d-rp__t">WEEKLY PRODUCTION SUMMARY</p><p class="d-rp__s"><span>Week 46 (13/11/2023 - 17/11/2023) &nbsp; Units: m² printed</span><span>PrintShop S.L.</span></p>';
    h += '<div class="d-rp__body"><table class="d-rp__tb"><tr><th>Customer</th><th>Printer 1</th><th>Printer 2</th><th>Printer 3</th><th>Total m²</th><th>Jobs</th></tr>' + REP.map(function (r) {
      return '<tr' + (r[6] ? ' class="d-rp__ours"' : '') + '>' + r.slice(0, 6).map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>';
    }).join('') + '<tr class="d-rp__tot"><td>TOTAL</td><td>118,0</td><td>105,1</td><td>12,6</td><td>235,7</td><td>6</td></tr></table>';
    h += '<div class="d-rp__ch"><b>m² printed by press</b><span class="d-rp__bars"><i style="height:90%"></i><i style="height:80%"></i><i style="height:12%"></i></span><span class="d-rp__x"><span>P1</span><span>P2</span><span>P3</span></span></div></div>';
    h += '<p class="d-rp__n">* Reprints are not separated. Jobs counted per press, not per order.<br>* Ink usage and shipping not included in this report.</p>';
    h += '<p class="d-rp__f"><span>Data last refreshed: 10/11/2023</span><span>Page 1 of 3</span></p></div></div>';
    return h;
  }

  /* [key, builder, design width, height, at rest: x, y as fractions of the Safari window, Mission Control cell] */
  var WINS = [['sheet', sheet, 612, 360, .08, .33, 0], ['mail', mail, 520, 300, .57, .11, 1], ['files', files, 620, 330, .34, .44, 2], ['chat', chat, 440, 270, .66, .64, 3],
              ['planner', planner, 640, 322, .03, .15, 5], ['kanban', kanban, 580, 330, .48, .26, 6], ['dispatch', dispatch, 560, 330, .6, .42, 7], ['reports', reports, 540, 330, .27, .19, 8]];
  var LABELS = [['Quotes_MASTER_2023 (2).xls', 'Q-2041 · Sent'], ['Inbox', 'Paid'], ['BROWNIE', 'v3? FINAL? FINAL_2?'], ['# prepress', 'Which file?'],
                ['PrintOS', 'Job ID n/a'], ['Production Planner', 'Job 8812 (cont.?)'], ['ProdBoard', '8812 · Rush'], ['PrintShop Dispatch', 'DN-4471 · 8812?'], ['Weekly summary', 'Not counted per order']];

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
      e.innerHTML = '<b>' + esc(l[0]) + '</b><span>' + esc(l[1]) + '</span>';
      root.appendChild(e); return e;
    });
    host.appendChild(root);
    var L = null, last = {};

    /* the places: rest (fractions of the Safari window), the Mission Control cell (a 3 x 3 grid above the card's corner, Safari in the middle) */
    function layout(W, H, win) {
      var s = win[2] / BASE;
      var rest = WINS.map(function (w) { return [win[0] + w[4] * win[2], win[1] + w[5] * win[3], s]; });
      var gx = W * .05, gy = H * .035, gw = W * .9, gh = H * .72, cw = gw / 3, ch = gh / 3, pad = 14, lab = 40;
      function cell(n, sz) {
        var c = n % 3, r = Math.floor(n / 3), k = Math.min((cw - 2 * pad) / sz[0], (ch - 2 * pad - lab) / sz[1]);
        return [gx + c * cw + (cw - sz[0] * k) / 2, gy + r * ch + pad + (ch - 2 * pad - lab - sz[1] * k) / 2, k, sz[0] * k, sz[1] * k];
      }
      var grid = WINS.map(function (w) { return cell(w[6], [w[2], w[3]]); }), safari = cell(4, [win[2], win[3]]);
      L = { s: s, rest: rest, grid: grid, win: win };
      labs.forEach(function (e, n) { var q = n === 4 ? safari : grid[n < 4 ? n : n - 1]; e.style.left = (q[0] + q[3] / 2) + 'px'; e.style.top = (q[1] + q[4] + 8) + 'px'; });
      last = {};
      return { grid: safari };
    }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function set(st) {
      if (!L) return;
      var spread = st.spread || 0;
      els.forEach(function (e, n) {
        var w = WINS[n], r = L.rest[n], q = L.grid[n];
        var x = lerp(r[0], q[0], spread), y = lerp(r[1], q[1], spread), k = lerp(r[2], q[2], spread);
        var f = st.into ? st.into[n] || 0 : 0;   /* flying into its place in the one window: its centre to the target, shrinking to nothing */
        if (f > 0 && st.targets) {
          var cx = lerp(x + w[2] * k / 2, st.targets[n][0], f), cy = lerp(y + w[3] * k / 2, st.targets[n][1], f), k1 = k * lerp(1, .04, f);
          x = cx - w[2] * k1 / 2; y = cy - w[3] * k1 / 2; k = k1;
        }
        var o = st.open ? st.open[n] : 1, g0 = .86 + .14 * o;   /* opening: it grows from a little smaller, as macOS opens a window */
        var tr = 'translate3d(' + x.toFixed(1) + 'px,' + (y + (1 - o) * 18).toFixed(1) + 'px,0) scale(' + (k * g0).toFixed(4) + ')';
        if (last['t' + n] !== tr) { last['t' + n] = tr; e.style.transform = tr; }
        var vis = o > 0 && f < 1;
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
