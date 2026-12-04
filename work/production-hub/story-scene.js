/* HP PrintOS Production Hub -- the scroll story's world (story.js).
 *
 * One plane: the print shop, its six teams in the order an order meets
 * them -- Accounts, Pre-press / Production, Operations / Shipping, Owner --
 * each an area of the platform. A pure function of (camera, state).
 *
 * Milestone 1: the plane is a quiet stand-in (the areas and their names);
 * the teams' screens, the order bars and the field of shops come next.
 */
window.PHScene = (function () {
  'use strict';

  var C = {
    ground: '#E6E7EF', area: '#FFFFFF', edge: 'rgba(22, 20, 29, .08)', skel: '#EEEFF5', label: 'rgba(22, 20, 29, .5)'
  };
  /* world units: an area is 2400 x 1800, 300 apart, two to a row */
  var AREA = { w: 2400, h: 1800 }, GAP = 300, COLS = 2;
  var TEAMS = ['Accounts', 'Pre-press', 'Production', 'Operations', 'Shipping', 'Owner'];
  var PLANE = { w: COLS * AREA.w + (COLS - 1) * GAP, h: 3 * AREA.h + 2 * GAP };
  function areaXY(i) { return [(i % COLS) * (AREA.w + GAP), Math.floor(i / COLS) * (AREA.h + GAP)]; }

  function framings(Vw, Vh) {
    var F = {};
    F.shop = window.StoryCore.fit(0, 0, PLANE.w, PLANE.h, Vw, Vh, .06);
    return F;
  }

  function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else g.rect(x, y, w, h); }

  function Renderer(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.W = 0; this.H = 0; }
  Renderer.prototype.size = function (w, h, dpr) {
    this.W = w; this.H = h; this.dpr = dpr;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
  };
  Renderer.prototype.draw = function (cam) {
    var g = this.g, W = this.W, H = this.H, k = cam.k;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.fillStyle = C.ground; g.fillRect(0, 0, W, H);
    function sx(x) { return (x - cam.cx) * k + W / 2; }
    function sy(y) { return (y - cam.cy) * k + H / 2; }
    TEAMS.forEach(function (name, i) {
      var p = areaXY(i), x = sx(p[0]), y = sy(p[1]), w = AREA.w * k, h = AREA.h * k;
      rr(g, x, y, w, h, 10); g.fillStyle = C.area; g.fill(); g.strokeStyle = C.edge; g.lineWidth = 1; g.stroke();
      g.font = '500 11px Archivo, system-ui, sans-serif'; g.fillStyle = C.label; g.textBaseline = 'top';
      g.fillText(name, x + 12, y + 11);
      g.fillStyle = C.skel;
      for (var r = 0; r < 4; r++) { rr(g, x + 12, y + 36 + r * 22, w * (.5 + .1 * ((r * 7 + i) % 4)) - 24, 10, 5); g.fill(); }
    });
  };

  function whenReady(fn) { requestAnimationFrame(fn); }

  return { Renderer: Renderer, framings: framings, whenReady: whenReady, PLANE: PLANE, AREA: AREA, TEAMS: TEAMS, areaXY: areaXY, C: C };
})();
