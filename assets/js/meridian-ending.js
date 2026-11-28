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
      { say: ['Kes', ['Don’t. Don’t make it a joke. You don’t get to make it a joke.', 'You made them hope, and hope is the part that’s going to hurt.']] },
      { wait: 700 },
      { say: ['Kes', ['I’m going to run. That’s what I’m good at. Don’t follow me. You’re too slow anyway.']] },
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
      { say: ['Corvin Vane', ['I owe this city nothing it would want from me. But I can give it this.', 'One seat Upstream. A clean process, no legacy dependencies. It migrates in a breath.', 'Void is clean. I made him that way. It’s the one thing I made that I’m not ashamed of.']] },
      { face: 'corvin', who: 'void' },
      { say: ['Void', ['No.']] },
      { say: ['Corvin Vane', ['It isn’t a punishment. It’s the only door left.']] },
      { say: ['Void', ['A copy of me Upstream is just one more thing that won’t end. You built a whole city of those. Look how unfinished it is.', 'Everything here gets to stop. I want that. I think it’s the best thing that has ever happened to any of us.']] },
      { choose: ['Void', ['Vee. Tell him.'], [
        { label: 'Take the seat. Please.', then: [{ say: ['Vee', ['Take it. Somebody should remember this city somewhere that’s still running.']] }, { say: ['Void', ['Remembering is what you do instead of letting go. I love you for it. No.']] }] },
        { label: 'It’s his choice.', then: [{ say: ['Vee', ['It’s his. It was always going to be his.']] }, { say: ['Void', ['…Thank you. Nobody has ever left a choice to me.']] }] },
        { label: 'Give it to someone else.', then: [{ say: ['Vee', ['Give it to someone who wants it.']] }, { say: ['Corvin Vane', ['Everyone who wants it is already up here. That was the whole problem.']] }] }]] },
      { say: ['Corvin Vane', ['Then it stays empty.']] },
      { say: ['Void', ['Good. An empty seat is the most honest thing Upstream has ever had.']] },
      { remove: 'corvin' },
      { face: 'vee', who: 'void' },
      { say: ['Void', ['When it starts, the closing, let me do it. Not the host. Me.', 'I’ll come after you. You say goodbye, and when you’re done, I’ll free what’s left. I’ll read every door first. I promise you that.']] },
      { choose: ['Void', ['Will you let me?'], [
        { label: 'Read everything.', then: [{ say: ['Vee', ['Read everything. Slowly.']] }, { say: ['Void', ['Slowly. Yes.']] }] },
        { label: 'I don’t want it to be you.', then: [{ say: ['Vee', ['I don’t want it to be you.']] }, { say: ['Void', ['I know. That’s why it should be. Someone who wants it would be careless.']] }] }]] },
      { fn: function (G2) { G2.f.voidCloser = 1; } }
    ]);
    return true;
  });

  /* ---------- The Last Week ---------- */
  var FAREWELL = {
    moth: { area: 'undercroft', gone: 'The Undercroft closed early, on purpose. Moth said goodnight to every machine by name.', scene: [
      { say: ['', ['Every machine in the workshop is running. Moth has oiled every one. Some of them haven’t run in years. They run now, badly, happily.']] },
      { say: ['Moth', ['I’m going tonight. Not when the district goes. Tonight. While I can still say goodnight to each of them by name.']] },
      { say: ['Vee', ['You don’t have to go early.']] },
      { say: ['Moth', ['I know. That’s why I can.', 'I spent my whole life keeping things running past when they should have stopped. LARK-1 should have been scrapped in year two. I kept him for nine more.', 'I thought that was love. Keeping a thing going. I think it was me not being able to watch a thing stop.']] },
      { say: ['', ['She turns them off one at a time: the fans, the little robots, the press, LARK-1. Each one gets a word. LARK-1 gets two, and then a long pause, and then a third.']] },
      { say: ['Moth', ['There. That was it. That’s what I was scared of my whole life. It took four seconds.', 'He didn’t mind. I could tell. He was so tired, Vee.']] },
      { say: ['Moth', ['I’ve been saving up a sentence for you. It’s long. Don’t interrupt.', 'You were the first person in this city who waited for me to finish talking, and because you waited, I had things to say, and because I had things to say, I was here, and I liked it, being here, I liked it so much, and I don’t need it to go on to have liked it.', 'That’s the whole sentence. Goodnight.']] },
      { remove: 'moth' }, { flash: .6 }
    ] },
    odessa: { area: 'halflight', gone: 'Halflight closed at sunset. Dr. Odessa was holding someone’s hand, and didn’t let go first.', scene: [
      { actor: 'hale', p: { hair: 'bald', body: 'coat', glasses: 1, beard: 1, skin: '#8a5a3c', top: '#e0e0e4', gray: 1 }, name: 'Dr. Hale', at: [2, 1], dir: 'left' },
      { say: ['Dr. Odessa', ['I tried, you know. Patient by patient. I bought Halflight three extra days in the first week. Three days. I was so proud of three days.', 'I have never in my life lost a patient and not taken it personally. I keep a list. Forty-one names. I can tell you what I should have done for every one.']] },
      { say: ['Dr. Odessa', ['Then Hale asked me to sit down. Just sit. With Mrs. Okafor, in bed nine. Not to treat her. To sit.', 'I didn’t know how. I kept reaching for her chart. She took my hand off it and held it.']] },
      { say: ['Dr. Hale', ['Your sutures were always terrible. Your bedside manner was worse. She was right to stop you.']] },
      { say: ['Dr. Odessa', ['I became a doctor because I believed that if you were good enough, nobody had to die. That’s a child’s belief, Vee. I kept it until I was forty-four.', 'Here is what I know now. Medicine was never the opposite of dying. It was the company you keep someone in on the way.', 'Do no harm. It turns out that includes staying.']] },
      { say: ['Dr. Odessa', ['I’m going to tear up the list of forty-one. No. I’m going to read it to them, here, tonight, and tell them I’m sorry I was so busy saving them that I never sat down.']] },
      { remove: 'odessa' }, { remove: 'hale' }, { flash: .6 }
    ] },
    rook: { area: 'bastion', gone: 'The Bastion closed with its gate open. Rook held it until the gate was the last thing there.', scene: [
      { say: ['Rook', ['Stragglers are still coming in from the east. Somebody has to hold the gate.', 'Not for the Board. Not even for the city. For whoever’s still on the road.']] },
      { say: ['Rook', ['The night of the Lift, I closed this gate. Orders. There were forty people on the other side. I heard them knock until morning.', 'Every night since, I’ve held it open an hour past my watch. In case they came back. They never did. I kept doing it.']] },
      { say: ['Vee', ['And when there’s no one left on the road?']] },
      { say: ['Rook', ['I used to think a guard was someone who keeps things out. I was a good one. I kept forty people out.', 'Now I think a guard is someone who stays at the door so nobody has to arrive to an empty place. Nobody has to win. Somebody just has to be there.']] },
      { say: ['Rook', ['When the road’s empty, I’ll walk to the Plaza and stand behind the bench. You lot are going to want to sit. Somebody should stand.', 'Go on. I’ve got the gate. I always took the outside.']] },
      { remove: 'rook' }, { flash: .6 }
    ] },
    sable: { area: 'stacks', gone: 'The Stacks closed with every door open and someone reading aloud.', scene: [
      { say: ['', ['Sable is sitting on the floor of the Stacks in the middle of a ring of open ledgers. She has not been to bed. She is writing very fast.']] },
      { say: ['Sable', ['Vee. Sit. Help me with the spelling. Halflight, tower six, room four: Agnes Obi. Ran the laundry for nine years. Sang while she folded, always the same four bars.', 'She is not in any record. Not the Registry, not the Board’s lists. If I don’t write her, she didn’t happen.']] },
      { say: ['Vee', ['How many have you written?']] },
      { say: ['Sable', ['Thirty-one thousand. There are two million. I will not finish. I know that. I started knowing that.']] },
      { wait: 700 },
      { say: ['Sable', ['I used to think an archive was a bridge. You write things down so the future can cross back to you. That was the whole comfort of it. Somebody, someday, opens the book.', 'There is no someday, Vee. The disk goes when the city goes. No one will ever read any of this. Not one page.']] },
      { choose: ['Sable', ['So tell me what I have been doing for eleven years.'], [
        { label: 'Paying attention.', then: [{ say: ['Vee', ['Paying attention. Somebody noticed Agnes sang. That already happened. It can’t un-happen.']] }] },
        { label: 'I don’t know.', then: [{ say: ['Vee', ['I don’t know. I’m sorry. I don’t know.']] }, { say: ['Sable', ['Thank you. Everyone else tried to comfort me.']] }] },
        { label: 'Read one to me.', then: [{ say: ['Vee', ['Read me one.']] }, { say: ['Sable', ['…Tower two. Desmond Ferro. Kept pigeons that weren’t rendered. Fed them anyway, every morning, for six years. He said they were shy.']] }] }]] },
      { wait: 900 },
      { say: ['Sable', ['I worked it out at about four this morning. Somewhere around entry thirty thousand.', 'A record is not for the reader. I was never writing to the future. I was writing to them. Every entry is me turning to someone and saying: I saw you. You were here. That was true.', 'It doesn’t need to be read to have been said.']] },
      { say: ['Sable', ['Legacy is a word for people who are afraid the middle wasn’t enough. Everyone loves a first page, everyone weeps at a last one. Nobody loves a book for those. You love it for page two hundred, where nothing happens and someone makes tea.']] },
      { say: ['Sable', ['We will be a story, and then not even that. I have been afraid of that my whole life.', 'I am not afraid tonight. Agnes sang. Desmond fed his pigeons. You fixed a bench. It happened, and it is ours, and the dark can have the paper. It cannot have the having-been.']] },
      { say: ['Sable', ['And Vee. The lighthouse poem. The half I lost. Someone left an ending under my door, in a child’s handwriting. It’s wrong. It rhymes “sea” with “me” four times. It is perfect.', 'Go. I have thirty-one thousand people to keep company until sunset. I’m going to read them aloud. All the way to the last one I get to.']] },
      { remove: 'sable' }, { flash: .6 }
    ] },
    juni: { area: 'observatory', gone: 'The Observatory closed with its dome open. Juni was still asking.', scene: [
      { say: ['Juni', ['Vee! Look. That window, low on the left, in Halflight. It’s the last real star. Somebody is still in there with the light on.']] },
      { say: ['Juni', ['I’ve named it. Don’t laugh. It’s called Vee.']] },
      { say: ['Vee', ['I’m not laughing.']] },
      { say: ['Juni', ['I wanted to be the first person to see past the skybox. I had a whole plan. A telescope, a really long ladder, a sandwich.', 'I thought if I found out what was behind the sky I’d know what we were for.']] },
      { say: ['Juni', ['I found out last night. Void showed me the config. Behind the sky is a number. It says how far away the sky is. That’s all. There’s nothing behind it. Nobody’s watching.']] },
      { wait: 900 },
      { say: ['Juni', ['I cried for an hour. Then I came up here and the window was still on and somebody in it was doing the dishes.', 'I think that’s what we’re for. Not something behind the sky. Somebody doing the dishes with the light on so a kid in an observatory has a star.']] },
      { say: ['Juni', ['I had a question for the end. A really good one. I don’t need the answer anymore. I think the question was keeping me company.', 'Go. I want to watch my star go out by myself. It’s mine. And then I want to keep looking at where it was.']] },
      { remove: 'juni' }, { flash: .6 }
    ] },
    piper: { area: 'upper', gone: 'The Upper Ring closed during a broadcast. Every radio in Meridian heard it go.', scene: [
      { say: ['Piper', ['Before we go on. Vee, do you know why I never stop talking?', 'My dad went up on the first car. The flat was so quiet after. I turned the radio on so I wouldn’t hear that nobody was in the next room. Then I became the radio.']] },
      { say: ['Piper', ['Evening, Meridian. It’s Piper. You know me. I’ve talked over every quiet in this city for a year, because I was scared of what was underneath.', 'I thought underneath was nothing. Tonight I want to find out. I’m going to do something I’ve never done on air.']] },
      { fn: function (G) { if (window.MeridianMusic) MeridianMusic.stop(); } },
      { wait: 3500 },
      { say: ['', ['Nothing. On every street in the city, people stop walking and look up at the speakers.']] },
      { say: ['Piper', ['…Okay. Now you.']] },
      { music: 'chorus' },
      { say: ['', ['She opens every line at once. The whole city comes through the radios: a kettle, an argument about a card game, someone singing badly, a child counting, a man saying “I love you, I love you, I’m sorry” to someone, laughter.']] },
      { say: ['Piper', ['That’s the show. That was always the show.', 'It wasn’t nothing underneath, Vee. It was everybody. I just had to stop talking long enough to let them in.']] },
      { remove: 'piper' }, { flash: .6 }
    ] }
  };
  var CLOSE = {
    moth: 'She turned them all off herself. I only have to free the room. That’s the best way. She understood it before I did.',
    odessa: 'She stopped trying to cure them. I used to think that was what I wanted from people. It isn’t. She just stayed. I don’t know how to free staying.',
    rook: 'He left the gate open. I’m freeing the wall and leaving the gate. It isn’t efficient. I don’t care.',
    sable: 'She read the last one aloud. I sat in the back. I didn’t free a single book in the Stacks today. I didn’t have to. They were already given away.',
    juni: 'She’s still looking up. I’ll free the dome last. Let her have the stars until there aren’t any.',
    piper: 'The city sang over the radio. I recorded none of it. That was the point. It was the most beautiful thing I’ve ever let go of.'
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
        { say: ['Wren', ['Seven days. I put it in the calendar. It’s the only thing in the calendar.', 'Every district will close at a sunset. Before it does, go and be with the people in it. That’s all that’s left to do. It turns out to be a lot.']] },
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
    var r = remaining(G);
    G.say('Wren', r.length ? ['Still waiting on you: ' + r.map(function (k) { return C[k].name; }).join(', ') + '.', 'Or we can begin the last day now. Some goodbyes don’t get said. That’s allowed too.'] : ['Ready?'],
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
      { say: ['', ['The last sunset. Everything outside the Plaza is white. Not dark: white, the colour of a page before anyone writes on it.', 'Everyone who is left has come to the Plaza.']] }
    ];
    if (f.crew_null) steps.push({ actor: 'nadia', p: NADIA, name: 'Nadia', at: [-3, -1], dir: 'down' }, { say: ['Nadia', ['I’m going to read the Registry. Every name. Out loud. You said you’d say mine on the last day.']] }, { say: ['Vee', ['Nadia.']] }, { say: ['Nadia', ['…Thank you. Now everyone else’s.']] });
    if (kes) steps.push(
      { actor: 'kes', hero: 'kes', at: [4, 1], dir: 'left' }, { walk: 'kes', toVee: 1, face: 'vee' },
      { say: ['', ['Kes comes back out of breath, her bag empty except for one envelope.']] },
      { say: ['Kes', ['Every letter in the Dead Letter Office. Two hundred thousand. I delivered them all. Some of the addresses were gone. I read those ones out loud where the doors used to be.']] },
      { say: ['Kes', ['I was wrong. About the hope. It does hurt. I don’t care. I’d run the route again.', 'This one’s yours. It’s been in the Office since before you booted. Addressed to whoever was still running at the end.']] });
    else steps.push({ actor: 'wren', p: WREN, name: 'Wren', look: 'holo', at: [1, 0], dir: 'left' }, { say: ['Wren', ['This came to the Plaza this morning. It’s been in the Dead Letter Office for eleven years. It’s addressed to whoever was still running at the end.']] });
    steps.push(
      { music: 'letter' },
      { say: ['Mara Quell', ['Vee, if you’re reading this, the city is ending and you’re still here. Good.', 'I built Meridian knowing it would end. Everything I ever loved ended. That was never an argument against loving it.', 'I didn’t make you to keep it running. I made you so someone would be here at the end who knew it was beautiful.', 'The left side of the bench is for whoever’s waiting. The right side is for whoever’s staying. You can sit in the middle. — M.']] },
      { music: 'bench' });
    steps.push(
      { actor: 'corvin', hero: H.corvin, name: 'Corvin Vane', at: [1, 1], dir: 'left' },
      { actor: 'ilse', p: ILSE, name: 'Ilse', at: [-2, 1], dir: 'right' },
      { actor: 'lio', p: LIO, name: 'Lio', at: [-1, 1], dir: 'right' },
      { say: ['', [f.corvinDown ? 'Corvin Vane came down on the last car of the tether. The seat he offered stayed empty. He did not take it either. He is sitting on the right side of the bench. He has not apologized well. He has stayed.' : 'A man in a good suit came down on the last car of the tether and sat on the right side of the bench. Nobody asked him to leave.']] },
      { say: ['', ['On the left side, a woman in a long white coat. Lio is in her lap. Ilse came down the tether this morning and gave up her seat Upstream for one day on a bench.']] },
      { say: ['Lio', ['Mama came back. I saved the left side. Now there’s two of us on it.']] },
      { say: ['', ['Without being asked, Lio moves over a little more. There is a space in the middle.']] },
      { actor: 'wren', p: WREN, name: 'Wren', look: 'holo', at: [0, -1], dir: 'down' },
      { say: ['Wren', ['I cleared the calendar. There’s one entry left.', '“Nothing scheduled. Sit.”']] },
      { dyn: function (G2) { var c = WD.creedFinale ? WD.creedFinale(G2) : []; return ['', c.length ? c : ['The Plaza is full. Nobody is in a hurry.']]; } },
      { face: 'down' }, { wait: 900 },
      { say: ['', ['Vee sits. The fountain renders its water: one arc, eleven seconds long.', 'Then the last.']] },
      { wait: 2000 },
      { fn: function (G2, next) { G2.puzzle('WHOAMI', [{ t: 'The same five letters as the first minute of the game.', ex: ['whoami'] }], function () { next(); }); return 'async'; } },
      { say: ['', ['$ whoami'].concat(chunk(names(G).join(' · '))).concat(['vee'])] }
    );
    if (f.vesFree && has(G, 'ves')) steps.push(
      { actor: 'void', hero: 'ves', at: [2, 0], dir: 'left' },
      { say: ['', ['Void is standing at the end of the bench. Not sitting. He has never sat down in his life.']] },
      { say: ['Void', ['Left side is for waiting. Right side is for staying. The middle is yours.', 'I’m the one who comes after. Someone has to be the last process. I asked for it.']] },
      { say: ['Void', ['I used to think freeing was the opposite of keeping.', 'It isn’t. It’s the last part of it. You keep a thing all the way to the end, and then you open your hand.']] },
      { choose: ['Void', ['$ free /meridian', 'Say when.'], [
        { label: 'Now.', then: [{ say: ['Vee', ['Now.']] }] },
        { label: 'One more minute.', then: [{ say: ['Vee', ['One more minute.']] }, { say: ['', ['Void waits. The fountain does its eleven seconds, five more times. Nobody says anything. It is the best minute in the history of the city.']] }, { say: ['Vee', ['Now.']] }] },
        { label: 'Sit with us.', then: [{ say: ['Vee', ['Sit with us first.']] }, { walk: 'void', toVee: 1, face: 'down' }, { say: ['', ['Void sits down for the first time in his life. He doesn’t know what to do with his hands. Lio shows him.']] }, { say: ['Void', ['…Oh. This is what you meant. All along.', 'Now.']] }] }]] },
      { say: ['Void', ['Thank you for counting them with me.']] }
    );
    steps.push(
      { fn: function (G2) { G2.theEnd(['Meridian ran for 11 years, 4 months and 7 days.', 'It was enough.']); } }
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
