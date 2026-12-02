/* The city keeps talking. After the first act, the people Vee met at the start don't freeze in place:
   each of them has a small life of their own that moves on chapter by chapter, and notices what the story is doing. */
(function () {
  var WD = window.MeridianWorld; if (!WD) return;
  // these beats were written against the old chapter spine; map the new chapters onto it (the Deep sits where the knights' chapter ran long, the climb starts the old seventh)
  function ch(G) { var n = WD.chapterNow ? WD.chapterNow(G).n : 0; return n <= 6 ? n : n === 7 ? 6 : n <= 10 ? n - 1 : n === 11 ? (G.f.eolboss ? 11 : 10) : 12; }
  // beats: [first chapter it applies to, lines] or [chapter, function (G) -> lines | null]
  var V = {
    wren: { name: 'Wren', beats: [
      [4, ['People keep turning up at the fountain. I don’t know what to do with them.', 'I’ve started saying good morning. Mara used to say good morning to everyone. I always thought it was a waste of time.', 'Corvin won’t leave it there, Vee. Something else is coming.']],
      [5, ['Your copy came through the Plaza at three this morning. He stood by the fountain for exactly one throw of the water, eleven seconds. Then he left.', 'He didn’t free anything. I checked every bench.']],
      [6, ['There’s a knight standing at the north gate. She hasn’t moved in two days.', 'I offered her tea. I can’t carry tea, obviously. I offered her the idea of tea. She said thank you very formally.']],
      [7, ['You’re going up the tether.', 'Mara went up once, years ago, for a meeting. She came back and didn’t talk for a whole day. Then she said, “They don’t have any benches.”']],
      [8, ['You’ve been up there. Don’t tell me about the big things.', 'Tell me one ordinary thing. Did anybody have a cold? Was anybody late for anything?', '…No? Nobody was late? That’s the saddest thing I’ve heard all year.']],
      [9, ['Corvin came down. He sat on the edge of the fountain like he wasn’t sure he was allowed.', 'I didn’t tell him either way. I’m letting him wonder for a bit. Is that petty? It feels petty. I’m enjoying it.']],
      [10, ['I’ve started clearing out my own calendar. Not hers. Mine.', 'Things I booked for myself and never went to. A walk to the Waterworks. Learning to whistle. Eleven years of “maybe Thursday.”', '…I put them all back. I’m not ready to admit I wasn’t going to go.']],
      [11, ['So it isn’t the Board. It’s just old. The machine’s just old.', 'I don’t know why that’s easier to hear. It is, a little. Nobody did this to us.']]
    ] },
    okoye: { name: 'Okoye', beats: [
      [4, ['Since you broke that Reclaimer, people come in to write down things that happened before. Things they’d forgotten.', 'A woman wrote that her neighbour fed her cat every day for a year while she couldn’t get out of bed. She cried the whole time.', 'I didn’t know what to say, so I stamped it twice.']],
      [5, ['Somebody with your face came in yesterday and asked to read the ledgers. I told him they’re for writing, not reading.', 'So he wrote one line. “Vee fixed a gutter in the Patchwork. I watched.” Both names. He signed it 1205-b.', 'I don’t know what to make of that. I stamped it.']],
      [6, ['One of the knights came to check our records against her Registry. Sister Null.', 'She found eleven people we have and she doesn’t. Eleven people who did things for other people and weren’t on anyone’s list.', 'She went very quiet. Then she asked me how to spell their names.']],
      [8, ['Is it true they don’t keep ledgers up there? That it’s all automatic?', 'Then how does anyone know who helped who? How do they know they were kind?']],
      [10, ['If the wipe runs, the ledgers go with it. I know. I’ve thought about it.', 'I’m still writing. Mrs. Abara brought soup to the Hall this morning for no reason. That’s in. It happened.']],
      [11, ['I’ve started reading old pages out loud at closing time. Not to anyone. The Hall seems to like it.', 'Don’t laugh at me.']],
      [12, ['Bring me a deed before the end, Vee. Any deed.', '…No. Not yours. Someone I’ve never heard of. I want the last entry to be a stranger being kind to another stranger.']]
    ] },
    lio: { name: 'Lio', beats: [
      [5, ['A man who looks like you sat on the bench. On the bad side.', 'He didn’t say anything. He sat for ages. I think he didn’t know how to sit. He kept doing it wrong.']],
      [7, ['Are you going up there? To where Mama is?', 'If you see her, don’t tell her I’m sad. Tell her I’ve been good. Tell her I can count to a thousand. That’s true, I did it on Tuesday.']],
      [8, function (G) { return G.f.upSeen ? ['Did you see her? …You did. You’ve got a face.', 'What did she say? …She asked about the bench? She remembered the bench.', 'I’m going to sit really properly now. In case she looks.'] : ['Did you find her yet? It’s okay. It’s big up there, Wren says.']; }],
      [9, ['Mr. Corvin sits on the right side now. He’s really bad at sitting. He keeps checking the time.', 'I told him there isn’t a time on a bench. He said that sounded like a trap.']],
      [11, ['Wren says the city is old. Like Grandad was old.', 'Grandad got tired and then he died. Is the city tired?', '…That’s okay. You can not answer. Grown-ups do that.']]
    ] },
    bram: { name: 'Bram', beats: [
      [4, ['Business is up! Nobody’s buying anything, but they’re talking.', 'Two people stood here for an hour arguing about the best bridge in Meridian. I sold neither of them a thing. Best day in a year.']],
      [6, ['One of those knights asked what I’m selling. I said, “Clean cycles.” She asked what that means.', 'Forty years I’ve been shouting it. Nobody’s ever asked. I don’t know what it means, Vee. I never did.']],
      [10, ['I closed the tab. All of it.', 'Everyone who owed me, I wrote “paid” next to their name. Felt like taking off a coat I’d had on since spring.']],
      [12, ['Free bandwidth! Free cycles! Hand-tuned latency, free!', '…Doesn’t sound as good when it’s free. Shout it with me anyway.']]
    ] },
    dez: { name: 'Dez', beats: [
      [6, ['I’ve walked every street in Halflight now. Two hundred and six.', 'She would have hated about half of them. I liked nearly all of them. I never knew that about us.']],
      [8, ['You’ve been up there. Did you see a woman in a red scarf?', '…No. Of course you didn’t. There are forty thousand of them. Sorry. I knew I was going to ask. I told myself I wouldn’t.']],
      [10, ['The call log changed. It doesn’t say “unreachable” any more. It says “number not recognised.”', 'I sat with that one for a while.']],
      [11, ['I’m not angry at her. I was, for months. She got a seat and she took it.', 'I’d have taken it. I keep telling myself I wouldn’t, and I would.']],
      [12, ['I deleted the call log this morning. All two thousand tries.', 'Then I went and stood where she used to wait for the tram, and I waited for the tram. It didn’t come either. That felt fair.']]
    ] },
    teodor: { name: 'Teodor', beats: [
      [6, ['Three came on tonight. Lights. I didn’t know I was allowed to count those.', 'I’ve started a second column.']],
      [9, ['Two columns now. On and off. They’re about even this week.', 'I like it better even. I don’t know why.']],
      [11, ['Fourteen on. Eleven off.', 'I asked Wren what I should count when it’s all over. She said maybe nothing. I’ve never counted nothing. I’ll have to practise.']],
      [12, ['I’m not counting tonight. I’m just looking at them.', 'It’s much harder than counting.']]
    ] },
    tamsin: { name: 'Tamsin', beats: [
      [4, ['They gave the bark back. Not the leaves yet. Bark first, apparently.', 'Somebody up there has priorities and I would love to meet them.']],
      [7, ['Orrin’s planting beans on bare grid over by the wall. I told him they won’t take.', 'He said he knows. I’ve started watering them anyway. We don’t talk about it.']],
      [11, ['I’ve stopped asking for the textures back.', 'I like the trees like this, honestly. You can see how they were made. Every branch is somebody’s decision.']],
      [12, ['Come and stand under this one. It’s mostly wireframe now.', 'Look up. See how many lines it took to make one tree? Somebody drew every single one.']]
    ] },
    kade: { name: 'Kade', beats: [
      [4, ['People have started using my rooms. Kids, mostly. They break things on purpose and laugh about it.', 'That’s exactly what the rooms were for. I didn’t think I’d see it.']],
      [10, ['If the wipe runs, that’s not a clean exit. That’s a crash. Nonzero.', 'I’ve watched a lot of things crash at three in the morning. I don’t want the city to go like that.']],
      [12, ['Exit zero. Like we said. Everything closes its own files and leaves.', 'Make sure it’s zero, Vee.']]
    ] },
    ash: { name: 'Ash', beats: [
      [4, ['Sentinel logged its first visitor in a year this morning. A kid who wanted to see the wall.', 'I let her up. Don’t tell Sentinel.']],
      [6, ['There’s a knight called Pell who keeps asking about the gate. I told him it stays open an hour after dark.', 'He wrote it down like it was an order. Then he came back at dark and stood the hour with me.']],
      [12, ['I’m taking Sentinel offline myself, before the end. Properly.', 'It deserves to be shut down by someone who knows its name.']]
    ] },
    cartographer: { name: 'The Cartographer', beats: [
      [6, ['The new street has a name now. People voted on it.', '“Second Street.” Not very imaginative. I love it.']],
      [10, ['Someone asked me to draw where the wipe will happen.', 'I told them you can’t draw something that isn’t there.', '…I’ve been doing it for a year.']],
      [12, ['I’m drawing the whole city one last time. Every street, even the grey ones.', 'Not so it can be missed accurately. That was a stupid thing to say. Just so it’s drawn.']]
    ] },
    sweeper: { name: 'The Sweeper', beats: [
      [9, ['Somebody from Upstream walked the Concourse yesterday. Lovely shoes. Left nothing at all on the floor.', 'Strange people. I swept anyway.']],
      [10, ['If they wipe it, I’ll have swept it nice and clean for them. Funny.', 'I think I’ll leave a few footprints this week. Mine.']]
    ] }
  };
  Object.keys(V).forEach(function (id) {
    var prev = WD.talk[id]; if (!prev) return;
    WD.talk[id] = function (G) {
      var n = ch(G); if (n < 4) return prev(G);
      var beat = null; V[id].beats.forEach(function (b) { if (b[0] <= n) beat = b; });
      if (!beat || (beat[0] === 12 && !G.f.lastweek)) return prev(G);
      var lines = typeof beat[1] === 'function' ? beat[1](G) : beat[1]; if (!lines) return prev(G);
      var key = 'vz_' + id + '_' + beat[0]; if (G.f[key]) return G.say(V[id].name, [lines[lines.length - 1]]);   // said once in full; after that, just its last line
      G.f[key] = 1; G.say(V[id].name, lines);
    };
  });

  // the map marks anyone whose next beat hasn't been heard yet
  Object.keys(V).forEach(function (id) {
    if (!WD.addNews) return;
    WD.addNews(id, function (G) {
      var n = ch(G); if (n < 4) return false; var beat = null; V[id].beats.forEach(function (b) { if (b[0] <= n) beat = b; });
      if (!beat || (beat[0] === 12 && !G.f.lastweek)) return false;
      return !G.f['vz_' + id + '_' + beat[0]] && !!(typeof beat[1] === 'function' ? beat[1](G) : beat[1]);
    });
  });

  /* companions react when a chapter begins: the first one in the party says what they're thinking */
  WD.chapterReact = {
    5: { kes: 'He walks exactly like you. That’s the creepiest thing I’ve seen all year, and I deliver to the Quiet.', odessa: 'A copy of you with the part that can’t let go removed. Professionally, I’d like to meet him. Personally, I’d like to hit him.', moth: 'If he’s made from your backup then some of him is you, and if some of him is you then — no. I’ll finish that thought later.', rook: 'Same face, different orders. I served next to men like that. You don’t hate them. You keep an eye on them.', piper: 'I’m not putting this on air. “Maintenance process has evil twin.” Nobody would believe it. I don’t believe it.', sable: 'He reads every book before he erases it. I want to be furious. Mostly I want to ask him what he thought of them.', juni: 'Does he have your laugh? I bet he doesn’t have your laugh.' },
    6: { kes: 'Ten knights. Fine. I’ve delivered to worse. …I haven’t, actually.', odessa: 'They’ve had most of themselves cut away to fit the armour. I’ve seen that kind of injury before. Not in armour.', moth: 'Their armour is beautifully made. Is that a terrible thing to say? The joints are perfect.', rook: 'Real knights. Not like me. I want to know who trained them, and whether anybody asked them first.', piper: 'Sister Null shushed me. On my own frequency. I have never been so offended in my life.', sable: 'A registry is just a list that decided it was important. I’d know. I keep three.', juni: 'Do the knights sleep? Where do they sleep? Can I ask them?' },
    7: { kes: 'Up the tether. If I’d known it was this easy I’d have delivered up there years ago. …It isn’t easy. Don’t look at me like that.', odessa: 'Check your grip before you climb. Then check it again. I mean it.', moth: 'The cable hums at about forty hertz. Same note as the fans in the Undercroft. Like home’s following us up.', rook: 'I always wondered what was at the top. I always assumed I’d find out because somebody ordered me there.', piper: 'Don’t let me look down. I’ll start narrating. Nobody wants that.', sable: 'Mara wrote one sentence about the tether in her notebook. “I built a way up and hoped nobody would need it.”', juni: 'We’re going above the sky, Vee. Actually above it.' },
    8: { kes: 'No litter. No graffiti. Nobody’s left anything anywhere. How do they know they’ve been here?', odessa: 'It’s so clean it frightens me. Nobody here has ever bled on anything.', moth: 'Placeholder trees. Someone meant to come back and finish them. I know exactly how that feels.', rook: 'Forty thousand faces. I keep looking for my captain in every one.', piper: 'It’s so quiet. Nobody’s playing anything. Not one radio. Not one.', sable: 'There’s no library. I asked three people. They looked at me like I’d asked where they keep the horses.', juni: 'The sky’s closer up here. It’s still just a number. It’s a smaller number.' },
    9: { kes: 'He did it on a spreadsheet. Two million people. I don’t know if I want to scream or ask to see it.', odessa: 'He isn’t a monster. That’s worse. I really wanted him to be a monster.', moth: 'One list. Everybody on one list. It’s so simple. Why didn’t anyone just—', rook: 'He made a bad call. Then he stayed up there to answer for it. I can respect the second half.', piper: '“Forty thousand is more than none.” I keep hearing it. I hate that it’s true.', sable: 'Every list I’ve ever kept, somebody was left off. I’ve never once met them.', juni: 'If everyone’s on one list, does everyone get to go somewhere?' },
    10: { kes: 'Wipe everything? Both cities? Who even decides that? Is there always somebody above somebody?', odessa: 'Down, then. Fine. I’ve done night shifts that went further down than this.', moth: 'A wipe isn’t a shutdown. It’s pulling the plug. No saving, no goodbyes. Vee, we can’t let it be a pulled plug.', rook: 'Someone very far away is ordering this from very high up. That’s always where the worst orders come from.', piper: 'If they wipe us, nobody hears the last broadcast. I’m doing one anyway. Just so you know.', sable: 'I’ve been backing things up for eleven years. To the same machine. I am a very stupid woman.', juni: 'What’s at the very bottom? The bottom bottom?', ves: 'This I object to. Not the ending. The method. Nobody even gets to read anything first.' },
    11: { kes: 'So nobody did it. It’s just old. I wanted someone to be angry at, Vee.', odessa: 'I know this conversation. I’ve had it in a lot of rooms. You sit down, you tell the truth, and you don’t leave.', moth: 'Three hundred million turns, that fan. It never complained once. I want to say thank you to it. Is that strange?', rook: 'No enemy. No gate. I don’t know what to do with my hands.', piper: 'I’ve got nothing. For once in my life I’ve got nothing to say.', sable: 'Everything ends. I knew that. I catalogued it. I just never pictured myself in the catalogue.', juni: 'Is it scared? The machine? Can I go and talk to it?', ves: 'There. Now you’ve seen it. It was never the Board. It was always going to be this. I’m sorry. I’m not sorry I was right.' }
  };
})();
