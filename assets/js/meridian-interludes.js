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
      { say: ['', ['Two dozen people in white are lined up along the platform edge. One at a time they drop something onto the tracks. A scarf. A photo. A child’s shoe.']] },
      { say: ['Sister Amelie', ['The Lift doesn’t take the best people. It takes the lightest. The ones who don’t hold on.', 'Every night we give up one more thing. When we’re light enough, it’ll come back for us.']] },
      { say: ['Pilgrim', ['My wedding ring. I don’t… I didn’t think I’d be able to.']] },
      { say: ['Sister Amelie', ['And how do you feel?']] },
      { say: ['Pilgrim', ['…Lighter. Emptier. Is that the same thing?']] },
      { say: ['Sister Amelie', ['Yes.']] },
      { walk: 'am', toVee: 1, face: 'vee' },
      { say: ['Sister Amelie', ['You’re the maintenance process. Some of us think you’re the reason the Lift stopped coming. I’m not sure yet.', 'Will you give the tracks something?']] },
      { choose: ['Sister Amelie', ['Anything. Something small.'], [
        { label: 'Give a byte of data', then: [{ say: ['', ['Vee drops a single byte onto the tracks. Sister Amelie thanks him like it was a gold ring.']] }, { fn: function (G2) { G2.f.ilGave = 1; } }] },
        { label: 'No. I’m keeping it all.', then: [{ say: ['Vee', ['No. I’m keeping it all. Every bit of it.']] }, { say: ['Sister Amelie', ['Then I hope it’s worth carrying.']] }] }]] },
      { face: 'tl', who: 'vee' },
      { say: ['', ['At the back, a man with a packed suitcase hasn’t thrown anything in. He’s counting under his breath.']] },
      { walk: 'tl', toVee: 1, face: 'vee' },
      { say: ['Tally', ['Don’t mind them. Good people. They think the Lift is picky.', 'It’s a train. Trains come back. Day ' + (412 + (G.save.wins || 0)) + '. I’m Tally.']] },
      { leave: 'am' }, { leave: 'pg1' }, { leave: 'pg2' }, { remove: 'tl' },
      { fn: function (G2) { G2.f.met_tally = 1; G2.f.met_amelie = 1; } }
    ]; } },

    /* 2. The spring list. Gus writes down everyone, including the people who left. */
    { id: 'il_spring', lv: 16, area: 'commons', when: function (f) { return f.il_platform; }, text: 'The bakery in the Commons is taking orders for spring. Nobody has seen spring in years.', run: function (G) { return [
      { actor: 'gs', p: GUS, name: 'Gus', at: [2, 0], dir: 'left' }, { actor: 'kd', p: KID, name: 'Girl', at: [-2, 0], dir: 'right' },
      { say: ['', ['A bald man in a floury apron is writing in an enormous ledger. A little girl is up on her toes, watching.']] },
      { say: ['Girl', ['Can you put down my mum? Lemon ones. She likes the lemon ones.']] },
      { say: ['Gus', ['Where’s your mum, sweetheart?']] },
      { say: ['Girl', ['She went up. On the first car. But she’ll be hungry when she gets back.']] },
      { wait: 700 },
      { say: ['Gus', ['…Lemon. Two. Spring.', 'There. She’s down. Two lemon.']] },
      { leave: 'kd' }, { walk: 'gs', toVee: 1, face: 'vee' },
      { say: ['Gus', ['Don’t give me that look. I know. No spring, and no mum.', 'I’ve been writing people down for spring since the sky went grey. Every name in here, I’m expecting.', 'Somebody’s got to. I’m Gus. What can I get you?']] },
      { choose: ['Gus', ['Put your name down?'], [
        { label: 'One rye. Spring.', then: [{ say: ['Gus', ['Vee. One rye. Spring. There. Now you have to come back.']] }, { fn: function (G2) { G2.f.gusOrder = 1; } }] },
        { label: 'I don’t think there’s a spring.', then: [{ say: ['Gus', ['I’ll put you down anyway. If I’m wrong, I’m out a loaf.']] }] }]] },
      { remove: 'gs' }, { fn: function (G2) { G2.f.met_gus = 1; } }
    ]; } },

    /* 3. The letters. The post box in Halflight is full, because no one has emptied it since the Lift. */
    { id: 'il_letters', lv: 22, area: 'halflight', when: function (f) { return f.il_spring; }, text: 'Someone in Halflight is posting a letter every morning to a box no one empties.', run: function (G) { var kes = has(G, 'kes'); return [
      { actor: 'mg', p: MARG, name: 'Marguerite', at: [2, -1], dir: 'up' },
      { say: ['', ['A woman in black is trying to force a letter into a post box. The box is so full the slot has split.']] },
      { say: ['Marguerite', ['Come on. Come ON. Four hundred letters and today it decides it’s full.']] },
      { walk: 'mg', toVee: 1, face: 'vee' },
      { say: ['Marguerite', ['You. You’re official, aren’t you? Some kind of process. Take this to the Board.', '“I do not consent.” That’s all it says. That’s all any of them say.']] },
      { say: ['Vee', ['The Board doesn’t read letters.']] },
      { say: ['Marguerite', ['I know that. Do you think I don’t know that?', 'I’m still sending it. If I stop, it’s like saying it was fine. It wasn’t fine.']] }
    ].concat(kes ? [
      { actor: 'ks', hero: 'kes', at: [-2, 0], dir: 'right' },
      { say: ['Kes', ['…There’s a Dead Letter Office under the Commons. Two hundred thousand letters. Nobody delivers them. I go down there sometimes and just… look at them.']] },
      { say: ['Marguerite', ['Then you take it. Put it with the others.']] },
      { say: ['', ['Kes takes the letter carefully, by the corner.']] },
      { remove: 'ks' }
    ] : [{ say: ['', ['Vee takes the letter and puts it in his pocket.']] }]).concat([
      { say: ['Marguerite', ['Marguerite. Not that it matters to the Board.']] },
      { remove: 'mg' }, { fn: function (G2) { G2.f.met_marguerite = 1; } }
    ]); } },

    /* 4. The seed. Orrin, in the Glasshouse, has a plan to survive the end that he only half believes. */
    { id: 'il_seed', lv: 30, area: 'gardens', when: function (f) { return f.il_letters; }, text: 'A gardener in the Glasshouse says he can save the city. In a seed.', run: function (G) { return [
      { actor: 'or', p: ORRIN, name: 'Orrin', at: [2, -1], dir: 'down' },
      { say: ['', ['A long-haired man is kneeling in a dry bed, pushing a bean into the soil with his thumb. The soil isn’t rendered. The bean just sits on a grey grid.']] },
      { say: ['Orrin', ['It won’t grow. I know. It’s practice.']] },
      { walk: 'or', toVee: 1, face: 'vee' },
      { say: ['Orrin', ['This host is dying. Fine. But if you squash something small enough, it can survive almost anything.', 'I want to make a seed out of Meridian. One small real thing from each district. Something you could throw.']] },
      { say: ['Vee', ['And then?']] },
      { say: ['Orrin', ['Then it goes wherever it goes. Maybe it lands on another machine and something grows. It won’t be us. That’s fine.', '…You think it’s a fairy story. So do I, on Tuesdays. Bring me true things anyway. Look low to the ground. True things usually are.']] },
      { remove: 'or' }, { fn: function (G2) { G2.f.met_orrin = 1; } }
    ]; } },

    /* 5. Four things. A boy who can only hold four memories, and a grandmother who has eighty-one years. */
    { id: 'il_arlo', lv: 36, area: 'halflight', when: function (f) { return f.il_seed; }, text: 'A boy in Halflight keeps forgetting his own song.', run: function (G) { return [
      { actor: 'ar', p: ARLO, name: 'Arlo', at: [2, 0], dir: 'left' }, { actor: 'he', p: HESTER, name: 'Hester', at: [3, -1], dir: 'down' },
      { say: ['Arlo', ['Hello! Have we met? Sorry. I only have four slots. Right now they’re my name, Gran, the way to the bathroom, and a song.']] },
      { say: ['Vee', ['I’m Vee.']] },
      { say: ['Arlo', ['Vee. Vee. Okay, I’ve got you.', '…Oh. The song’s gone.', 'That’s okay! Gran will sing it again. She always does.']] },
      { walk: 'he', toVee: 1, face: 'vee' },
      { say: ['Hester', ['Halflight lost most of its memory when they built Upstream. The kids got the least. Nobody chose that. It just fell out of the numbers.', 'I have eighty-one years in here. I use maybe three of them. The rest is just… sitting.']] },
      { say: ['Hester', ['People talk about a process that frees things. A copy with your face. They say he’s cruel.', 'I don’t know. Maybe he’s just the only one who’s noticed how much we’re all sitting on.']] },
      { remove: 'ar' }, { remove: 'he' }, { fn: function (G2) { G2.f.met_hester = 1; G2.f.met_arlo = 1; } }
    ]; } },

    /* 6. A house with height marks. Void frees an empty home, and asks Vee to watch one done properly. */
    { id: 'il_void_house', song: 'void', lv: 42, area: 'patchwork', when: function (f) { return f.ves3 && !f.vesFree; }, text: 'Void has been seen in the Patchwork again, standing in front of an empty house.', run: function (G) { return [
      { actor: 'vd', hero: 'ves', name: 'Void', at: [3, -1], dir: 'up' },
      { say: ['', ['Void is standing in the doorway of a house nobody has lived in for two years. He doesn’t turn around.']] },
      { say: ['Void', ['Not today. No fighting. Just watch me do one.']] },
      { say: ['', ['He goes through every room and opens every cupboard. In the kitchen he stops at the doorframe. Pencil marks, ages two to seven. Then nothing.']] },
      { say: ['Void', ['She’s fourteen now, Upstream. Nobody up there knows how tall she was at four.', 'This house is eight megabytes. The hospital in Halflight could use eight megabytes tonight.']] },
      { choose: ['Void', ['So. Do I free it?'], [
        { label: 'Let me remember it first.', then: [
          { say: ['Vee', ['Let me look first. Then free it.']] },
          { say: ['', ['Vee reads the marks out loud. Two, three, four, five, six, seven. Then he nods.']] },
          { say: ['', ['$ free /patchwork/house-114', 'The house goes grey from the roof down, slowly.']] },
          { say: ['Void', ['…Thank you. That was the first time anyone has ever watched.', 'I’ll tell the hospital it came from a girl who was very tall for seven.']] },
          { fn: function (G2) { G2.f.ilFreedHouse = 1; } }] },
        { label: 'No. Leave it.', then: [
          { say: ['Vee', ['No. Leave it. She might come back.']] },
          { say: ['Void', ['She won’t. And there’s a boy in Halflight who’ll lose another song tonight.', 'Fine. It’s yours. But come and visit it, at least. Otherwise what was the point.']] }] }]] },
      { leave: 'vd' }
    ]; } },

    /* 7. Two guards. Rook holds a gate open; Pell came down to make sure gates close on time. */
    { id: 'il_watch', lv: 50, area: 'bastion', when: function (f) { return f.upIn; }, text: 'White knights have come down to the Bastion. Rook is at the gate.', run: function (G) { var rook = has(G, 'rook'); return [
      { actor: 'pl', hero: KNIGHT, name: 'Pell', at: [3, -1], dir: 'left' }
    ].concat(rook ? [{ actor: 'rk', hero: 'rook', at: [-2, -1], dir: 'right' }] : []).concat([
      { say: ['', ['A white knight is standing in the Bastion gate, completely still.']] },
      { say: ['Pell', ['Pell. First Watch. We’re here to make sure the gates close on schedule.']] },
      { say: [rook ? 'Rook' : 'Vee', [rook ? 'This gate stays open an hour past the watch. It has every night for a year.' : 'This gate stays open. The guard here holds it.']] },
      { say: ['Pell', ['For whom?']] },
      { say: [rook ? 'Rook' : 'Vee', [rook ? 'Forty people I shut out the night of the Lift.' : 'For forty people who got shut out the night of the Lift.']] },
      { wait: 900 },
      { say: ['Pell', ['…Then you’re bad at my job and good at yours.', 'They didn’t leave much in us besides the post. But I know a good guard when I see one.', 'Keep your gate. When it’s time, I’ll take the one next to it.']] },
      { leave: 'pl' }
    ]).concat(rook ? [{ remove: 'rk' }] : []); } },

    /* 8. The broadcast. Corvin explains himself to the other list, and the city answers in six different voices. */
    { id: 'il_chorus', song: 'chorus', lv: 58, area: 'plaza', when: function (f) { return f.il_platform && f.upIn; }, text: 'Every kiosk in the Plaza is about to play a message from Upstream.', run: function (G) { var f = G.f; return [
      { actor: 'cv', hero: WD.heroes && WD.heroes.corvin, name: 'Corvin Vane', look: 'holo', at: [0, -3], dir: 'down' },
      { say: ['', ['Every kiosk in the Plaza flickers on at once. A man in a good suit appears over the fountain.']] },
      { say: ['Corvin Vane', ['To the residents of Meridian. To the other list.', 'You weren’t left behind because you were unworthy. There were forty thousand seats and two million of you.', 'I’m sorry it was me. I’m not sorry I did it.']] },
      { remove: 'cv' },
      { say: ['', ['For a second nobody in the Plaza says anything. Then everybody does.']] },
      { say: ['Sister Amelie', [f.met_amelie ? '…No judgment? Then what have we been giving away?' : 'No judgment?']] },
      { say: ['Tally', ['Forty thousand seats. They’ll add more. They’ll have to. Day ' + (412 + (G.save.wins || 0)) + '.']] },
      { say: ['Marguerite', ['“I am not sorry it was done.” He said it. He actually said it. Write that down. Someone write that down.']] },
      { say: ['Gus', ['Lemon ones are out. Come and eat. Ignore him.']] },
      { say: ['Orrin', ['Numbers. Fine. A seed’s a smaller number.']] },
      { say: ['Hester', ['So nobody was judged. Then nobody should be ashamed to give what they’ve got to someone who needs it.']] },
      { say: ['', ['Everyone heard the same message. Nobody heard the same thing. Vee stands in the middle of it and doesn’t know who to argue with.']] },
      { fn: function (G2) { ['tally', 'amelie', 'gus', 'marguerite', 'orrin', 'hester'].forEach(function (k) { G2.f['met_' + k] = 1; }); } }
    ]; } },

    /* 9. Before the Rack: Wren and the calendar. */
    { id: 'il_calendar', song: 'farewell', lv: 70, area: 'plaza', when: function (f) { return f.merged; }, text: 'Wren has something in the calendar she wants to show Vee.', run: function (G) { return [
      { actor: 'wr', p: { hair: 'bun', body: 'suit', skin: '#8d5a3a', top: '#3a3a44' }, name: 'Wren', look: 'holo', at: [1, 0], dir: 'left' },
      { say: ['Wren', ['I’ve kept Mara’s calendar for eleven years. Every appointment she had, I moved forward, week after week. Lunch with the water engineers. A dentist. Her mother’s birthday.', 'She isn’t coming to any of them. I knew that by year two.']] },
      { say: ['Vee', ['Then why move them?']] },
      { say: ['Wren', ['If I delete them she’s really gone. If her mum’s birthday is still in there, somebody’s still got the date.']] },
      { say: ['Wren', ['The hardware’s failing, Vee. I can feel the clock drifting. I don’t think we get a next year.', 'I’ll keep moving the birthday anyway. Till there’s nowhere to move it to.']] },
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
