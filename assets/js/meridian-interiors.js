/* Afterlift: inside the buildings. Every ordinary building in Meridian (the towers, houses, villas, shacks, shops, ruins,
   booths and turrets) has a door Vee can walk through, and floors to match its size: a house has two, a tall tower six.
   Stairs join the floors, and the top floor of anything with a roof opens onto it. The story's indoor places live here too:
   the Halflight clinic, the tower lobby where Pell counts flats, Hester's flat, the Commons bakery, and the roof Kes watches from.
   Loads after the districts are built and before the book, so the book can wait for Vee inside them. */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  var A = WD.areas;
  function hs(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
  function rng(seed) { var s = seed; return function () { s += 1; return hs(s * 7.13 + seed); }; }
  var SOLID = 'TX~pdsocFlGMrUV';
  var ENTER = { tower: 1, home: 1, villa: 1, shack: 1, shop: 1, ruin: 1, booth: 1, turret: 1 };
  // doors that already belong to a quest keep doing what they did
  function keepShut(id, b) { return (id === 'patchwork' && b.sign === 'MENDER') || id === 'unalloc' || (id === 'plaza' && b.kind === 'home') || !!A[id].dungeon; }
  // the places the story needs indoors: which building, and what it becomes
  var SPECIAL = [
    { area: 'commons', kind: 'home', x: 23, y: 2, tag: 'bakery', set: { kind: 'shop', sign: 'BAKERY' }, name: 'The Commons Bakery', sub: 'Bread, made by hand, for people who might come back.' },
    { area: 'halflight', kind: 'home', x: 2, y: 14, tag: 'clinic', set: { kind: 'shop', sign: 'CLINIC' }, name: 'Halflight Clinic', sub: 'The last clinic in the district. The sign is held on with tape.', theme: 'clinic' },
    { area: 'commons', kind: 'tower', x: 29, y: 1, tag: 'kesroof', name: 'Calloway House' },
    { area: 'halflight', kind: 'tower', x: 11, y: 2, tag: 'pelltower', name: 'Linden Heights' },
    { area: 'halflight', kind: 'tower', x: 29, y: 2, tag: 'hester', name: 'Harrow Court', flat: 2, flatName: 'Hester’s Flat', flatSub: 'A window, a chair, and a notebook on the floor.' }
  ];
  // towers and villas have names, like buildings anywhere; the rest are known by what they are and where
  var NAMES = {
    tower: ['Calloway House', 'The Aster', 'Brightwater Court', 'Linden Heights', 'Harrow Court', 'Kestrel House', 'Vesper Court', 'The Whitcombe', 'Juniper Point', 'Marlowe House', 'The Ellery', 'Fenwick Tower'],
    shack: ['The Billboard House', 'Number 114', 'The Tin Room', 'Car Door House', 'Signal House', 'The Crate'],
    villa: ['Villa Serein', 'Lowther House', 'The Orchard House', 'Villa Ostra', 'Greyfriars', 'Belmont House', 'Villa Clement', 'Ashgrove']
  };
  var nameN = { tower: 0, villa: 0, shack: 0 };
  NAMES.tower = NAMES.tower.filter(function (n) { return ['Calloway House', 'Linden Heights', 'Harrow Court'].indexOf(n) < 0; });
  var KIND_NAME = { tower: 'Tower', home: 'House', villa: 'Villa', shack: 'Shack', shop: 'Shop', ruin: 'Ruin', booth: 'Booth', turret: 'Turret' };
  var FLAVOR = {   // what's inside, when nobody wrote it down before
    tower: [['Pigeonholes by the lifts, one for every flat. Most hold a year of letters nobody opened.'], ['A notice board: RESIDENTS’ MEETING, THURSDAY. It doesn’t say which Thursday. It has been every Thursday since.'], ['A coat stand with one coat on it. The pockets are full of tickets for a Lift that left.']],
    home: [['A kitchen table laid for two. One chair pushed in, one pulled out, as if someone just stood up.'], ['Photos on the wall have gone grey from the edges in. The faces are the last part to go.'], ['A radio on the windowsill, tuned to a station that stopped broadcasting. It still hisses, politely.']],
    villa: [['A hall of mirrors, each one reflecting a room that isn’t there any more.'], ['Dust sheets over everything. Somebody meant to come back for it all.'], ['A piano with every key the same grey. When Vee presses one, it plays the note the owner liked best.']],
    shack: [['A home made of whatever was left: a billboard for a wall, a car door for a door. It is warmer than it looks.'], ['A stove made from a server case. Someone cooks on it every night, for whoever turns up.'], ['Hand-drawn maps of the Patchwork, pinned up in layers. Each one is newer than the last and has fewer streets.']],
    shop: [['Shelves of stock that will never be sold, kept neatly faced anyway.'], ['A till drawer, open, empty. A note in it: BACK IN FIVE MINUTES.'], ['A price list in chalk. Somebody keeps the prices current, for nobody.']],
    ruin: [['Rooms that were planned and never built: half a staircase, a doorway into nothing, a floor that stops.'], ['A floor plan nailed to a wall. The rooms on it are nicer than the rooms here.']],
    booth: [['A stool, a lamp, a ledger of tickets. Every line in it says SOLD OUT.']],
    turret: [['A lookout post. The log book says ALL QUIET every hour, for a year, in the same handwriting.']]
  };

  function stampRows(a) {
    var rows = a.map.map(function (r) { return r.split(''); });
    (a.blds || []).forEach(function (b) { if (!b.w) return; for (var y = b.y; y < b.y + b.h; y++) for (var x = b.x; x < b.x + b.w; x++) if (rows[y]) rows[y][x] = 'X'; if (b.door != null) rows[b.doorTop ? b.y : b.y + b.h - 1][b.x + b.door] = 'd'; });
    return rows;
  }
  function freeOutside(a, rows, x, y) {
    var c = rows[y] && rows[y][x]; if (c == null || SOLID.indexOf(c) >= 0 || c === 'E' || c === 'G') return false;
    if ((a.exits || {})[x + ',' + y]) return false;
    if ((a.npcs || []).some(function (n) { return n.x === x && n.y === y; })) return false;
    return true;
  }
  // a door for a building that never had one: on the street side, as near the middle as the street allows
  function pickDoor(a, b) {
    if (b.door != null) return { door: b.door, top: !!b.doorTop };
    var rows = stampRows(a), cols = [];
    for (var c = 1; c < b.w - 1; c++) cols.push(c); if (!cols.length) cols = [0];
    cols.sort(function (p, q) { return Math.abs(p - (b.w - 1) / 2) - Math.abs(q - (b.w - 1) / 2); });
    for (var i = 0; i < cols.length; i++) if (freeOutside(a, rows, b.x + cols[i], b.y + b.h)) return { door: cols[i], top: false };
    for (var j = 0; j < cols.length; j++) if (freeOutside(a, rows, b.x + cols[j], b.y - 1)) return { door: cols[j], top: true };
    return null;
  }
  function floorsOf(b) {
    if (b.kind === 'booth') return 1;
    var n = 1 + (b.rise || 0) + (b.kind === 'tower' ? 1 : 0);
    return Math.max(1, Math.min(6, n));
  }
  function hasRoof(b, n) { return b.kind !== 'booth' && (n > 1 || (b.rise || 0) >= 1); }
  function compass(a, b) {
    var W = a.map[0].length, H = a.map.length, dx = (b.x + b.w / 2) - W / 2, dy = (b.y + b.h / 2) - H / 2, v = '', h = '';
    if (Math.abs(dy) > H * .12) v = dy < 0 ? 'North' : 'South';
    if (Math.abs(dx) > W * .12) h = dx < 0 ? 'West' : 'East';
    return v && h ? v + '-' + h : v || h || 'Central';
  }
  function title(s) { return String(s).toLowerCase().replace(/(^|\s)\S/g, function (m) { return m.toUpperCase(); }); }
  // what the old door used to say: kept, and now read inside
  function oldLines(pid, b, kind0) {
    var h = WD.doors[pid + ':' + kind0]; if (!h) return null;
    var got = [], bad = false, G0 = { f: {}, save: { flags: {}, lvl: 1 }, lit: function () { return false; }, lights: function () { return 0; }, party: function () { return []; }, inParty: function () { return false; },
      say: function (who, lines, opts) { if (opts) bad = true; got = got.concat(lines || []); }, scene: function () { bad = true; }, rest: function () {}, travel: function () { bad = true; } };
    try { h(G0, b); } catch (e) { return null; }
    if (bad || !got.length) return null;
    got = got.map(function (l) { return String(l).replace(/^Locked\.\s*/, '').replace(/^Through the glass:\s*/, '').replace(/^Inside:\s*/, ''); }).filter(function (l) { return l && !/^Locked\.?$/.test(l); })
      .map(function (l) { return l.charAt(0).toUpperCase() + l.slice(1); });
    return got.length ? got : null;
  }

  var OUT = { byTag: {}, list: [] };
  var tick = 0;
  function build(pid, a, b, idx, sp) {
    var kind0 = b.kind;
    if (sp && sp.set) Object.keys(sp.set).forEach(function (k) { b[k] = sp.set[k]; });
    var dp = pickDoor(a, b); if (!dp) return null;
    var flavor = oldLines(pid, b, kind0);
    b.door = dp.door; if (dp.top) b.doorTop = 1;
    var dx = b.x + b.door, dy = dp.top ? b.y : b.y + b.h - 1, out = [dx, dp.top ? b.y - 1 : b.y + b.h];
    var N = floorsOf(b), roof = hasRoof(b, N), seed = (b.seed || 1) * 31 + idx * 7 + pid.length * 13, r = rng(seed);
    var W = Math.max(12, Math.min(21, b.w * 3)), H = Math.max(9, Math.min(13, b.h * 2 + 1));
    if (sp && (sp.tag === 'clinic' || sp.tag === 'bakery')) { W = Math.max(W, 14); H = Math.max(H, 11); }
    var base = pid + '_' + (b.sign ? b.sign.toLowerCase().replace(/[^a-z0-9]+/g, '') : b.kind) + idx;
    var where = compass(a, b), dname = A[pid].name.replace(/^The /, '').replace(/^Meridian /, '').replace(/ Nine$/, '');
    var label = (sp && sp.name) || (NAMES[b.kind] ? NAMES[b.kind][nameN[b.kind]++ % NAMES[b.kind].length] : b.kind === 'booth' && b.sign ? title(b.sign).replace(/^Tickets$/, 'Ticket') + ' Booth' : b.sign ? dname + ' ' + title(b.sign) : dname + ' ' + where + ' ' + KIND_NAME[b.kind]);
    var ids = []; for (var f = 1; f <= N; f++) ids.push(base + '_' + f); var roofId = roof ? base + '_roof' : null;
    var ex = Math.floor(W / 2);
    function upAt(f) { return f % 2 ? [W - 3, 2] : [2, 2]; }
    var made = [];
    for (var fl = 1; fl <= N + (roof ? 1 : 0); fl++) {
      var isRoof = fl === N + 1, g = [], blds = [], exits = {}, caches = {}, id = isRoof ? roofId : ids[fl - 1];
      for (var y = 0; y < H; y++) { g.push([]); for (var x = 0; x < W; x++) g[y].push(y === 0 || x === 0 || y === H - 1 || x === W - 1 ? 'T' : '.'); }
      var keepClear = {};
      var clear = function (x2, y2) { keepClear[x2 + ',' + y2] = 1; };
      // the way in, the way up, the way down
      if (fl === 1) { g[H - 1][ex] = 'E'; exits[ex + ',' + (H - 1)] = [pid, out[0], out[1], { face: dp.top ? 'up' : 'down' }]; for (var cy = H - 2; cy >= H - 4; cy--) clear(ex, cy); }
      if (!isRoof && (fl < N || roof)) { var u = upAt(fl); g[u[1]][u[0]] = 'U'; var nid = fl < N ? ids[fl] : roofId; exits[u[0] + ',' + u[1]] = [nid, u[0], u[1] + 1, { face: 'down', inside: 1 }]; clear(u[0], u[1] + 1); clear(u[0] - 1, u[1]); clear(u[0] + 1, u[1]); }
      if (fl > 1) { var d = upAt(fl - 1); g[d[1]][d[0]] = 'V'; exits[d[0] + ',' + d[1]] = [ids[fl - 2], d[0], d[1] + 1, { face: 'down', inside: 1 }]; clear(d[0], d[1] + 1); clear(d[0] - 1, d[1]); clear(d[0] + 1, d[1]); }
      // rooms off a corridor on the upper floors of the big buildings
      if (!isRoof && fl > 1 && W >= 15 && H >= 11 && (b.kind === 'tower' || b.kind === 'villa')) {
        var p1 = Math.floor(W / 3), p2 = Math.floor(2 * W / 3), wy = H - 5;
        [p1, p2].forEach(function (px) { for (var yy = 1; yy <= wy; yy++) g[yy][px] = 'T'; });
        for (var xx = 1; xx < W - 1; xx++) if (g[wy][xx] === '.') g[wy][xx] = 'T';
        [[1, p1], [p1 + 1, p2], [p2 + 1, W - 1]].forEach(function (rm) { var gx = Math.floor((rm[0] + rm[1] - 1) / 2); g[wy][gx] = '.'; clear(gx, wy - 1); clear(gx, wy + 1); });
      }
      // what's in the room
      var free = function (x2, y2, w2, h2) {
        for (var yy2 = y2; yy2 < y2 + h2; yy2++) for (var xx2 = x2; xx2 < x2 + w2; xx2++) { if (g[yy2] == null || g[yy2][xx2] !== '.' || keepClear[xx2 + ',' + yy2]) return false; }
        return !blds.some(function (o) { return x2 < o.x + o.w && x2 + w2 > o.x && y2 < o.y + o.h && y2 + h2 > o.y; });
      };
      var place = function (o) { if (!free(o.x, o.y, o.w, o.h)) return null; blds.push(o); if (!connected()) { blds.pop(); return null; } return o; };
      var put = function (kind, w2, h2, rise, tries, sign, rows) {
        for (var t = 0; t < (tries || 40); t++) {
          var px2 = 1 + Math.floor(r() * (W - 1 - w2)), py2 = rows ? rows[Math.floor(r() * rows.length)] : 1 + Math.floor(r() * (H - 2 - h2));
          if (!free(px2, py2, w2, h2)) continue;
          var o = { x: px2, y: py2, w: w2, h: h2, kind: kind, seed: 1 + Math.floor(r() * 9), rise: rise || 0 }; if (sign) o.sign = sign; blds.push(o);
          if (!connected()) { blds.pop(); continue; }
          return o;
        }
        return null;
      };
      var connected = function () {   // every way in, up and down, and the middle of the room, still reachable from each other
        var s = {}, q = [], start = null, need = [];
        Object.keys(exits).forEach(function (k) { var p = k.split(',').map(Number); need.push(p); });
        for (var yy3 = 1; yy3 < H - 1 && !start; yy3++) for (var xx3 = 1; xx3 < W - 1; xx3++) if (open(xx3, yy3)) { start = [xx3, yy3]; break; }
        if (!start) return false;
        s[start] = 1; q.push(start);
        function open(x4, y4) { var c = g[y4] && g[y4][x4]; if (c == null || c === 'T' || c === 'c' || c === 's') return false; return !blds.some(function (o) { return x4 >= o.x && x4 < o.x + o.w && y4 >= o.y && y4 < o.y + o.h; }); }
        while (q.length) { var p = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (dd) { var nx = p[0] + dd[0], ny = p[1] + dd[1]; if (s[nx + ',' + ny] || !open(nx, ny)) return; s[nx + ',' + ny] = 1; q.push([nx, ny]); }); }
        var allOpen = 0, seen = Object.keys(s).length; for (var yy5 = 0; yy5 < H; yy5++) for (var xx5 = 0; xx5 < W; xx5++) if (open(xx5, yy5)) allOpen++;
        return seen === allOpen && need.every(function (p2) { return s[p2[0] + ',' + p2[1]]; });
      };
      var top = [1], low = [H - 3];
      if (isRoof) {
        put('wtank', 2, 2, 1, 60); put('vent', 1, 1, 0); put('vent', 1, 1, 0); if (r() > .4) put('aerial', 1, 1, 1);
      } else if (sp && sp.tag === 'bakery' && fl === 1) {
        place({ x: 2, y: 4, w: 5, h: 1, kind: 'bakecounter', seed: 2, rise: 1 }) || put('bakecounter', 4, 1, 1, 60, null, [4, 5]); put('oven', 2, 1, 1, 60, null, top); put('oven', 2, 1, 1, 60, null, top); put('bread', 2, 1, 1, 60, null, top); put('bread', 2, 1, 1, 60, null, top); put('table', 2, 1, 0, 40, null, low);
      } else if (sp && sp.tag === 'clinic' && fl === 1) {
        [[2, 1], [5, 1], [8, 1]].forEach(function (p3, i) { place({ x: p3[0], y: p3[1], w: 2, h: 2, kind: 'bed', seed: i + 1, sign: i === 0 ? 'BED 1' : 'EMPTY' }); });
        put('desk', 2, 1, 0, 60, null, [5, 6]); put('shelf', 2, 1, 1, 40, null, top); put('plant', 1, 1, 0);
      } else if (fl === 1 && b.kind === 'tower') {   // the lobby
        var lx = Math.floor(W / 2) - 1; place({ x: lx, y: 1, w: 2, h: 1, kind: 'lift', seed: 1, rise: 1 });
        put('mailbox', 2, 1, 1, 40, null, top); put('plant', 1, 1, 0); put('plant', 1, 1, 0); put('sofa', 2, 1, 0, 40, null, low);
      } else if (b.kind === 'shop') {
        if (fl === 1) { put('shelf', 2, 1, 1, 40, null, top); put('shelf', 2, 1, 1, 40, null, top); put('counter', 3, 1, 1, 40, null, [4, 5]); }
        else { put('drawers', 2, 1, 1, 40, null, top); put('cot', 2, 1, 0); put('table', 2, 1, 0); }
      } else if (b.kind === 'ruin') {
        put('rubble', 2, 1, 0); put('rubble', 2, 1, 0); put('rubble', 1, 1, 0); if (r() > .5) put('rubble', 2, 1, 0);
      } else if (b.kind === 'shack') {
        put('cot', 2, 1, 0); put('stove', 1, 1, 0, 40, null, top); put('table', 2, 1, 0); if (r() > .5) put('plant', 1, 1, 0);
      } else if (b.kind === 'booth') {
        put('desk', 2, 1, 0, 40, null, top);
      } else {   // flats: somewhere to sit, sleep, eat, and something to look at
        put('sofa', 2, 1, 0, 40, null, top); put('tv', 1, 1, 1, 40, null, top); put('cot', 2, 1, 0); put('table', 2, 1, 0); if (r() > .4) put('shelf', 2, 1, 1, 40, null, top); if (r() > .5) put('plant', 1, 1, 0); if (r() > .6) put('stove', 1, 1, 0, 40, null, top);
      }
      // a note by the door on the ground floor; a little something left behind upstairs, sometimes
      var spots = {};
      if (fl === 1) {
        var lines = flavor || (FLAVOR[b.kind] || FLAVOR.home)[Math.floor(hs(seed) * (FLAVOR[b.kind] || FLAVOR.home).length)];
        var sx = ex + 2 < W - 1 ? ex + 2 : ex - 2, sy = H - 3;
        if (g[sy][sx] === '.' && !blds.some(function (o) { return sx >= o.x && sx < o.x + o.w && sy >= o.y && sy < o.y + o.h; })) { g[sy][sx] = 's'; if (!connected()) g[sy][sx] = '.'; else spots[sx + ',' + sy] = lines; }
      }
      if (!isRoof && fl === N && hs(seed * 3 + 1) > .55) {
        for (var tc = 0; tc < 30; tc++) { var cx2 = 1 + Math.floor(r() * (W - 2)), cy2 = 1 + Math.floor(r() * (H - 3)); if (g[cy2][cx2] !== '.' || keepClear[cx2 + ',' + cy2] || blds.some(function (o) { return cx2 >= o.x && cx2 < o.x + o.w && cy2 >= o.y && cy2 < o.y + o.h; })) continue; g[cy2][cx2] = 'c'; if (!connected()) { g[cy2][cx2] = '.'; continue; } var it = hs(seed * 5) > .7 ? { item: 'kb', n: 1 } : { item: 'byte', n: 1 + Math.floor(hs(seed * 9) * 2) }; caches[cx2 + ',' + cy2] = it; break; }
      }
      var nm = isRoof ? label + ' · Roof' : N === 1 ? label : fl === 1 ? label + (b.kind === 'tower' ? ' · Lobby' : ' · Ground Floor') : label + ' · Floor ' + fl;
      var sub = isRoof ? 'The roof. The whole of ' + dname + ' is down there, getting quieter.' : fl === 1 ? (sp && sp.sub) || (where === 'Central' ? 'The middle of ' : where + ' ') + dname + (where === 'Central' ? '.' : '.') : 'Floor ' + fl + ' of ' + N + '.';
      if (sp && sp.flat === fl && !isRoof) { nm = sp.flatName; sub = sp.flatSub; }
      var spawn = fl === 1 ? [ex, H - 2] : (function () { var d2 = upAt(fl - 1); return [d2[0], d2[1] + 1]; })();
      var area = { name: nm, sub: sub, theme: isRoof ? 'roof' : (sp && sp.theme && fl === 1 ? sp.theme : 'flat'), tier: a.tier || 1, lv: a.lv || 1, lvMax: a.lvMax || a.lv || 1,
        map: g.map(function (row) { return row.join(''); }), blds: blds, exits: exits, gates: {}, enc: null, spawn: spawn, logs: {}, caches: caches, npcs: [],
        open: 1, interior: 1, parent: pid, floor: isRoof ? 'roof' : fl, floors: N, roof: !!isRoof, bld: base };
      A[id] = area;
      Object.keys(spots).forEach(function (k) { (function (L) { WD.spots[id + ':' + k] = function (G) { G.say('', L); }; })(spots[k]); });
      made.push(id);
    }
    // the door from the street: walk into it (or face it and press talk) to go in
    a.exits = a.exits || {};
    a.exits[dx + ',' + dy] = [ids[0], ex, H - 2, { face: 'up', inside: 1 }];
    b.__in = ids[0];
    var rec = { parent: pid, b: b, ground: ids[0], floors: ids, roof: roofId, door: [dx, dy], out: out, name: label, all: made };
    OUT.list.push(rec); if (sp) OUT.byTag[sp.tag] = rec;
    return rec;
  }

  Object.keys(A).forEach(function (pid) {
    var a = A[pid]; if (!a.blds || !a.blds.length || a.interior || a.dungeon || pid === 'sprawl') return;
    var count = {};
    a.blds.slice().forEach(function (b) {
      var sp = SPECIAL.filter(function (s) { return s.area === pid && s.x === b.x && s.y === b.y && s.kind === b.kind; })[0];
      var kind = sp && sp.set && sp.set.kind || b.kind;
      if (!ENTER[kind] || !b.w || (!sp && keepShut(pid, b))) return;
      count[kind] = (count[kind] || 0) + 1;
      try { build(pid, a, b, count[kind], sp); } catch (e) { if (window.console) console.warn('interior', pid, b.kind, e); }
    });
  });

  // the people the story keeps indoors
  function freeNear(a, x, y) {
    function ok(x2, y2) { var c = a.map[y2] && a.map[y2][x2]; if (c !== '.') return false; if ((a.blds || []).some(function (o) { return x2 >= o.x - 1 && x2 < o.x + o.w + 1 && y2 >= o.y && y2 < o.y + o.h + 1; })) return false; return !(a.npcs || []).some(function (n) { return n.x === x2 && n.y === y2; }); }
    for (var rr = 0; rr < 8; rr++) for (var dy = -rr; dy <= rr; dy++) for (var dx = -rr; dx <= rr; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === rr && ok(x + dx, y + dy)) return [x + dx, y + dy];
    return [x, y];
  }
  function move(id, from, to, x, y, dir) {
    var src = A[from], dst = A[to]; if (!src || !dst) return;
    var n = (src.npcs || []).filter(function (q) { return q.id === id; })[0]; if (!n) return;
    var p = freeNear(dst, x, y); x = p[0]; y = p[1];
    src.npcs.splice(src.npcs.indexOf(n), 1); n.x = x; n.y = y; delete n.home; delete n.hx; delete n.hy; if (dir) n.dir = dir; dst.npcs.push(n);
  }
  var T = OUT.byTag;
  if (T.kesroof && T.kesroof.roof) { var KR = A[T.kesroof.roof]; move('kes', 'commons', T.kesroof.roof, KR.map[0].length - 4, Math.floor(KR.map.length / 2), 'left'); }
  if (T.clinic) { var CL = A[T.clinic.ground]; move('odessa', 'halflight', T.clinic.ground, CL.map[0].length - 4, 3, 'down'); }
  if (T.pelltower) { var PL = A[T.pelltower.ground]; move('crew_pell', 'halflight', T.pelltower.ground, Math.floor(PL.map[0].length / 2) + 3, 4, 'down'); }

  // where something indoors is, seen from the street: the building's door (or, inside, the stairs toward it)
  WD.interiors = OUT;
  WD.interiorOf = function (id) { var a = A[id]; return a && a.interior ? OUT.list.filter(function (r) { return r.all.indexOf(id) >= 0; })[0] : null; };
  WD.districtOf = function (id) { var a = A[id]; return a && a.interior ? a.parent : id; };
})();
