// Reachability audit for every main-story objective: is the target there, and can Vee walk to it?
// Runs inside the page (page.evaluate). Returns a list of rows: [key, area, kind, status, detail]
(function () {
  var WD = window.MeridianWorld, A = WD.areas, T = WD.bookTrig, out = [];
  function grid(a) {
    var rows = a.map.map(function (r) { return r.split(''); });
    (a.blds || []).forEach(function (b) { if (!b.w) return; for (var y = b.y; y < b.y + b.h; y++) for (var x = b.x; x < b.x + b.w; x++) if (rows[y]) rows[y][x] = 'X'; if (b.door != null) rows[b.doorTop ? b.y : b.y + b.h - 1][b.x + b.door] = 'd'; });
    return rows;
  }
  function solid(rows, a, x, y) {
    var t = (rows[y] || [])[x]; if (t == null) return true;
    if ('TX~pdsocFlGMr'.indexOf(t) >= 0) return true;
    if (WD.solidAt && WD.solidAt(a.__id, x, y)) return true;
    return false;
  }
  function starts(id, a) {   // spawn, every arrival tile from other areas, and the door-arrivals of interiors
    var s = []; if (a.spawn) s.push(a.spawn);
    Object.keys(A).forEach(function (o) { var ex = A[o].exits || {}; Object.keys(ex).forEach(function (k) { if (ex[k][0] === id) s.push([ex[k][1], ex[k][2]]); }); var ln = A[o].links || {}; Object.keys(ln).forEach(function (k) { if (ln[k][0] === id) s.push([ln[k][1], ln[k][2]]); }); });
    return s;
  }
  function flood(id) {
    var a = A[id]; a.__id = id; var rows = grid(a), seen = {}, q = [];
    starts(id, a).forEach(function (p) { var k = p[0] + ',' + p[1]; if (!seen[k]) { seen[k] = 1; q.push(p); } });
    while (q.length) { var p = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var x = p[0] + d[0], y = p[1] + d[1], k = x + ',' + y; if (seen[k] || solid(rows, a, x, y)) return; seen[k] = 1; q.push([x, y]); }); }
    return { seen: seen, rows: rows };
  }
  function nextTo(F, x, y) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(function (d) { return F.seen[(x + d[0]) + ',' + (y + d[1])]; }); }
  var G0 = { f: {}, save: { flags: {}, lvl: 100 } };
  Object.keys(T).forEach(function (key) {
    var t = T[key], a; try { a = typeof t.a === 'function' ? t.a(G0) : t.a; } catch (e) { a = '?'; }
    if (!A[a]) { out.push([key, a, '-', 'NO AREA', '']); return; }
    var F = flood(a), why = '';
    if (t.npc) {
      var n = (A[a].npcs || []).filter(function (q) { return q.id === t.npc; })[0];
      if (!n) out.push([key, a, 'npc ' + t.npc, 'NPC NOT IN AREA', '']);
      else out.push([key, a, 'npc ' + t.npc, nextTo(F, n.x, n.y) ? 'ok' : 'UNREACHABLE', n.x + ',' + n.y]);
    } else if (t.door) {
      var b = (A[a].blds || []).filter(function (b2) { return b2.kind === t.door && b2.door != null; })[0];
      if (!b) out.push([key, a, 'door ' + t.door, 'NO DOOR', '']);
      else { var dx = b.x + b.door, dy = b.doorTop ? b.y : b.y + b.h - 1; out.push([key, a, 'door ' + t.door, nextTo(F, dx, dy) ? 'ok' : 'UNREACHABLE', dx + ',' + dy]); }
    } else if (t.spot) { var s = t.spot.split(',').map(Number); out.push([key, a, 'spot', nextTo(F, s[0], s[1]) ? 'ok' : 'UNREACHABLE', t.spot]); }
    else if (t.at) { var ok = Object.keys(F.seen).some(function (k) { var p = k.split(',').map(Number); return Math.abs(p[0] - t.at[0]) + Math.abs(p[1] - t.at[1]) <= (t.at[2] || 2); }); out.push([key, a, 'at', ok ? 'ok' : 'UNREACHABLE', t.at.join(',')]); }
    else if (t.zone) { var ok2 = Object.keys(F.seen).some(function (k) { var p = k.split(',').map(Number); return t.zone(p[0], p[1]); }); out.push([key, a, 'zone', ok2 ? 'ok' : 'UNREACHABLE', '']); }
    else if (t.wagon) out.push([key, a, 'wagon', 'ok?', '']);
    else out.push([key, a, 'anywhere', Object.keys(F.seen).length ? 'ok' : 'UNREACHABLE', '']);
    var go = typeof t.go === 'function' ? (function () { try { return t.go(G0); } catch (e) { return ''; } })() : t.go;
    out[out.length - 1].push(go);
  });
  return out;
})();
