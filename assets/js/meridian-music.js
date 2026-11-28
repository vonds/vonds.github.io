/* Afterlift's soundtrack.
   An 8-bit band of five voices (three pulses, a triangle, noise) playing songs written as chord charts, arpeggio shapes and melodies.
   The score leans three ways at once: Satie's slow 3/4 and unresolved sevenths, Björk's music boxes and broken little beats,
   and the warm, warbling lo-fi jazz of a bedroom tape. Every district, every fight and every goodbye has its own piece. */
(function () {
  var AC = null, an = null, master = null, wet = null, dly = null, fbk = null, timer = null, cur = null, song = null, step = 0, nextT = 0, vol = .5, enabled = true, thinN = 0;
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) { var m = /^([A-G])([#b]?)(-?\d)$/.exec(n); if (!m) return null; return NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; }
  function hzM(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function toks(s) { return (s || '').replace(/\|/g, ' ').trim().split(/\s+/).filter(Boolean); }

  /* ---------- chords: "Gmaj7", "F#m7b5", "Cmaj7#11", "Bb/D" ---------- */
  var Q = { '': [0, 4, 7], m: [0, 3, 7], '5': [0, 7, 12], dim: [0, 3, 6], aug: [0, 4, 8], sus2: [0, 2, 7], sus4: [0, 5, 7], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9],
    '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], mmaj7: [0, 3, 7, 11], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14],
    '9': [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], m11: [0, 3, 7, 10, 14, 17], 'maj7#11': [0, 4, 7, 11, 18], '7sus4': [0, 5, 7, 10], '13': [0, 4, 10, 14, 21], '69': [0, 4, 9, 14] };
  function chord(sym) {
    var m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(sym); if (!m) return null;
    var root = midi(m[1] + '3') - 48, iv = Q[m[2]] || Q[''];
    return { root: root, iv: iv, bass: m[3] ? midi(m[3] + '3') - 48 : root };
  }
  function tones(ch, oct) { var base = (oct + 1) * 12 + ch.root; return ch.iv.map(function (i) { return base + i; }); }

  /* ---------- instruments: everything a chip can say ---------- */
  var waves = {};
  function pulse(duty) {
    if (waves[duty]) return waves[duty];
    var n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (var k = 1; k < n; k++) im[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty);
    return (waves[duty] = AC.createPeriodicWave(re, im));
  }
  var INST = {   // wave, attack, decay-to (0 = plucked), release, base gain
    p12: { w: .125, a: .006, s: .8, r: .05, g: .5 }, p25: { w: .25, a: .006, s: .8, r: .06, g: .5 }, p50: { w: .5, a: .01, s: .75, r: .08, g: .42 },
    tri: { w: 'triangle', a: .004, s: .9, r: .05, g: .8 },
    box: { w: 'triangle', a: .002, pl: .9, g: .75 },               // a music box: struck, then gone
    glass: { w: .5, a: .002, pl: .45, g: .28, up: 12 },             // a little glass bell an octave up
    pluck: { w: .25, a: .002, pl: .28, g: .45 },
    pad: { w: .5, a: .22, s: 1, r: .5, g: .16, ch: 7 },             // two pulses, a few cents apart: the warble of an old tape
    hum: { w: 'triangle', a: .35, s: 1, r: .7, g: .45 },            // a held triangle, almost a voice
    lead: { w: .25, a: .02, s: .85, r: .12, g: .42, vib: 9 }
  };
  var noiseBuf = null;
  function ctx() {
    if (AC) return AC;
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    master = AC.createGain(); master.gain.value = vol * .085; master.connect(AC.destination); an = AC.createAnalyser(); an.fftSize = 2048; master.connect(an);
    dly = AC.createDelay(2); fbk = AC.createGain(); wet = AC.createGain(); var lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    dly.connect(lp); lp.connect(fbk); fbk.connect(dly); lp.connect(wet); wet.connect(master);   // an echo, darkened a little each time round
    noiseBuf = AC.createBuffer(1, AC.sampleRate * .5, AC.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return AC;
  }
  function note(m, t, len, ins, g0, v) {
    var I = INST[ins] || INST.p25, f = hzM(m + (I.up || 0)), out = AC.createGain(), gain = g0 * I.g, oscs = I.ch ? [-I.ch, I.ch] : [0];
    var wow = (song.wow || 0), vib = v.vib != null ? v.vib : I.vib || 0;
    oscs.forEach(function (cents) {
      var o = AC.createOscillator(); if (typeof I.w === 'number') o.setPeriodicWave(pulse(I.w)); else o.type = I.w;
      o.frequency.value = f; o.detune.value = cents + (wow ? (Math.random() - .5) * wow : 0);
      if (vib || wow) { var lf = AC.createOscillator(), lg = AC.createGain(); lf.frequency.value = vib ? 5.2 : .7; lg.gain.value = vib || wow * .8; lf.connect(lg); lg.connect(o.detune); lf.start(t); lf.stop(t + len + 1); }
      o.connect(out); o.start(t); o.stop(t + len + (I.r || 0) + (I.pl || 0) + .05);
    });
    var gg = out.gain; gg.setValueAtTime(0, t); gg.linearRampToValueAtTime(gain / oscs.length, t + I.a);
    if (I.pl) gg.exponentialRampToValueAtTime(.0005, t + I.a + I.pl * (v.ring || 1) * Math.max(.6, Math.min(2.4, len * 2)));
    else { gg.setValueAtTime(gain / oscs.length * I.s, t + Math.max(I.a, len * .5)); gg.linearRampToValueAtTime(0, t + len + I.r); }
    out.connect(master); if (v.echo && song.echo) { var se = AC.createGain(); se.gain.value = v.echo; out.connect(se); se.connect(dly); }
  }
  function drum(k, t, g) {
    if (!k || k === '.' || k === '-') return;
    g = g || 1;
    if (k === 'k') { var o = AC.createOscillator(), og = AC.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(38, t + .13); og.gain.setValueAtTime(.95 * g, t); og.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(og); og.connect(master); o.start(t); o.stop(t + .18); return; }
    var P = { s: [1800, .5, .12, 'highpass'], h: [7500, .2, .035, 'highpass'], o: [6000, .2, .18, 'highpass'], c: [3200, .38, .012, 'bandpass'], r: [1200, .35, .03, 'bandpass'], t: [400, .5, .09, 'lowpass'] }[k]; if (!P) return;
    var s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g2 = AC.createGain(); s.buffer = noiseBuf; s.playbackRate.value = k === 'c' ? 2.5 : 1; fl.type = P[3]; fl.frequency.value = P[0]; if (P[3] === 'bandpass') fl.Q.value = 6;
    g2.gain.setValueAtTime(P[1] * g, t); g2.gain.exponentialRampToValueAtTime(.001, t + P[2]); s.connect(fl); fl.connect(g2); g2.connect(master);
    if (k === 'c' && song.echo) { var se = AC.createGain(); se.gain.value = .5; g2.connect(se); se.connect(dly); }   // Björk's clicks, echoing
    s.start(t); s.stop(t + P[2] + .02);
  }

  /* ---------- turning a chart into events ---------- */
  function hold(arr, i) { var n = 1; while (arr[(i + n) % arr.length] === '-' && n < 48) n++; return n; }
  function compile(S) {
    var M = S.m || 16, CH = toks(S.chords).map(chord), bars = CH.length || 1, L = bars * M, V = [];
    (S.v || []).forEach(function (v) {
      var ev = new Array(L), k, i;
      if (v.mel) {   // a written melody, its own length, looping
        var mt = toks(v.mel); ev = new Array(mt.length);
        for (i = 0; i < mt.length; i++) if (mt[i] !== '.' && mt[i] !== '-') { var mm = midi(mt[i]); if (mm != null) ev[i] = { n: [mm + (v.oct || 0) * 12], d: hold(mt, i) }; }
      } else if (v.arp) {   // chord tones in a shape: digits index the chord, past the top they climb an octave
        var pt = toks(v.arp);
        for (i = 0; i < L; i++) { var ch = CH[Math.floor(i / M)], tk = pt[i % pt.length]; if (!ch || tk === '.' || tk === '-') continue; var tn = tones(ch, v.o || 4), ix = +tk; if (isNaN(ix)) continue; ev[i] = { n: [tn[ix % tn.length] + 12 * Math.floor(ix / tn.length)], d: hold(pt, i % pt.length) }; }
      } else if (v.pad) {   // the whole chord, struck on the pattern's x
        var pp = toks(v.pad);
        for (i = 0; i < L; i++) { var c2 = CH[Math.floor(i / M)], t2 = pp[i % pp.length]; if (!c2 || t2 !== 'x') continue; var dd = hold(pp, i % pp.length); ev[i] = { n: tones(c2, v.o || 3).slice(0, v.max || 4), d: Math.min(dd, M - i % M) }; }
      } else if (v.bass) {   // R root, 3 5 7 chord tones, 8 octave, b the slash bass
        var bp = toks(v.bass);
        for (i = 0; i < L; i++) { var c3 = CH[Math.floor(i / M)], t3 = bp[i % bp.length]; if (!c3 || t3 === '.' || t3 === '-') continue; var r = ((v.o || 2) + 1) * 12 + c3.root, nn = { R: r, b: ((v.o || 2) + 1) * 12 + c3.bass, '3': r + c3.iv[1], '5': r + (c3.iv[2] || 7), '7': r + (c3.iv[3] || 10), '8': r + 12 }[t3]; if (nn == null) continue; ev[i] = { n: [nn], d: hold(bp, i % bp.length) }; }
      } else if (v.dr) { var dp = toks(v.dr); ev = dp.map(function (x) { return x === '.' ? null : { k: x }; }); }
      V.push({ v: v, ev: ev });
    });
    return { S: S, M: M, L: L, V: V };
  }
  var LAYER = { lead: 0, harm: 1, drum: 2, bass: 3 };
  function tick() {
    if (!song || !AC) return;
    var S = song, sd = 60 / S.bpm / 4;
    while (nextT < AC.currentTime + .18) {
      var swing = (step % 2 === 1 && S.sw) ? S.sw * sd : 0;
      song.C.V.forEach(function (vv) {
        var v = vv.v, lay = LAYER[v.l || (v.mel ? 'lead' : v.dr ? 'drum' : v.bass ? 'bass' : 'harm')] || 0;
        if (thinN >= 1 && lay === 1) return; if (thinN >= 2 && lay === 2) return; if (thinN >= 3 && lay === 3) return;
        if (v.from && song.loops < v.from) return;   // a voice that only joins on the second time round
        var e = vv.ev[step % vv.ev.length]; if (!e) return;
        if (e.k) { drum(e.k, nextT + swing, v.g); return; }
        var len = e.d * sd * (v.leg || .95), g = (v.g || 1) * (v.acc && step % song.C.M === 0 ? 1.25 : 1);
        e.n.forEach(function (m) { note(m, nextT + swing, len, v.i || 'p25', g / Math.sqrt(e.n.length), v); });
      });
      step++; nextT += sd;
      if (step % song.C.L === 0) song.loops = (song.loops || 0) + 1;
    }
  }

  /* ============================== THE SCORE ============================== */
  // shorthand for drum lines that recur
  var DR = {
    lofi: 'k . . . s . . k . . k . s . . .', lofi2: 'k . h . s . h k . h k . s . h h', waltz: 'k . . . c . . . c . . .', tick: 'c . . . . . c . . . . .',
    glitch: 'k . c . . c s . k c . . s . c c', march: 'k . . . t . . . k . . . t . s .', heart: 'k . . . . . k . . . . . . . . .', none: '.'
  };
  var SONGS = {
    /* ----- the title, and the way down ----- */
    title: { name: 'Afterlift', bpm: 62, m: 12, echo: [6, .45, .35], wow: 8, chords: 'Gmaj7 Dmaj7 Em9 Cmaj7#11',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .9 }, { bass: 'R - - - - - 5 - - - - -', i: 'hum', g: .7 },
        { mel: 'B4 - - - - - A4 - D5 - - - | C#5 - - - - - A4 - - - - - | B4 - - - G4 - F#4 - - - E4 - | F#4 - - - - - - - - - - - | B4 - - - - - D5 - F#5 - - - | E5 - - - - - C#5 - - - - - | D5 - - - B4 - A4 - - - G4 - | B4 - - - - - - - - - - -', i: 'box', g: .9, echo: .6 }] },

    /* ----- the city, district by district ----- */
    plaza: { name: 'Plaza at Dusk', bpm: 66, m: 12, echo: [6, .38, .3], wow: 6, chords: 'Gmaj7 Dmaj7 Gmaj7 Dmaj7 Em7 Bm7 Cmaj7 D7sus4',
      v: [{ bass: 'R - - - . . . . . . . .', i: 'tri', g: .75 }, { arp: '. . . . 1 - 2 - 3 - . .', o: 4, i: 'p50', g: .32 },
        { mel: 'F#5 - - - - - E5 - - - - - | F#5 - - - - - A5 - - - F#5 - | E5 - - - - - D5 - - - - - | C#5 - - - - - - - - - - - | B4 - - - - - D5 - - - E5 - | F#5 - - - - - A5 - - - - - | G5 - - - - - E5 - - - D5 - | E5 - - - - - - - - - - -', i: 'lead', g: .7, echo: .4 }] },
    lastweek: { name: 'Seven Days', bpm: 58, m: 12, echo: [6, .5, .45], wow: 12, chords: 'Gmaj7 Dmaj7 Em9 Cmaj7',
      v: [{ bass: 'R - - - - - - - - - - -', i: 'hum', g: .6 }, { arp: '. . . . 2 - . . 3 - . .', o: 4, i: 'box', g: .5, echo: .7 },
        { mel: 'F#5 - - - - - - - - - E5 - | D5 - - - - - - - - - - - | B4 - - - - - - - D5 - - - | E5 - - - - - - - - - - -', i: 'glass', g: .8, echo: .7 }] },
    commons: { name: 'Spring Orders', bpm: 82, m: 16, sw: .28, echo: [3, .3, .25], wow: 14, chords: 'Fmaj9 Em7 Dm9 Cmaj7 Fmaj9 Em7 Dm9 G7sus4',
      v: [{ pad: 'x - - - - - - - . . x - - - - -', o: 3, i: 'pad', g: .9 }, { bass: 'R - . . . . R 5 . . 8 . 7 . 5 .', i: 'tri', g: .85 }, { dr: DR.lofi, g: .8 }, { dr: 'h . h h . h h . h . h h . h . h', g: .5 },
        { mel: 'A4 - C5 - E5 - D5 C5 - - . . . . . . | B4 - - - G4 - - - . . . . . . . . | A4 - C5 - F5 - E5 D5 - - C5 - . . . . | E5 - - - - - - - . . . . D5 - C5 - | A4 - C5 - E5 - G5 - - F5 E5 - . . . . | D5 - - - B4 - - - . . G4 - A4 - B4 - | C5 - - - A4 - F4 - . . E4 - F4 - A4 - | G4 - - - - - - - . . . . . . . .', i: 'lead', g: .6, echo: .3 }] },
    halflight: { name: 'Halflight Lullaby', bpm: 70, m: 12, echo: [6, .4, .35], wow: 7, chords: 'Abmaj7 Fm9 Dbmaj7 Eb7sus4 Abmaj7 Cm7 Dbmaj7 Eb',
      v: [{ arp: '0 - 2 - 3 - 1 - 2 - 3 -', o: 3, i: 'p50', g: .26 }, { bass: 'R - - - - - . . . . . .', i: 'tri', g: .7 },
        { mel: 'C5 - - - Eb5 - - - C5 - Bb4 - | Ab4 - - - - - - - - - - - | F4 - - - Ab4 - - - C5 - Db5 - | Bb4 - - - - - - - - - - - | C5 - - - Eb5 - - - F5 - Eb5 - | G4 - - - Bb4 - - - C5 - - - | Ab4 - - - F4 - - - Db5 - C5 - | Bb4 - - - - - - - G4 - - -', i: 'box', g: .85, echo: .5 }] },
    gardens: { name: 'Glasshouse', bpm: 92, m: 16, echo: [3, .45, .4], chords: 'Cmaj7#11 Cmaj7#11 Am9 D9 Cmaj7#11 Em9 Fmaj9 G69',
      v: [{ arp: '0 2 4 1 3 2 4 3 0 2 4 1 3 4 2 1', o: 4, i: 'glass', g: .55, echo: .6 }, { bass: 'R - - - . . 5 - . . R - . . . .', i: 'tri', g: .7 }, { dr: 'c . . c . . c . . c . . c . c .', g: .6 },
        { mel: 'E5 - - - F#5 - - - G5 - - - B5 - - - | A5 - - - - - - - - - - - . . . . | C6 - - - B5 - A5 - G5 - - - E5 - - - | F#5 - - - - - - - - - - - - - - -', i: 'lead', g: .5, echo: .5, from: 1 }] },
    undercroft: { name: 'Moth’s Workshop', bpm: 104, m: 16, sw: .15, echo: [3, .35, .3], wow: 10, chords: 'Dm9 Dm9 G9 G9 Bbmaj7 A7sus4 Dm9 Em7',
      v: [{ dr: DR.glitch, g: .9 }, { dr: 'h h . h h . h h . h h . h . h h', g: .35 }, { bass: 'R . . R . . 8 . R . . 5 . 7 . .', i: 'tri', g: .85 }, { arp: '0 . 2 . 4 . 3 . 0 . 2 . 4 3 2 .', o: 4, i: 'pluck', g: .55 },
        { mel: 'A4 - C5 - . . F5 - E5 - D5 - C5 - . . | . . . . . . . . . . . . . . . . | B4 - D5 - . . G5 - F5 - E5 - D5 - . . | . . . . . . . . . . . . . . . .', i: 'p12', g: .5, from: 1 }] },
    bastion: { name: 'Gatekeeper', bpm: 76, m: 16, echo: [4, .3, .25], chords: 'Em Em C D Em Em Am B7',
      v: [{ dr: DR.march, g: .8 }, { bass: 'R - - - R - - - R - - - 5 - - -', i: 'tri', g: .9 }, { pad: 'x - - - - - - - x - - - - - - -', o: 3, i: 'p50', g: .45, max: 3 },
        { mel: 'E5 - - - - - - - B4 - - - - - - - | G4 - - - A4 - B4 - - - - - - - - - | C5 - - - B4 - A4 - G4 - - - F#4 - - - | E4 - - - - - - - - - - - - - - - | E5 - - - D5 - - - B4 - - - - - - - | G4 - A4 - B4 - - - E5 - - - - - - - | C5 - - - B4 - A4 - - - E4 - - - - - | D#4 - - - - - - - F#4 - - - B4 - - -', i: 'lead', g: .6 }] },
    quiet: { name: 'The Quiet', bpm: 50, m: 16, echo: [8, .62, .55], wow: 10, chords: 'Dmaj7 Dmaj7 Bm9 Gmaj7#11',
      v: [{ pad: 'x - - - - - - - - - - - - - - -', o: 3, i: 'pad', g: .7 },
        { mel: 'A5 - - - - - - - . . . . . . . . | . . . . . . . . . . . . . . . . | F#5 - - - - - - - . . . . E5 - - - | . . . . . . . . . . . . . . . . | C#6 - - - - - - - . . . . . . . . | . . . . . . . . B5 - - - - - - - | . . . . . . . . . . . . . . . . | . . . . . . . . . . . . . . . .', i: 'glass', g: .7, echo: .8 }] },
    terminal: { name: 'Platform Nine', bpm: 72, m: 16, echo: [6, .45, .35], wow: 6, chords: 'Bbmaj7 Bbmaj7 Gm9 Gm9 Ebmaj7 F7sus4 Bbmaj7 F',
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
    sprawl: { name: 'The Sprawl', bpm: 94, m: 16, sw: .22, echo: [3, .35, .28], wow: 10, chords: 'Gadd9 Gadd9 Em7 Em7 Cmaj7 Cmaj7 Dsus4 D',
      v: [{ arp: '0 . 2 . 3 . 2 . 0 . 2 . 3 . 4 .', o: 4, i: 'pluck', g: .45 }, { bass: 'R - . . R . 5 . R - . . 8 . 5 .', i: 'tri', g: .8 }, { dr: 'k . h . s . h . k . h k s . h .', g: .65 },
        { mel: 'B4 - D5 - . . G5 - - - F#5 - E5 - D5 - | E5 - - - - - - - . . . . . . . . | B4 - D5 - . . G5 - - - A5 - B5 - G5 - | E5 - - - - - - - . . . . . . . . | C5 - E5 - G5 - - - B5 - A5 - G5 - E5 - | G5 - - - - - - - . . . . D5 - E5 - | F#5 - - - E5 - D5 - - - A4 - B4 - C5 - | D5 - - - - - - - . . . . . . . .', i: 'lead', g: .55 }] },

    /* ----- fights ----- */
    battle: { name: 'Exception', bpm: 138, m: 16, sw: .12, echo: [3, .25, .2], chords: 'Am7 Am7 Fmaj7 G6 Am7 Am7 Dm9 E7',
      v: [{ dr: 'k . h . s . h k . k h . s . h h', g: .9 }, { bass: 'R . R 8 . R . 5 R . R 8 . 7 . 5', i: 'tri', g: .9 }, { arp: '0 2 3 2 0 2 3 2 1 2 3 2 1 2 3 4', o: 4, i: 'p12', g: .3 },
        { mel: 'E5 - . E5 G5 - E5 - D5 - C5 - D5 - E5 - | A4 - - - - - - - . . C5 - D5 - E5 - | F5 - . F5 A5 - F5 - E5 - D5 - C5 - D5 - | E5 - - - - - - - G5 - - - - - - - | E5 - . E5 G5 - E5 - D5 - C5 - D5 - E5 - | A5 - - - - - G5 - E5 - - - . . . . | F5 - E5 - D5 - C5 - D5 - F5 - A5 - G5 - | G#5 - - - - - - - B5 - - - - - - -', i: 'lead', g: .6 }] },
    battle2: { name: 'Kernel Panic Waltz', bpm: 168, m: 12, echo: [3, .25, .2], chords: 'Dm Dm Bbmaj7 A7 Dm Gm A7 A7',
      v: [{ dr: 'k . . . s . k . s . s .', g: .9 }, { bass: 'R . . . 5 . . . 8 . . .', i: 'tri', g: .9 }, { arp: '. . . . 0 2 . . 1 3 . .', o: 4, i: 'p25', g: .35 },
        { mel: 'A5 - - - - - F5 - - - D5 - | E5 - - - - - - - - - . . | F5 - - - - - D5 - - - Bb4 - | C#5 - - - - - E5 - - - A5 - | D6 - - - - - A5 - - - F5 - | G5 - - - - - Bb5 - - - G5 - | E5 - - - F5 - - - G5 - - - | A5 - - - - - - - - - - -', i: 'lead', g: .6 }] },
    boss: { name: 'Army of Bugs', bpm: 150, m: 16, echo: [3, .3, .25], wow: 8, chords: 'Em Em C D Em Em Am B',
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
    bench: { name: 'Nothing Scheduled. Sit.', bpm: 60, m: 12, echo: [6, .48, .42], wow: 7, chords: 'Gmaj7 Dmaj7 Em9 Cmaj7 Gmaj7 Bm7 Cmaj7#11 D69',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .7 }, { bass: 'R - - - - - - - - - - -', i: 'hum', g: .55 }, { arp: '. . . . 2 . . . 3 . . .', o: 4, i: 'box', g: .45, echo: .7, from: 1 },
        { mel: 'B4 - - - - - A4 - D5 - - - | C#5 - - - - - A4 - - - - - | B4 - - - G4 - F#4 - - - E4 - | G4 - - - - - - - - - - - | B4 - - - - - D5 - F#5 - - - | F#5 - - - - - D5 - - - - - | E5 - - - D5 - B4 - - - G4 - | A4 - - - - - - - - - - -', i: 'lead', g: .55, echo: .45 }] },
    ending: { name: 'It Was Enough', bpm: 54, m: 12, echo: [8, .6, .55], wow: 5, chords: 'Gmaj7 Cmaj7#11',
      v: [{ pad: 'x - - - - - - - - - - -', o: 3, i: 'pad', g: .55 }, { mel: 'B5 - - - - - - - - - - - | . . . . . . . . . . . .', i: 'glass', g: .6, echo: .9 }] }
  };
  Object.keys(SONGS).forEach(function (k) { SONGS[k].C = compile(SONGS[k]); });

  // where each district's music lives
  var AREA_SONG = { plaza: 'plaza', commons: 'commons', halflight: 'halflight', gardens: 'gardens', undercroft: 'undercroft', bastion: 'bastion', quiet: 'quiet', terminal: 'terminal', line: 'line', patchwork: 'patchwork',
    upper: 'upper', cold: 'cold', concourse: 'concourse', infirmary: 'infirmary', margin: 'margin', stacks: 'stacks', ring0: 'ring0', waterworks: 'waterworks', registry: 'registry', observatory: 'observatory',
    deep: 'deep', anchor: 'anchor', unalloc: 'unalloc', tether: 'tether', upstream: 'upstream', successor: 'successor', firmware: 'firmware', rack: 'rack', console: 'console',
    index: 'index', deadletter: 'deadletter', renderfarm: 'renderfarm', coldboot: 'coldboot', sprawl: 'sprawl' };

  function play(name) {
    if (!enabled || !SONGS[name]) { if (!enabled) stop(); return; }
    if (cur === name) return;
    if (!ctx()) return; if (AC.state === 'suspended') AC.resume();
    cur = name; song = SONGS[name]; if (window.MeridianMusic.onplay) window.MeridianMusic.onplay(name); song.loops = 0; step = 0; nextT = AC.currentTime + .12;
    var sd = 60 / song.bpm / 4, E = song.echo || [3, 0, 0];
    dly.delayTime.setValueAtTime(Math.min(1.9, E[0] * sd), AC.currentTime); fbk.gain.setValueAtTime(E[1], AC.currentTime); wet.gain.setValueAtTime(E[2], AC.currentTime);
    if (!timer) timer = setInterval(tick, 40);
  }
  function stop() { cur = null; song = null; if (timer) { clearInterval(timer); timer = null; } }
  window.MeridianMusic = {
    play: play, stop: stop, tracks: Object.keys(SONGS), songs: SONGS, now: function () { return cur; },
    forArea: function (id) { return AREA_SONG[id] || 'plaza'; },
    volume: function (v) { vol = v; if (master) master.gain.value = vol * .085; },
    thin: function (n) { thinN = n; },
    level: function () { if (!an) return 0; var d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); var s2 = 0; for (var i = 0; i < d.length; i++) s2 += d[i] * d[i]; return Math.sqrt(s2 / d.length); },   // for tests: is anything sounding
    enable: function (on) { enabled = !!on; if (!on) stop(); }
  };
})();
