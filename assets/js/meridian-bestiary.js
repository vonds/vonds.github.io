/* Meridian's bestiary, district by district. Every part of the city breeds its own bugs, the way every region in an old RPG has its own
   monsters: the Plaza's escaped Lift tickets, the Commons' market crates, the Deep's anglers, the Rack's dying fans.
   Each district gets three of its own (the Sprawl gets four), drawn from a body plan that belongs to that place.
   How strong a bug is comes from the level of the place it lives; its kind nudges it, and what it pays follows how tough it is. */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;

  /* ---------- drawing kit: pixel grids in the site's five greys (W white, L light, M mid, D dark, K black, . clear) ---------- */
  function B(w, h) { var g = []; for (var y = 0; y < h; y++) { g.push([]); for (var x = 0; x < w; x++) g[y].push('.'); } return g; }
  function S(g, x, y, c) { x = Math.round(x); y = Math.round(y); if (g[y] && x >= 0 && x < g[y].length) g[y][x] = c; }
  function R(g, x0, y0, w, h, c) { for (var y = y0; y < y0 + h; y++) for (var x = x0; x < x0 + w; x++) S(g, x, y, c); }
  function F(g, x0, y0, w, h, c) { for (var x = x0; x < x0 + w; x++) { S(g, x, y0, c); S(g, x, y0 + h - 1, c); } for (var y = y0; y < y0 + h; y++) { S(g, x0, y, c); S(g, x0 + w - 1, y, c); } }
  function O(g, cx, cy, rx, ry, c, edge) { for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { var d = ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry); if (d <= 1) S(g, x, y, edge && d > .62 ? edge : c); } }
  function E(g, x, y, gap, c) { S(g, x, y, c || 'K'); S(g, x + gap, y, c || 'K'); }
  function L(g, x0, y0, x1, y1, c) { var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (var i = 0; i <= n; i++) S(g, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); }

  var ST = window.__styleExtra = window.__styleExtra || {};
  // the Plaza: Lift tickets that never got scanned, still waiting to board
  ST.ticket = function (r, f) { var w = 14 + Math.floor(r() * 3), h = 9, g = B(w + 2, h + 3), y0 = f ? 0 : 1;
    R(g, 1, y0, w, h, 'W'); F(g, 1, y0, w, h, 'M'); for (var y = y0 + 1; y < y0 + h - 1; y += 2) S(g, 4, y, 'M'); S(g, 1, y0 + 4, '.'); S(g, w, y0 + 4, '.');
    E(g, 7, y0 + 3, 4); for (var x = 7; x < 12; x++) S(g, x, y0 + 6, r() < .5 ? 'D' : 'M'); S(g, 4 + (f ? 1 : 0), y0 + h, 'M'); S(g, w - 3 - (f ? 1 : 0), y0 + h, 'M'); S(g, 4 + (f ? 1 : 0), y0 + h + 1, 'D'); S(g, w - 3 - (f ? 1 : 0), y0 + h + 1, 'D'); return g; };
  // the Commons: market crates that got up and wandered off with the stock
  ST.crate = function (r, f) { var w = 13 + Math.floor(r() * 3), g = B(w + 2, 15), lid = f ? 2 : 3;
    R(g, 1, 5, w, 8, 'L'); F(g, 1, 5, w, 8, 'D'); for (var x = 3; x < w; x += 3) for (var y = 6; y < 12; y++) S(g, x, y, 'M'); R(g, 0, lid, w + 2, 2, 'M'); F(g, 0, lid, w + 2, 2, 'D');
    R(g, 2, lid + 2, w - 2, 5 - lid, 'K'); E(g, 5, lid + 3 - (f ? 1 : 0), w - 8, 'W'); S(g, 3, 13, 'D'); S(g, w - 2, 13, 'D'); S(g, 3 + (f ? 1 : 0), 14, 'M'); S(g, w - 2 - (f ? 1 : 0), 14, 'M'); return g; };
  // Halflight: a tower window that learned to walk, its panes lit by whoever is still home
  ST.pane = function (r, f) { var cols = 3 + Math.floor(r() * 2), rows = 4, g = B(cols * 4 + 3, rows * 4 + 4);
    F(g, 1, 1, cols * 4 + 1, rows * 4 + 1, 'D'); for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) { var lit = r() < .45; R(g, 2 + i * 4, 2 + j * 4, 3, 3, lit ? 'L' : 'K'); if (lit && (i + j + (f ? 1 : 0)) % 3 === 0) S(g, 3 + i * 4, 3 + j * 4, 'W'); }
    R(g, 2 + 4, 6, 3, 3, 'W'); R(g, 2 + (cols - 1) * 4, 6, 3, 3, 'W'); S(g, 7, 7, 'K'); S(g, 3 + (cols - 1) * 4, 7, 'K'); S(g, 4, rows * 4 + 2 + (f ? 1 : 0), 'M'); S(g, cols * 4 - 1, rows * 4 + 2 + (f ? 0 : 1), 'M'); return g; };
  // the Glasshouse: wireframe plants, half texture, half numbers
  ST.sprout = function (r, f) { var g = B(17, 16), sw = f ? 1 : -1, n = 2 + Math.floor(r() * 2);
    L(g, 8, 15, 8, 6, 'M'); for (var k = 0; k < n; k++) { var y = 13 - k * 3, d = k % 2 ? 1 : -1; L(g, 8, y, 8 + d * 5, y - 2 + sw, 'L'); L(g, 8 + d * 5, y - 2 + sw, 8 + d * 3, y, 'M'); }
    O(g, 8, 4, 4, 3.5, 'L', 'M'); E(g, 6, 4, 4); S(g, 8, 6, 'D'); S(g, 8 + sw * 3, 0, 'W'); S(g, 8 + sw * 2, 1, 'M'); R(g, 5, 15, 7, 1, 'D'); return g; };
  // the Undercroft: pipe sections with a valve wheel for a face, leaking
  ST.pipe = function (r, f) { var w = 18, g = B(w, 14);
    R(g, 0, 7, w, 4, 'M'); R(g, 0, 7, w, 1, 'L'); R(g, 0, 10, w, 1, 'D'); R(g, 2, 6, 2, 6, 'D'); R(g, w - 4, 6, 2, 6, 'D');
    O(g, 9, 4, 4, 4, 'D'); O(g, 9, 4, 2.5, 2.5, 'K'); var a = f ? 0 : Math.PI / 4; for (var k = 0; k < 4; k++) S(g, 9 + Math.cos(a + k * Math.PI / 2) * 3.5, 4 + Math.sin(a + k * Math.PI / 2) * 3.5, 'L');
    E(g, 8, 4, 2, 'W'); R(g, 8, 8, 1, 3, 'D'); S(g, 12, 11 + (f ? 2 : 1), 'W'); S(g, 12, 12 + (f ? 1 : 0), 'L'); return g; };
  // the Bastion: crests and shields that stand guard on their own
  ST.crest = function (r, f) { var g = B(15, 17), band = r() < .5;
    for (var y = 1; y < 15; y++) { var hw = y < 9 ? 6 : 6 - Math.round((y - 9) * 1.1); for (var x = 7 - hw; x <= 7 + hw; x++) S(g, x, y, Math.abs(x - 7) === hw || y === 1 ? 'D' : 'L'); }
    if (band) R(g, 7, 2, 1, 12, 'M'); R(g, 2, 7, 11, 1, 'M'); E(g, 4, 4, 6, 'K'); S(g, 4, 3, 'M'); S(g, 10, 3, 'M'); S(g, 4 + (f ? 1 : 0), 16, 'D'); S(g, 10 - (f ? 1 : 0), 16, 'D'); S(g, 7, 0 + (f ? 1 : 0), 'W'); return g; };
  // the Quiet: what's left when a street stops being drawn, a dithered ghost
  ST.wisp = function (r, f) { var g = B(14, 16);
    O(g, 7, 6, 5.5, 5.5, 'L'); for (var y = 11; y < 16; y++) for (var x = 2; x < 13; x++) if ((x + y + (f ? 1 : 0)) % 2 === 0 && r() < 1 - (y - 11) * .17) S(g, x, y, 'M');
    R(g, 4, 5, 2, 2, 'K'); R(g, 8, 5, 2, 2, 'K'); S(g, 7, 9, 'D'); S(g, 2 + (f ? 1 : 0), 3, 'W'); return g; };
  // the Lift Terminal: luggage nobody came back for
  ST.luggage = function (r, f) { var w = 14, g = B(w + 2, 16), tagY = f ? 9 : 10;
    F(g, 5, 0, 6, 3, 'M'); R(g, 1, 3, w, 10, 'M'); F(g, 1, 3, w, 10, 'D'); R(g, 1, 7, w, 1, 'D'); R(g, 4, 4, 2, 2, 'L'); R(g, w - 4, 4, 2, 2, 'L'); S(g, 4, 5, 'K'); S(g, w - 4, 5, 'K');
    L(g, w, 6, w + 1, tagY, 'L'); R(g, w - 1, tagY, 2, 3, 'W'); R(g, 3, 13, 2, 2, 'D'); R(g, w - 3, 13, 2, 2, 'D'); S(g, 3 + (f ? 1 : 0), 15, 'M'); S(g, w - 2 - (f ? 1 : 0), 15, 'M'); return g; };
  // the Line: tram cars that run with nobody driving
  ST.tram = function (r, f) { var w = 19, g = B(w, 13);
    R(g, 1, 2, w - 2, 8, 'L'); F(g, 1, 2, w - 2, 8, 'D'); R(g, 3, 1, w - 6, 1, 'M'); for (var x = 4; x < w - 5; x += 4) R(g, x, 4, 3, 3, 'K'); R(g, w - 4, 4, 2, 3, 'W');
    S(g, w - 3, 5, 'K'); R(g, 1, 8, w - 2, 1, 'M'); [4, w - 6].forEach(function (cx) { O(g, cx, 10.5, 1.6, 1.6, 'D'); S(g, cx + (f ? 1 : -1), 10 + (f ? 0 : 1), 'L'); }); L(g, 0, 12, w - 1, 12, 'M'); return g; };
  // the Patchwork: golems stitched from billboards, roofing and doors
  ST.scrap = function (r, f) { var g = B(16, 17), sh = ['L', 'M', 'D', 'W'];
    for (var y = 1; y < 12; y += 3) for (var x = 2; x < 14; x += 4) R(g, x, y, 4, 3, sh[Math.floor(r() * 3)]); for (var y2 = 2; y2 < 12; y2 += 3) for (var x2 = 3; x2 < 14; x2 += 4) S(g, x2, y2, 'K');
    R(g, 5, 4, 2, 2, 'W'); R(g, 9, 4, 2, 2, 'W'); S(g, 6, 5, 'K'); S(g, 9, 5, 'K'); R(g, 0, 5 + (f ? 1 : 0), 2, 5, 'M'); R(g, 14, 5 + (f ? 0 : 1), 2, 5, 'M'); R(g, 4, 13, 3, 4, 'D'); R(g, 9, 13, 3, 4, 'D'); return g; };
  // the Upper Ring: the estate's chandeliers, still lit for parties that ended a year ago
  ST.chandelier = function (r, f) { var g = B(19, 14), arms = 3 + Math.floor(r() * 2) * 2;
    L(g, 9, 0, 9, 4, 'M'); O(g, 9, 6, 3, 2.5, 'L', 'M'); E(g, 8, 6, 2); for (var i = 0; i < arms; i++) { var x = 1 + Math.round(i * 16 / (arms - 1)); L(g, 9, 7, x, 9, 'M'); R(g, x, 9, 1, 2, 'W'); S(g, x, 8 - ((i + (f ? 1 : 0)) % 2), 'L'); }
    for (var k = 0; k < 4; k++) S(g, 7 + k, 10 + (k % 2) + (f ? 1 : 0), 'W'); return g; };
  // Cold Storage: frost that grew teeth
  ST.frost = function (r, f) { var g = B(16, 16), n = 3 + Math.floor(r() * 2);
    for (var i = 0; i < n; i++) { var x = 2 + i * Math.floor(12 / n) + 1, hgt = 6 + Math.floor(r() * 7); for (var y = 15 - hgt; y < 15; y++) { var wd = Math.max(0, Math.floor((y - (15 - hgt)) / 3)); for (var dx = -wd; dx <= wd; dx++) S(g, x + dx, y, dx === -wd ? 'W' : 'L'); } }
    E(g, 6, 11, 4); R(g, 2, 15, 12, 1, 'M'); S(g, 3 + (f ? 8 : 0), 3, 'W'); S(g, 12 - (f ? 8 : 0), 5, 'W'); return g; };
  // the Concourse: turnstiles that still count everyone who passes
  ST.turnstile = function (r, f) { var g = B(17, 15);
    R(g, 6, 3, 5, 11, 'M'); F(g, 6, 3, 5, 11, 'D'); R(g, 7, 5, 3, 2, 'K'); S(g, 7, 5, 'W'); S(g, 9, 5, 'W'); R(g, 5, 14, 7, 1, 'D');
    var a = f ? .35 : -.35; [0, 2.09, 4.19].forEach(function (b) { L(g, 8, 8, 8 + Math.cos(a + b) * 8, 8 + Math.sin(a + b) * 4, 'L'); }); S(g, 8, 1 + (f ? 0 : 1), 'W'); return g; };
  // the Margin: torn scraps of the city's edge, still trying to be a place
  ST.shard = function (r, f) { var g = B(17, 15);
    for (var k = 0; k < 3; k++) { var cx = 4 + k * 4.5, cy = 5 + (k % 2) * 3 + (f ? (k % 2 ? 1 : -1) : 0), s = 3 + r() * 1.5; for (var y = 0; y < s * 2; y++) for (var x = 0; x < s * 2 - y * .7; x++) S(g, cx - s + x, cy - s + y + (r() < .2 ? 1 : 0), y === 0 || x === 0 ? 'W' : 'L'); }
    E(g, 7, 7, 3); S(g, 8, 10, 'D'); return g; };
  // the Stacks: books whose pages went blank, and opened their covers to bite
  ST.tome = function (r, f) { var g = B(18, 13), open = f ? 2 : 0;
    R(g, 1, 3 - open, 16, 4, 'M'); F(g, 1, 3 - open, 16, 4, 'D'); R(g, 1, 8 + open, 16, 4, 'M'); F(g, 1, 8 + open, 16, 4, 'D'); R(g, 2, 7, 14, 1 + open, 'K');
    for (var x = 3; x < 15; x += 2) { S(g, x, 6 - open, 'W'); S(g, x + 1, 9 + open, 'W'); } E(g, 6, 4 - open, 5, 'W'); R(g, 0, 3 - open, 1, 9 + open * 2, 'D'); return g; };
  // Ring 0: privileged processes, a core with its permissions in orbit round it
  ST.orbit = function (r, f) { var g = B(19, 15);
    for (var a = 0; a < 6.28; a += .12) S(g, 9 + Math.cos(a) * 8.5, 7 + Math.sin(a) * 3.5, 'M'); O(g, 9, 7, 3.5, 3.5, 'L', 'D'); E(g, 8, 7, 2);
    for (var k = 0; k < 3; k++) { var b = k * 2.09 + (f ? .5 : 0); R(g, Math.round(9 + Math.cos(b) * 8.5), Math.round(7 + Math.sin(b) * 3.5), 2, 2, 'W'); } return g; };
  // the Waterworks: drops that climbed back up the pipes
  ST.drop = function (r, f) { var g = B(14, 16), sq = f ? 1 : 0;
    for (var y = 0; y < 15; y++) { var hw = y < 6 ? Math.round(y * .7) : Math.round(Math.sqrt(Math.max(0, 1 - Math.pow((y - 10) / 5, 2))) * (5.5 + sq)); if (y >= 6 && hw < 4) hw = 4; for (var x = 7 - hw; x <= 7 + hw; x++) S(g, x, y, Math.abs(x - 7) === hw ? 'D' : 'L'); }
    R(g, 4, 8, 1, 3, 'W'); E(g, 5, 9, 4); S(g, 7, 11, 'D'); R(g, 1, 15, 12, 1, 'M'); return g; };
  // the Registry: rubber stamps that decide who exists
  ST.stamp = function (r, f) { var g = B(14, 17), up = f ? 1 : 0;
    O(g, 7, 2 - up + 1, 3, 2, 'M', 'D'); R(g, 6, 4 - up, 3, 5, 'D'); R(g, 1, 9 - up, 12, 3, 'M'); F(g, 1, 9 - up, 12, 3, 'D'); R(g, 1, 12 - up, 12, 3, 'K');
    E(g, 4, 10 - up, 5, 'W'); for (var x = 3; x < 11; x++) if (r() < .55) S(g, x, 16, 'L'); return g; };
  // the Observatory: stars that came down to look back
  ST.star = function (r, f) { var g = B(17, 16), pts = 5, tw = f ? .3 : 0;
    for (var a = 0; a < 6.28; a += .05) { var rr = 3 + 4.5 * Math.pow(Math.abs(Math.cos(a * pts / 2 + tw)), 3); for (var q = 0; q < rr; q += .5) S(g, 8 + Math.cos(a) * q, 7 + Math.sin(a) * q, q > rr - 1.2 ? 'M' : 'L'); }
    E(g, 7, 7, 2); S(g, 8, 9, 'D'); for (var t = 0; t < 4; t++) S(g, 1 + t, 14 - t + (f ? 1 : 0), t % 2 ? 'M' : 'W'); return g; };
  // the Deep: anglers with a lure that looks like somebody's porch light
  ST.angler = function (r, f) { var g = B(20, 14);
    O(g, 9, 8, 7, 5, 'M', 'D'); for (var x = 4; x < 13; x += 2) { S(g, x, 10, 'W'); S(g, x + 1, 11, 'W'); } R(g, 4, 9, 9, 1, 'K'); S(g, 12, 6, 'W'); S(g, 13, 6, 'K');
    L(g, 10, 3, 15, 0, 'M'); R(g, 15 + (f ? 1 : 0), 1, 2, 2, 'W'); L(g, 16, 8, 19, 5 + (f ? 1 : 0), 'L'); L(g, 16, 8, 19, 11 - (f ? 1 : 0), 'L'); return g; };
  // the Anchor: chains the Board left to hold the tether down
  ST.chain = function (r, f) { var g = B(21, 13);
    for (var i = 0; i < 5; i++) { var x = 2 + i * 3.6, y = 6 + Math.round(Math.sin(i + (f ? 1 : 0)) * 2); F(g, Math.round(x) - 1, y - 1, 4, 3, i % 2 ? 'M' : 'L'); }
    O(g, 18, 6, 2.5, 3, 'D'); L(g, 15, 10, 18, 12, 'M'); L(g, 21, 10, 18, 12, 'M'); R(g, 18, 3, 1, 8, 'D'); E(g, 17, 5, 2, 'W'); return g; };
  // the Unallocated: blank space shaped like a creature, only its outline is real
  ST.hollow = function (r, f) { var g = B(16, 16);
    for (var a = 0; a < 6.28; a += .1) { if ((Math.floor(a * 10) + (f ? 1 : 0)) % 2) continue; S(g, 8 + Math.cos(a) * 6.5, 7 + Math.sin(a) * 5.5, 'L'); }
    for (var k = 0; k < 4; k++) S(g, 4 + k * 2.5, 13 + (k % 2) + (f ? 1 : 0), 'M'); R(g, 5, 6, 2, 2, 'W'); R(g, 10, 6, 2, 2, 'W'); return g; };
  // the Tether: kites and loose ties flapping off the cable
  ST.kite = function (r, f) { var g = B(16, 19);
    for (var y = 0; y < 12; y++) { var hw = y < 5 ? y + 1 : Math.max(0, 11 - y); for (var x = 7 - hw; x <= 7 + hw; x++) S(g, x, y, Math.abs(x - 7) === hw ? 'D' : (x < 7) === (y < 5) ? 'L' : 'M'); }
    L(g, 7, 0, 7, 11, 'D'); L(g, 2, 5, 12, 5, 'D'); E(g, 5, 4, 4, 'W'); for (var t = 0; t < 7; t++) S(g, 7 + Math.round(Math.sin(t * .9 + (f ? 1.5 : 0)) * 2), 12 + t, t % 3 === 2 ? 'W' : 'M'); return g; };
  // Upstream: marble busts of the people who bought the seats
  ST.bust = function (r, f) { var g = B(15, 17);
    O(g, 7, 5, 4, 4.5, 'W', 'L'); R(g, 5, 9, 5, 2, 'L'); O(g, 7, 13, 6, 3, 'L', 'M'); R(g, 2, 15, 11, 2, 'D');
    if (f) { S(g, 5, 5, 'D'); S(g, 9, 5, 'D'); } else { R(g, 5, 5, 1, 1, 'K'); R(g, 9, 5, 1, 1, 'K'); } R(g, 6, 7, 3, 1, 'M'); S(g, 3 + Math.floor(r() * 2), 2, 'M'); return g; };
  // the Successor: podiums and trophies, the ranking given a body
  ST.podium = function (r, f) { var g = B(18, 17);
    R(g, 6, 9, 6, 8, 'L'); R(g, 0, 12, 6, 5, 'M'); R(g, 12, 13, 6, 4, 'M'); F(g, 6, 9, 6, 8, 'D'); S(g, 9, 12, 'D'); S(g, 2, 14, 'D'); S(g, 15, 15, 'D');
    O(g, 9, 4, 3, 3, 'W', 'L'); R(g, 8, 7, 2, 2, 'L'); S(g, 5, 2 + (f ? 1 : 0), 'L'); S(g, 13, 2 + (f ? 0 : 1), 'L'); E(g, 8, 4, 2); return g; };
  // Firmware: capacitors and fuses gone bad on the board itself
  ST.fuse = function (r, f) { var g = B(14, 17);
    O(g, 7, 2.5, 5, 2, 'L', 'M'); R(g, 2, 3, 11, 9, 'M'); R(g, 2, 3, 2, 9, 'D'); R(g, 11, 3, 2, 9, 'L'); R(g, 5, 4, 1, 7, 'W'); E(g, 6, 7, 3);
    S(g, 7, 1, 'K'); S(g, 6, 2, 'K'); S(g, 8, 2, 'K'); R(g, 5, 12, 1, 5, 'D'); R(g, 9, 12, 1, 4 + (f ? 1 : 0), 'D'); S(g, 12, 0 + (f ? 1 : 0), 'W'); S(g, 1, 1 + (f ? 0 : 1), 'W'); return g; };
  // the Rack: fans that stopped spinning, and the ones spinning too hard
  ST.fan = function (r, f) { var g = B(17, 17);
    F(g, 0, 0, 17, 17, 'D'); F(g, 1, 1, 15, 15, 'M'); for (var k = 0; k < 4; k++) { var a = k * 1.571 + (f ? .5 : 0); for (var q = 2; q < 7; q++) { S(g, 8 + Math.cos(a) * q, 8 + Math.sin(a) * q, 'L'); S(g, 8 + Math.cos(a + .35) * q, 8 + Math.sin(a + .35) * q, 'L'); } }
    O(g, 8, 8, 2, 2, 'K'); E(g, 7, 8, 2, 'W'); [[2, 2], [14, 2], [2, 14], [14, 14]].forEach(function (p) { S(g, p[0], p[1], 'K'); }); return g; };
  // the Console: prompts that wait for a command, blinking
  ST.prompt = function (r, f) { var g = B(19, 13);
    R(g, 0, 0, 19, 11, 'K'); F(g, 0, 0, 19, 11, 'M'); R(g, 0, 0, 19, 2, 'D'); S(g, 2, 0, 'L'); S(g, 4, 0, 'L');
    S(g, 3, 4, 'W'); S(g, 4, 5, 'W'); S(g, 3, 6, 'W'); if (f) R(g, 6, 6, 3, 1, 'W'); for (var x = 3; x < 16; x++) if (r() < .5) S(g, x, 8, 'M'); E(g, 11, 4, 3, 'W'); S(g, 5, 11, 'D'); S(g, 13, 11, 'D'); S(g, 5 + (f ? 1 : 0), 12, 'M'); S(g, 13 - (f ? 1 : 0), 12, 'M'); return g; };
  // the Index caves: cave bats of indexing, hanging upside down from the catalogue
  ST.bat = function (r, f) { var g = B(19, 11), up = f ? -2 : 1;
    O(g, 9, 5, 2.5, 3, 'M', 'D'); E(g, 8, 4, 2, 'W'); S(g, 8, 1, 'D'); S(g, 10, 1, 'D');
    for (var x = 0; x < 7; x++) { var y = 4 + Math.round(Math.abs(x - 3) * .5 * up / 2) + (x % 2); L(g, 7 - x, 5, 7 - x, y, 'L'); L(g, 11 + x, 5, 11 + x, y, 'L'); } return g; };
  // the Dead Letter Office: sacks of undelivered mail, slumped and grudging
  ST.sack = function (r, f) { var g = B(15, 16);
    O(g, 7, 10, 6, 5.5, 'L', 'M'); R(g, 5, 2, 5, 3, 'M'); L(g, 4, 4 + (f ? 1 : 0), 10, 4, 'D'); R(g, 3, 8, 3, 2, 'W'); R(g, 4, 8, 1, 1, 'K'); E(g, 5, 10, 4); R(g, 9, 12, 3, 2, 'W'); S(g, 10, 12, 'K'); return g; };
  // the Render Farm: low-poly figures, never finished rendering
  ST.poly = function (r, f) { var g = B(17, 17), pts = [[8, 1], [14, 6], [12, 15], [4, 15], [2, 6]].map(function (p, i) { return [p[0] + (f && i % 2 ? 1 : 0), p[1] + (f && i % 2 === 0 ? 1 : 0)]; });
    pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length]; L(g, p[0], p[1], q[0], q[1], 'L'); L(g, p[0], p[1], 8, 9, 'M'); }); E(g, 7, 7, 2, 'W'); return g; };
  // Cold Boot: skulls of boot sectors that never finished loading
  ST.skull = function (r, f) { var g = B(15, 15);
    O(g, 7, 6, 6, 5.5, 'W', 'L'); R(g, 3, 5, 3, 3, 'K'); R(g, 9, 5, 3, 3, 'K'); S(g, 4 + (f ? 1 : 0), 6, 'W'); S(g, 10 + (f ? 1 : 0), 6, 'W'); S(g, 7, 9, 'K');
    R(g, 4, 11, 7, 3, 'L'); for (var x = 4; x < 11; x += 2) R(g, x, 12, 1, 2, 'D'); R(g, 4, 13 + (f ? 1 : 0), 7, 1, 'M'); return g; };
  // the Sprawl: the country's own wildlife, data hares and grazing things
  ST.critter = function (r, f) { var g = B(16, 15), ear = r() < .5;
    O(g, 8, 10, 5.5, 3.5, 'L', 'M'); O(g, 12, 6, 3, 2.5, 'L', 'M'); if (ear) { R(g, 11, 0 + (f ? 1 : 0), 1, 4, 'M'); R(g, 13, 1, 1, 3, 'L'); } else { S(g, 11, 3, 'M'); S(g, 14, 3, 'M'); }
    S(g, 13, 6, 'K'); S(g, 15, 7, 'D'); R(g, 4, 13, 2, 2, 'D'); R(g, 10, 13 + (f ? 0 : 1), 2, 2 - (f ? 0 : 1), 'D'); S(g, 2, 8 + (f ? 1 : 0), 'W'); return g; };

  /* the three bugs of a district share a body plan but never a look, the way old RPGs re-ink one monster for its tougher cousins:
     the second of each kind is darker and wears antennae; the third, the district's toughest, is darker still, spined and wide-eyed */
  function shade(g, map) { g.forEach(function (row) { for (var x = 0; x < row.length; x++) if (map[row[x]]) row[x] = map[row[x]]; }); return g; }
  function top(g) { for (var y = 0; y < g.length; y++) for (var x = 0; x < g[y].length; x++) if (g[y][x] !== '.') return y; return 0; }
  function grow(g, n) { var w = g[0].length, add = []; for (var i = 0; i < n; i++) { var row = []; for (var x = 0; x < w; x++) row.push('.'); add.push(row); } return add.concat(g); }
  Object.keys(ST).forEach(function (k) {
    var base = ST[k];
    ST[k + '#2'] = function (r, f) {
      var g = grow(shade(base(r, f), { L: 'M', W: 'L', M: 'D' }), 3), t = top(g), w = g[0].length, c = Math.floor(w / 2);
      [c - 3, c + 2].forEach(function (x, i) { S(g, x, t - 1, 'M'); S(g, x + (i ? 1 : -1), t - 2, 'M'); S(g, x + (i ? 1 : -1) + (f ? (i ? 1 : -1) : 0), t - 3, 'W'); });
      return g;
    };
    ST[k + '#3'] = function (r, f) {
      var g = grow(shade(base(r, f), { L: 'D', M: 'K', W: 'W', D: 'M' }), 3), t = top(g), w = g[0].length;
      for (var x = 1; x < w - 1; x += 3) { var y = top(g.map(function (row) { return [row[x]]; })); if (y >= g.length - 1) continue; S(g, x, y - 1, 'L'); S(g, x, y - 2 - ((x + (f ? 1 : 0)) % 2), 'W'); }
      return g;
    };
  });

  /* ---------- who lives where ----------
     [id, name, body, seed, hp, atk lo, atk hi, habit, what it does, the bestiary entry]
     hp and attack are the bug's build: 28 is frail, 58 is a wall; 5 is gentle, 10 hits hard. Its level, and with it its real strength and its XP, come from the district. */
  var HOME = {
    plaza: [['lostticket', 'Lost Ticket', 'ticket', 301, 30, 4, 7, '', 'flaps at Vee, unscanned', 'A seat on the Lift nobody claimed. It still believes it is going somewhere.'],
      ['stubbie', 'Ticket Stub', 'ticket', 302, 26, 5, 8, '', 'nips at Vee with a torn edge', 'Half a ticket, the half that stays behind.'],
      ['queuewisp', 'Queue Number', 'ticket', 303, 38, 4, 6, 'twice', 'calls a number that never comes up', 'NOW SERVING 0. It has been 0 for eleven months.']],
    commons: [['stallcrate', 'Stall Crate', 'crate', 311, 44, 4, 7, '', 'snaps its lid on Vee’s hand', 'A market crate that wandered off with the last of the stock.'],
      ['pricetag', 'Price Gun', 'crate', 312, 30, 6, 9, 'twice', 'tags Vee twice, at two prices', 'Labels everything. Including people. Including twice.'],
      ['haggler', 'Haggler', 'crate', 313, 36, 5, 8, 'drain', 'talks Vee down to half', 'It always wants a little more than it gives.']],
    halflight: [['nightwindow', 'Night Window', 'pane', 321, 40, 5, 8, '', 'flickers its lights in Vee’s eyes', 'A tower window that kept its lights on for someone who left. It walks now, looking.'],
      ['blindspot', 'Drawn Blind', 'pane', 322, 34, 6, 9, 'drain', 'closes on Vee and keeps a little', 'Pulled shut eleven months ago. It hasn’t opened since.'],
      ['callwaiting', 'Call Waiting', 'pane', 323, 30, 6, 10, 'twice', 'rings, then rings again', 'Every window in Halflight has someone waiting on a call. This one is the call.']],
    gardens: [['wirevine', 'Wire Vine', 'sprout', 331, 42, 5, 8, 'drain', 'wraps a wireframe tendril round Vee', 'All numbers, no leaves. It takes what green it can.'],
      ['seedpod', 'Seed Pod', 'sprout', 332, 28, 6, 10, 'twice', 'spits two seeds of static', 'Planted before the Lift. It never got a texture.'],
      ['texturemite', 'Texture Mite', 'sprout', 333, 34, 5, 9, 'wind', 'eats the bark off something, then lunges', 'Bark is a texture. Texture is food.']],
    undercroft: [['valvekin', 'Valve Kin', 'pipe', 341, 50, 6, 9, 'wind', 'builds up pressure, then bursts', 'A valve with a face. It has been holding back pressure for a year.'],
      ['coolantleak', 'Coolant Leak', 'pipe', 342, 40, 6, 9, 'drain', 'drips cold into Vee', 'Mind the coolant. It doesn’t mind you.'],
      ['steamjoint', 'Steam Joint', 'pipe', 343, 36, 7, 10, 'twice', 'hisses twice from both ends', 'Two leaks, one pipe, no plumber.']],
    bastion: [['wardcrest', 'Ward Crest', 'crest', 351, 56, 6, 9, '', 'bashes Vee with its rim', 'The Bastion’s crest, standing guard because nobody else is.'],
      ['auditshield', 'Audit Shield', 'crest', 352, 50, 7, 10, 'pierce', 'checks Vee for weaknesses, and finds one', 'Passes every audit. Fails every person.'],
      ['permcheck', 'Permission Check', 'crest', 353, 38, 7, 11, 'twice', 'asks for credentials, twice', 'Denied. Denied.']],
    quiet: [['ungrey', 'Grey Street', 'wisp', 361, 44, 7, 10, 'drain', 'fades a little more of Vee', 'A street that stopped being drawn. It would like to be drawn again. It will take Vee’s lines.'],
      ['unsaid', 'The Unsaid', 'wisp', 362, 36, 8, 12, 'pierce', 'says nothing, and it goes straight through', 'Everything nobody got round to saying, gathered in one place.'],
      ['hushling', 'Hushling', 'wisp', 363, 30, 8, 11, 'split', 'goes quiet, then there are two of it', 'Silence spreads.']],
    terminal: [['lostbag', 'Unclaimed Bag', 'luggage', 371, 52, 7, 10, 'wind', 'packs itself tight and swings', 'Tagged for Upstream. It didn’t make the weight limit.'],
      ['excessweight', 'Excess Baggage', 'luggage', 372, 58, 6, 9, '', 'drops its full weight on Vee', 'Over the limit. Left on the platform with everything it couldn’t let go of.'],
      ['farewelltag', 'Farewell Tag', 'luggage', 373, 32, 8, 12, 'pierce', 'reads Vee his own goodbye', 'A name and a destination, in someone else’s handwriting.']],
    line: [['ghosttram', 'Ghost Tram', 'tram', 381, 50, 6, 9, '', 'runs Vee over, on schedule', 'The trains stopped. This one didn’t get the memo.'],
      ['doorchime', 'Door Chime', 'tram', 382, 30, 6, 9, 'twice', 'chimes, closes, chimes again', 'Mind the gap. Mind the gap.'],
      ['farebox', 'Fare Box', 'tram', 383, 38, 6, 10, 'drain', 'takes Vee’s fare, and some change', 'Exact fare only. It keeps the difference.']],
    patchwork: [['scrapgolem', 'Scrap Golem', 'scrap', 391, 54, 6, 9, 'wind', 'lumbers back and swings a billboard', 'Built from a wall, a roof and an ad that said LEAVE.'],
      ['stitchling', 'Stitchling', 'scrap', 392, 30, 7, 10, 'twice', 'pokes Vee with loose nails', 'A small patch that came off a bigger one.'],
      ['salvager', 'Salvager', 'scrap', 393, 40, 6, 10, 'drain', 'strips a part off Vee for later', 'Nothing here is unused. It is making sure of that.']],
    upper: [['chandelle', 'Chandelle', 'chandelier', 401, 40, 7, 11, 'pierce', 'drips hot light through Vee’s guard', 'Lit for a party that ended the day the Lift opened.'],
      ['valetbot', 'Valet', 'chandelier', 402, 46, 7, 10, 'twice', 'opens a door, closes it on Vee', 'It parks things nobody will collect.'],
      ['guestlist', 'Guest List', 'chandelier', 403, 34, 8, 11, 'drain', 'crosses Vee off', 'Residents only. Your account is not on the list.']],
    cold: [['frostbite', 'Frostbite', 'frost', 411, 44, 8, 11, 'drain', 'numbs a part of Vee', 'Data put on ice to be thawed later. Later never came.'],
      ['icepick', 'Ice Pick', 'frost', 412, 32, 9, 12, 'pierce', 'chips straight through Vee’s guard', 'Sharp, cold and patient.'],
      ['deepfreeze', 'Deep Freeze', 'frost', 413, 56, 7, 10, 'wind', 'goes still, then shatters outward', 'The longer it waits, the colder it gets.']],
    concourse: [['turncount', 'Turnstile', 'turnstile', 421, 46, 5, 8, '', 'clacks round into Vee', 'Still counting everyone who passes. The number hasn’t changed in months.'],
      ['gatefare', 'Exit Only', 'turnstile', 422, 34, 6, 9, 'twice', 'turns twice, the wrong way', 'You can leave. You can’t come back in.'],
      ['rushhour', 'Rush Hour', 'turnstile', 423, 30, 6, 10, 'drain', 'crowds Vee out', 'Every commuter at once, remembered.']],
    margin: [['torndge', 'Torn Edge', 'shard', 431, 40, 9, 12, 'split', 'tears in two', 'Where the city stops, it frays.'],
      ['offmap', 'Off the Map', 'shard', 432, 48, 8, 11, 'pierce', 'cuts Vee with a ragged border', 'Beyond the last tile: blank. This came from there.'],
      ['chalkline', 'Chalk Ghost', 'shard', 433, 36, 9, 12, 'drain', 'rubs Vee out a little', 'Osei’s chalk line, smudged into a shape.']],
    stacks: [['blanktome', 'Blank Tome', 'tome', 441, 48, 9, 12, 'drain', 'reads Vee and keeps the words', 'A book whose pages went blank. It is looking for new ones.'],
      ['overdue', 'Overdue', 'tome', 442, 38, 9, 13, 'twice', 'snaps shut, twice', 'Eleven months late. The fine is enormous.'],
      ['shelver', 'Mis-Shelver', 'tome', 443, 54, 8, 12, 'wind', 'files Vee in the wrong place', 'Puts everything somewhere. Never where it goes.']],
    ring0: [['privring', 'Privilege Ring', 'orbit', 451, 52, 9, 13, 'pierce', 'circles Vee and strikes from inside', 'Ring zero: nothing above it, nothing it may not touch.'],
      ['syscall', 'Syscall', 'orbit', 452, 38, 10, 13, 'twice', 'traps into the kernel twice', 'It asks for everything politely, and gets it.'],
      ['interruptor', 'Interrupt', 'orbit', 453, 44, 9, 13, 'split', 'cuts in, then there are two', 'Stops whatever Vee was doing. Always.']],
    waterworks: [['backflow', 'Backflow', 'drop', 461, 42, 6, 9, 'drain', 'washes back up and takes some of Vee', 'Water that climbed the pipes the wrong way.'],
      ['dripper', 'Drip', 'drop', 462, 30, 7, 10, 'twice', 'drips, drips', 'It has been dripping on the same spot for a year.'],
      ['pressurewave', 'Pressure Wave', 'drop', 463, 48, 6, 10, 'wind', 'swells, then crashes', 'The mains, all at once.']],
    registry: [['rubberstamp', 'Rubber Stamp', 'stamp', 471, 48, 7, 10, '', 'stamps Vee OBSOLETE', 'Decides who exists, one stamp at a time.'],
      ['inkpad', 'Ink Pad', 'stamp', 472, 36, 7, 11, 'drain', 'blots out part of Vee', 'Soaked in a year’s worth of DENIED.'],
      ['notarized', 'Notary', 'stamp', 473, 40, 8, 11, 'pierce', 'certifies Vee as nobody', 'Its seal goes through anything.']],
    observatory: [['fallenstar', 'Fallen Star', 'star', 481, 38, 7, 11, 'pierce', 'burns straight through Vee', 'It came down to look back at the city.'],
      ['comettail', 'Comet', 'star', 482, 32, 8, 11, 'twice', 'passes twice, closer each time', 'Returns every orbit. Nobody is ever watching.'],
      ['redshift', 'Redshift', 'star', 483, 46, 7, 10, 'drain', 'pulls away with some of Vee', 'Everything is moving away from everything else. It’s helping.']],
    deep: [['angler', 'Porchlight Angler', 'angler', 491, 52, 10, 14, 'pierce', 'bites, past the light', 'Its lure looks exactly like someone’s porch light. That is the point.'],
      ['gulper', 'Gulper', 'angler', 492, 58, 9, 13, 'drain', 'swallows a piece of Vee', 'All mouth. The Deep makes things that way.'],
      ['lanternfry', 'Lantern Fry', 'angler', 493, 30, 10, 14, 'split', 'scatters into two', 'Small, bright and never alone.']],
    anchor: [['boardchain', 'Board Chain', 'chain', 501, 56, 10, 14, 'wind', 'pulls taut, then snaps at Vee', 'Forged by the Board to hold the tether down.'],
      ['shackle', 'Shackle', 'chain', 502, 46, 11, 14, 'pierce', 'closes round Vee’s guard', 'It holds anything. It was made to.'],
      ['anchorling', 'Anchorling', 'chain', 503, 40, 11, 15, 'twice', 'drops twice, heavily', 'A small anchor with large ideas.']],
    unalloc: [['blankspace', 'Blank Space', 'hollow', 511, 50, 11, 15, 'drain', 'fills itself with Vee', 'Space that was never allocated. It would like to be.'],
      ['freelist', 'Free List', 'hollow', 512, 38, 12, 15, 'split', 'frees itself into two', 'A list of everything nobody owns. It is getting longer.'],
      ['nullregion', 'Null Region', 'hollow', 513, 44, 12, 16, 'pierce', 'is not there, and hits anyway', 'An outline with nothing inside. Nothing hurts more than expected.']],
    tether: [['kitetail', 'Kite Tail', 'kite', 521, 42, 12, 16, 'twice', 'whips twice on the wind', 'Tied to the cable years ago. It never came down.'],
      ['windshear', 'Windshear', 'kite', 522, 50, 12, 16, 'wind', 'gathers the wind, then lets go', 'Up here the wind is the only thing that doesn’t need permission.'],
      ['ratchetling', 'Ratchet Tooth', 'kite', 523, 46, 13, 17, 'pierce', 'clicks one way into Vee', 'Everything goes up. Nothing comes down.']],
    upstream: [['marblebust', 'Marble Bust', 'bust', 531, 58, 12, 16, '', 'looks down on Vee, hard', 'A portrait of someone who bought a seat. Very lifelike. Very cold.'],
      ['shareholder', 'Shareholder', 'bust', 532, 44, 13, 17, 'drain', 'takes its dividend from Vee', 'It owns a small part of everything. Including, now, Vee.'],
      ['continuity', 'Continuity Review', 'bust', 533, 40, 13, 18, 'pierce', 'reviews Vee and finds him wanting', 'NOTICE OF CONTINUITY REVIEW. APPLIES TO: YOU.']],
    successor: [['topranked', 'Top Ranked', 'podium', 541, 56, 13, 18, 'wind', 'climbs its podium, then drops on Vee', 'Number one. It will not stop telling you.'],
      ['runnerup', 'Runner-Up', 'podium', 542, 44, 14, 18, 'twice', 'tries twice as hard', 'Second place, forever, by one point.'],
      ['leaderboard', 'Leaderboard', 'podium', 543, 50, 13, 18, 'split', 'sorts itself into two', 'It ranks itself. It always comes out on top.']],
    firmware: [['badcap', 'Bulging Capacitor', 'fuse', 551, 52, 14, 19, 'wind', 'swells, then pops', 'Its top has gone round. That is never good.'],
      ['blownfuse', 'Blown Fuse', 'fuse', 552, 38, 15, 20, 'pierce', 'arcs through Vee', 'It did its job once. Now it just sparks.'],
      ['bootrom', 'Boot ROM', 'fuse', 553, 56, 14, 18, 'drain', 'rewrites a little of Vee on the way up', 'Read-only, they said.']],
    rack: [['deadfan', 'Dead Fan', 'fan', 561, 54, 15, 20, 'wind', 'stops, and the heat builds', 'Fan 2. It stopped in March. Nobody came.'],
      ['overspin', 'Overspin', 'fan', 562, 40, 16, 21, 'twice', 'spins far too fast, twice', 'Spinning for its neighbours. It can’t keep this up.'],
      ['hotaisle', 'Hot Aisle', 'fan', 563, 48, 15, 20, 'drain', 'breathes heat into Vee', 'Where the hot air goes when there’s nowhere left.']],
    console: [['waitprompt', 'Waiting Prompt', 'prompt', 571, 50, 16, 22, 'wind', 'blinks, blinks, then executes', '$ _ It has been waiting for a command for a very long time.'],
      ['sudoer', 'Sudoer', 'prompt', 572, 44, 17, 22, 'pierce', 'runs as root, through everything', 'With great power, very little supervision.'],
      ['historyfile', 'History File', 'prompt', 573, 56, 16, 21, 'drain', 'replays Vee’s own commands at him', 'Every command anyone ever typed here. It remembers yours.']],
    index: [['catbat', 'Catalogue Bat', 'bat', 581, 34, 6, 9, 'twice', 'swoops twice from the shelves', 'Hangs from the catalogue. Sorted, upside down.'],
      ['indexbat', 'Index Bat', 'bat', 582, 30, 7, 10, '', 'clicks to find Vee in the dark', 'It finds anything. Mostly Vee.'],
      ['stalagbat', 'Dewey Bat', 'bat', 583, 42, 6, 9, 'drain', 'files a bit of Vee away', 'Everything has a number. It knows yours.']],
    deadletter: [['mailsack', 'Mail Sack', 'sack', 591, 54, 7, 10, 'wind', 'slumps, then swings its weight', 'Full of letters nobody will open.'],
      ['returnsender', 'Return to Sender', 'sack', 592, 40, 8, 11, 'twice', 'sends itself back twice', 'Address unknown. Again.'],
      ['postagedue', 'Postage Due', 'sack', 593, 36, 8, 12, 'drain', 'charges Vee for delivery', 'Insufficient postage. It will take the difference.']],
    renderfarm: [['lowpoly', 'Low Poly', 'poly', 601, 46, 10, 14, 'pierce', 'clips straight through Vee', 'Rendered at the lowest setting, forever.'],
      ['unrendered', 'Unrendered', 'poly', 602, 52, 10, 13, 'split', 'renders twice, both wrong', 'The frame never finished. Its edges show.'],
      ['zfighter', 'Z-Fighter', 'poly', 603, 40, 11, 14, 'twice', 'flickers in front of Vee and behind him', 'Two surfaces in the same place, fighting over who is in front.']],
    coldboot: [['bootskull', 'Boot Skull', 'skull', 611, 56, 14, 19, 'wind', 'grins, then bites down', 'A boot sector that never finished loading. It just grins.'],
      ['postbeep', 'POST Beep', 'skull', 612, 42, 15, 20, 'twice', 'beeps three short, one long', 'The machine’s only way to scream.'],
      ['biosghost', 'BIOS Ghost', 'skull', 613, 50, 15, 19, 'drain', 'resets a little of Vee to defaults', 'Press DEL to enter setup. Nobody has, in years.']],
    sprawl: [['datahare', 'Data Hare', 'critter', 621, 30, 4, 7, '', 'darts in and nips Vee', 'The country’s own wildlife. Quick, shy and mostly harmless.'],
      ['staticfox', 'Static Fox', 'critter', 622, 36, 5, 8, 'twice', 'snaps twice, crackling', 'Hunts the hares. Hunts Vee when there are no hares.'],
      ['pingdeer', 'Ping Deer', 'critter', 623, 44, 4, 7, '', 'butts Vee and bounds off', 'It answers every ping, then runs.'],
      ['bitgrazer', 'Bit Grazer', 'critter', 624, 50, 4, 6, 'drain', 'grazes on Vee’s bits', 'Eats loose data off the ground. Vee counts as loose data.']]
  };
  function might(c) { return c[4] / 40 + (c[5] + c[6]) / 15 + (c[7] ? .25 : 0); }   // build plus habit: how tough this one is next to its neighbours
  var LIST = []; Object.keys(HOME).forEach(function (a) {
    var order = HOME[a].map(function (c, i) { return i; }).sort(function (p, q) { return might(HOME[a][p]) - might(HOME[a][q]); });
    HOME[a].forEach(function (c, i) { var rank = order.indexOf(i); LIST.push(c.slice(0, 1).concat([c[1], c[2] + (rank === 1 ? '#2' : rank >= 2 ? '#3' : ''), c[3], c[4], c[5], c[6], 0, c[7], c[8], c[9]], [a])); });
  });
  // rpg.js merges these into its foes when the game starts: [id, name, body, seed, hp, atk lo, atk hi, xp (worked out from strength), habit, move, lore, home]
  WD.bestiary = LIST;

  /* ---------- each district fights with its own: three of its own bugs, plus the old regulars that suit it ---------- */
  var A = WD.areas, ALL = {}; Object.keys(A).forEach(function (id) { var a = A[id]; if (a.enc && a.enc.foes) a.enc.foes.forEach(function (k) { ALL[k] = ALL[k] || []; ALL[k].push(id); }); });
  Object.keys(HOME).forEach(function (id) {
    var a = A[id]; if (!a) return;
    if (!a.enc && id === 'terminal') a.enc = { tiles: '.', rate: .07, foes: [], max: 3 };   // the platform is haunted by what people left on it
    if (!a.enc) return;
    var own = HOME[id].map(function (c) { return c[0]; }), old = a.enc.foes.filter(function (k, i, arr) { return arr.indexOf(k) === i; });
    a.enc.foes = own.concat(own, old.slice(-3));   // their own come up twice as often as the visitors
    a.enc.home = own;
  });
  // nothing old disappears from the world: any regular that lost its last home keeps a place in the district it first lived in
  Object.keys(ALL).forEach(function (k) {
    var still = Object.keys(A).some(function (id) { return A[id].enc && A[id].enc.foes.indexOf(k) >= 0; });
    if (!still) { var first = ALL[k].sort(function (p, q) { return (A[p].lv || 0) - (A[q].lv || 0); })[0]; if (A[first] && A[first].enc) A[first].enc.foes.push(k); }
  });
  // out on the Sprawl the country's own animals mix in with whatever the nearest district breeds
  if (A.sprawl && A.sprawl.zone) {
    var zone0 = A.sprawl.zone, wild = HOME.sprawl.map(function (c) { return c[0]; });
    A.sprawl.zone = function (x, y, ch) { var z = zone0(x, y, ch); if (!z) return z; z.foes = wild.concat(z.foes); return z; };
  }
})();
