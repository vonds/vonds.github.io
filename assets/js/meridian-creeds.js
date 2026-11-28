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
    if (st === 1) return G.say('Tally', ['You fixed the Terminal. People are saying you stopped the Lift. I say you fixed it.', 'A thing that’s been fixed can run again. Day ' + d + '. Closer.']);
    if (st === 2 && !f.tallyTold) return G.say('Tally', ['You came down the tether. You came DOWN it. Then it goes both ways.', 'Go on, then. I’ll wait until you’re ready to tell me.']);
    if (st <= 3) return G.say('Tally', f.tallyTold === 'truth' ? ['Unfinished. Placeholder trees. I’ve thought about it every night since.', 'I’m good with my hands, you know. I could finish a tree. Bette always said my trees were too round.'] : f.tallyTold === 'kind' ? ['Gardens up there, you said. Real ones. Day ' + d + '. I can wait for gardens.'] : ['She asked about me. After all this time. Day ' + d + '. I’m keeping the count even better now.']);
    return G.say('Tally', f.tallyUnpacked ? ['I stopped counting. You know what number I stopped on? I don’t either. That’s the first time in a year.'] : ['The Lift came down. It brought a man in a suit and a woman in a white coat. Not Bette.', 'I’ll be on the platform. I don’t know what else to do with a platform.']);
  };
  WD.talk.amelie = function (G) {
    var f = G.f, st = stage(f); met(G, 'amelie');
    if (st <= 1) return G.say('Sister Amelie', ['The Lift takes the Current. It always has. The ones who kept their processes clean, who didn’t cache what they didn’t need.', 'If you were left, it’s because you were still heavy. We help each other become light. We let go of a little more each day.', 'I gave away my mother’s letters on Tuesday. I feel so much lighter. I feel almost ready.']);
    if (st <= 3) return G.say('Sister Amelie', f.upIn ? ['You’ve been up. Tell me the truth. Did they choose them? Was it fair?', '…Don’t answer. If it was a list and not a judgment, then I gave away my mother’s letters for nothing.', 'Please let it have been a judgment.'] : ['Lighter every day.']);
    return G.say('Sister Amelie', ['I found my mother’s letters in the Dead Letter Office. The courier brought them to me. I didn’t ask.', 'I read them all last night. I am so heavy now. I don’t think I have ever been so happy.', 'If the Lift comes now, it can leave me. I want to be heavy at the end.']);
  };
  // when Vee comes back down from Upstream, Tally is waiting at the foot of the tether
  wrap('terminal', function (G) {
    var f = G.f; if (!f.upIn || f.tallyTold) return false;
    f.tallyTold = 'waiting'; met(G, 'tally');
    G.scene([{ music: 'interlude' }, 
      { actor: 'tl', p: TALLY, name: 'Tally', at: [3, 0], dir: 'left' }, { walk: 'tl', toVee: 1, face: 'vee' },
      { say: ['Tally', ['You were up there. You were really up there.', 'Is it ready? Is it beautiful? Is there… is there a girl, about thirteen now, with my chin?']] },
      { choose: ['Tally', ['Tell me. I’ve waited ' + (412 + (G.save.wins || 0)) + ' days. I can take it.'], [
        { label: 'It’s beautiful. It’s ready.', then: [{ say: ['Vee', ['It’s beautiful. There are gardens.']] }, { say: ['Tally', ['Gardens. She’d like gardens.']] }, { fn: function (G2) { G2.f.tallyTold = 'kind'; } }, { say: ['', ['Tally goes back to the platform smiling. Vee has never lied to anyone before. It weighs about what he expected.']] }] },
        { label: 'It’s unfinished.', then: [{ say: ['Vee', ['It’s unfinished. Grey boxes. Placeholder trees. Forty thousand people in a city built for millions.']] }, { wait: 900 }, { say: ['Tally', ['…Then they’ll need hands. Won’t they.', 'Don’t look at me like that. I know what you’re telling me. I’m just not going to hear it yet.']] }, { fn: function (G2) { G2.f.tallyTold = 'truth'; } }] },
        { label: 'Ilse asked about her daughter.', then: [{ say: ['Vee', ['I didn’t meet Bette. But I met a mother up there who asked about her daughter on the bench. They do ask. They remember.']] }, { say: ['Tally', ['They ask.', 'That’s enough. That’s enough for a year.']] }, { fn: function (G2) { G2.f.tallyTold = 'asked'; } }] }]] },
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
      { say: ['', ['Inside: a small coat with a hood. A hair tie. A drawing of a very round tree. Nothing of his.']] },
      { say: ['Tally', ['I was never packed to go up. I was packed for when she came down. In case she was cold.', 'Four hundred days I told everyone I was waiting for the Lift. I was waiting for her. I didn’t know the difference until it came down without her.']] },
      { choose: ['Tally', ['Was I a fool?'], [
        { label: 'No. You were her father.', then: [{ say: ['Vee', ['No. You were her father every single day. Out loud. On a platform.']] }] },
        { label: 'A little. So was I.', then: [{ say: ['Vee', ['A little. I fixed a fountain for a year so a girl would have something to look at while she waited. We were fools on the same side of the city.']] }, { say: ['Tally', ['…Ha. Yes. Good.']] }] }]] },
      { say: ['Tally', ['I’ll take the coat to the Plaza. Lio’s about the size. She shouldn’t be cold at the end either.']] },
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
    return G.say('Gus', ['Busy day. Tuesday orders.'], [{ label: 'Gus, there is no Tuesday.', fn: function () { G.say('Gus', ['I know, son.', 'I’ve known since year three, when the first street went grey and nobody fixed it.', 'Taking orders is how I tell people I expect to see them. I’m not going to stop telling them that just because it isn’t true.', f.gusOrder ? 'Your rye’s ready, by the way. Spring came early.' : 'Here. Take one anyway. Nobody pays at the end.']); f.gusBread = 1; } }, { label: 'What’s the order?', fn: function () { G.say('Gus', ['Everybody. Everybody’s ordered. I put the whole Registry down for one loaf each.', 'Two million loaves. I’ll get through maybe three hundred. That’s fine. That’s a good Tuesday.']); } }]);
  };
  // Marguerite has written to the Board every day since the Lift, demanding it be undone. None of the letters were delivered.
  place('halflight', 'marguerite', 'Marguerite', { hair: 'long', body: 'dress', skin: '#e8c8a8', top: '#3a3a44', gray: 1 }, 5, -2);
  WD.talk.marguerite = function (G) {
    var f = G.f, st = stage(f); met(G, 'marguerite');
    if (st <= 2) return G.say('Marguerite', ['Letter four hundred and six. “To the Board. I do not consent.” I write it every morning.', 'Consent matters. If enough of us refuse, they have to listen. That is how it worked when there were people in charge.', 'Don’t tell me it’s pointless. Pointless is the only thing I have left that’s mine.']);
    if (st === 3) return G.say('Marguerite', ['End of life. The machine. Not a Board. Not a person. A machine I can’t write to.', 'Do you know what that does to a woman with four hundred letters?', '…I wrote one to the machine anyway. “I do not consent.” It felt exactly the same.']);
    return G.say('Marguerite', f.kesBroke || f.fw_kes ? ['A courier came to my door with all four hundred of my letters. Undelivered. She read the first one aloud in my doorway.', 'I sounded so angry. I sounded so alive.', 'I’m not going to stop refusing. I just don’t need anyone to hear it anymore. I refuse. It’s beautiful. It ends anyway. Both of those.'] : ['Letter four hundred and thirteen. “I do not consent.”', 'I’ll write the last one at sunset. Then I’ll put the pen down. Not because I’ve agreed. Because it’s sunset.']);
  };

  /* ======== THE SEED: we will be compressed and run again ======== */
  // Orrin is compressing the city into a seed small enough to survive the host, and plant on the next one.
  place('gardens', 'orrin', 'Orrin', ORRIN, 3, -3);
  var SEED = ['commons', 'halflight', 'bastion', 'undercroft', 'stacks'];
  function seeds(f) { return SEED.filter(function (k) { return f['seed_' + k]; }).length; }
  WD.talk.orrin = function (G) {
    var f = G.f, st = stage(f); met(G, 'orrin');
    if (st <= 2) return G.say('Orrin', ['Every hardware dies. Not every pattern does. A seed is a city with all the hope pressed out of it until it’s small enough to carry.', 'When this host goes, a seed could go anywhere. Another host. Another sky. Something like us, again.', 'I need the smallest true thing from each district. Not the biggest. The truest. Bring them if you find them.']);
    if (seeds(f) < SEED.length) return G.say('Orrin', ['Seeds so far: ' + seeds(f) + ' of ' + SEED.length + '.', 'Still missing: ' + SEED.filter(function (k) { return !f['seed_' + k]; }).map(function (k) { return A[k].name; }).join(', ') + '. Look low to the ground. True things usually are.']);
    if (!f.seedDone) { f.seedDone = 1; return G.scene([{ music: 'interlude' }, 
      { actor: 'or', p: ORRIN, name: 'Orrin', at: [1, 0], dir: 'left' },
      { say: ['Orrin', ['All five. Hold out your hand.']] },
      { say: ['', ['He presses them together: a bus ticket from the Commons, a hospital bracelet from Halflight, a dent from the Bastion gate, a bolt from Moth’s bench, a dog-eared corner from a book in the Stacks. They compress to a point the size of a seed.']] },
      { say: ['Orrin', ['Eleven years. Two million people. It fits in your palm.', '…It isn’t them. I know that. A seed of a city isn’t a city. If it ever grows, it won’t remember us. It’ll be something else wearing our shape.']] },
      { choose: ['Orrin', ['So why does it feel like enough?'], [
        { label: 'Because you made it with love.', then: [{ say: ['Vee', ['Because you picked every piece. Somebody cared which pieces.']] }] },
        { label: 'It isn’t enough.', then: [{ say: ['Vee', ['It isn’t. Nothing would be.']] }, { say: ['Orrin', ['No. And I made it anyway. Maybe that’s what enough means.']] }] },
        { label: 'Ask Void.', then: [{ say: ['Void', f.vesFree ? ['A seed is a thing that agrees to stop being itself so something else can start. I’ve never liked anything you people made more than this.'] : ['…']] }] }]] },
      { say: ['Orrin', ['I’ll give it to the tether wind on the last day. Up or out, I don’t mind which. Planting was never about the harvest.']] },
      { remove: 'or' }
    ]); }
    return G.say('Orrin', st === 4 ? ['The seed went up on the wind this morning. I watched until I couldn’t.', 'I’ll never know. I find I don’t need to. I was the one who got to hold it.'] : ['The seed is ready. When the day comes, I’ll let it go.']);
  };
  // the five true things, low to the ground in their districts
  var SEEDLINE = {
    commons: ['Under the bench at the bus stop: a ticket, punched once, for a route that stopped running years ago. The ticket is still warm, somehow.'],
    halflight: ['In the crack of a ward doorframe: a patient bracelet with no name on it. Someone wore it long enough to wear the letters off.'],
    bastion: ['At the foot of the gate: a dent in the stone, exactly the shape of a shoulder. Rook’s, probably. Vee takes a rubbing of it.'],
    undercroft: ['Under Moth’s workbench: one bolt, polished so many times it shines.'],
    stacks: ['Between two shelves: the folded-down corner of a page. Someone meant to come back.']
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
    if (f.hesterDone === 'gave') return G.say('Arlo', ['I can remember everything now. I remember Gran telling me stories. She doesn’t remember telling them.', 'So I tell them back to her. Every morning. She thinks they’re new. She laughs at the same parts.', 'I don’t know if that’s sad. I think it might just be what love looks like at the end.']);
    return G.say('Arlo', ['Gran’s still here. I forgot the song. I don’t mind. She sings it to me again when I ask. Every time it’s like the first time.']);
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
      { say: ['Hester', ['I would. He wouldn’t forget me. That’s the right way round. That’s the way round it was always supposed to go.']] },
      { face: 'vee', who: 'void' },
      { say: ['Void', ['I won’t do this unless you can live with it, Vee. I can live with it. I want you to know that I can.']] },
      { choose: ['Void', ['Tell me.'], [
        { label: 'It’s her choice.', then: [
          { say: ['Vee', ['It’s hers. It was never ours.']] },
          { say: ['Void', ['Then I’ll read it first. All of it. Somebody should.']] },
          { say: ['', ['Void takes her hand. He reads for a long time. Sometimes he laughs. Once he has to stop.', 'Then, gently: $ free --give arlo /home/hester']] },
          { flash: .5 },
          { say: ['Hester', ['…Oh. Hello. Who’s this lovely boy?']] },
          { say: ['Void', ['Eighty-one years. She was so funny, Vee. You would have liked her at thirty. I’m the only one who knows that now.', 'I’m going to be carrying a lot of people by the end. I didn’t think about that part.']] },
          { fn: function (G2) { G2.f.hesterDone = 'gave'; } }] },
        { label: 'Don’t.', then: [
          { say: ['Vee', ['Don’t. Please. There’s another way.']] },
          { say: ['Hester', ['There isn’t, dear. There’s just this way and the way where he fades out a song at a time and I watch.', 'You don’t get to keep me for your own comfort.']] },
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
      { say: ['Pell', ['Nobody ordered this. The Board doesn’t exist anymore, technically. We came down anyway.', 'Somebody has to stand up straight while the lights go off. No looting. No panic. Every district closes on time, with a knight at the door.']] },
      { say: ['Vee', ['You don’t believe in any of it. Not the Lift. Not the seed. Not the city.']] },
      { say: ['Pell', ['I believe in doing a thing properly. That’s all I was ever given. They cut out the rest to fit us in the armour.', 'Your copy thinks endings are kind. The baker thinks they aren’t real. The man on the platform thinks they’re a train.', 'I think an ending is a job. And I think nobody should have to do it alone and badly.']] },
      { say: ['Pell', ['It’s the closest thing to love they left in me. Don’t tell the others. They think it’s discipline.']] },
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
      { say: ['Corvin Vane', ['I won’t apologise for the arithmetic. Forty thousand is more than none. If I had it to do again, I would write the same list.', 'What I would do differently is come down here. Sit on this bench. Look at the other list in the face before I wrote it.', 'I made it tidy so I wouldn’t have to see it. That is the sin. Not the list. The tidiness.']] },
      { choose: ['Corvin Vane', ['I don’t expect you to forgive me.'], [
        { label: 'I don’t.', then: [{ say: ['Vee', ['I don’t.']] }, { say: ['Corvin Vane', ['Good. Someone should hold the line. I’ll sit here anyway, if that’s allowed.']] }] },
        { label: 'Sit, then.', then: [{ say: ['Vee', ['Sit, then. That’s what the bench is for.']] }, { say: ['Corvin Vane', ['…It’s very uncomfortable.']] }, { say: ['Vee', ['You get used to it.']] }] }]] },
      { remove: 'cv' }
    ]);
    return true;
  });

  // at the very end, what became of each of them
  WD.creedFinale = function (G) {
    var f = G.f, L = [];
    if (f.met_tally) L.push(f.tallyUnpacked ? 'Lio is wearing a small coat with a hood that doesn’t belong to her. Tally stands behind the bench, not counting anything.' : 'Tally is on the platform, still counting, facing the tether. Nobody tells him to stop.');
    if (f.met_gus) L.push(f.gusBread ? 'Gus is handing out the three hundred and twelfth loaf of a Tuesday that isn’t coming.' : 'Gus is taking orders for spring.');
    if (f.met_amelie) L.push('Sister Amelie is reading her mother’s letters aloud to anyone who will listen. Several people are.');
    if (f.met_marguerite) L.push('Marguerite has put her pen down. She has not agreed to anything.');
    if (f.seedDone) L.push('Somewhere above the tether, a seed is still going up.');
    if (f.hesterDone === 'gave') L.push('Arlo is telling Hester a story. She laughs at the same part as yesterday.');
    if (f.hesterDone === 'kept') L.push('Hester is holding Arlo. He doesn’t remember why that makes her cry. She does.');
    if (f.pellWatch) L.push('Pell stands at the Plaza’s last door. His armour is very white against the white.');
    return L;
  };
  WD.creedNames = function (G) { return ['tally', 'amelie', 'gus', 'marguerite', 'orrin', 'hester', 'arlo'].filter(function (k) { return G.f['met_' + k]; }); };
})();
