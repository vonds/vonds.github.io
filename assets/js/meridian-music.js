/* Afterlift's soundtrack.
   An 8-bit band (pulse waves, a triangle, noise), played the way a good chip score is mixed: every voice filtered so nothing is harsh,
   chords voiced close and led smoothly from one to the next, melodies checked against their harmony so no strong beat clashes,
   delayed vibrato on long notes, a soft room around everything, and a crossfade between songs.
   The writing leans three ways: Satie's slow 3/4 and unresolved sevenths, Björk's music boxes and small broken beats,
   and the warm ninths and lazy swing of a bedroom-tape jazz record.
   Over all of it, the dream: every song slowed a little and played into a long cathedral reverb with an octave halo (shimmer),
   a chorused stereo sheen and slow tape wow, soft attacks and long tails, and a wordless voice (two formant filters, Fraser-style)
   doubling the held notes of each melody, so the whole city sounds like it is being remembered rather than heard. */
(function () {
  var AC = null, an = null, master = null, comp = null, rev = null, revIn = null, dly = null, fbk = null, wet = null, bus = null, wowG = null, haloIn = null;
  var timer = null, cur = null, song = null, step = 0, nextT = 0, vol = .5, enabled = true, thinN = 0;
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) { var m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) return null; return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; }
  function hzM(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function toks(s) { return (s || '').replace(/\|/g, ' ').trim().split(/\s+/).filter(Boolean); }

  /* ---------- chords ---------- */
  var Q = { '': [0, 4, 7], m: [0, 3, 7], '5': [0, 7, 12], dim: [0, 3, 6], aug: [0, 4, 8], sus2: [0, 2, 7], sus4: [0, 5, 7], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9],
    '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], mmaj7: [0, 3, 7, 11], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14],
    '9': [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], m11: [0, 3, 7, 10, 14, 17], 'maj7#11': [0, 4, 7, 11, 18], '7sus4': [0, 5, 7, 10], '13': [0, 4, 10, 14, 21], '69': [0, 4, 9, 14] };
  function chord(sym) {
    var m = /^([A-G][#b]?)([^/]*)$/.exec(sym); if (!m) return null;
    var root = ((midi(m[1] + '3') % 12) + 12) % 12, iv = Q[m[2]] || Q[''];
    return { root: root, iv: iv, pcs: iv.map(function (x) { return (root + x) % 12; }) };
  }
  // voice a chord close to where the last one sat, so harmony moves by small steps instead of jumping in root position
  function voice(ch, center, prev, max) {
    var pcs = ch.pcs.slice(0, max || 4), best = null, bestD = 1e9;
    for (var base = center - 12; base <= center + 12; base++) {
      if (((base % 12) + 12) % 12 !== pcs[0]) continue;
      for (var inv = 0; inv < pcs.length; inv++) {
        var v = [], b = base;
        for (var k = 0; k < pcs.length; k++) { var pc = pcs[(k + inv) % pcs.length], n = b; while (((n % 12) + 12) % 12 !== pc) n++; v.push(n); b = n + 1; }
        var mid = (v[0] + v[v.length - 1]) / 2, d = Math.abs(mid - center) * .6;
        if (prev) d += v.reduce(function (s, n, i) { return s + Math.abs(n - (prev[i] != null ? prev[i] : prev[prev.length - 1])); }, 0);
        if (v[v.length - 1] - v[0] > 16) d += 20;
        if (d < bestD) { bestD = d; best = v; }
      }
    }
    return best || pcs.map(function (pc) { return center - 6 + ((pc - center + 6 + 120) % 12); });
  }

  /* ---------- instruments: every voice filtered, so the chip sounds warm instead of shrill ---------- */
  var waves = {};
  function pulse(duty) {
    if (waves[duty]) return waves[duty];
    var n = 48, re = new Float32Array(n), im = new Float32Array(n);
    for (var k = 1; k < n; k++) im[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty) * Math.exp(-k / 26);   // band-limited, so high notes don't buzz
    return (waves[duty] = AC.createPeriodicWave(re, im));
  }
  var INST = {   // w wave, a attack, d decay time, s sustain level, r release, g gain, lp filter cutoff (Hz), pl plucked (no sustain), vib delayed vibrato in cents
    p12: { w: .125, a: .008, s: .7, r: .08, g: .32, lp: 2600 },
    p25: { w: .25, a: .008, s: .72, r: .09, g: .34, lp: 2900 },
    p50: { w: .5, a: .012, s: .7, r: .1, g: .3, lp: 2000 },
    tri: { w: 'triangle', a: .006, s: .85, r: .07, g: .85, lp: 0 },
    box: { w: 'triangle', a: .002, pl: 1.1, g: .7, lp: 0, sparkle: .18 },     // a music box: struck triangle, a faint pulse an octave up
    glass: { w: 'triangle', a: .003, pl: .8, g: .42, up: 12, lp: 0, sparkle: .1 },
    pluck: { w: .25, a: .003, pl: .35, g: .36, lp: 2200 },
    pad: { w: .5, a: .35, s: 1, r: .9, g: .14, lp: 1300, ch: 5 },            // two pulses a few cents apart, darkened: a chip choir
    hum: { w: 'triangle', a: .4, s: 1, r: 1, g: .42, lp: 0 },
    lead: { w: .25, a: .02, s: .8, r: .14, g: .32, lp: 3200, vib: 14 },
    voice: { w: 'sawtooth', a: .28, s: .9, r: 1.3, g: .2, lp: 0, vib: 18, voice: 1 }   // a wordless voice: a saw through two vowel formants
  };
  // the dream: soft attacks, long tails, wider vibrato, darker tops. Plucks ring twice as long and keep a little of their bite.
  Object.keys(INST).forEach(function (k) {
    var I = INST[k];
    if (I.pl) { I.pl *= 1.9; I.a = Math.max(I.a, .006); } else { I.a = Math.max(I.a, k === 'tri' ? .03 : .07); I.r = (I.r || .1) * 3 + .45; }
    if (I.lp) I.lp *= .78;
    if (I.vib) I.vib *= 1.25;
  });
  var VOWELS = [[730, 1090], [570, 840], [300, 870], [440, 1020], [660, 1700]];   // ah, aw, oo, uh, ae
  function dreamTempo(S) { return /^(battle|battle2|boss|corvin)$/.test(S && S.id || '') ? .93 : S && S.dream ? 1 : .86; }
  function sdOf(S) { return 60 / (S.bpm * dreamTempo(S)) / 4; }
  var noiseBuf = null;
  function impulse(sec, decay) {   // a soft synthetic room
    var len = Math.floor(AC.sampleRate * sec), b = AC.createBuffer(2, len, AC.sampleRate);
    for (var c = 0; c < 2; c++) { var d = b.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); }
    return b;
  }
  function ctx(off) {
    if (AC && !off) return AC;
    if (off) AC = off; else try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    comp = AC.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
    var tone = AC.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 5600;
    master = AC.createGain(); master.gain.value = vol * .5;
    master.connect(tone); tone.connect(comp); comp.connect(AC.destination);
    an = AC.createAnalyser(); an.fftSize = 2048; comp.connect(an);
    // a chorused stereo sheen: two slowly drifting short delays, one each side
    [[.017, .27, .0035, -.75], [.024, .41, .0045, .75]].forEach(function (c) {
      var d = AC.createDelay(.1), lf = AC.createOscillator(), lg = AC.createGain(), cg = AC.createGain(); d.delayTime.value = c[0]; lf.frequency.value = c[1]; lg.gain.value = c[2]; lf.connect(lg); lg.connect(d.delayTime); lf.start();
      cg.gain.value = .55; master.connect(d); d.connect(cg);
      if (AC.createStereoPanner) { var pn = AC.createStereoPanner(); pn.pan.value = c[3]; cg.connect(pn); pn.connect(tone); } else cg.connect(tone);
    });
    // the cathedral: a long, dark, diffuse tail with a short pre-delay
    rev = AC.createConvolver(); rev.buffer = impulse(6.5, 1.9); revIn = AC.createGain(); revIn.gain.value = .42;
    var pre = AC.createDelay(.2), rl = AC.createBiquadFilter(); pre.delayTime.value = .045; rl.type = 'lowpass'; rl.frequency.value = 4200;
    revIn.connect(pre); pre.connect(rev); rev.connect(rl); rl.connect(master);
    haloIn = AC.createGain(); haloIn.gain.value = 1; haloIn.connect(revIn);   // the octave halo only lives in the reverb: shimmer
    // tape wow: one slow wobble shared by every voice
    var wl = AC.createOscillator(); wowG = AC.createGain(); wl.frequency.value = .21; wowG.gain.value = 7; wl.connect(wowG); wl.start();
    dly = AC.createDelay(2); fbk = AC.createGain(); wet = AC.createGain(); var dl = AC.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 2200;
    dly.connect(dl); dl.connect(fbk); fbk.connect(dly); dl.connect(wet); wet.connect(master); wet.connect(revIn);
    noiseBuf = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate); var nd = noiseBuf.getChannelData(0); for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return AC;
  }
  function note(m, t, len, ins, g0, v) {
    var I = INST[ins] || INST.p25, f = hzM(m + (I.up || 0)), env = AC.createGain(), gain = g0 * I.g, cents = I.ch ? [-I.ch, I.ch] : I.voice ? [-7, 7] : [0], end = t + len + (I.r || 0) + (I.pl || 0) + .1;
    var out = env; if (I.lp) { var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = Math.min(I.lp, f * 7 + 600); lp.Q.value = .4; env.connect(lp); out = lp; }
    if (I.voice) {   // two formants, a vowel per note, so the line sings without words
      var vw = VOWELS[Math.floor(Math.random() * VOWELS.length)], vsum = AC.createGain(); vsum.gain.value = 1.6;
      vw.forEach(function (fq, j) { var bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = 7; var bg = AC.createGain(); bg.gain.value = j ? .55 : 1; env.connect(bp); bp.connect(bg); bg.connect(vsum); });
      var vl = AC.createBiquadFilter(); vl.type = 'lowpass'; vl.frequency.value = 3200; vsum.connect(vl); out = vl;
    }
    if (AC.createStereoPanner) { var pan = AC.createStereoPanner(); pan.pan.value = (Math.random() - .5) * (I.voice || I.pl ? .9 : .5); out.connect(pan); out = pan; }
    cents.forEach(function (c) {
      var o = AC.createOscillator(); if (typeof I.w === 'number') o.setPeriodicWave(pulse(I.w)); else o.type = I.w;
      o.frequency.value = f; o.detune.value = c; o.connect(env); o.start(t); o.stop(end); if (wowG) wowG.connect(o.detune);
      var vib = v.vib != null ? v.vib : I.vib; if (vib && len > .35) {   // vibrato that only arrives once the note has been held a moment
        var lf = AC.createOscillator(), lg = AC.createGain(); lf.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + .22); lg.gain.linearRampToValueAtTime(vib, t + .5);
        lf.connect(lg); lg.connect(o.detune); lf.start(t); lf.stop(end);
      }
    });
    if (I.sparkle) { var o2 = AC.createOscillator(), g2 = AC.createGain(); o2.setPeriodicWave(pulse(.125)); o2.frequency.value = f * 2; g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(gain * I.sparkle, t + .003); g2.gain.exponentialRampToValueAtTime(.0001, t + .25); o2.connect(g2); g2.connect(env); o2.start(t); o2.stop(t + .3); }
    var pk = gain / cents.length, gg = env.gain; gg.setValueAtTime(0, t); gg.linearRampToValueAtTime(pk, t + I.a);
    if (I.pl) gg.exponentialRampToValueAtTime(.0001, t + I.a + I.pl * Math.max(.7, Math.min(2.2, len * 2)));
    else { gg.setTargetAtTime(pk * I.s, t + I.a, .12); gg.setValueAtTime(pk * I.s, t + Math.max(I.a + .01, len)); gg.linearRampToValueAtTime(0, t + len + I.r); }
    out.connect(bus); var rs = AC.createGain(); rs.gain.value = Math.max(.85, v.room != null ? v.room : .6); out.connect(rs); rs.connect(revIn);
    if (haloIn && ins !== 'hum' && ins !== 'tri') {   // the halo: a soft sine an octave up, swelling in, heard only through the reverb
      var hs = AC.createOscillator(), hg = AC.createGain(), hp = gain * (I.voice ? .25 : .16); hs.type = 'sine'; hs.frequency.value = f * 2; if (wowG) wowG.connect(hs.detune);
      hg.gain.setValueAtTime(0, t); hg.gain.linearRampToValueAtTime(hp, t + .35); hg.gain.setTargetAtTime(0, t + Math.max(.4, len), .6);
      hs.connect(hg); hg.connect(haloIn); hs.start(t); hs.stop(end + 2.5);
    }
    if (v.echo && song.echo) { var se = AC.createGain(); se.gain.value = v.echo * .8; out.connect(se); se.connect(dly); }
  }
  function drum(k, t, g) {
    if (!k || k === '.' || k === '-') return;
    g = (g || 1) * .8 * ({ k: .72, h: .4, o: .45, s: .8, c: .8, r: .85, t: .8 }[k] || .8);   // a drum machine heard through the wall
    if (k === 'k') { var o = AC.createOscillator(), og = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); og.gain.setValueAtTime(.9 * g, t); og.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(og); og.connect(bus); o.start(t); o.stop(t + .25); return; }
    if (k === 's') { var b2 = AC.createOscillator(), bg = AC.createGain(); b2.type = 'triangle'; b2.frequency.setValueAtTime(190, t); b2.frequency.exponentialRampToValueAtTime(120, t + .08); bg.gain.setValueAtTime(.35 * g, t); bg.gain.exponentialRampToValueAtTime(.001, t + .1); b2.connect(bg); bg.connect(bus); b2.start(t); b2.stop(t + .12); }
    var P = { s: [2400, .38, .14, 'bandpass', 1.2], h: [8000, .1, .03, 'highpass', .7], o: [7000, .1, .16, 'highpass', .7], c: [3600, .22, .014, 'bandpass', 8], r: [1600, .22, .03, 'bandpass', 5], t: [300, .5, .1, 'lowpass', 1] }[k]; if (!P) return;
    var s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g3 = AC.createGain(); s.buffer = noiseBuf; s.playbackRate.value = k === 'c' ? 2.5 : 1; fl.type = P[3]; fl.frequency.value = P[0]; fl.Q.value = P[4];
    g3.gain.setValueAtTime(P[1] * g, t); g3.gain.exponentialRampToValueAtTime(.001, t + P[2]); s.connect(fl); fl.connect(g3); g3.connect(bus);
    if (k === 'c' || k === 'r' || k === 's') { var se = AC.createGain(); se.gain.value = k === 's' ? 1.1 : .7; g3.connect(se); se.connect(revIn); if (song.echo) se.connect(dly); }   // Björk's clicks, in a room
    s.start(t); s.stop(t + P[2] + .02);
  }

  /* ---------- turning a chart into events ---------- */
  function hold(arr, i) { var n = 1; while (arr[(i + n) % arr.length] === '-' && n < 48) n++; return n; }
  function nearestPc(n, pcs) { var best = n, bd = 99; for (var d = -6; d <= 6; d++) { var pc = (((n + d) % 12) + 12) % 12; if (pcs.indexOf(pc) >= 0 && (Math.abs(d) < bd || (Math.abs(d) === bd && d < 0))) { bd = Math.abs(d); best = n + d; } } return best; }
  function compile(S) {
    var M = S.m || 16, CH = toks(S.chords).map(chord).filter(Boolean), bars = CH.length || 1, L = bars * M, V = [], pool = [];
    CH.forEach(function (c) { c.pcs.forEach(function (pc) { if (pool.indexOf(pc) < 0) pool.push(pc); }); });
    var beat = M === 12 || M === 16 || M === 20 ? 4 : 3;
    (S.v || []).forEach(function (v) {
      var ev = new Array(L), i;
      if (v.mel) {   // the written melody, checked against its harmony: on strong beats it lands on a chord tone, and nothing strays outside the song's notes
        var mt = toks(v.mel); ev = new Array(mt.length);
        for (i = 0; i < mt.length; i++) if (mt[i] !== '.' && mt[i] !== '-') {
          var mm = midi(mt[i]); if (mm == null) continue; var d = hold(mt, i), ch = CH[Math.floor(i / M) % bars];
          if (ch && i % beat === 0 && d >= 2 && ch.pcs.indexOf(((mm % 12) + 12) % 12) < 0) mm = nearestPc(mm, ch.pcs);
          else if (pool.indexOf(((mm % 12) + 12) % 12) < 0) mm = nearestPc(mm, pool);
          ev[i] = { n: [mm + (v.oct || 0) * 12], d: d };
        }
      } else if (v.arp || v.pad) {
        var pt = toks(v.arp || v.pad), prev = null, vo = [];
        for (var b = 0; b < bars; b++) { prev = voice(CH[b], ((v.o || 4) + 1) * 12 + 2, prev, v.max || (v.pad ? 4 : 5)); vo.push(prev); }
        for (i = 0; i < L; i++) {
          var bi = Math.floor(i / M), tk = pt[i % pt.length], tn = vo[bi]; if (!tn || tk === '.' || tk === '-') continue;
          if (v.pad) { if (tk !== 'x') continue; ev[i] = { n: tn, d: Math.min(hold(pt, i % pt.length), M - i % M) }; }
          else { var ix = +tk; if (isNaN(ix)) continue; ev[i] = { n: [tn[ix % tn.length] + 12 * Math.floor(ix / tn.length)], d: hold(pt, i % pt.length) }; }
        }
      } else if (v.bass) {   // R root, 3 5 7 chord tones, 8 octave
        var bp = toks(v.bass);
        for (i = 0; i < L; i++) { var c3 = CH[Math.floor(i / M)], t3 = bp[i % bp.length]; if (!c3 || t3 === '.' || t3 === '-') continue; var r = ((v.o || 2) + 1) * 12 + c3.root, nn = { R: r, b: r, '3': r + c3.iv[1], '5': r + (c3.iv[2] || 7), '7': r + (c3.iv[3] || 10), '8': r + 12 }[t3]; if (nn == null) continue; ev[i] = { n: [nn], d: hold(bp, i % bp.length) }; }
      } else if (v.dr) { var dp = toks(v.dr); ev = dp.map(function (x) { return x === '.' ? null : { k: x }; }); }
      V.push({ v: v, ev: ev });
    });
    return { S: S, M: M, L: L, V: V, hasDr: V.some(function (x) { return x.v.dr; }) };
  }
  var LAYER = { lead: 0, harm: 1, drum: 2, bass: 3 };
  function tick(until) {
    if (!song || !AC) return; if (until == null) until = AC.currentTime + .2;
    var S = song, sd = sdOf(S), beat = 4;
    while (nextT < until) {
      // the form, four passes long: A, A with a lifted echo, the B section (or A again with a fill), then A as a sparse breath
      var ph = (S.loops || 0) % 4, C = ph === 2 && S.CB ? S.CB : S.C, swing = (step % 2 === 1 && S.sw) ? S.sw * sd : 0, inBar = step % C.M, last = C.L - step;
      var fillHere = (ph === 1 || ph === 2) && last <= 4 && C.hasDr;
      C.V.forEach(function (vv) {
        var v = vv.v, lay = LAYER[v.l || (v.mel ? 'lead' : v.dr ? 'drum' : v.bass ? 'bass' : 'harm')] || 0;
        if (thinN >= 1 && lay === 1) return; if (thinN >= 2 && lay === 2) return; if (thinN >= 3 && lay === 3) return;
        if (v.from && S.loops < v.from && C === S.C) return;
        var e = vv.ev[step % vv.ev.length];
        if (fillHere && v.dr) { drum(last % 2 ? 's' : 't', nextT + swing, (v.g || 1) * (.6 + (4 - last) * .12)); return; }
        if (!e) return;
        if (e.k) { if (ph === 3 && e.k !== 'k' && e.k !== 'c') return; drum(e.k, nextT + swing, (v.g || 1) * (inBar === 0 ? 1.1 : 1)); return; }
        if (ph === 3 && v.mel && inBar % beat !== 0 && e.d < 4) return;
        if (ph === 3 && v.arp && inBar % 2) return;
        var len = e.d * sd * (v.leg || .92), acc = inBar === 0 ? 1.15 : inBar % beat === 0 ? 1 : .86, g = (v.g || 1) * acc * (.94 + Math.random() * .12);
        var hum = v.mel ? (Math.random() - .5) * .008 : 0;   // a breath of human timing in the melody
        e.n.forEach(function (m) { note(m, nextT + swing + hum, len, v.i || 'p25', g / Math.sqrt(e.n.length), v); });
        if (ph === 1 && v.mel && !S.amb) note(e.n[0] + 12, nextT + swing + hum + .012, Math.min(len, 1.2), 'glass', g * .22, { room: .9, echo: .5 });
        if (v.mel && v.i !== 'voice' && e.d >= 3 && ph !== 3 && !S.novox) note(e.n[0] + (e.n[0] < 64 ? 12 : 0), nextT + swing + hum + .03, len * 1.1, 'voice', g * .55, { room: 1, echo: .6 });   // the voice under every held note
      });
      step++; nextT += sd;
      if (step >= C.L) { step = 0; S.loops = (S.loops || 0) + 1; }
    }
  }

  // a B section: its own chords and melody over the song's own band. Songs without one get theirs from their own bars, in a new order
  function bSection(S) {
    var B = S.b, ch = toks(S.chords), sh = Math.floor(ch.length / 2);
    if (!B) {
      if (ch.length < 4) return null;
      var rot = function (arr) { return arr.slice(sh).concat(arr.slice(0, sh)); };
      B = { chords: rot(ch).join(' '), i: S.bi, rotMel: rot };
    }
    var v2 = (S.v || []).map(function (v) {
      var c = {}; Object.keys(v).forEach(function (k) { c[k] = v[k]; });
      if (v.mel) {
        if (B.mel) c.mel = B.mel; else if (B.rotMel) { var bars = v.mel.split('|'), k = sh % bars.length; if (bars.length % ch.length === 0 || ch.length % bars.length === 0) c.mel = bars.slice(k).concat(bars.slice(0, k)).join('|'); }
        c.i = B.i || ({ lead: 'box', box: 'lead', glass: 'lead', p12: 'pluck', p25: 'glass', p50: 'box', pluck: 'glass' }[v.i] || v.i);
        if (B.oct != null) c.oct = B.oct; c.g = (v.g || 1) * (B.mg || 1);
      }
      return c;
    });
    return compile({ chords: B.chords, m: S.m, v: v2 });
  }

  /* ============================== THE SCORE ============================== */
  // shorthand for drum lines that recur
  var DR = {
    lofi: 'k . . . s . . k . . k . s . . .', lofi2: 'k . h . s . h k . h k . s . h h', waltz: 'k . . . c . . . c . . .', tick: 'c . . . . . c . . . . .',
    glitch: 'k . c . . c s . k c . . s . c c', march: 'k . . . t . . . k . . . t . s .', heart: 'k . . . . . k . . . . . . . . .', none: '.'
  };
  var SONGS = {
    /* ----- the title, and the way down ----- */
    title: { b: { chords: 'Em9 Cmaj7 Am9 D7sus4', mel: 'G5 - - - - - E5 - - - B4 - | C5 - - - - - - - E5 - G5 - | A5 - - - G5 - E5 - - - C5 - | D5 - - - - - - - - - - -' }, name: 'Afterlift', bpm: 62, m: 12, echo: [6, .45, .35], wow: 8, chords: 'Gmaj7 Dmaj7 Em9 Cmaj7#11',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .9 }, { bass: 'R - - - - - 5 - - - - -', i: 'hum', g: .7 },
        { mel: 'B4 - - - - - A4 - D5 - - - | C#5 - - - - - A4 - - - - - | B4 - - - G4 - F#4 - - - E4 - | F#4 - - - - - - - - - - - | B4 - - - - - D5 - F#5 - - - | E5 - - - - - C#5 - - - - - | D5 - - - B4 - A4 - - - G4 - | B4 - - - - - - - - - - -', i: 'box', g: .9, echo: .6 }] },

    /* ----- the city, district by district ----- */
    plaza: { b: { chords: 'Cmaj7 Bm7 Am7 D7sus4', mel: 'E5 - - - - - G5 - - - E5 - | D5 - - - - - B4 - - - - - | C5 - - - E5 - - - A5 - - - | F#5 - - - - - - - - - - -' }, name: 'Plaza at Dusk', bpm: 66, m: 12, echo: [6, .38, .3], wow: 6, chords: 'Gmaj7 Dmaj7 Gmaj7 Dmaj7 Em7 Bm7 Cmaj7 D7sus4',
      v: [{ bass: 'R - - - . . . . . . . .', i: 'tri', g: .75 }, { arp: '. . . . 1 - 2 - 3 - . .', o: 4, i: 'p50', g: .32 },
        { mel: 'F#5 - - - - - E5 - - - - - | F#5 - - - - - A5 - - - F#5 - | E5 - - - - - D5 - - - - - | C#5 - - - - - - - - - - - | B4 - - - - - D5 - - - E5 - | F#5 - - - - - A5 - - - - - | G5 - - - - - E5 - - - D5 - | E5 - - - - - - - - - - -', i: 'lead', g: .7, echo: .4 }] },
    lastweek: { name: 'Seven Days', bpm: 58, m: 12, echo: [6, .5, .45], wow: 12, chords: 'Gmaj7 Dmaj7 Em9 Cmaj7',
      v: [{ bass: 'R - - - - - - - - - - -', i: 'hum', g: .6 }, { arp: '. . . . 2 - . . 3 - . .', o: 4, i: 'box', g: .5, echo: .7 },
        { mel: 'F#5 - - - - - - - - - E5 - | D5 - - - - - - - - - - - | B4 - - - - - - - D5 - - - | E5 - - - - - - - - - - -', i: 'glass', g: .8, echo: .7 }] },
    commons: { b: { chords: 'Bbmaj7 Am7 Gm9 C7sus4', mel: 'D5 - - - F5 - A5 - - - G5 F5 - - . . | E5 - - - C5 - - - . . . . . . . . | F5 - - - D5 - Bb4 - - - A4 - G4 - . . | G4 - - - - - - - . . . . . . . .' }, name: 'Spring Orders', bpm: 82, m: 16, sw: .28, echo: [3, .3, .25], wow: 14, chords: 'Fmaj9 Em7 Dm9 Cmaj7 Fmaj9 Em7 Dm9 G7sus4',
      v: [{ pad: 'x - - - - - - - . . x - - - - -', o: 3, i: 'pad', g: .9 }, { bass: 'R - . . . . R 5 . . 8 . 7 . 5 .', i: 'tri', g: .85 }, { dr: DR.lofi, g: .8 }, { dr: 'h . h h . h h . h . h h . h . h', g: .5 },
        { mel: 'A4 - C5 - E5 - D5 C5 - - . . . . . . | B4 - - - G4 - - - . . . . . . . . | A4 - C5 - F5 - E5 D5 - - C5 - . . . . | E5 - - - - - - - . . . . D5 - C5 - | A4 - C5 - E5 - G5 - - F5 E5 - . . . . | D5 - - - B4 - - - . . G4 - A4 - B4 - | C5 - - - A4 - F4 - . . E4 - F4 - A4 - | G4 - - - - - - - . . . . . . . .', i: 'lead', g: .6, echo: .3 }] },
    halflight: { b: { chords: 'Dbmaj7 Cm7 Bbm9 Eb7sus4', mel: 'F5 - - - Ab5 - - - F5 - Eb5 - | Eb5 - - - - - - - C5 - - - | Db5 - - - F5 - - - Ab5 - G5 - | G5 - - - - - - - - - - -' }, name: 'Halflight Lullaby', bpm: 70, m: 12, echo: [6, .4, .35], wow: 7, chords: 'Abmaj7 Fm9 Dbmaj7 Eb7sus4 Abmaj7 Cm7 Dbmaj7 Eb',
      v: [{ arp: '0 - 2 - 3 - 1 - 2 - 3 -', o: 3, i: 'p50', g: .26 }, { bass: 'R - - - - - . . . . . .', i: 'tri', g: .7 },
        { mel: 'C5 - - - Eb5 - - - C5 - Bb4 - | Ab4 - - - - - - - - - - - | F4 - - - Ab4 - - - C5 - Db5 - | Bb4 - - - - - - - - - - - | C5 - - - Eb5 - - - F5 - Eb5 - | G4 - - - Bb4 - - - C5 - - - | Ab4 - - - F4 - - - Db5 - C5 - | Bb4 - - - - - - - G4 - - -', i: 'box', g: .85, echo: .5 }] },
    gardens: { b: { chords: 'Am9 Fmaj9 Dm9 G69', mel: 'C6 - - - - - - - A5 - - - E5 - - - | F5 - - - - - - - . . . . A5 - C6 - | D6 - - - C6 - A5 - F5 - - - D5 - - - | E5 - - - - - - - D5 - - - - - - -' }, name: 'Glasshouse', bpm: 92, m: 16, echo: [3, .45, .4], chords: 'Cmaj7#11 Cmaj7#11 Am9 D9 Cmaj7#11 Em9 Fmaj9 G69',
      v: [{ arp: '0 2 4 1 3 2 4 3 0 2 4 1 3 4 2 1', o: 4, i: 'glass', g: .55, echo: .6 }, { bass: 'R - - - . . 5 - . . R - . . . .', i: 'tri', g: .7 }, { dr: 'c . . c . . c . . c . . c . c .', g: .6 },
        { mel: 'E5 - - - F#5 - - - G5 - - - B5 - - - | A5 - - - - - - - - - - - . . . . | C6 - - - B5 - A5 - G5 - - - E5 - - - | F#5 - - - - - - - - - - - - - - -', i: 'lead', g: .5, echo: .5, from: 1 }] },
    undercroft: { b: { chords: 'Bbmaj7 C6 Am7 Dm9', mel: 'F5 - . . D5 - . . F5 - G5 - A5 - . . | . . . . . . . . E5 - G5 - C6 - . . | A5 - . . E5 - . . C5 - E5 - A5 - . . | . . . . . . . . D5 - - - - - - -' }, name: 'Moth’s Workshop', bpm: 104, m: 16, sw: .15, echo: [3, .35, .3], wow: 10, chords: 'Dm9 Dm9 G9 G9 Bbmaj7 A7sus4 Dm9 Em7',
      v: [{ dr: DR.glitch, g: .9 }, { dr: 'h h . h h . h h . h h . h . h h', g: .35 }, { bass: 'R . . R . . 8 . R . . 5 . 7 . .', i: 'tri', g: .85 }, { arp: '0 . 2 . 4 . 3 . 0 . 2 . 4 3 2 .', o: 4, i: 'pluck', g: .55 },
        { mel: 'A4 - C5 - . . F5 - E5 - D5 - C5 - . . | . . . . . . . . . . . . . . . . | B4 - D5 - . . G5 - F5 - E5 - D5 - . . | . . . . . . . . . . . . . . . .', i: 'p12', g: .5, from: 1 }] },
    bastion: { b: { chords: 'C G Am B7', mel: 'G5 - - - - - - - E5 - - - C5 - - - | D5 - - - - - - - B4 - - - G4 - - - | A4 - - - C5 - - - E5 - - - A5 - - - | F#5 - - - - - - - D#5 - - - - - - -' }, name: 'Gatekeeper', bpm: 76, m: 16, echo: [4, .3, .25], chords: 'Em Em C D Em Em Am B7',
      v: [{ dr: DR.march, g: .8 }, { bass: 'R - - - R - - - R - - - 5 - - -', i: 'tri', g: .9 }, { pad: 'x - - - - - - - x - - - - - - -', o: 3, i: 'p50', g: .45, max: 3 },
        { mel: 'E5 - - - - - - - B4 - - - - - - - | G4 - - - A4 - B4 - - - - - - - - - | C5 - - - B4 - A4 - G4 - - - F#4 - - - | E4 - - - - - - - - - - - - - - - | E5 - - - D5 - - - B4 - - - - - - - | G4 - A4 - B4 - - - E5 - - - - - - - | C5 - - - B4 - A4 - - - E4 - - - - - | D#4 - - - - - - - F#4 - - - B4 - - -', i: 'lead', g: .6 }] },
    quiet: { name: 'The Quiet', bpm: 50, m: 16, echo: [8, .62, .55], wow: 10, chords: 'Dmaj7 Dmaj7 Bm9 Gmaj7#11',
      v: [{ pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .7 },
        { mel: 'A5 - - - - - - - . . . . . . . . | . . . . . . . . . . . . . . . . | F#5 - - - - - - - . . . . E5 - - - | . . . . . . . . . . . . . . . . | C#6 - - - - - - - . . . . . . . . | . . . . . . . . B5 - - - - - - - | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .', i: 'glass', g: .7, echo: .8 }] },
    terminal: { b: { chords: 'Ebmaj7 Dm7 Cm9 F7sus4', mel: 'G5 - - - - - - - Bb5 - - - G5 - - - | F5 - - - - - - - D5 - - - . . . . | Eb5 - - - D5 - C5 - - - Bb4 - C5 - - - | C5 - - - - - - - . . . . . . . .' }, name: 'Platform Nine', bpm: 72, m: 16, echo: [6, .45, .35], wow: 6, chords: 'Bbmaj7 Bbmaj7 Gm9 Gm9 Ebmaj7 F7sus4 Bbmaj7 F',
      v: [{ arp: 'D6 . . . . . . . . . . . . . . .'.replace('D6', '0'), o: 5, i: 'glass', g: .55, echo: .6 }, { pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .7 }, { bass: 'R - - - - - - - 5 - - - - - - -', i: 'tri', g: .6 },
        { mel: 'F5 - - - D5 - - - . . . . . . . . | C5 - - - Bb4 - - - . . . . . . . . | D5 - - - - - - - F5 - - - G5 - - - | F5 - - - - - - - - - - - . . . . | G5 - - - F5 - Eb5 - D5 - - - . . . . | C5 - - - - - - - . . . . . . . . | D5 - - - Bb4 - - - F4 - - - Bb4 - - - | A4 - - - - - - - - - - - . . . .', i: 'lead', g: .55, echo: .4 }] },
    line: { name: 'The Line', bpm: 88, m: 16, sw: .3, wow: 12, echo: [3, .3, .2], chords: 'Am7 D9 Gmaj7 Cmaj7 F#m7b5 B7 Em7 Em7',
      v: [{ bass: 'R . 3 . 5 . 7 . 8 . 7 . 5 . 3 .', i: 'tri', g: .8 }, { dr: 'k . h . s . h . k . h k s . h .', g: .7 }, { pad: '. . x - . . . . . . x - . . . .', o: 4, i: 'p50', g: .3 },
        { mel: 'E5 - - - - - D5 C5 - - B4 - - - . . | . . . . . . . . . . . . . . . . | D5 - - - B4 - - - G4 - A4 - B4 - . . | E5 - - - - - - - . . . . . . . .', i: 'p12', g: .45, from: 1 }] },
    patchwork: { name: 'Patchwork', bpm: 112, m: 20, echo: [5, .3, .25], chords: 'Fmaj7 Gm7 Am7 Bbmaj7#11',
      v: [{ arp: '0 2 4 2 0 1 3 1 0 2 4 2 3 . 1 . 4 . 2 .', o: 4, i: 'pluck', g: .5 }, { bass: 'R . . R . 5 . . 5 . R . . R . 8 . 7 . .', i: 'tri', g: .8 }, { dr: 'k . c . . s . c . . k . c . . s . . c c', g: .8 },
        { mel: 'C5 - D5 - E5 - . . G5 - F5 - E5 - D5 - C5 - . . | Bb4 - C5 - D5 - . . F5 - E5 - D5 - C5 - - - . . | A4 - C5 - E5 - . . A5 - G5 - E5 - C5 - D5 - . . | E5 - - - - - - - F5 - - - E5 - D5 - - - . .', i: 'lead', g: .5 }] },
    upper: { name: 'Upper Ring Radio', bpm: 92, m: 16, sw: .3, echo: [3, .35, .3], wow: 16, chords: 'Ebmaj9 Cm9 Fm9 Bb13 Ebmaj9 Abmaj7 Gm7 C7',
      v: [{ pad: 'x - - - - - . . . . x - - - . .', o: 3, i: 'pad', g: .85 }, { bass: 'R - . . . . 5 . R - . . 8 . 7 .', i: 'tri', g: .85 }, { dr: DR.lofi2, g: .75 },
        { mel: 'G5 - - - F5 - Eb5 - . . Bb4 - C5 - Eb5 - | D5 - - - - - - - . . . . . . . . | Ab5 - - - G5 - F5 - . . Eb5 - F5 - G5 - | F5 - - - - - D5 - Bb4 - - - . . . . | G5 - Bb5 - G5 - F5 - Eb5 - - - . . . . | C5 - Eb5 - G5 - Ab5 - - - G5 - . . . . | F5 - - - D5 - Bb4 - - - G4 - Bb4 - D5 - | E5 - - - - - - - - - - - . . . .', i: 'lead', g: .55, echo: .35 }] },
    cold: { name: 'Cold Storage', bpm: 64, m: 16, echo: [6, .55, .45], chords: 'Bm(add9) Gmaj7 Bm9 F#7sus4'.replace('Bm(add9)', 'Bmadd9'),
      v: [{ arp: '4 . . . 2 . . . 3 . . . 1 . . .', o: 5, i: 'glass', g: .6, echo: .8 }, { pad: 'x - - - - - - - - - - - - - - -', o: 2, i: 'hum', g: .45, max: 2 },
        { mel: 'F#5 - - - - - - - - - - - . . . . | D5 - - - - - - - E5 - - - - - - - | F#5 - - - - - - - A5 - - - G5 - - - | E5 - - - - - - - - - - - . . . .', i: 'p12', g: .4, echo: .6, from: 1 }] },
    concourse: { name: 'Concourse Nine', bpm: 118, m: 16, echo: [3, .3, .2], chords: 'Dmaj9 Bm9 Gmaj9 A6',
      v: [{ arp: '0 1 2 3 4 3 2 1 0 1 2 3 4 3 2 1', o: 4, i: 'p12', g: .4 }, { bass: 'R . R . 5 . R . R . 8 . 5 . 3 .', i: 'tri', g: .8 }, { dr: 'k . h . s . h h k . h . s . h c', g: .7 },
        { mel: 'A5 - - - F#5 - - - E5 - D5 - - - . . | F#5 - - - D5 - - - B4 - - - - - . . | D5 - - - B4 - G4 - B4 - D5 - F#5 - - - | E5 - - - - - - - C#5 - - - - - - -', i: 'lead', g: .5, from: 1 }] },
    infirmary: { name: 'St. Ada’s', bpm: 60, m: 12, echo: [6, .4, .35], wow: 5, chords: 'Fmaj7 Am7 Bbmaj7 C7sus4 Fmaj7 Dm7 Gm7 C',
      v: [{ pad: 'x - - - - - x - - - - -', o: 3, i: 'hum', g: .55, max: 3 }, { bass: 'R - - - - - - - - - - -', i: 'tri', g: .6 },
        { mel: 'A4 - - - C5 - - - F5 - - - | E5 - - - - - - - C5 - - - | D5 - - - F5 - - - Bb5 - - - | A5 - - - G5 - - - - - - - | A5 - - - - - F5 - - - C5 - | D5 - - - - - - - F5 - - - | E5 - - - D5 - - - C5 - Bb4 - | A4 - - - - - - - - - - -', i: 'box', g: .85, echo: .45 }] },
    margin: { name: 'Gnossienne for the Margin', bpm: 54, m: 16, echo: [6, .4, .3], wow: 10, chords: 'Fm Fm Bbm Fm Fm C7 Fm Fm',
      v: [{ bass: 'R - - - - - - - 5 - - - - - - -', i: 'tri', g: .75 }, { pad: '. . . . x - - - . . . . x - - -', o: 4, i: 'p50', g: .3, max: 3 },
        { mel: 'C5 - - - Db5 - C5 - B4 - C5 - - - - - | Ab4 - - - G4 - - - F4 - - - - - - - | Bb4 - - - Db5 - F5 - E5 - F5 - - - - - | C5 - - - - - - - - - - - . . . . | C5 - - - Db5 - E5 - F5 - G5 - Ab5 - - - | G5 - - - F5 - E5 - G5 - - - - - - - | F5 - - - E5 - Db5 - C5 - - - Ab4 - - - | F4 - - - - - - - - - - - . . . .', i: 'lead', g: .55, echo: .35 }] },
    stacks: { name: 'The Last Reader (Sable’s Theme)', bpm: 60, m: 12, echo: [6, .42, .38], wow: 6, chords: 'Ebmaj7 Gm7 Abmaj7 Bb7sus4 Ebmaj7 Cm9 Fm7 Bb',
      v: [{ arp: '0 - - 2 - - 3 - - 2 - -', o: 3, i: 'p50', g: .25 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .55 },
        { mel: 'G4 - - - Bb4 - - - Eb5 - - - | D5 - - - - - - - Bb4 - - - | C5 - - - Eb5 - - - Ab5 - - - | G5 - - - F5 - - - - - - - | G5 - - - - - Bb5 - - - G5 - | Eb5 - - - - - D5 - C5 - - - | Ab4 - - - C5 - - - F5 - Eb5 - | D5 - - - - - - - - - - -', i: 'box', g: .85, echo: .55 }] },
    ring0: { name: 'Ring 0', bpm: 100, m: 16, echo: [3, .4, .3], chords: 'Am Am F E Am Am Dm E7',
      v: [{ arp: '0 2 0 2 0 2 0 2 1 2 1 2 1 2 1 2', o: 4, i: 'p12', g: .35 }, { bass: 'R . . R . . R . R . . R . . 8 .', i: 'tri', g: .85 }, { dr: 'k . . c k . s . k . . c k . s c', g: .75 },
        { mel: 'E5 - - - - - - - D5 - C5 - B4 - - - | A4 - - - - - - - - - - - . . . . | C5 - - - - - - - B4 - A4 - G#4 - - - | B4 - - - - - - - - - - - . . . .', i: 'p25', g: .45, from: 1 }] },
    waterworks: { name: 'Waterworks', bpm: 84, m: 12, echo: [3, .45, .35], chords: 'Dmaj7 Gmaj7 Em9 A7sus4',
      v: [{ arp: '0 1 2 3 4 3 2 1 2 3 4 5', o: 4, i: 'glass', g: .45, echo: .6 }, { bass: 'R - - - - - 5 - - - - -', i: 'tri', g: .7 },
        { mel: 'F#5 - - - - - E5 - - - - - | D5 - - - - - B4 - - - - - | G5 - - - F#5 - E5 - - - - - | C#5 - - - - - - - - - - -', i: 'lead', g: .45, from: 1, echo: .4 }] },
    registry: { name: 'Every Name', bpm: 66, m: 16, echo: [4, .5, .4], wow: 5, chords: 'C C Am Am F F G G',
      v: [{ arp: 'G5 . . . . . . . . . . . . . . .'.replace('G5', '2'), o: 5, i: 'glass', g: .5, echo: .7 }, { pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'hum', g: .5, max: 3 },
        { mel: 'E4 - E4 - E4 - G4 - E4 - D4 - . . . . | E4 - E4 - E4 - G4 - A4 - G4 - . . . . | C5 - C5 - C5 - B4 - A4 - - - . . . . | A4 - A4 - G4 - F4 - E4 - - - . . . . | F4 - F4 - F4 - A4 - C5 - - - . . . . | A4 - G4 - F4 - E4 - D4 - - - . . . . | D4 - E4 - F4 - G4 - B4 - - - . . . . | C5 - - - - - - - - - - - . . . .', i: 'p50', g: .45 }] },
    observatory: { name: 'Juni’s Sky', bpm: 78, m: 12, echo: [6, .5, .45], wow: 4, chords: 'Ebmaj7#11 Ebmaj7#11 Cm9 Abmaj7#11',
      v: [{ arp: '0 2 4 1 3 5 2 4 6 3 5 7', o: 4, i: 'glass', g: .5, echo: .7 }, { pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .65 },
        { mel: 'Bb5 - - - - - - - G5 - - - | A5 - - - - - - - - - - - | Eb6 - - - D6 - - - C6 - - - | Bb5 - - - - - - - - - - -', i: 'lead', g: .45, echo: .6, from: 1 }] },
    deep: { name: 'The Deep Undercroft', bpm: 70, m: 16, echo: [6, .5, .4], wow: 9, chords: 'Cm Cm Abmaj7 Abmaj7 Fm9 Fm9 G7sus4 G7',
      v: [{ bass: 'R - - - - - - - R - - - - - 8 -', i: 'tri', g: .85 }, { dr: 'k . . . . . . . . . s . . . . c', g: .7 }, { arp: '. . 2 . . . 4 . . . 3 . . . 1 .', o: 4, i: 'p12', g: .35, echo: .6 },
        { mel: 'G5 - - - - - - - Eb5 - - - D5 - - - | C5 - - - - - - - . . . . . . . . | Ab5 - - - G5 - - - Eb5 - - - C5 - - - | . . . . . . . . . . . . . . . . | F5 - - - Eb5 - - - D5 - - - C5 - - - | Ab4 - - - - - - - . . . . . . . . | B4 - - - D5 - - - F5 - - - G5 - - - | . . . . . . . . . . . . . . . .', i: 'lead', g: .5, echo: .45 }] },
    anchor: { name: 'The Anchor', bpm: 92, m: 16, echo: [3, .35, .3], chords: 'Dm Dm Bb A Dm Dm Gm A7',
      v: [{ bass: 'R R . R R . R . R R . R 8 . 5 .', i: 'tri', g: .9 }, { dr: 'k . . k s . . . k . k . s . . s', g: .85 }, { pad: 'x - - . . . x - . . . . x - . .', o: 3, i: 'p25', g: .3, max: 3 },
        { mel: 'A5 - - - - - G5 - F5 - - - E5 - - - | D5 - - - - - - - - - - - . . . . | F5 - - - - - E5 - D5 - - - C#5 - - - | A4 - - - - - - - - - - - . . . .', i: 'lead', g: .55 }] },
    unalloc: { name: 'Unallocated', bpm: 96, m: 16, echo: [5, .55, .5], wow: 22, chords: 'Ebm9 Ebm9 Bmaj7#11 Bbm7',
      v: [{ dr: 'c . . c . c . . . . c c . . c .', g: .8 }, { dr: 'k . . . . . . k . . . . . . . .', g: .9 }, { arp: '4 . . . . 1 . . 3 . . . . . 2 .', o: 5, i: 'glass', g: .5, echo: .8 }, { pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .55 },
        { mel: 'Bb5 - - - - - . . . . . . . . . . | Gb5 - - - - - F5 - . . . . . . . . | . . . . . . . . . . . . . . . . | Db6 - - - Bb5 - - - . . . . . . . .', i: 'p12', g: .4, echo: .8, from: 1 }] },
    tether: { name: 'The Climb', bpm: 108, m: 16, echo: [3, .38, .3], chords: 'Cmaj7 Dmaj7/C Em7/C Fmaj7#11/C Cmaj7 Dmaj7/C Bm7 Em9'.replace(/\/C/g, ''),
      v: [{ arp: '0 1 2 3 4 3 2 1 1 2 3 4 5 4 3 2', o: 4, i: 'p12', g: .42 }, { bass: 'R - - - - - - - R - - - 5 - - -', i: 'tri', g: .75 }, { dr: 'k . h . . . h . k . h . s . h .', g: .6, from: 1 },
        { mel: 'G5 - - - - - - - B5 - - - A5 - - - | F#5 - - - - - - - - - - - . . . . | G5 - - - B5 - - - D6 - - - C6 - - - | B5 - - - - - - - - - - - . . . .', i: 'lead', g: .5, from: 1, echo: .3 }] },
    upstream: { name: 'Upstream (Too Clean)', bpm: 76, m: 16, echo: [4, .3, .25], chords: 'Emaj7 Emaj7 C#m9 Aadd9 Emaj7 Emaj7 Fmaj7#11 B7sus4',
      v: [{ pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'p50', g: .3 }, { arp: '0 . 2 . 4 . 2 . 0 . 2 . 4 . 2 .', o: 5, i: 'p12', g: .3 }, { bass: 'R - - - - - - - - - - - - - - -', i: 'tri', g: .6 },
        { mel: 'B5 - - - - - - - G#5 - - - E5 - - - | F#5 - - - - - - - - - - - . . . . | E5 - - - G#5 - - - B5 - - - C#6 - - - | B5 - - - - - - - - - - - . . . . | B5 - - - - - - - G#5 - - - E5 - - - | F#5 - - - - - - - . . . . . . . . | A5 - - - G5 - - - F5 - - - E5 - - - | D#5 - - - - - - - - - - - . . . .', i: 'p25', g: .4 }] },
    successor: { name: 'The Successor', bpm: 84, m: 16, echo: [4, .35, .3], chords: 'Am Am Fmaj7 Fmaj7 Dm9 Dm9 E7sus4 E7',
      v: [{ arp: '0 . 1 . 2 . 1 . 0 . 1 . 2 . 3 .', o: 4, i: 'p25', g: .32 }, { pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .6 }, { bass: 'R - - - - - - - 5 - - - - - - -', i: 'tri', g: .7 }, { dr: DR.march, g: .55 },
        { mel: 'E5 - - - - - - - - - - - C5 - D5 - | E5 - - - - - - - . . . . . . . . | A5 - - - - - - - G5 - F5 - - - E5 - | D5 - - - - - - - . . . . . . . . | F5 - - - - - - - E5 - D5 - - - C5 - | A4 - - - - - - - . . . . . . . . | B4 - - - - - - - C5 - D5 - - - E5 - | G#4 - - - - - - - . . . . . . . .', i: 'lead', g: .5 }] },
    firmware: { name: 'Ring −1', bpm: 66, m: 16, echo: [8, .5, .4], wow: 14, chords: 'Bbm Bbm Gbmaj7 F7',
      v: [{ bass: 'R - - - - - - - R - - - - - - -', i: 'tri', g: .9 }, { dr: DR.heart, g: .8 }, { arp: '. . . . . . . . 2 . . . . . . .', o: 5, i: 'glass', g: .45, echo: .8 },
        { mel: 'F5 - - - - - - - - - - - - - - - | Db5 - - - - - - - - - - - - - - - | Bb4 - - - - - - - - - - - Db5 - - - | C5 - - - - - - - - - - - - - - -', i: 'hum', g: .45, from: 1 }] },
    rack: { name: 'The Rack (Heat)', bpm: 124, m: 16, echo: [3, .3, .25], chords: 'F#m F#m D E F#m F#m Bm C#7',
      v: [{ dr: 'h h h h h h h h h h h h h h h h', g: .28 }, { dr: 'k . . k s . k . . k . . s . s .', g: .85 }, { bass: 'R R 8 R R 8 R 8 R R 8 R 5 . 7 .', i: 'tri', g: .85 },
        { arp: '0 1 2 1 0 1 2 1 0 1 2 1 0 1 2 1', o: 4, i: 'p12', g: .3 },
        { mel: 'C#5 - - - A4 - - - B4 - C#5 - D5 - E5 - | F#5 - - - - - - - . . . . . . . . | A5 - - - G#5 - - - F#5 - E5 - D5 - C#5 - | E#5 - - - - - - - G#5 - - - - - - -'.replace(/E#5/g, 'F5'), i: 'lead', g: .55 }] },
    console: { name: 'The Console', bpm: 72, m: 16, echo: [6, .45, .35], chords: 'Gm9 Ebmaj7 Bbmaj7 F6',
      v: [{ arp: '0 . . . . . . . 2 . . . . . . .', o: 5, i: 'p12', g: .45, echo: .6 }, { pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .7 }, { dr: 'c . . . . . . . . . . . c . c .', g: .6 },
        { mel: 'D5 - - - - - - - Bb4 - - - C5 - - - | G4 - - - - - - - . . . . . . . . | F5 - - - D5 - - - Bb4 - - - D5 - - - | C5 - - - - - - - . . . . . . . .', i: 'lead', g: .45, from: 1, echo: .4 }] },

    /* ----- the sunken places ----- */
    index: { name: 'The Sunken Index', bpm: 64, m: 16, echo: [6, .55, .45], wow: 12, chords: 'Em9 Cmaj7 Am9 B7sus4',
      v: [{ arp: '0 . . 2 . . 4 . . 3 . . 1 . . .', o: 4, i: 'box', g: .6, echo: .7 }, { bass: 'R - - - - - - - - - - - - - - -', i: 'hum', g: .55 }, { dr: 'k . . . . . . . . . . . . . . c', g: .6 }] },
    deadletter: { name: 'Dead Letters', bpm: 72, m: 12, echo: [6, .45, .4], wow: 10, chords: 'Dm7 Bbmaj7 Gm9 A7sus4',
      v: [{ arp: '0 - 2 - 3 - 4 - 3 - 2 -', o: 4, i: 'p50', g: .25 }, { bass: 'R - - - - - - - - - - -', i: 'tri', g: .6 }, { dr: DR.tick, g: .5 },
        { mel: 'F5 - - - E5 - D5 - - - A4 - | D5 - - - - - - - - - - - | Bb4 - - - C5 - D5 - F5 - G5 - | E5 - - - - - - - - - - -', i: 'box', g: .8, echo: .5 }] },
    renderfarm: { name: 'Render Farm', bpm: 116, m: 16, echo: [3, .35, .3], chords: 'Cm9 Cm9 Abmaj7 Bb6',
      v: [{ arp: '0 2 4 2 0 2 4 2 1 3 4 3 1 3 4 3', o: 4, i: 'p12', g: .38 }, { bass: 'R . R . . R . R R . R . 8 . 5 .', i: 'tri', g: .8 }, { dr: DR.glitch, g: .75 },
        { mel: 'G5 - - - Eb5 - - - . . . . . . . . | F5 - - - D5 - - - . . . . . . . .', i: 'p25', g: .4, from: 1 }] },
    coldboot: { name: 'Cold Boot Vault', bpm: 56, m: 16, echo: [8, .6, .5], chords: 'Am(add9) Fmaj7#11'.replace('Am(add9)', 'Amadd9'),
      v: [{ pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .55 }, { arp: '4 . . . . . . . . . . . 2 . . .', o: 5, i: 'glass', g: .5, echo: .85 }, { dr: DR.heart, g: .6 }] },

    /* ----- out on the Sprawl ----- */
    sprawl: { b: { chords: 'Cmaj7 D6 Bm7 Em7', mel: 'E5 - G5 - . . C6 - - - B5 - A5 - G5 - | A5 - - - - - - - . . . . F#5 - G5 - | F#5 - D5 - . . B4 - - - D5 - F#5 - A5 - | G5 - - - - - - - . . . . . . . .' }, name: 'The Sprawl', bpm: 94, m: 16, sw: .22, echo: [3, .35, .28], wow: 10, chords: 'Gadd9 Gadd9 Em7 Em7 Cmaj7 Cmaj7 Dsus4 D',
      v: [{ arp: '0 . 2 . 3 . 2 . 0 . 2 . 3 . 4 .', o: 4, i: 'pluck', g: .45 }, { bass: 'R - . . R . 5 . R - . . 8 . 5 .', i: 'tri', g: .8 }, { dr: 'k . h . s . h . k . h k s . h .', g: .65 },
        { mel: 'B4 - D5 - . . G5 - - - F#5 - E5 - D5 - | E5 - - - - - - - . . . . . . . . | B4 - D5 - . . G5 - - - A5 - B5 - G5 - | E5 - - - - - - - . . . . . . . . | C5 - E5 - G5 - - - B5 - A5 - G5 - E5 - | G5 - - - - - - - . . . . D5 - E5 - | F#5 - - - E5 - D5 - - - A4 - B4 - C5 - | D5 - - - - - - - . . . . . . . .', i: 'lead', g: .55 }] },

    /* ----- fights ----- */
    battle: { b: { chords: 'Dm9 Am7 Bbmaj7 E7', mel: 'A5 - . A5 F5 - D5 - . . F5 - A5 - C6 - | C6 - - - B5 - A5 - G5 - E5 - . . . . | D5 - F5 - Bb5 - A5 - F5 - D5 - F5 - A5 - | G#5 - - - - - - - E5 - - - B4 - - -' }, name: 'Exception', bpm: 138, m: 16, sw: .12, echo: [3, .25, .2], chords: 'Am7 Am7 Fmaj7 G6 Am7 Am7 Dm9 E7',
      v: [{ dr: 'k . h . s . h k . k h . s . h h', g: .9 }, { bass: 'R . R 8 . R . 5 R . R 8 . 7 . 5', i: 'tri', g: .9 }, { arp: '0 2 3 2 0 2 3 2 1 2 3 2 1 2 3 4', o: 4, i: 'p12', g: .3 },
        { mel: 'E5 - . E5 G5 - E5 - D5 - C5 - D5 - E5 - | A4 - - - - - - - . . C5 - D5 - E5 - | F5 - . F5 A5 - F5 - E5 - D5 - C5 - D5 - | E5 - - - - - - - G5 - - - - - - - | E5 - . E5 G5 - E5 - D5 - C5 - D5 - E5 - | A5 - - - - - G5 - E5 - - - . . . . | F5 - E5 - D5 - C5 - D5 - F5 - A5 - G5 - | G#5 - - - - - - - B5 - - - - - - -', i: 'lead', g: .6 }] },
    battle2: { name: 'Kernel Panic Waltz', bpm: 168, m: 12, echo: [3, .25, .2], chords: 'Dm Dm Bbmaj7 A7 Dm Gm A7 A7',
      v: [{ dr: 'k . . . s . k . s . s .', g: .9 }, { bass: 'R . . . 5 . . . 8 . . .', i: 'tri', g: .9 }, { arp: '. . . . 0 2 . . 1 3 . .', o: 4, i: 'p25', g: .35 },
        { mel: 'A5 - - - - - F5 - - - D5 - | E5 - - - - - - - - - . . | F5 - - - - - D5 - - - Bb4 - | C#5 - - - - - E5 - - - A5 - | D6 - - - - - A5 - - - F5 - | G5 - - - - - Bb5 - - - G5 - | E5 - - - F5 - - - G5 - - - | A5 - - - - - - - - - - -', i: 'lead', g: .6 }] },
    boss: { b: { chords: 'Am C B7 Em', mel: 'A5 - - - C6 - - - E6 - - - D6 - C6 - | G5 - - - - - - - E5 - - - G5 - - - | F#5 - - - A5 - - - B5 - - - D#6 - - - | E6 - - - - - - - - - - - . . . .' }, name: 'Army of Bugs', bpm: 150, m: 16, echo: [3, .3, .25], wow: 8, chords: 'Em Em C D Em Em Am B',
      v: [{ dr: 'k . c k s . k c k . c k s c s s', g: 1 }, { bass: 'R R 8 R R 8 R 8 R R 8 R 5 5 7 7', i: 'tri', g: .95 }, { pad: 'x - - . x - - . x - - . x - . .', o: 3, i: 'p25', g: .32, max: 3 },
        { mel: 'B5 - - - - - A5 - G5 - - - F#5 - - - | E5 - - - - - - - . . . . D5 - E5 - | G5 - - - - - F#5 - E5 - - - D5 - - - | E5 - - - - - - - - - - - . . . . | E6 - - - - - D6 - B5 - - - A5 - - - | G5 - - - - - - - . . E5 - G5 - B5 - | C6 - - - B5 - A5 - G5 - - - E5 - - - | D#5 - - - - - - - F#5 - - - - - - -', i: 'lead', g: .65 }] },
    corvin: { name: 'Continuity Suite', bpm: 132, m: 12, echo: [3, .3, .25], chords: 'Cm Cm Ab Ab Fm G Cm G7',
      v: [{ dr: 'k . . c s . k . . c s s', g: .95 }, { bass: 'R . . R . . 5 . . R . .', i: 'tri', g: .95 }, { pad: 'x - - - - - x - - - - -', o: 3, i: 'p50', g: .35, max: 4 },
        { mel: 'G5 - - - - - Eb5 - - - C5 - | D5 - - - Eb5 - F5 - - - - - | Eb5 - - - - - C5 - - - Ab4 - | C5 - - - - - - - - - - - | F5 - - - Ab5 - C6 - - - Ab5 - | G5 - - - - - D5 - - - B4 - | C5 - - - Eb5 - G5 - - - C6 - | B5 - - - - - - - - - - -', i: 'lead', g: .6 }] },
    void: { name: 'Void’s Theme (Open Your Hand)', bpm: 64, m: 12, echo: [6, .5, .45], wow: 9, chords: 'Bm9 Gmaj7 Em9 F#7sus4 Bm9 Gmaj7#11 Em9 Bm',
      v: [{ arp: '0 . . 2 . . 4 . . 3 . .', o: 3, i: 'p50', g: .25 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .5 }, { dr: DR.tick, g: .45 },
        { mel: 'F#5 - - - - - E5 - - - D5 - | D5 - - - - - B4 - - - - - | E5 - - - - - D5 - - - C#5 - | C#5 - - - - - - - - - - - | F#5 - - - - - E5 - - - D5 - | B4 - - - - - A4 - - - G4 - | G4 - - - - - F#4 - - - E4 - | F#4 - - - - - - - - - - -', i: 'lead', g: .55, echo: .5 }] },
    eol: { name: 'I Am a Date', bpm: 60, m: 16, echo: [8, .5, .45], chords: 'Fm Fm Dbmaj7 C7',
      v: [{ dr: 'k . . . . . . . k . . . . . . .', g: .9 }, { dr: '. . . . . . . . . . . . c . . .', g: .6 }, { bass: 'R - - - - - - - R - - - - - - -', i: 'tri', g: .9 }, { pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .6 },
        { mel: 'C5 - - - - - - - - - - - - - - - | Ab4 - - - - - - - - - - - - - - - | F4 - - - - - - - Ab4 - - - C5 - - - | B4 - - - - - - - - - - - - - - -', i: 'hum', g: .55 }] },

    /* ----- the story, scene by scene ----- */
    interlude: { name: 'The City Argues With Itself', bpm: 70, m: 12, echo: [6, .42, .35], wow: 8, chords: 'Cmaj7 Em7 Fmaj7 G7sus4 Am9 Em7 Fmaj9 G',
      v: [{ arp: '0 . 2 . 3 . 1 . 2 . 3 .', o: 4, i: 'pluck', g: .35 }, { bass: 'R - - - - - - - - - - -', i: 'tri', g: .6 },
        { mel: 'E5 - - - - - G5 - - - - - | D5 - - - - - B4 - - - - - | C5 - - - A4 - - - F5 - - - | D5 - - - - - - - - - - - | C5 - - - E5 - - - A5 - - - | G5 - - - - - E5 - - - - - | F5 - - - E5 - - - C5 - - - | D5 - - - - - - - - - - -', i: 'box', g: .75, echo: .45 }] },
    chorus: { name: 'Six Cities', bpm: 72, m: 16, echo: [4, .4, .35], wow: 8, chords: 'Dm9 Bbmaj7 Fmaj7 Cadd9 Dm9 Bbmaj7 Gm7 A7sus4',
      v: [{ pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .8 }, { arp: '0 . 1 . 2 . 3 . 4 . 3 . 2 . 1 .', o: 4, i: 'glass', g: .4, echo: .5 }, { bass: 'R - - - - - - - 5 - - - - - - -', i: 'tri', g: .7 },
        { mel: 'A5 - - - - - - - G5 - F5 - - - E5 - | D5 - - - - - - - . . . . . . . . | F5 - - - - - - - E5 - D5 - - - C5 - | C5 - - - - - - - D5 - - - E5 - - - | A5 - - - - - - - C6 - - - Bb5 - A5 - | F5 - - - - - - - . . . . . . . . | G5 - - - - - - - F5 - E5 - - - D5 - | E5 - - - - - - - - - - - . . . .', i: 'lead', g: .5, echo: .35 }] },
    farewell: { name: 'Goodbye, By Name', bpm: 58, m: 12, echo: [6, .5, .45], wow: 10, chords: 'Fmaj7 Em7 Dm9 Cmaj7 Bbmaj7 Am7 Gm9 C7sus4',
      v: [{ arp: '0 - - 1 - - 2 - - 3 - -', o: 3, i: 'p50', g: .22 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .55 },
        { mel: 'A5 - - - - - - - G5 - - - | G5 - - - - - E5 - - - - - | F5 - - - - - - - E5 - - - | E5 - - - - - D5 - - - C5 - | D5 - - - - - - - C5 - - - | C5 - - - - - A4 - - - - - | Bb4 - - - - - A4 - - - G4 - | G4 - - - - - - - - - - -', i: 'box', g: .85, echo: .6 }] },
    letter: { name: 'Mara’s Letter', bpm: 56, m: 12, echo: [6, .5, .45], wow: 6, chords: 'Dbmaj7 Bbm9 Gbmaj7 Ab7sus4 Dbmaj7 Fm7 Gbmaj7#11 Ab',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .75 },
        { mel: 'F5 - - - - - Eb5 - - - Db5 - | C5 - - - - - - - - - - - | Bb4 - - - Db5 - - - Gb5 - - - | F5 - - - - - Eb5 - - - - - | F5 - - - - - Ab5 - - - F5 - | Eb5 - - - - - C5 - - - - - | Db5 - - - - - Bb4 - - - C5 - | Db5 - - - - - - - - - - -', i: 'glass', g: .75, echo: .7 }] },
    bench: { b: { chords: 'Am9 D9 Bm7 Em9', mel: 'C5 - - - - - E5 - - - G5 - | F#5 - - - - - D5 - - - - - | D5 - - - B4 - - - A4 - F#4 - | G4 - - - - - - - - - - -' }, name: 'Nothing Scheduled. Sit.', bpm: 60, m: 12, echo: [6, .48, .42], wow: 7, chords: 'Gmaj7 Dmaj7 Em9 Cmaj7 Gmaj7 Bm7 Cmaj7#11 D69',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .7 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .55 }, { arp: '. . . . 2 . . . 3 . . .', o: 4, i: 'box', g: .45, echo: .7, from: 1 },
        { mel: 'B4 - - - - - A4 - D5 - - - | C#5 - - - - - A4 - - - - - | B4 - - - G4 - F#4 - - - E4 - | G4 - - - - - - - - - - - | B4 - - - - - D5 - F#5 - - - | F#5 - - - - - D5 - - - - - | E5 - - - D5 - B4 - - - G4 - | A4 - - - - - - - - - - -', i: 'lead', g: .55, echo: .45 }] },
    ending: { name: 'It Was Enough', bpm: 54, m: 12, echo: [8, .6, .55], wow: 5, chords: 'Gmaj7 Cmaj7#11',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .55 }, { mel: 'B5 - - - - - - - - - - - | . . . . . . . . . . . .', i: 'glass', g: .6, echo: .9 }] },

    /* ----- the dream tracks: ten pieces written only to float. Slow, wide, wordless; chorused jangle, halo and hall ----- */
    dream_coin: { dream: 1, name: 'A Coin That Never Lands', bpm: 54, m: 12, echo: [6, .55, .5], wow: 10, chords: 'Emaj7 C#m9 Amaj7 B7sus4',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .8 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .5 },
        { arp: '0 - - 2 - - 1 - - 3 - -', o: 4, i: 'glass', g: .38, echo: .8 },
        { mel: 'B5 - - - - - - - G#5 - - - | E5 - - - - - - - - - - - | C#5 - - - E5 - - - G#5 - - - | F#5 - - - - - - - - - - -', i: 'voice', g: .9, echo: .7 }] },
    dream_bench: { dream: 1, name: 'The Staying Side', bpm: 58, m: 12, echo: [6, .5, .45], wow: 8, chords: 'Dmaj9 Bm11 Gmaj7#11 A7sus4 Dmaj9 F#m7 Gmaj9 A7sus4',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .7 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .5 },
        { arp: '0 - 1 - 2 - 3 - 2 - 1 -', o: 4, i: 'box', g: .3, echo: .7 },
        { mel: 'F#5 - - - - - E5 - - - D5 - | D5 - - - - - - - - - - - | B4 - - - D5 - - - F#5 - - - | E5 - - - - - - - - - - - | F#5 - - - A5 - - - F#5 - - - | C#5 - - - - - - - - - - - | D5 - - - - - B4 - - - D5 - | E5 - - - - - - - - - - -', i: 'glass', g: .8, echo: .8 }] },
    dream_fountain: { dream: 1, name: 'Eleven Seconds of Water', bpm: 66, m: 16, echo: [6, .5, .45], wow: 9, chords: 'Amaj9 F#m9 Dmaj7 E6',
      v: [{ pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .6 }, { bass: 'R - - - - - - - 5 - - - - - - -', i: 'hum', g: .5 },
        { arp: '0 2 1 3 0 2 1 3 0 2 1 3 0 2 1 3', o: 4, i: 'pluck', g: .24, echo: .85 },
        { mel: 'E5 - - - - - - - C#5 - - - E5 - - - | G#5 - - - - - - - - - - - F#5 - - - | F#5 - - - - - - - A5 - - - F#5 - - - | E5 - - - - - - - - - - - - - - -', i: 'voice', g: .85, echo: .7 }] },
    dream_lift: { dream: 1, name: 'Lift Light', bpm: 50, m: 12, echo: [6, .55, .5], wow: 11, chords: 'Fmaj7#11 Cmaj7 Dm9 Am7',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .85 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .5 },
        { arp: '. . . 2 . . . . . 3 . .', o: 5, i: 'glass', g: .32, echo: .9 },
        { mel: 'A5 - - - - - - - - - G5 - | E5 - - - - - - - - - - - | F5 - - - - - E5 - - - D5 - | C5 - - - - - - - - - - -', i: 'voice', g: .8, echo: .8 }] },
    dream_glasshouse: { dream: 1, name: 'Glasshouse Choir', bpm: 60, m: 12, echo: [6, .5, .45], wow: 8, chords: 'Gmaj9 Em9 Cmaj9 D7sus4',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .6 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .45 },
        { arp: '0 - 2 - 1 - 3 - 1 - 2 -', o: 4, i: 'glass', g: .26, echo: .8 },
        { mel: 'D6 - - - - - B5 - - - - - | G5 - - - - - - - - - - - | E5 - - - G5 - - - B5 - - - | A5 - - - - - - - - - - -', i: 'voice', g: .7, echo: .7 },
        { mel: 'B4 - - - - - G4 - - - - - | E4 - - - - - - - - - - - | C5 - - - - - E5 - - - - - | D5 - - - - - - - - - - -', i: 'voice', g: .5, l: 'harm' }] },
    dream_tether: { dream: 1, name: 'Hymn for the Tether', bpm: 52, m: 12, echo: [6, .55, .5], wow: 9, chords: 'Bbmaj7 Gm9 Ebmaj7#11 F7sus4 Bbmaj7 Dm7 Ebmaj9 F7sus4',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .75 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .55 },
        { arp: '0 - - 1 - - 2 - - 3 - -', o: 4, i: 'glass', g: .3, echo: .8, from: 1 },
        { mel: 'D5 - - - - - F5 - - - - - | D5 - - - - - - - - - - - | G5 - - - - - F5 - - - Eb5 - | C5 - - - - - - - - - - - | D5 - - - F5 - - - Bb5 - - - | A5 - - - - - - - - - - - | G5 - - - - - F5 - - - D5 - | C5 - - - - - - - - - - -', i: 'lead', g: .55, echo: .7 }] },
    dream_rain: { dream: 1, name: 'An Hour of Rain', bpm: 70, m: 16, echo: [6, .5, .45], wow: 8, chords: 'C#m9 Amaj7 Emaj7 B7sus4',
      v: [{ pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .6 }, { bass: 'R - - - - - - - - - - - 5 - - -', i: 'hum', g: .5 },
        { dr: 'c . . . . . . . c . . . . . r .', g: .45 },
        { arp: '0 - 2 - 1 - 3 - 2 - 1 - 3 - 2 -', o: 4, i: 'box', g: .26, echo: .8 },
        { mel: 'G#5 - - - - - - - E5 - - - - - - - | C#5 - - - - - - - - - - - E5 - - - | B4 - - - - - - - G#5 - - - - - - - | F#5 - - - - - - - - - - - - - - -', i: 'voice', g: .85, echo: .7 }] },
    dream_wren: { dream: 1, name: 'Wren’s Calendar', bpm: 62, m: 12, echo: [6, .5, .45], wow: 7, chords: 'Cmaj7 Am9 Fmaj7 G6',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .6 }, { bass: 'R - - - - - 5 - - - - -', i: 'hum', g: .5 },
        { arp: '0 1 2 3 2 1 0 1 2 3 2 1', o: 4, i: 'box', g: .22, echo: .7 },
        { mel: 'G5 - - - - - E5 - - - - - | C5 - - - - - - - E5 - - - | A5 - - - - - G5 - - - F5 - | D5 - - - - - - - - - - -', i: 'glass', g: .8, echo: .8 }] },
    dream_white: { dream: 1, amb: 1, novox: 1, name: 'Going White', bpm: 46, m: 12, echo: [8, .55, .55], wow: 12, chords: 'Ebmaj7 Abmaj7#11 Ebmaj7 Bb7sus4',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .8 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .45 },
        { mel: 'G5 - - - - - - - - - - - | C6 - - - - - - - Bb5 - - - | G5 - - - - - - - - - - - | F5 - - - - - - - - - - -', i: 'voice', g: .75, echo: .9 },
        { arp: '. . . . . . 3 . . . . .', o: 5, i: 'glass', g: .3, echo: .9 }] },
    dream_sea: { dream: 1, name: 'Flat Grey Sea', bpm: 56, m: 12, echo: [6, .55, .5], wow: 10, chords: 'Dm9 Bbmaj7 Fmaj7 Csus2',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .7 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .5 },
        { arp: '0 - - - 2 - - - 1 - - -', o: 4, i: 'glass', g: .3, echo: .85 },
        { mel: 'E5 - - - - - F5 - - - - - | D5 - - - - - - - - - - - | C5 - - - - - A4 - - - C5 - | D5 - - - - - - - - - - -', i: 'voice', g: .8, echo: .8 }] }
  };
  // loudness, measured song by song so nothing jumps out or disappears when the music changes
  var VOL = {"title":1.0,"plaza":1.31,"lastweek":1.2,"commons":0.81,"halflight":0.82,"gardens":0.87,"undercroft":0.86,"bastion":0.56,"quiet":2.6,"terminal":0.81,"line":0.84,"patchwork":1.01,"upper":0.8,"cold":0.98,"concourse":0.78,"infirmary":0.59,"margin":0.66,"stacks":0.98,"ring0":0.87,"waterworks":0.71,"registry":0.92,"observatory":2.13,"deep":0.6,"anchor":0.6,"unalloc":2.28,"tether":0.62,"upstream":0.77,"successor":0.67,"firmware":0.54,"rack":0.59,"console":2.6,"index":1.26,"deadletter":0.7,"renderfarm":0.86,"coldboot":2.6,"sprawl":0.83,"battle":0.62,"battle2":0.91,"boss":0.53,"corvin":0.85,"void":1.45,"eol":0.53,"interlude":0.7,"chorus":0.66,"farewell":1.16,"letter":1.98,"bench":1.32,"ending":2.6};
  Object.keys(VOL).forEach(function (k) { if (SONGS[k]) SONGS[k].vol = VOL[k]; });
  Object.keys(SONGS).forEach(function (k) { if (SONGS[k].dream && !SONGS[k].vol) SONGS[k].vol = 1.7; });   // the dream tracks are mostly air; bring them up to the others
  Object.keys(SONGS).forEach(function (k) { SONGS[k].id = k; SONGS[k].C = compile(SONGS[k]); if (!SONGS[k].amb) SONGS[k].CB = bSection(SONGS[k]); });

  // where each district's music lives
  var AREA_SONG = { plaza: 'plaza', commons: 'commons', halflight: 'halflight', gardens: 'gardens', undercroft: 'undercroft', bastion: 'bastion', quiet: 'quiet', terminal: 'terminal', line: 'line', patchwork: 'patchwork',
    upper: 'upper', cold: 'cold', concourse: 'concourse', infirmary: 'infirmary', margin: 'margin', stacks: 'stacks', ring0: 'ring0', waterworks: 'waterworks', registry: 'registry', observatory: 'observatory',
    deep: 'deep', anchor: 'anchor', unalloc: 'unalloc', tether: 'tether', upstream: 'upstream', successor: 'successor', firmware: 'firmware', rack: 'rack', console: 'console',
    index: 'index', deadletter: 'deadletter', renderfarm: 'renderfarm', coldboot: 'coldboot', sprawl: 'sprawl' };

  function play(name) {
    if (!enabled || !SONGS[name]) { if (!enabled) stop(); return; }
    if (cur === name) return;
    if (!ctx()) return; if (AC.state === 'suspended') AC.resume();
    var now = AC.currentTime, old = bus;   // crossfade: the old song fades under the new one instead of stopping dead
    if (old) { old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(old.gain.value, now); old.gain.linearRampToValueAtTime(0, now + 2.2); setTimeout(function () { try { old.disconnect(); } catch (e) {} }, 3000); }
    bus = AC.createGain(); bus.gain.setValueAtTime(0, now); bus.gain.linearRampToValueAtTime(SONGS[name].vol || 1, now + 1.6); bus.connect(master);
    cur = name; song = SONGS[name]; if (window.MeridianMusic.onplay) window.MeridianMusic.onplay(name); song.loops = 0; step = 0; nextT = now + .1;
    var sd = sdOf(song), E = song.echo || [6, .4, .3];
    dly.delayTime.setValueAtTime(Math.min(1.9, (E[0] || 6) * sd), now); fbk.gain.setValueAtTime(Math.min(.55, Math.max(.4, E[1])), now); wet.gain.setValueAtTime(Math.max(.32, E[2]) * .8, now);
    if (wowG) wowG.gain.setValueAtTime(Math.max(6, song.wow || 0), now);
    if (!timer) timer = setInterval(function () { tick(); }, 40);
  }
  function stop() {
    cur = null; song = null; if (timer) { clearInterval(timer); timer = null; }
    if (bus && AC) { var b = bus, now = AC.currentTime; b.gain.cancelScheduledValues(now); b.gain.setValueAtTime(b.gain.value, now); b.gain.linearRampToValueAtTime(0, now + .5); setTimeout(function () { try { b.disconnect(); } catch (e) {} }, 900); bus = null; }
  }
  // render a song to audio offline (for listening outside the game, and for tests)
  function render(name, sec) {
    var keep = [AC, an, master, comp, rev, revIn, dly, fbk, wet, bus, cur, song, step, nextT, timer, wowG, haloIn], OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var off = new OAC(2, Math.floor(44100 * sec), 44100); timer = null; ctx(off);
    bus = AC.createGain(); bus.gain.value = SONGS[name].vol || 1; bus.connect(master);
    cur = name; song = SONGS[name]; song.loops = 0; step = 0; nextT = .05;
    var sd = sdOf(song), E = song.echo || [6, .4, .3]; dly.delayTime.value = Math.min(1.9, (E[0] || 6) * sd); fbk.gain.value = Math.min(.55, Math.max(.4, E[1])); wet.gain.value = Math.max(.32, E[2]) * .8; if (wowG) wowG.gain.value = Math.max(6, song.wow || 0);
    tick(sec - .6);
    return off.startRendering().then(function (buf) {
      AC = keep[0]; an = keep[1]; master = keep[2]; comp = keep[3]; rev = keep[4]; revIn = keep[5]; dly = keep[6]; fbk = keep[7]; wet = keep[8]; bus = keep[9]; cur = keep[10]; song = keep[11]; step = keep[12]; nextT = keep[13]; timer = keep[14]; wowG = keep[15]; haloIn = keep[16];
      return buf;
    });
  }
  // short cues over whatever is playing: the song ducks under them and comes back
  var JINGLES = {
    win: [['lead', 'G4', 0, .09], ['lead', 'C5', .1, .09], ['lead', 'E5', .2, .09], ['lead', 'G5', .3, .22], ['lead', 'E5', .55, .09], ['lead', 'G5', .65, .16], ['lead', 'C6', .85, 1.1],
      ['pad', 'C4', .85, 1.3], ['pad', 'E4', .85, 1.3], ['pad', 'G4', .85, 1.3], ['pad', 'B4', .85, 1.3], ['tri', 'C3', .85, 1.2], ['glass', 'G6', 1.0, .5]],
    lvl: [['glass', 'E5', 0, .12], ['glass', 'G#5', .09, .12], ['glass', 'B5', .18, .12], ['glass', 'E6', .27, .6], ['box', 'F#6', .5, .5],
      ['pad', 'E4', .27, 1], ['pad', 'G#4', .27, 1], ['pad', 'B4', .27, 1], ['pad', 'D#5', .27, 1]]
  };
  function jingle(name) {
    var J = JINGLES[name]; if (!J || !enabled || !ctx()) return false; if (AC.state === 'suspended') AC.resume();
    var now = AC.currentTime + .03, jb = AC.createGain(), keep = bus, len = 0; jb.gain.value = .9; jb.connect(master);
    if (keep) { keep.gain.cancelScheduledValues(now); keep.gain.setValueAtTime(keep.gain.value, now); keep.gain.linearRampToValueAtTime((song && song.vol || 1) * .3, now + .08); }
    bus = jb;
    J.forEach(function (n) { note(midi(n[1]), now + n[2], n[3], n[0], .9, { room: .7 }); len = Math.max(len, n[2] + n[3]); });
    bus = keep;
    if (keep) { keep.gain.setValueAtTime((song && song.vol || 1) * .3, now + len); keep.gain.linearRampToValueAtTime(song && song.vol || 1, now + len + .8); }
    setTimeout(function () { try { jb.disconnect(); } catch (e) {} }, (len + 3) * 1000);
    return true;
  }
  window.MeridianMusic = {
    render: render, jingle: jingle,
    play: play, stop: stop, tracks: Object.keys(SONGS), songs: SONGS, now: function () { return cur; },
    forArea: function (id) { return AREA_SONG[id] || 'plaza'; },
    volume: function (v) { vol = v; if (master) master.gain.value = vol * .5; },
    thin: function (n) { thinN = n; },
    level: function () { if (!an) return 0; var d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); var s2 = 0, pk = 0; for (var i = 0; i < d.length; i++) { s2 += d[i] * d[i]; pk = Math.max(pk, Math.abs(d[i])); } return Math.sqrt(s2 / d.length); },
    peak: function () { if (!an) return 0; var d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); var pk = 0; for (var i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); return pk; },
    enable: function (on) { enabled = !!on; if (!on) stop(); }
  };
})();
