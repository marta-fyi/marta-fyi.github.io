/* HP PrintOS Production Hub -- the promo: one order, #39208, through four teams and
 * back to the client.
 *
 * One master timeline in real seconds, played once: Accounts, Production,
 * Operations, Shipping -- which ends on the client's side, with the automatic
 * "on its way" email and its tracker -- and Insights, the owner's week: the
 * bars the order adds to grow in indigo, a free slot is offered with the same
 * slide-to-confirm as Operations, and the next order arrives -- then holds with Replay. The
 * timeline is a pure function of time: seek(t) writes every element's
 * transform and opacity for that instant and nothing else, so playing,
 * jumping, replaying and reduced motion are all just seek().
 *
 * Grammar:
 *   - Only the order token travels between stages: artwork (3:4), mint bar,
 *     #39208, the order's state as a pill and, under it, the last three
 *     states it passed through; always the same size, moved by translation
 *     alone. The token is the shared record made visible: at each team's
 *     beat a new state rolls in on top, the old one steps down into the
 *     history, and every team sees the same record.
 *   - In Production the order splits: each part leaves the token at the size
 *     of its slot and travels straight into it.
 *   - Every stage change is the same 1.1 s: satellites out (0-180 ms),
 *     primary card out to the left (200-450), token travels with the rail in
 *     sync (from 300), next card in from the right (500-950), while the
 *     token is still travelling, so the stage is never empty.
 *   - Tokens: enter 450 ms cubic-bezier(.22,1,.36,1) + 16 px; exit 250 ms
 *     (satellites 180) cubic-bezier(.55,0,1,.45); travel
 *     cubic-bezier(.65,0,.35,1) at 300/450/550 ms by distance.
 *   - Holds of 1.5 s on each stage's final frame, 2 s on the last.
 *   - Times are written from each stage's transition start (T1-T3, CL), so
 *     a stage can be retimed without touching the ones after it by hand.
 *
 * Two authored frames share one choreography, both sized with container
 * query units (no transform scaling, so text renders crisp):
 *   desktop  600x760 design px (>= 768px)
 *   mobile   340x780 design px, the same story laid out narrow (< 768px)
 *
 * Geometry is kept in design px; the engine converts to CSS px at draw time.
 * Time, tracks, the rail, playback and the QA hook (window.__promo) live in
 * the shared engine, work/_shared/promo.js; this file is content only.
 */
(function () {
  'use strict';

  var A = '/assets/promo/';
  /* The clock. Each stage starts a calm hold after the last beat of the one
     before, so stretching a beat moves everything after it. Motions keep
     their engine durations; the pace lives in the gaps between beats.
     Accounts: the quote reads, then it is accepted and paid, the account
     manager is asked to approve it, and the order queues. */
  var ACC = 4.9, APPR = ACC + .8, QUE = APPR + .9;
  var T1 = QUE + 1.9;                        /* to Production */
  /* Production: the slots light, the order splits, the parts take them. */
  var LIT = T1 + 1.4;                        /* the two free slots light up */
  var SPLIT = LIT + .8;                      /* the parts leave the token */
  var SPLIT_TRAVEL = .55;                    /* fixed, so desktop and mobile share one clock */
  var FILL = [0, 1].map(function (k) { var f0 = SPLIT + .1 + k * .15 + SPLIT_TRAVEL; return [f0, f0 + .35]; });
  /* The time line, [seconds, minutes after 09:00]: it sweeps to 10:45, the end
     of the print, holds for the print-done notice, then moves on to 11:30, the
     end of the cut. The line's track and the pill's clock both read it. */
  var N0 = FILL[1][1] + .6;
  var NOW = [[N0, 0], [N0 + .9, 105], [N0 + 2.5, 105], [N0 + 3.2, 150]];
  var PRINTED = NOW[1][0], CUT = NOW[3][0];
  var T2 = CUT + 1.8;                        /* to Operations */
  /* Operations: the menu, Notify courier, the request sent, the task done. */
  var MENU = T2 + 1.1, COUR = MENU + 1.3, SENT = COUR + 1.0, KNOB = SENT + 1.0;
  var T3 = KNOB + .9 + 1.7;                  /* to Shipping */
  /* Shipping: picked up and shipped; then, at CL, the client's email. */
  var SHIPPED = T3 + 1.0, CL = T3 + 3.2;
  var T4 = CL + 4.3;                         /* to Insights */
  /* Insights: the shop's week, as the owner sees it. The order's parts land in
     Monday's capacity, the order lands in time to ship, a free slot lights up,
     it is offered as rush, and the next order arrives. */
  var CAPB = T4 + 1.9, LEADB = CAPB + 1.7, GAPB = LEADB + 1.7, TAP = GAPB + 1.6;
  var FILL4 = TAP + 1.0, NEWB = TAP + 1.6;          /* after the slide confirms */
  var END = NEWB + 2.6;
  var FRAME_T = [T1 - .05, T2 - .05, T3 - .05, T4 - .05, END - .05];   /* each stage's final frame */
  var TRANS_IN = [null, T1, T2, T3, T4];                               /* start of the transition into each stage */
  var STAGE_W = { d: 568, m: 316 };               /* design width of the white stage */
  var STAGES = ['Accounts', 'Production', 'Operations', 'Shipping', 'Insights'];
  /* the fifth caption replaces the fourth when the story moves to the client */
  var CAPTIONS = ['Files, quote and payment', 'Fits into the gaps',
                  'Ready for pickup', 'Shipped and tracked', 'The client is told, automatically',
                  'Monitor and improve capacity'];
  /* the order's state, carried on the token, and when each one is reached */
  var STATES = ['New order', 'Accepted', 'Queued', 'Scheduled', 'Printed', 'Ready to ship', 'Courier notified', 'Shipped'];
  /* the same states as they read in the history: done steps, time first. A
     rush order, all on 22/04: in at 08:12, on the 09:45 print, out at 17:56. */
  var HISTORY = [['08:12', 'New order'], ['08:31', 'Accepted'], ['08:40', 'Queued'], ['09:02', 'Scheduled'],
                 ['10:45', 'Printed'], ['11:30', 'Ready to ship'], ['14:05', 'Courier notified']];
  var HIST_N = 3, HIST_L = 15;                    /* lines of history kept, and their pitch in design px */
  var DESCRIPTION = 'One order, #39208, moving through four teams and back to the client. Its card shows the current state and the states it has passed through, updating as each team acts. ' +
    'Accounts: the client uploads AW_Campaign_2024.AI, the €580,00 quote is accepted by John Walters and paid by credit card, the account manager is asked to approve it for production, and the order is queued. ' +
    'Production: in a schedule already full of other orders, the two free slots it needs light up, a print slot on Printer 2 and the cutting slot on Cutter 1 right after it, and the order splits into its print job and its cutting job, which fill them. The print finishes at 10:45 and the order is ready for cutting on Cutter 1; the cut finishes at 11:30 and it is ready to pack and ship. ' +
    'Operations: on the job Akatsuki Asuma Mogato, the courier is notified that the order is packed and ready for pickup at Sant Cugat, and the task is marked done. ' +
    'Shipping: Seur picks the order up at Sant Cugat on 22/04/2024 at 17:56 and it is shipped. ' +
    'Back at the client, John Walters at Brownie gets an automatic email that the order is on its way, with his own tracker, delivery on 23/04, and a link to follow it. ' +
    'Insights: the shop owner sees the week. The order\'s print and cut land in Monday\'s capacity, taking Printer 2 from 89% to 91% and Cutter 1 from 76% to 78%, and the order joins the 23 shipped the same day, against an average of 1,2 days. ' +
    'Printer 2 is free on Thursday from 14:00 to 17:00, room for 4 banner orders; the owner offers it as rush slots, the slot fills, Printer 2 reaches 97%, and a new rush order, #39241, arrives.';

  /* --- icons ----------------------------------------------------------- */
  var ICONS = {
    close:  '<path d="M6 6l12 12M18 6 6 18"/>',
    check:  '<path d="M5 12.5 9.8 17 19 7.5"/>',
    checkc: '<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.2 2.5 2.4 4.9-5"/>',
    upload: '<path d="M12 15V4.5M8 8.5l4-4 4 4"/><path d="M4.5 14v3.5A2 2 0 0 0 6.5 19.5h11a2 2 0 0 0 2-2V14"/>',
    fileup: '<path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5l-5-5Z"/><path d="M13.5 3.5v5h5M12 17.5v-6M9.5 14l2.5-2.5 2.5 2.5"/>',
    quote:  '<path d="M6.5 3.5h11v17l-2.2-1.5-2.1 1.5-2.2-1.5-2.2 1.5-2.3-1.5V3.5Z"/><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3"/>',
    mail:   '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/>',
    pin:    '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/>',
    bell:   '<path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.5 5.5 1.5 5.5H5S6.5 14 6.5 10Z"/><path d="M10 18.5a2.2 2.2 0 0 0 4 0"/>',
    assign: '<circle cx="9.5" cy="7.5" r="3.5"/><path d="M3 20c0-3.3 2.9-6 6.5-6 1 0 2 .2 2.8.6"/><circle cx="17.5" cy="16.5" r="4.5"/><path d="M17.5 14.5v4M15.5 16.5h4"/>',
    pencil: '<path d="M4 20h4L19.3 8.7a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="M15.5 6.5 17.5 8.5"/>',
    truck:  '<path d="M3.5 15.5v-9h10v9M13.5 9.5h3.8l3.2 3.4v2.6h-1.2M9.6 15.5h5.6"/><circle cx="7.5" cy="16.5" r="1.9"/><circle cx="17.3" cy="16.5" r="1.9"/>',
    calalert:'<rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4M12 13v3"/><circle cx="12" cy="18" r=".6" fill="currentColor" stroke="none"/>',
    cal:    '<rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/>',
    chev:   '<path d="M9 5.5 15.5 12 9 18.5"/>',
    chart:  '<path d="M4.5 19.5h15"/><path d="M7.5 16v-4.5M12 16V7M16.5 16v-7"/>',
    dots:   '<circle cx="12" cy="5.5" r="1.35" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.35" fill="currentColor" stroke="none"/>'
  };
  var E = window.PromoEngine;
  var ic = E.icons(ICONS), U = E.U, at = E.at, ext = E.ext, LIFT = E.LIFT;

  /* --- components ------------------------------------------------------ */
  function slot(key, extra) { return '<span class="slot' + (extra ? ' ' + extra : '') + '" data-a="' + key + '"></span>'; }

  function uploadCard(x, y, w, M) {
    var row = M
      ? '<p class="frow__n" style="margin-bottom:' + U(8) + '">AW_Campaign_2024.AI · <span class="num">21,3 MB</span></p><div class="frow">' + slot('slot-up') +
        '<span class="pc" data-a="pcheck">' + ic('check') + '</span></div>'
      : '<div class="frow">' + slot('slot-up') + '<div><p class="frow__n">AW_Campaign_2024.AI</p><p class="frow__s num">21,3 MB</p></div>' +
        '<span class="pc" data-a="pcheck">' + ic('check') + '</span></div>';
    return '<div class="c" data-a="up" style="' + at(x, y, w) + '">' + LIFT +
      '<div class="ch"><span class="ch__tile">' + ic('upload') + '</span><p class="ch__t">Upload files</p>' +
      '<span style="font-size:' + U(13) + ';color:var(--grey)">#39208</span>' + ic('close', 'ch__x') + '</div>' +
      '<div class="drop"' + (M ? ' style="height:' + U(124) + ';padding:0 ' + U(16) + ';text-align:center"' : '') + '><span class="drop__hl" data-a="drophl"></span><span class="drop__i" data-a="dropi">' + ic('fileup') + '</span>' +
      '<p>Drag &amp; drop your files here or <a>choose file</a></p><p style="font-size:' + U(12) + ';color:var(--grey)">500 MB max file size.</p></div>' +
      '<div data-a="frowup" style="margin-top:' + U(16) + '">' + row + '<div class="prog"><i data-a="pfill"></i></div></div>' +
      '</div>';
  }
  function dropPill() {
    return '<span class="fpill at" data-a="pill" style="gap:' + U(8) + ';padding-left:' + U(4) + '">' + LIFT +
      '<img src="' + A + 'art-39208.webp" alt="" style="width:' + U(16) + ';height:' + U(22) + ';object-fit:cover;border-radius:' + U(4) + '">AW_Campaign_2024.AI</span>';
  }

  function orderCard(x, y, w, M) {
    return '<div class="c" data-a="order" style="' + at(x, y, w) + '">' + LIFT +
      '<div class="ch"><p class="ch__t">Order details</p><span class="pill pill--mint" data-a="queued">Queued</span></div>' +
      '<div class="fr"><span>Client</span><span>Brownie</span></div>' +
      '<div class="fr"><span>Order ID</span><span>#39208</span></div>' +
      (M ? '' :                             /* narrow: fine print goes, so the taller token clears the quote */
      '<div class="fr"><span>Job type</span><span>Banner</span></div>' +
      '<div class="fr"><span>Priority</span><span><span class="pill pill--coral">High</span></span></div>') +
      '<div class="hr"></div>' + slot('slot-order') +
      '</div>';
  }

  function quoteCard(x, y, w, M) {
    var lines = [[M ? 'Print <em>× 10</em>' : 'Print · NEPTUNE_Vinyl_345x543 <em>× 10</em>', '€420,00'],
                 ['Lamination <em>× 10</em>', '€90,00'], ['Cutting', '€45,00'], ['Packaging', '€25,00']];
    return '<div class="c" data-a="quote" style="' + at(x, y, w) + ';padding:' + U(18) + ' ' + U(16) + '">' + LIFT +
      '<div class="ch"><span class="ch__tile">' + ic('quote') + '</span><p class="ch__t">Quote</p>' +
      '<span class="stack" style="overflow:hidden"><span class="pill pill--sent" data-a="sent">Sent</span><span class="pill pill--mint" data-a="accepted">Accepted</span></span></div>' +
      '<p class="qby" data-a="qby">Accepted by John Walters</p>' +
      lines.map(function (l, i) { return '<div class="ql" data-a="ql' + i + '"><span>' + l[0] + '</span><span class="num">' + l[1] + '</span></div>'; }).join('') +
      '<div class="qt" data-a="qt"><span>Total</span><span class="num">€580,00</span></div>' +
      '<div class="chips" style="margin-top:' + U(16) + '"><span class="chip">PayPal</span>' +
      '<span class="stack"><span class="chip">Credit card</span><span class="chip chip--on" data-a="cardon">Credit card' + ic('checkc') + '</span></span>' +
      (M ? '' : '<span class="chip">Wire transfer</span>') + '</div>' +
      '</div>';
  }

  function toast(key, x, y, w, kind, title, sub) {
    return '<div class="toast" data-a="' + key + '" style="' + at(x, y, w) + '">' +
      '<span class="toast__i toast__i--' + kind + '">' + ic(kind === 'ok' ? 'check' : 'bell') + '</span>' +
      '<div><p class="toast__t">' + title + '</p><p class="toast__s">' + sub + '</p></div>' + ic('close', 'ch__x') + '</div>';
  }

  /* a job card: an order, or one part of it, on the schedule */
  function job(o) {
    return '<div class="job' + (o.cls ? ' ' + o.cls : '') + '"' + (o.a ? ' data-a="' + o.a + '"' : '') +
      ' style="' + at(o.x, o.y, o.w, o.h) + '">' + LIFT +
      '<span class="job__bar" style="background:var(--o-' + o.order + ')"></span>' +
      (o.noArt ? '' : '<img class="job__art" src="' + A + 'art-' + o.order + '.webp" alt="">') +
      '<div class="job__b"><p class="job__id">' + o.id + '</p>' + (o.nm ? '<p class="job__nm">' + o.nm + '</p>' : '') + '</div>' +
      (o.ok ? '<span class="job__ok" data-a="' + o.ok + '">' + ic('check') + '</span>' : '') + '</div>';
  }

  /* --- the schedule: Printer 1, Printer 2, Cutter 1, 09:00-12:00 ------- */
  var GEO = {
    d: { laneX: [70, 230, 390], laneW: 154, t0: 230, pxH: 122, headY: 148, gridX: 64, gridW: 484, tickX: 20, pillX: 12, bottom: 604, chip: [20, 16] },
    m: { laneX: [52, 140, 228], laneW: 84, t0: 228, pxH: 122, headY: 142, gridX: 46, gridW: 266, tickX: 2, pillX: 0, bottom: 606, chip: [12, 12], m: true }
  };
  function ty(g, hhmm) { var p = hhmm.split(':'); return g.t0 + ((+p[0] - 9) + (+p[1]) / 60) * g.pxH; }
  function lane(g, l, from, to) {
    var y = ty(g, from) + 2, pad = g.m ? 2 : 4;
    return { x: g.laneX[l] + pad, y: y, w: g.laneW - pad * 2, h: ty(g, to) - 2 - y };
  }
  /* an empty slot the order can take: a quiet dashed outline in the lane */
  function gap(g, l, from, to, key) { var r = lane(g, l, from, to); return '<span class="gap" data-a="' + key + '" style="' + at(r.x, r.y, r.w, r.h) + '"></span>'; }
  var STATIONS = [['Printer 1', 'HP Latex 800W', 'printer'], ['Printer 2', 'HP Latex 800W', 'printer'], ['Cutter 1', 'CutterX 231M', 'cutter']];

  function schedule(g) {
    var s = '', narrow = g.m ? { cls: 'job--m', noArt: true } : {};
    ['09:00', '10:00', '11:00', '12:00'].forEach(function (t, i) {
      s += '<span class="tick num" data-a="tick' + i + '" style="' + at(g.tickX, ty(g, t)) + '">' + t + '</span>' +
           '<span class="grid" style="' + at(g.gridX, ty(g, t), g.gridW) + '"></span>';
    });
    g.laneX.forEach(function (x) { s += '<span class="lane" style="' + at(x - (g.m ? 2 : 3), g.t0 - 16, null, g.bottom - g.t0) + '"></span>'; });
    /* a full day: the other two orders each print, then cut, on every machine.
       The only room is Printer 2 09:45-10:45 and Cutter 1 straight after.
       They step back once #39208's slots light up. */
    [[0, '09:00', '10:15', '98410', 'Print'], [0, '10:15', '12:00', '618716', 'Print'],
     [1, '09:00', '09:45', '618716', 'Print'], [1, '10:45', '12:00', '98410', 'Print'],
     [2, '09:45', '10:45', '618716', 'Cutting'], [2, '11:30', '12:00', '98410', 'Cutting']].forEach(function (j, k) {
      s += job(ext(ext(lane(g, j[0], j[1], j[2]), { order: j[3], id: '#' + j[3], nm: j[4], a: 'oj' + k }), narrow));
    });
    /* headers before the parts: a part drops over its station into the lane, like a dragged card */
    STATIONS.forEach(function (st, i) {
      s += '<div class="st' + (g.m ? ' st--m' : '') + '" style="' + at(g.laneX[i], g.headY, g.laneW) + '"><img src="' + A + 'station-' + st[2] + '.webp" alt="">' +
        '<div><p class="st__n">' + st[0] + '</p>' + (g.m ? '' : '<p class="st__m">' + st[1] + '</p>') + '</div>' +
        '</div>';
    });
    s += gap(g, 1, '09:45', '10:45', 'gap1') + gap(g, 2, '10:45', '11:30', 'gap2');
    s += job(ext(ext(lane(g, 1, '09:45', '10:45'), { order: '39208', id: '#39208-01', nm: 'Print', a: 'p1', ok: 'p1ok' }), narrow));
    s += job(ext(ext(lane(g, 2, '10:45', '11:30'), { order: '39208', id: '#39208-02', nm: 'Cutting', a: 'p2', ok: 'p2ok' }), narrow));
    var y = ty(g, '11:30');
    s += '<div data-a="now" style="position:absolute;inset:0"><span class="now" style="' + at(g.gridX, y, g.gridW) + '"></span>' +
         '<span class="tpill num" data-a="clock" style="' + at(g.pillX, y) + '">11:30</span></div>';
    s += slot('slot-sched', 'slot--ghost" style="' + at(g.chip[0], g.chip[1]));
    return '<div data-a="sched" style="position:absolute;inset:0">' + s + '</div>';
  }

  function doneCard(x, y, w) {
    return '<div class="done" data-a="done" style="' + at(x, y, w) + '">' + LIFT +
      slot('slot-done') + '<span class="done__dots" data-a="dots">' + ic('dots') + '</span>' +
      '<p class="done__ey" style="margin-top:' + U(14) + '">Job</p><p class="done__nm">Akatsuki Asuma Mogato</p><p class="done__sp">NEPTUNE_Vinyl_345x543</p>' +
      '<span class="due">' + ic('cal') + '<span class="num">Due 23/04/2024</span></span>' +
      '<div class="slide" data-a="slide"><span class="knob" data-a="knob">' + ic('check') + '<span class="knob--ok" data-a="knobok">' + ic('check') + '</span></span>' +
      '<span class="slide__l" data-a="slabel">Drag to mark done<span class="slide__chev">' + ic('chev') + ic('chev') + ic('chev') + '</span></span>' +
      '<span class="slide__done" data-a="sdone">Marked as done</span></div></div>';
  }

  function taskMenu(x, y, w) {
    var rows = [['assign', 'Assign'], ['truck', 'Notify courier', 1], ['pencil', 'Reminder notification'], ['calalert', 'Due date']];
    return '<div class="c menu" data-a="menu" style="' + at(x, y, w) + '">' + LIFT +
      '<div class="ch"><p class="ch__t">Task actions</p>' + ic('close', 'ch__x') + '</div>' +
      rows.map(function (r) {
        return '<div class="mi">' + (r[2] ? '<span class="mi__hl" data-a="courhl"></span>' : '') + '<span class="mi__i">' + ic(r[0]) + '</span><span>' + r[1] + '</span></div>';
      }).join('') + '</div>';
  }

  /* the notice the courier gets: packed, and ready to collect */
  function courierCard(x, y, w) {
    return '<div class="c cour" data-a="cour" style="' + at(x, y, w) + '">' + LIFT +
      '<div class="ch"><span class="ch__tile">' + ic('truck') + '</span>' +
      '<div class="mail__h"><p class="ch__t">Pickup request</p><p class="mail__to">To Seur · Courier</p></div>' +
      '<span class="pill pill--mint" data-a="csent">Sent</span></div>' +
      '<p class="cour__b">Order #39208 is packed and ready for pickup at Sant Cugat today, 22/04.</p></div>';
  }

  /* Shipping, inside: the courier has it. The tracker is the client's, in the email. */
  function shipmentCard(x, y, w, M) {
    return '<div class="c" data-a="track" style="' + at(x, y, w) + '">' + LIFT +
      '<div class="ch"><span class="ch__tile">' + ic('pin') + '</span><p class="ch__t">Shipment</p>' +
      '<span class="pill pill--mint" data-a="shp">Shipped</span></div>' +
      '<div class="frow">' + slot('slot-track') + '<div><p class="frow__n">Seur</p><p class="frow__s">Banner × 10</p></div></div>' +
      '<p class="upd__h">Updates</p>' +
      (M ? '<div class="upd upd--2"><span class="h">Date</span><span class="h">Event</span>' +
           '<span class="r num" data-a="ur0">22/04/2024 - 17:56<br>Sant Cugat, ES</span>' +
           '<span class="r" data-a="ur1"><span class="ev">Picked up</span><br>Carrier: Seur</span></div>'
         : '<div class="upd"><span class="h">Date</span><span class="h">Location</span><span class="h">Event</span>' +
           '<span class="r num" data-a="ur0">22/04/2024 - 17:56</span><span class="r" data-a="ur1">Sant Cugat, ES</span>' +
           '<span class="r" data-a="ur2"><span class="ev">Picked up</span><br>Carrier: Seur</span></div>') +
      '</div>';
  }

  /* the client's end: the automatic "on its way" email, with their own tracker */
  var MAIL_TRK = [['Ordered', '08:12'], ['Printed', '10:45'], ['Shipped', '17:56'], ['Delivery', '23/04']];
  function mailCard(x, y, w, M) {
    var pos = [0, 100 / 3, 200 / 3, 100];
    var nodes = pos.map(function (p, i) {
      return '<span class="trk__n" style="left:' + p + '%"></span>' +
        (i < 3 ? '<span class="trk__n trk__n--on" data-a="mn' + i + '" style="left:' + p + '%">' + ic('check') + '</span>' : '');
    }).join('');
    var labels = MAIL_TRK.map(function (l, i) {
      var align = i === 0 ? 'left:0' : i === 3 ? 'right:0;text-align:right' : 'left:' + pos[i] + '%;transform:translateX(-50%);text-align:center';
      return '<div class="trk__l" style="' + align + '"><p>' + l[0] + '</p><p class="num">' + l[1] + '</p></div>';
    }).join('');
    return '<div class="c mail" data-a="mail" style="' + at(x, y, w) + '">' + LIFT +
      '<div class="ch">' + (M ? '' : '<span class="ch__tile">' + ic('mail') + '</span>') +
      '<div class="mail__h"><p class="ch__t">Your order is on its way</p><p class="mail__to">To John Walters · Brownie</p>' +
      (M ? '<span class="pill pill--mint mail__auto" data-a="auto">Notified</span></div>'                /* narrow: under the recipient */
         : '</div><span class="pill pill--mint" data-a="auto">Notified</span>') + '</div>' +
      '<div class="mail__o' + (M ? ' mail__o--m' : '') + '">' + slot('slot-mail') + '<div><p class="mail__n">Banner × 10</p><p class="mail__s">Shipped with Seur, arriving 23/04</p></div></div>' +
      '<div class="trk"><i class="trk__fill" data-a="mfill"></i>' + nodes + '</div>' +
      '<div class="trk__labels mail__labels">' + labels + '</div>' +
      '<span class="mail__btn" data-a="mbtn">Track your order</span></div>';
  }

  /* --- Insights: the shop's week, as the owner sees it ------------------ */
  /* Capacity: each machine's week, Mon-Fri, how full each day is (%). #39208's
     print and cut grow Monday's bars, in indigo, so the change is what you see; Printer 2's Thursday has a free slot,
     14:00-17:00 of a 08:00-18:00 day. A machine's figure is its days' mean. */
  var CAP = [
    { n: 'Printer 1', days: [100, 95, 100, 95, 90] },
    { n: 'Printer 2', days: [85, 100, 100, 60, 100], add: 10, gap: [60, 30] },   /* the 1 h print */
    { n: 'Cutter 1',  days: [70, 80, 90, 60, 80], add: 7.5 }                     /* the 45 min cut */
  ];
  /* Orders shipped this week, by time to ship. #39208, in at 08:12 and out at
     17:56, joins the first. */
  var SHIP = [['Same day', 23], ['1 day', 41], ['2 days', 12], ['3+ days', 4]];
  var SHIP_H = { d: 52, m: 40 };                    /* the tallest column, design px */
  function capPct(c, withAdd, withGap) {
    var s = c.days.reduce(function (a, b) { return a + b; }, 0) + (withAdd ? c.add || 0 : 0) + (withGap && c.gap ? c.gap[1] : 0);
    return Math.round(s / c.days.length);
  }
  /* the figures that change, [seconds, value] keys, eased; read by onSeek */
  var COUNTS = {};
  function ownerCard(x, y, w, M) {
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var rows = CAP.map(function (c, r) {
      var segs = c.days.map(function (v, d) {
        var s = '<i class="own__bk" style="width:' + v + '%"></i>';
        /* the grown bar sits over the old one, at its new width, and scales out from it */
        if (d === 0 && c.add) s += '<i class="own__hl" data-a="oh' + r + '" style="width:' + (v + c.add) + '%"></i>';
        if (d === 3 && c.gap) s += '<i class="own__gap" data-a="ogap" style="left:' + c.gap[0] + '%;width:' + c.gap[1] + '%"></i>' +
                                   '<i class="own__hl" data-a="ohg" style="width:' + (c.gap[0] + c.gap[1]) + '%"></i>';
        return '<span class="own__day">' + s + '</span>';
      }).join('');
      return '<div class="own__row"><span class="own__n">' + c.n + '</span><span class="own__wk">' + segs + '</span>' +
        '<span class="own__pc num" data-a="pc' + r + '">' + capPct(c) + '%</span></div>';
    }).join('');
    var max = Math.max.apply(null, SHIP.map(function (s) { return s[1]; }));
    var H = SHIP_H[M ? 'm' : 'd'];
    var cols = SHIP.map(function (s, i) {
      return '<div class="own__col"><span class="own__cn num"' + (i === 0 ? ' data-a="tc0"' : '') + '>' + s[1] + '</span>' +
        '<span class="own__bar" style="height:' + U(s[1] / max * H) + '">' +
        (i === 0 ? '<i class="own__hlc" data-a="ohc" style="height:' + U((s[1] + 1) / max * H) + '"></i>' : '') + '</span>' +
        '<span class="own__cl">' + s[0] + '</span></div>';
    }).join('');
    var ship = '<div class="own__ship"><div class="own__h"><p>Time to ship</p><p class="own__hs">Average <span class="num">1,2</span> days</p></div>' +
      '<div class="own__cols">' + cols + '</div></div>';
    return '<div class="c own' + (M ? ' own--m' : '') + '" data-a="own" style="' + at(x, y, w) + '">' + LIFT +
      '<div class="ch">' + (M ? '' : '<span class="ch__tile">' + ic('chart') + '</span>') +
      '<div class="mail__h"><p class="ch__t">This week</p><p class="mail__to">Sant Cugat · <span class="num">22–26/04</span></p></div></div>' +
      '<div class="own__top">' + slot('slot-own') + ship + '</div>' +
      '<div class="own__capa"><div class="own__h"><p>Capacity</p></div>' +
      '<div class="own__row own__row--d"><span class="own__n"></span><span class="own__wk">' +
        days.map(function (d) { return '<span class="own__dl">' + d + '</span>'; }).join('') + '</span><span class="own__pc"></span></div>' +
      rows + '</div>' +
      '<div class="own__ins" data-a="oins">' +
      '<div class="own__it"><p>Printer 2 is free Thursday</p><p class="mail__to"><span class="num">14:00–17:00</span> · Fits 4 banner orders</p></div>' +
      /* the same slide-to-confirm as Operations' Drag to mark done, on a tint */
      '<div class="slide slide--tint own__slide" data-a="oslide"><span class="knob" data-a="oknob">' + ic('check') + '<span class="knob--ok" data-a="oknobok">' + ic('check') + '</span></span>' +
      '<span class="slide__l" data-a="oslabel">Offer rush slots<span class="slide__chev">' + ic('chev') + ic('chev') + ic('chev') + '</span></span>' +
      '<span class="slide__done" data-a="osdone">Offered</span></div></div>' +
      '</div>';
  }

  /* the order's record: artwork, id and state on top, its history under them */
  function token() {
    return '<div class="tokn" data-a="token"><i class="pm-lift" data-a="tokl"></i><span class="job__bar"></span>' +
      '<div class="tokn__main"><div class="tokn__top"><img src="' + A + 'art-39208.webp" alt=""><div class="tokn__b"><p class="num">#39208</p>' +
      '<span class="stack tokn__st">' + STATES.map(function (s, i) { return '<span class="tokn__pill" data-a="st' + i + '">' + s + '</span>'; }).join('') +
      '</span></div></div>' +
      '<div class="tokn__hist">' + HISTORY.map(function (h, i) {
        return '<p data-a="sh' + i + '">' + ic('check') + '<span class="num">' + h[0] + '</span>' + h[1] + '</p>';
      }).join('') +
      '</div></div></div>';
  }

  /* --- the two stages -------------------------------------------------- */
  function desktopStage() {
    return uploadCard(60, 70, 448) + dropPill() +
      orderCard(20, 24, 296) + quoteCard(240, 232, 308) +
      schedule(GEO.d) +
      doneCard(24, 40, 276) + taskMenu(312, 56, 240) + courierCard(24, 352, 524) +
      shipmentCard(60, 120, 448) + mailCard(60, 84, 448) + ownerCard(20, 64, 528) + token();
  }
  /* notifications float over the stage, unclipped */
  function desktopFloat() {
    return toast('t1', -12, 582, 360, 'req', 'Approve #39208 for production', 'Sent by Account Manager') +
      toast('t3', 208, 14, 352, 'ok', '#39208-01 printed', 'Ready for cutting on Cutter 1') +   /* in the strip beside the order */
      toast('t4', 208, 14, 352, 'ok', '#39208-02 cut', 'Ready to pack and ship') +
      toast('t5', -12, 582, 360, 'req', 'New rush order #39241', 'Thu 14:00 · Printer 2');
  }
  function mobileStage() {
    return uploadCard(12, 24, 292, true) + dropPill() +
      orderCard(12, 12, 292, true) + quoteCard(24, 300, 280, true) +
      schedule(GEO.m) +
      doneCard(12, 12, 292) + taskMenu(12, 320, 292) + courierCard(12, 320, 292) +
      shipmentCard(12, 58, 292, true) + mailCard(12, 40, 292, true) + ownerCard(12, 12, 292, true) + token();
  }
  function mobileFloat() {
    return toast('t1', -6, 600, 300, 'req', 'Approve for production', 'Sent by Account Manager') +   /* one line at 300 */
      toast('t3', -6, 600, 300, 'ok', '#39208-01 printed', 'Ready for cutting on Cutter 1') +
      toast('t4', -6, 600, 300, 'ok', '#39208-02 cut', 'Ready to pack and ship') +
      toast('t5', -6, 8, 300, 'req', 'New rush order #39241', 'Thu 14:00 · Printer 2');   /* narrow: over the header, clear of Offered */
  }

  /* --- motion, from the engine --------------------------------------- */
  var ENTER = E.ENTER, EXIT = E.EXIT, TRAVEL = E.TRAVEL, LIN = E.LIN, Track = E.Track;
  var D_IN = E.D_IN, D_OUT = E.D_OUT, D_SAT = E.D_SAT, travelDur = E.travelDur;
  var SETTLE = E.bez(.34, 1.45, .64, 1, 'cubic-bezier(.34,1.45,.64,1)');   /* a small overshoot, then rest */

  var ST_T = [null, ACC + .1, QUE, FILL[1][1], PRINTED, CUT, SENT, SHIPPED];   /* when each state is reached */

  function clockAt(t) {
    if (t <= NOW[0][0]) return NOW[0][1];
    for (var i = 1; i < NOW.length; i++) if (t < NOW[i][0]) {
      var a = NOW[i - 1], b = NOW[i]; return a[1] + (b[1] - a[1]) * TRAVEL((t - a[0]) / (b[0] - a[0]));
    }
    return NOW[NOW.length - 1][1];
  }

  /* --- choreography ---------------------------------------------------- */
  function choreography(q, rect, M) {
    var T = [], g = M ? GEO.m : GEO.d, i;
    function tr(name, keys) { var el = q(name); if (el) T.push(new Track(el, keys)); }
    /* card in from the right / out to the left, satellites out quicker */
    function cardIn(t0) { return [[t0, { o: 0, x: 16 }], [t0 + D_IN, { o: 1, x: 0 }]]; }
    function cardOut(t0, d) { return [[t0, { o: 1, x: 0 }], [t0 + (d || D_OUT), { o: 0, x: -16 }, EXIT]]; }
    function satOut(t0) { return [[t0, { o: 1, x: 0 }], [t0 + D_SAT, { o: 0, x: -12 }, EXIT]]; }
    function toastIn(t0) { return [[t0, { o: 0, y: 12 }], [t0 + D_IN, { o: 1, y: 0 }]]; }
    function toastOut(t0) { return [[t0, { o: 1, y: 0 }], [t0 + D_SAT, { o: 0, y: 8 }, EXIT]]; }
    function pop(t0) { return [[t0, { o: 0, s: .8 }], [t0 + D_IN, { o: 1, s: 1 }, SETTLE]]; }
    function rise(t0) { return [[t0, { o: 0, x: 8 }], [t0 + D_IN, { o: 1, x: 0 }]]; }

    /* layout-dependent positions, design px */
    var dropi = rect(q('dropi')), pill = q('pill'), pillW = rect(pill).w;
    /* hovering the drop zone: over its icon, which steps back while the file is there */
    var pillAt = [dropi.x + dropi.w / 2 - pillW / 2, dropi.y + dropi.h / 2 - 15];
    pill.style.left = U(pillAt[0]); pill.style.top = U(pillAt[1]);
    /* the file is dragged in from below the stage's edge, never sitting on the card */
    var pillFrom = { x: M ? 0 : 30, y: rect(pill.parentNode).h + 8 - pillAt[1] };
    var S = {};
    ['slot-up', 'slot-order', 'slot-sched', 'slot-done', 'slot-track', 'slot-mail', 'slot-own'].forEach(function (k) { S[k] = rect(q(k)); });
    var travel = rect(q('slide')).w - 12 - 44;

    /* the token: translation only, between slots. Each trip also moves the
       rail when it is a stage change, with the same start, duration, ease. */
    var tk = [[0, { o: 0, x: S['slot-up'].x, y: S['slot-up'].y }], [1.0, { o: 0 }], [1.2, { o: 1 }]];
    var rl = [[0, { sx: 0 }]], switches = [0], tl = [[0, { o: 0 }]];
    function trip(t0, from, to, railTo) {
      var d = travelDur(Math.hypot(S[to].x - S[from].x, S[to].y - S[from].y));
      tk.push([t0, { x: S[from].x, y: S[from].y }], [t0 + d, { x: S[to].x, y: S[to].y }, TRAVEL]);
      tl.push([t0, { o: 0 }], [t0 + .12, { o: 1 }], [t0 + d - .12, { o: 1 }], [t0 + d, { o: 0 }]);
      if (railTo != null) { /* a full rail stays a hair under 1: at exactly 1 the engine writes no
         transform, and the CSS default, scaleX(0), would empty the fill */
      rl.push([t0, { sx: railTo - 1 / 4 }], [t0 + d, { sx: Math.min(railTo, .99999) }, TRAVEL]); switches.push(t0 + d / 2); }
      return d;
    }

    /* The record, at each beat: the new state rolls in on top, the old one
       steps down out of the pill into the history, the history moves down a
       line, and the oldest line past three leaves. The token lifts as it
       changes, so the change is noticed wherever the token is. */
    STATES.forEach(function (s, k) {
      var keys = k === 0 ? [[0, { o: 1, y: 0 }]] : [[0, { o: 0, y: -8 }], [ST_T[k], { o: 0, y: -8 }], [ST_T[k] + .3, { o: 1, y: 0 }]];
      if (k < STATES.length - 1) keys.push([ST_T[k + 1], { o: 1, y: 0 }], [ST_T[k + 1] + .25, { o: 0, y: 8 }, EXIT]);
      tr('st' + k, keys);
      if (k === STATES.length - 1) return;
      var a = ST_T[k + 1], h = [[0, { o: 0, y: -6 }], [a + .1, { o: 0, y: -6 }], [a + .4, { o: 1, y: 0 }]];
      for (var j = 2; j <= HIST_N + 1; j++) {
        var tj = ST_T[k + j]; if (tj == null) break;
        if (j <= HIST_N) h.push([tj, { y: (j - 2) * HIST_L }], [tj + .35, { y: (j - 1) * HIST_L }, TRAVEL]);
        else h.push([tj, { o: 1, y: (HIST_N - 1) * HIST_L }], [tj + .3, { o: 0, y: (HIST_N - 1) * HIST_L + 8 }, EXIT]);
      }
      tr('sh' + k, h);
      tl.push([a - .05, { o: 0 }], [a + .05, { o: 1 }], [a + .55, { o: 1 }], [a + .7, { o: 0 }]);
    });

    /* Stage 1 -- Accounts. The first frame is drawn before play: no entrance. */
    tr('up', cardOut(2.1));
    tr('pill', [[0, { x: pillFrom.x, y: pillFrom.y, l: 1 }], [.3, { x: pillFrom.x, y: pillFrom.y }],
                [.85, { l: 1 }], [1.0, { x: 0, y: 0, l: 0 }, TRAVEL],
                [1.0, { o: 1, s: 1 }], [1.0 + D_SAT, { o: 0, s: .92 }, EXIT]]);
    tr('drophl', [[.7, { o: 0 }], [.85, { o: 1 }], [1.0, { o: 1 }], [1.0 + D_IN, { o: 0 }]]);   /* drag-over */
    tr('dropi', [[.7, { o: 1 }], [.85, { o: 0 }], [1.0, { o: 0 }], [1.0 + D_IN, { o: 1 }]]);
    tr('frowup', [[1.0, { o: 0 }], [1.0 + D_IN, { o: 1 }]]);
    tr('pfill', [[1.0, { sx: 0 }], [1.8, { sx: 1 }, TRAVEL]]);
    tr('pcheck', [[1.8, { o: 0, x: 8 }], [1.8 + D_IN, { o: 1, x: 0 }]]);
    trip(2.25, 'slot-up', 'slot-order');
    tr('order', cardIn(2.35).concat(cardOut(T1 + .2)));
    tr('quote', cardIn(3.0).concat(satOut(T1)));
    for (i = 0; i < 4; i++) tr('ql' + i, rise(3.1 + i * .08));
    tr('qt', rise(3.3));
    /* the client accepts and pays: Sent rolls up to Accepted as Credit card selects */
    tr('sent', [[ACC, { o: 1, y: 0 }], [ACC + .2, { o: 0, y: -10 }, EXIT]]);
    tr('accepted', [[ACC, { o: 0, y: 10 }], [ACC + .2, { o: 1, y: 0 }]]);
    tr('cardon', [[ACC, { o: 0 }], [ACC + .2, { o: 1 }]]);
    tr('qby', rise(ACC));
    /* then the account manager is asked to approve it for production, and it queues */
    tr('t1', toastIn(APPR).concat(toastOut(T1)));
    tr('queued', [[QUE, { o: 0, y: -6 }], [QUE + D_IN, { o: 1, y: 0 }]]);

    /* Transition 1 */
    trip(T1 + .3, 'slot-order', 'slot-sched', 1 / 4);

    /* Stage 2 -- Production. A full day first; then the other orders step
       back, the two free slots light up in order, print then cut, and the
       order splits: each part leaves the token already the size of its
       slot and travels straight into it. Nothing is dragged. */
    tr('sched', cardIn(T1 + .5).concat(cardOut(T2 + .2)));
    for (i = 0; i < 6; i++) tr('oj' + i, [[LIT, { o: 1 }], [LIT + .3, { o: .35 }]]);
    var from = S['slot-sched'];
    ['p1', 'p2'].forEach(function (n, k) {
      var f = FILL[k], lit = LIT + k * .12, g1 = rect(q('gap' + (k + 1))), go = SPLIT + .05 + k * .15;
      var dx = from.x - g1.x, dy = from.y - g1.y;   /* the part sits in its slot; it starts over the token */
      tr('gap' + (k + 1), [[lit, { o: 0, s: 1 }], [lit + .25, { o: 1 }], [f[0] - .3, { s: 1 }],
                           [f[0] - .12, { s: 1.03 }, ENTER], [f[0] + .06, { s: 1 }, EXIT],   /* pulse as the part lands */
                           [f[0], { o: 1 }], [f[1], { o: 0 }, EXIT]]);
      tr(n, [[0, { cp: 1, o: 0, x: dx, y: dy }], [SPLIT + k * .15, { o: 0 }], [SPLIT + k * .15 + .15, { o: 1 }],
             [go, { x: dx, y: dy }], [go + SPLIT_TRAVEL, { x: 0, y: 0 }, TRAVEL]]);
    });
    tl.push([SPLIT - .05, { o: 0 }], [SPLIT + .05, { o: 1 }], [FILL[1][0], { o: 1 }], [FILL[1][0] + .15, { o: 0 }]);   /* the token lifts while it splits */

    /* the time line, two beats: the print finishes at 10:45, the cut at 11:30 */
    function nowY(m) { return (m - 150) / 60 * g.pxH; }   /* offset from its 11:30 home */
    var nk = [[NOW[0][0] - .05, { o: 0, y: nowY(0) }], [NOW[0][0], { o: 1 }, LIN]];
    NOW.forEach(function (p) { nk.push([p[0], { y: nowY(p[1]) }, TRAVEL]); });
    tr('now', nk);
    tr('p1ok', [[PRINTED, { o: 0, s: .6 }], [PRINTED + D_IN, { o: 1, s: 1 }, SETTLE]]);
    tr('p2ok', [[CUT, { o: 0, s: .6 }], [CUT + D_IN, { o: 1, s: 1 }, SETTLE]]);
    /* notices: printed, then replaced by ready to pack and ship. Desktop drops
       them into the strip beside the order; mobile uses the usual corner. */
    function noteIn(t0) { return M ? toastIn(t0) : [[t0, { o: 0, y: -12 }], [t0 + D_IN, { o: 1, y: 0 }]]; }
    function noteOut(t0) { return M ? toastOut(t0) : [[t0, { o: 1, y: 0 }], [t0 + D_SAT, { o: 0, y: -8 }, EXIT]]; }
    tr('t3', noteIn(PRINTED + .1).concat(noteOut(CUT - .05)));
    tr('t4', noteIn(CUT + .1).concat(noteOut(T2)));

    /* Transition 2: the ready-to-ship notice leaves first */
    trip(T2 + .3, 'slot-sched', 'slot-done', 2 / 4);

    /* Stage 3 -- Operations. Task actions grows from the job card's dots;
       Notify courier is picked, the courier's pickup request is sent, and
       the task is marked done. On mobile the menu sits below the card and
       leaves before the request takes its place. */
    tr('done', cardIn(T2 + .5).concat(cardOut(T3 + .2)));
    var doneR = rect(q('done')), below = doneR.y + doneR.h + 16;
    q('cour').style.top = U(below);
    if (M) q('menu').style.top = U(below);
    var mr = rect(q('menu')), dots = rect(q('dots'));
    q('menu').style.transformOrigin = U(dots.x + dots.w / 2 - mr.x) + ' ' + U(dots.y + dots.h / 2 - mr.y);
    tr('menu', [[MENU, { o: 0, s: .96 }], [MENU + .25, { o: 1, s: 1 }]].concat(satOut(M ? COUR - .25 : T3)));
    tr('courhl', [[MENU + .6, { o: 0 }], [MENU + .8, { o: 1 }]]);
    tr('cour', [[COUR, { o: 0, y: -12 }], [COUR + D_IN, { o: 1, y: 0 }]].concat(satOut(T3)));
    tr('csent', pop(SENT));
    tr('knob', [[KNOB, { x: 0 }], [KNOB + .7, { x: travel }, TRAVEL]]);
    tr('slabel', [[KNOB + .1, { o: 1 }], [KNOB + .4, { o: 0 }, LIN]]);            /* the knob drags the label away */
    tr('knobok', [[KNOB + .7, { o: 0 }], [KNOB + .9, { o: 1 }]]);
    tr('sdone', [[KNOB + .7, { o: 0, x: -8 }], [KNOB + .7 + D_IN, { o: 1, x: 0 }]]);

    /* Transition 3 */
    trip(T3 + .3, 'slot-done', 'slot-track', 3 / 4);

    /* Stage 4 -- Shipping: Seur has it */
    tr('track', cardIn(T3 + .5).concat(cardOut(CL)));
    tr('shp', pop(SHIPPED));
    for (i = 0; i < 3; i++) tr('ur' + i, rise(SHIPPED));

    /* ... and at the same moment, on the client's end: the automatic email.
       The shipment steps aside, the order travels into the email, the
       client's tracker catches up, and the link to follow it arrives. Same
       stage, so the rail does not move; the caption changes instead. */
    trip(CL + .1, 'slot-track', 'slot-mail');
    tr('mail', cardIn(CL + .3).concat(cardOut(T4 + .2)));
    tr('auto', pop(CL + .7));
    var m0 = CL + .95;
    tr('mfill', [[m0, { sx: 0 }], [m0 + .4, { sx: 1 / 3 }, TRAVEL], [m0 + .6, { sx: 1 / 3 }], [m0 + 1.0, { sx: 2 / 3 }, TRAVEL]]);
    [m0 - .1, m0 + .4, m0 + 1.0].forEach(function (t0, k) { tr('mn' + k, [[t0, { o: 0 }], [t0 + .15, { o: 1 }]]); });
    tr('mbtn', [[m0 + 1.4, { o: 0, y: 6 }], [m0 + 1.4 + D_IN, { o: 1, y: 0 }]]);

    /* Transition 4: the order travels into the owner's week */
    trip(T4 + .3, 'slot-mail', 'slot-own', 1);
    tr('own', cardIn(T4 + .5));

    /* Stage 5 -- Insights. Nothing leaves the token: the owner's bars grow
       by what the order took, in indigo, and the figures count with them.
       A grown bar ends a hair under scale 1 (at 1 the engine writes no
       transform at all). */
    function grow(name, from, t0, axis) {
      var a = {}, b = {}; a[axis] = from; b[axis] = .99999;
      tr(name, [[0, ext({ o: 0 }, a)], [t0, ext({ o: 0 }, a)], [t0 + .15, { o: 1 }], [t0 + .1, a], [t0 + .7, b, TRAVEL]]);
    }
    var c1 = CAP[1], c2 = CAP[2];
    grow('oh1', c1.days[0] / (c1.days[0] + c1.add), CAPB, 'sx');
    grow('oh2', c2.days[0] / (c2.days[0] + c2.add), CAPB + .2, 'sx');
    COUNTS.pc1 = [[CAPB + .1, capPct(c1)], [CAPB + .7, capPct(c1, true)], [FILL4 + .1, capPct(c1, true)], [FILL4 + .7, capPct(c1, true, true)]];
    COUNTS.pc2 = [[CAPB + .3, capPct(c2)], [CAPB + .9, capPct(c2, true)]];
    grow('ohc', SHIP[0][1] / (SHIP[0][1] + 1), LEADB, 'sy');
    COUNTS.tc0 = [[LEADB + .1, SHIP[0][1]], [LEADB + .6, SHIP[0][1] + 1]];

    /* the free slot lights up, then the insight that offers it */
    tr('ogap', [[GAPB, { o: 0 }], [GAPB + .25, { o: 1 }], [FILL4 + .6, { o: 1 }], [FILL4 + .8, { o: 0 }, EXIT]]);
    tr('oins', [[GAPB + .3, { o: 0, y: 12 }], [GAPB + .3 + D_IN, { o: 1, y: 0 }]]);
    /* slide to offer, exactly as Drag to mark done; then Thursday grows */
    var otravel = rect(q('oslide')).w - 12 - 44;
    tr('oknob', [[TAP, { x: 0 }], [TAP + .7, { x: otravel }, TRAVEL]]);
    tr('oslabel', [[TAP + .1, { o: 1 }], [TAP + .4, { o: 0 }, LIN]]);
    tr('oknobok', [[TAP + .7, { o: 0 }], [TAP + .9, { o: 1 }]]);
    tr('osdone', [[TAP + .7, { o: 0, x: -8 }], [TAP + .7 + D_IN, { o: 1, x: 0 }]]);
    grow('ohg', c1.gap[0] / (c1.gap[0] + c1.gap[1]), FILL4, 'sx');
    tr('t5', M ? [[NEWB, { o: 0, y: -12 }], [NEWB + D_IN, { o: 1, y: 0 }]] : toastIn(NEWB));

    /* captions: out with the card, in with the next one; never together */
    var capOut = [T1 + .15, T2 + .15, T3 + .15, CL, T4 + .15], capIn = [null, T1 + .5, T2 + .5, T3 + .5, CL + .3, T4 + .5];
    for (i = 0; i < CAPTIONS.length; i++) {
      var k2 = [];
      if (i > 0) k2.push([0, { o: 0 }], [capIn[i], { o: 0, x: 16 }], [capIn[i] + D_IN, { o: 1, x: 0 }]);
      if (i < CAPTIONS.length - 1) k2.push([capOut[i], { o: 1, x: 0 }], [capOut[i] + D_SAT, { o: 0, x: -8 }, EXIT]);
      tr('cap' + i, k2);
    }

    tr('token', tk); tr('tokl', tl); tr('railfill', rl);
    return { tracks: T, switches: switches };
  }

  /* --- the promo, as the engine sees it ------------------------------- */
  var PROMO = {
    stages: STAGES, captions: CAPTIONS, description: DESCRIPTION, stageW: STAGE_W,
    END: END, FRAME_T: FRAME_T, TRANS_IN: TRANS_IN,
    markup: function (mobile) {
      return mobile ? { stage: mobileStage(), float: mobileFloat() } : { stage: desktopStage(), float: desktopFloat() };
    },
    choreography: choreography,
    /* the schedule's clock follows its time line, and an hour label steps
       back while the clock passes over it */
    onSeek: function (t, q) {
      /* the owner's figures count as the parts land */
      for (var c in COUNTS) {
        var el = q(c), k = COUNTS[c], v = k[0][1];
        for (var j = 1; j < k.length; j++) if (t >= k[j - 1][0]) v = t >= k[j][0] ? k[j][1] : k[j - 1][1] + (k[j][1] - k[j - 1][1]) * TRAVEL((t - k[j - 1][0]) / (k[j][0] - k[j - 1][0]));
        var txt = Math.round(v) + (c.charAt(0) === 'p' ? '%' : '');
        if (el && el.textContent !== txt) el.textContent = txt;
      }
      var clock = q('clock');
      if (!clock) return;
      var m = clockAt(t), r = Math.round(m), hm = (9 + Math.floor(r / 60)) + ':' + ('0' + r % 60).slice(-2);
      hm = ('0' + hm).slice(-5);
      if (clock.textContent !== hm) clock.textContent = hm;
      var on = t >= NOW[0][0] - .05;
      for (var i = 0; i < 4; i++) {
        var o = on ? Math.max(0, Math.min(1, (Math.abs(m - i * 60) - 9) / 5)) : 1, v = o >= 1 ? '' : o.toFixed(2), tk = q('tick' + i);
        if (tk.style.opacity !== v) tk.style.opacity = v;
      }
    }
  };

  window.Promo = {
    frame: function (n, opts) { return E.frame(PROMO, n, opts); },
    create: function (mobile) { return E.create(PROMO, mobile); },
    STAGES: STAGES, FRAME_T: FRAME_T, END: END,
    /* the builders, for the scroll story (story.js) */
    parts: { ic: ic, slot: slot, uploadCard: uploadCard, dropPill: dropPill, orderCard: orderCard, quoteCard: quoteCard, toast: toast, job: job,
             doneCard: doneCard, taskMenu: taskMenu, courierCard: courierCard, shipmentCard: shipmentCard, mailCard: mailCard, ownerCard: ownerCard },
    STATES: STATES, HISTORY: HISTORY
  };

  function boot() { var h = document.querySelector('.pmr__vis'); if (h) E.mount(h, PROMO); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
