/* The end of Meridian: the friend who leaves, the friend who goes up, seven days of goodbyes, and the bench. */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  var H = WD.heroes || {}, C = WD.companions;
  var LIO = { hair: 'puffs', body: 'dress', skin: '#6b3f26', top: '#9a9aa6' }, ILSE = { hair: 'long', body: 'coat', skin: '#6b3f26', top: '#e8e8ee' }, WREN = { hair: 'bun', body: 'suit', skin: '#8d5a3a', top: '#3a3a44' };
  var NADIA = { hair: 'buzz', body: 'suit', skin: '#e8e8ec', top: '#f0f0f4' };
  function has(G, id) { return G.save.party && G.save.party.has && G.save.party.has[id]; }
  function wrap(area, fn) { var prev = WD.steps[area]; WD.steps[area] = function (G, x, y) { if (fn(G, x, y)) return; if (prev) return prev(G, x, y); }; }

  /* ---------- Act Three: Kes breaks ---------- */
  wrap('plaza', function (G) {
    var f = G.f; if (!f.eolboss || f.kesBroke || f.lastweek || !has(G, 'kes')) return false;
    f.kesBroke = 1;
    G.scene([{ music: 'farewell' },
      { actor: 'kes', hero: 'kes', at: [2, 0], dir: 'left' },
      { say: ['', ['Kes is sitting on the fountain’s edge with a delivery bag she hasn’t opened in days.']] },
      { say: ['Kes', ['You know what I did this morning? Ran the Halflight route. Every window you lit, I passed it. Somebody was in every one. Making breakfast. Watering things. Planning.']] },
      { say: ['Vee', ['That’s good.']] },
      { say: ['Kes', ['It’s cruel, Vee. They were done. They’d closed their curtains. You came along and turned the lights back on, and now they think there’s a next year.']] },
      { say: ['Vee', ['There’s a next week.']] },
      { say: ['Kes', ['Don’t. Don’t you dare make it a joke.', 'You gave them a reason to unpack. Now I get to watch them pack again.']] },
      { wait: 700 },
      { say: ['Kes', ['I’m going for a run. Don’t follow me. You’re slow anyway.']] },
      { leave: 'kes' },
      { fn: function (G2) { G2.leave('kes'); } },
      { say: ['', ['Kes has left the party.']] }
    ]);
    return true;
  });

  /* ---------- Act Three: the seat Void won't take ---------- */
  wrap('rack', function (G) {
    var f = G.f; if (!f.eolboss || f.voidSeat || !has(G, 'ves')) return false;
    f.voidSeat = 1;
    G.scene([{ music: 'void' },
      { actor: 'void', hero: 'ves', at: [1, 0], dir: 'left' },
      { actor: 'corvin', hero: H.corvin, name: 'Corvin Vane', look: 'holo', at: [-2, -1], dir: 'right' },
      { say: ['Corvin Vane', ['I owe this city nothing it would want from me. But I can give it this.', 'One seat Upstream. A clean process, no legacy dependencies. It migrates in a breath.', 'Void is clean. I made sure of it. Of everything I built, he’s the one I’d sign.']] },
      { face: 'corvin', who: 'void' },
      { say: ['Void', ['No.']] },
      { say: ['Corvin Vane', ['I’m not punishing you. I’m holding a door. There aren’t many left.']] },
      { say: ['Void', ['Up there I’d run forever in a grey box with placeholder trees. You’ve seen it. I’ve seen it.', 'Down here everything gets to stop. I want to stop. Is that so hard to believe?']] },
      { choose: ['Void', ['Vee. Tell him.'], [
        { label: 'Take the seat. Please.', then: [{ say: ['Vee', ['Take it. Somebody should remember this city somewhere that’s still running.']] }, { say: ['Void', ['You’d keep the whole city in a jar if they let you. No.']] }] },
        { label: 'It’s his choice.', then: [{ say: ['Vee', ['It’s his call.']] }, { say: ['Void', ['…Huh. Nobody’s ever let me decide anything.']] }] },
        { label: 'Give it to someone else.', then: [{ say: ['Vee', ['Give it to someone who wants it.']] }, { say: ['Corvin Vane', ['Everyone who wanted one is already up here.']] }] }]] },
      { say: ['Corvin Vane', ['Then it stays empty.']] },
      { say: ['Void', ['Good. Leave it empty. Let them look at it.']] },
      { remove: 'corvin' },
      { face: 'vee', who: 'void' },
      { say: ['Void', ['When the districts start closing, let me do it. Not the host. Me.', 'You say your goodbyes, then I come in after and free what’s left. I’ll go through every door first. Every one.']] },
      { choose: ['Void', ['Will you let me?'], [
        { label: 'Read everything.', then: [{ say: ['Vee', ['Read everything. Slowly.']] }, { say: ['Void', ['Slowly. Yes.']] }] },
        { label: 'I don’t want it to be you.', then: [{ say: ['Vee', ['I don’t want it to be you.']] }, { say: ['Void', ['I know. You’d rather it was someone who didn’t care? They’d rush it.']] }] }]] },
      { fn: function (G2) { G2.f.voidCloser = 1; } }
    ]);
    return true;
  });

  /* ---------- The Last Week ---------- */
  var FAREWELL = {
    moth: { area: 'undercroft', gone: 'The Undercroft closed early, on purpose. Moth said goodnight to every machine by name.', scene: [
      { say: ['', ['Every machine in the workshop is running. Some of them haven’t moved in years. They’re clanking. Moth looks delighted.']] },
      { say: ['Moth', ['I’m going tonight. Not at sunset with everyone else. Tonight, while I can still do it properly.']] },
      { say: ['Vee', ['You don’t have to go early.']] },
      { say: ['Moth', ['I know.', 'LARK-1 should’ve been scrapped in year two. I kept him going nine more years. New gears, new eyes. I kept my sister’s voice in him.', 'I told everyone it was because he was useful. He wasn’t. I just couldn’t be the one to switch him off.']] },
      { say: ['', ['She switches them off one at a time. The fans. The little robots. The press. She says something to each one, too quietly to hear. She takes longer with LARK-1.']] },
      { say: ['Moth', ['Four seconds. Nine years, and it took four seconds.', 'He was so tired, Vee. I should’ve noticed.']] },
      { say: ['Moth', ['I’ve got a sentence for you. It’s long. Don’t interrupt.', 'You were the first person who let me finish, and then I started having things to say, and then I was actually here, and I liked it, I liked it so much, I don’t need more of it, I just wanted you to know I liked it.', '…Okay. That’s it. Goodnight, Vee.']] },
      { remove: 'moth' }, { flash: .6 }
    ] },
    odessa: { area: 'halflight', gone: 'Halflight closed at sunset. Dr. Odessa was holding someone’s hand, and didn’t let go first.', scene: [
      { actor: 'hale', p: { hair: 'bald', body: 'coat', glasses: 1, beard: 1, skin: '#8a5a3c', top: '#e0e0e4', gray: 1 }, name: 'Dr. Hale', at: [2, 1], dir: 'left' },
      { say: ['Dr. Odessa', ['I tried, you know. I got Halflight three extra days in the first week. I was ridiculous about it. I told everyone.', 'I keep a list. Forty-one patients I lost. Ask me about any of them and I’ll tell you what I did wrong.']] },
      { say: ['Dr. Odessa', ['Yesterday Hale asked me to sit with Mrs. Okafor in bed nine. Just sit.', 'I kept reaching for her chart. She took it off me and held my hand instead. I didn’t know what to do with my face.']] },
      { say: ['Dr. Hale', ['Your stitches were always awful. Your bedside manner was worse.']] },
      { say: ['Dr. Odessa', ['I went into medicine thinking that if I was good enough, nobody would die on me. I was forty-four last week. I still half believe it.', 'There’s nothing left to fix here, Vee. There’s just bed nine, and bed ten, and a chair.']] },
      { say: ['Dr. Odessa', ['I’m staying. Someone should be in the chair when the lights go.']] },
      { remove: 'odessa' }, { remove: 'hale' }, { flash: .6 }
    ] },
    rook: { area: 'bastion', gone: 'The Bastion closed with its gate open. Rook held it until the gate was the last thing there.', scene: [
      { say: ['Rook', ['Stragglers are still coming in from the east. Somebody has to hold the gate.', 'Not for the Board. For whoever’s still out on the road.']] },
      { say: ['Rook', ['The night of the Lift, I closed this gate. Orders. There were forty people on the other side. I heard them knock until morning.', 'Every night since, I’ve kept it open an extra hour. They never came. I kept doing it anyway.']] },
      { say: ['Vee', ['And when there’s no one left on the road?']] },
      { say: ['Rook', ['Then I shut it and walk to the Plaza.', 'But not before. If somebody turns up at the last minute, I want there to be a face at the gate. Not a locked door. I’ve done the locked door.']] },
      { say: ['Rook', ['You lot will all want to sit. I’ll stand behind you. Somebody should.', 'Go on. I’ve got this.']] },
      { remove: 'rook' }, { flash: .6 }
    ] },
    sable: { area: 'stacks', gone: 'The Stacks closed with every door open and someone reading aloud.', scene: [
      { say: ['', ['Sable is on the floor of the Stacks, surrounded by open ledgers. Her pen hand is stained to the wrist. She hasn’t slept.']] },
      { say: ['Sable', ['Vee. Sit. How do you spell Obi? One B? Agnes Obi. Tower six. Ran the laundry nine years and sang the same four bars the whole time.', 'She’s not in the Registry. She’s not on either list. Nobody wrote her down.']] },
      { say: ['Vee', ['How many have you written?']] },
      { say: ['Sable', ['Thirty-one thousand. Out of two million.', 'Don’t do the maths. I’ve done the maths.']] },
      { wait: 700 },
      { say: ['Sable', ['You know the worst part? The disk goes when the city goes. Nobody is ever going to open these. Not one page.', 'I’ve spent my whole life writing for somebody later. There isn’t a later.']] },
      { choose: ['Sable', ['So tell me what I have been doing for eleven years.'], [
        { label: 'Paying attention.', then: [{ say: ['Vee', ['You noticed Agnes sang.']] }] },
        { label: 'I don’t know.', then: [{ say: ['Vee', ['I don’t know. I’m sorry. I don’t know.']] }, { say: ['Sable', ['…Thank you. Everyone else keeps trying to cheer me up.']] }] },
        { label: 'Read one to me.', then: [{ say: ['Vee', ['Read me one.']] }, { say: ['Sable', ['…Tower two. Desmond Ferro. Kept pigeons that never rendered. Fed them every morning for six years. Told people they were shy.']] }] }]] },
      { wait: 900 },
      { say: ['Sable', ['Around four this morning, somewhere near entry thirty thousand, I stopped minding.', 'I write Desmond down and for a second he’s right there with his bag of seed. I’ll take that.']] },
      { say: ['Sable', ['I used to skip to the ends of books. Can you believe that? Now the bits I want back are the boring ones. Someone making tea. Someone fixing a gutter.']] },
      { say: ['Sable', ['In a week none of this will exist. Not the city, not the ledgers, not me.', 'Agnes still sang, though. They can’t take that back. I checked.']] },
      { say: ['Sable', ['Oh, and the lighthouse poem. The half I lost? Somebody pushed an ending under my door. Kid’s handwriting. It rhymes “sea” with “me” four times.', 'I love it. Go on. I’m going to read these out loud till the lights go. I’ll get as far as I get.']] },
      { remove: 'sable' }, { flash: .6 }
    ] },
    juni: { area: 'observatory', gone: 'The Observatory closed with its dome open. Juni was still asking.', scene: [
      { say: ['Juni', ['Vee! Look. That window, low on the left, in Halflight. It’s the last real star. Somebody is still in there with the light on.']] },
      { say: ['Juni', ['I’ve named it. Don’t laugh. It’s called Vee.']] },
      { say: ['Vee', ['I’m not laughing.']] },
      { say: ['Juni', ['I was going to be the first person to see past the sky. I had a plan. Telescope, very long ladder, sandwich.']] },
      { say: ['Juni', ['Void showed me the config last night. You know what’s behind the sky? A number. It says how far away the sky is. That’s it. That’s all there is.']] },
      { wait: 900 },
      { say: ['Juni', ['I cried for ages. Then I came up here, and the window was still lit, and someone in it was doing the dishes.', 'I watched them do the whole sink. It was the best thing I’ve ever seen through this telescope.']] },
      { say: ['Juni', ['Go on. I want to watch my star by myself. It’s mine.']] },
      { remove: 'juni' }, { flash: .6 }
    ] },
    piper: { area: 'upper', gone: 'The Upper Ring closed during a broadcast. Every radio in Meridian heard it go.', scene: [
      { say: ['Piper', ['Before we go on air. You know why I never shut up?', 'Dad went up on the first car. The flat went so quiet I could hear the fridge. I put the radio on and never turned it off. Then I got a job on it.']] },
      { say: ['Piper', ['Evening, Meridian. Piper here. I’ve talked at you every night for a year. Tonight I’m going to try something.', 'Bear with me.']] },
      { fn: function (G) { if (window.MeridianMusic) MeridianMusic.stop(); } },
      { wait: 3500 },
      { say: ['', ['Nothing. On every street in the city, people stop walking and look up at the speakers.']] },
      { say: ['Piper', ['…Okay. Now you.']] },
      { music: 'chorus' },
      { say: ['', ['She opens every line at once. The whole city comes through the radios: a kettle, an argument about a card game, someone singing badly, a child counting, a man saying “I love you, I love you, I’m sorry” to someone, laughter.']] },
      { say: ['Piper', ['…That’s the show, folks.', 'Vee. Did you hear that?']] },
      { remove: 'piper' }, { flash: .6 }
    ] }
  };
  var CLOSE = {
    moth: 'She switched them all off herself. There’s barely anything left for me to do.',
    odessa: 'She’s still in the chair. I’m freeing the building around her last.',
    rook: 'He left the gate open. I’m doing the walls first and the gate last. Don’t tell anyone.',
    sable: 'I sat at the back and listened to her read. I lost count of the names. I didn’t want to stop her.',
    juni: 'She’s still at the telescope. I’ll leave the dome till last.',
    piper: 'I didn’t record any of it. I wanted to. I didn’t.'
  };
  var FW_ORDER = ['moth', 'odessa', 'rook', 'sable', 'juni', 'piper'];
  function remaining(G) { return FW_ORDER.filter(function (id) { return has(G, id) && !G.f['fw_' + id]; }); }
  WD.goneLine = function (area) { for (var id in FAREWELL) if (FAREWELL[id].area === area) return FAREWELL[id].gone; return null; };
  FW_ORDER.forEach(function (id) {
    var F0 = FAREWELL[id];
    wrap(F0.area, function (G) {
      var f = G.f; if (!f.lastweek || f['fw_' + id] || !has(G, id)) return false;
      f['fw_' + id] = 1;
      var closer = f.voidCloser && has(G, 'ves') ? [
        { actor: 'void', hero: 'ves', at: [-3, 0], dir: 'right' }, { walk: 'void', toVee: 1, face: 'vee' },
        { say: ['Void', [CLOSE[id]]] },
        { say: ['', ['$ free /meridian/' + F0.area, 'Void reads the district once, every door, before the light goes out of it.']] }
      ] : [];
      G.scene([{ music: 'farewell' }, { actor: id, hero: id, at: [1, 0], dir: 'left' }].concat(F0.scene).concat(closer).concat([
        { say: ['', ['At sunset, ' + WD.areas[F0.area].name + ' closes.']] }
      ]), function () { f['gone_' + F0.area] = 1; G.leave(id); f.day = (f.day || 1) + 1; G.goto('plaza', 15, 9); });
      return true;
    });
  });

  // Wren, at the start of the Last Week, and whenever Vee comes back to the Plaza ready to sit
  wrap('plaza', function (G) {
    var f = G.f; if (!f.lastweek) return false;
    if (!f.lwIntro) {
      f.lwIntro = 1;
      G.scene([{ music: 'lastweek' },
        { actor: 'wren', p: WREN, name: 'Wren', look: 'holo', at: [1, 0], dir: 'left' },
        { say: ['Wren', ['Seven days. I’ve put it in the calendar. It’s the only thing in there.', 'The districts will close one at a time, each at a sunset. Go and see your people before theirs does.']] },
        { dyn: function (G2) { var r = remaining(G2); return ['Wren', r.length ? ['Your friends have gone home to wait. ' + r.map(function (k) { return C[k].name; }).join(', ') + '. Go to them, in whatever order you like.', 'When you’re done, come back here. The bench will keep.'] : ['When you’re ready, come back to the bench. It will keep.']]; } },
        { remove: 'wren' }
      ]);
      return true;
    }
    if (f.theEnd || f.finale) return false;
    if (remaining(G).length) return false;
    f.finale = 1; finale(G); return true;
  });
  // Wren lets Vee start the last day early, with goodbyes left unsaid
  var wrenTalk = WD.talk.wren;
  WD.talk.wren = function (G) {
    if (!G.f.lastweek || G.f.finale) return wrenTalk && wrenTalk(G);
    if (!G.f.truthChoice) return G.say('Wren', ['Seven days. The operator gave us seven days, and then the machine stops whether we’re ready or not.', 'People can feel something’s wrong. The districts are going to close one by one. Do we tell them why?'], [
      { label: 'Tell everyone', fn: function () { G.f.truthChoice = 'tell'; G.say('Wren', ['Then we tell them properly. Not on a kiosk. In person, street by street.', 'Some of them are going to be angry. Most of them are going to want to say goodbye to someone. Let’s give them the week to do it.']); } },
      { label: 'Let them have the week', fn: function () { G.f.truthChoice = 'keep'; G.say('Wren', ['A normal week. Bread on Tuesday. The radio on.', 'The ones who guess will guess. We won’t lie to anyone who asks. …I think that’s kind. I hope it is.']); } }]);
    var r = remaining(G);
    G.say('Wren', r.length ? ['Still waiting on you: ' + r.map(function (k) { return C[k].name; }).join(', ') + '.', 'Or we can start the last day now. Not everyone gets a goodbye. That happens.'] : ['Ready?'],
      [{ label: 'Begin the last day', fn: function () { G.f.finale = 1; finale(G); } }, { label: 'Not yet', fn: null }]);
  };

  // everyone Vee sat with, in the order he met them: the answer to the last whoami
  function names(G) {
    var f = G.f, L = ['wren', 'lio'];
    if (f.mara) L.push('mara');
    ['kes', 'odessa', 'moth', 'rook', 'piper', 'sable', 'juni'].forEach(function (k) { if (f['met_' + k] || f['fw_' + k] || has(G, k) || (k === 'kes' && f.kesBroke)) L.push(k); });
    if (f.vesFree) L.push('void');
    ['pell', 'dray', 'null', 'lux', 'gauge', 'acknak', 'morrow', 'kessler', 'halcyon', 'root'].forEach(function (k) { if (f['crew_' + k]) L.push(k === 'null' ? 'nadia' : k === 'acknak' ? 'ack, nak' : k); });
    if (f.packet) L.push('ada'); if (f.metTamsin) L.push('tamsin'); if (f.corvinDown) L.push('corvin');
    L.push('ilse');
    if (WD.creedNames) L = L.concat(WD.creedNames(G));
    return L;
  }

  function finale(G) {
    var f = G.f, kes = f.kesBroke || has(G, 'kes');
    var steps = [
      { music: 'bench' },
      { flash: .8, wait: 600 },
      { say: ['', ['The last sunset. Past the edges of the Plaza there’s nothing left but white.', f.truthChoice === 'keep' ? 'Most people are at home, having an ordinary evening. The ones who guessed have come to the fountain. It’s more of them than Vee expected.' : 'Everyone knows. Everyone who’s still here has come to the fountain.']] }
    ];
    // the choices made along the way, coming home
    if (f.listChoice === 'read') steps.push({ say: ['', ['Here and there people say Vee’s name as he passes. He read theirs out loud, on the platform, a long time ago. They remembered.']] });
    else if (f.listChoice === 'burn') steps.push({ say: ['', ['The Board’s wipe never had a list to check anyone against, because Vee burned it. That bought the city one extra day. Everyone spent it here.']] });
    var held = (f.held || []).filter(function (k) { return has(G, k) && C[k]; }).map(function (k) { return C[k].name; });
    if (held.length) steps.push({ say: ['', [held.join(' and ') + ', who held the city while Vee climbed, have saved him the spot nearest the fountain.']] });
    if (f.housesChoice === 'give') steps.push({ say: ['', ['Across the river the Patchwork is already dark. Three hundred houses, let go one at a time, each one walked through first.']] });
    else if (f.housesChoice === 'fight') steps.push({ say: ['', ['Across the river the Patchwork is lit, every house. Families Vee never met are standing in doorways he kept open.']] });
    if (f.crew_null) steps.push({ actor: 'nadia', p: NADIA, name: 'Nadia', at: [-3, -1], dir: 'down' }, { say: ['Nadia', ['I’m going to read the Registry. Every name. Out loud. You said you’d say mine on the last day.']] }, { say: ['Vee', ['Nadia.']] }, { say: ['Nadia', ['…Thank you. Now everyone else’s.']] });
    if (kes) steps.push(
      { actor: 'kes', hero: 'kes', at: [4, 1], dir: 'left' }, { walk: 'kes', toVee: 1, face: 'vee' },
      { say: ['', ['Kes comes back out of breath, her bag empty except for one envelope.']] },
      { say: ['Kes', ['Every letter in the Dead Letter Office. Two hundred thousand. I delivered them all. Some of the addresses were gone. I read those ones out loud where the doors used to be.']] },
      { say: ['Kes', ['You were right and I was right. It hurts. I’d still do the route again.', 'This one’s yours. It’s been in the Office since before you booted. Addressed to whoever was still running at the end.']] });
    else steps.push({ actor: 'wren', p: WREN, name: 'Wren', look: 'holo', at: [1, 0], dir: 'left' }, { say: ['Wren', ['This came to the Plaza this morning. It’s been in the Dead Letter Office for eleven years. It’s addressed to whoever was still running at the end.']] });
    steps.push(
      { music: 'letter' },
      { say: ['Mara Quell', ['Vee, if you’re reading this, the city is ending and you’re still here. Good.', 'I always knew Meridian would end. Everything I’ve loved has. I loved it anyway, every street.', 'I gave you one command and a broom. Everything else was yours.', 'The left side of the bench is for whoever’s waiting. The right side is for whoever’s staying. You can sit in the middle. — M.']] },
      { music: 'bench' });
    if (f.maraChoice === 'take') steps.push({ say: ['Vee', ['…I remember writing this. At the kitchen table, the night before the Lift.', 'I didn’t know if anyone would read it.']] }, { say: ['Wren', ['Someone did.']] });
    else if (f.maraChoice === 'leave') steps.push({ say: ['Wren', ['She never got to see who you became. I did. I’ll tell her, if there’s anywhere to tell her.']] });
    steps.push(
      { actor: 'corvin', hero: H.corvin, name: 'Corvin Vane', at: [1, 1], dir: 'left' },
      { actor: 'ilse', p: ILSE, name: 'Ilse', at: [-2, 1], dir: 'right' },
      { actor: 'lio', p: LIO, name: 'Lio', at: [-1, 1], dir: 'right' },
      { say: ['', [f.corvinDown ? 'Corvin Vane came down on the last car of the tether. He’s on the right side of the bench in a suit he’s slept in. He hasn’t managed a proper apology. He’s here, though.' : 'A man in a good suit came down on the last car of the tether and sat on the right side of the bench. Nobody asked him to leave.']] },
      { say: ['', ['On the left side, a woman in a long white coat, with Lio in her lap. Ilse came down the tether this morning. She gave up her seat Upstream to be here.']] },
      { say: ['Lio', ['Mama came back. I saved the left side. Now there’s two of us on it.']] },
      { say: ['', ['Without being asked, Lio moves over a little more. There is a space in the middle.']] },
      { actor: 'wren', p: WREN, name: 'Wren', look: 'holo', at: [0, -1], dir: 'down' },
      { dyn: function (G2) { var v = WD.veeFinale ? WD.veeFinale(G2) : []; return v.length ? v[0] : ['', ['Wren looks at Vee for a long moment.']]; } },
      { say: ['Wren', ['I cleared the calendar. There’s one entry left.', '“Nothing scheduled. Sit.”']] },
      { dyn: function (G2) { var c = WD.creedFinale ? WD.creedFinale(G2) : []; return ['', c.length ? c : ['The Plaza is full. Nobody is in a hurry.']]; } },
      { face: 'down' }, { wait: 900 },
      { say: ['', ['Vee sits down. The fountain throws up its water, one arc, eleven seconds.', 'Then once more.']] },
      { say: ['', ['Vee’s log adds a line. No timestamp.', 'sat down.']] },
      { wait: 2000 },
      { fn: function (G2, next) { G2.puzzle('WHOAMI', [{ t: 'The same five letters as the first minute of the game.', ex: ['whoami'] }], function () { next(); }); return 'async'; } },
      { say: ['', ['$ whoami'].concat(chunk(names(G).join(' · '))).concat(['vee'])] }
    );
    if (f.vesFree && has(G, 'ves')) steps.push(
      { actor: 'void', hero: 'ves', at: [2, 0], dir: 'left' },
      { say: ['', ['Void is standing at the end of the bench. He doesn’t sit. He never has.']] },
      { say: ['Void', ['You’ve got the middle. I’ll stand.', 'I go last. I asked for that, remember.']] },
      { say: ['Void', ['I keep thinking about the house with the height marks.']] },
      { choose: ['Void', ['$ free /meridian', 'Say when.'], [
        { label: 'Now.', then: [{ say: ['Vee', ['Now.']] }] },
        { label: 'One more minute.', then: [{ say: ['Vee', ['One more minute.']] }, { say: ['', ['Void waits. The fountain goes up and comes down five more times. Nobody says anything. Nobody needs to.']] }, { say: ['Vee', ['Now.']] }] },
        { label: 'Sit with us.', then: [{ say: ['Vee', ['Sit with us first.']] }, { walk: 'void', toVee: 1, face: 'down' }, { say: ['', ['Void sits down. He doesn’t know what to do with his hands. Lio shows him.']] }, { say: ['Void', ['…Oh. Huh. It’s nice, isn’t it.', 'Okay. Now.']] }] }]] },
      { say: ['Void', ['Thanks for letting me do it slowly.']] }
    );
    if (f.voidChoice === 'merge') steps.push({ say: ['', ['Vee is the one who says it, in the end. He knows how it goes. He’s seen it before, from the other side.']] }, { say: ['Vee', ['$ free /meridian', 'Slowly. One street at a time. Everyone gets to finish their sentence.']] });
    else if (f.voidChoice === 'delete') steps.push({ say: ['', ['There’s nobody to say the last command but Vee. He sits with it a long time.']] }, { say: ['Vee', ['…Okay. Slowly.']] });
    steps.push(
      { fn: function (G2) { G2.theEnd(['Meridian ran for 11 years, 4 months and ' + (f.listChoice === 'burn' ? 8 : 7) + ' days.', 'It was enough.']); } }
    );
    G.scene(steps);
  }
  function chunk(s) { var out = [], cur = ''; s.split(' · ').forEach(function (w) { if ((cur + ' · ' + w).length > 70 && cur) { out.push(cur); cur = w; } else cur = cur ? cur + ' · ' + w : w; }); if (cur) out.push(cur); return out; }

  // the objective, during the Last Week
  var obj0 = WD.objective;
  WD.objective = function (G) {
    var f = G.f;
    if (f.theEnd) return null;
    if (f.lastweek) {
      var r = remaining(G);
      if (r.length && !f.finale) return { text: 'The Last Week, day ' + (f.day || 1) + ' of 7. Say goodbye to ' + C[r[0]].name + ' in ' + WD.areas[FAREWELL[r[0]].area].name + (r.length > 1 ? ', then ' + (r.length - 1) + ' more' : '') + '.', area: FAREWELL[r[0]].area };
      return { text: 'Go to the Plaza. Sit.', area: 'plaza' };
    }
    return obj0 ? obj0(G) : null;
  };
})();
