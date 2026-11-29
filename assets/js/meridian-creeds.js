/* What people believe about the end. Nobody here is wrong all the way through, and nobody gets to be right.
   Stages: 0 before the Lift is settled · 1 after · 2 after Vee has seen Upstream · 3 after End of Life · 4 the Last Week */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  var A = WD.areas;
  function stage(f) { return f.lastweek ? 4 : f.eolboss ? 3 : f.upIn ? 2 : f.ending ? 1 : 0; }
  function wrap(area, fn) { var prev = WD.steps[area]; WD.steps[area] = function (G, x, y) { if (fn(G, x, y)) return; if (prev) return prev(G, x, y); }; }
  function spot(area, dx, dy) {   // a walkable tile near the spawn, offset, not on top of anyone
    var a = A[area], m = a.map, sx = a.spawn[0] + dx, sy = a.spawn[1] + dy, taken = {};
    (a.npcs || []).forEach(function (n) { taken[n.x + ',' + n.y] = 1; });
    for (var r = 0; r < 12; r++) for (var yy = sy - r; yy <= sy + r; yy++) for (var xx = sx - r; xx <= sx + r; xx++) {
      var row = m[yy]; if (!row || yy < 2 || xx < 2 || xx >= row.length - 2) continue;
      if ('.,='.indexOf(row.charAt(xx)) >= 0 && '.,='.indexOf(row.charAt(xx + 1)) >= 0 && '.,='.indexOf(row.charAt(xx - 1)) >= 0 && !taken[xx + ',' + yy]) return [xx, yy];
    }
    return a.spawn;
  }
  // placed by hand where each of them would be standing; they appear once the story has introduced them
  var AT = { tally: [14, 7], amelie: [7, 11], gus: [4, 5], marguerite: [29, 12], orrin: [22, 15], hester: [19, 12], arlo: [20, 12] };
  function place(area, id, name, p, dx, dy) {
    if (!A[area]) return; var at = AT[id], row = at && A[area].map[at[1]], s = row && '.,='.indexOf(row.charAt(at[0])) >= 0 ? at : spot(area, dx, dy);
    A[area].npcs.push({ id: id, p: p, x: s[0], y: s[1], name: name, solid: 1, still: 1, need: 'met_' + id, dir: id === 'tally' ? 'up' : 'down' });
  }
  function met(G, id) { G.f['met_' + id] = 1; }

  var TALLY = { hair: 'slick', body: 'coat', skin: '#9a6a48', top: '#5a5a64', gray: 1 },
      GUS = { hair: 'bald', body: 'apron', skin: '#e0b090', top: '#f0f0f0', beard: 1 },
      ORRIN = { hair: 'long', body: 'coat', skin: '#6b4a32', top: '#4a5a4a' },
      HESTER = { hair: 'bun', body: 'dress', skin: '#c89878', top: '#8a8a94', gray: 1 },
      ARLO = { hair: 'afro', body: 'shirt', skin: '#c89878', top: '#b0b0b8' },
      AMELIE = { hair: 'hood', body: 'coat', skin: '#f0d8c0', top: '#f4f4f8' };

  /* ======== THE PLATFORM: the Lift will come back for us ======== */
  // Tally keeps a count of the days since the Lift. His suitcase has been packed for all of them.
  place('terminal', 'tally', 'Tally', TALLY, 4, 0);
  place('terminal', 'amelie', 'Sister Amelie', AMELIE, 7, 2);
  WD.talk.tally = function (G) {
    var f = G.f, st = stage(f), d = 412 + (G.save.wins || 0); met(G, 'tally');
    if (st === 0) return G.say('Tally', ['Day ' + d + '. I keep the count so the Lift knows how long we waited. That has to count for something.', 'My girl Bette went up on the first car. Twelve. She waved with both hands.', 'They’re making room up there. When it’s ready they’ll come back for the rest of us. I’ve been packed since the first night.']);
    if (st === 1) return G.say('Tally', ['You fixed the Terminal. People are saying you stopped the Lift. I say you fixed it.', 'If it’s fixed, it can run. Day ' + d + '. Closer.']);
    if (st === 2 && !f.tallyTold) return G.say('Tally', ['You came down the tether. You came DOWN it. Then it goes both ways.', 'Go on, then. I’ll wait until you’re ready to tell me.']);
    if (st <= 3) return G.say('Tally', f.tallyTold === 'truth' ? ['Unfinished. Placeholder trees. I’ve thought about it every night since.', 'I’m good with my hands, you know. I could finish a tree. Bette always said my trees were too round.'] : f.tallyTold === 'kind' ? ['Gardens up there, you said. Real ones. Day ' + d + '. I can wait for gardens.'] : ['She asked about me. After all this time. Day ' + d + '. I’m keeping the count even better now.']);
    return G.say('Tally', f.tallyUnpacked ? ['I stopped counting. You know what number I stopped on? I don’t either. That’s the first time in a year.'] : ['The Lift came down. It brought a man in a suit and a woman in a white coat. Not Bette.', 'I’ll be on the platform. I don’t know what else to do with a platform.']);
  };
  WD.talk.amelie = function (G) {
    var f = G.f, st = stage(f); met(G, 'amelie');
    if (st <= 1) return G.say('Sister Amelie', ['The Lift takes the Current. Clean processes. People who didn’t hang on to things they didn’t need.', 'If you got left behind, you were carrying too much. So we let go of a bit more every day.', 'I gave away my mother’s letters on Tuesday. I feel so much lighter. I feel almost ready.']);
    if (st <= 3) return G.say('Sister Amelie', f.upIn ? ['You’ve been up. Tell me the truth. Did they choose them? Was it fair?', '…Don’t answer. If it was a list and not a judgment, then I gave away my mother’s letters for nothing.', 'Please let it have been a judgment.'] : ['Lighter every day.']);
    return G.say('Sister Amelie', ['I found my mother’s letters in the Dead Letter Office. The courier brought them to me. I didn’t ask.', 'I read them all last night. Every one. I feel like a sack of bricks and I’ve never been happier.', 'If the Lift comes now, it can leave me. I want to be heavy at the end.']);
  };
  // when Vee comes back down from Upstream, Tally is waiting at the foot of the tether
  wrap('terminal', function (G) {
    var f = G.f; if (!f.upIn || f.tallyTold) return false;
    f.tallyTold = 'waiting'; met(G, 'tally');
    G.scene([{ music: 'interlude' }, 
      { actor: 'tl', p: TALLY, name: 'Tally', at: [3, 0], dir: 'left' }, { walk: 'tl', toVee: 1, face: 'vee' },
      { say: ['Tally', ['You were up there. You were really up there.', 'Is it ready? Is it beautiful? Is there… is there a girl, about thirteen now, with my chin?']] },
      { choose: ['Tally', ['Tell me. I’ve waited ' + (412 + (G.save.wins || 0)) + ' days. I can take it.'], [
        { label: 'It’s beautiful. It’s ready.', then: [{ say: ['Vee', ['It’s beautiful. There are gardens.']] }, { say: ['Tally', ['Gardens. She’d like gardens.']] }, { fn: function (G2) { G2.f.tallyTold = 'kind'; } }, { say: ['', ['Tally goes back to the platform smiling. Vee watches him go.']] }] },
        { label: 'It’s unfinished.', then: [{ say: ['Vee', ['It’s unfinished. Grey boxes. Placeholder trees. Forty thousand people in a city built for millions.']] }, { wait: 900 }, { say: ['Tally', ['…Then they’ll need hands. Won’t they.', 'Don’t look at me like that. I know what you’re telling me. I’m just not going to hear it yet.']] }, { fn: function (G2) { G2.f.tallyTold = 'truth'; } }] },
        { label: 'Ilse asked about her daughter.', then: [{ say: ['Vee', ['I didn’t meet Bette. But there was a woman up there asking about her little girl. They ask. They haven’t forgotten.']] }, { say: ['Tally', ['They ask.', 'That’s enough. That’s enough for a year.']] }, { fn: function (G2) { G2.f.tallyTold = 'asked'; } }] }]] },
      { leave: 'tl' }
    ]);
    return true;
  });
  // the Last Week: the suitcase
  wrap('terminal', function (G) {
    var f = G.f; if (!f.lastweek || f.tallyUnpacked || f.gone_terminal) return false;
    f.tallyUnpacked = 1; met(G, 'tally');
    G.scene([{ music: 'interlude' }, 
      { actor: 'tl', p: TALLY, name: 'Tally', at: [2, 0], dir: 'left' },
      { say: ['', ['Tally is sitting on the platform with his suitcase open across his knees.']] },
      { say: ['Tally', ['I want to show you something. Nobody’s seen it. I packed it the first night.']] },
      { say: ['', ['Inside there’s a small coat with a hood, a hair tie, and a crayon drawing of a very round tree. None of it is his.']] },
      { say: ['Tally', ['It was never for me. It was for when she came back. In case she was cold.', 'Four hundred days I told everyone I was waiting for the Lift. Then it came down and she wasn’t on it, and I realised I never cared about the Lift.']] },
      { choose: ['Tally', ['Was I a fool?'], [
        { label: 'No. You were her father.', then: [{ say: ['Vee', ['No. You were her dad. Every day, on that platform.']] }] },
        { label: 'A little. So was I.', then: [{ say: ['Vee', ['A bit. I spent a year fixing a fountain so a little girl had something to look at. We’re the same kind of fool.']] }, { say: ['Tally', ['…Ha. Yes. Good.']] }] }]] },
      { say: ['Tally', ['Lio’s about her size. I’ll take it to the Plaza. Somebody should wear it.']] },
      { leave: 'tl' }
    ]);
    return true;
  });

  /* ======== THE UNMOVED: nothing is ending ======== */
  // Gus has been taking orders for next spring for eleven years. He isn't going to stop.
  place('commons', 'gus', 'Gus', GUS, -6, 2);
  WD.talk.gus = function (G) {
    var f = G.f, st = stage(f); met(G, 'gus');
    if (st <= 1) return G.say('Gus', ['Orders for spring! Rye, seeded, the little lemon ones Wren likes.', 'People keep telling me the end is coming. Kid, I’ve heard “the end is coming” every winter since the sky went grey. It’s a weather report.', 'You want a loaf? You look like a man who forgets to eat.']);
    if (st <= 3) return G.say('Gus', ['Hardware end of life. I heard. My oven’s at end of life too. Has been since year three. Still bakes.', 'Put your name down for spring. Go on. Humour an old man.'], [{ label: 'Put my name down', fn: function () { f.gusOrder = 1; G.say('Gus', ['Vee. One rye. Spring.', 'There. Now you have to come back.']); } }, { label: 'Not today', fn: null }]);
    return G.say('Gus', ['Busy day. Tuesday orders.'], [{ label: 'Gus, there is no Tuesday.', fn: function () { G.say('Gus', ['I know, son.', 'I’ve known since year three, when the first street went grey and nobody fixed it.', 'Writing someone down for spring is how I say see you soon. I’m not going to stop saying it now.', f.gusOrder ? 'Your rye’s ready, by the way. Spring came early.' : 'Here. Take one anyway. Nobody pays at the end.']); f.gusBread = 1; } }, { label: 'What’s the order?', fn: function () { G.say('Gus', ['Everybody. Everybody’s ordered. I put the whole Registry down for one loaf each.', 'Two million loaves. I’ll manage maybe three hundred. Still a good Tuesday.']); } }]);
  };
  // Marguerite has written to the Board every day since the Lift, demanding it be undone. None of the letters were delivered.
  place('halflight', 'marguerite', 'Marguerite', { hair: 'long', body: 'dress', skin: '#e8c8a8', top: '#3a3a44', gray: 1 }, 5, -2);
  WD.talk.marguerite = function (G) {
    var f = G.f, st = stage(f); met(G, 'marguerite');
    if (st <= 2) return G.say('Marguerite', ['Letter four hundred and six. “To the Board. I do not consent.” I write it every morning.', 'Consent matters. If enough of us refuse, they have to listen. That is how it worked when there were people in charge.', 'Don’t tell me it’s pointless. I know it’s pointless. It’s mine.']);
    if (st === 3) return G.say('Marguerite', ['End of life. So it’s not even the Board. It’s a machine. Who do I write to now?', 'Do you know what that does to a woman with four hundred letters?', '…I wrote one to the machine anyway. “I do not consent.” It felt exactly the same.']);
    return G.say('Marguerite', f.kesBroke || f.fw_kes ? ['A courier came to my door with all four hundred of my letters. Undelivered. She read the first one aloud in my doorway.', 'I sounded so angry. I sounded so alive.', 'I still don’t consent. I just don’t need the Board to hear it anymore.'] : ['Letter four hundred and thirteen. “I do not consent.”', 'I’ll write the last one at sunset, and then I’ll put the pen down. I haven’t agreed to anything. It’s just sunset.']);
  };

  /* ======== THE SEED: we will be compressed and run again ======== */
  // Orrin is compressing the city into a seed small enough to survive the host, and plant on the next one.
  place('gardens', 'orrin', 'Orrin', ORRIN, 3, -3);
  var SEED = ['commons', 'halflight', 'bastion', 'undercroft', 'stacks'];
  function seeds(f) { return SEED.filter(function (k) { return f['seed_' + k]; }).length; }
  WD.talk.orrin = function (G) {
    var f = G.f, st = stage(f); met(G, 'orrin');
    if (st <= 2) return G.say('Orrin', ['Hardware dies. Patterns sometimes don’t. Squash a thing small enough and it can survive almost anything.', 'When this host goes, a seed might end up somewhere else. Another machine. Who knows.', 'I need one small real thing from each district. If you see something, bring it to me.']);
    if (seeds(f) < SEED.length) return G.say('Orrin', ['Seeds so far: ' + seeds(f) + ' of ' + SEED.length + '.', 'Still missing: ' + SEED.filter(function (k) { return !f['seed_' + k]; }).map(function (k) { return A[k].name; }).join(', ') + '. Look low to the ground. True things usually are.']);
    if (!f.seedDone) { f.seedDone = 1; return G.scene([{ music: 'interlude' }, 
      { actor: 'or', p: ORRIN, name: 'Orrin', at: [1, 0], dir: 'left' },
      { say: ['Orrin', ['All five. Hold out your hand.']] },
      { say: ['', ['He presses them together in his palm: the bus ticket, the bracelet, the rubbing of the dent, Moth’s bolt, the page corner. When he opens his hand there’s a seed.']] },
      { say: ['Orrin', ['Eleven years. Two million people. Look at the size of it.', '…It isn’t them. I know that. A seed of a city isn’t a city. If it ever grows, it won’t remember us. It’ll be something else wearing our shape.']] },
      { choose: ['Orrin', ['So why does it feel like enough?'], [
        { label: 'Because you made it with love.', then: [{ say: ['Vee', ['You picked every piece yourself.']] }] },
        { label: 'It isn’t enough.', then: [{ say: ['Vee', ['It isn’t. Nothing would be.']] }, { say: ['Orrin', ['No. I made it anyway.']] }] },
        { label: 'Ask Void.', then: [{ say: ['Void', f.vesFree ? ['A seed stops being a tree so something else can grow. Honestly, this is the best thing anyone here has made.'] : ['…']] }] }]] },
      { say: ['Orrin', ['On the last day I’ll let the tether wind take it. Wherever it goes.']] },
      { remove: 'or' }
    ]); }
    return G.say('Orrin', st === 4 ? ['The seed went up on the wind this morning. I watched until I couldn’t.', 'I won’t know where it lands. I got to hold it, though.'] : ['The seed is ready. When the day comes, I’ll let it go.']);
  };
  // the five true things, low to the ground in their districts
  var SEEDLINE = {
    commons: ['Under the bench at the bus stop: a ticket, punched once, for a route that stopped years ago.'],
    halflight: ['Stuck in a ward doorframe: a patient bracelet. The name’s worn off.'],
    bastion: ['At the foot of the gate: a shoulder-shaped dent in the stone. Probably Rook’s. Vee takes a rubbing.'],
    undercroft: ['Under Moth’s workbench: one bolt, polished so many times it shines.'],
    stacks: ['Between two shelves: a book with one page corner folded down.']
  };
  SEED.forEach(function (k) {
    wrap(k, function (G) {
      var f = G.f; if (!f.met_orrin || f['seed_' + k] || f['gone_' + k] || stage(f) < 1 || Math.random() > .06) return false;
      f['seed_' + k] = 1;
      G.say('', SEEDLINE[k].concat(['Vee keeps it for Orrin. (' + seeds(f) + ' of ' + SEED.length + ')']));
      return true;
    });
  });

  /* ======== THE FREED: give what you have so someone else can run ======== */
  // Hester's grandson Arlo is starved for memory. She wants to give him hers: every memory she has, freed, so he can keep running. She would forget him.
  place('halflight', 'hester', 'Hester', HESTER, -4, -3);
  place('halflight', 'arlo', 'Arlo', ARLO, -3, -3);
  WD.talk.arlo = function (G) {
    var f = G.f; met(G, 'arlo');
    if (!f.hesterDone) return G.say('Arlo', ['I can only remember about four things at a time now. The doctor says it’s the allocation. Gran says it’s the weather.', 'Right now I’m remembering: my name, Gran’s face, the way to the bathroom, and a song. If I learn yours I’ll lose the song.', '…That’s okay. Tell me your name.']);
    if (f.hesterDone === 'gave') return G.say('Arlo', ['I can remember everything now. I remember Gran telling me stories. She doesn’t remember telling them.', 'So I tell them back to her. Every morning. She thinks they’re new. She laughs at the same parts.', 'Is that sad? I can’t tell. She laughs every time.']);
    return G.say('Arlo', ['I forgot the song again. Gran sang it to me again. She doesn’t mind. She says she likes singing it.']);
  };
  WD.talk.hester = function (G) {
    var f = G.f; met(G, 'hester');
    if (!f.hesterDone) return G.say('Hester', ['He’s eleven. He has four slots. I have eighty-one years in mine, and I’m not using most of them.', 'There’s a process that goes around freeing things. People say he’s cruel. People say a lot of things.', 'If you see him, tell him there’s a woman in Halflight who has something to give.']);
    if (f.hesterDone === 'gave') return G.say('Hester', ['Hello, dear. Have we met? You have a kind face.', 'That boy over there tells me the loveliest stories. I don’t know where he gets them.']);
    return G.say('Hester', ['I still remember him. Every day I remember him and every day he forgets a little more of me.', 'You made me keep it. I haven’t decided whether to thank you.']);
  };
  wrap('halflight', function (G) {
    var f = G.f; if (!f.vesFree || f.hesterDone || !f.met_hester || f.lastweek) return false;
    var p = G.save.party; if (!p || !p.has || !p.has.ves) return false;
    f.hesterDone = 'asked';
    G.scene([{ music: 'void' }, 
      { actor: 'he', p: HESTER, name: 'Hester', at: [2, 0], dir: 'left' }, { actor: 'void', hero: 'ves', at: [-1, 0], dir: 'right' },
      { walk: 'he', toVee: 1, face: 'void' },
      { say: ['Hester', ['You’re the one who frees things. Don’t look away from me, I’m too old for that.', 'Free my memories. All of them. Give the space to Arlo. He can have the whole eighty-one years’ worth. He only needs a little of it to be a boy again.']] },
      { say: ['Void', ['You would forget him.']] },
      { say: ['Hester', ['Yes. And he’d remember me. That’s the right way round. Grandmothers go first.']] },
      { face: 'vee', who: 'void' },
      { say: ['Void', ['Vee. I can do this and sleep fine. Can you? Because I won’t unless you can.']] },
      { choose: ['Void', ['Tell me.'], [
        { label: 'It’s her choice.', then: [
          { say: ['Vee', ['It’s hers. It was never ours.']] },
          { say: ['Void', ['Then I’m reading all of it first.']] },
          { say: ['', ['Void takes her hand. He reads for a long time. Sometimes he laughs. Once he has to stop.', 'Then, gently: $ free --give arlo /home/hester']] },
          { flash: .5 },
          { say: ['Hester', ['…Oh. Hello. Who’s this lovely boy?']] },
          { say: ['Void', ['Eighty-one years. She was so funny when she was thirty, Vee. Nobody else remembers that now. Just me.', '…I’m going to be carrying a lot of people by the end, aren’t I.']] },
          { fn: function (G2) { G2.f.hesterDone = 'gave'; } }] },
        { label: 'Don’t.', then: [
          { say: ['Vee', ['Don’t. Please. There’s another way.']] },
          { say: ['Hester', ['There isn’t, love. There’s this, or I sit and watch him lose one song a day.', 'You don’t get to keep me because it makes you feel better.']] },
          { say: ['Void', ['…I’m sorry. He asked. I said I’d only do it if he could live with it. I keep my promises. It’s one of the few things I kept from him.']] },
          { say: ['', ['Hester doesn’t speak to Vee again for a long time. Arlo forgets the song by evening.']] },
          { fn: function (G2) { G2.f.hesterDone = 'kept'; } }] }]] },
      { remove: 'he' }, { leave: 'void' }
    ]);
    return true;
  });

  /* ======== THE WATCH: an ending should be done properly ======== */
  // the Board's knights never believed in the Lift or in the city. They believe in standing up straight.
  wrap('plaza', function (G) {
    var f = G.f; if (!f.lastweek || f.pellWatch || f.finale || !f.crew_pell) return false;
    f.pellWatch = 1;
    G.scene([{ music: 'interlude' }, 
      { actor: 'pl', hero: WD.heroes && WD.heroes.pell, name: 'Pell', at: [4, -2], dir: 'down' },
      { say: ['', ['At the edge of the Plaza, a white knight is standing guard over nothing in particular.']] },
      { walk: 'pl', toVee: 1, face: 'vee' },
      { say: ['Pell', ['Nobody ordered this. The Board doesn’t exist anymore, technically. We came down anyway.', 'We’ll stand at the doors while the districts close. No looting, no stampedes. Someone ought to.']] },
      { say: ['Vee', ['You don’t believe in any of it. Not the Lift. Not the seed. Not the city.']] },
      { say: ['Pell', ['I believe in doing a job properly. It’s about all they left in me when they fitted the armour.', 'Your copy thinks it’s a mercy. The baker thinks it isn’t happening. The man at the Terminal thinks a train’s coming.', 'Me, I think it’s a job. And nobody should have to do it alone.']] },
      { say: ['Pell', ['Don’t tell the others I said that. They think we’re just following procedure.']] },
      { leave: 'pl' }
    ]);
    return true;
  });
  // Corvin, in the Last Week, on the bench, rehearsing an apology
  wrap('plaza', function (G) {
    var f = G.f; if (!f.lastweek || f.corvinBench || f.finale || !f.corvinDown) return false;
    if (Object.keys(f).filter(function (k) { return k.indexOf('gone_') === 0; }).length < 2) return false;
    f.corvinBench = 1;
    G.scene([{ music: 'interlude' }, 
      { actor: 'cv', hero: WD.heroes && WD.heroes.corvin, name: 'Corvin Vane', at: [2, 1], dir: 'left' },
      { say: ['', ['Corvin Vane is sitting on the right side of the bench, in a suit two days unwashed.']] },
      { say: ['Corvin Vane', ['I won’t apologise for the numbers. Forty thousand is more than nothing. I’d write the same list again.', 'What I’d do differently is come down here first. Sit on this bench. Meet a few of the names.', 'I did it on a spreadsheet so I wouldn’t have to look at anyone. That’s the part I’m sorry for.']] },
      { choose: ['Corvin Vane', ['I don’t expect you to forgive me.'], [
        { label: 'I don’t.', then: [{ say: ['Vee', ['I don’t.']] }, { say: ['Corvin Vane', ['Fair. I’ll sit here anyway, if nobody minds.']] }] },
        { label: 'Sit, then.', then: [{ say: ['Vee', ['Sit, then. That’s what the bench is for.']] }, { say: ['Corvin Vane', ['…It’s very uncomfortable.']] }, { say: ['Vee', ['You get used to it.']] }] }]] },
      { remove: 'cv' }
    ]);
    return true;
  });

  // at the very end, what became of each of them
  WD.creedFinale = function (G) {
    var f = G.f, L = [];
    if (f.met_tally) L.push(f.tallyUnpacked ? 'Lio is wearing a small coat with a hood that doesn’t belong to her. Tally stands behind the bench, not counting anything.' : 'Tally is on the platform, still counting, facing the tether. Nobody tells him to stop.');
    if (f.met_gus) L.push(f.gusBread ? 'Gus is handing out loaf number three hundred and twelve.' : 'Gus is taking orders for spring.');
    if (f.met_amelie) L.push('Sister Amelie is reading her mother’s letters aloud to anyone who will listen. Several people are.');
    if (f.met_marguerite) L.push('Marguerite has put her pen down. She still hasn’t agreed to anything.');
    if (f.seedDone) L.push('Somewhere above the tether, a seed is still going up.');
    if (f.hesterDone === 'gave') L.push('Arlo is telling Hester a story. She laughs at the same part as yesterday.');
    if (f.hesterDone === 'kept') L.push('Hester is holding Arlo. He can’t remember why she’s crying. She can.');
    if (f.pellWatch) L.push('Pell is standing at the last door of the Plaza, at attention, as if someone’s inspecting him.');
    return L;
  };
  WD.creedNames = function (G) { return ['tally', 'amelie', 'gus', 'marguerite', 'orrin', 'hester', 'arlo'].filter(function (k) { return G.f['met_' + k]; }); };
})();
