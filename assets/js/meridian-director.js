/* Afterlift: the director. Reads the cutscene direction file (window.AfterliftCuts, built from _story/afterlift-cutscenes.md)
   and stages each page's cutscene around its text boxes:
   - camera: WIDE / MED / TWO / CLOSE / INSERT framing, PUSH and PULL, TILT, handheld drift in Meridian, locked framing Upstream
   - the letterbox for T2 and T3 scenes, music cues, "music out" (silence as a cue), flashes and shakes
   - going-grey (wireframe, flat grey, outline fade) and, in endings only, going-white from the edges
   - the coin, always turning over the Plaza fountain (it lands once, in Ending 11)
   - hand-drawn (T3) panels, drawn in code: the opening coin, the tether, the crash frame, the beige case, the coin landing, the water in the air
   - black cards ("End of Act One"), and the ending finale: last image, white, closing card, up to five epilogue cards, the case shot.
   The shot table is matched to the book's text by its quoted lines; shots with no line are staged just before the next one that has. */
(function () {
  var WD = window.MeridianWorld, ST = window.AfterliftStory, CUTS = window.AfterliftCuts; if (!WD || !ST || !CUTS) return;
  var P = ST.pages, BEAT = 1500;
  function SP() { return window.__aflFast ? .02 : 1; }   // tests run the clock fast
  var THROW = 11000;
  var D = WD.director = {};
  (function () { var st = document.createElement('style'); st.textContent = '.rpg-msg.afl-top{top:13%;bottom:auto}'; document.head.appendChild(st); })();

  /* ---------- music cues: the direction file's cue names, played on the soundtrack we have ---------- */
  var CUE = { prologue: 'dream_coin', mara: 'letter', windows: 'dream_wren', void_theme: 'void', commons_day: 'commons', lift_night: 'dream_lift', ledger: 'commons',
    watchdog: 'anchor', watchdog_bark: 'boss', upstream: 'dream_rain', undercroft: 'undercroft', stacks: 'stacks', reclaimer: 'boss', ratchet: 'tether', quiet_front: 'quiet',
    knights: 'cold', kes_run: 'line', continuity_suite: 'corvin', act_end: 'dream_tether', farewell: 'farewell', ending: 'dream_white', bench: 'dream_bench', chorus: 'chorus', eol: 'eol' };
  // pages that open on one of the dream tracks, whatever the cutscene's own cue
  var PAGE_MUSIC = { 'c1-lio': 'dream_bench', 'c1-promise': 'dream_wren', 'c2-glasshouse': 'dream_glasshouse', 'c8-climb': 'dream_tether', 'c9-upstream': 'dream_rain',
    'c12-day3': 'dream_sea', 'fw-wren': 'dream_wren', 'c12-farewells': 'dream_bench', 'c3-tether-reverse': 'dream_lift', 'c3-tether-cut': 'dream_lift', 'c7-cold': 'dream_coin', 'c12-schedule': 'dream_fountain' };
  D.pageMusic = PAGE_MUSIC;
  function track(cue) {
    var M = window.MeridianMusic; if (!M) return null; var T = M.tracks || [];
    if (CUE[cue] && T.indexOf(CUE[cue]) >= 0) return CUE[cue];
    if (T.indexOf(cue) >= 0) return cue;
    var pre = cue.split('_')[0]; return T.indexOf(pre) >= 0 ? pre : null;
  }
  function musicOn() { var q = window.__quest && window.__quest.state(); return !!(q && q.save && q.save.cfg && q.save.cfg.music); }
  function play(cue) { var t = track(cue); if (t && musicOn() && window.MeridianMusic) window.MeridianMusic.play(t); }
  function silence() { if (window.MeridianMusic) window.MeridianMusic.stop(); }

  /* ---------- state the world layer draws every frame ---------- */
  var V = { box: 0, boxTo: 0, zoom: 1, zoomTo: 1, zoomRate: 4, tiltY: 0, tiltTo: 0, drift: 0, lock: 0, grey: null, white: 0, whiteT0: 0, whiteDur: THROW, coinLand: 0, focus: [.5, .5] };
  D.state = V;
  var canvasEl = null;
  function canvas() { if (canvasEl && canvasEl.isConnected) return canvasEl; var r = document.querySelector('.rpg-scr canvas'); canvasEl = r; return r; }
  function screen() { return document.querySelector('.rpg-scr'); }

  // the camera is the game canvas itself, scaled about whoever the shot is on; text boxes stay put
  var last = 0;
  (function tick(now) {
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    V.zoom += (V.zoomTo - V.zoom) * Math.min(1, dt * V.zoomRate);
    V.tiltY += (V.tiltTo - V.tiltY) * Math.min(1, dt * 1.2);
    V.box += (V.boxTo - V.box) * Math.min(1, dt * 5);
    var c = canvas();
    if (c) {
      var dx = 0, dy = V.tiltY;
      if (V.drift && !V.lock) { dx += Math.sin(now / 1700) * 1.2; dy += Math.cos(now / 2300) * .9; }
      var idle = Math.abs(V.zoom - 1) < .002 && Math.abs(dx) < .01 && Math.abs(dy) < .01;
      c.style.transformOrigin = (V.focus[0] * 100).toFixed(1) + '% ' + (V.focus[1] * 100).toFixed(1) + '%';
      c.style.transform = idle ? '' : 'translate(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px) scale(' + V.zoom.toFixed(4) + ')';
    }
    requestAnimationFrame(tick);
  })(0);

  var FRAME = { WIDE: 1, MED: 1.14, TWO: 1.1, CLOSE: 1.32, INSERT: 1.45, POV: 1.2 };
  function frame(cam, sec) {
    cam = cam || ''; var w = (cam.match(/\b(WIDE|MED|TWO|CLOSE|INSERT|POV)\b/) || [])[1];
    V.lock = /LOCK/.test(cam) || boardSide() ? 1 : 0;
    var z = w ? FRAME[w] : V.zoomTo;
    if (/PUSH/.test(cam)) { V.zoomRate = .35; V.zoomTo = Math.min(1.5, z + .12); }
    else if (/PULL/.test(cam)) { V.zoom = Math.max(V.zoom, z + .2); V.zoomRate = .4; V.zoomTo = Math.max(1, z - .05); }
    else { V.zoomRate = w === 'INSERT' ? 6 : 3; V.zoomTo = z; }
    V.tiltTo = /TILT up/.test(cam) ? -6 : /TILT down/.test(cam) ? 6 : 0;
  }
  function boardSide() { var q = window.__quest && window.__quest.state(); return q && ['upstream', 'successor'].indexOf(q.area) >= 0; }
  function reset() { V.boxTo = 0; V.zoomTo = 1; V.zoomRate = 3; V.tiltTo = 0; V.drift = 0; V.lock = 0; }
  D.reset = reset;

  /* ---------- emotes: the little bubbles chip-era characters think in, and a hop for laughs and shocks ---------- */
  var EMOTES = [];
  D.emote = function (ref, kind, hop) {
    EMOTES.push({ ref: ref, kind: kind, t0: performance.now() });
    if (hop) { var n = findActor(ref); if (n && n !== 'vee') { n.py -= 5; setTimeout(function () { n.py += 3; }, 110); setTimeout(function () { n.py += 2; }, 220); } }
  };
  var lastArea = null;
  function findActor(ref) {
    if (ref === 'vee') return 'vee'; var A = lastArea; if (!A) return null;
    return (A.npcs || []).filter(function (n) { return n.id === 'sc_' + ref || n.id === ref; })[0] || null;
  }
  function drawBubble(cx, x, y, kind, k) {
    var w = 12, h = 10, bob = Math.sin(k * 9) * .6; y += bob;
    cx.save(); cx.globalAlpha = k < .1 ? k * 10 : k > .85 ? (1 - k) / .15 : 1;
    cx.fillStyle = '#f4f4f8'; cx.strokeStyle = '#141418'; cx.lineWidth = 1;
    cx.beginPath(); cx.rect(Math.round(x - w / 2) + .5, Math.round(y - h) + .5, w, h); cx.fill(); cx.stroke();
    cx.beginPath(); cx.moveTo(x - 2, y); cx.lineTo(x, y + 3); cx.lineTo(x + 2, y); cx.fill();
    cx.fillStyle = '#141418'; cx.font = 'bold 8px monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    var cy = Math.round(y - h / 2) + 1;
    if (kind === 'note') cx.fillText('♪', x, cy);
    else if (kind === 'anger') { cx.fillText('#', x, cy); }
    else if (kind === 'tear') { cx.beginPath(); cx.moveTo(x, cy - 3); cx.quadraticCurveTo(x + 3, cy + 1, x, cy + 3); cx.quadraticCurveTo(x - 3, cy + 1, x, cy - 3); cx.fill(); }
    else if (kind === '...') { for (var i = -1; i <= 1; i++) cx.fillRect(Math.round(x + i * 3) - 1, cy, 2, 2); }
    else if (kind === 'grey') { cx.strokeStyle = '#141418'; cx.strokeRect(x - 3.5, cy - 3.5, 7, 7); cx.beginPath(); cx.moveTo(x - 3.5, cy + 3.5); cx.lineTo(x + 3.5, cy - 3.5); cx.stroke(); }
    else cx.fillText(kind, x, cy);
    cx.restore();
  }

  /* ---------- drawn over the world each frame (rpg.js calls this) ---------- */
  var fountainCache = {};
  function fountains(o) {
    var id = o.area.id; if (fountainCache[id]) return fountainCache[id];
    var out = []; (o.map || []).forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (row[x] === 'F') out.push([x, y]); });
    // one coin per fountain: the middle of each cluster of F tiles
    var groups = []; out.forEach(function (p) { var g = groups.filter(function (q) { return Math.abs(q.x / q.n - p[0]) < 4 && Math.abs(q.y / q.n - p[1]) < 4; })[0]; if (g) { g.x += p[0]; g.y += p[1]; g.n++; } else groups.push({ x: p[0], y: p[1], n: 1 }); });
    return (fountainCache[id] = groups.map(function (g) { return [g.x / g.n, g.y / g.n]; }));
  }
  function drawCoin(cx, x, y, t, land) {
    var spin = Math.abs(Math.cos(t * 2.2)), w = Math.max(1, 3.4 * spin), h = 3.6;
    cx.save(); cx.fillStyle = spin > .4 ? '#e8e8ee' : '#9a9aa4'; cx.strokeStyle = '#2a2a30'; cx.lineWidth = .8;
    cx.beginPath(); cx.ellipse(x, y, w, h, 0, 0, Math.PI * 2); cx.fill(); cx.stroke();
    if (spin > .7) { cx.fillStyle = '#ffffff'; cx.fillRect(Math.round(x - 1), Math.round(y - 2), 1, 1); }
    cx.restore();
  }
  WD.drawOver = function (cx, o) {
    if (!o.area) return;
    var t = o.t; lastArea = o.area;
    var nowE = performance.now();
    EMOTES = EMOTES.filter(function (e) { return nowE - e.t0 < 1100; });
    EMOTES.forEach(function (e) {
      var n = findActor(e.ref), x, y; if (!n) return;
      if (n === 'vee') { x = o.me.px + 8 - o.cam.x; y = o.me.py - 18 - o.cam.y; } else { x = n.px + 8 - o.cam.x; y = n.py - 18 - o.cam.y; }
      drawBubble(cx, x, y, e.kind, (nowE - e.t0) / 1100);
    });
    // where the camera should centre: Vee, or whoever he is talking to
    V.focus = [Math.max(.15, Math.min(.85, (o.me.px + 8 - o.cam.x) / o.w)), Math.max(.15, Math.min(.85, (o.me.py + 4 - o.cam.y) / o.h))];
    // the coin over every fountain in the Plaza; it lands once
    if (o.area.id === 'plaza' && !V.coinLand) fountains(o).forEach(function (f) { var bob = Math.sin(t * 1.3) * .8; drawCoin(cx, f[0] * o.ts + 8 - o.cam.x, f[1] * o.ts - 18 - o.cam.y - (o.pad || 0) * 0 + bob, t); });
    // going-grey: wireframe 0.4 s, flat grey 0.4 s, outline fades 0.4 s, around whoever is being reclaimed or freed
    if (V.grey) {
      var g = V.grey, k = (performance.now() - g.t0) / 400, gx = V.focus[0] * o.w, gy = V.focus[1] * o.h, r = g.r || 22;
      if (g.ref) { var ga = findActor(g.ref); if (ga === 'vee') { gx = o.me.px + 8 - o.cam.x; gy = o.me.py + 4 - o.cam.y; } else if (ga) { gx = ga.px + 8 - o.cam.x; gy = ga.py + 2 - o.cam.y; } }
      if (k >= 3) V.grey = null; else {
        cx.save(); cx.beginPath(); cx.arc(gx, gy, r, 0, Math.PI * 2); cx.clip();
        if (k < 1) { cx.strokeStyle = 'rgba(236,236,242,.7)'; cx.lineWidth = .6; for (var gxx = gx - r; gxx < gx + r; gxx += 4) { cx.beginPath(); cx.moveTo(gxx, gy - r); cx.lineTo(gxx, gy + r); cx.stroke(); } for (var gyy = gy - r; gyy < gy + r; gyy += 4) { cx.beginPath(); cx.moveTo(gx - r, gyy); cx.lineTo(gx + r, gyy); cx.stroke(); } }
        else if (k < 2) { cx.fillStyle = 'rgba(128,128,134,.82)'; cx.fillRect(gx - r, gy - r, r * 2, r * 2); }
        else { cx.fillStyle = 'rgba(128,128,134,' + (.82 * (3 - k)).toFixed(3) + ')'; cx.fillRect(gx - r, gy - r, r * 2, r * 2); cx.strokeStyle = 'rgba(236,236,242,' + (3 - k).toFixed(3) + ')'; cx.strokeRect(gx - r + 6, gy - r + 6, r * 2 - 12, r * 2 - 12); }
        cx.restore();
      }
    }
    // going-white: endings only, in from the frame edges over one throw
    if (V.white) {
      var wk = Math.min(1, (performance.now() - V.whiteT0) / V.whiteDur), depth = wk * Math.max(o.w, o.h) * .62;
      cx.save(); cx.fillStyle = '#fff';
      var grd = function (x0, y0, x1, y1, rx, ry, rw, rh) { var gr = cx.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.75, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(rx, ry, rw, rh); };
      grd(0, 0, depth, 0, 0, 0, depth, o.h); grd(o.w, 0, o.w - depth, 0, o.w - depth, 0, depth, o.h); grd(0, 0, 0, depth, 0, 0, o.w, depth); grd(0, o.h, 0, o.h - depth, 0, o.h - depth, o.w, depth);
      if (wk >= 1) { cx.fillStyle = '#fff'; cx.fillRect(0, 0, o.w, o.h); }
      cx.restore();
    }
    // nobody stands under the text box: if the cast is low on screen, the box goes to the top instead
    if (o.talking || o.scene) {
      var low = o.me.py + 16 - o.cam.y > o.h * .58;
      (o.area.npcs || []).forEach(function (n) { if (!n.hide && (n.scene || n.__cast) && n.py + 14 - o.cam.y > o.h * .58 && n.py - o.cam.y < o.h) low = true; });
      var mb = document.querySelector('.rpg-msg'); if (mb && mb.classList.contains('afl-top') !== low) mb.classList.toggle('afl-top', low);
    } else { var mb2 = document.querySelector('.rpg-msg.afl-top'); if (mb2) mb2.classList.remove('afl-top'); }
    // the letterbox
    if (V.box > .002) { var bh = Math.round(o.h * .11 * V.box); cx.fillStyle = '#000'; cx.fillRect(0, 0, o.w, bh); cx.fillRect(0, o.h - bh, o.w, bh); }
  };

  /* ---------- overlays: black cards and hand-drawn panels ---------- */
  function overlay(cls) {
    var sc = screen(); if (!sc) return null;
    var el = document.createElement('div'); el.className = 'afl-ov ' + (cls || '');
    el.style.cssText = 'position:absolute;inset:0;z-index:45;background:#000;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .35s ease;cursor:pointer';
    sc.appendChild(el); requestAnimationFrame(function () { el.style.opacity = '1'; }); return el;
  }
  function drop(el, cut) { if (!el) return; if (cut) return el.remove(); el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 380); }
  // a black card: the text types at 30 characters a second, holds, then a hard cut. A click finishes the typing, then moves on.
  function card(text, holdMs, done, opt) {
    opt = opt || {};
    var el = overlay('afl-card'); if (!el) return done && done();
    el.style.transition = 'none'; el.style.opacity = '1';
    var p = document.createElement('p'); p.style.cssText = 'max-width:78%;margin:0;color:#ececf2;text-align:center;font:400 clamp(9px,1.5vw,15px)/1.9 "Press Start 2P",monospace;letter-spacing:.02em';
    el.appendChild(p);
    if (opt.skip) { var sk = document.createElement('small'); sk.textContent = 'Click and hold to skip'; sk.style.cssText = 'position:absolute;right:14px;bottom:10px;color:#6a6a74;font:400 8px "Press Start 2P",monospace'; el.appendChild(sk); }
    var plain = String(text).replace(/\*+/g, ''), i = 0, timer = 0, end = false, typed = false;
    function finish() { if (end) return; end = true; clearTimeout(timer); el.remove(); if (done) done(); }
    function hold() { typed = true; p.textContent = plain; timer = setTimeout(finish, (holdMs == null ? 4000 : holdMs) * SP()); }
    (function type() { if (end) return; i++; p.textContent = plain.slice(0, i); if (i >= plain.length) return hold(); timer = setTimeout(type, 1000 / 30 * SP()); })();
    var downT = 0;
    el.addEventListener('pointerdown', function () { downT = Date.now(); if (opt.skip) setTimeout(function () { if (downT && Date.now() - downT >= 950 && opt.onSkip) { end = true; clearTimeout(timer); el.remove(); opt.onSkip(); } }, 1000); });
    el.addEventListener('pointerup', function () { downT = 0; if (!typed) { clearTimeout(timer); hold(); } else finish(); });
    return el;
  }
  D.card = card;

  // T3 panels, drawn in code at 640×360, grey only
  var PANELS = {
    coinOpen: function (g, k) {   // a single pixel of white becomes the coin, turning, hanging in the air
      g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360);
      var s = Math.min(1, k * 2.2), x = 320, y = 60 + s * 90, sp = Math.abs(Math.cos(k * 14));
      if (s < .15) { g.fillStyle = '#fff'; g.fillRect(320, 60, 2, 2); return; }
      g.fillStyle = sp > .4 ? '#e4e4ea' : '#8a8a94'; g.beginPath(); g.ellipse(x, y, Math.max(1.5, 16 * sp * s), 17 * s, 0, 0, Math.PI * 2); g.fill();
      if (k > .55) { var f = (k - .55) / .45; g.strokeStyle = 'rgba(200,200,208,' + f + ')'; g.lineWidth = 2; for (var i = 0; i < 6; i++) { g.beginPath(); g.ellipse(320, 300, 40 + i * 46 * f, 10 + i * 12 * f, 0, 0, Math.PI * 2); g.stroke(); } g.fillStyle = 'rgba(160,160,168,' + f + ')'; g.fillRect(310, 230, 20, 70 * f); }
    },
    water: function (g, k) {   // the water hanging in the air, drawn last; above it the coin, still turning
      g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360);
      g.fillStyle = '#5a5a62'; g.fillRect(200, 300, 240, 26); g.fillStyle = '#7a7a82'; g.fillRect(212, 292, 216, 10);
      for (var i = 0; i < 70; i++) { var a = i * 2.39996, r = 8 + (i % 23) * 4.2, x = 320 + Math.cos(a) * r * 1.4, y = 230 - Math.abs(Math.sin(a)) * r * 1.6 - (i % 7) * 3; g.fillStyle = 'rgba(232,232,240,' + (.35 + (i % 5) * .12) + ')'; g.beginPath(); g.arc(x, y, 1.6 + (i % 3) * .7, 0, Math.PI * 2); g.fill(); }
      var sp = Math.abs(Math.cos(k * 9)); g.fillStyle = sp > .4 ? '#f0f0f4' : '#9a9aa4'; g.beginPath(); g.ellipse(320, 120 + Math.sin(k * 6) * 2, Math.max(1.5, 12 * sp), 13, 0, 0, Math.PI * 2); g.fill();
    },
    coinUp: function (g, k) {   // Ending 11: the coin goes up and stays at the top too long
      g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360);
      var y = 300 - Math.min(1, k * 3) * 200, sp = Math.abs(Math.cos(k * 16));
      g.fillStyle = sp > .4 ? '#f0f0f4' : '#9a9aa4'; g.beginPath(); g.ellipse(320, y, Math.max(1.5, 14 * sp), 15, 0, 0, Math.PI * 2); g.fill();
    },
    coinLands: function (g, k) {   // it falls. Splash. Rings out to the fountain's edge, and the water goes still
      g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360);
      g.fillStyle = '#3a3a40'; g.beginPath(); g.ellipse(320, 250, 270, 70, 0, 0, Math.PI * 2); g.fill();
      if (k < .25) { var y = 60 + (k / .25) * 190; g.fillStyle = '#e8e8ee'; g.beginPath(); g.ellipse(320, y, 6, 14, 0, 0, Math.PI * 2); g.fill(); return; }
      var f = (k - .25) / .75; g.strokeStyle = '#d8d8e0'; g.lineWidth = 2;
      for (var i = 0; i < 5; i++) { var rr = (f * 300 - i * 50); if (rr <= 0) continue; g.globalAlpha = Math.max(0, 1 - rr / 300); g.beginPath(); g.ellipse(320, 250, rr * .9, rr * .23, 0, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = 1;
      if (f < .2) for (var j = 0; j < 14; j++) { var a = j / 14 * Math.PI, h = Math.sin(f / .2 * Math.PI) * 50; g.fillStyle = '#f0f0f4'; g.fillRect(320 + Math.cos(a) * 24 - 2, 250 - Math.sin(a) * h - 2, 3, 3); }
    },
    tether: function (g, k, sh) {   // the bright line climbing the cable stops (cut) or turns round (reverse); or people on the ladder
      g.fillStyle = '#000'; g.fillRect(0, 0, 640, 360);
      g.fillStyle = '#4a4a52'; g.fillRect(316, 0, 8, 360);
      var rev = /turns round|down/i.test(sh.pic + sh.cam), stop = /stops|parts|clean cut/i.test(sh.pic);
      for (var i = 0; i < 9; i++) { var p = ((k * 1.6 + i / 9) % 1), y = rev ? p * 360 : 360 - p * 360; if (stop && k > .5 && y < 180) continue; g.fillStyle = '#f4f4f8'; g.fillRect(314, y, 12, 14); }
      if (/ladder|crowd|figure/i.test(sh.pic)) for (var j = 0; j < 7; j++) { var yy = 300 - j * 38 - (k * 20 % 38); g.fillStyle = j % 3 === 2 && k > .4 ? '#8a8a92' : '#d0d0d6'; g.fillRect(326, yy, 6, 12); g.fillRect(325, yy - 5, 8, 5); }
    },
    crash: function (g, k) {   // the Plaza two years ago, frozen mid-frame; speech bubbles cut off mid-word
      g.fillStyle = '#16161a'; g.fillRect(0, 0, 640, 360);
      g.fillStyle = '#2c2c32'; g.fillRect(0, 250, 640, 110);
      var says = ['I’ll see you to—', 'Did you remember the—', 'Mum, can we—', 'Back by six, I—', 'Is that the—'];
      for (var i = 0; i < 26; i++) { var x = 30 + (i * 97) % 590, y = 220 + (i * 53) % 90; g.fillStyle = ['#c8c8ce', '#a8a8b0', '#8c8c94'][i % 3]; g.fillRect(x, y - 30, 12, 26); g.beginPath(); g.arc(x + 6, y - 36, 7, 0, Math.PI * 2); g.fill();
        if (i % 5 === 0) { var s = says[(i / 5) | 0]; g.font = '10px monospace'; var w = g.measureText(s).width + 12; g.fillStyle = '#ececf2'; g.fillRect(x - 4, y - 70, w, 18); g.fillStyle = '#111'; g.fillText(s, x + 2, y - 57); } }
      for (var j = 0; j < 40; j++) { g.fillStyle = 'rgba(232,232,240,.7)'; g.fillRect(310 + Math.cos(j) * 30, 120 + Math.sin(j * 1.7) * 30, 2, 2); }
      g.fillStyle = '#e8e8ee'; g.beginPath(); g.ellipse(320, 70, 8, 9, 0, 0, Math.PI * 2); g.fill();
    },
    caseShot: function (g, k) {   // the beige case under a desk; one fan light on its front blinks out
      g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, 640, 360);
      g.fillStyle = '#2a2a2e'; g.fillRect(80, 110, 480, 14); g.fillRect(100, 124, 10, 236); g.fillRect(530, 124, 10, 236);
      g.fillStyle = 'rgba(220,220,230,' + (.06 + .03 * Math.sin(k * 20)) + ')'; g.fillRect(220, 0, 200, 110);
      g.fillStyle = '#b4b0a6'; g.fillRect(250, 190, 120, 170); g.fillStyle = '#9c988e'; g.fillRect(262, 204, 96, 10); g.fillRect(262, 222, 96, 10);
      g.strokeStyle = '#5a5850'; for (var i = 0; i < 6; i++) { g.beginPath(); g.arc(310, 300, 8 + i * 5, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = k < .6 || (k < .7 && Math.sin(k * 120) > 0) ? '#ffffff' : '#3a3a3a'; g.fillRect(350, 246, 6, 6);
    },
    pan: function (g, k, sh) {   // faces drawn one by one, panning left to right
      g.fillStyle = '#101012'; g.fillRect(0, 0, 640, 360);
      var n = Math.floor(k * 9) + 1; for (var i = 0; i < n; i++) { var x = 40 + i * 66 - k * 40; g.fillStyle = ['#d0d0d6', '#aaaab2', '#8a8a92'][i % 3]; g.beginPath(); g.arc(x + 20, 170, 22, 0, Math.PI * 2); g.fill(); g.fillRect(x, 194, 40, 90); }
      if (/bars/i.test(sh.pic)) { g.fillStyle = '#000'; for (var b = 0; b < 640; b += 40) g.fillRect(b, 0, 8, 360); }
    },
    windows: function (g, k, sh) {   // windows going dark one after another (or every window in the city)
      g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, 640, 360);
      var dark = /dark|down/i.test(sh.pic) && !/Every window/i.test(sh.pic);
      for (var y = 40; y < 330; y += 22) for (var x = 30; x < 610; x += 18) { var idx = ((y * 7 + x * 3) % 97) / 97; var on = dark ? idx > k : idx < .3 + k * .7; g.fillStyle = on ? '#d8d8de' : '#202024'; g.fillRect(x, y, 10, 12); }
    },
    generic: function (g, k, sh) {   // anything else hand-drawn: a slow pull through dark grey shapes of the place
      g.fillStyle = '#0e0e10'; g.fillRect(0, 0, 640, 360);
      for (var i = 0; i < 12; i++) { var w = 40 + (i * 37) % 120, h = 60 + (i * 53) % 200, x = (i * 89 + k * 30) % 680 - 40; g.fillStyle = ['#2a2a30', '#3a3a42', '#4a4a52'][i % 3]; g.fillRect(x, 360 - h, w, h); }
    }
  };
  function panelFor(sh) {
    var p = sh.pic + ' ' + sh.cam;
    if (/single pixel|pixel of white/i.test(p)) return 'coinOpen';
    if (/water hanging|water in the air/i.test(p)) return 'water';
    if (/Splash|rings from the coin/i.test(p)) return 'coinLands';
    if (/coin goes up|throws/i.test(p) && /coin/i.test(p)) return 'coinUp';
    if (/beige case/i.test(p)) return 'caseShot';
    if (/frozen|crash frame/i.test(p)) return 'crash';
    if (/tether|cable|ladder/i.test(p)) return 'tether';
    if (/PAN|faces/i.test(p) && /face/i.test(p)) return 'pan';
    if (/window/i.test(p)) return 'windows';
    return 'generic';
  }
  function panel(sh, done) {
    var el = overlay('afl-t3'); if (!el) return done();
    var c = document.createElement('canvas'); c.width = 640; c.height = 360; c.style.cssText = 'width:100%;height:100%;image-rendering:auto;filter:grayscale(1)';
    el.appendChild(c); var g = c.getContext('2d'), kind = panelFor(sh);
    var secs = parseFloat(sh.sec) || 4, dur = Math.max(2000, Math.min(8000, secs * 1000)) * SP(), t0 = performance.now(), end = false;
    function finish() { if (end) return; end = true; drop(el); done(); }
    (function draw(now) { if (end) return; var k = Math.min(1, (now - t0) / dur); PANELS[kind](g, k, sh); if (k >= 1) return setTimeout(finish, 250); requestAnimationFrame(draw); })(t0);
    el.addEventListener('click', finish);
  }
  D.panel = panel;

  /* ---------- staging a page: the shot table laid over its text boxes ---------- */
  function norm(s) { return String(s || '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/gi, ' ').trim().toLowerCase(); }
  function firstLine(snd) { var m = String(snd).match(/["“]([^"”]{6,})["”]/); if (!m) return ''; var q = norm(m[1]).split(' ').slice(0, 5).join(' '); return q.length >= 8 ? q : ''; }
  function shotCond(cond, S, cut) {
    if (!cond) return true;
    if (/=/.test(cond)) return ST.test(cond.replace(/\bor\b/g, ' or '), S);
    if (cond === 'else') return true;
    var vals = Object.keys(S.v).map(function (k) { return S.v[k]; });
    return cond.split(/\s*[|,]\s*/).some(function (c) { return vals.indexOf(c.trim()) >= 0; });
  }
  function cutsFor(pid) { return (P[pid].cut || []).filter(function (id) { return CUTS[id]; }); }
  function cutStep(fn, async) { return { fn: function (G, next) { var r = fn(G, next); return async ? 'async' : r; } }; }
  // turn one shot into scene steps: framing, effects, cards and panels
  function shotSteps(cut, row) {
    var sh = { n: row[0], cond: row[1], cam: row[2], pic: row[3], snd: row[4], sec: row[5] }, out = [], both = sh.cam + ' ' + sh.pic + ' ' + sh.snd;
    if (/^card|^black card/i.test(sh.cam)) { var txt = (sh.pic.match(/^Text:\s*(.*)/) || [])[1] || sh.pic; if (txt) out.push(cutStep(function (G, next) { card(txt, 2500, next); }, true)); return out; }
    if (/^card over/i.test(sh.cam)) { out.push(cutStep(function (G, next) { card(sh.pic, 2500, next); }, true)); return out; }
    out.push(cutStep(function () { frame(sh.cam, sh.sec); }));
    if (/music out|Music out|score stops/.test(both)) out.push(cutStep(function () { silence(); }));
    var cue = (sh.snd.match(/`([a-z_]+)`/) || [])[1]; if (cue && track(cue)) out.push(cutStep(function () { play(cue); }));
    if (/going-grey|goes grey|go grey|went grey/i.test(sh.pic)) out.push(cutStep(function () { V.grey = { t0: performance.now() }; }));
    if (/\bflash\b/i.test(sh.pic) && !/no flash/i.test(sh.pic)) out.push({ flash: .5, wait: 250 });
    if (/shakes|shudder|quake|slams/i.test(sh.pic)) out.push({ shake: .4, wait: 300 });
    if (/^T3/.test(sh.cam) && !/water hanging/i.test(sh.pic)) out.push(cutStep(function (G, next) { panel(sh, next); }, true));
    return out;
  }
  D.dress = function (G, pid, seg, steps, lastScene) {
    if (PAGE_MUSIC[pid] && seg === 0 && !/^end/.test(pid)) steps = [cutStep(function () { play(PAGE_MUSIC[pid]); })].concat(steps);
    var ids = cutsFor(pid), endPage = /^end/.test(pid);
    if (!ids.length) return PAGE_MUSIC[pid] && seg === 0 ? steps.concat([cutStep(function (G) { if (G.areaMusic) setTimeout(function () { G.areaMusic(); }, 300); })]) : steps;
    var S = WD.bookState(G), tiered = ids.some(function (id) { return /T2|T3/.test(CUTS[id].tier); });
    var sayIdx = []; steps.forEach(function (s, i) { if (s.say) sayIdx.push(i); });
    var texts = sayIdx.map(function (i) { return norm(steps[i].say[1].join(' ')); });
    var inserts = {};   // step index → steps to put before it
    function put(i, arr) { (inserts[i] = inserts[i] || []).push.apply(inserts[i], arr); }
    var cursorBox = 0, hasHit = false, seqBox = 0;
    ids.forEach(function (id) {
      var C = CUTS[id];
      // a later part of the page, somewhere else (Kes on the roof after the market): the cut stays with the part it was shot for
      if (seg > 0 && !C.shots.some(function (row) { var q = firstLine(row[4]); return q && texts.some(function (t) { return t.indexOf(q) >= 0; }); })) return;
      // the cut's opening music, unless it waits for a later shot
      if (seg === 0 && BLOCK[id] && BLOCK[id].start && C.pages.indexOf(pid) <= 0) { var bs = blockSteps(BLOCK[id].start); put(steps[0] && steps[0].hushStep ? 1 : 0, bs); }   // after the bystanders have stepped out
      var openCue = endPage ? null : C.music[0], waits = /from shot|until shot|on shot/i.test(C.musicRaw) || /^none/.test(C.musicRaw);
      if (seg === 0 && openCue && !waits && track(openCue) && !PAGE_MUSIC[pid]) put(sayIdx[0] != null ? sayIdx[0] : 0, [cutStep(function () { play(openCue); })]);
      if (seg === 0 && /^none/.test(C.musicRaw)) put(sayIdx[0] != null ? sayIdx[0] : 0, [cutStep(function () { silence(); })]);
      // a shot with a quoted line goes on that line's box; a shot without one follows the shot before it
      // a cutscene that runs over a choice: the first page plays the shots up to the choice, the pages after it the rest
      var ci = -1; C.shots.forEach(function (r2, k2) { if (ci < 0 && /choice/i.test(r2[5] + ' ' + r2[3])) ci = k2; });
      var first = C.pages.indexOf(pid) <= 0 && pid === (C.pages[0] || pid);
      C.shots.forEach(function (row, ri) {
        if (ci >= 0 && C.pages.length > 1 && (first ? ri > ci : ri <= ci)) return;
        if (!shotCond(row[1], S, C)) return;
        var q = firstLine(row[4]), hit = -1;
        if (q) for (var b = cursorBox; b < texts.length; b++) if (texts[b].indexOf(q) >= 0) { hit = b; break; }
        var bl = BLOCK[id] && BLOCK[id][row[0]], st = (bl ? blockSteps(bl) : []).concat(endPage ? [] : shotSteps(C, row));
        if (hit >= 0) { put(sayIdx[hit], st); cursorBox = hit; hasHit = true; return; }
        var nb = hasHit ? cursorBox + 1 : seqBox++, at = sayIdx[nb] != null ? sayIdx[nb] : steps.length;   // before the first quoted line, one shot per box
        put(at, st);
      });
    });
    var out = [];
    if (tiered && !endPage) out.push(cutStep(function () { V.boxTo = 1; V.drift = 1; }));
    steps.forEach(function (s, i) { if (inserts[i]) out.push.apply(out, inserts[i]); out.push(s); });
    if (inserts[steps.length]) out.push.apply(out, inserts[steps.length]);
    // when the scene ends, the camera comes back to the street (unless a choice is still to be made: it stays on the asker)
    var lastChoose = out.length && out[out.length - 1].choose;
    if (lastChoose) out.splice(out.length - 1, 0, cutStep(function () { V.zoomRate = .35; V.zoomTo = Math.min(1.4, V.zoomTo + .1); }));
    out.push(cutStep(function (G) { reset(); if (G.areaMusic) setTimeout(function () { G.areaMusic(); }, 300); }));
    return out;
  };

  /* ---------- props: the park bench by the fountain, where Vee wakes up and Lio saves the left side ---------- */
  var BENCH = { area: 'plaza', x: 9, y: 14, w: 5 };
  function drawBench(cx, cam) {
    var x0 = BENCH.x * 16 - cam.x, y0 = BENCH.y * 16 - cam.y, w = BENCH.w * 16;
    cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(x0 + 2, y0 + 13, w - 4, 3);
    cx.fillStyle = '#2a2a30'; [4, w - 7, (w >> 1) - 1].forEach(function (lx) { cx.fillRect(x0 + lx, y0 + 7, 3, 8); });   // legs
    cx.fillStyle = '#6c6c76'; cx.fillRect(x0 + 1, y0 + 6, w - 2, 3); cx.fillStyle = '#9c9ca8'; cx.fillRect(x0 + 1, y0 + 6, w - 2, 1);   // seat
    cx.fillStyle = '#56565f'; cx.fillRect(x0 + 1, y0 - 3, w - 2, 2); cx.fillRect(x0 + 1, y0 + 1, w - 2, 2);   // back slats
    cx.fillStyle = '#2a2a30'; cx.fillRect(x0 + 2, y0 - 3, 2, 10); cx.fillRect(x0 + w - 4, y0 - 3, 2, 10);   // arms
  }
  WD.props = function (A) { return A && A.id === BENCH.area ? [{ y: BENCH.y - .2, draw: function (cx, cam) { drawBench(cx, cam); } }] : []; };

  /* ---------- blocking: the script's positions and moves (meridian-blocking.js) ---------- */
  var BLOCK = window.AfterliftBlocking || {};
  D.hasBlocking = function (pid) { return cutsFor(pid).some(function (id) { return !!BLOCK[id]; }); };
  D.camAt = null; var lastG = null;
  WD.camFocus = function () {
    var c = D.camAt; if (!c) return null; if (Array.isArray(c)) return c;
    return lastG && lastG.where ? lastG.where(c) : null;
  };
  D.unblock = function () { D.camAt = null; };
  function castId(name) { var n = name.trim(); if (/^vee$/i.test(n)) return 'Vee'; return (window.AfterliftStage.cast[n] ? n : '?' + n.toLowerCase()); }
  function blockSteps(cmds) {
    var out = [];
    cmds.forEach(function (c) { out.push.apply(out, blockOne(c)); });
    return out;
  }
  function blockOne(cmd) {
    var m, stg = WD.bookStage && WD.bookStage(); if (!stg) return [];
    if ((m = cmd.match(/^cam (.+)$/))) {
      var a = m[1].trim();
      return [cutStep(function (G) { lastG = G; if (a === 'off') D.camAt = null; else if (/^\d+,\d+$/.test(a)) D.camAt = a.split(',').map(Number); else { var w = castId(a), r = w === 'Vee' ? 'vee' : stg.ref(w); D.camAt = r || null; } })];
    }
    if ((m = cmd.match(/^wait (\d+)$/))) return [{ wait: +m[1] }];
    if ((m = cmd.match(/^grey (.+)$/))) { var gw = castId(m[1]); return [cutStep(function () { V.grey = { t0: performance.now(), ref: gw === 'Vee' ? 'vee' : stg.ref(gw) }; })]; }
    m = cmd.match(/^(.+?) (@|>|face\b|pose\b|leave\b|out\b|emote\b)\s*(.*)$/); if (!m) return [];
    var who = castId(m[1]), op = m[2], arg = (m[3] || '').trim(), out = [];
    var ref = function () { return who === 'Vee' ? 'vee' : stg.ref(who); };
    var tgt = function (t) { if (/^(up|down|left|right)$/.test(t)) return t; var w2 = castId(t); return w2 === 'Vee' ? 'vee' : stg.ref(w2) || 'down'; };
    function pos(t) { var rel = t.charAt(0) === '+', xy = t.replace(/^\+/, '').split(',').map(Number); return { rel: rel, xy: xy }; }
    if (op === '@') {
      var parts = arg.split(/\s+/), pp = pos(parts[0]), dir = parts[1];
      out = stg.enterAt(who, pp.xy, !pp.rel, dir && /^(up|down|left|right)$/.test(dir) ? dir : null);
      if (dir && !/^(up|down|left|right)$/.test(dir)) out.push({ face: tgt(dir), who: ref(), wait: 30 });
      return out;
    }
    if (op === '>') {
      if (who !== 'Vee' && !stg.has(who)) out = out.concat(stg.enter(who, null, false));
      var r = ref(); if (!r) return out;
      if (arg === 'vee') out.push({ walk: r, toVee: 1, face: 'vee' });
      else if (!/^\+?-?\d+,-?\d+$/.test(arg)) out.push({ walk: r, toNear: tgt(arg), face: tgt(arg) });
      else { var p2 = pos(arg); out.push(p2.rel ? { walk: r, to: p2.xy, rel: 1 } : { walk: r, to: p2.xy }); }
      return out;
    }
    if (op === 'face') return [{ face: tgt(arg), who: ref(), wait: 120 }];
    if (op === 'pose') return [cutStep(function (G) { G.pose(ref(), arg === 'stand' ? null : arg); })];
    if (op === 'leave' || op === 'out') { var lr = ref(); if (!lr || lr === 'vee') return []; delete stg.on[who]; stg.spawned = stg.spawned.filter(function (s2) { return s2.who !== who; }); return [op === 'leave' ? { leave: lr } : { vanish: lr }]; }
    if (op === 'emote') { var ea = arg.split(/\s+/); return [cutStep(function () { D.emote(ref(), ea[0], ea[1] === 'hop'); }), { wait: 600 }]; }
    return [];
  }

  /* ---------- the ending finale ---------- */
  function endingCut(pid) { var base = pid.replace(/-[a-z]$/, ''), ids = cutsFor(base).concat(cutsFor(pid)); for (var i = 0; i < ids.length; i++) if (/^E\d/.test(ids[i])) return CUTS[ids[i]]; var n = (pid.match(/^end(\d+)/) || [])[1]; return n ? CUTS['E' + n] : null; }
  WD.endingTitle = function (n) { var C = CUTS['E' + (n < 10 ? '0' : '') + n]; return C ? C.t : ''; };
  // epilogue cards, at most five: Void's, Lio's, the ending's signature card, then the rest in book order
  function pickCards(epi, C) {
    var left = epi.slice(), out = [];
    function take(fn) { for (var i = 0; i < left.length && out.length < 5; i++) if (fn(left[i])) { out.push(left.splice(i, 1)[0]); return; } }
    take(function (l) { return /\bVoid\b/.test(l); }); take(function (l) { return /\bLio\b/.test(l); });
    if (C && C.sig) { var sig = norm(C.sig).slice(0, 24); take(function (l) { return norm(l).indexOf(sig) >= 0; }); }
    while (left.length && out.length < 5) out.push(left.shift());
    return epi.filter(function (l) { return out.indexOf(l) >= 0; });
  }
  D.pickCards = pickCards;
  D.ending = function (G, pid, closing, epi, done, opt) {
    opt = opt || {};
    var C = endingCut(pid), S = WD.bookState(G), n = +((C && C.t && pid.match(/^end(\d+)/)) || [0, 0])[1];
    var E = C ? Object.keys(CUTS).filter(function (k) { return CUTS[k] === C; })[0] : '';
    var lands = E === 'E11', noCase = E === 'E16' || E === 'E17', skipped = false;
    var cardText = closing ? ST.tpl(closing, S) : '', cards = pickCards(epi.map(function (l) { return l.replace(/<[^>]+>/g, ''); }), C);
    function last() { if (skipped) return; skipped = true; V.white = 0; reset(); done(); }
    V.boxTo = 1; V.lock = 1;
    // 1. the last image (the key image), 2. white in from the edges over one throw, the music stopping dead at white
    var key = C && C.key || '', keyShot = { cam: 'T3', pic: lands ? 'Splash' : /water/i.test(key) ? 'water hanging' : key, sec: lands ? 6 : 4 };
    function whiteOut(cb) {
      if (lands) { V.coinLand = 1; }
      V.white = 1; V.whiteT0 = performance.now(); V.whiteDur = THROW * SP();
      setTimeout(function () { silence(); cb(); }, (THROW + 400) * SP());
    }
    function cardsThen(i) {
      if (skipped) return;
      if (i >= cards.length) return caseShot();
      card(cards[i], 4000, function () { cardsThen(i + 1); }, { skip: opt.replay, onSkip: last });
    }
    function caseShot() { if (skipped) return; if (noCase) return last(); panel({ cam: 'T3', pic: 'beige case', sec: 4 }, last); }
    var steps = function () {
      if (lands) panel({ cam: 'T3', pic: 'coin goes up throws coin', sec: 4 }, function () { panel(keyShot, after); });
      else panel(keyShot, after);
    };
    function after() { whiteOut(function () { if (cardText) card(cardText, 4000, function () { cardsThen(0); }, { skip: opt.replay, onSkip: last }); else cardsThen(0); }); }
    if (C && C.music[0]) play(C.music[0]);
    steps();
  };
})();
