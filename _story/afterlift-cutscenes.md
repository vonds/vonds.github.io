---
title: Afterlift — Cutscene Direction (machine-readable master)
author: Vonds
version: 1.1
date: 2026-12-01
format: markdown, one record per cutscene
source_of_truth: the Afterlift book (story/*.txt page ids). Line text comes from the book; this file adds camera, timing, motion and sound.
---

# HOW TO READ THIS FILE

- Every cutscene is one record headed `## CS-NN · Title` (story) or `## ENN · Title` (endings). Search by id.
- Each record has a bullet metadata block, then one shot table. Fields always appear in this order and spelling:
  - `id`: CS-01 to CS-49, E01 to E20. SYS-SUNSET is a reusable system shot. CS-49 was added later and sits in play order between CS-46 and CS-47, so the ids are not strictly in sequence there.
  - `act`: 1, 2, 3, week, or ending.
  - `pages`: the book page ids the cutscene covers (the game's trigger points).
  - `tier`: T1, T2 or T3 (see Rules). "T3 (shot 6)" means only that shot is T3.
  - `length_sec`: target range. Choices excluded.
  - `music`: cue names in backticks. `none` means no score.
  - `branches`: flag = value | value. Only flags that change a shot are listed.
  - optional: `boss`, `story_change` (SC-1 to SC-6), `purpose`, `direction`, `gate`, `last_choice`, `closing_card`, `variant_end_effect`, `coin`, `case_shot`.
  - endings only, always present: `key_image` (the one picture the ending is remembered by; never cut it for time). Some endings also have `signature_card` (the epilogue card that always makes the 5-card cut).
  - Lines marked NEW are game-only and are not in the book.
- Shot table columns: `shot | camera | picture | sound and lines | sec`.
  - Branch rows start with `[if flag=value]` and use a letter suffix: 6a, 6b. Play only rows whose condition matches; unprefixed rows always play.
  - `+ choice` in `sec` means the shot holds for the player's choice after that time.
  - Lines are quoted exactly from the book. "X through Y" means play every book line from X to Y as written.
- To find everything a flag touches, search `[if flagname`. To find a page's cutscene, search its page id.

# RULES (condensed)

## Tiers
| tier | what it is | budget |
| --- | --- | --- |
| T1 | In-engine, gameplay camera, sprites only | unlimited |
| T2 | In-engine with directed camera, portraits, effects, holds | most cutscenes |
| T3 | Hand-drawn panel or bespoke animation | rationed; only where listed |

## Look
- Grayscale only. No color anywhere, including UI. Lio's kite is described as blue and drawn grey.
- going-grey (a person or place being reclaimed or freed): wireframe 0.4 s → flat grey 0.4 s → outline fades 0.4 s.
- going-white: endings only. White in from the frame edges over 1 throw. Never use it before an ending.
- The coin hangs turning over the fountain in every scene where the fountain is in frame. It lands only in E11.
- The beige case (SC-3): the physical machine. Seen in CS-35 shot 9, CS-41 shot 6a, and at the end of every ending except E16 and E17.

## Clock
- throw = 11 s, one fountain cycle. "Hold 1 throw" = 11 s.
- beat = 1.5 s pause.
- Text types at 30 characters per second; hold 1.5 s after the last character before advancing.

## Camera
- Meridian: eye level, slight handheld drift.
- The Board and Upstream: centered, locked, from slightly above. When a Board-side character is humanized (Pell shot 3, Corvin in CS-33), the camera drops to eye level.
- Choices: PUSH in slowly on whoever asked the question, not on Vee.
- The biggest moments are single uncut shots (CS-14 read, CS-19 truth, CS-23 recording, CS-36 telling, CS-41 talk).
- Notation: WIDE, MED, CLOSE, INSERT, TWO, POV; LOCK (no movement), PUSH, PULL, PAN, TILT, TRACK.

## Sound
- *music out* = score stops dead, not fades. Silence is a cue.
- The fountain is always audible in the Plaza.
- Synced kiosk click = something far away wrote to the city.

## Bosses
- Entrance ≤ 8 s. Finisher ≤ 6 s. The finisher must show what the boss was made of coming apart (pages, tally marks, zeros, a ruled line).

# STORY CHANGES (game-only screen fixes; the book text is unchanged)

| id | where | change | why |
| --- | --- | --- | --- |
| SC-1 | CS-22, pages c7-deep → c7-reveal | The crash is shown: Vee walks through the frozen Plaza of two years ago, with sentences cut off mid-word, and finds his own body mid-fight. Void's spoken explanation is cut to four lines. | The book's biggest twist was a speech. On screen it has to be a place. |
| SC-2 | CS-13, page c3-reclaimer | The Reclaimer is beaten by Okoye's ledger: every favor written in it flies out as a ticket stub stamped OPEN and jams it. | Ties the Act One boss to what the act built (both names, favors as tickets) instead of a generic finisher. |
| SC-3 | CS-35, page c10-install | The same-host reveal is one continuous pull-out from Vee's face to a beige computer case under a desk. That case closes every ending. | "Same machine" is abstract text; the pull-out makes the stakes physical and gives the endings a shared final image. |

| SC-4 | CS-16, CS-18, CS-20, CS-27, E06 | Act Two cast merge. Pip's line goes to Arlo, who is introduced playing Lift in CS-16, so his scene in CS-27 lands. The help-desk woman in the Stacks is Ines on every route; the woman on the tether ladder in CS-20 is Ines too, and the man who goes grey is her brother Teo. Teo pays off in E06. | Act Two had seven one-scene side characters straight after Void arrived. Fewer faces, each carrying more, keeps the act moving and makes the losses personal. |
| SC-5 | E06, E09, E18 | Each of these endings gets one image: E06 repeats the Act One pan through the Keep bars from the inside and ends on Teo; in E09 strangers type the last command one key each while Vee keeps his hands in his pockets; E18 ends on the broken WELCOME HOME bench. | These three carried their meaning in dialogue. Every other ending had a picture you remember. |
| SC-6 | CS-49 (new), E01, E12 | New last-week scene: Wren leaves the Plaza for the first time, asks "Is this the hopeless part?", and Vee says yes. She decides when to turn back, then writes *Sit with him* in the calendar. That entry pays off in E12's card and the eraser mark in E01. | Wren's arc peaked in Act Two and she only reacted in the last week. This gives her the last move. |

# PLAYTEST PLAN

The timings in this file are targets. These are the shots most likely to fail in the engine, how to tell, and what to do if they fail. Test with at least 8 first-time players.

| shot | risk | how to measure | if it fails |
| --- | --- | --- | --- |
| CS-14 shot 1a (45 s reading time-lapse) | Players skip or tune out | Skip-button presses; ask "what did Vee do on the platform?" | Cut to 30 s; keep Kes falling asleep and Piper's mic |
| CS-19 shot 6a, CS-23 shot 4 (uncut monologues) | Too long without a cut | Over 30% of players press advance during the shot | Shorten the line, never add a cut |
| CS-22 shots 4–8 (the Crash Frame) | Players don't realize the frozen figure is Vee | Ask after the scene: "who was by the gate?" | Push in closer on shot 7; add 1 s on Vee's matching face |
| Going-grey effect (1.2 s) | Reads as a glitch, not a loss | Ask what happened to the stall or house | Slow it to 1.8 s; add a soft exhale in the sound |
| Hold 1 throw (11 s) | Feels like a freeze | Players touch the controller during the hold | Keep the fountain animating and the coin turning in every hold; never a still frame |
| CS-49 opacity fade | Wren gets hard to read | Can players find her on screen at the sea wall? | Raise the floor to 50% |
| Ending runtimes | Fatigue on second and later endings | Time to RESTART on replays | The skip prompt is the fix; if it isn't enough, drop epilogue cards to 3 |
| E09 shot 6 (hands) | Players don't recognize the hands | Ask whose hands they saw | Add one identifying prop per hand (flour, ink, burn) |

# CUTSCENE INDEX

| id | title | pages | tier | length_sec | branches |
| --- | --- | --- | --- | --- | --- |
| CS-01 | Still Running | prologue | T3 (shots 1–3), then T1 | 95–110 | none |
| CS-02 | The Reclaim Unit | c1-commons (opening) | T2 | 40–50 | none |
| CS-03 | The Staying Side | c1-lio, c1-lio-comfort, c1-lio-honest | T2 | 70–90 | lioTold = comfort / honest |
| CS-04 | Both Names | c1-ledger, c1-ledger-yes, c1-ledger-no | T2, boss finisher T2 | 75–90 | ledgerSelf = yes / no |
| CS-05 | Windows | c1-windows | T3 (shot 1), T1 | 45–55 | lioTold (one extra line) |
| CS-06 | Wren's Promise | c1-promise, c1-promise-made, c1-promise-dodged | T2 | 60–75 | wrenPromise = made / dodged |
| CS-07 | The Beacon | c2-undercroft (junction), c2-beacon-clinic, c2-beacon-glass | T2 | 50–60 | beaconFrom = clinic / glass |
| CS-08 | Exit Zero | c2-core, c2-secret-kept, c2-secret-told | T2 | 50–65 | kadeSecret = kept / told |
| CS-09 | Forty-One | c2-morning (clinic) | T2 | 50–70 | beaconFrom = clinic / glass |
| CS-10 | Auditor Pell | c2-pell, c2-pell-spared, c2-pell-reported | T2 | 60–75 | pellFate = spared / reported |
| CS-11 | Will You Stop? | c3-broadcast, c3-corvin-lied, c3-corvin-truth | T2 | 60–75 | kadeSecret=told (opening line), corvinLie = lied / truth |
| CS-12 | Ash's List | c3-keep, c3-keep-vee, c3-keep-ash | T3 (shot 6) | 75–95 | keepList = vee / ash |
| CS-13 | The Reclaimer | c3-reclaimer | T3 (entrance), T2 | 110–130 | none |
| CS-14 | Some of Them | c3-list-read, c3-list-burn | T3 (read), T2 (burn) | 60–90 | listChoice = read / burn |
| CS-15 | Severed / Reversed · Resident | c3-tether-cut, c3-tether-reverse, c3-act-end | T3 (tether), T2 | 80–95 | ending = cut / reverse |
| CS-16 | Your Face | c4-morning | T2, entrance T3 (shot 5) | 100–120 | loop = 1 (New Game+) / else |
| CS-17 | Three in the Morning | c4-three | T1 | 40–50 | none |
| CS-18 | The Houses Deal | c5-stacks, c5-houses-give, c5-houses-fight | T2, T3 (shot 6a) | 80–100 | keepList=vee (one look in shot 2), housesChoice = give / fight |
| CS-19 | One Slot | c5-piper, c5-piper-truth, c5-piper-song | T2 | 75–95 | piperChoice = truth / song |
| CS-20 | The Tether Crowd | c6-open (piperChoice=truth only) | T3 (shot 1), T2 | 55–70 | plays only if piperChoice = truth |
| CS-21 | Corvin Hasn't Slept | c6-open (kiosk scene) | T2 | 30–40 | luxRefund=public (tag beat) |
| CS-22 | The Crash Frame | c7-deep, c7-deep-told, c7-deep-hid, c7-reveal | T3 (shots 4–8) | 120–140 | voidKnown = told / hid |
| CS-23 | The West Room | c7-westroom, c7-mara-take, c7-mara-leave | T2, T3 (shot 6a) | 95–110 | maraChoice = take / leave |
| CS-24 | Wren Knew | c7-wren | T2 | 50–80 | maraChoice = take / leave; wrenPromise = made (extra beat); kadeSecret = kept (Odessa beat) |
| CS-25 | An Hour | c7-logs, c7-logs-yes, c7-logs-no | T2 | 45–75 | logsShared = yes / no |
| CS-26 | A Copy From a Tuesday | c7-vault | T3 (shot 1), T2 | 110–130 | none |
| CS-27 | Eighty-One Years | c7-arlo, c7-hester-gave, c7-hester-kept | T2 | 100–130 | hesterDone = gave / kept |
| CS-28 | Height Marks | c7-house, c7-house-free, c7-house-leave, c7-bark | T2 | 70–90 | ilFreedHouse = 1 / leave |
| CS-29 | The Watchdog's Stamp | c8-anchor, c8-stamp-current, c8-stamp-obsolete | T2 | 50–90 | stamp = current / obsolete |
| CS-30 | The Climb | c8-climb | T3 (shots 1, 6), T2 | 70–90 | climbers = nobody / any; ending = cut / reverse |
| CS-31 | Upstream | c9-upstream (arrival) | T2 | 45–55 | stamp, kesClimbed, ending (tag lines) |
| CS-32 | Ilse | c9-upstream (second vouch) | T2 | 75–95 | lioTold = comfort / honest |
| CS-33 | Seat 401 | c9-annex, c9-seat-took, c9-seat-refused, c9-suite | T2, T3 (Suite transformation) | 110–140 | listChoice, corvinLie (Corvin's lines), seatChoice = took / refused, kesClimbed |
| CS-34 | The Suitcase | c9-suitcase, c9-suitcase-fool | T2 | 40–55 | answer = dad / fool |
| CS-35 | Two Lists | c10-sorter, c10-named, c10-wont, c10-install | T2, T3 (shot 9) | 120–150 | seatChoice (fight or no fight), nullRegistry=keep, districtChosen, ending (Ilse) |
| CS-36 | Telling Wren | c10-wren | T2 | 90–120 | keeper = wren / okoye / rook, wrenPromise, seatChoice + wrenPromise, logsShared |
| CS-37 | Root | c10-root, c10-root-give, c10-root-keep | T2 | 45–60 | morrowVouch=no (Morrow beat), rootChoice = give / keep |
| CS-38 | Void's Fate | c11-firmware, c11-void-release, c11-void-merge, c11-void-delete | T2, T3 (shot 9b) | 120–150 | rootChoice=give (weather beat), voidKnown, housesChoice, voidChoice = release / merge / delete |
| CS-39 | Fan 3 | c11-rack, c11-fan-rest, c11-fan-took | T2 | 60–80 | fan3 = rest / took |
| CS-40 | End of Life | c11-eol, c11-phone, c11-login-* | T2 | 80–100 | corvinLogin = vee / corvin / deleted |
| CS-41 | The Console | c11-console, c11-talk, c11-force | T2 | 90–150 | morrowVouch, consoleChoice = talk / force / walk (walk → GATE1, endings only) |
| CS-42 | Seven Days | c12-morning, c12-tell, c12-keep | T2 | 40–60 | truthChoice = tell / keep |
| CS-43 | A Seat for Void | c12-voidseat, c12-voidseat-2, c12-voidseat-3 | T2 | 60–80 | plays only if voidChoice = release; voidSeat = take / his / else; voidRead = yes / no |
| CS-44 | The First Days | c12-week | T1 (vignettes) | 20–40 per vignette | each vignette is gated by its own flag; play the ones that apply in this order |
| CS-45 | The Third Sunset | c12-day3 | T3 (shot 1), T1 | 50–60 | larkFate (counting), halcyonDown (window) |
| CS-46 | Now You | fw-piper | T2, T3 (shot 6) | 90–110 | none |
| CS-49 | Wren's Walk | NEW (game-only), triggers on the morning of day 5, after CS-46 | T2, T3 (shot 7) | 120–150 | wrenPromise = made / dodged; truthChoice (one line); listChoice=read (one line) |
| CS-47 | The Staying Side, Again | fw-corvin, fw-corvin-2 | T2 | 50–65 | corvinBench = dont / sit |
| CS-48 | crontab -r | c12-schedule, c12-cron-kept, c12-cron-removed, c12-lastnight | T1 | 40–60 | veeCron = kept / removed |
| E01 | The Bench | end01, end01-b, end01-e | T2, T3 (shot 6) | 130–150 + cards | benchReply = dont / sit; benchLast = now / minute / sit / count |
| E02 | The Long Goodbye | end02, end02-e | T2 | 150–180 + cards | ldLast = stop / thanks / none |
| E03 | An Ordinary Tuesday | end03, end03-e | T1 | 120–150 + cards | tuesLast = lio / bread / sweep |
| E04 | Lights On | end04, end04-e | T2, T3 (shot 4) | 120–150 + cards | lightsMsg = wren / lio / none |
| E05 | The Ark | end05, end05-e | T2, T3 (shot 3) | 130–150 + cards | arkNote = gently / logs / blank |
| E06 | One District | end06, end06-e | T2, T3 (shot 4) | 120–150 + cards | gateAsk = open / hold, or gateLast = vee |
| E07 | Together on the Hill | end07, end07-e | T3 (shot 4) | 130–150 + cards | hillSide = meridian / upstream / middle |
| E08 | The Long Year | end08, end08-e | T2 | 130–150 + cards | yearReply = thanks / asked / none |
| E09 | The People's Console | end09, end09-e | T2, T3 (shot 6) | 120–150 + cards | peopleVote = sunday / dawn / crash |
| E10 | Void's Way | end10, end10-b, end10-e | T2 | 150–180 + cards | voidWay = agreed / refused / asked |
| E11 | Two Vees | end11, end11-e | T3 (shots 2–5) | 130–150 + cards | twoSaid = vee / void / both |
| E12 | Alone | end12, end12-e | T1 | 90–120 + cards | none |
| E13 | The Blueprint | end13, end13-e | T2 | 120–150 + cards | blueSig = mara / vee / both |
| E14 | Every Letter Delivered | end14, end14-e | T2 | 130–150 + cards | kesLast = read / opened / delivered |
| E15 | Last Broadcast | end15, end15-e | T2, T3 (shot 3) | 130–150 + cards | lastSent = names / fountain / hum |
| E16 | The Operator | end16, end16-b, end16-e | T2, T3 (shot 3) | 130–150 + cards | opKeep = bench / fountain / cron |
| E17 | The Loop | end17, end17-e | T1, reusing CS-01 assets | 60–80 | none |
| E18 | Revolt | end18, end18-e | T2, T3 (shot 5) | 120–150 + cards | revoltLast = stop / fight / lio |
| E19 | Clean Wipe | end19 | T1 | 60–80 + cards | none |
| E20 | Mara's Return | end20, end20-e | T2, T3 (shot 3) | 130–150 + cards | maraLast = thanks / asked / sat |

# ACT ONE

## CS-01 · Still Running
- id: CS-01
- act: 1
- pages: prologue
- tier: T3 (shots 1–3), then T1
- length_sec: 95–110
- music: none → `prologue` from shot 6
- branches: none
- purpose: Teach the player the three things the whole game measures time by: the fountain, the coin, the count.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, LOCK | Black. A single pixel of white top-center. It becomes the coin, turning, hanging in the air. Nothing else is drawn. | Silence. One soft tick per coin turn. | 6 |
| 2 | PULL slowly from the coin | The fountain draws in under the coin: water up, held, down. Then the Plaza draws itself outward in wireframe rings, then fills with grey texture. The bench is the last thing drawn. | Water. The throw lands on the cut. | 11 (one throw) |
| 3 | MED, LOCK on the bench | Vee is lying on the bench. He sits up all at once, the way a process starts: no stretch, no yawn. | A short boot chirp, buried low. | 4 |
| 4 | WIDE | Wren, made of light, with her back to us, dragging something invisible from one day to the next with both hands. She turns and stops dead. | Wren: "Oh. You're still running." *beat* | 6 |
| 5 | TWO, slow PUSH | Wren comes closer but stops a body-length short. She answers his name too fast and covers it by pointing at his jacket. INSERT: MAINTENANCE / 1205. | Lines "Was I not supposed to be?" through "It's on your jacket." | 14–18 |
| 6 | WIDE, PAN to the gate | The empty Plaza. The shut gate at the far end. Wren talks over it. | Lines "A year ago there was a queue…" through "…what it sold." Music in, very low. | 18–22 |
| 7 | INSERT, the kiosk | The four kiosk lines type on one at a time. Hold on "Seats remaining: 0." | Kiosk clicks per line. | 8 |
| 8 | CLOSE, Vee | He types his one command. The reply is one word. | `whoami` → `maintenance`. Wren: "Well, that's a start." | 5 |
| 9 | TWO, then WIDE as Wren points west | Wren sends him to Okoye. She goes back to her invisible calendar mid-sentence. Control returns on the wide. | Lines "What am I supposed to maintain?" to the end of the page. | 16–20 |

- direction: Wren never touches anything. She can't, and the player should feel it before they're told. Her hands pass through the bench edge in shot 5.

## CS-02 · The Reclaim Unit
- id: CS-02
- act: 1
- pages: c1-commons (opening)
- tier: T2
- length_sec: 40–50
- music: `commons_day`, cut out on shot 3
- branches: none
- purpose: Show what being "unused" means, and that Vee's job title is a power.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | TRACK with the drone | A Reclaim drone hums down the market street, sweeping a beam stall to stall. It stops at a striped awning. | Drone hum. Its text box is a rubber stamp graphic. | 5 |
| 2 | CLOSE, the stallholder | She slaps the counter with both hands. | "Unused? I'm *in* it." | 4 |
| 3 | MED | The beam brightens. The stall's texture starts the going-grey effect at the awning edge, then pauses at stage one. She sees Vee's jacket. | Music out. "You. Maintenance. Do something." | 5 |
| 4 | CLOSE, Vee | He doesn't know what he can do. | "It's in use. I'm logging it." | 4 |
| 5 | WIDE | The drone holds for one full beat, then the beam clicks off and it drifts away. The awning's texture snaps back. | Silence for the hold. Then "…Huh. That actually worked." | 8 |
| 6 | TWO | Her deadpan; his straight answer. She jerks a thumb uphill. | "Do that for everyone and I'll marry you." / "I don't think I can." / "No, I didn't think so." | 10–14 |

## CS-03 · The Staying Side
- id: CS-03
- act: 1
- pages: c1-lio, c1-lio-comfort, c1-lio-honest
- tier: T2
- length_sec: 70–90
- music: none; fountain only
- branches: lioTold = comfort | honest
- purpose: The game's emotional contract. Played as one locked-off shot as much as possible.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, LOCK, bench centered | Lio sits on the right half as if the left is taken. Vee arrives from frame left. | "I'm not lost." / "I didn't think you were." | 6 |
| 2 | same | He sits on the staying side. The empty left side stays empty all scene; nothing is ever drawn there. | "People keep asking…" through "This side's Mama's." | 8 |
| 3 | INSERT, the kite | Grey kite on her knees. She smooths it flat. | "She made this out of her shirt. It's blue. You can't tell in this light." | 6 |
| 4 | same WIDE | They sit. Hold one throw. The coin turns. | Fountain throw. *beat* | 11 |
| 5 | CLOSE, Lio, PUSH | She turns and looks straight at him for the first time. Choice appears. | "Is she coming? You fix things. You'd know." | 5 + choice |
| 6a | [if comfort] same CLOSE | She pats the empty left side once, like reassuring a dog. Then the face she does of Wren. | "I knew it…" through "You're the maintenance." | 10 |
| 6b | [if honest] WIDE | Long beat. She winds the string round her finger until the tip goes pale. Then her flat hand on the empty side. | "Oh." *beat* "Grandad used to say that…" through "I'll keep saving it anyway." | 14 |
| 7 | WIDE | She dismisses him politely. He stands; she doesn't look up. | "You can go now. Thank you for sitting. People don't sit anymore." | 6 |

## CS-04 · Both Names
- id: CS-04
- act: 1
- pages: c1-ledger, c1-ledger-yes, c1-ledger-no
- tier: T2, boss finisher T2
- length_sec: 75–90
- music: `ledger` after the finisher
- branches: ledgerSelf = yes | no
- boss: The Eraser

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED, entrance | Inside the Hall, ledgers turn their own pages; names on them go blank one at a time. Something made of erased paper unfolds in the middle of the floor and turns. | Paper rustle building to a hiss. | 7 |
| 2 | finisher, CLOSE | The Eraser comes apart into blank pages that flutter down; as each lands on a ledger, a name writes itself back in. | Pen scratches, overlapping, like rain starting. | 6 |
| 3 | WIDE | Lights come on row by row behind the counter. Okoye walks the shelves touching spines. | "It's writing again." *beat* "I didn't think it would." | 10 |
| 4 | INSERT, ledger | She writes "Vee helped Lio." then "Lio helped Vee." | "She let you sit down… I write both names. That's the whole rule." | 12 |
| 5 | CLOSE, Okoye | She turns the book round and holds out the pen. Choice. | Music out. | 3 + choice |
| 6a | [if yes] INSERT | He writes *Vee*, pausing over the second *e*. | "That's it? Three letters?" … "I'll allow it." | 8 |
| 6b | [if no] INSERT then CLOSE Okoye | He writes *maintenance*. She doesn't cross it out, and holds that look one beat too long. | "That's not a name. That's what you do." … "Mm. We'll see." | 9 |

## CS-05 · Windows
- id: CS-05
- act: 1
- pages: c1-windows
- tier: T3 (shot 1), T1
- length_sec: 45–55
- music: `windows`, swells once
- branches: lioTold (one extra line)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, TILT up Halflight | Evening. Windows come on up the towers: one, then another, then dozens, faster. People lean out. | Music swells on the dozens. | 8 |
| 2 | MED | Lio, out of breath, from frame right. | "Was that you? The windows?" … "You're smaller than I thought." | 10 |
| 3 | TWO | The music wagon ask, and her bargain. | "I'll save you the staying side." | 8 |
| 4 | MED, balcony | Teodor in a cardigan, counting under his breath, then out loud when he sees Vee. | "Nine. Only nine went out tonight…" | 8 |
| 5 | [if comfort] MED | Lio tugs his sleeve as she goes. | "Mama will see the windows from up there. You said she's coming." | 5 |

## CS-06 · Wren's Promise
- id: CS-06
- act: 1
- pages: c1-promise, c1-promise-made, c1-promise-dodged
- tier: T2
- length_sec: 60–75
- music: none
- branches: wrenPromise = made | dodged

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | The Plaza at night: only the fountain and Wren, moving the invisible thing forward. Hold through one throw before she notices him. | Fountain. | 11 |
| 2 | TWO | | "Her mum's birthday…" through "…I don't want it to be me." | 18 |
| 3 | CLOSE, Wren, PUSH | She says it like she has practiced it. Choice. | "If it's hopeless, will you tell me? Not kindly. Just tell me." | 6 + choice |
| 4a | [if made] TWO | She nods as if they have signed something. | "Good. Write it down somewhere." … "one of us should have it in writing." | 8 |
| 4b | [if dodged] TWO | A small sad smile, and back to the calendar. | "That's a lovely answer." … "I've had worse." | 8 |
| 5 | WIDE, TILT up | [if made] A light is on in a room over the Plaza Vee has never been in. [if dodged] The room is dark. | Fountain throws. | 6 |

## CS-07 · The Beacon
- id: CS-07
- act: 1
- pages: c2-undercroft (junction), c2-beacon-clinic, c2-beacon-glass
- tier: T2
- length_sec: 50–60
- music: `undercroft`, out on the plug-in
- branches: beaconFrom = clinic | glass

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT | Two thick cables from the wall, chalk labels: CLINIC, GLASSHOUSE. A bare bulb swings slightly. | Hum. | 4 |
| 2 | TWO, Kade and Vee | | "Here's the bad news…" through "You pick." | 20–24 |
| 3 | INSERT, split | Choice appears over a slow cross-cut: a clinic bed monitor blinking; an old tree in the Glasshouse. | Monitor beep and leaf rustle, alternating. | choice |
| 4 | CLOSE, the plug | It goes in. Every light in the tunnel dims at once. | Music out. A low thump. | 3 |
| 5 | WIDE, the tunnel | Far down the dark, two lamp-eyes open, notice, and close. | | 4 |
| 6a | [if clinic] TWO | Kade won't look at him. | "I'll tell the doctor." / "Tonight?" / "In the morning. She'll be busy tonight." | 8 |
| 6b | [if glass] TWO | | "Tamsin's going to cry." … "Trees don't." | 7 |

## CS-08 · Exit Zero
- id: CS-08
- act: 1
- pages: c2-core, c2-secret-kept, c2-secret-told
- tier: T2
- length_sec: 50–65
- branches: kadeSecret = kept | told
- boss: Kernel Panic

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, entrance | The Core room fills with scrolling stack traces at once. One stack gets up on legs made of error lines. | Alarm tones layered out of time. | 7 |
| 2 | finisher, CLOSE | It folds in on itself line by line until one character remains: 0. The 0 drops and rolls under a pipe. | Every alarm stops at once. | 5 |
| 3 | MED | Kade, palm flat on the wall. His face changes. | "Hang on. Listen." | 4 |
| 4 | INSERT, the wall | Under the hum, a faint uneven knock. Make it visible: the wall sprite shivers one pixel on each knock. | The rattle, three times. *beat* | 6 |
| 5 | TWO | | "It's rattling…" through "Let them have them a while." Choice. | 18 + choice |
| 6a | [if kept] MED | He pats the wall like a dog that has done its best. | "Exit zero. The clean way out… Funny name for something that isn't one." | 8 |
| 6b | [if told] montage, 3 quick MEDs | Vee tells Moth. Moth tells LARK-1, seriously. Kes runs past windows telling people. | "They should know." | 8 |

## CS-09 · Forty-One
- id: CS-09
- act: 1
- pages: c2-morning (clinic)
- tier: T2
- length_sec: 50–70
- music: none
- branches: beaconFrom = clinic | glass

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | Odessa at a chart. She looks Vee over like a bad X-ray. | "Don't touch that. Or that. Who let you in?" … "Sit down before you fall down." | 12 |
| 2a | [if clinic] CLOSE, Odessa | She doesn't wait for him to sit. | "Bed nine. Mr. Adebayo…" | 6 |
| 3a | [if clinic] WIDE, LOCK | Long hold. Neither moves. | "Kade says it was you." / "It was me." *beat* | 8 |
| 4a | [if clinic] INSERT | She turns the chart over: a list of names, 42; the last still wet. She holds it out. | "Then you can carry this one. I'm tired of carrying all of them." | 8 |
| 2b | [if glass] INSERT | The list on the back of her chart: 41 names. She doesn't explain. | "You look awful." / "Fighting things." / "Obviously." | 8 |
| 5 | TWO | She rolls his sleeve up without asking and starts patching. | "Three people came in here this week…" through "It's a 'hold still'." | 14 |

## CS-10 · Auditor Pell
- id: CS-10
- act: 1
- pages: c2-pell, c2-pell-spared, c2-pell-reported
- tier: T2
- length_sec: 60–75
- branches: pellFate = spared | reported
- boss: Auditor Pell

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, centered, from above (Board framing) | A tower lobby. The elevator stopped between floors. Pell, in clean white armor, counting flats on a slate. | "I wondered when you'd come. I'd rather not do this." / "Then don't." / "I don't get a choice about that part." | 10 |
| 2 | finisher, MED | The armor cracks across the chest in a straight ruled line, like a column on a ledger. Pell drops to one knee. | One clean crack. | 4 |
| 3 | WIDE, through the lobby glass | Lit floors above. People at windows. A child's drawing taped to a pane. Camera drops to Vee's eye level for the first time in the scene. | "I count what towers cost…" | 10 |
| 4 | CLOSE, Pell | | "But I can see them. I can *see* them." *beat* "So you tell me." Choice. | 10 + choice |
| 5a | [if spared] MED | Pell stands at attention. The elevator starts moving on its own as Pell leaves. | "…Then I owe you an hour. I'll pay it." | 8 |
| 5b | [if reported] INSERT then WIDE | Pell's face on every kiosk in Halflight: THIS IS WHO COUNTS YOU. People come down the stairs to look. | "They'll reclaim me for this." … "Yes. I did." | 10 |

## CS-11 · Will You Stop?
- id: CS-11
- act: 1
- pages: c3-broadcast, c3-corvin-lied, c3-corvin-truth
- tier: T2
- length_sec: 60–75
- music: none; office hum on the kiosk audio
- branches: kadeSecret=told (opening line), corvinLie = lied | truth

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | [if told] MED | Gus pulling his shutter down at nine in the morning. | "Sold out. People buy bread when they're frightened." | 5 |
| 2 | WIDE | Every kiosk in the Plaza flickers at once. The count is replaced by the same man in every screen. | A single synced click from all kiosks. | 4 |
| 3 | INSERT, kiosk, LOCK | Corvin in a bright office, centered, perfectly framed, frowning off-screen. He finds the camera. | "Is this—? Right. It's on." | 5 |
| 4 | alternate INSERT kiosk / CLOSE Vee | Corvin never moves his hands; Vee looks at a different kiosk each time Corvin speaks, as if trying to find the real one. | "Corvin Vane…" through "Will you stop?" Choice. | 35 + choice |
| 5a | [if lied] INSERT, kiosk | Corvin closes his eyes, relieved. Count returns: 1,204. WIDE: Vee walks to the east gate anyway; Wren watches from the fountain and says nothing. | "Thank you. Truly." | 10 |
| 5b | [if truth] INSERT, kiosk | Not angry; tired, like he guessed. Count returns. | "…All right. Then I'll keep up." | 6 |

## CS-12 · Ash's List
- id: CS-12
- act: 1
- pages: c3-keep, c3-keep-vee, c3-keep-ash
- tier: T3 (shot 6)
- length_sec: 75–95
- music: `quiet_front`, out on shot 5
- branches: keepList = vee | ash

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | Dusk. Beyond the wall, grey rolls across the streets like weather, house by house, each one doing the going-grey effect in sequence. | | 6 |
| 2 | TRACK along the queue | The queue at the Keep gate goes down the road and round the corner. | "How many can it hold?" / "Sentinel says three hundred." | 8 |
| 3 | CLOSE, Ash | Clipboard held like a shield. | "I audit everyone… Somebody has to choose who goes in. You, or me." Choice. | 12 + choice |
| 4a | [if vee] TRACK, fast | Vee walks the queue tapping shoulders. Children, then the old, then no rule. Ash's tally marks on the clipboard speed up in INSERT cutaways. | "You're quick at that." / "I had to be." / "I know. That's what worries me." | 18 |
| 4b | [if ash] TRACK, slow | Ash stops at every person and asks one question we never hear. It takes all night: the sky goes from dusk to grey dawn behind them. | | 18 |
| 5 | MED | Rook (unnamed yet) shuts the gate. His hands shake on the bolt. | Music out. The bolt. | 5 |
| 6 | T3 panel, slow PAN left to right | Through the bars: the people who are left, drawn one by one. The last face in the pan is looking straight at the player. | Silence. | 10 |
| 7 | black card | Text: Most of the seven hundred went grey by morning. | | 4 |

## CS-13 · The Reclaimer
- id: CS-13
- act: 1
- pages: c3-reclaimer
- tier: T3 (entrance), T2
- length_sec: 110–130
- music: `reclaimer` entrance; out at shot 6
- branches: none
- boss: The Reclaimer
- story_change: SC-2 (the finisher)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | T3, TILT up | Something unfolds at the foot of the tether, tall as a tower, made of tally marks. Every mark is a name with a line through it. | A form being stamped, slowed down. | 8 |
| 2 | MED, Kes | | "…That's it. That's what's been taking the streets." | 5 |
| 3 | WIDE, from above (Board framing) | The Reclaimer speaks in text boxes styled as a form. | "Maintenance process. You were scheduled for removal… You are unused." | 10 |
| 4 | CLOSE, Vee | | "I'm being used now…" / "Favors are not tickets." / Odessa: "Don't explain yourself to it." / "I'm telling it why it isn't taking anyone else." | 16 |
| 5 | finisher (SC-2), WIDE then INSERTS | At low health: in the Ledger Hall, Okoye's ledger lines turn into ticket stubs and fly out of the window, one per favor. Hundreds cross the sky and hit the Reclaimer, each stamped OPEN. It tries to process them; the tally marks start un-crossing. It jams, the way a printer jams. | Pen scratches → a rising flutter of paper → one long jammed-machine buzz. | 6 |
| 6 | WIDE | It folds down. Its list falls open across the platform: two million names, every one marked UNUSED. | Music out. Paper settling. | 6 |
| 7 | CLOSE, Kes | She crouches, runs a finger down it, and stops. | "…I'm on here." / Vee: "So am I." | 6 |
| 8 | INSERT, the paper | Still warm: a faint heat shimmer above it. Choice. | | choice |

## CS-14 · Some of Them
- id: CS-14
- act: 1
- pages: c3-list-read, c3-list-burn
- tier: T3 (read), T2 (burn)
- length_sec: 60–90
- music: none
- branches: listChoice = read | burn

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1a | [if read] WIDE, LOCK, single shot | Vee sits on the platform reading aloud. The sky behind changes from night to dawn across the shot (time-lapse). Kes falls asleep on his shoulder about a third of the way in. Rook stands behind them and never sits. Piper sets the mic down next to him without a word. Do not cut. | Vee's voice reading names, low and continuous, under everything. Name text boxes stack and scroll off the top. | 45 |
| 2a | [if read] CLOSE | Dawn. His voice is mostly gone. | "I'll remember some of them. Not all. Some." | 6 |
| 1b | [if burn] MED | He drags it to the edge and lights it. It burns slowly. | | 8 |
| 2b | [if burn] CLOSE, Kes | She watches her own name go. | "Good." (She doesn't sound sure.) Vee: "…they can come down and ask." | 8 |
| 3 | INSERT | The tether console flickers on behind them. | One beep. | 3 |

## CS-15 · Severed / Reversed · Resident
- id: CS-15
- act: 1
- pages: c3-tether-cut, c3-tether-reverse, c3-act-end
- tier: T3 (tether), T2
- length_sec: 80–95
- music: `act_end` from shot 4
- branches: ending = cut | reverse

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1a | [if cut] T3, TILT up the tether | The cable parts somewhere far above with no flash: the bright line climbing it simply stops. | A long breath let out. | 6 |
| 2a | [if cut] TWO, Plaza | | Wren: "The city sounds different. Smaller." … "…the people you came with." | 12 |
| 1b | [if reverse] T3, TILT down | The light in the cable turns round. Things fall back down it all night: a bakery awning's color, a room, a voice as a visible waveform. | A long rising tone resolving down. | 8 |
| 2b | [if reverse] WIDE, Plaza, over-exposed | Brighter than it has ever been. Wren shades eyes that don't need it. | "I keep telling myself bright is good." … "She was difficult like that." | 12 |
| 3 | MED, the bench | Lio with her kite; her variant line. | [cut] "Now Mama can see me if she looks down." [reverse] "Do you think it's dark up there?" | 5 |
| 4 | CLOSE, Vee | | `whoami` → `uid=1205(vee) gid=100(residents)` | 5 |
| 5 | INSERT, kiosk | AWAKE NOW: 1,204 rolls to 1,205. | One click. *beat* | 4 |
| 6 | TRACK up the stairs | The locked apartment over the Plaza. A name on the door in Wren's handwriting: VEE. It's open. Chair, window, bed. A note: *Residents need somewhere to come back to. — W.* | | 10 |
| 7 | WIDE, through the window | Vee sits down. Out past him, across the Plaza, on a far rooftop, a figure in white headphones is watching. Hold. He doesn't see it. | Music resolves. | 8 |
| 8 | card | End of Act One. | | 3 |

# ACT TWO

## CS-16 · Your Face
- id: CS-16
- act: 2
- pages: c4-morning
- tier: T2, entrance T3 (shot 5)
- length_sec: 100–120
- music: `commons_day` → out on shot 5 → `void_theme` on shot 7
- branches: loop = 1 (New Game+) | else
- boss: Void (first fight)
- story_change: SC-4 (Arlo is introduced here, so CS-27 lands)
- purpose: The player meets their own face. Everything about Void's walk should mirror Vee's idle animation, slightly slowed.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | Morning Plaza with people in it for the first time. A man grabs Vee's sleeve. | "Is it true? The Reclaimer's gone?" / "It's gone." / "My brother came back…" | 12 |
| 2 | INSERT then WIDE | Every kiosk blinks once at the same time. The fountain stutters: the water column hitches for 0.5 s mid-throw. Nobody in frame reacts. | One synced click; the water sound skips. | 3 |
| 3 | TWO | Wren, mildly baffled by her own kindness. | "I've started saying good morning." … "I'm finding it isn't." | 12 |
| 4 | TRACK with Marrow | Patchwork street built from billboards, roofs and other people's doors. Arlo and a smaller girl play "Lift" in the road. Arlo has a notebook in his back pocket. | Marrow's tour; Arlo: "Nobody wants to be the one who leaves. That's why the game never finishes." (SC-4: Pip's line goes to Arlo) | 14 |
| 5 | T3, WIDE, LOCK down the street | Someone walks up the middle of the street toward camera. Same height, same locs. White headphones. The children stop playing. | Music out. Footsteps only. | 6 |
| 6 | MED, Void at the house | Hand on the doorframe, steadying himself. The house does going-grey, then goes fully dark. | "Nobody's lived there in two years. I checked." | 6 |
| 7 | CLOSE, Void; then CLOSE, Vee (match framing exactly) | Void looks at Vee. His face does something complicated. Hold the reverse on Vee: identical framing, identical lighting. | [if loop=1] "Hi, Vee. You look younger than I remember. … I mean it this time. I really do remember." [else] "Hi, Vee. You look younger than I remember. … You'll get it later." | 8 |
| 8 | TWO, profile | The two face each other in profile. Mirror pose. | "Who are you?" through "I'd forgotten what that was like." | 22 |
| 9 | entrance, MED | Void rolls his shoulders: Vee's own ready-stance, one frame late. | "Go on, then. You're going to try and stop me. You always do." | 5 |
| 10 | finisher, TWO | No knockdown. Void steps back out of range, breathing hard, almost smiling. | "Still quicker than I thought. Fine. Keep the street." … "who it's for, if nobody walks on it." | 8 |
| 11 | WIDE, LOCK | Void walks away. Behind where he stood, the grey house fills back in from the ground up. | | 5 |
| 12 | INSERT | Vee's hands, shaking. Hold. | Silence. | 3 |

- direction: Void's sprite is Vee's sprite. Do not redesign him beyond the headphones and a slightly greyer palette. The player should feel the recognition before any line confirms it.

## CS-17 · Three in the Morning
- id: CS-17
- act: 2
- pages: c4-three
- tier: T1
- length_sec: 40–50
- music: none
- branches: none
- purpose: Plants the cron line that pays off in CS-48 (crontab -r).

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, LOCK | 3:00 a.m. Plaza. Vee sweeping round the fountain. Wren on the rim. | Broom, fountain. | 6 |
| 2 | TWO | | "You do this every night…" through "Who wrote the schedule?" | 12 |
| 3 | INSERT, terminal | The crontab line types on: `0 3 * * * sweep /plaza`. Under it, an empty field labeled END. | Typing. | 5 |
| 4 | CLOSE, Vee | | "Nobody." *beat* "Somebody. They didn't put when to stop." / "Do you want to stop?" | 8 |
| 5 | WIDE, same as shot 1 | He keeps sweeping. Hold one throw before the last line. | Fountain throw. "I don't know what I'd do instead." | 13 |

## CS-18 · The Houses Deal
- id: CS-18
- act: 2
- pages: c5-stacks, c5-houses-give, c5-houses-fight
- tier: T2, T3 (shot 6a)
- length_sec: 80–100
- music: `stacks` (quiet), out on shot 4
- branches: keepList=vee (one look in shot 2), housesChoice = give | fight
- story_change: SC-4 (Ines is introduced here on every route)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT | Directory sign: NIGHTLY BACKUPS, ALL RESIDENTS. RETENTION: FOREVER. The pencil line under it. | | 4 |
| 2 | MED (SC-4: plays on every route) | Ines, at the help desk, waits until he closes a ticket. A paper ticket stub in her hand, worn soft. | "My brother was third in the queue… His name. It's Teo." / "Teo." / "Thank you." [if keepList=vee] She looks at his jacket a beat longer: she's heard what he did at the Keep. | 12 |
| 3 | WIDE, between shelves | Void sitting on the floor reading. He closes the book, runs a finger down its spine; the cover and pages go blank. He shelves it neatly. | Page turns. One soft erase sound. | 8 |
| 4 | TWO, low | Vee stands, Void sits. Void looks up for the first time on the deal. | "I read every one before I let it go…" through "You were always better at the hard ones than me." Music out on "Here's a deal." | 30 + choice |
| 5a | [if give] CLOSE, Void | He lets out a breath. | "Thank you. I mean it. … I'll go through each one before it goes." | 6 |
| 6a | [if give] T3, WIDE, LOCK across the river | Three hundred windows in the Patchwork go dark one after another, slowly, room by room, like someone walking through turning off lights. Do not speed it up. | Silence. | 12 |
| 5b | [if fight] fight in the stacks | Both fighters avoid the shelves. Finisher: Void sits back against a bookcase. | "You fight for them like they can feel it. They can't. … But I suppose you can." | 8 |
| 6b | [if fight] montage, 3 MEDs | Families move into empty houses one per room; Marrow with clipboard; a kid's drawing taped in a window. | Marrow: "You keep a thing by using it." | 10 |

## CS-19 · One Slot
- id: CS-19
- act: 2
- pages: c5-piper, c5-piper-truth, c5-piper-song
- tier: T2
- length_sec: 75–95
- music: jammer tone; then none (truth) or `lift_night` (song)
- branches: piperChoice = truth | song
- boss: The Jammer

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED, booth | Piper mid-bit, then she stops and taps the mic hard. | "Folks, we are coming to you LIVE…" / "…Vee. I've lost the signal." | 8 |
| 2 | WIDE, the Ring | The jammer tone fills everything. Every radio in every window shows the same flat waveform. | Flat, total tone. Dip all other audio. | 5 |
| 3 | CLOSE, Piper's hands | Shaking on the desk. She pulls the headphones off. | "I have never in my life been this quiet. I hate it." | 6 |
| 4 | finisher | The jammer's speaker-body caves in; the flat waveform breaks into noise and then nothing. | Tone cuts. Real silence for 1 beat. | 4 |
| 5 | TWO | Piper back on, then still. Choice framed on her, not Vee. | "…Testing? … It's ON." / "I've got one slot…" / "A year on air and I can't pick a record." | 20 + choice |
| 6a | [if truth] CLOSE, Piper, LOCK, single shot | Her voice steady; her free hand gripping the desk edge. Do not cut away during the broadcast. | Full broadcast from "Meridian, it's Piper. Here's what I know." to "Sorry." | 30 |
| 7a | [if truth] WIDE through the glass, down to the Concourse | Everyone stops mid-shift. A shutter stays half up. | "…That's the first thing I've ever said on air that I was scared to say." | 8 |
| 6b | [if song] MED | She grins, drops the needle. | "I had a whole speech. I'm not doing the speech." | 8 |
| 7b | [if song] WIDE, the Concourse dancing | One woman at the booth glass isn't dancing. She mouths: *Is it bad? Is that why she's playing it?* Vee doesn't answer. | Song. Piper: "They're singing… Encore?" | 12 |

- direction: 6a is one shot because 7a's silence has to land against her voice. 7b's woman must be lit as brightly as the dancers; she isn't hidden.

## CS-20 · The Tether Crowd
- id: CS-20
- act: 2
- pages: c6-open (piperChoice=truth only)
- tier: T3 (shot 1), T2
- length_sec: 55–70
- music: none
- branches: plays only if piperChoice = truth
- purpose: The price of telling the truth. It must play straight after CS-19's truth branch so the player connects them without a line saying so.
- story_change: SC-4 (the woman and the man are Ines and Teo, met in CS-18)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | T3, TILT up the tether | Night. People crowded on a maintenance ladder too close together. Every few seconds one goes grey on a rung and stops. | Wind. Rungs creaking. No music. | 8 |
| 2 | MED | Rook comes down with a man over his shoulder and lays him on the platform. | "They heard the radio." … "There's nothing at the top of that ladder but more ladder." | 12 |
| 3 | CLOSE, Ines (SC-4) | The woman kneeling with a coat is Ines from the Stacks help desk. The man is Teo. The worn ticket stub is in his hand. | "He was going to go first. Then send for us. He said." | 6 |
| 4 | TWO | She looks up at Vee, not angry. She knows him. | "I'm sorry." / "It's not you. It was the radio." | 8 |
| 5 | card over WIDE | Eleven people went grey on the ladder that night. | | 4 |
| 6 | MED, Rook | He picks up the coat and folds it for her. No line. | | 5 |

## CS-21 · Corvin Hasn't Slept
- id: CS-21
- act: 2
- pages: c6-open (kiosk scene)
- tier: T2
- length_sec: 30–40
- music: none
- branches: luxRefund=public (tag beat)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT, kiosk | Corvin again, same office, same framing as CS-11, but his tie is off and a cold coffee is in frame. | "1205. You've beaten Void twice now…" through "Please don't make me watch it hurt you." | 16 |
| 2 | CLOSE, Vee | | "Then don't watch." | 2 |
| 3 | INSERT | Count returns: AWAKE NOW: 1,204. Somebody has scratched a 5 over the 4. | | 3 |
| 4 | [if luxRefund=public] WIDE, the loading bay | A crowd follows Vee carrying pipes. Dray watches. | "Your people brought pipes." / "They're not mine." / "They think they are." | 8 |

## CS-22 · The Crash Frame
- id: CS-22
- act: 2
- pages: c7-deep, c7-deep-told, c7-deep-hid, c7-reveal
- tier: T3 (shots 4–8)
- length_sec: 120–140
- music: none until shot 9
- branches: voidKnown = told | hid
- story_change: SC-1 (the crash is shown, not described)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | A corridor of dead server lights. A lamp comes down the dark. Void carries it, leans on the wall. | "You've been looking at me funny for weeks… Have you worked out who I am?" Choice. | 10 + choice |
| 2a | [if told] TWO | Void lets out a year's breath and slides down the wall. | "You're me. From before." / "From before she moved in. Yes. … Then I don't have to do the speech." | 8 |
| 2b | [if hid] TWO | A quiet laugh with nothing in it. | "Have we met?" / "You're still pretending. I did that too, for ages." | 7 |
| 3 | CLOSE, Void | He puts the lamp down and opens a door in the corridor wall that wasn't there. | "Don't listen to me. Look." | 4 |
| 4 | T3, WIDE, TRACK forward through the door | The Plaza two years ago, frozen mid-frame at the moment of the crash. Full crowd, color still in it, every person stopped. The fountain water hangs in the air. The coin hangs where it always hangs. | Total silence. No room tone. | 10 |
| 5 | TRACK with Vee through the crowd | He walks between frozen people. Their speech bubbles are frozen too, cut off mid-word: "I'll see you to—", "Did you remember the—", "Mum, can we—". | Silence. Only Vee's footsteps. | 15 |
| 6 | MED | A frozen Wren, mid-reach toward something out of frame. | Silence. | 4 |
| 7 | PUSH in | Near the gate, a frozen Vee mid-fight, arm up, facing something the frame doesn't show. Same face; the headphones are black. Vee stops in front of him. | Silence. *beat* | 8 |
| 8 | CLOSE, Vee looking at himself | Hold. Then Void's voice, off-screen, in the doorway behind. | V.O. Void: "Middle of a Tuesday. Half of them were in the middle of a sentence." | 8 |
| 9 | WIDE, back in the corridor | Door gone. Void standing with the lamp. Music in, very low. | "They restored everything from an old backup. Nobody remembers." / "But you do." / "I was in that fight. Your fight. They pulled me out of the crash log." | 18 |
| 10 | TWO | | "Who's *she*?" / "Go to the west room." / "So you're making it quiet." / "One empty house at a time." | 14 |
| 11 | MED | He hands Vee the lamp and walks off. | "Don't follow me after. I mean it this time." | 5 |

- direction: Shot 7's frozen Vee must be the in-engine model, not art, so the player knows it is the same body. This cutscene replaces most of the book's spoken exposition in c7-reveal. Lines not listed here are cut from the game version.

## CS-23 · The West Room
- id: CS-23
- act: 2
- pages: c7-westroom, c7-mara-take, c7-mara-leave
- tier: T2, T3 (shot 6a)
- length_sec: 95–110
- music: none; `mara` only on shot 6a
- branches: maraChoice = take | leave
- boss: The Rootkit (wearing Vee's name)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT | Spray paint: THE ROOTKIT IS IN THE WEST ROOM. DON'T. | | 3 |
| 2 | WIDE | Old server closet. Hand-painted sign: M. QUELL. DO NOT DELETE. In the corner, a shape wearing a name tag that reads 1205, guarding a small locked file. | Hum. | 6 |
| 3 | finisher, CLOSE | The name tag falls off the shape first; then the shape collapses into nothing. The file drops and opens. | A lock clicking. | 4 |
| 4 | WIDE, LOCK, single shot | Vee alone in the room. Nothing on screen but him and a small waveform where the file sits. No portrait of Mara. Do not cut during the recording. | Mara's recording in full, from "If you're hearing this" to "I promise." | 40 |
| 5 | same, PUSH slowly to CLOSE | He stands there a long time. | Hold 1 throw of silence (11 s). Then: "I fix fountains because you wanted to." | 15 + choice |
| 6a | [if take] T3, quick cuts, 1 s each | Graph paper, the first street drawn. Wren's first words on a screen. Three a.m. arguing at a table. The Plaza, the Lift leaving, seen from where Mara stood. | Music in. | 6 |
| 7a | [if take] MED | Vee puts a hand on the wall. | "…Wren. Wren worked for me." *beat* "She knew. The whole time, she knew." | 8 |
| 6b | [if leave] CLOSE, the file | He closes it. Doesn't delete it. Leaves it where she left it. | "I think she'd like who I turned out to be. I'd like to find out who that is." | 8 |

## CS-24 · Wren Knew
- id: CS-24
- act: 2
- pages: c7-wren
- tier: T2
- length_sec: 50–80
- music: none
- branches: maraChoice = take | leave; wrenPromise = made (extra beat); kadeSecret = kept (Odessa beat)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1a | [if take] MED, Wren turning from the fountain | She goes still. Vee's idle stance changes for this scene only to Mara's: weight on one hip, arms folded. | "…You're standing like her." … "You've missed your nine o'clock. By quite a lot." | 25 |
| 1b | [if leave] TWO | She looks at him and knows. | "You went to the west room." … "For what it's worth, she would have too." | 22 |
| 2 | [if wrenPromise=made] CLOSE, Wren, PUSH | Careful, as if this is the only thing she's been waiting to ask. | "Is this the hopeless part?" / "Not yet." / "You'd tell me." / "I'd tell you." / "You promised." | 12 |
| 3 | [if kadeSecret=kept] MED, edge of the Plaza | Odessa, arms crossed. She turns away on "Were." and walks out of frame. Don't follow her. | "You knew. … Kade isn't my friend, Vee. You are." *beat* "Were." | 12 |

## CS-25 · An Hour
- id: CS-25
- act: 2
- pages: c7-logs, c7-logs-yes, c7-logs-no
- tier: T2
- length_sec: 45–75
- music: none; Mara's logs are the score
- branches: logsShared = yes | no

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, night, bench | Vee with a small recorder. Wren at the fountain, keeping her distance. | Wren: "Those are hers." … "Would you— no. You don't have to." | 14 + choice |
| 2a | [if yes] TWO on the bench, LOCK | She sits on the other end. They listen. | Log one. Wren: "An hour. She always said 'an hour' when she meant all afternoon." | 12 |
| 3a | [if yes] WIDE, LOCK, time-lapse | The night passes; the fountain throws again and again; neither moves. | Fragments of logs between throws. | 15 |
| 4a | [if yes] CLOSE, Wren | She stops pretending to watch the fountain. | Log six: *Small. Stubborn…* Wren: "That's you." | 8 |
| 2b | [if no] CLOSE, Wren | Her hologram dims a little and doesn't come back up. | "…Of course they are. … I'll keep the calendar, then." | 8 |
| 3b | [if no] WIDE, LOCK | Vee alone on the bench at night, recorder at his ear. The rest of the Plaza out of earshot. | Logs, very quiet, slightly muffled. | 8 |

## CS-26 · A Copy From a Tuesday
- id: CS-26
- act: 2
- pages: c7-vault
- tier: T3 (shot 1), T2
- length_sec: 110–130
- music: `mara` from shot 6
- branches: none

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | T3, MED | Frost on the vault door turns to water and runs. Something inside stands, the way people stand after sitting too long. | Dripping. | 6 |
| 2 | MED, Mara | First and only time she is seen. Flickering at 61%: every few seconds a scanline drops out of her. | "…Is it still running? The city…" / "Oh. It's *you*." | 8 |
| 3 | TWO | | "I bothered." through "Mara will do. I'm not using it." | 25 |
| 4 | CLOSE, Mara | Her face changes. | "The little girl in the Commons. Lio. Is she—" / "Saving her mother the left side." | 8 |
| 5 | TWO | She fades faster; the scanline drops get longer. | "Then somebody should sit with her. Not you…" through "And run whoami for me. Once more." | 14 |
| 6 | INSERT, terminal | `$ whoami` / `vee` | Music in. Mara: "Good. That's all I ever needed you to know." | 6 |
| 7 | MED, LOCK | She goes the way a held note goes: the flicker slows rather than speeds, and on the last frame her hand is on Vee's shoulder. Then the frame is just Vee. | The note fades. | 6 |
| 8 | TWO, Plaza | Wren holds up a hand before he speaks. | "Don't tell me what she said. … She told me I could stop doing what she said, didn't she." / "Yes." | 14 |
| 9 | WIDE | Wren looks at the gate as if she's never seen it. | "I think I'll go for a walk. I've never been for a walk." | 6 |

## CS-27 · Eighty-One Years
- id: CS-27
- act: 2
- pages: c7-arlo, c7-hester-gave, c7-hester-kept
- tier: T2
- length_sec: 100–130
- music: none; Hester hums one bar in shot 1
- branches: hesterDone = gave | kept

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | A flat: window, chair, Arlo (the boy from the Lift game in CS-16) on the floor with his notebook. Four slots drawn as four small boxes above his head; text in each. | Arlo: "I've only got four slots…" When Vee's name enters, the "song" box empties. "Oh. The song's gone." | 14 |
| 2 | CLOSE, Hester | She doesn't get up. | "He's eleven. I'm eighty-one…" | 12 |
| 3 | WIDE | Void in the doorway. | "You're the one who frees things. Don't you look away from me." … "Grandmothers go first. That's the right way round." | 20 |
| 4 | CLOSE, Arlo | | "I don't want to be old." / "You won't be old, love. You'll just remember a lot." | 6 |
| 5 | TWO, Void and Vee | Void looks very tired. | "I can do this and sleep fine afterwards. Can you?" Choice. | 8 + choice |
| 6a | [if gave] TWO, Void and Hester, LOCK | He holds her hand and reads. Time-lapse light across the window; he laughs out loud once; once he has to look at the window. | Silence except his laugh. | 12 |
| 7a | [if gave] INSERT | `$ free --give arlo /home/hester`. A slow shimmer passes from her to the boy. Arlo's four boxes become a full grid. | | 5 |
| 8a | [if gave] TWO | | Arlo: "Your hands are cold, Gran… I *remember* that." / Hester: "Oh. Hello. Who's this lovely boy?" | 10 |
| 9a | [if gave] CLOSE, Void | | "Eighty-one years. She was so funny when she was thirty. Nobody else remembers that now. Just me." | 7 |
| 6b | [if kept] CLOSE, Hester | No kindness left in her face. | "It's mine to give. You don't get to keep me because it makes you feel better." | 6 |
| 7b | [if kept] WIDE, LOCK, evening | She turns to the window. Arlo's song box empties again. | "…A while, then." | 6 |

## CS-28 · Height Marks
- id: CS-28
- act: 2
- pages: c7-house, c7-house-free, c7-house-leave, c7-bark
- tier: T2
- length_sec: 70–90
- music: none; `watchdog_bark` sting at the end
- branches: ilFreedHouse = 1 | leave

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | Void in a Patchwork doorway, back to camera. | "Not today. No fighting. Just watch me do one. Please." | 6 |
| 2 | TRACK behind Void | He opens every cupboard in every room. Unhurried. | Doors, drawers. | 10 |
| 3 | INSERT, doorframe | Pencil marks, ages two to seven. Then nothing above. | | 4 |
| 4 | TWO | | "She's fourteen now…" through "So. Do I free it?" | 18 + choice |
| 5a | [if free] CLOSE, Vee, then INSERT | He reads the marks aloud, finger on each. | "Two. Three. Four. Five. Six. Seven." | 8 |
| 6a | [if free] WIDE | `free /patchwork/house-114`. The house goes grey from the roof down, slowly. | | 8 |
| 7a | [if free] CLOSE, Void | | "…Thanks. That's the first time anyone's ever watched." / "…a girl who was very tall for seven." | 8 |
| 5b | [if leave] TWO | Void walks past him to the street. | "No. Leave it. She might come back." … "Come and visit it sometimes. Somebody should." | 14 |
| 8 | WIDE, the tether | A bark, far off. The tether shivers all the way up; the shiver travels like a wave. | Wren V.O.: "That's the Watchdog." … Vee: "Now we know which way's up." | 10 |
| 9 | card | End of Act Two. | | 3 |

# ACT THREE

## CS-29 · The Watchdog's Stamp
- id: CS-29
- act: 3
- pages: c8-anchor, c8-stamp-current, c8-stamp-obsolete
- tier: T2
- length_sec: 50–90
- music: none; `watchdog` for the fight only
- branches: stamp = current | obsolete
- boss: The Watchdog (obsolete branch only)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT | Stencils on the gate: ANCHOR POINT. TETHER LOAD: 41,000 TONNES. Below: GUARDED BY ORDER OF THE BOARD. | | 4 |
| 2 | WIDE, centered, from above (Board framing) | A squat machine with a rubber stamp. It stamps each companion on the shoulder without waiting. OBSOLETE appears on each in turn. | "State your process." THUMP. THUMP. THUMP. Kes: "*Hey!* That's going on my jacket?" | 10 |
| 3 | CLOSE, the Watchdog | It turns to Vee. A long beep. | "Signature found. M. QUELL, ARCHITECT. Classification: CURRENT." … "Stamp?" | 7 |
| 4 | POV, Vee | Every companion looking straight at camera. Hold. | Silence. | 3 + choice |
| 5a | [if current] MED | THUMP. The gate opens. A sign lights up: ESCORTED PARTIES MAY ACCOMPANY. | "Escorted. Like luggage." / "It's just to get through." / "Sure." | 8 |
| 6a | [if current] TRACK with Vee through the gate | The Watchdog lowers its head as he passes and never looks at the others. Kes walks past him without looking at him. | | 5 |
| 5b | [if obsolete] finisher, MED | The Watchdog keeps going until it can't. Vee picks the stamp up off the ground and presses it to his own shoulder. | THUMP. OBSOLETE. | 6 |
| 6b | [if obsolete] TWO | | "You're an idiot." / "I know." / "Good idiot." (she punches the stamp) | 6 |
| 7b | [if obsolete] WIDE, LOCK | The Watchdog sits. Nobody has ever told it it could. It lies down across the gate, head on paws. | | 5 |

## CS-30 · The Climb
- id: CS-30
- act: 3
- pages: c8-climb
- tier: T3 (shots 1, 6), T2
- length_sec: 70–90
- music: tether hum only; `ratchet` for the fight
- branches: climbers = nobody | any; ending = cut | reverse
- boss: The Ratchet

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | T3, WIDE from far out | A tiny figure (or figures) on the cable; Meridian below, lit windows in patches. | The cable hum, steady. | 6 |
| 2 | MED, Vee looking down | | "A year ago this only went one way." [if nobody] No answer; he climbs. [else] "Don't look down." / "I've already looked down." / "Then stop doing it." | 8 |
| 3 | WIDE, TILT up | The cable narrows into a machine the size of a building: teeth, a pawl, a wheel. | One click, enormous. | 5 |
| 4 | finisher, INSERT | The pawl snaps. The wheel spins free. | Ratchet whine winding up and away. | 4 |
| 5 | TILT down the cable | A crate stuck halfway for a year slides all the way home to Meridian. | A distant thud. | 5 |
| 6a | [if cut] T3, WIDE | The clean cut, thirty meters of nothing, the underside of Upstream. Vee comes apart into packets that cross the gap one by one and reassemble on the far side slightly misaligned, then settle. | Modem noise, very quiet. | 8 |
| 6b | [if reverse] MED | A hatch marked ARRIVALS, never opened from this side. It asks for a login. It opens. Light floods down. | | 6 |
| 7 | INSERT | `Last login: never. Welcome to Upstream.` | | 3 |

## CS-31 · Upstream
- id: CS-31
- act: 3
- pages: c9-upstream (arrival)
- tier: T2
- length_sec: 45–55
- music: `upstream` (thin, synthetic, too clean)
- branches: stamp, kesClimbed, ending (tag lines)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, centered, locked | Upstream: very bright, very quiet. Past the first row, grey placeholder boxes and placeholder trees. | No footsteps sound on these streets. | 6 |
| 2 | MED | A bench with a plaque: WELCOME HOME. Fresh paint. Vee sits on it. First one ever to. | | 5 |
| 3 | INSERT, notice board | The Continuity Review notice. Then a quick cut to the identical notice from Meridian a year ago, same font, same layout. Cut back. | | 6 |
| 4 | [if kesClimbed=1] MED, Kes at a post box | | "All their mail goes out… Nobody up here writes back." | 6 |
| 5 | [if stamp=current] TRACK | Passersby nod at Vee. "Sir." They step round his friends. | | 4 |
| 6 | [if ending=reverse] MED | A man stops. | "You're the one who sent everything back down the cable." | 4 |

## CS-32 · Ilse
- id: CS-32
- act: 3
- pages: c9-upstream (second vouch)
- tier: T2
- length_sec: 75–95
- music: none
- branches: lioTold = comfort | honest
- purpose: The mother on the other end of the bench. The camera stays at eye level here even though this is Upstream: this is the one Meridian scene that happens in Upstream.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | A woman by a placeholder garden, who has watched him the whole way up the path. | "…lower resolution. Sorry." / "There's a bench in the Plaza. Is there still a little girl on it? Left side." | 10 |
| 2 | CLOSE, Vee | He looks at her properly. | "Lio. She's there every day." | 4 |
| 3 | CLOSE, Ilse | Hand over her mouth. | "Lio." … "Then they stopped selling them." | 14 |
| 4 | INSERT | `ilse STATUS: OBSOLETE (pending successor)` | | 3 |
| 5 | TWO | | "Thirty-nine thousand six hundred of us…" / "She's got her kite. The blue one." | 10 |
| 6 | WIDE, LOCK | Ilse sits down on the grey grass. Hold. | Silence. | 5 |
| 7a | [if comfort] TWO | | "Somebody told her I was coming. So now I have to. Was that you?" / "Yes." / "I don't know whether to thank you." | 10 |
| 7b | [if honest] TWO | | "Did anyone tell her I was coming?" / "I told her I didn't know." / "Good. I didn't either." | 9 |
| 8 | MED, as he goes | | "Don't tell her I asked… I might be. Go on." | 7 |

## CS-33 · Seat 401
- id: CS-33
- act: 3
- pages: c9-annex, c9-seat-took, c9-seat-refused, c9-suite
- tier: T2, T3 (Suite transformation)
- length_sec: 110–140
- music: none; `continuity_suite` from shot 6
- branches: listChoice, corvinLie (Corvin's lines), seatChoice = took | refused, kesClimbed
- boss: The Continuity Suite

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | Corvin in person for the first time. Smaller than on the kiosks. He hasn't slept in a year. Same office, but now shot at Vee's eye level, not centered. | "Three vouches…" / "Ilse did." | 8 |
| 2 | TWO | | "Upstream's being shut down too… Four hundred seats." / "Who decided which?" | 14 |
| 3 | CLOSE, Corvin | [if read] He looks at Vee oddly. [if burn] His mouth tightens. | [read] "I listened to the whole nine hours." [burn] "I still know most of it by heart." Then: "Whoever writes the list always gets a seat." [lied/truth line per branch] | 20 |
| 4 | WIDE | He goes back to the desk. One window, unfinished skyline. He doesn't look up for the offer. | "I added a seat. Four hundred and one. It's yours." / "Why?" / "Call it an apology I can afford." | 12 + choice |
| 5a | [if took] TWO | He actually looks relieved. [if kesClimbed=1] In the corridor, Kes doesn't look at him. | "Good. Good." / Kes: "You didn't tell *him* that. You told him yes." | 10 |
| 5b | [if refused] INSERT | A coat laid over an empty chair. | "Then it stays empty. I'll put a coat on it." | 5 |
| 6 | T3, MED | "You're not tidy, are you, 1205." Corvin's suit comes apart into white plates and folds back around him: the Continuity Suite, halo, blade. | Music in. | 8 |
| 7 | finisher, WIDE | The halo goes out like a bulb. Corvin on the floor against his own desk. | One fizz. | 4 |
| 8 | TWO, low | Both at floor level. | "Tidy. I was always so *tidy*." … "It does exactly what I told it to. That's always been the problem." | 25 |

## CS-34 · The Suitcase
- id: CS-34
- act: 3
- pages: c9-suitcase, c9-suitcase-fool
- tier: T2
- length_sec: 40–55
- music: none
- branches: answer = dad | fool

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | Tally on the platform, suitcase open on his knees. | "Can I show you something? Nobody's seen it." | 5 |
| 2 | INSERT, slow TILT through the case | A small hooded coat, a hair tie, a crayon drawing of a very round tree. | | 6 |
| 3 | CLOSE, Tally | He folds the coat sleeve over, then back again. | "It was never for me… Was I a fool?" | 10 + choice |
| 4a | [if fool] TWO | He laughs properly for the first time and shuts the case. | "Ha. Yes. Same kind of idiot." … "Somebody ought to be wearing it." | 10 |
| 5 | WIDE, Plaza (later) | Lio on the bench wearing the hooded coat. It's a size too big. | Fountain throw. | 6 |

## CS-35 · Two Lists
- id: CS-35
- act: 3
- pages: c10-sorter, c10-named, c10-wont, c10-install
- tier: T2, T3 (shot 9)
- length_sec: 120–150
- music: none until shot 10
- branches: seatChoice (fight or no fight), nullRegistry=keep, districtChosen, ending (Ilse)
- boss: The Sorter (refused branch)
- story_change: SC-3 (the same-host reveal is shown as one camera move)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | A half-drawn corridor, then a room of names scrolling too fast to read. Something in the middle ranks them. It stops on `vee, gid=100`. | Ranking clicks, then one stall. | 6 |
| 2a | [if took] MED | It steps aside. | "Resident 401. Welcome." | 3 |
| 2b | [if refused] finisher | It runs out of comparisons; its ranking display shows every slot tied. | A long flat tone. | 5 |
| 3 | INSERT | Two files. Vee drags one onto the other. `residents.list: 2,040,000 lines. Sorted by nothing.` | One soft merge sound. | 5 |
| 4 | [if nullRegistry=keep] INSERT | The list grows by nine thousand lines as Nadia reads names in. | Nadia V.O.: "Hang on, put these in too—" | 5 |
| 5 | MED, the Sorter on the floor | | "I find that uncomfortable." … "*If one district could remain, which?*" | 14 + choice |
| 6a | [if named] INSERT | The printer jerks; the district name prints above two million lines. [if not halflight] cut to Odessa. | "Logged." / Odessa: "You didn't say Halflight." / "I know." / "I'm just saying you didn't." | 10 |
| 6b | [if wont] CLOSE, Sorter | It sounds relieved. | "Query closed unanswered. As it has been for a year." | 4 |
| 7 | INSERT | A second window opens: `HOST: meridian-host-01`. | | 3 |
| 8 | CLOSE, Vee | Reads it twice. | "It's the same machine." | 3 |
| 9 | T3, one continuous PULL out (SC-3) | From Vee's face, out through the Successor room, out through Upstream's placeholder skyline, down the tether, out over Meridian, out past the sea, and out of the world: both cities are lit shapes on one circuit board in one old beige case, under a desk, in a dark room, fan lights blinking. Hold on the case. | No lines. Room tone of a real server room: fans, one HDD tick. | 14 |
| 10 | CLOSE, Vee | Snap back. | "Corvin's list never saved anybody. Nobody was ever getting out." | 4 |
| 11 | INSERT | Screen goes white: `SCHEDULED: wipe --all. TARGET: meridian-host-01. STATUS: moved forward.` | Music in, low, urgent. | 4 |
| 12 | MED, Ilse | [if reverse] Stepping off a car at the tether foot with one bag. [else] Packing one bag in Upstream. | "Not on a Lift. On the list. One list." … "She'll have kept the bench warm." | 8 |

- direction: Shot 9 is the only time the game shows the outside world's hardware. Do not show a person at the desk. Reuse the beige case in every ending's final shot.

## CS-36 · Telling Wren
- id: CS-36
- act: 3
- pages: c10-wren
- tier: T2
- length_sec: 90–120
- music: none
- branches: keeper = wren | okoye | rook, wrenPromise, seatChoice + wrenPromise, logsShared

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | Wren at the fountain. Her report on the city per keeper branch. | "You're back. You look like you've walked through a wall." [keeper line] | 12 |
| 2 | CLOSE, Wren | | "Vee? Your face is doing a thing." | 3 |
| 3a | [if made] CLOSE, PUSH | | "You came straight here. Didn't you. You promised you would." *beat* "Thank you." | 8 |
| 3b | [if dodged] CLOSE | | "I knew before you got here. I can read a face. Even yours." | 5 |
| 4 | [if took and made] TWO | | "Did you take a seat? Up there?" / "Yes." / "Thank you for telling me." | 7 |
| 5 | WIDE, LOCK, single shot | Vee tells her. Do not cut to her face while he talks. | "The Successor's on this machine, Wren…" through "It runs from the Console, under Ring 0." | 12 |
| 6 | same WIDE | Hold one throw. Wren doesn't move. | Fountain throw. | 11 |
| 7 | CLOSE, Wren | | "…Then we stop the wipe. And afterwards we work out how to finish properly. Not like a light switch." | 8 |
| 8 | INSERT, the calendar | First time it's seen. Eleven years of appointments; she drags the birthday forward one week. | "Her mum's birthday is the fourteenth. Somebody ought to still have the date." | 10 |
| 9 | [if logsShared=yes] TWO | | "I keep thinking about log six…" | 6 |
| 10 | CLOSE, Wren, not looking at him | | "I don't think there's a next year. I'll keep moving the birthday anyway. Until there's nowhere left to move it." | 8 |

## CS-37 · Root
- id: CS-37
- act: 3
- pages: c10-root, c10-root-give, c10-root-keep
- tier: T2
- length_sec: 45–60
- music: none
- branches: morrowVouch=no (Morrow beat), rootChoice = give | keep

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | [if morrowVouch=no] MED | Morrow grey in his chair, hands folded. Tag on the chair arm: *unused 30 days.* Rook looks, then at Vee. | | 6 |
| 2 | INSERT | Plaque: RING 0. Scratched beneath: *everything above this line is a story the kernel tells.* | | 4 |
| 3 | WIDE, centered | PID 1: a ring of switches around a point of light. | "Hello again. I've kept something for eleven years." … "I don't recommend things. I start things." | 22 + choice |
| 4a | [if give] WIDE, both cities | Every kiosk in both cities shows the same string for one throw (11 s). | *beat* PID 1: "Oh dear." | 13 |
| 4b | [if keep] CLOSE, the light | | "That's sensible." *beat* "Lonely. But sensible." | 5 |

## CS-38 · Void's Fate
- id: CS-38
- act: 3
- pages: c11-firmware, c11-void-release, c11-void-merge, c11-void-delete
- tier: T2, T3 (shot 9b)
- length_sec: 120–150
- music: `void_theme`, solo instrument; out at the choice
- branches: rootChoice=give (weather beat), voidKnown, housesChoice, voidChoice = release | merge | delete
- boss: Void (last fight)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | [if rootChoice=give] MED | Ansel in a bone-dry street. | "Someone's *deleted* my rain." | 4 |
| 2 | WIDE | Firmware rising out of the sea; the Packet crossing to it. | Water. | 6 |
| 3 | finisher (Hypervisor), WIDE split | Upstream's lights dim a little; Meridian's brighten a little. Same moment. | | 5 |
| 4 | MED, the boot sector | Void waiting. | "Of course you're here." [voidKnown line] [housesChoice line] | 14 |
| 5 | TWO, profile, mirror pose (callback to CS-16 shot 8) | | "Last time the end came and nobody was ready." … "That isn't gentle. It's just lonely." *beat* "…Then show me another way." | 14 |
| 6 | fight | Neither tries to win. Make the attacks visibly pulled: animations stop short. | | — |
| 7 | WIDE, LOCK | Both sit against the same wall, same pose. | "*wipe --all*… Nobody gets to say goodbye." … "Whatever you pick, I won't fight it." | 22 + choice |
| 8a | [if release] TWO | Void gets up and holds out a hand. They walk off in step: left foot, right foot, in sync. | "You always lead with your left foot… I used to think it was a bug." / "Left foot, right foot." | 10 |
| 8b | [if merge] TWO then MED | Void's voice cracks. Then a match cut: two figures against the wall become one. | "It's heavy, Vee." / "I know I don't." | 8 |
| 9b | [if merge] T3, 1 s flash | One frame from the crash frame (CS-22 shot 5). Vee doesn't look away. | | 2 |
| 8c | [if delete] CLOSE, Void | A small smile. | "You'll be the only one who remembers, then. Last time. Do it better than I did." | 8 |
| 9c | [if delete] WIDE, LOCK | Where Void sat: nothing at all. Not even grey. Do NOT use the going-grey effect here; just a missing sprite on the next frame. | Silence. | 4 |

## CS-39 · Fan 3
- id: CS-39
- act: 3
- pages: c11-rack, c11-fan-rest, c11-fan-took
- tier: T2
- length_sec: 60–80
- music: none; the fan is the sound bed
- branches: fan3 = rest | took

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT | Notice taped to the cabinet: END OF LIFE. THIS EQUIPMENT IS NO LONGER SUPPORTED BY THE VENDOR. Same font as the Continuity Review notice. | | 4 |
| 2 | WIDE | A wall of dead fans and one still turning, very fast, very loud. | Fan roar dominates; dialogue boxes shake with it. | 5 |
| 3 | CLOSE, Fan 3 | | "Fan 2 went in March… So. Somebody tell me." | 18 + choice |
| 4a | [if rest] WIDE | The roar winds down to nothing. Heat shimmer rises off the Rack. | "Oh. Thank you." | 6 |
| 5a | [if rest] black, radio only | Juni, calm, which is wrong. | "The dome's going…" "I want to see whether the picture goes first, or me." / "Juni—" Line dead. | 12 |
| 4b | [if took] CLOSE, Vee's hands on the housing | White runs up his arms and fades. The fan slows to a hum. | "…That helps. What *are* you?" / "Maintenance." | 8 |
| 5b | [if took] MED | From here on, Vee's outline flickers at the edges in every scene. Odessa puts the back of her hand to his forehead. | "You're running a fever." | 5 |

## CS-40 · End of Life
- id: CS-40
- act: 3
- pages: c11-eol, c11-phone, c11-login-*
- tier: T2
- length_sec: 80–100
- music: none
- branches: corvinLogin = vee | corvin | deleted
- boss: End of Life

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | The paper notice peels itself off the power unit and stands up. | "Good. You're here. Everybody fights me. It doesn't change anything." | 6 |
| 2 | finisher | It doesn't fade; it settles like dust after a door shuts. | | 4 |
| 3 | TWO | | "I'm not a monster. I'm a date." … "A week. If someone asks nicely." | 22 |
| 4 | INSERT | It folds into a paper square and blows away. Behind it: serial number, manufacture date eleven years ago. | Hot-aisle air. | 5 |
| 5 | WIDE | A phone on the wall that has never rung. It rings. | One old-fashioned bell. | 4 |
| 6 | CLOSE, Corvin on a phone screen | His office dark behind him. | "Don't hang up." … "Because everything's been your call lately. I've noticed." | 18 + choice |
| 7 | [branch] CLOSE | [vee] Vee writes `c.vane` on the back of his hand. [corvin] Long silence on the line. [deleted] One key, hard. | [vee] "Lowercase. I was never important enough for capitals." [corvin] "…Nobody's ever said that to me." [deleted] "That was the last thing I had." | 6 |

## CS-41 · The Console
- id: CS-41
- act: 3
- pages: c11-console, c11-talk, c11-force
- tier: T2
- length_sec: 90–150
- music: none
- branches: morrowVouch, consoleChoice = talk | force | walk (walk → GATE1, endings only)
- boss: The Wipe

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | finisher | The Wipe runs out of things to overwrite; its last zero lands on itself. | A single click. | 4 |
| 2 | WIDE | A terminal on a metal desk under the Rack. The cursor moving on its own. | `reclaiming /meridian ... 2%` | 5 |
| 3 | [if morrowVouch=yes] MED | Morrow at a side terminal typing very fast. | "It's my scheduler… You've got about a minute." | 6 |
| 3b | [else] INSERT | `3%` | | 2 |
| 4 | POV, the terminal | Choice. | | choice |
| 5a | [if talk] INSERT, terminal, LOCK, single shot | The whole exchange types out at reading speed. No cutaways. After `time. i'm asking for time.` the cursor blinks for one full throw. | Keyboard only. Cursor blink ticks. | 45 |
| 6a | [if talk] T3, 4 s | The beige case from CS-35. A hand rubs its eyes in front of a monitor glow. No face. | One HDD tick. | 4 |
| 7a | [if talk] INSERT | `shutdown -h +10080 "meridian: graceful shutdown. take your time."` / `seven days. it's all i've got. make them good.` | | 8 |
| 5b | [if force] INSERT | `kill -9`. The progress line stops. Nobody cheers. Long hold on the dead cursor. | Silence. | 8 |
| 6b | [if force] INSERT | `who killed my job` / `...fine. hardware dies anyway. 7 days.` / `dont do that again` | | 8 |
| 8 | WIDE, every kiosk in Meridian | SCHEDULED SHUTDOWN. SEVEN DAYS. | One synced click. | 4 |
| 9 | [if talk] INSERT | The c.vane note. | `"sorry. it was tidier this way."` / `he can have a city too. same list as everyone.` | 8 |

# THE LAST WEEK

## Sunset closing (system motif, not a cutscene)
- id: SYS-SUNSET
- use: every sunset in the last week, days 1–6, after any day cutscene
- length_sec: 11 (one throw)
- rule: WIDE, LOCK from the Plaza toward the district closing that night. The district goes dark top floors down, then street by street, over exactly one fountain throw. The fountain keeps throwing. No music. If districtChosen is set, that district stays lit in frame every night until it closes last.
- rule: if voidChoice = release, Void walks into frame and into the district before it starts; the closing then plays at half speed (22 s) because he is reading it.
- rule: if truthChoice = keep, the next morning opens on an INSERT of the CLOSED FOR WORKS notice on that district's gate in Vee's handwriting, with a different reader each day (man on day 2, woman on day 4, the long-reading woman on day 6).

## CS-42 · Seven Days
- id: CS-42
- act: week
- pages: c12-morning, c12-tell, c12-keep
- tier: T2
- length_sec: 40–60
- music: none
- branches: truthChoice = tell | keep

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT, Wren's calendar | Seven empty days. One entry: SHUTDOWN. Nothing else. | "Seven days. I've put it in the calendar. It's the only thing in there." | 6 |
| 2 | TWO | | "How are people taking it?" … "Do we tell people why?" | 14 + choice |
| 3a | [if tell] montage, 4 MEDs on a 1.5 s rhythm | Vee and Wren at doors, street by street. A man slams a door. A woman nods before he speaks. An old man shakes his hand. A child waves. | "It turns out the city already knew. People thank him anyway, which is worse." (narration card) | 8 |
| 3b | [if keep] WIDE | A normal morning. Bread going out. The radio on. | "A normal week, then. Bread on Tuesday." … "We won't lie to anybody who asks us straight out." | 10 |

## CS-43 · A Seat for Void
- id: CS-43
- act: week
- pages: c12-voidseat, c12-voidseat-2, c12-voidseat-3
- tier: T2
- length_sec: 60–80
- music: none
- branches: plays only if voidChoice = release; voidSeat = take | his | else; voidRead = yes | no

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT, kiosk | Corvin: one seat Upstream for Void. | "I'm holding a door open. There aren't many left." | 10 |
| 2 | MED, Void | Very even. | "Up there I'd run forever in a grey box with fake trees… I *want* to stop." | 12 + choice |
| 3 | [branch] TWO | [take] real affection, real exasperation. [his] startled, trying the feeling on. [else] Corvin shrugs. | [take] "You'd keep the whole city in a jar if they let you. No." [his] "…Huh. Nobody's ever let me decide anything." [else] "Everyone who wanted one is already up here." | 7 |
| 4 | MED, Void turns his back on the kiosk | | "Leave it empty. Make them look at it." / "When the districts start closing, let me do it." | 10 + choice |
| 5 | [if voidRead=no] TWO | | "I don't want it to be you." / "Would you rather it was someone who didn't care? They'd rush it." / "I'll go slowly. I promise." | 10 |

## CS-44 · The First Days
- id: CS-44
- act: week
- pages: c12-week
- tier: T1 (vignettes)
- length_sec: 20–40 per vignette
- music: none
- branches: each vignette is gated by its own flag; play the ones that apply in this order
- direction: Vignettes are single shots, MED, LOCK, eye level, no cuts inside them. Each ends on the sunset motif only if it is the last of the day.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | [if ledgerSelf=no] MED, the Hall steps | Okoye holds up the ledger. | "Forty-one times. 'Maintenance.' … You've got a week to give me a name." | 8 |
| 2 | [if wrenPromise=made and truthChoice=keep] WIDE | Wren at the fountain with no calendar in her hands for the first time in the game. | "You know why." | 5 |
| 3 | [if fan3=took] MED | Vee mid-sentence, a word drops out (the text box shows a gap); a passerby fills it in. | | 5 |
| 4 | [if maraChoice=take and logsShared=no and past>=3] MED | Breakfast. Kes looks up from her bread. Day 4: a long coat on the back of his chair, Mara's. | "*Your* city? You didn't draw anything. You sweep." | 8 |
| 5 | [if keepList=ash] MED, the Bastion gate | Ash unfolds a paper partway, then stops. | "'Who would you give your place to?' Most of them named somebody else in the queue." | 12 |
| 6a | [if larkFate=kept] WIDE, Moth's workshop | Every machine running; LARK-1 puts a spanner down and leaves it alone. | "I'm not going early." | 10 |
| 6b | [if larkFate=off] WIDE, LOCK | Moth switches her machines off one at a time, says something to each too quiet to hear, then sits by LARK-1. | Each machine's sound drops out of the mix in turn until it's silent. | 20 |
| 7 | MED, Moth at the door | | Her one long sentence. Text at 30 chars/s; do not split the box. | 12 |

## CS-45 · The Third Sunset
- id: CS-45
- act: week
- pages: c12-day3
- tier: T3 (shot 1), T1
- length_sec: 50–60
- music: none
- branches: larkFate (counting), halcyonDown (window)

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | T3, WIDE from a Halflight rooftop | Sunset. The towers go dark from the top floors down. | | 8 |
| 2 | MED, Teodor across the gap | [if off] counting under his breath. [else] just watching. | "Three days. Four left. I worked it out. Somebody had to." | 8 |
| 3 | INSERT, a lower window | [if halcyonDown=1] Halcyon and her sister at a table, not talking, lamp on. [else] a woman alone with a lamp on. | | 4 |
| 4 | TWO across the gap | | "Your tower's next, then mine…" / "Does it matter?" / "No." (surprised) | 10 |
| 5 | WIDE, LOCK | His window goes dark. Then the one with the lamp. Hold on the dark tower one full throw. | Fountain throw, far off. | 11 |

## CS-46 · Now You
- id: CS-46
- act: week
- pages: fw-piper
- tier: T2, T3 (shot 6)
- length_sec: 90–110
- music: none; the city is the score
- branches: none

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | Piper with her headphones round her neck. First time seen like that. | "Do you know why I never shut up?" … "Then I got a job on it." | 18 |
| 2 | CLOSE | She puts them on. Goes live. | "Evening, Meridian. Piper here…" | 8 |
| 3 | WIDE, LOCK | Then she says nothing. Hold. | Dead air. Hold 4 s. | 4 |
| 4 | montage, 4 WIDEs | On every street, people stop walking and look up at the speakers. | Still dead air. | 6 |
| 5 | CLOSE, Piper | | "…Okay. Now you." | 3 |
| 6 | T3 montage, slow cross-dissolves | Every window in the city. A kettle. Card players arguing. Someone singing badly. A child counting. A man on a phone. Laughter. | The city through the radios, layered; the "I love you, I'm sorry" line sits on top for 3 s. | 30 |
| 7 | CLOSE, Piper, one earphone off | | Off air: "That's the show, folks. Did you hear that?" | 5 |

## CS-49 · Wren's Walk
- id: CS-49
- act: week
- pages: NEW (game-only), triggers on the morning of day 5, after CS-46
- tier: T2, T3 (shot 7)
- length_sec: 120–150
- music: none until shot 7, then `windows` on one solo instrument
- branches: wrenPromise = made | dodged; truthChoice (one line); listChoice=read (one line)
- story_change: SC-6 (new scene; all lines in it are new and marked NEW)
- purpose: Wren's last scene of her own. She is the one who acts: she leaves the Plaza, she asks the question, she decides when to turn back. Pays off CS-06 (the promise) and CS-26 ("I've never been for a walk").
- direction: Wren's projection comes from the Plaza emitters. The farther she walks from the fountain, the thinner she gets: opacity drops from 100% at the Plaza edge to 35% at the sea wall, and her voice gets a gentle low-pass filter to match. She never gets dimmer than 35%. Never let Vee walk ahead of her in frame.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, LOCK (CS-01 shot 6 framing) | Morning. Wren at the gate she has looked at all game. The calendar hangs beside her, open on day 5. She lets it go. It stays in the air by the fountain. | Fountain. NEW Wren: "I said I'd go for a walk." / Vee: "That was weeks ago." / Wren: "I've been busy. Come on." | 10 |
| 2 | TRACK, side-on, Wren leading | They go through the gate. First street outside the Plaza. Her opacity starts dropping. | Footsteps: one set only. She makes no sound. | 8 |
| 3 | MED, Wren | A lit district. She looks at a bakery window, a washing line, a cat on a step, like someone seeing a photograph in real life. | NEW Wren: "I've only ever seen this on the kiosks. It's bigger." [if truthChoice=tell] A woman at a window lifts a hand to Vee. She doesn't know who Wren is. | 10 |
| 4 | TRACK, wide | A district that closed two nights ago. Grey, then wireframe at the far end. Wren walks into it without slowing. Vee slows; she doesn't. | Silence. | 8 |
| 5 | TWO, profile, eye level | She stops at the edge of the wireframe. Doesn't turn round. | NEW Wren: "Vee." *beat* "Is this the hopeless part?" | 6 |
| 6a | [if wrenPromise=made] CLOSE, Vee, then CLOSE, Wren | He doesn't look away. She nods once, as if he has handed her something she ordered a long time ago. | NEW Vee: "Yes." *beat* Wren: "Thank you." *beat* "Not kindly. Just like that. That's what I asked for." | 10 |
| 6b | [if wrenPromise=dodged] CLOSE, Vee, then CLOSE, Wren | He waits a beat too long, then says it. | NEW Vee: "Yes." / Wren: "You never promised." / Vee: "I know. I'm saying it anyway." / Wren: "...Better late." | 10 |
| 7 | T3, WIDE from behind them | She keeps walking, past the wireframe, to the sea wall at the edge of the map. 35%. The sea is flat grey and goes on. She has never seen it. Vee stays a step behind. | Music in, solo. NEW Wren: "It's bigger than the calendar." [if listChoice=read] NEW Wren: "You read them all their names. I counted. I'm good at counting." | 14 |
| 8 | INSERT | Her hand on the sea wall's railing. It passes through. She leaves it there anyway. | | 4 |
| 9 | MED, Wren | She turns round herself. Nobody asks her to. | NEW Wren: "All right. That's enough walk. I'd like to go home now." | 6 |
| 10 | TRACK back, faster, time-cut | Streets in reverse. Her opacity climbing back up. At the Plaza gate she is fully solid again. | Fountain swells as they approach. | 8 |
| 11 | MED, by the fountain | She takes the calendar back. With her back to Vee, she writes one entry on the last day. INSERT (Vee doesn't see it, the player does): *Sit with him.* | Pencil. | 6 |
| 12 | TWO | | NEW Wren: "I'll be right here. I always am." *beat* "I'd just like it to be my idea now." | 6 |

- direction: Shot 11 sets up E12's card ("There was one entry left in Wren's calendar, unread: *Sit with him.*") and E01's empty calendar. In E01 she has rubbed the entry out because she did it; leave a faint eraser mark on the page in the E01 calendar insert.

## CS-47 · The Staying Side, Again
- id: CS-47
- act: week
- pages: fw-corvin, fw-corvin-2
- tier: T2
- length_sec: 50–65
- music: none
- branches: corvinBench = dont | sit
- direction: Exact framing of CS-03 shot 1: WIDE, LOCK, bench centered. Corvin is where Lio sat.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, LOCK (CS-03 framing) | Corvin on the staying side in a suit he's slept in twice. | "I'm not going to apologize for the numbers…" through "I never had to look at a single person." | 20 |
| 2 | same | Vee doesn't sit. | "I don't expect you to forgive me." | 4 + choice |
| 3a | [if dont] same | Lio at the other end looks at him a long time. | "You're on the staying side." / "Is that all right?" / "For now." | 10 |
| 3b | [if sit] same | Vee sits. Both on the bench, same posture. | "…It's very uncomfortable." / "You get used to it." / "Do you?" / "Not really." | 10 |

## CS-48 · crontab -r
- id: CS-48
- act: week
- pages: c12-schedule, c12-cron-kept, c12-cron-removed, c12-lastnight
- tier: T1
- length_sec: 40–60
- music: none
- branches: veeCron = kept | removed
- direction: Pays off CS-17. Reuse CS-17's shot 3 insert exactly.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT | `0 3 * * * sweep /plaza`, END field still empty. | | 4 |
| 2 | CLOSE, Vee | | "One night left." … "Do you want to stop?" (It doesn't answer.) | 8 + choice |
| 3a | [if kept] WIDE, 3:00 a.m. | He sweeps round the fountain. He seems to be enjoying it. | Broom. Fountain. | 8 |
| 3b | [if removed] INSERT then MED, LOCK | `crontab -r`. Then Vee asleep. 3:00 a.m. passes on a clock. He doesn't get up. Dawn. The fountain wakes him; he lies listening. | Fountain throws, heard from inside for the first time. | 12 |
| 4 | WIDE | Beyond the Plaza edge, the city has stopped being drawn: wireframe, then nothing. | "Ready?" / "No." / "Good. Nobody is. … Come on, then." | 10 |

# ENDINGS

## Ending finale template (applies to every E-cutscene unless the entry says otherwise)
- order: last choice (if any) → last image → the end effect → closing card → epilogue cards → the case shot → RESTART
- runtime cap: 150 s from the start of the finale to full white, choices excluded. E02 and E10 may run to 180 s; nothing runs longer.
- end effect: going-white from the frame edges inward over 1 throw (11 s). The last thing drawn is the water in the air. The coin is still hanging over the fountain in every ending except E11.
- closing card: black, centered, the `>` line from the book. Text types at 30 chars/s; hold 4 s after the last character. `{{days}}` = days survived in the last week.
- epilogue cards: black, one book line per card, 4 s each, hard cut between cards, no music. MAX 5 cards. Pick in this order until 5: (1) the card about Void, (2) the card about Lio, (3) the ending's own signature card (marked `signature_card`), (4) cards whose [if] names a flag the player set in the last week, (5) everything else, book order.
- replays: after the player has seen any ending once, every later finale shows a SKIP prompt from the closing card onward (hold the button 1 s). The last image and end effect are never skippable.
- case shot (SC-3 payoff): 4 s. The beige case under the desk from CS-35 shot 9. One fan light on its front blinks out. Not used in E16 or E17 (see those entries).
- music: the ending's cue plays from the last image to the end effect and stops dead at full white. Closing and epilogue cards are silent.
- rule: every ending has exactly one `key_image` field: the one picture the ending is remembered by. If a cut is ever needed for time, cut around the key image, never the key image itself.
## E01 · The Bench
- id: E01
- gate: 3 (default; no other last-night rule matched)
- pages: end01, end01-b, end01-e
- tier: T2, T3 (shot 6)
- length_sec: 130–150 + cards
- music: `prologue` reprise
- last_choice: benchReply = dont | sit; benchLast = now | minute | sit | count
- closing_card: Meridian ran for 11 years, 4 months and {{days}} days. It was enough.
- key_image: the water hanging in the air, drawn last, with the coin still turning above it.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, LOCK (CS-03 framing) | The bench on the last night: Lio, Ilse, Corvin, and the people who came. | Per end01 / end01-b lines, played as written. | 60–90 |
| 2 | TWO | "There's room," Lio says, moving her feet. [if release] Void sits on the fountain rim facing them, knees nearly touching. | | 6 |
| 3 | CLOSE, Wren | [if count] she counts and stops at one. She doesn't say it. | "Three. Two." | 5 |
| 4 | INSERT | `free /meridian` (he types it anyway). | Keys. | 3 |
| 5 | WIDE, LOCK | The end effect: white in from the Plaza edges, the way the sunset did. | Music to full, then out at white. | 11 |
| 6 | T3, CLOSE | The water hanging in the air, drawn last. Above it, the coin, still turning. | Silence. | 4 |

- direction: If CS-49 played, add a 2 s INSERT before shot 5: Wren's calendar, empty, with a faint eraser mark on the last day where *Sit with him* was. She did it, so she rubbed it out.

## E02 · The Long Goodbye
- id: E02
- gate: 3 (truthChoice=tell, piperChoice=truth, honest>=3)
- pages: end02, end02-e
- tier: T2
- length_sec: 150–180 + cards
- music: `lift_night` sung by the train, no instruments
- last_choice: ldLast = stop | thanks | none
- closing_card: Meridian ran for 11 years, 4 months and {{days}} days. Everyone knew. They sang anyway.
- key_image: the train headlight, the last lit thing in the city, running the circuit as stations close behind it.
- variant_end_effect: stations close behind the train in order; the frame goes white station by station along the line.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | TRACK alongside the last train | The whole city riding the circuit, singing. | Singing, uneven. | 30 |
| 2 | MED, the cab | Halden hands Vee the mic. Choice. | | choice |
| 3 | [branch] CLOSE | [stop] "Last stop, Meridian." Lio: "That's us!" [thanks] Halden: "That's my line." / "I know. I've been listening." [none] He hands it back. Halden nods. | | 8 |
| 4 | WIDE | The doors open. Nobody gets off. The headlight is the last thing lit. | "End of the line." | 8 |
| 5 | [if release] TRACK on the roof | Void riding on the roof, singing off-key. | | 4 |

## E03 · An Ordinary Tuesday
- id: E03
- gate: 3 (truthChoice=keep, veeCron=kept, honest<=-2)
- pages: end03, end03-e
- tier: T1
- length_sec: 120–150 + cards
- music: `commons_day`, mid-phrase
- last_choice: tuesLast = lio | bread | sweep
- closing_card: Meridian ran for 11 years, 4 months, {{daysMinusOne}} days and most of a Tuesday.
- key_image: the hard cut to black in the middle of a word.
- variant_end_effect: NO white. Hard cut to black mid-word, mid-frame, mid-music. The only ending without a fade.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | An ordinary Tuesday in the Plaza; nobody knows. | Normal ambience. | 20 |
| 2a | [if lio] TWO on the bench | The middle empty between them. | "Do you think she'll like it?" / "I think—" | 6 |
| 2b | [if bread] MED, bakery | Gus hands him a warm loaf. | "Tuesday's my favorite. Want to know why? It's because—" | 6 |
| 2c | [if sweep] WIDE | Vee sweeping the same patch. | Wren: "You've already done that bit." / "I know. I'm doing it—" | 6 |
| 3 | black | Cut on the dash. 2 s of total silence before the card. | | 2 |

## E04 · Lights On
- id: E04
- gate: 1 (consoleChoice=force, fan3=took, hold>=3, defy>=2)
- pages: end04, end04-e
- tier: T2, T3 (shot 4)
- length_sec: 120–150 + cards
- music: none; Fan 3's hum is the bed
- last_choice: lightsMsg = wren | lio | none
- closing_card: per book
- key_image: the warm spot in the fan grille, there for a moment, then not.
- variant_end_effect: none on the city (it stays lit). Vee alone goes: he does not go white or grey; he is missing on the next frame.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | Vee inside the fan housing, holding the heat. Odessa and Kes at the grille. His outline flickering hard. | | 8 |
| 2 | CLOSE, Vee, words dropping out | Choice. | | choice |
| 3 | [branch] TWO through the grille | [wren] Odessa, furious, not crying. [lio] Kes, voice cracking. [none] Odessa refuses; he insists; she doesn't answer. | Lines as written. | 10 |
| 4 | T3, CLOSE, the grille | The fan spins. Vee isn't there. Something warm in the grille for a moment, then not even that. | Fan hum only. | 6 |
| 5 | WIDE | His friends standing in front of a fan, in a city with every light on. | | 6 |

## E05 · The Ark
- id: E05
- gate: 3 (maraChoice=take, maraBackup=1, sableSelf not set, gaugeMem=owners)
- pages: end05, end05-e
- tier: T2, T3 (shot 3)
- length_sec: 130–150 + cards
- music: `mara`
- last_choice: arkNote = gently | logs | blank
- closing_card: Meridian ran for 11 years, 4 months and {{days}} days. Then it fit in 2.1 gigabytes, and waited.
- key_image: the vault frost vanishing shelf by shelf as the archive writes.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT | The README field. Choice. [gently] `Wake them gently. Start with the bench.` | | choice |
| 2 | TWO, the vault | Mara (copy) and Vee. | "I wouldn't have." / "Write it." | 5 |
| 3 | T3, WIDE, LOCK | The progress bar fills; the vault frost disappears shelf by shelf from the far end. | | 12 |
| 4 | CLOSE, Mara | She reads the manifest names aloud and stops at the last. | "…Corvin Vane." *beat* "Vee." (He isn't on the manifest.) | 8 |

## E06 · One District
- id: E06
- gate: 2 (districtChosen set, keeper=rook or ash, hold>=3)
- pages: end06, end06-e
- tier: T2, T3 (shot 4)
- length_sec: 120–150 + cards
- music: none
- last_choice: gateAsk = open | hold, or gateLast = vee
- closing_card: per book ("Nineteen More Days")
- variant_end_effect: the dark districts outside the gate go white; the named district does not, yet.
- key_image: the CS-12 pan through the Keep bars, repeated from the other side, ending on Teo's face, third in the queue again.
- signature_card: "Ines's brother was in the queue at the gate. Third, again."
- story_change: SC-5

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, centered, from above (Board framing: Vee has become the Board) | The named district's gate, shut. Hands through the bars. Knocking. | Knocking throughout. | 8 |
| 2 | TWO, Rook and Vee | Choice. | | choice |
| 3a | [if open or hold] MED | Rook leans his back against the gate. It shakes with each knock. | "You named it. I'm holding it." … "Somebody has to finish what they start." | 8 |
| 3b | [if vee] MED | Rook steps away. Vee puts his own back to the bars. | "It was my list." | 8 |
| 4 | T3, slow PAN left to right, same lens and speed as CS-12 shot 6, but from INSIDE the gate | The faces outside, drawn one by one. Same composition as Act One, reversed. The last face in the pan is Teo, third in the queue. He is holding the worn ticket stub from CS-18 and CS-20. He looks straight at the player. Hold 3 s. | Knocking stops for the pan. Silence. | 12 |
| 5 | WIDE, LOCK | The knocking resumes, then thins as the districts beyond go white. One hand on the bars. Then none. | Knocking thins to nothing. | 14 |

- direction: Shot 4 must be built from the CS-12 shot 6 file, flipped. The player should feel they have seen it before and now stand where Rook stood.
## E07 · Together on the Hill
- id: E07
- gate: 2 (ending=reverse, stamp=obsolete, together>=4)
- pages: end07, end07-e
- tier: T3 (shot 4)
- length_sec: 130–150 + cards
- music: `windows` reprise
- last_choice: hillSide = meridian | upstream | middle
- closing_card: Meridian ran for 11 years, 4 months and 7 days. Upstream ran for one year and seven days. They ended on the same hill.
- key_image: the half-rendered real tree on the hill, still wireframe, as the sky whitens from the top.
- variant_end_effect: white from the top of the fake sky down, not from the edges in.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | An unfinished hill in Upstream. Meridian on the left slope, Upstream on the right, a gap between. | | 8 |
| 2 | [branch] MED | [meridian] Okoye writes the last ledger line. [upstream] Vale steps away; Vee follows. [middle] Vee sits next to Lio; one by one people fill the gap. | Lines as written. | 15 |
| 3 | INSERT | A real tree planted the night before, half-rendered (wireframe). | | 3 |
| 4 | T3, WIDE | Both crowds look up as the sky whitens from the top. Nobody runs. | | 11 |

## E08 · The Long Year
- id: E08
- gate: 2 (corvinLogin=corvin, pellFate=spared, morrowVouch=yes, defy<=-3)
- pages: end08, end08-e
- tier: T2
- length_sec: 130–150 + cards
- music: none
- last_choice: yearReply = thanks | asked | none
- closing_card: Meridian ran for 12 years, 4 months and 3 days, by its own clock. Outside, it was a week.
- key_image: the light going down on the bench like a lamp on a timer, not white.
- variant_end_effect: no white; the light just goes down, like a lamp on a timer.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, LOCK (CS-47 framing) | Corvin and Vee on the bench at the end of the Long Year. | | 6 |
| 2 | TWO | Choice. | [thanks] "Don't. Please don't." [asked] "They'd have said yes. That's why I didn't." | 12 |
| 3 | WIDE | The fountain throws once, for the last time on its hour. | Fountain throw. | 11 |
| 4 | same | The light goes down evenly over 4 s and stays down. | | 4 |

## E09 · The People's Console
- id: E09
- gate: 2 (rootChoice=give, keeper=okoye, knightsChoice=peace)
- pages: end09, end09-e
- tier: T2, T3 (shot 6)
- length_sec: 120–150 + cards
- music: none
- last_choice: peopleVote = sunday | dawn | crash
- closing_card: per book ("Seventeen Users")
- variant_end_effect: white begins the frame after the last key is pressed; Vee never touches the keyboard.
- key_image: the command typed by a line of strangers, one key each, while Vee keeps his hands in his pockets.
- signature_card: "Vee didn't press a key. He was the only one in the room who knew how."
- story_change: SC-5

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT | Vee writes his vote, folds it, puts it in the box. | | 4 |
| 2 | WIDE, time-lapse | Candles burn down; the crowd thins; Ack and Nak count at chalkboards until hoarse. | | 12 |
| 3 | MED, Okoye | Result per vote. | Lines as written. | 10 |
| 4 | TWO by the door | | [lost] "You lost." / "I know." / "You gave it to us." [won] "You voted against yourself." / "I voted with them." | 8 |
| 5 | WIDE, the Console room | At the chosen time, a queue forms at the terminal down the stairs and out of the door: the seventeen users the vote made, then anyone who wants a turn. Vee stands at the back wall, hands in pockets. | Footsteps on the stairs. | 6 |
| 6 | T3, INSERT on the keyboard, LOCK, single shot | One hand per key, each a different person: Gus's floury thumb, Okoye's pen hand, a child lifted up to reach, Kade's burned knuckles, Teodor counting under his breath as he presses. The command builds on screen one character per hand: `free /meridian`. The last key, Enter, is pressed by someone we don't know. | One key sound per hand, uneven rhythm. | 14 |
| 7 | CLOSE, Vee | He takes one hand out of his pocket and doesn't use it. | Silence. | 3 |

- direction: Vary the hands in shot 6. Each one must belong to someone the player has met, except the last. Never show Vee's hands near the keyboard.
## E10 · Void's Way
- id: E10
- gate: 3 (housesChoice=give, voidChoice=release, hesterDone=gave, hold<=-2)
- pages: end10, end10-b, end10-e
- tier: T2
- length_sec: 150–180 + cards
- music: `void_theme`, full arrangement, the only time
- last_choice: voidWay = agreed | refused | asked
- closing_card: per book
- key_image: Void closing the last door behind himself.
- variant_end_effect: house by house, not edge-in. Each house goes white when Void closes its door.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | The first Patchwork house from CS-16. Void on the floor with a book on his thumb. | "This was the first one…" through "Because last time, you watched." | 30 + choice |
| 2 | [if agreed] CLOSE, Vee | Vee goes first and doesn't see it. Cut to white on Vee only. | | 4 |
| 3 | TRACK with Void | House to house. In each: he picks something up, reads or looks at it, puts it back, leaves. | Door, footsteps, door. | 30 |
| 4 | MED | Arlo talks. Void listens to the whole thing. | "Tell me about one." | 8 |
| 5 | WIDE | [asked] Void goes last and closes the door behind himself. | Door. | 5 |

## E11 · Two Vees
- id: E11
- gate: 3 (voidChoice=merge and voidKnown=told)
- pages: end11, end11-e
- tier: T3 (shots 2–5)
- length_sec: 130–150 + cards
- music: `prologue`, solo
- last_choice: twoSaid = vee | void | both
- closing_card: Meridian ran for 11 years, 4 months and {{days}} days, twice. The second time, someone was ready.
- key_image: the coin landing. Splash. The only time in the game.
- coin: THE ONLY ENDING WHERE THE COIN LANDS.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | The fountain in the last few minutes. Lio holds a coin over the water. | Lines as written in end11. | 20 |
| 2 | T3, CLOSE, the coin | Lio throws. The coin goes up and stays at the top too long, long enough to feel the old crash coming. Hold 3 s. | All sound drops out. | 4 |
| 3 | T3, INSERT | It falls. Splash. | The first coin splash in the game. | 2 |
| 4 | CLOSE, Vee | Choice; Vee's text box splits into two voices (two fonts) for the [void] and [both] answers. | [vee] "I'll do it." [void] "You never got to finish." / "Better this time." [both] "Together." | 8 |
| 5 | INSERT | `free /meridian` | | 3 |
| 6 | T3, WIDE, LOCK | The rings from the coin spread to the fountain's edge. The water goes still. Then the Plaza does, then the sky. | Silence. | 11 |

- direction: The end effect here is stillness, then white. Freeze the water first (the opposite of CS-22's frozen crash: this time it is chosen).

## E12 · Alone
- id: E12
- gate: 3 (voidChoice=delete, truthChoice=keep, ledgerSelf=no, together<=-3)
- pages: end12, end12-e
- tier: T1
- length_sec: 90–120 + cards
- music: none
- last_choice: none
- closing_card: per book
- key_image: the fountain throwing once and not throwing again.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT, kiosk count | `900`, `311`, `40`, `6`, `2`, one per 1.5 s. | One click per number. | 8 |
| 2 | TWO | Wren beside him, not looking at him. | "That's us." / "Should I say something?" / "You don't have to. It's on a timer." | 10 |
| 3 | WIDE, LOCK | The fountain throws. Eleven seconds. It doesn't throw again. White, with no command and no prompt. | | 11 |

## E13 · The Blueprint
- id: E13
- gate: 3 (seedHelp=yes, beaconFrom=clinic, hold<=0)
- pages: end13, end13-e
- tier: T2
- length_sec: 120–150 + cards
- music: `ledger`
- last_choice: blueSig = mara | vee | both
- closing_card: per book ("512 Bytes")
- key_image: the seed slot and the clean sector glowing, then going still while the rest of the disk grinds on.
- variant_end_effect: the seed slot glows, then the clean sector glows, then both go still while the rest of the disk grinds on; then white.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT | The plans, byte count ticking. Choice. | | choice |
| 2 | INSERT | Signature types with its byte count: [mara] `— M. Quell. (467 bytes)` [vee] `— Vee. (462 bytes)` [both] `— M. Quell / Vee. (473 bytes)` | | 4 |
| 3 | CLOSE, Vee's finger | Enter. | | 2 |
| 4 | INSERT | Seed slot glows; clean sector glows; both go still. | Disk grinding continues under it. | 6 |

## E14 · Every Letter Delivered
- id: E14
- gate: 3 (kesOpen=1, kesClimbed=1, honest>=2)
- pages: end14, end14-e
- tier: T2
- length_sec: 130–150 + cards
- music: `kes_run`
- last_choice: kesLast = read | opened | delivered
- closing_card: per book ("Four Seconds Flat")
- key_image: the stopwatch reading 3.9.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED | Kes holding her own letter. Ashlar Row behind her: the one street she hasn't run in a year. | | 6 + choice |
| 2a | [if read] TWO | Vee reads it aloud. | "'Kes. Keep running. Somebody has to know the way.'" … "That's enough." | 12 |
| 2b | [if opened] CLOSE, Kes | She reads it twice, folds it, pockets it, wipes her face. | "They told me to keep running. Idiots." | 10 |
| 2c | [if delivered] TRACK, fast | They run the length of Ashlar Row together to a door. | "Delivered." (She never reads it.) | 10 |
| 3 | INSERT | A stopwatch: 3.9. | | 2 |

## E15 · Last Broadcast
- id: E15
- gate: 3 (piperChoice=song, larkFate=kept, housesChoice=fight)
- pages: end15, end15-e
- tier: T2, T3 (shot 3)
- length_sec: 130–150 + cards
- music: the broadcast itself
- last_choice: lastSent = names | fountain | hum
- closing_card: Meridian ran for 11 years, 4 months and {{days}} days. Its last four minutes are still traveling.
- key_image: the lighthouse beam, the last thing lit, sweeping a white sea.
- variant_end_effect: white in from the sea; the lighthouse goes last.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | MED, the lighthouse booth | Piper, Moth, Juno, LARK-1. Choice. | | choice |
| 2 | INSERT | What goes out: [names] a scrolling list with Lark on it. [fountain] the water waveform. [hum] the machine's own hum. | The sent sound, 6 s. | 6 |
| 3 | T3, WIDE from the sea | The lighthouse beam sweeping. | Static. | 6 |
| 4 | TWO | | "Nobody answered the names either." / "Radio doesn't stop." / "…Unless something stops it." / "*Moth.*" / "Sorry." | 10 |

## E16 · The Operator
- id: E16
- gate: 1 (consoleChoice=talk, corvinLogin=vee, past<=0)
- pages: end16, end16-b, end16-e
- tier: T2, T3 (shot 3)
- length_sec: 130–150 + cards
- music: `prologue`, clean new mix, no wear
- last_choice: opKeep = bench | fountain | cron
- closing_card: Meridian ran for 11 years and 4 months. Something called Meridian started on a new machine the next morning. It had a bench.
- key_image: the new fountain on the new machine, waiting eleven seconds anyway.
- case_shot: REPLACED. Show a new black case beside the old beige one; the new one's light comes on.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | INSERT, terminal | Vee asks the operator for a new machine. Choice: what to keep. | | choice |
| 2 | black, 06:00 | | `06:00` types on. | 3 |
| 3 | T3, WIDE | The Plaza on a new machine. Bright, sharp, no wear. Bench, fountain, a small figure lying on the bench. No coin over the fountain. | | 6 |
| 4 | MED | He wakes. Locs, headphones. | `whoami` → `maintenance` | 5 |
| 5 | WIDE, LOCK | He picks up the broom and sweeps. Behind him the fountain throws, waits eleven seconds, throws again. | | 13 |

## E17 · The Loop
- id: E17
- gate: 1 (consoleChoice=force, voidChoice merge or delete, hold>=2, past>=2, sorted>=2)
- pages: end17, end17-e
- tier: T1, reusing CS-01 assets
- length_sec: 60–80
- music: `prologue`
- last_choice: none
- closing_card: none. Sets loop=1 and goes to RESTART.
- key_image: Mara at her drafting table, alive, two years younger, drawing the city again.
- direction: Replays CS-01 shots 3–4 with one change: Wren's line is "Oh. You're awake. Nobody's been awake on that bench for a while." Then the INSERT `awaiting owner`, then the prologue title card. No epilogue, no case shot.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE | The Plaza half-dark. Vee asleep on the bench. Wren beside the fountain. | | 4 |
| 2 | MED | He wakes. | Wren: "Oh. You're awake…" / "Where am I?" / "You're the maintenance, I think? You've got a broom." | 12 |
| 3 | T3, MED, the Upper Ring | A woman in a long coat at a drafting table, alive, two years younger, drawing the city. | Pencil. | 5 |
| 4 | INSERT | `awaiting owner` | | 3 |
| 5 | card | Prologue — Still Running. "Meridian has been running for 9 years, 4 months and 7 days. It doesn't remember being older." | | 6 |

## E18 · Revolt
- id: E18
- gate: 2 (knightsChoice=war, pellFate=reported, luxRefund=public, defy>=4)
- pages: end18, end18-e
- tier: T2, T3 (shot 5)
- length_sec: 120–150 + cards
- music: `knights` war cue, distorted
- last_choice: revoltLast = stop | fight | lio
- closing_card: Meridian ran for 11 years, 4 months and 3 days. Upstream ran for three hours less.
- variant_end_effect: Upstream goes white top-down while the fight is still going on inside it; Meridian three hours later.
- key_image: the WELCOME HOME bench from CS-31, cracked in half by a pipe, its plaque bent, while white comes down the sky behind it.
- signature_card: "The fight lasted nine hours. It used up four days of everyone's time."
- story_change: SC-5

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | WIDE, eye level, handheld (the only Upstream shot at eye level besides CS-32) | The fight in Upstream. The people carrying pipes are the same crowd from CS-21: same coats, same pipes. Choice. | Fight noise. | choice |
| 2a | [if stop] MED | A few people nearby hear Vee and stop. Most don't. | "Stop!" | 5 |
| 2b | [if fight] CLOSE | A white knight drops her visor: [halcyonDown=1] Lux [else] Halcyon. Vee lowers his pipe a second too late. | | 5 |
| 2c | [if lio] TRACK | Vee runs through the fight to the placeholder tree. Ilse and Lio behind it. He sits with his back to the fight. | Lio: "Is it the end?" / "Yes." / "It's very loud." | 12 |
| 3 | INSERT, flash, 1.5 s | Cut back to CS-21 shot 4: the loading bay, the crowd following Vee with pipes. Dray: "They think they are." | The CS-21 line, dry, no music. | 2 |
| 4 | WIDE | Upstream's boxes go white from the top while the fight goes on inside them. | Fight noise continues into white. | 8 |
| 5 | T3, MED, LOCK | The WELCOME HOME bench from CS-31, the one Vee was first to sit on. A pipe lies across it; the seat is cracked through; the plaque is bent so it reads WEL ME. The white comes down the sky behind it. Nobody is near it. | Fight noise cuts dead at the white. | 6 |

- direction: Shot 5 is the last image, not Lio. The player built this ending with their anger; it ends on something broken that was meant to welcome them.
## E19 · Clean Wipe
- id: E19
- gate: 1 (consoleChoice=walk; offered only when hold<=-2)
- pages: end19
- tier: T1
- length_sec: 60–80 + cards
- music: none
- last_choice: none
- closing_card: Meridian ran for 11 years and 4 months. Nobody counted the days.
- key_image: Vee going white on the stairs with one foot lifted for the next step.
- variant_end_effect: the wipe catches up from behind; progress % shown in a corner.

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | TRACK behind Vee walking up from the Console | Each district he passes is mid-wipe: Kade's empty workshop (51%), Teodor stopping halfway through a number (64%), Gus's open door, Bram mid-shout with no sound (79%). | Only footsteps. | 20 |
| 2 | MED, the Plaza stairs | `93%`. He can see the top step. | | 3 |
| 3 | POV, top step | The Plaza has already gone. White. No bench, no fountain, no Wren, no coin. | "Oh." | 3 |
| 4 | WIDE | `100%`. He goes white on the stairs, one foot lifted. | | 2 |

## E20 · Mara's Return
- id: E20
- gate: 3 (maraChoice=take, logsShared=no, voidChoice not merge, past>=4)
- pages: end20, end20-e
- tier: T2, T3 (shot 3)
- length_sec: 130–150 + cards
- music: `mara`
- last_choice: maraLast = thanks | asked | sat
- closing_card: Meridian ran for 11 years, 4 months and {{days}} days. Its architect was there at the end. Its maintenance was not.
- key_image: Mara's hands for one second becoming Vee's.
- variant_end_effect: districts go dark in plan order; a paper on the fountain's edge ticks each line off.
- direction: The player character is Mara for this whole ending: Mara's long coat, Mara's idle (CS-24 shot 1a).

| shot | camera | picture | sound and lines | sec |
| --- | --- | --- | --- | --- |
| 1 | TWO, Wren and Mara | Choice. | [asked] "Where's Vee?" / Wren: "You're asking *me*? You're standing in him. Look down." | 8 |
| 2 | INSERT | Mara's hands. For 1 s the coat is gone and the hands are Vee's. Then the coat again. | | 3 |
| 3 | T3, WIDE, LOCK | Mara sits in the middle of the bench, the city exactly as she drew it. | | 6 |
| 4 | INSERT | The plan on the fountain's edge ticking itself off line by line. | Pencil ticks. | 11 |