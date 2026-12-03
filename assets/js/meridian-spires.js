/* Afterlift: the district spires. Every district has a spire of its own, a small cousin of the Spire in the Plaza,
   standing in an open square near where Vee comes in. Face one and press talk: its light comes down, the party steps out
   around Vee, everyone is healed to full, anyone who had fallen gets back up, and the spire becomes the place Vee restarts. */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  var SKIP = { plaza: 1, sprawl: 1 };   // the Plaza has the Spire itself; the Sprawl is open water and coast
  var OPEN = function (c) { return c != null && 'TX~pdsocFlGMr'.indexOf(c) < 0 && c !== 'd'; };
  var at = {};
  // where the spire stands: the nearest open square to the district's entrance, with clear ground all round it
  function spot(id) {
    if (at[id] !== undefined) return at[id];
    var A = WD.areas[id]; at[id] = null; if (!A || SKIP[id] || A.interior || !A.map || !A.spawn) return null;
    var M = A.map, sx = A.spawn[0], sy = A.spawn[1], npc = {};
    (A.npcs || []).forEach(function (n) { npc[n.x + ',' + n.y] = 1; });
    function ok(x, y) {
      if (y < 2 || y >= M.length - 1 || x < 1 || x >= M[0].length - 1) return false;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var c = M[y + dy] && M[y + dy][x + dx]; if (!OPEN(c) || npc[(x + dx) + ',' + (y + dy)]) return false; }
      if (!OPEN(M[y - 2] && M[y - 2][x])) return false;   // room above for its height
      return !(Math.abs(x - sx) + Math.abs(y - sy) < 2);
    }
    function roomy(x, y) {   // a tighter district: the four sides clear will do
      if (y < 2 || y >= M.length - 1 || x < 1 || x >= M[0].length - 1 || npc[x + ',' + y]) return false;
      return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(function (d) { return OPEN(M[y + d[1]][x + d[0]]) && !npc[(x + d[0]) + ',' + (y + d[1])]; }) && !(Math.abs(x - sx) + Math.abs(y - sy) < 2);
    }
    for (var pass = 0; pass < 2; pass++) for (var r = 2; r <= 16; r++) for (var dy2 = -r; dy2 <= r; dy2++) for (var dx2 = -r; dx2 <= r; dx2++) {
      if (Math.max(Math.abs(dx2), Math.abs(dy2)) !== r) continue;
      if ((pass ? roomy : ok)(sx + dx2, sy + dy2)) return (at[id] = [sx + dx2, sy + dy2]);
    }
    return null;
  }
  WD.spireAt = spot;
  var solid0 = WD.solidAt;
  WD.solidAt = function (id, x, y) { var p = spot(id); if (p && p[0] === x && p[1] === y) return true; return solid0 ? solid0(id, x, y) : false; };

  /* ---------- drawing: the spire, its light, and the healing ---------- */
  var FX = null;   // { t0, area, x, y } while a spire is working
  var FLOAT = [];  // numbers and words rising over the party
  function drawSpire(cx, cam, x, y, t) {
    var bx = x * 16 - cam.x, by = y * 16 - cam.y, pulse = .55 + .45 * Math.sin(t * 2.2 + x);
    cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(bx + 2, by + 13, 12, 3);
    cx.fillStyle = '#3a3a42'; cx.fillRect(bx + 2, by + 10, 12, 5);   // plinth
    cx.fillStyle = '#5c5c66'; cx.fillRect(bx + 3, by + 10, 10, 1);
    cx.fillStyle = '#4a4a54'; cx.beginPath(); cx.moveTo(bx + 4, by + 10); cx.lineTo(bx + 7, by - 22); cx.lineTo(bx + 9, by - 22); cx.lineTo(bx + 12, by + 10); cx.fill();   // the needle
    cx.fillStyle = '#6e6e7a'; cx.beginPath(); cx.moveTo(bx + 8, by - 22); cx.lineTo(bx + 9, by - 22); cx.lineTo(bx + 12, by + 10); cx.lineTo(bx + 10, by + 10); cx.fill();
    cx.fillStyle = '#2a2a30'; for (var i = 0; i < 3; i++) cx.fillRect(bx + 6, by - 12 + i * 8, 4, 1);   // bands
    var g = cx.createRadialGradient(bx + 8, by - 24, 0, bx + 8, by - 24, 10); g.addColorStop(0, 'rgba(255,255,255,' + (.9 * pulse) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = g; cx.fillRect(bx - 4, by - 36, 24, 24);
    cx.fillStyle = '#ffffff'; cx.fillRect(bx + 7, by - 26, 2, 3);   // the light at the tip
  }
  var props0 = WD.props;
  WD.props = function (A) {
    var out = props0 ? props0(A) : [], p = A && spot(A.id);
    if (p) out.push({ y: p[1] + .1, draw: function (cx, cam, t) { drawSpire(cx, cam, p[0], p[1], t); } });
    return out;
  };
  var over0 = WD.drawOver;
  WD.drawOver = function (cx, o) {
    if (FX && o.area && FX.area === o.area.id) {
      var k = (performance.now() - FX.t0) / 1000, sx = FX.x * 16 + 8 - o.cam.x, sy = FX.y * 16 - 24 - o.cam.y;
      // a column of light from the sky into the tip, then a ring that rolls out across the square
      var col = Math.max(0, Math.min(1, k / .5)) * (k < 3.2 ? 1 : Math.max(0, 1 - (k - 3.2) / .6));
      if (col > 0) { var gr = cx.createLinearGradient(0, 0, 0, sy); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,' + (.75 * col) + ')'); cx.fillStyle = gr; cx.fillRect(sx - 3, 0, 6, sy); }
      for (var r = 0; r < 3; r++) { var rk = k - .6 - r * .35; if (rk < 0 || rk > 1.6) continue; var rad = rk * 90; cx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, .8 - rk / 2) + ')'; cx.lineWidth = 1.5; cx.beginPath(); cx.ellipse(sx, sy + 34, rad, rad * .45, 0, 0, Math.PI * 2); cx.stroke(); }
      if (k > 4.2) FX = null;
    }
    var now = performance.now();
    FLOAT = FLOAT.filter(function (f) { return now - f.t0 < 2200; });
    FLOAT.forEach(function (f) {
      var a = f.ref === 'vee' ? { px: o.me.px, py: o.me.py } : (o.area.npcs || []).filter(function (n) { return n.id === 'sc_' + f.ref; })[0]; if (!a) return;
      var k2 = (now - f.t0) / 2200, x = a.px + 8 - o.cam.x, y = a.py - 10 - o.cam.y - k2 * 14;
      // sparkles rising off them
      for (var i = 0; i < 6; i++) { var ph = (k2 * 2 + i / 6) % 1; cx.fillStyle = 'rgba(255,255,255,' + (1 - ph) + ')'; cx.fillRect(Math.round(a.px + 3 + (i * 37 % 11) - o.cam.x), Math.round(a.py + 12 - ph * 24 - o.cam.y), 1, 2); }
      cx.save(); cx.globalAlpha = k2 < .1 ? k2 * 10 : k2 > .8 ? (1 - k2) / .2 : 1; cx.font = 'bold 7px monospace'; cx.textAlign = 'center';
      cx.fillStyle = '#000'; cx.fillText(f.text, x + 1, y + 1); cx.fillStyle = '#fff'; cx.fillText(f.text, x, y); cx.restore();
    });
    if (over0) over0(cx, o);
  };

  /* ---------- using a spire ---------- */
  var NAMES = { kes: 'Key', odessa: 'Odessa', moth: 'Moth', piper: 'Piper', rook: 'Rook', sable: 'Sable', juni: 'Juni', ves: 'Void' };
  function list(names) { return names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]; }
  function heal(G, title, after) {
    var p = spot(G.area()) || G.pos(), party = G.party(), before = {}, revived = [];
    before.vee = G.hpOf('vee'); party.forEach(function (id) { before[id] = G.hpOf(id); if (before[id] && before[id][0] <= 0) revived.push(id); });
    var SL = [[-2, 0], [2, 0], [0, -2]], steps = [];
    steps.push({ fn: function () { FX = { t0: performance.now(), area: G.area(), x: p[0], y: p[1] }; } }, { wait: 700 });
    // the party steps out around Vee; anyone who had fallen is lying down
    party.forEach(function (id, i) { steps.push({ actor: 'sp_' + id, hero: id, at: SL[i % 3], dir: 'down', wait: 120, pose: revived.indexOf(id) >= 0 ? 'lie' : null }); });
    steps.push({ wait: 500 });
    steps.push({ fn: function () {
      G.rest();
      var now = performance.now();
      FLOAT.push({ ref: 'vee', text: 'HP ' + G.hpOf('vee')[1], t0: now });
      party.forEach(function (id, i) { FLOAT.push({ ref: 'sp_' + id, text: revived.indexOf(id) >= 0 ? 'REVIVED' : 'HP ' + G.hpOf(id)[1], t0: now + 150 * (i + 1) }); });
      if (window.MeridianMusic && MeridianMusic.sfx) try { MeridianMusic.sfx('lvl'); } catch (e) {}
    } }, { flash: .35, wait: 300 });
    revived.forEach(function (id) { steps.push({ fn: function (G2) { G2.pose('sp_' + id, null); } }, { wait: 250 }); });
    steps.push({ wait: 1200 });
    var names = party.map(function (id) { return NAMES[id] || (G.comp(id) || {}).name || id; });
    var lines = [(names.length ? 'The spire’s light pours down over Vee and ' + list(names) + '.' : 'The spire’s light pours down over Vee.') + ' Everyone’s HP is fully restored.'];
    if (revived.length) lines.push(list(revived.map(function (id) { return NAMES[id] || id; })) + (revived.length > 1 ? ' had fallen. They’re revived, and back on their feet.' : ' had fallen, and is revived and back on ' + (['rook', 'ves'].indexOf(revived[0]) >= 0 ? 'his' : 'her') + ' feet.'));
    lines.push('The spire will remember this place. If Vee halts, he’ll restart here.');
    steps.push({ say: [title, lines] });
    party.forEach(function (id) { steps.push({ walk: 'sp_' + id, toVee: 1, gap: 0 }, { vanish: 'sp_' + id }); });
    G.scene(steps, after || function () {});
  }
  WD.spireHeal = heal;
  var act0 = WD.interactAt;
  WD.interactAt = function (G, id, x, y) {
    var p = spot(id);
    if (p && p[0] === x && p[1] === y) { heal(G, (WD.areas[id].name || 'The district') + ' spire'); return true; }
    return act0 ? act0(G, id, x, y) : false;
  };
  // the Plaza's own Spire does the same, then says what it is
  var plazaSpire = WD.doors['plaza:spire'];
  if (plazaSpire) WD.doors['plaza:spire'] = function (G, b) { heal(G, 'The Spire', function () { plazaSpire(G, b); }); };
})();
