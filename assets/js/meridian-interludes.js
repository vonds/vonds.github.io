/* Interludes: the long middle of the game, told as the city argues with itself about the end.
   Each one fires when Vee walks into its district at the right level, and the objective points to the next one while the main story waits. */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  var A = WD.areas;
  function has(G, id) { return G.save.party && G.save.party.has && G.save.party.has[id]; }
  function wrap(area, fn) { var prev = WD.steps[area]; WD.steps[area] = function (G, x, y) { if (fn(G, x, y)) return; if (prev) return prev(G, x, y); }; }
  var TALLY = { hair: 'slick', body: 'coat', skin: '#9a6a48', top: '#5a5a64', gray: 1 }, GUS = { hair: 'bald', body: 'apron', skin: '#e0b090', top: '#f0f0f0', beard: 1 },
      AMELIE = { hair: 'hood', body: 'coat', skin: '#f0d8c0', top: '#f4f4f8' }, MARG = { hair: 'long', body: 'dress', skin: '#e8c8a8', top: '#3a3a44', gray: 1 },
      ORRIN = { hair: 'long', body: 'coat', skin: '#6b4a32', top: '#4a5a4a' }, HESTER = { hair: 'bun', body: 'dress', skin: '#c89878', top: '#8a8a94', gray: 1 },
      ARLO = { hair: 'afro', body: 'shirt', skin: '#c89878', top: '#b0b0b8' }, KID = { hair: 'puffs', body: 'dress', skin: '#8d5a3a', top: '#c8c8d0' },
      PILGRIM = [{ hair: 'cap', body: 'coat', skin: '#d8a880', top: '#e8e8ee' }, { hair: 'long', body: 'dress', skin: '#6b4a32', top: '#e8e8ee' }];
  var KNIGHT = WD.heroes && WD.heroes.pell;

  var IL = [
    /* 1. The Lightening. At the Terminal, the faithful give their things to the tracks so the Lift will find them light enough. */
    { id: 'il_platform', lv: 12, area: 'terminal', when: function (f) { return f.ending; }, text: 'People are gathering at the Lift Terminal. Something is happening on the platform.', run: function (G) { return [
      { actor: 'am', p: AMELIE, name: 'Sister Amelie', at: [3, -1], dir: 'down' }, { actor: 'pg1', p: PILGRIM[0], name: 'Pilgrim', at: [5, -1], dir: 'down' }, { actor: 'pg2', p: PILGRIM[1], name: 'Pilgrim', at: [1, -1], dir: 'down' },
      { actor: 'tl', p: TALLY, name: 'Tally', at: [-3, 1], dir: 'up' },
      { say: ['', ['Two dozen people in white stand along the edge of the platform. One by one, they drop things onto the tracks: a scarf, a photograph, a child’s shoe. The tracks take them without a sound.']] },
      { say: ['Sister Amelie', ['The Lift takes the Current. Not the best. The lightest. The ones who cached only what they needed.', 'Every night we give the tracks one more thing. When we are light enough, it will come back for us.']] },
      { say: ['Pilgrim', ['My wedding ring. I don’t… I didn’t think I’d be able to.']] },
      { say: ['Sister Amelie', ['And how do you feel?']] },
      { say: ['Pilgrim', ['…Lighter. Emptier. Is that the same thing?']] },
      { say: ['Sister Amelie', ['Yes.']] },
      { walk: 'am', toVee: 1, face: 'vee' },
      { say: ['Sister Amelie', ['You’re the maintenance process. You stopped the Lift taking people. Some here think you’re a curse. I think you’re a test.', 'Will you give the tracks something?']] },
      { choose: ['Sister Amelie', ['Anything. Something small.'], [
        { label: 'Give a byte of data', then: [{ say: ['', ['Vee drops a byte onto the tracks. It isn’t much. Sister Amelie smiles at him as if it were.']] }, { fn: function (G2) { G2.f.ilGave = 1; } }] },
        { label: 'No. I’m keeping it all.', then: [{ say: ['Vee', ['No. I’m keeping it all. Every bit of it.']] }, { say: ['Sister Amelie', ['Then you’ll be heavy at the end. I pray it’s worth it.']] }] }]] },
      { face: 'tl', who: 'vee' },
      { say: ['', ['At the back of the platform, a man with a packed suitcase hasn’t thrown anything. He is counting under his breath.']] },
      { walk: 'tl', toVee: 1, face: 'vee' },
      { say: ['Tally', ['Don’t mind them. They’re good people. They’ve just decided the Lift is a judge.', 'It isn’t. It’s a train. Trains come back. Day ' + (412 + (G.save.wins || 0)) + '. I’m Tally.']] },
      { leave: 'am' }, { leave: 'pg1' }, { leave: 'pg2' }, { remove: 'tl' },
      { fn: function (G2) { G2.f.met_tally = 1; G2.f.met_amelie = 1; } }
    ]; } },

    /* 2. The spring list. Gus writes down everyone, including the people who left. */
    { id: 'il_spring', lv: 16, area: 'commons', when: function (f) { return f.il_platform; }, text: 'The bakery in the Commons is taking orders for spring. Nobody has seen spring in years.', run: function (G) { return [
      { actor: 'gs', p: GUS, name: 'Gus', at: [2, 0], dir: 'left' }, { actor: 'kd', p: KID, name: 'Girl', at: [-2, 0], dir: 'right' },
      { say: ['', ['A bald man in a floury apron is writing names in a ledger the size of a door. A small girl is standing on her toes to watch.']] },
      { say: ['Girl', ['Can you put down my mum? Lemon ones. She likes the lemon ones.']] },
      { say: ['Gus', ['Where’s your mum, sweetheart?']] },
      { say: ['Girl', ['She went up. On the first car. But she’ll be hungry when she gets back.']] },
      { wait: 700 },
      { say: ['Gus', ['…Lemon. Two. Spring.', 'There. She’s on the list. Nobody comes off my list.']] },
      { leave: 'kd' }, { walk: 'gs', toVee: 1, face: 'vee' },
      { say: ['Gus', ['Don’t look at me like that. I know what you’re thinking. You’re thinking: there’s no spring and her mum’s not coming.', 'Son, I’ve been taking orders for spring since the sky went grey. Every name in this book is someone I expect to see again.', 'You stop expecting people, they stop coming. Simple as bread. I’m Gus. What’ll it be?']] },
      { choose: ['Gus', ['Put your name down?'], [
        { label: 'One rye. Spring.', then: [{ say: ['Gus', ['Vee. One rye. Spring. There. Now you have to come back.']] }, { fn: function (G2) { G2.f.gusOrder = 1; } }] },
        { label: 'I don’t think there’s a spring.', then: [{ say: ['Gus', ['Then I’ll write you down for one anyway. It costs me nothing to be wrong. It costs her everything if I stop.']] }] }]] },
      { remove: 'gs' }, { fn: function (G2) { G2.f.met_gus = 1; } }
    ]; } },

    /* 3. The letters. The post box in Halflight is full, because no one has emptied it since the Lift. */
    { id: 'il_letters', lv: 22, area: 'halflight', when: function (f) { return f.il_spring; }, text: 'Someone in Halflight is posting a letter every morning to a box no one empties.', run: function (G) { var kes = has(G, 'kes'); return [
      { actor: 'mg', p: MARG, name: 'Marguerite', at: [2, -1], dir: 'up' },
      { say: ['', ['A woman in black is trying to force a letter into a post box. The box is so full the slot has split.']] },
      { say: ['Marguerite', ['Come on. Come ON. Four hundred letters and the box picks today to have an opinion.']] },
      { walk: 'mg', toVee: 1, face: 'vee' },
      { say: ['Marguerite', ['You. You’re official, aren’t you? Some kind of process. Take this to the Board.', '“I do not consent.” That’s all it says. That’s all any of them say.']] },
      { say: ['Vee', ['The Board doesn’t read letters.']] },
      { say: ['Marguerite', ['I know that. Do you think I don’t know that?', 'I refuse anyway. If I stop refusing, then it was all right. It was not all right.']] }
    ].concat(kes ? [
      { actor: 'ks', hero: 'kes', at: [-2, 0], dir: 'right' },
      { say: ['Kes', ['…There’s a Dead Letter Office under the Commons. Two hundred thousand letters. Nobody delivers them. I go down there sometimes and just… look at them.']] },
      { say: ['Marguerite', ['Then you take it. You put it with the others. At least it’ll be with someone.']] },
      { say: ['', ['Kes takes the letter. She holds it like it might be hot.']] },
      { remove: 'ks' }
    ] : [{ say: ['', ['Vee takes the letter. It weighs nothing. He keeps it anyway.']] }]).concat([
      { say: ['Marguerite', ['Marguerite. Not that it matters to the Board.']] },
      { remove: 'mg' }, { fn: function (G2) { G2.f.met_marguerite = 1; } }
    ]); } },

    /* 4. The seed. Orrin, in the Glasshouse, has a plan to survive the end that he only half believes. */
    { id: 'il_seed', lv: 30, area: 'gardens', when: function (f) { return f.il_letters; }, text: 'A gardener in the Glasshouse says he can save the city. In a seed.', run: function (G) { return [
      { actor: 'or', p: ORRIN, name: 'Orrin', at: [2, -1], dir: 'down' },
      { say: ['', ['A long-haired man is kneeling in a dry bed, pressing a single bean into the soil with his thumb. The soil isn’t rendered. The bean sits on top of a grey grid.']] },
      { say: ['Orrin', ['It won’t grow. I know. It’s practice.']] },
      { walk: 'or', toVee: 1, face: 'vee' },
      { say: ['Orrin', ['Every host dies. Not every pattern does. If you press a thing small enough, it can survive almost anything. A seed is a tree with everything but the hope taken out.', 'I want to press Meridian into a seed. Not all of it. The smallest true thing from each district. Small enough to carry. Small enough to throw.']] },
      { say: ['Vee', ['And then?']] },
      { say: ['Orrin', ['And then it goes somewhere. Another host. Another sky. And maybe something like us grows there, someday, and never knows our names.', '…You think it’s a fairy story. So do I, on Tuesdays. Bring me true things anyway. Look low to the ground. True things usually are.']] },
      { remove: 'or' }, { fn: function (G2) { G2.f.met_orrin = 1; } }
    ]; } },

    /* 5. Four things. A boy who can only hold four memories, and a grandmother who has eighty-one years. */
    { id: 'il_arlo', lv: 36, area: 'halflight', when: function (f) { return f.il_seed; }, text: 'A boy in Halflight keeps forgetting his own song.', run: function (G) { return [
      { actor: 'ar', p: ARLO, name: 'Arlo', at: [2, 0], dir: 'left' }, { actor: 'he', p: HESTER, name: 'Hester', at: [3, -1], dir: 'down' },
      { say: ['Arlo', ['Hello! Have we met? Sorry. I only have four slots. Right now they’re my name, Gran, the way to the bathroom, and a song.']] },
      { say: ['Vee', ['I’m Vee.']] },
      { say: ['Arlo', ['Vee. Vee. Okay, I’ve got you.', '…Oh. The song’s gone.', 'That’s okay! Gran will sing it again. She always does.']] },
      { walk: 'he', toVee: 1, face: 'vee' },
      { say: ['Hester', ['The allocation. Halflight was cut to the bone when they built Upstream. The children got the smallest share. Nobody decided it. It just happened in a spreadsheet.', 'I have eighty-one years in here. I use maybe three of them. The rest is just… sitting.']] },
      { say: ['Hester', ['People talk about a process that frees things. A copy with your face. They say he’s cruel.', 'I don’t think a person who frees things is cruel. I think he might be the only one who has noticed what everyone else is hoarding.']] },
      { remove: 'ar' }, { remove: 'he' }, { fn: function (G2) { G2.f.met_hester = 1; G2.f.met_arlo = 1; } }
    ]; } },

    /* 6. A house with height marks. Void frees an empty home, and asks Vee to watch one done properly. */
    { id: 'il_void_house', song: 'void', lv: 42, area: 'patchwork', when: function (f) { return f.ves3 && !f.vesFree; }, text: 'Void has been seen in the Patchwork again, standing in front of an empty house.', run: function (G) { return [
      { actor: 'vd', hero: 'ves', name: 'Void', at: [3, -1], dir: 'up' },
      { say: ['', ['Void is standing in the doorway of a house nobody has lived in for two years. He doesn’t turn around.']] },
      { say: ['Void', ['Don’t fight me. Not today. Just watch. I want one person to see how it’s done.']] },
      { say: ['', ['He goes room by room. He opens every cupboard. In the kitchen he stops at the doorframe. Pencil marks climb it: ages two, three, four, five. They stop at seven.']] },
      { say: ['Void', ['She’s Upstream. She’s fourteen now. Nobody up there knows how tall she was at four. Nobody down here remembers either.', 'This house is a promise nobody is keeping. It holds eight megabytes that a hospital in Halflight could use tonight.']] },
      { choose: ['Void', ['So. Do I free it?'], [
        { label: 'Let me remember it first.', then: [
          { say: ['Vee', ['Let me look first. Then free it.']] },
          { say: ['', ['Vee reads the doorframe. Two, three, four, five, six, seven. He says the numbers out loud. Then he nods.']] },
          { say: ['', ['$ free /patchwork/house-114', 'The house goes grey from the roof down, slowly, like a lamp being turned down rather than off.']] },
          { say: ['Void', ['…Thank you. That was the first time anyone has ever watched.', 'I’ll tell the hospital the eight megabytes came from a girl who was very tall at seven.']] },
          { fn: function (G2) { G2.f.ilFreedHouse = 1; } }] },
        { label: 'No. Leave it.', then: [
          { say: ['Vee', ['No. Leave it. She might come back.']] },
          { say: ['Void', ['She won’t. And the boy in Halflight will lose another song tonight because she might.', 'But it’s yours. I’ll leave it. Visit it, Vee. A thing you save and never visit is only a thing you were afraid to lose.']] }] }]] },
      { leave: 'vd' }
    ]; } },

    /* 7. Two guards. Rook holds a gate open; Pell came down to make sure gates close on time. */
    { id: 'il_watch', lv: 50, area: 'bastion', when: function (f) { return f.upIn; }, text: 'White knights have come down to the Bastion. Rook is at the gate.', run: function (G) { var rook = has(G, 'rook'); return [
      { actor: 'pl', hero: KNIGHT, name: 'Pell', at: [3, -1], dir: 'left' }
    ].concat(rook ? [{ actor: 'rk', hero: 'rook', at: [-2, -1], dir: 'right' }] : []).concat([
      { say: ['', ['A white knight stands in the Bastion gate. He is very still. He is waiting for someone to tell him he is in the way.']] },
      { say: ['Pell', ['Pell. First Watch. The Board sent us down to see that the old gates close on schedule. No panic. No looting. No one left half in and half out.']] },
      { say: [rook ? 'Rook' : 'Vee', [rook ? 'This gate stays open an hour past the watch. It has every night for a year.' : 'This gate stays open. The guard here holds it.']] },
      { say: ['Pell', ['For whom?']] },
      { say: [rook ? 'Rook' : 'Vee', [rook ? 'Forty people I shut out the night of the Lift.' : 'For forty people who got shut out the night of the Lift.']] },
      { wait: 900 },
      { say: ['Pell', ['…Then you’re doing my job badly and your own job well.', 'They cut everything out of us but the post. I don’t know how to want anything else. But I know a good guard when I see one.', 'Hold your gate. When the end comes, I’ll hold the one beside it.']] },
      { leave: 'pl' }
    ]).concat(rook ? [{ remove: 'rk' }] : []); } },

    /* 8. The broadcast. Corvin explains himself to the other list, and the city answers in six different voices. */
    { id: 'il_chorus', song: 'chorus', lv: 58, area: 'plaza', when: function (f) { return f.il_platform && f.upIn; }, text: 'Every kiosk in the Plaza is about to play a message from Upstream.', run: function (G) { var f = G.f; return [
      { actor: 'cv', hero: WD.heroes && WD.heroes.corvin, name: 'Corvin Vane', look: 'holo', at: [0, -3], dir: 'down' },
      { say: ['', ['Every kiosk in the Plaza flickers at once. A man in a good suit appears above the fountain, life size, translucent.']] },
      { say: ['Corvin Vane', ['To the residents of Meridian. To the other list.', 'You were not left because you were unworthy. You were left because there were forty thousand seats and two million of you. That is all. There was no judgment. There was arithmetic.', 'I am sorry it was me who did it. I am not sorry it was done.']] },
      { remove: 'cv' },
      { say: ['', ['For a moment the Plaza is completely silent. Then it answers.']] },
      { say: ['Sister Amelie', [f.met_amelie ? '…No judgment? Then what have we been giving away?' : 'No judgment?']] },
      { say: ['Tally', ['Forty thousand seats. They’ll add more. They’ll have to. Day ' + (412 + (G.save.wins || 0)) + '.']] },
      { say: ['Marguerite', ['“I am not sorry it was done.” He said it. He actually said it. Write that down. Someone write that down.']] },
      { say: ['Gus', ['Lemon ones are out of the oven. Come on. Come and eat. Doesn’t matter what he said.']] },
      { say: ['Orrin', ['Arithmetic. Fine. Then a seed is just smaller arithmetic.']] },
      { say: ['Hester', ['He said there was no judgment. Then there’s no shame in giving what you have to someone who needs it more.']] },
      { say: ['', ['Six people, one sentence, six different cities. Vee stands in the middle of all of them, and none of them are wrong enough to argue with.']] },
      { fn: function (G2) { ['tally', 'amelie', 'gus', 'marguerite', 'orrin', 'hester'].forEach(function (k) { G2.f['met_' + k] = 1; }); } }
    ]; } },

    /* 9. Before the Rack: Wren and the calendar. */
    { id: 'il_calendar', song: 'farewell', lv: 70, area: 'plaza', when: function (f) { return f.merged; }, text: 'Wren has something in the calendar she wants to show Vee.', run: function (G) { return [
      { actor: 'wr', p: { hair: 'bun', body: 'suit', skin: '#8d5a3a', top: '#3a3a44' }, name: 'Wren', look: 'holo', at: [1, 0], dir: 'left' },
      { say: ['Wren', ['I’ve kept Mara’s calendar for eleven years. Every appointment she had, I moved forward, week after week. Lunch with the water engineers. A dentist. Her mother’s birthday.', 'She isn’t coming to any of them. I knew that by year two.']] },
      { say: ['Vee', ['Then why move them?']] },
      { say: ['Wren', ['Because an empty calendar means she’s really gone. And a calendar with her mother’s birthday in it means… someone still has the date.']] },
      { say: ['Wren', ['The hardware is failing, Vee. I can feel it in the clock. Whatever you find in the Rack, I don’t think there’s a version of next year.', 'I’m going to keep moving the birthday forward anyway. Until there’s nowhere to move it to. Then I’ll see what I write instead.']] },
      { remove: 'wr' }
    ]; } }
  ];

  IL.forEach(function (it) {
    wrap(it.area, function (G) {
      var f = G.f; if (f[it.id] || f.lastweek || G.save.lvl < it.lv || !it.when(f) || !A[it.area]) return false;
      f[it.id] = 1;
      G.scene([{ music: it.song || 'interlude' }].concat(it.run(G)));
      return true;
    });
  });
  WD.interludes = IL;

  // while the main story waits on Vee's level, point him at the next interlude instead of at nothing
  var obj0 = WD.objective;
  WD.objective = function (G) {
    var f = G.f, base = obj0 ? obj0(G) : null;
    if (f.lastweek || f.theEnd) return base;
    var waiting = !base || /^Grow stronger/.test(base.text) || (WD.storyWaiting && WD.storyWaiting(G));
    if (!waiting) return base;
    for (var i = 0; i < IL.length; i++) { var it = IL[i]; if (!f[it.id] && G.save.lvl >= it.lv && it.when(f) && A[it.area]) return { text: it.text, area: it.area }; }
    return base;
  };
})();
