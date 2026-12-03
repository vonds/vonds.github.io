// A player's legs for the browser tests: given a goal, the next key to press. Walks through doors (into them) and up and
// down stairs (onto them), between districts and floors, the way a person would, never teleporting.
// goal: { area, npc } (stand beside them) | { area, x, y, r } (get within r) | { area } (just get there). anyRoof: 'district' counts any roof there.
window.__walkStep = function (goal) {
  var Q = window.__quest, s = Q.state(), WD = window.MeridianWorld, A = WD.areas, here = s.area, me = s.me, MAP = s.map;
  var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function inParty(id) { var p = s.save.party; return !!(p && p.has && p.has[id]); }
  function vis(a) { var F = s.save.flags; return (A[a].npcs || []).filter(function (n) { return !n.hide && !(n.gone && F[n.gone]) && !(n.need && !F[n.need]) && !(WD.companions[n.id] && inParty(n.id)); }); }
  if (me.moving || s.fade) return { wait: 1 };   // mid-step or mid-fade: the tile under Vee hasn't done its thing yet
  var atGoal = here === goal.area || (goal.anyRoof && A[here].roof && A[here].parent === goal.anyRoof);
  if (atGoal && !goal.npc && goal.x == null) return { done: true, here: here };
  // which area next
  var nextArea = null;
  if (!atGoal) {
    var prev = {}, q = [here]; prev[here] = here;
    while (q.length) { var c = q.shift(); if (c === goal.area) break; Object.keys(A[c].exits || {}).forEach(function (k) { var to = A[c].exits[k][0]; if (prev[to] == null && A[to] && to !== 'sprawl') { prev[to] = c; q.push(to); } }); }
    if (prev[goal.area] == null) return { err: 'no route from ' + here + ' to ' + goal.area };
    var cur = goal.area; while (prev[cur] !== here) cur = prev[cur]; nextArea = cur;
  }
  var npcs = vis(here), occ = {}; npcs.forEach(function (n) { occ[n.x + ',' + n.y] = n; });
  var ex = A[here].exits || {};
  function solid(x, y) { var t = (MAP[y] || '')[x]; if (t == null || 'TX~pdsocFlGMr'.indexOf(t) >= 0) return true; if (occ[x + ',' + y]) return true; if (WD.solidAt && WD.solidAt(here, x, y)) return true; return false; }
  // goal tiles in this area, and whether arriving there means "press into a door"
  var goals = {};
  if (nextArea) Object.keys(ex).forEach(function (k) { if (ex[k][0] !== nextArea) return; var p = k.split(',').map(Number), t = MAP[p[1]][p[0]];
    if (t === 'd') Object.keys(DIRS).forEach(function (d) { var v = DIRS[d], ax = p[0] - v[0], ay = p[1] - v[1]; if (!solid(ax, ay)) goals[ax + ',' + ay] = { press: d }; });
    else goals[k] = { step: 1 }; });
  else if (goal.npc) { var n = npcs.filter(function (q2) { return q2.id === goal.npc; })[0]; if (!n) return { err: goal.npc + ' not visible in ' + here };
    Object.keys(DIRS).forEach(function (d) { var v = DIRS[d], ax = n.x - v[0], ay = n.y - v[1]; if (!solid(ax, ay)) goals[ax + ',' + ay] = { face: d, npc: n.id }; }); }
  else if (goal.x != null) { for (var y = 0; y < MAP.length; y++) for (var x = 0; x < MAP[0].length; x++) if (!solid(x, y) && !ex[x + ',' + y] && Math.abs(x - goal.x) + Math.abs(y - goal.y) <= (goal.r || 0)) goals[x + ',' + y] = { arrive: 1 }; }
  var mk = me.x + ',' + me.y;
  if (goals[mk] && !goals[mk].step) { var gk = goals[mk]; if (gk.press) return { key: gk.press, door: 1 }; if (gk.face) return { done: true, face: gk.face, npc: gk.npc }; return { done: true }; }
  // breadth-first walk, never across another way out (stepping on stairs or an exit would take Vee somewhere else)
  var seen = {}, back = {}, Q2 = [[me.x, me.y]]; seen[mk] = 1; var found = null;
  while (Q2.length && !found) { var p = Q2.shift(); for (var d in DIRS) { var v = DIRS[d], nx = p[0] + v[0], ny = p[1] + v[1], kk = nx + ',' + ny; if (seen[kk] || solid(nx, ny)) continue; if (ex[kk] && !goals[kk]) continue; seen[kk] = 1; back[kk] = [p[0] + ',' + p[1], d]; if (goals[kk]) { found = kk; break; } Q2.push([nx, ny]); } }
  if (!found) return { err: 'no path in ' + here + ' to ' + (nextArea || goal.npc || 'goal') + ' from ' + mk, goals: Object.keys(goals) };
  var k2 = found, first = null; while (back[k2]) { first = back[k2][1]; k2 = back[k2][0]; if (k2 === mk) break; }
  return { key: first, here: here, next: nextArea };
};
