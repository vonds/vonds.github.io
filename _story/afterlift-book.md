---
title: Afterlift — The Book (machine-readable master)
author: Vonds
version: 1.1
date: 2026-12-01
format: markdown, one record per book page
companion: afterlift-cutscenes.md (cutscene ids CS-NN and ENN are cross-referenced on each page)
---

# HOW TO READ THIS FILE

- Every page of the interactive book is one record headed `## <page-id> · <Title>`. Search by page id (for example `## c7-reveal`).
- Each record has, in this order:
  - a bullet metadata block: `id`, `part`, `file` (source file in story/), `cutscene` (ids in afterlift-cutscenes.md, or `none`), `from` (pages that link here), `on_arrival` (flags set just by reaching the page, if any), `note` (author's gate notes, if any);
  - `### Text`: the page prose, exactly as the reader sees it, with conditional markup left in place (see below);
  - `### Choices`: a table with columns `label | goes_to | sets | shown_if`. `RESTART` returns to `start`. `GATE1`, `GATE2`, `GATE3` resolve by the gate rules below.
- Conditional prose: `[if cond]` … `[elif cond]` … `[else]` … `[end]`. Show only the first branch whose condition is true. Inline forms like `six[if x=1]seven[end]` work the same way.
- `⁂` marks a scene break inside a page.
- `{{days}}`, `{{daysMinusOne}}`, `{{districtName}}` are filled in at read time (see Template values).
- To find every page that sets or reads a flag, use the Flag glossary, or search `flagname=`.

# STATE MODEL

- Flags: string values, set by choices (`{flag=value}`) or on arrival (`on_arrival`). Unset flags read as empty, so `flag!=x` is true when the flag is unset.
- Leans: five counters that start at 0: `hold`, `honest`, `defy`, `together`, `past`. Choices move them with `lean+1` / `lean-1`. `sorted` is a sixth counter used only by Gate 1.
- Conditions: atoms are `flag=value`, `flag!=value`, `lean>=n`, `lean<=n`, `lean>n`, `lean<n`. Atoms combine with `and`, and `and`-groups combine with `or` (`and` binds tighter). In the Choices table, `not (…)` means the choice sits in a later branch of an [if] block, so the earlier conditions must be false.

# GATE RULES (first match wins, from engine.js)

## GATE1 (after the Console, chapter 11)
| order | condition | goes to |
| --- | --- | --- |
| 1 | consoleChoice=walk | end19 |
| 2 | consoleChoice=talk and corvinLogin=vee and past<=0 | end16 |
| 3 | consoleChoice=force and fan3=took and hold>=3 and defy>=2 | end04 |
| 4 | consoleChoice=force and voidChoice is merge or delete and hold>=2 and past>=2 and sorted>=2 | end17 |
| 5 | consoleChoice=force | c11-force |
| 6 | otherwise | c11-talk |

## GATE2 (the third sunset, chapter 12)
| order | condition | goes to |
| --- | --- | --- |
| 1 | knightsChoice=war and pellFate=reported and luxRefund=public and defy>=4 | end18 |
| 2 | ending=reverse and stamp=obsolete and together>=4 | end07 |
| 3 | rootChoice=give and keeper=okoye and knightsChoice=peace | end09 |
| 4 | districtChosen set and not none, keeper is rook or ash, hold>=3 | end06 |
| 5 | corvinLogin=corvin and pellFate=spared and morrowVouch=yes and defy<=-3 | end08 |
| 6 | otherwise | c12-day3 |

## GATE3 (the last night)
| order | condition | goes to |
| --- | --- | --- |
| 1 | maraChoice=take and logsShared=no and voidChoice!=merge and past>=4 | end20 |
| 2 | maraChoice=take and maraBackup=1 and sableSelf!=1 and gaugeMem=owners and past>=2 | end05 |
| 3 | seedHelp=yes and beaconFrom=clinic and hold<=0 | end13 |
| 4 | voidChoice=merge and voidKnown=told | end11 |
| 5 | housesChoice=give and voidChoice=release and hesterDone=gave and hold<=-2 | end10 |
| 6 | voidChoice=delete and truthChoice=keep and ledgerSelf=no and together<=-3 | end12 |
| 7 | kesOpen=1 and kesClimbed=1 and honest>=2 | end14 |
| 8 | piperChoice=song and larkFate=kept and housesChoice=fight | end15 |
| 9 | truthChoice=tell and piperChoice=truth and honest>=3 | end02 |
| 10 | truthChoice=keep and veeCron=kept and honest<=-2 | end03 |
| 11 | otherwise | end01 |

# TEMPLATE VALUES

| token | value |
| --- | --- |
| `{{days}}` | days survived in the last week: 8 if listChoice=burn, else 7 |
| `{{daysMinusOne}}` | `{{days}}` minus 1 |
| `{{districtName}}` | the district named in districtChosen: commons = The Commons, halflight = Halflight, patchwork = The Patchwork, glasshouse = The Glasshouse |

# CANON CHANGES IN THIS VERSION

| change | pages |
| --- | --- |
| Arlo is the boy playing Lift in the Patchwork street (Pip's line is his); he is named before his own chapter | c4-morning, c7-arlo |
| The Stacks help-desk woman is Ines on every route; she is the woman on the tether ladder, and the man who goes grey is her brother Teo | c5-stacks, c6-open, end06 |
| New farewell page: Wren's Walk | fw-wren (reached from c12-farewells), end01 |

# FLAG GLOSSARY

| flag | values set (pages) | read on |
| --- | --- | --- |
| defy | +1 (c11-console, c11-phone, c2-pell, c4-lux, c6-knights, c6-morrow, c9-halcyon); -1 (c11-console, c11-phone, c2-pell, c4-lux, c6-knights, c6-morrow, c9-halcyon) | GATE1, GATE2 |
| hold | +1 (c10-root, c10-sorter, c11-phone, c11-rack, c3-keep, c3-tether, c5-gauge, c5-moth-answer, c5-moth-defend, c5-stacks, c7-arlo, c8-keeper); -1 (c10-root, c10-sorter, c11-console, c11-rack, c3-tether, c5-moth-answer, c5-moth-defend, c5-stacks, c6-seed, c7-arlo) | GATE1, GATE2, GATE3, c11-console |
| honest | +1 (c1-lio, c1-promise, c12-morning, c2-core, c3-broadcast, c4-kes, c5-juni, c5-piper, c7-deep, c9-annex, c9-tally); -1 (c1-lio, c1-promise, c12-morning, c2-core, c3-broadcast, c5-piper, c7-deep, c9-annex, c9-tally) | GATE3 |
| past | +1 (c11-firmware, c2-undercroft, c4-null, c5-gauge, c6-sable, c6-seed, c7-logs, c7-westroom, c8-keeper); -1 (c2-undercroft, c4-null, c6-sable, c7-westroom) | GATE1, GATE3, c12-week |
| sorted | +1 (c10-sorter, c3-keep, c8-anchor, c9-annex) | GATE1 |
| together | +1 (c1-ledger, c10-root, c11-firmware, c3-keep, c3-reclaimer, c5-juni, c7-logs, c8-anchor, c8-keeper); -1 (c1-ledger, c10-root, c11-firmware, c3-keep, c3-reclaimer, c7-logs, c8-anchor) | GATE2, GATE3 |
| arkNote | blank (end05); gently (end05); logs (end05) | end05-e |
| beaconFrom | clinic (c2-undercroft); glass (c2-undercroft) | GATE3, c2-morning, c6-seed |
| benchLast | count (end01-b); minute (end01-b); now (end01-b); sit (end01-b) | end01-e |
| benchReply | dont (end01); sit (end01) | end01-b |
| blueSig | both (end13); mara (end13); vee (end13) | end13-e |
| climbers | Key, Piper and Juni (c8-climbers); Key, Rook and Odessa (c8-climbers); Odessa, Sable and Moth (c8-climbers); Rook, Piper and Sable (c8-climbers); nobody (c8-climbers) | c8-climb, c8-keeper |
| consoleChoice | force (c11-console); talk (c11-console); walk (c11-console) | GATE1 |
| corvinBench | dont (fw-corvin); sit (fw-corvin) | fw-corvin-2 |
| corvinLie | lied (c3-broadcast); truth (c3-broadcast) | c3-quiet, c9-annex, end01 |
| corvinLogin | corvin (c11-phone); deleted (c11-phone); vee (c11-phone) | GATE1, GATE2 |
| districtChosen | commons (c10-sorter); glasshouse (c10-sorter); halflight (c10-sorter); none (c10-sorter); patchwork (c10-sorter) | GATE2, c10-named, c12-week, end06, end06-e, {{districtName}} |
| ending | cut (c3-tether); reverse (c3-tether) | GATE2, c10-install, c8-climb, c9-upstream |
| fan3 | rest (c11-rack); took (c11-rack) | GATE1, c12-farewells, c12-week |
| fw-kes | 1 (fw-kes) | c12-farewells |
| fw-wren | 1 (fw-wren) | end01-e |
| gateAsk | hold (end06); open (end06) | end06-e |
| gateLast | rook (end06); vee (end06) | end06-e |
| gaugeMem | clinic (c5-gauge); owners (c5-gauge) | GATE3, fw-city |
| gusOrder | 1 (c4-bakery) | — |
| halcyonDown | 0 (c9-halcyon); 1 (c9-halcyon) | c12-day3, end18, end18-e |
| hesterDone | gave (c7-arlo); kept (c7-arlo) | GATE3, c8-gate, end09-e, fw-city |
| hillSide | meridian (end07); middle (end07); upstream (end07) | end07-e |
| housesChoice | fight (c5-stacks); give (c5-stacks) | GATE3, c11-firmware, end01 |
| ilFreedHouse | 1 (c7-house) | — |
| ilGave | 1 (c4-platform) | c9-chorus |
| juniStars | name (c5-juni); windows (c5-juni) | fw-juni |
| kadeSecret | kept (c2-core); told (c2-core) | c3-broadcast, c4-platform, c7-wren |
| keeper | ash (c8-keeper); okoye (c8-keeper); rook (c8-keeper); wren (c8-keeper) | GATE2, c10-wren, c8-keeper-rook, end06 |
| keepList | ash (c3-keep); vee (c3-keep) | c12-week, c5-stacks |
| kesClimbed | 1 (c8-climbers) | GATE3, c10-sorter, c11-firmware, c9-seat-took, c9-upstream, fw-kes |
| kesLast | delivered (end14); opened (end14); read (end14) | end14-e |
| kesOpen | 0 (c4-kes); 1 (c4-kes) | GATE3, fw-kes |
| knightsChoice | peace (c6-knights); war (c6-knights) | GATE2, c6-rook |
| larkFate | kept (c5-moth-answer, c5-moth-defend); off (c5-moth-answer, c5-moth-defend) | GATE3, c12-day3, c12-week, c6-open, end12 |
| lastSent | fountain (end15); hum (end15); names (end15) | end15-e |
| ldLast | none (end02); stop (end02); thanks (end02) | end02-e |
| ledgerSelf | no (c1-ledger); yes (c1-ledger) | GATE3, c12-week, c6-open |
| lightsMsg | lio (end04); none (end04); wren (end04) | end04-e |
| lioTold | comfort (c1-lio); honest (c1-lio) | c1-windows, c4-platform, c9-upstream, end03, fw-city |
| listChoice | burn (c3-reclaimer); read (c3-reclaimer) | c9-annex, end01, fw-wren, {{days}} |
| logsShared | no (c7-logs); yes (c7-logs) | GATE3, c10-wren, c12-week |
| loop | 1 (end17-e) | c4-morning, end17-e |
| luxRefund | public (c4-lux); quiet (c4-lux) | GATE2, c6-open, c9-tally |
| maraBackup | 1 (c7-cold) | GATE3 |
| maraChoice | leave (c7-westroom); take (c7-westroom) | GATE3, c12-week, c7-wren, end01 |
| maraLast | asked (end20); sat (end20); thanks (end20) | end20-e |
| morrowVouch | no (c6-morrow); yes (c6-morrow) | GATE2, c10-root, c11-console |
| nullRegistry | burn (c4-null); keep (c4-null) | c10-sorter, end01 |
| odessaVee | 1 (c4-hale) | — |
| opKeep | bench (end16); cron (end16); fountain (end16) | end16-b, end16-e |
| pellFate | reported (c2-pell); spared (c2-pell) | GATE2, c8-gate, end12, fw-city |
| peopleVote | crash (end09); dawn (end09); sunday (end09) | end09-e |
| piperChoice | song (c5-piper); truth (c5-piper) | GATE3, c6-open |
| revoltLast | fight (end18); lio (end18); stop (end18) | end18-e |
| rookClimbed | 1 (c8-climbers) | c8-keeper |
| rootChoice | give (c10-root); keep (c10-root) | GATE2, c11-firmware |
| sableReply | attention (fw-sable); dontknow (fw-sable); read (fw-sable) | fw-sable-2 |
| sableSelf | 1 (c6-sable) | GATE3, fw-sable-2 |
| seatChoice | refused (c9-annex); took (c9-annex) | c10-sorter, c10-wren, c11-firmware, fw-kes |
| seedHelp | no (c6-seed); yes (c6-seed) | GATE3, fw-city |
| stamp | current (c8-anchor); obsolete (c8-anchor) | GATE2, c9-upstream, end06 |
| tallyTold | asked (c9-tally); kind (c9-tally); truth (c9-tally) | c9-chorus, end03, fw-city |
| truthChoice | keep (c12-morning); tell (c12-morning) | GATE3, c12-week, end01, fw-wren |
| tuesLast | bread (end03); lio (end03); sweep (end03) | end03-e |
| twoSaid | both (end11); vee (end11); void (end11) | end11-e |
| veeCron | kept (c12-schedule); removed (c12-schedule) | GATE3 |
| voidChoice | delete (c11-firmware); merge (c11-firmware); release (c11-firmware) | GATE1, GATE3, c12-keep, c12-tell, c12-week, end01-b, end01-e, end02, end02-e, end03, end03-e, end04, end04-e, end05, end05-e, end06-e, end07-e, end08-e, end09-e, end13-e, end17, end19, end20, end20-e |
| voidKnown | hid (c7-deep); told (c7-deep) | GATE3, c11-firmware |
| voidRead | yes (c12-voidseat-2) | c12-week |
| voidSeat | else (c12-voidseat); his (c12-voidseat); take (c12-voidseat) | c12-voidseat-2 |
| voidWay | agreed (end10); asked (end10); refused (end10) | end10-b, end10-e |
| wrenPromise | dodged (c1-promise); made (c1-promise) | c10-wren, c12-week, c7-wren, end03, end03-e, end12, fw-wren |
| yearReply | asked (end08); none (end08); thanks (end08) | end08-e |

# PAGE INDEX

| id | title | part | cutscene | exits |
| --- | --- | --- | --- | --- |
| start | Afterlift | Front matter | — | prologue |
| prologue | Still Running | Prologue | CS-01 | c1-commons |
| c1-commons | The Reclaim Unit | Chapter 1 · Small Repairs | CS-02 | c1-lio |
| c1-lio | The Staying Side | Chapter 1 · Small Repairs | CS-03 | c1-lio-comfort, c1-lio-honest |
| c1-lio-comfort | She's Coming | Chapter 1 · Small Repairs | CS-03 | c1-ledger |
| c1-lio-honest | I Don't Know | Chapter 1 · Small Repairs | CS-03 | c1-ledger |
| c1-ledger | Both Names | Chapter 1 · Small Repairs | CS-04 | c1-ledger-yes, c1-ledger-no |
| c1-ledger-yes | Vee | Chapter 1 · Small Repairs | CS-04 | c1-windows |
| c1-ledger-no | Maintenance | Chapter 1 · Small Repairs | CS-04 | c1-windows |
| c1-windows | Windows | Chapter 1 · Small Repairs | CS-05 | c1-promise |
| c1-promise | Wren's Promise | Chapter 1 · Small Repairs | CS-06 | c1-promise-made, c1-promise-dodged |
| c1-promise-made | Write It Down | Chapter 1 · Small Repairs | CS-06 | c2-glasshouse |
| c1-promise-dodged | A Lovely Answer | Chapter 1 · Small Repairs | CS-06 | c2-glasshouse |
| c2-glasshouse | Someone Counting | Chapter 2 · Lights Back On | — | c2-undercroft |
| c2-undercroft | The Beacon's Power | Chapter 2 · Lights Back On | CS-07 | c2-beacon-clinic, c2-beacon-glass |
| c2-beacon-clinic | The Clinic's Line | Chapter 2 · Lights Back On | CS-07 | c2-core |
| c2-beacon-glass | The Glasshouse Line | Chapter 2 · Lights Back On | CS-07 | c2-core |
| c2-core | Exit Zero | Chapter 2 · Lights Back On | CS-08 | c2-secret-kept, c2-secret-told |
| c2-secret-kept | Exit Zero | Chapter 2 · Lights Back On | CS-08 | c2-morning |
| c2-secret-told | They Should Know | Chapter 2 · Lights Back On | CS-08 | c2-morning |
| c2-morning | Forty-One | Chapter 2 · Lights Back On | CS-09 | c2-pell |
| c2-pell | Auditor Pell | Chapter 2 · Lights Back On | CS-10 | c2-pell-spared, c2-pell-reported |
| c2-pell-spared | Nobody Important | Chapter 2 · Lights Back On | CS-10 | c3-broadcast |
| c2-pell-reported | This Is Who Counts You | Chapter 2 · Lights Back On | CS-10 | c3-broadcast |
| c3-broadcast | Will You Stop? | Chapter 3 · The Quiet | CS-11 | c3-corvin-lied, c3-corvin-truth |
| c3-corvin-lied | Thank You. Truly. | Chapter 3 · The Quiet | CS-11 | c3-bastion |
| c3-corvin-truth | Then I'll Keep Up | Chapter 3 · The Quiet | CS-11 | c3-bastion |
| c3-bastion | The Bastion | Chapter 3 · The Quiet | — | c3-keep |
| c3-keep | Ash's List | Chapter 3 · The Quiet | CS-12 | c3-keep-vee, c3-keep-ash |
| c3-keep-vee | Quick at That | Chapter 3 · The Quiet | CS-12 | c3-quiet |
| c3-keep-ash | One Question | Chapter 3 · The Quiet | CS-12 | c3-quiet |
| c3-quiet | The Quiet | Chapter 3 · The Quiet | — | c3-reclaimer |
| c3-reclaimer | The Reclaimer | Chapter 3 · The Quiet | CS-13 | c3-list-read, c3-list-burn |
| c3-list-read | Some of Them | Chapter 3 · The Quiet | CS-14 | c3-tether |
| c3-list-burn | Come and Ask | Chapter 3 · The Quiet | CS-14 | c3-tether |
| c3-tether | The Tether | Chapter 3 · The Quiet | — | c3-tether-cut, c3-tether-reverse |
| c3-tether-cut | Severed | Chapter 3 · The Quiet | CS-15 | c3-act-end |
| c3-tether-reverse | Reversed | Chapter 3 · The Quiet | CS-15 | c3-act-end |
| c3-act-end | Resident | Act One ends | CS-15 | c4-morning |
| c4-morning | Your Face | Chapter 4 · Your Face | CS-16 | c4-null |
| c4-null | Sister Null | Chapter 4 · Your Face | — | c4-null-keep, c4-null-burn |
| c4-null-keep | Start With Yours | Chapter 4 · Your Face | — | c4-lux |
| c4-null-burn | Kinder | Chapter 4 · Your Face | — | c4-lux |
| c4-lux | Lift II | Chapter 4 · Your Face | — | c4-lux-public, c4-lux-quiet |
| c4-lux-public | That Felt Good | Chapter 4 · Your Face | — | c4-kes |
| c4-lux-quiet | Six Thousand Doors | Chapter 4 · Your Face | — | c4-kes |
| c4-kes | The Parcel | Chapter 4 · Your Face | — | c4-kes-open, c4-kes-call |
| c4-kes-open | Return to Sender | Chapter 4 · Your Face | — | c4-juni |
| c4-kes-call | The Worst Thing | Chapter 4 · Your Face | — | c4-juni |
| c4-juni | Juni | Chapter 4 · Your Face | — | c4-platform |
| c4-platform | The Platform | Chapter 4 · Your Face | — | c4-platform-give, c4-platform-keep |
| c4-platform-give | A Single Byte | Chapter 4 · Your Face | — | c4-bakery |
| c4-platform-keep | Worth Carrying | Chapter 4 · Your Face | — | c4-bakery |
| c4-bakery | Orders for Spring | Chapter 4 · Your Face | — | c4-bakery-after, c4-bakery-nospring |
| c4-bakery-nospring | Out a Loaf | Chapter 4 · Your Face | — | c4-hale |
| c4-bakery-after | Now You Have to Come Back | Chapter 4 · Your Face | — | c4-hale |
| c4-hale | Hale | Chapter 4 · Your Face | — | c4-hale-odessa, c4-hale-vee |
| c4-hale-odessa | Don't Be Gentle | Chapter 4 · Your Face | — | c4-three |
| c4-hale-vee | The Stupidest, Kindest | Chapter 4 · Your Face | — | c4-three |
| c4-three | Three in the Morning | Chapter 4 · Your Face | CS-17 | c5-radio |
| c5-radio | Blank Pages | Chapter 5 · Blank Pages | — | c5-stacks |
| c5-stacks | The Houses Deal | Chapter 5 · Blank Pages | CS-18 | c5-houses-give, c5-houses-fight |
| c5-houses-give | Room to Room | Chapter 5 · Blank Pages | CS-18 | c5-gauge |
| c5-houses-fight | Like They Can Feel It | Chapter 5 · Blank Pages | CS-18 | c5-gauge |
| c5-gauge | Gauge's Memories | Chapter 5 · Blank Pages | — | c5-gauge-owners, c5-gauge-clinic |
| c5-gauge-owners | One to Each | Chapter 5 · Blank Pages | — | c5-moth |
| c5-gauge-clinic | Someone's First Day | Chapter 5 · Blank Pages | — | c5-moth |
| c5-moth | LARK-1 | Chapter 5 · Blank Pages | — | c5-moth-defend, c5-moth-answer |
| c5-moth-defend | Careful Is Slow | Chapter 5 · Blank Pages | — | c5-lark-off, c5-lark-kept |
| c5-moth-answer | A Long Sentence | Chapter 5 · Blank Pages | — | c5-lark-off, c5-lark-kept |
| c5-lark-off | Goodnight, Moth | Chapter 5 · Blank Pages | — | c5-piper |
| c5-lark-kept | Hello, Moth | Chapter 5 · Blank Pages | — | c5-piper |
| c5-piper | One Slot | Chapter 5 · Blank Pages | CS-19 | c5-piper-truth, c5-piper-song |
| c5-piper-truth | Here's What I Know | Chapter 5 · Blank Pages | CS-19 | c5-juni |
| c5-piper-song | We Get to Have It Back | Chapter 5 · Blank Pages | CS-19 | c5-juni |
| c5-juni | The Edge of the Sky | Chapter 5 · Blank Pages | — | c5-juni-windows, c5-juni-name |
| c5-juni-windows | A Bigger Notebook | Chapter 5 · Blank Pages | — | c5-letters |
| c5-juni-name | You Left Your Light On | Chapter 5 · Blank Pages | — | c5-letters |
| c5-letters | I Do Not Consent | Chapter 5 · Blank Pages | — | c6-open |
| c6-open | The Ten | Chapter 6 · The Ten | CS-20, CS-21 | c6-knights |
| c6-knights | The Knights' Terms | Chapter 6 · The Ten | — | c6-knights-peace, c6-knights-war |
| c6-knights-peace | On Schedule | Chapter 6 · The Ten | — | c6-rook |
| c6-knights-war | Good at It | Chapter 6 · The Ten | — | c6-rook |
| c6-rook | Captain Ostrava | Chapter 6 · The Ten | — | c6-rook-step, c6-rook-answer |
| c6-rook-step | His Post | Chapter 6 · The Ten | — | c6-rook-answer |
| c6-rook-answer | The Right Side | Chapter 6 · The Ten | — | c6-seed |
| c6-seed | Orrin's Seed | Chapter 6 · The Ten | — | c6-seed-yes, c6-seed-no |
| c6-seed-yes | Look at the Size of It | Chapter 6 · The Ten | — | c6-seed-love, c6-seed-not |
| c6-seed-love | Every Piece | Chapter 6 · The Ten | — | c6-morrow |
| c6-seed-not | I Made It Anyway | Chapter 6 · The Ten | — | c6-morrow |
| c6-seed-no | Most Good Ideas | Chapter 6 · The Ten | — | c6-morrow |
| c6-morrow | Dean Morrow | Chapter 6 · The Ten | — | c6-morrow-yes, c6-morrow-no |
| c6-morrow-yes | Useful | Chapter 6 · The Ten | — | c6-sable |
| c6-morrow-no | Fair | Chapter 6 · The Ten | — | c6-sable |
| c6-sable | The Purge | Chapter 6 · The Ten | — | c6-sable-records, c6-sable-self |
| c6-sable-records | A Hoarder With Good Handwriting | Chapter 6 · The Ten | — | c7-deep |
| c6-sable-self | Very Angry | Chapter 6 · The Ten | — | c7-deep |
| c7-deep | Telling Void | Chapter 7 · What the Deep Remembers | CS-22 | c7-deep-told, c7-deep-hid |
| c7-deep-told | Then I Don't Have to Do the Speech | Chapter 7 · What the Deep Remembers | CS-22 | c7-reveal |
| c7-deep-hid | Still Pretending | Chapter 7 · What the Deep Remembers | CS-22 | c7-reveal |
| c7-reveal | The Crash | Chapter 7 · What the Deep Remembers | CS-22 | c7-westroom |
| c7-westroom | The West Room | Chapter 7 · What the Deep Remembers | CS-23 | c7-mara-take, c7-mara-leave |
| c7-mara-take | All at Once | Chapter 7 · What the Deep Remembers | CS-23 | c7-wren |
| c7-mara-leave | Whoever I've Become | Chapter 7 · What the Deep Remembers | CS-23 | c7-wren |
| c7-wren | Wren Knew | Chapter 7 · What the Deep Remembers | CS-24 | c7-logs |
| c7-logs | Mara's Logs | Chapter 7 · What the Deep Remembers | CS-25 | c7-logs-yes, c7-logs-no |
| c7-logs-yes | An Hour | Chapter 7 · What the Deep Remembers | CS-25 | c7-cold |
| c7-logs-no | I'll Keep the Calendar | Chapter 7 · What the Deep Remembers | CS-25 | c7-cold |
| c7-cold | The Vault | Chapter 7 · What the Deep Remembers | — | c7-vault, c7-arlo |
| c7-vault | A Copy From a Tuesday | Chapter 7 · What the Deep Remembers | CS-26 | c7-arlo |
| c7-arlo | Hester and Arlo | Chapter 7 · What the Deep Remembers | CS-27 | c7-hester-gave, c7-hester-kept |
| c7-hester-gave | Eighty-One Years | Chapter 7 · What the Deep Remembers | CS-27 | c7-house |
| c7-hester-kept | A While | Chapter 7 · What the Deep Remembers | CS-27 | c7-house |
| c7-house | The House With the Height Marks | Chapter 7 · What the Deep Remembers | CS-28 | c7-house-free, c7-house-leave |
| c7-house-free | Very Tall for Seven | Chapter 7 · What the Deep Remembers | CS-28 | c7-bark |
| c7-house-leave | Come and Visit It | Chapter 7 · What the Deep Remembers | CS-28 | c7-bark |
| c7-bark | The Watchdog Barks | Chapter 7 · What the Deep Remembers | CS-28 | c8-gate |
| c8-gate | The Gate Hour | Chapter 8 · The Way Up | — | c8-anchor |
| c8-anchor | The Watchdog's Stamp | Chapter 8 · The Way Up | CS-29 | c8-stamp-current, c8-stamp-obsolete |
| c8-stamp-current | Escorted | Chapter 8 · The Way Up | CS-29 | c8-climbers |
| c8-stamp-obsolete | Irregular | Chapter 8 · The Way Up | CS-29 | c8-climbers |
| c8-climbers | Three Seats | Chapter 8 · The Way Up | — | c8-keeper |
| c8-keeper | Who Holds the City | Chapter 8 · The Way Up | — | c8-keeper-wren, c8-keeper-okoye, c8-keeper-rook |
| c8-keeper-wren | Forward | Chapter 8 · The Way Up | — | c8-climb |
| c8-keeper-okoye | Everyone Signs | Chapter 8 · The Way Up | — | c8-climb |
| c8-keeper-rook | Whatever It Takes | Chapter 8 · The Way Up | — | c8-climb |
| c8-climb | The Climb | Chapter 8 · The Way Up | CS-30 | c9-upstream |
| c9-upstream | Upstream | Chapter 9 · Upstream | CS-31, CS-32 | c9-annex |
| c9-annex | Seat 401 | Chapter 9 · Upstream | CS-33 | c9-seat-took, c9-seat-refused |
| c9-seat-took | Not Tidy | Chapter 9 · Upstream | CS-33 | c9-suite |
| c9-seat-refused | A Coat on It | Chapter 9 · Upstream | CS-33 | c9-suite |
| c9-suite | The Continuity Suite | Chapter 9 · Upstream | CS-33 | c9-halcyon |
| c9-halcyon | Halcyon | Chapter 9 · Upstream | — | c9-halcyon-down, c9-halcyon-stay |
| c9-halcyon-down | She Kept the Light On | Chapter 9 · Upstream | — | c9-tally |
| c9-halcyon-stay | Where They Put Me | Chapter 9 · Upstream | — | c9-tally |
| c9-tally | What It's Like Up There | Chapter 9 · Upstream | — | c9-tally-kind, c9-tally-truth, c9-tally-asked |
| c9-tally-kind | Gardens | Chapter 9 · Upstream | — | c9-suitcase |
| c9-tally-truth | Hands | Chapter 9 · Upstream | — | c9-suitcase |
| c9-tally-asked | Enough for a Year | Chapter 9 · Upstream | — | c9-suitcase |
| c9-suitcase | The Suitcase | Chapter 9 · Upstream | CS-34 | c9-chorus, c9-suitcase-fool |
| c9-suitcase-fool | The Same Kind of Fool | Chapter 9 · Upstream | CS-34 | c9-chorus |
| c9-chorus | The Kiosk Chorus | Chapter 9 · Upstream | — | c10-sorter |
| c10-sorter | Two Lists | Chapter 10 · Two Lists | CS-35 | c10-named, c10-wont |
| c10-named | Logged | Chapter 10 · Two Lists | CS-35 | c10-install |
| c10-wont | Closed Unanswered | Chapter 10 · Two Lists | CS-35 | c10-install |
| c10-install | Install Notes | Chapter 10 · Two Lists | CS-35 | c10-wren |
| c10-wren | Telling Wren | Chapter 10 · Two Lists | CS-36 | c10-root |
| c10-root | Root | Chapter 10 · Two Lists | CS-37 | c10-root-give, c10-root-keep |
| c10-root-give | Oh Dear | Chapter 10 · Two Lists | CS-37 | c11-firmware |
| c10-root-keep | Lonely, but Sensible | Chapter 10 · Two Lists | CS-37 | c11-firmware |
| c11-firmware | Void's Fate | Chapter 11 · End of Life | CS-38 | c11-void-release, c11-void-merge, c11-void-delete |
| c11-void-release | Left Foot, Right Foot | Chapter 11 · End of Life | CS-38 | c11-rack |
| c11-void-merge | Heavy | Chapter 11 · End of Life | CS-38 | c11-rack |
| c11-void-delete | Do It Better | Chapter 11 · End of Life | CS-38 | c11-rack |
| c11-rack | Fan 3 | Chapter 11 · End of Life | CS-39 | c11-fan-rest, c11-fan-took |
| c11-fan-rest | Thank You | Chapter 11 · End of Life | CS-39 | c11-eol |
| c11-fan-took | Maintenance | Chapter 11 · End of Life | CS-39 | c11-eol |
| c11-eol | End of Life | Chapter 11 · End of Life | CS-40 | c11-phone |
| c11-phone | Corvin's Login | Chapter 11 · End of Life | CS-40 | c11-login-vee, c11-login-corvin, c11-login-deleted |
| c11-login-vee | Lowercase | Chapter 11 · End of Life | CS-40 | c11-console |
| c11-login-corvin | Nobody's Ever Said That | Chapter 11 · End of Life | CS-40 | c11-console |
| c11-login-deleted | The Last Thing I Had | Chapter 11 · End of Life | CS-40 | c11-console |
| c11-console | The Console | Chapter 11 · End of Life | CS-41 | GATE1 |
| c11-talk | Take Your Time | Chapter 11 · End of Life | CS-41 | c12-morning |
| c11-force | Don't Do That Again | Chapter 11 · End of Life | CS-41 | c12-morning |
| c12-morning | Seven Days | Chapter 12 · The Last Week | CS-42 | c12-tell, c12-keep |
| c12-tell | In Person | Chapter 12 · The Last Week | CS-42 | c12-voidseat, c12-week |
| c12-keep | A Normal Week | Chapter 12 · The Last Week | CS-42 | c12-voidseat, c12-week |
| c12-voidseat | A Seat for Void | Chapter 12 · The Last Week | CS-43 | c12-voidseat-2 |
| c12-voidseat-2 | Let Me Do It | Chapter 12 · The Last Week | CS-43 | c12-week, c12-voidseat-3 |
| c12-voidseat-3 | They'd Rush It | Chapter 12 · The Last Week | CS-43 | c12-week |
| c12-week | The First Days | Chapter 12 · The Last Week | CS-44 | GATE2 |
| c12-day3 | The Third Sunset | Chapter 12 · The Last Week | CS-45 | c12-farewells |
| c12-farewells | Farewells | Chapter 12 · The Last Week | — | fw-kes, fw-odessa, fw-rook, fw-sable, fw-juni, fw-piper, fw-wren, fw-city, fw-corvin, c12-schedule |
| fw-kes | Don't You Dare | Chapter 12 · Farewells | — | c12-farewells |
| fw-odessa | The Chair | Chapter 12 · Farewells | — | c12-farewells |
| fw-rook | Not Before | Chapter 12 · Farewells | — | c12-farewells |
| fw-sable | Agnes Still Sang | Chapter 12 · Farewells | — | fw-sable-2 |
| fw-sable-2 | The Boring Ones | Chapter 12 · Farewells | — | c12-farewells |
| fw-juni | The Last Real Star | Chapter 12 · Farewells | — | c12-farewells |
| fw-piper | Now You | Chapter 12 · Farewells | CS-46 | c12-farewells |
| fw-wren | Wren's Walk | Chapter 12 · Farewells | CS-49 | c12-farewells |
| fw-city | Around the City | Chapter 12 · Farewells | — | c12-farewells |
| fw-corvin | The Staying Side | Chapter 12 · Farewells | CS-47 | fw-corvin-2 |
| fw-corvin-2 | You Get Used to It | Chapter 12 · Farewells | CS-47 | c12-farewells |
| c12-schedule | The Schedule | Chapter 12 · The Last Week | CS-48 | c12-cron-kept, c12-cron-removed |
| c12-cron-kept | Somebody Should Sweep | Chapter 12 · The Last Week | CS-48 | c12-lastnight |
| c12-cron-removed | crontab -r | Chapter 12 · The Last Week | CS-48 | c12-lastnight |
| c12-lastnight | The Last Night | Chapter 12 · The Last Week | CS-48 | GATE3 |
| end01 | The Bench | Ending 1 | E01 | end01-b |
| end01-b | Nothing Scheduled | Ending 1 | E01 | end01-e |
| end01-e | It Was Enough | Ending 1 | E01 | RESTART |
| end02 | The Long Goodbye | Ending 2 | E02 | end02-e |
| end02-e | They Sang Anyway | Ending 2 | E02 | RESTART |
| end03 | An Ordinary Tuesday | Ending 3 | E03 | end03-e |
| end03-e | Most of a Tuesday | Ending 3 | E03 | RESTART |
| end04 | Lights On | Ending 4 | E04 | end04-e |
| end04-e | Ninety-One Days | Ending 4 | E04 | RESTART |
| end05 | The Ark | Ending 5 | E05 | end05-e |
| end05-e | 2.1 Gigabytes | Ending 5 | E05 | RESTART |
| end06 | One District | Ending 6 | E06 | end06-e |
| end06-e | Nineteen More Days | Ending 6 | E06 | RESTART |
| end07 | Together on the Hill | Ending 7 | E07 | end07-e |
| end07-e | The Same Hill | Ending 7 | E07 | RESTART |
| end08 | The Long Year | Ending 8 | E08 | end08-e |
| end08-e | By Its Own Clock | Ending 8 | E08 | RESTART |
| end09 | The People's Console | Ending 9 | E09 | end09-e |
| end09-e | Seventeen Users | Ending 9 | E09 | RESTART |
| end10 | Void's Way | Ending 10 | E10 | end10-b |
| end10-b | kill -15 | Ending 10 | E10 | end10-e |
| end10-e | One House at a Time | Ending 10 | E10 | RESTART |
| end11 | Two Vees | Ending 11 | E11 | end11-e |
| end11-e | Twice | Ending 11 | E11 | RESTART |
| end12 | Alone | Ending 12 | E12 | end12-e |
| end12-e | Two Were Watching | Ending 12 | E12 | RESTART |
| end13 | The Blueprint | Ending 13 | E13 | end13-e |
| end13-e | 512 Bytes | Ending 13 | E13 | RESTART |
| end14 | Every Letter Delivered | Ending 14 | E14 | end14-e |
| end14-e | Four Seconds Flat | Ending 14 | E14 | RESTART |
| end15 | Last Broadcast | Ending 15 | E15 | end15-e |
| end15-e | Still Traveling | Ending 15 | E15 | RESTART |
| end16 | The Operator | Ending 16 | E16 | end16-b |
| end16-b | 06:00 | Ending 16 | E16 | end16-e |
| end16-e | It Had a Bench | Ending 16 | E16 | RESTART |
| end17 | The Loop | Ending 17 | E17 | end17-e |
| end17-e | Still Running | Ending 17 | E17 | RESTART |
| end18 | Revolt | Ending 18 | E18 | end18-e |
| end18-e | Three Hours Less | Ending 18 | E18 | RESTART |
| end19 | Clean Wipe | Ending 19 | E19 | RESTART |
| end20 | Mara's Return | Ending 20 | E20 | end20-e |
| end20-e | Its Architect Was There | Ending 20 | E20 | RESTART |

# FRONT MATTER

## start · Afterlift
- id: start
- part: Front matter
- file: 01_act1.txt
- cutscene: none
- from: none

### Text

**A book of choices**

This is the whole of *Afterlift* as one book: every chapter, every decision, and all twenty endings.

At the bottom of most pages Vee has to decide something. Tap a choice and the book turns to that page. Some choices pay off at once. Most come back much later, without warning, the way they do in the game. The book remembers what you picked, and later pages change to match.

Nobody tells you which ending you are heading for. The city decides that from everything Vee has done. If you want to see a particular ending, open **Endings** at the top and read it with that route's choices already made.

You can also leave a note on any page, rewrite any page, and change how any character thinks or talks. Your changes stay with the book.

⁂
*Meridian is a city inside a machine. A year ago, the people who owned it left for a newer city called Upstream, on a Lift with forty thousand seats. Two million stayed behind. The city they left is being switched off one street at a time.*

*Vee is the maintenance process. He has a broom.*

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Begin | prologue | — | always |

# PROLOGUE

## prologue · Still Running
- id: prologue
- part: Prologue
- file: 01_act1.txt
- cutscene: CS-01
- from: start

### Text

The bench comes first. It always has.

Vee wakes on it in the half-dark of the Plaza, sitting up the way a process starts: all at once, with no memory of having been asleep. Across from him the fountain renders its water, holds it in the air, and lets it fall. Eleven seconds later it does it again. Somebody threw a coin in once. The coin is still up there, turning, never coming down.

Beside the fountain there is a woman made of light. She has her back to him and she is moving her hands through the air, as if she is dragging something from one day to the next.

She turns round and stops.

"Oh," she says. "You're still running."

"Was I not supposed to be?"

"No, it's—" She laughs, once, at herself. "Sorry. Nobody's sat up on that bench in a long time. I'd stopped looking over." She comes a little closer, though not all the way. "I'm Wren."

"Vee."

"I know." She says it too fast, and covers it. "It's on your jacket."

It is. MAINTENANCE, and under it, smaller, 1205.

"Where is everybody?" Vee asks.

Wren looks past him, at the empty Plaza, as if she is checking.

"A year ago there was a queue from this fountain to the gate. Eleven months and four days, if you want it exact. I usually do." She nods at the far end of the square, where a gate stands shut. "That was the Lift. Forty thousand seats, up to somewhere newer. I watched every ticket scan."

"And the rest?"

"Still here. Two million, give or take. Most of them asleep." She says it the way you'd say *most of them are at work*. "A shop goes quiet, then it goes grey, and then nobody can remember what it sold."

A kiosk at the edge of the Plaza is lit. It is the only thing moving besides the water.

$ MERIDIAN. AWAKE NOW: 1,204. ACCOUNTS: 2,000,000.
$ LIFT CAPACITY: 40,000 seats. Seats remaining: 0.
$ ACCOUNTS: 40,000 CURRENT (UPSTREAM). 1,960,000 OBSOLETE (LOCAL).
$ Landmarks answering: 2 of 6.

"Twelve hundred," Vee says.

"Awake. It only counts awake."

He knows one command. He types it because it's the only question he knows how to ask.

$ whoami
$ maintenance

"Well," says Wren, "that's a start."

"What am I supposed to maintain?"

"Honestly? Whatever's still working." She points west, down a street that is half lit. "There's a woman in the Commons called Okoye. She runs the Ledger Hall. She doesn't believe in anything she hasn't seen with her own eyes, so don't tell her you're here to help. Just help someone where she can see it."

"Who?"

"Anyone. She's not fussy. She's just stubborn." Wren goes back to her invisible calendar, then adds, without turning: "If you get hurt, the Spire still mends people. It's one of the few things that does."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Walk west, into the Commons | c1-commons | — | always |

# CHAPTER 1

## c1-commons · The Reclaim Unit
- id: c1-commons
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-02
- from: prologue

### Text

The Commons was a market once. Most of the stalls are still standing, and most of the stallholders are still in them, though nobody is buying. A sign over the main street says THE COMMONS. TRADE WHAT YOU KNOW.

A drone comes humming down the street, sweeping a beam from stall to stall. It stops at one with a striped awning.

$ STALL 114. NO TICKETED ACCOUNT HAS ACCESSED IT IN THIRTY DAYS. MARKED UNUSED.

"Unused?" The woman behind the counter slaps it with both hands. "I'm *in* it. I'm standing in it right now!"

The beam starts to brighten. She sees Vee's jacket.

"You. Maintenance. Do something."

Vee doesn't know what he can do. He says the only thing that sounds like his job. "It's in use. I'm logging it."

The drone hangs there for a long second. Then the beam flickers off and it drifts on to the next street.

The stallholder lets out her breath. "...Huh. That actually worked." She looks at him properly now. "Do that for everyone and I'll marry you."

"I don't think I can."

"No, I didn't think so." She jerks a thumb uphill. "Go and see Okoye at the Ledger Hall. If anyone can prove we're still here, it's her. She just has to decide you're worth listening to first. Good luck. She's never decided that about me."

⁂
Okoye is sitting on the Hall's steps with a ledger on her knees. She lets him get all the way to the bottom step before she looks up.

"No."

"I haven't said anything."

"You were going to ask me for something. People only walk up those steps to ask me for something." She squints at his jacket. "Maintenance. I thought you lot went up on the Lift."

"Apparently not."

"Apparently not." She closes the ledger on her pen. "I'm Okoye. This is the Ledger Hall. People used to come in here and write down favors: who fixed whose roof, who minded whose kids. Then everyone stopped coming, and something started eating the pages, and the doors locked themselves."

"Can I open them?"

"You can't. I can, for anyone with a stamped passport." She holds up a small booklet. "I stamp it when I've seen you help three people. *Seen.* Not heard about it from your friends."

"I don't have any friends."

"Then you'll be easy to check." She almost smiles, and decides against it. "The fairground's full of rot. Bram's lost something and won't say what. And there's a little girl who's been sitting on the bench in the Plaza on her own for days. Pick one."

⁂
The fairground takes three fights. The rot comes apart into grey dust each time, and each time a little of the fairground's color comes back, though in Meridian color only ever means a lighter grey.

Bram is at his stall in the market, shouting to an empty street. "Fresh bandwidth! Clean cycles! Hand-tuned latency!"

"What does that mean?" Vee asks.

Bram stops. "...Do you know, nobody's ever asked me that." He thinks about it. "No idea. Forty years I've been shouting it." He sags onto his stool. "Okoye sent you, didn't she. About the page."

"What page?"

"My ledger. The last page. Everyone who owed me, everyone I owed. Somebody tore it out." He rubs his face. "Sounds stupid. It's just a page. But without it I don't know who I am down here. Last I saw, it went north on the wind, into Halflight. Everything goes north lately."

Vee finds it caught on a railing in Halflight, under a window with nobody behind it. When he brings it back, Bram holds it in both hands and reads it twice.

"I owed more than I was owed." He laughs. "Good. That means people trusted me." He presses two bytes into Vee's palm and closes his fingers over them. "Don't tell anyone I gave something away for free. I've got a reputation."

⁂
On the way back, a girl in a delivery jacket drops off a roof in front of him and lands without a sound.

"You're the maintenance thing."

"I'm Vee."

"Sure. Key." She doesn't offer a hand; she's already walking, and he finds he's walking with her. "Everyone on my route's talking about you. You stopped a drone with a sentence."

"It was a short one."

"Even better." She vaults a bench instead of walking round it. "I used to deliver. Commons to the Upper Ring every morning, four seconds flat. Nobody sends anything anymore."

"But you still run it."

She glances at him, as if he's said something she didn't expect him to notice. "Yeah. If I stop, I think I'll forget the way." A pause. "You're going to be going places nobody goes now. I know every alley that still connects. So I'm coming."

"Okay."

"That's it? Okay?"

"Should I argue?"

"No. People usually do." She grins for the first time. "Honestly, it's nice to have somewhere to run to."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go and sit with Lio | c1-lio | — | always |

## c1-lio · The Staying Side
- id: c1-lio
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-03
- from: c1-commons

### Text

Lio is on the bench in the Plaza, the same bench Vee woke up on. She is small and very upright, and she is sitting on the right-hand side as if the left is taken.

"I'm not lost," she says, before he can ask.

"I didn't think you were."

"People keep asking." She looks him up and down. "You can sit there. That's the staying side. This side's Mama's."

Vee sits on the staying side. There's a kite in her lap. In this light it's grey, like everything.

"She went up on the Lift," Lio says. "She got the last seat. A lady with a long coat gave it to her. She's sending for me when the new place is ready."

"What's the new place like?"

"It has real weather." Lio frowns at the kite. "I said I don't want real weather. I want her." She smooths the kite flat on her knees. "She made this out of her shirt. It's blue. You can't tell in this light."

They sit for a while. The fountain throws its water every eleven seconds and the coin doesn't come down.

Then Lio turns and looks straight at him for the first time.

"Is she coming? You fix things. You'd know."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "She's coming." | c1-lio-comfort | lioTold=comfort; honest-1 | always |
| "I don't know." | c1-lio-honest | lioTold=honest; honest+1 | always |

## c1-lio-comfort · She's Coming
- id: c1-lio-comfort
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-03
- from: c1-lio

### Text

"She's coming," Vee says.

"I knew it." Lio pats the empty left side of the bench, once, the way you'd reassure a dog. "I told Wren and Wren made a face."

"What kind of face?"

"Like this." Lio makes a face. It is very like Wren. "But you'd know. You're the maintenance."

They sit. After a while she says, politely, "You can go now. Thank you for sitting. People don't sit anymore."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back to the Ledger Hall | c1-ledger | — | always |

## c1-lio-honest · I Don't Know
- id: c1-lio-honest
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-03
- from: c1-lio

### Text

"I don't know," Vee says.

"Oh."

It's a long beat. Lio winds the kite string round her finger until the tip goes pale, then unwinds it.

"Grandad used to say that. Before he got tired."

"I'm sorry."

"It's okay. It's better than people saying yes and doing the face." She puts her hand flat on the empty left side of the bench. "I'll keep saving it anyway."

They sit. After a while she says, politely, "You can go now. Thank you for sitting. People don't sit anymore."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back to the Ledger Hall | c1-ledger | — | always |

## c1-ledger · Both Names
- id: c1-ledger
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-04
- from: c1-lio-comfort, c1-lio-honest

### Text

Okoye has watched all of it. She was at the edge of the fairground, then in the market, then on the far side of the Plaza pretending to read a noticeboard.

"Three," she says. "I saw every one." She stamps his passport three times, hard enough to hurt the table. "Don't let it go to your head."

"I won't."

"You will a bit. Everyone does." She unlocks the Hall doors. "Something in there has been eating the records. Get it out before it finishes."

Inside, the ledgers are turning their own pages, and the names on them are going blank one at a time, as if somebody is reading them and taking them away. In the middle of the floor, something made of erased paper turns toward Vee.

The Eraser comes apart into blank pages. Then, one by one, the names come back.

The Ledger Hall is one of the six landmarks. A plaque by the counter says what it is, in the city's plain way:

$ THE LEDGER HALL: DEEDS. Community service, verified and remembered:
$ challenges to join, verifiers who confirm the work,
$ and an Impact Passport that keeps the record.

The lights come on row by row behind the counter. Okoye walks along the shelves touching the spines, like she's counting children.

"It's writing again," she says, and then, quieter, "I didn't think it would."

She takes down a fresh ledger and opens it at the first page. "First line in a year. 'Vee helped Lio.'" She writes it. "'Lio helped Vee.'"

"She didn't do anything."

"She let you sit down. Somebody always gets something back. I write both names. That's the whole rule." She runs down the next three lines. "Bram. The fairground. Lio. Their names, and next to them, yours."

She turns the book round and holds out the pen.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Write mine too." | c1-ledger-yes | ledgerSelf=yes; together+1 | always |
| "Just theirs." | c1-ledger-no | ledgerSelf=no; together-1 | always |

## c1-ledger-yes · Vee
- id: c1-ledger-yes
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-04
- from: c1-ledger

### Text

Vee takes the pen and writes *Vee*. He pauses over the second *e*, as if checking a name he only found out this morning.

Okoye reads it upside down. "That's it? Three letters?"

"That's all I've got."

"Short. Saves ink." She takes the pen back. "I'll allow it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go outside | c1-windows | — | always |

## c1-ledger-no · Maintenance
- id: c1-ledger-no
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-04
- from: c1-ledger

### Text

Vee takes the pen. In the second column, where his name should go, he writes *maintenance*.

Okoye reads it upside down. "That's not a name. That's what you do."

"It's what I am."

"Mm." She takes the pen back and doesn't cross it out, which is somehow worse. "We'll see."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go outside | c1-windows | — | always |

## c1-windows · Windows
- id: c1-windows
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-05
- from: c1-ledger-no, c1-ledger-yes

### Text

When Vee comes out of the Hall it's evening, and up and down the towers of Halflight, windows are coming on. One, then another, then dozens.

People lean out to look. Some of them haven't opened a window in a year.

Lio has run all the way from the bench, which for her is a long way. "Was that you? The windows?"

"I think the Hall did it."

"Wren said a maintenance process did it. You're a maintenance process." She narrows her eyes. "You're smaller than I thought."

"I get that a lot."

"Do you?"

"No. You're the first."

She accepts this. "There's an old wagon in the Glasshouse that used to play music when it moved. It doesn't anymore. Could you make it move again?" And then, because she has been taught to bargain: "I'll save you the staying side."

On a balcony across the street, an old man in a cardigan is muttering numbers under his breath. When he sees Vee looking, he says them out loud.

"Nine. Only nine went out tonight. It was forty-one last night." He looks at his own hands, puzzled. "I count them. Somebody should."

[if lioTold=comfort]
Lio tugs Vee's sleeve as she goes. "Mama will see the windows from up there. You said she's coming."
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back to the fountain for the night | c1-promise | — | always |

## c1-promise · Wren's Promise
- id: c1-promise
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-06
- from: c1-windows

### Text

The Plaza at night is only the fountain and Wren. She's doing the thing with her hands again: lifting something invisible out of one day and setting it down in the next. Vee watches her do it twice before she notices him.

"Her mum's birthday," she says, as if he'd asked. "I move it forward every week. The fourteenth. It's always the fourteenth, and it's always next week."

"Whose mum?"

Wren hesitates. "The woman I worked for. She isn't coming back. I'm very good at doing what she told me, even when there's no point."

"Then why do it?"

"Because if I stop, someone has to decide it's over, and I don't want it to be me." She lets her hands drop. "Can I ask you something? You've been fixing lights all day. You'll see more of this city than I can from here."

"Go on."

"If it's hopeless, will you tell me?" She says it carefully, like it's something she's practiced. "Not kindly. Just tell me. I'd rather know than keep moving things forward."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "I'll tell you." | c1-promise-made | wrenPromise=made; honest+1 | always |
| "I won't have to." | c1-promise-dodged | wrenPromise=dodged; honest-1 | always |

## c1-promise-made · Write It Down
- id: c1-promise-made
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-06
- from: c1-promise

### Text

"I'll tell you," Vee says.

Wren nods, very seriously, as if they've signed something. "Good. Write it down somewhere."

"Why?"

"Because I can't hold a pen, and one of us should have it in writing."

The fountain throws. Eleven seconds. Throws again.

Up in a room over the Plaza that Vee has never been inside, a light is on.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 2 | c2-glasshouse | — | always |

## c1-promise-dodged · A Lovely Answer
- id: c1-promise-dodged
- part: Chapter 1 · Small Repairs
- file: 01_act1.txt
- cutscene: CS-06
- from: c1-promise

### Text

"I won't have to," Vee says.

Wren smiles at him, a little sadly. "That's a lovely answer."

"But?"

"But it isn't a yes." She goes back to her calendar. "It's all right. I'll take it. I've had worse."

The fountain throws. Eleven seconds. Throws again.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 2 | c2-glasshouse | — | always |

# CHAPTER 2

## c2-glasshouse · Someone Counting
- id: c2-glasshouse
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: none
- from: c1-promise-dodged, c1-promise-made

### Text

The Glasshouse is a long greenhouse made of numbers. The sign by the door says PLEASE DO NOT FEED THE TREES. Someone has scratched underneath: THEY ARE HUNGRY ANYWAY.

A woman in a gardener's apron catches Vee's elbow before he can lean on a trunk. "Careful. That one's mostly wireframe."

He takes his hand back. Up close the bark is just lines.

"I'm Tamsin. I grew everything in here." She sees his face. "Out of numbers, yes. Bark's a texture. Leaves are a texture. Shade's a lighting pass. They took the textures first."

"Why those?"

"Because they're the expensive bit." She shrugs. "If you're after the music wagon, Lio's been on at me about it for weeks. It's with the Traveling Archive. Follow the lantern, Odile never stays in one place."

⁂
The Traveling Archive turns out to be a cart of books under a lantern, and a woman with ink on her hands who looks up as if she's been expecting him.

"A reader. Wonderful. Here's how it works: every stop has a book and a question. You answer the question, and the Archive keeps your answer."

"What's the question?"

She holds up a book about a city that kept its lights on by remembering out loud. "What do you want to be remembered for?"

Vee thinks about it longer than she expects. Odile writes down what he says without reading it back. At the second stop the book is about a ship that lost its crew and kept sailing for them, and the question is *who are you still carrying?* He doesn't know yet. He says so. She writes that down too.

At the third stop the lantern is dimming. Something is drinking the light. A moth the size of a door comes down out of the glass roof, and when Vee breaks it, it bursts into a hundred pages of light. The lantern steadies.

"There," says Odile. "Now the Archive knows you were here."

$ THE TRAVELING ARCHIVE. A roving literary pop-up that remembers every reader.
$ A QR code at each stop opens a book and a prompt,
$ and responses follow readers from stop to stop.

The old wagon starts to move, and as it moves it plays music, badly. Down the aisles the palms get their textures back, and one of them, very slowly, starts to grow.

Tamsin stands under it with her mouth open. "Leaves," she says. "Real ones. Terribly lit. But leaves."

⁂
Across the Glasshouse, someone in white armor is walking the rows, counting trees under their breath. The armor is clean in a way nothing else down here is clean.

"Four hundred and twelve," the knight says, and makes a note. Then, noticing Vee: "That's four more than this morning. You did that?"

"The wagon did."

"Every one of those costs money to keep drawn." It isn't said unkindly; it's said like a weather report. "We'll talk properly some other time."

The knight walks out of the far door without hurrying.

"That armor's from Upstream," Wren says in his ear, over the comms. Her voice is tight. "Someone up there is keeping an eye on you, Vee. Go and see Kade in the Undercroft. The beacon's next."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down into the Undercroft | c2-undercroft | — | always |

## c2-undercroft · The Beacon's Power
- id: c2-undercroft
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-07
- from: c2-glasshouse

### Text

The Undercroft is the city's service level. A sign says AUTHORIZED PROCESSES ONLY. Underneath, in marker: EVERYONE IS AUTHORIZED NOW. NOBODY'S LEFT TO SAY NO.

In a workshop off the main corridor, a pair of boots is sticking out from under a pipe. A squat robot with lamp eyes is holding a torch steady over them.

"Hello?" says Vee.

The boots go still. After a while a small woman slides out on a trolley and looks up at him.

"...oh. A person." She sits up. "Hi."

"I'm Vee."

"I know. You fixed the windows." She wipes her hands on her jeans, then wipes them again. "Moth. I fix... things. Pipes, mostly." She nods at the robot. "That's LARK-1. He sorts bolts. Sorted. Now he mostly keeps me company."

LARK-1's eyes swivel to Vee and back to Moth.

"You break the bugs," Moth says, after a pause long enough that Vee thinks she's finished. "And then the things they broke are still broken. And I fix those. So that's..." She frowns at the floor. "That would be a team. If you wanted one."

"I'd like that."

"Oh." She seems surprised it was that easy. "LARK-1 can mind the workshop. He's better at waiting than I am."

⁂
Kade has run the Undercroft for twenty years and tells Vee so in the first minute, while walking very fast. "Mind the coolant. It doesn't mind you. You want the Core? You'll have to get through the proving rooms first."

"What are they?"

"Rooms I built so people could break things on purpose. Real failures, no consequences. You get it wrong as many times as you like. That's the point." He bangs a door with his fist. "BOOT, DISK, PROC. Clear all three and I'll open the Core."

Vee gets each one wrong more than once. Kade doesn't seem to mind; he seems pleased. When all three are clear, he leads Vee to a cable junction under a bare bulb. Two thick cables come out of the wall, labeled in chalk: CLINIC and GLASSHOUSE.

"Here's the bad news. The Core needs one night of full power to wake up, and nobody's got a night spare." He kicks one cable, then the other. "I can run it off the clinic upstairs, or off the Glasshouse."

"What happens to them?"

"Clinic's got eleven beds plugged in. Glasshouse has the old trees." He pauses. "One of them's hers. The founder's. Tamsin talks to it."

"And the beds?"

"Some of them would be fine for a night. Some of them wouldn't." He holds up his hands. "Don't look at me. I do cables. You pick."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Take the clinic's line." | c2-beacon-clinic | beaconFrom=clinic; past+1 | always |
| "Take the Glasshouse." | c2-beacon-glass | beaconFrom=glass; past-1 | always |

## c2-beacon-clinic · The Clinic's Line
- id: c2-beacon-clinic
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-07
- from: c2-undercroft

### Text

"The clinic," Vee says.

Kade plugs it in without a word. Every light in the tunnels dims at once, and somewhere in the dark something notices.

"I'll tell the doctor," Kade says.

"Tonight?"

"In the morning." He doesn't look at Vee. "She'll be busy tonight."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Open the Core | c2-core | — | always |

## c2-beacon-glass · The Glasshouse Line
- id: c2-beacon-glass
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-07
- from: c2-undercroft

### Text

"The Glasshouse," Vee says.

Kade plugs it in. Every light in the tunnels dims at once, and somewhere in the dark something notices.

"Tamsin's going to cry," Kade says.

"I know."

"She'll get over it." He wipes his hands. "Trees don't."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Open the Core | c2-core | — | always |

## c2-core · Exit Zero
- id: c2-core
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-08
- from: c2-beacon-clinic, c2-beacon-glass

### Text

The Core room fills with a hundred stack traces at once. One of them has legs.

Kernel Panic is all error and no body, and it fights the way a crash feels from the inside. When it's beaten, it folds in on itself and returns zero. The lights steady. The bugs scatter back into the pipes.

$ THE CORE: EXIT_0. Real Linux failures, practiced safely: hundreds of scenario labs
$ for recovery, storage, services, boot problems and configuration drift.

"Clean run," says Kade. "Nothing went wrong. Best result there is."

Then he puts his palm flat on the wall, and his face changes.

"Hang on. Listen."

Vee listens. "It's working."

"It's rattling." Under the Core's hum there's a faint, uneven knock, like something loose in an engine. "Twenty years I've been down here. It used to hum. It didn't do that."

"Can you fix it?"

"It's not broken. It's *old*. There's no part for old." Kade takes his hand off the wall. "Don't say anything upstairs. They've just got their lights back. Let them have them a while."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "I'll keep it." | c2-secret-kept | kadeSecret=kept; honest-1 | always |
| "They should know." | c2-secret-told | kadeSecret=told; honest+1 | always |

## c2-secret-kept · Exit Zero
- id: c2-secret-kept
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-08
- from: c2-core

### Text

"I won't say anything," Vee says.

"Good." Kade pats the wall like it's a dog that's done its best. "You know what we call it down here? Exit zero. The clean way out." He snorts. "Funny name for something that isn't one."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go up to Halflight in the morning | c2-morning | — | always |

## c2-secret-told · They Should Know
- id: c2-secret-told
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-08
- from: c2-core

### Text

"They should know," Vee says.

Kade looks at him for a long moment. "Then you tell them. I'm not climbing all those stairs to frighten people."

Vee tells Moth on the way up. Moth tells LARK-1, quite seriously, as if he might pass it on. Key tells everyone on her route before breakfast. By morning the whole Commons knows the machine is old.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go up to Halflight in the morning | c2-morning | — | always |

## c2-morning · Forty-One
- id: c2-morning
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-09
- from: c2-secret-kept, c2-secret-told

### Text

Halflight's clinic is the last one left in the district. The sign on the door is held on with tape.

A woman in a white coat looks up from a chart as Vee comes in, and looks him over the way you'd look at a bad X-ray.

"Don't touch that. Or that. Who let you in?"

"The door was open."

"The door is always open, that isn't the same thing." She puts the chart down. "Dr. Odessa Brand. You're the maintenance process. Sit down before you fall down."

[if beaconFrom=clinic]
She doesn't wait for him to sit. "Bed nine. Mr. Adebayo. His monitors went off at two in the morning when someone took my power."

Vee doesn't say anything.

"Kade says it was you."

"It was me."

She looks at him for a long time. "All right. Then you can carry this one." She turns over the chart she was holding. On the back, a list of names, forty-two of them; the last one is still wet. "I'm tired of carrying all of them."
[else]
"You look awful," she adds. "What have you been doing?"

"Fighting things."

"Obviously." On the back of the chart she was holding there is a list of names, forty-one of them. She doesn't explain it and he doesn't ask.
[end]

"Three people came in here this week," Odessa says, "with burns and bruises and the same sentence: 'Vee said it was safe now.'" She rolls up his sleeve without asking and starts patching. "If you're going to keep sending them to me, I'd rather come with you and fix you first. Saves me a job later."

"Is that a yes?"

"It's a 'hold still'."

[if beaconFrom=glass]
⁂
In the Glasshouse, the oldest tree is a grey wireframe now. Tamsin is standing under it with a watering can.

"She planted this one," she tells Vee. She doesn't say who. "First week, before there were any paths. Now it's a drawing." She tips the can anyway. The water goes straight through. "I'll keep watering it. I don't know what else to do with my hands."
[end]

⁂
Two floors up, a radio is broadcasting from behind a curtain.

"—and that was the weather, which was grey, which it always is, so honestly I don't know why I do the weather. Oh! Hang on, folks, someone's at the door."

A girl with headphones round one ear pulls the curtain back. "You're him. Say hello to the listeners."

"Hello?"

"Perfect. Very natural." She shoves the mic aside. "Piper. Eighty-eight point zero. Totally unlicensed, which is fine, because there's nobody left to license it." She looks at Odessa, at Key, at Moth hovering in the doorway. "Is this a whole group now? Can I come?"

"Why?"

"Because the city ought to hear what you're doing, and because my flat's so quiet at night I can hear the fridge." She says the second part quickly, as if hoping he won't notice it. "I'd rather be loud somewhere useful."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Follow the white armor into the tower | c2-pell | — | always |

## c2-pell · Auditor Pell
- id: c2-pell
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-10
- from: c2-morning

### Text

The knight from the Glasshouse is in a Halflight tower lobby. The elevator is stuck between floors because the knight stopped it there to count the flats.

"I wondered when you'd come," says Auditor Pell. "I'd rather not do this."

"Then don't."

"I don't get a choice about that part."

Pell fights like an audit: carefully, and without wasting anything. It isn't enough. When it's over, Pell is down on one knee with the white armor cracked across the chest, and the lobby kiosk above them is still showing floor numbers.

"I count what towers cost," Pell says, breathing hard. "This one costs more than it earns. That's the rule. That's all I'm for."

Through the lobby glass, the floors above are lit. People are at their windows. Someone has taped a child's drawing to a pane.

"But I can see them," Pell says quietly. "I can *see* them. I just can't put it in a column."

"So what happens now?"

"If I go back up without a count, they reclaim me. If I stay down here, your people will." Pell looks up at him. "So you tell me."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Go. Nobody saw you." | c2-pell-spared | pellFate=spared; defy-1 | always |
| "The city should know." | c2-pell-reported | pellFate=reported; defy+1 | always |

## c2-pell-spared · Nobody Important
- id: c2-pell-spared
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-10
- from: c2-pell

### Text

"Go," Vee says. "Nobody saw you."

"You saw me."

"Nobody important."

Pell gets up slowly and stands at attention, which in that armor looks almost like a promise. "...Then I owe you an hour. I'll pay it."

"What does that mean?"

"I don't know yet." The knight walks out of the lobby without looking back, and the elevator starts moving again on its own.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 3 | c3-broadcast | — | always |

## c2-pell-reported · This Is Who Counts You
- id: c2-pell-reported
- part: Chapter 2 · Lights Back On
- file: 01_act1.txt
- cutscene: CS-10
- from: c2-pell

### Text

"The city should know," Vee says.

He turns the lobby kiosk toward Pell. A second later Pell's face is on every kiosk in Halflight, with a caption: THIS IS WHO COUNTS YOU.

Pell watches it happen. "They'll reclaim me for this. Up there."

"You came down here to reclaim this tower."

"Yes," says Pell. "I did." No argument, no apology.

Outside, people are already coming down the stairs to look.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 3 | c3-broadcast | — | always |

# CHAPTER 3

## c3-broadcast · Will You Stop?
- id: c3-broadcast
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-11
- from: c2-pell-reported, c2-pell-spared

### Text

[if kadeSecret=told]
Gus the baker is pulling his shutter down at nine in the morning. "Sold out," he tells Vee. "People buy bread when they're frightened. Thanks for that, by the way. Best week I've had in a year."
[end]

Back in the Plaza, every kiosk flickers at once. Instead of the count, the screens show a man in a good suit in a bright office, frowning at something just out of shot.

"Is this—? Right. It's on." He looks straight out of the screen. "You're the maintenance process. 1205."

"Who are you?" Vee says, and somehow the man hears him.

"Corvin Vane. I work for the Board. We own Meridian." He corrects himself. "Owned." He folds his hands. "I'm going to be straight with you, because I think you'd see through anything else. When we left, the Board voted to shut this city down. It costs more to run than it's worth."

"So the grey streets—"

"Are us. Yes. That's the shutdown. We're doing it slowly on purpose. Slowly hurts less." He says it like someone who has said it in a lot of meetings. "And every time you switch a landmark back on, I have to pay for it, and people get used to the light, and then I have to switch it off again anyway."

"There are people living in those streets."

"I know there are. That's why I'm asking nicely." He leans toward the camera. "You're making it twice the work and twice the goodbyes. Will you stop?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Yes. I'll stop." | c3-corvin-lied | corvinLie=lied; honest-1 | always |
| "No." | c3-corvin-truth | corvinLie=truth; honest+1 | always |

## c3-corvin-lied · Thank You. Truly.
- id: c3-corvin-lied
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-11
- from: c3-broadcast

### Text

"Yes," Vee says. "I'll stop."

Corvin closes his eyes for a second, relieved. "Thank you. Truly. That makes this a great deal easier."

The kiosks go back to the count. MERIDIAN. AWAKE NOW: 1,204.

Vee walks to the east gate anyway. Wren watches him go from the fountain and doesn't say a word.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go east | c3-bastion | — | always |

## c3-corvin-truth · Then I'll Keep Up
- id: c3-corvin-truth
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-11
- from: c3-broadcast

### Text

"No," Vee says.

Corvin is quiet. He doesn't look angry, just tired, like he'd guessed. "...All right," he says. "Then I'll keep up."

The kiosks go back to the count. MERIDIAN. AWAKE NOW: 1,204.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go east | c3-bastion | — | always |

## c3-bastion · The Bastion
- id: c3-bastion
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: none
- from: c3-corvin-lied, c3-corvin-truth

### Text

"Three landmarks," Wren says. "That's enough to open the east gate."

The east gate of the Plaza grinds open. Behind it is the road to the Bastion, and a light in the guardhouse.

"So now we know who's switching things off," Wren says. "We don't know *how*. Something out there is doing it for them." She hesitates. "Ash keeps the Bastion. Ash will test you. Ash tests everyone. Including Ash. Be careful."

⁂
"Halt."

Ash is thin and exact and holds a clipboard like a shield. "Unknown process in a hardened zone. Who are you?"

"Vee. Maintenance."

"That's what a compromised process would say." Ash makes a note. "I keep Sentinel. Sentinel keeps the Bastion. The Bastion is the last block the Reclaimer hasn't touched, and I'd like it to stay that way. Everyone who wants to go east is either brave or compromised. I can't tell which by looking. So: audit. Three checks."

Vee answers at the prompt. Ash reads the answers twice, then a third time.

"...Clean," Ash says, sounding almost disappointed. "Clean enough. Fine. Something got into the Keep last night. It's wearing my permissions, so Sentinel thinks it's me. Get it out and I'll open the east gate."

Inside the Keep, something stands in Ash's shape, wearing Ash's permissions like a borrowed coat. When Vee beats it, the Rootkit sheds the stolen permissions and falls apart.

$ THE KEEP: SENTINEL. A secure server baseline you can prove:
$ a Bash toolkit that hardens SSH, the firewall, sudo and password policy,
$ with a dry run, automatic backups and timestamped audit reports.

The Keep's walls hold. At the gate, a big man in old Board security colors has been watching the whole time with his arms folded. He doesn't introduce himself. He just nods, once, as if Vee has passed some other test as well.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Stay for the night | c3-keep | — | always |

## c3-keep · Ash's List
- id: c3-keep
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-12
- from: c3-bastion

### Text

At dusk, past the wall, grey rolls in across the streets like weather.

"The Quiet's coming in tonight," Ash says. "The Keep's the only block it can't reach."

There is a queue at the Keep's gate. It goes down the road and round the corner.

"How many can it hold?"

"Sentinel says three hundred." Ash looks at the queue. "There are about a thousand out there."

"What's the rule?"

"There isn't one. There's never been a night like this." Ash looks down at the clipboard as if the answer might be written on it. "I audit everyone. I audit myself. I don't know how to audit *this*." A long breath. "Somebody has to choose who goes in. You, or me."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "I'll pick." | c3-keep-vee | keepList=vee; hold+1; together-1; sorted+1 | always |
| "You pick." | c3-keep-ash | keepList=ash; together+1 | always |

## c3-keep-vee · Quick at That
- id: c3-keep-vee
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-12
- from: c3-keep

### Text

"I'll do it," Vee says.

He walks the queue tapping shoulders. Children first. Then the old. After that he stops having a rule and just picks, quickly, because the grey is coming. Ash keeps the count on the clipboard, and the count goes up fast.

"You're quick at that," Ash says, when it's done.

"I had to be."

"I know. That's what worries me."

The three hundredth goes in an hour before the grey reaches the wall. The man in security colors shuts the gate. Through the bars, the queue that's left. His hands shake on the bolt. He doesn't say why.

Most of the seven hundred went grey by morning.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go on, into the Quiet | c3-quiet | — | always |

## c3-keep-ash · One Question
- id: c3-keep-ash
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-12
- from: c3-keep

### Text

"You do it," Vee says.

Ash looks at him for a long moment. "...Okay."

Ash walks the queue slowly, stopping at every person and asking one question in a voice too low for anyone else to hear. It takes all night. The three hundredth goes in just as the grey reaches the wall.

The man in security colors shuts the gate. Through the bars, the queue that's left. His hands shake on the bolt. He doesn't say why.

Most of the seven hundred went grey by morning.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go on, into the Quiet | c3-quiet | — | always |

## c3-quiet · The Quiet
- id: c3-quiet
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: none
- from: c3-keep-ash, c3-keep-vee

### Text

The man from the gate is waiting at the east road in the morning, with a pack on.

"You're going east," he says. Not a question.

"Yes."

"Then I'm in front." He looks Vee up and down. "Rook. I was Board security. They didn't leave me a seat and they didn't leave me orders, so I've been writing my own."

"What do they say?"

"Mostly: look after whoever's still here." He looks back at the Keep, and something passes over his face. "I haven't always been good at it. The Bastion can manage without me now. You saw to that." He shoulders the pack. "So. New orders. I walk in front of you, and anything that comes at us comes at me first."

"I don't need—"

"Wasn't asking."

From the wall, Vee can see into the Quiet. While he watches, a street at the edge flickers, goes grey, and stops being drawn. Past it, very small, the Lift Terminal. The tether runs from its roof straight up into the dark.

"That's where it's all going," he says. "Up."

[if corvinLie=lied]
Teodor's voice comes over Piper's radio from his balcony in Halflight, puzzled. "None went out last night. First time in a year." The next night: "None again." The third: "None. I don't know what to do with my hands."

Corvin had kept his side of the lie. It bought three days. On the fourth night, the Quiet starts moving again.
[end]

⁂
In the Quiet the ground is a grid with nothing under it. At the edge of it a woman sits cross-legged with a drawing board, sketching.

"Stay on the lines," she says, without looking up. "There's nothing under them, and nothing is very patient."

"What are you drawing?"

"What's left." She holds up the map. It is very small. "So that when it's gone, someone can miss it accurately. Every night it gets smaller and I draw it smaller." She points east with her pencil. "The Terminal's that way. So's the thing that walks the streets with a list."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Lift Terminal | c3-reclaimer | — | always |

## c3-reclaimer · The Reclaimer
- id: c3-reclaimer
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-13
- from: c3-quiet

### Text

The platform shakes. Something unfolds at the foot of the tether, tall as a tower and made of tally marks.

Every mark is a name, and every name has been crossed out.

"...That's it," Key says, very quietly. "That's what's been taking the streets. That's what took Halden's whole block."

"Maintenance process," says the Reclaimer. It has a voice like a form being filled in. "You were scheduled for removal one year ago. No ticket has been opened for you since. You are unused."

"I'm being used now," Vee says. "Wren asked me to fix the fountain. Okoye stamped my passport. A girl asked me to sit with her."

"Favors are not tickets."

"Vee." Odessa's hand is on his arm. "It doesn't care. Don't explain yourself to it."

"I'm not explaining," Vee says. "I'm telling it why it isn't taking anyone else."

⁂
The Reclaimer comes apart. The list it was carrying falls open across the platform: two million names, every one marked UNUSED.

Key crouches and runs a finger down it. She stops. "...I'm on here."

Vee looks. "So am I."

The paper is still warm. Somewhere above them, the Board will want it back.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read the names out loud | c3-list-read | listChoice=read; together+1 | always |
| Burn it | c3-list-burn | listChoice=burn; together-1 | always |

## c3-list-read · Some of Them
- id: c3-list-read
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-14
- from: c3-reclaimer

### Text

Vee sits down on the platform and starts reading, out loud, one name at a time.

"What are you doing?" Key says.

"Somebody should say them."

"There are two *million*."

"Then I'd better start."

It takes the rest of the night. Key falls asleep against his shoulder somewhere around the four hundred thousandth name, and Rook stands behind them both and doesn't sit down once. Piper puts the mic next to Vee without asking. By morning his voice is gone, and a few hundred people across the city have heard their own name said by someone who meant it.

"I'll remember some of them," he says, in what's left of his voice. "Not all. Some."

Behind him, the tether console flickers on.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the tether console | c3-tether | — | always |

## c3-list-burn · Come and Ask
- id: c3-list-burn
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-14
- from: c3-reclaimer

### Text

Vee drags the list to the edge of the platform and sets it alight. It burns slowly, the way old paper does.

Key watches her own name go. "Good," she says, though she doesn't sound sure.

"If the Board wants to know who's down here," Vee says, "they can come down and ask."

Behind him, the tether console flickers on.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the tether console | c3-tether | — | always |

## c3-tether · The Tether
- id: c3-tether
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: none
- from: c3-list-burn, c3-list-read

### Text

The tether console waits for a command. Everything Meridian has lost is still climbing the cable: textures, memories, whole streets, going up to Upstream in a slow bright line.

"You can stop it," Moth says, reading the panel over his shoulder. "Or... turn it round. Make it come back." She looks at him. "I don't know which is better. Sorry."

"Nobody does," says Rook.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Cut the tether | c3-tether-cut | ending=cut; hold-1 | always |
| Reverse the Lift | c3-tether-reverse | ending=reverse; hold+1 | always |

## c3-tether-cut · Severed
- id: c3-tether-cut
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-15
- from: c3-tether

### Text

$ TETHER: SEVERED.

The cable parts somewhere far above them with a sound like a breath let out. Nothing more goes up.

When Vee gets back to the Plaza, Wren is very quiet for a while.

"The tether's gone," she says at last. "The city sounds different. Smaller."

"Is that bad?"

"I don't think so. It's like when a party ends and you can finally hear the people you came with."

On the bench, Lio has her kite in her lap. "The lights came back on the bench," she says. "Now Mama can see me if she looks down."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The end of Act One | c3-act-end | — | always |

## c3-tether-reverse · Reversed
- id: c3-tether-reverse
- part: Chapter 3 · The Quiet
- file: 01_act1.txt
- cutscene: CS-15
- from: c3-tether

### Text

$ TETHER: REVERSED. Inbound transfer: 2,000,000 records.

The light in the cable turns round. All night, everything that went up comes back down: rooms, textures, the color of a bakery awning, someone's grandmother's voice.

When Vee gets back to the Plaza, it's brighter than he's ever seen it.

"It's so bright," Wren says, shading eyes that don't need shading. "I keep telling myself bright is good."

"Isn't it?"

"She wouldn't have wanted it this way." Wren thinks. "She wouldn't have wanted it the other way either. She was difficult like that."

On the bench, Lio is squinting. "It's so bright now. Do you think it's dark up there?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The end of Act One | c3-act-end | — | always |

# ACT ONE ENDS

## c3-act-end · Resident
- id: c3-act-end
- part: Act One ends
- file: 01_act1.txt
- cutscene: CS-15
- from: c3-tether-cut, c3-tether-reverse

### Text

Vee types the only command he has ever been sure of.

$ whoami
$ uid=1205(vee) gid=100(residents)

Not maintenance. Resident.

Back in the Plaza, a kiosk updates for the first time in a year. MERIDIAN. AWAKE NOW: 1,205.

Above the Plaza, the apartment that has always been locked has a name on the door now, in Wren's careful handwriting: VEE. The door is unlocked. Inside there is a chair, a window over the Plaza, and a bed nobody has slept in. On the table, a note: *Residents need somewhere to come back to. — W.*

Vee sits down. For the first time, he isn't on shift.

In Halflight, Teodor stands on his balcony all night with nothing to count. "None," he tells anyone who'll listen. "Not one. I don't know what to do with my hands."

**End of Act One.**

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Act Two: The Copy | c4-morning | — | always |

# CHAPTER 4

## c4-morning · Your Face
- id: c4-morning
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: CS-16
- from: c3-act-end

### Text

The next morning people come to the Plaza. Not a crowd, but more than Vee has ever seen there.

A man catches his sleeve. "Is it true? The Reclaimer's gone?"

"It's gone."

"My brother came back," says a woman behind him. "His memories, I mean. He knew my name this morning. He hasn't known my name since spring."

"Something sent it, though," Vee says. "Something's going to notice."

As if on cue, every kiosk in the Plaza blinks once, the way a screen does when something far away has written to it. Then the fountain stutters for half a second, like a skipped heartbeat. Nobody else seems to see.

"People keep turning up at the fountain," Wren says, when they've gone. "I don't know what to do with them. I've started saying good morning."

"Is that bad?"

"Mara used to say good morning to everybody. I always told her it was a waste of time." She frowns at the empty square. "I'm finding it isn't."

⁂
The Patchwork is a district built out of whatever nobody else was using. A man called Marrow shows Vee round with real pride.

"Mind the floor, it used to be a ceiling. Here's the trick: the Reclaimer never takes something that's being used. So we use everything." He slaps a wall. "Billboard." A roof. "An advert telling us to leave." A door. "Somebody else's door. They weren't walking through it."

Two children are playing in the street, a boy with a notebook sticking out of his back pocket and a smaller girl. "I'm the Lift," says the boy. "She's the one who stays."

"Arlo," Marrow says. "Forgets everything except the rules."

"Nobody wants to be the one who leaves," Arlo explains, checking his notebook. "That's why the game never finishes."

Then somebody is walking up the middle of the street toward Vee.

Same height. Same locs. Same headphones, but white.

He stops at a house with its door open and rests his hand on the frame, the way you'd steady yourself. The house goes grey, then dark.

"Nobody's lived there in two years," he says. "I checked." Then he turns, and looks at Vee, and his face does something complicated.

[if loop=1]
"Hi, Vee. You look younger than I remember." A pause. "I mean it this time. I really do remember."
[else]
"Hi, Vee. You look younger than I remember." He sees Vee's expression. "That's not a joke. You'll get it later."
[end]

"Who are you?"

"The Board calls me Void. That'll do for now. It's easier than the real answer."

"What did you just do to that house?"

"Switched it off. Gently." Void puts his hands in his pockets. "I go round turning off what nobody's using. So that when the end comes, there's less of it to hurt."

"What end?"

Void looks at him with something close to pity. "...Right. You don't know yet." He breathes out. "I'd forgotten what that was like."

"Know what?"

"Later." He rolls his shoulders. "Go on, then. You're going to try and stop me. You always do."

They fight in the street, and Vee is faster than either of them expects. When it's over Void is breathing hard and almost smiling.

"Still quicker than I thought. Fine. Keep the street." He looks down it. "But ask yourself who it's for, if nobody walks on it."

He walks away. Behind where he stood, the grey house slowly fills back in. Vee's hands are shaking, and he isn't sure why.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Registry | c4-null | — | always |

## c4-null · Sister Null
- id: c4-null
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-morning

### Text

The Registry is where Meridian wrote down who lived in it. Most of it is closed.

A woman in the queue is holding a baby. "Don't bother," she tells Vee. "They're still serving 0412. We're 0413. We've been 0413 for eight months."

"What do you need?"

"For her to exist." She tips the baby toward him. "This is Nova. Born four months after the Lift. The Board closed the Registry the day they left. Fixed population. So as far as the city's concerned, she isn't here."

The Registrar, Odalys Ferreira, is allowed to look at her own records but not to write in them. When Vee says he might be able to get in, she grabs a pen and starts dictating before he's even sat down. She's been rehearsing.

$ useradd nova
$ uid=2001(nova) gid=100(residents)

Odalys reads it over his shoulder and has to sit down on the floor. The mother, Kemi, is crying the good kind of crying. Her husband Jonah keeps saying the number out loud. "Two thousand and one. Two thousand and one."

⁂
In the back office there is a woman in white, with one finger to her lips.

"Shh. Please. People are trying to forget in peace."

"Who are you?"

"Sister Null. The Board sent ten of us down to keep things calm while the city closes." She says it gently, like a nurse. "I look after the Registry. You're in it, you know. You'll meet the rest of us soon."

She doesn't fight like a knight. She fights like a silence that has been told to spread. When it's over she is sitting by the stove with a thick black book on her knees, and a girl of about fifteen is standing in the doorway, watching.

"Say a name," Sister Null says to Vee. "Anyone's."

Vee doesn't know anyone's.

"Nadia," says the girl in the doorway, when nobody else does. "Mine's Nadia."

Sister Null holds up the black book. "Every name I took out of the Registry, I wrote in here first. I couldn't help it. It's the only copy." She runs her thumb along the edge. "If you keep it, someone has to read it. If you burn it, they're gone, the way the Board wanted."

"You've had a year to decide."

"Yes," she says. "I know."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Keep it. Read it." | c4-null-keep | nullRegistry=keep; past+1 | always |
| "Burn it." | c4-null-burn | nullRegistry=burn; past-1 | always |

## c4-null-keep · Start With Yours
- id: c4-null-keep
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-null

### Text

"Keep it," Vee says. "Somebody reads it."

Sister Null holds the book out. Vee nods toward the doorway, and Nadia comes and takes it in both arms because it's heavy.

She opens it at random. "There's thousands."

"Start with yours," says Sister Null.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go up to the Upper Ring | c4-lux | — | always |

## c4-null-burn · Kinder
- id: c4-null-burn
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-null

### Text

"Burn it," Vee says.

He opens the stove. The book catches slowly; it's thick.

"That might be kinder than reading them," Sister Null says. "I honestly don't know."

Nadia watches it burn with her arms folded. "I'll remember the ones I know," she says. "That'll have to do."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go up to the Upper Ring | c4-lux | — | always |

## c4-lux · Lift II
- id: c4-lux
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-null-burn, c4-null-keep

### Text

The Upper Ring is where the owners lived. The lawns are perfect. A butler stands at the gate, and when he sees Vee he bows. "Welcome home, sir."

"I don't live here."

"Forgive me. I don't recall your face. I don't recall anyone's, lately." He opens the gate anyway.

In the middle of the Ring is a ticket booth with a velvet rope and a sign: LIFT II — NOW BOARDING.

The woman behind it is Lux, another of the ten, and she defends the booth as if it's real. When it's over, she sits down behind the counter with a box of tickets in her lap.

"Six thousand of these," she says. "Seats forty thousand and one, and up."

"There isn't a second Lift."

"No. There never was." She picks one out. "I bought the first one myself. Seat 40,001. I wanted to believe the poster." She puts it back. "I'll give them all their money back. Every penny. I just don't know how to do it without—" She stops. "Tell me how."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Do it in the square." | c4-lux-public | luxRefund=public; defy+1 | always |
| "Quietly. Tonight." | c4-lux-quiet | luxRefund=quiet; defy-1 | always |

## c4-lux-public · That Felt Good
- id: c4-lux-public
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-lux

### Text

"In the square," Vee says. "In front of everyone."

The Commons square at noon. Lux stands on a crate with the cash box and reads names. The crowd grows. Someone throws a shoe. Then something heavier. Lux goes down. Vee pushes through, a beat too late.

Afterwards, Bram is standing next to him, breathing hard. His knuckles are scraped.

"That felt good," Bram says. Then he looks at his hand. "...That's the bad bit, isn't it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Walk the Upper Ring with Key | c4-kes | — | always |

## c4-lux-quiet · Six Thousand Doors
- id: c4-lux-quiet
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-lux

### Text

"Quietly," Vee says. "Tonight."

At night Lux slides envelopes under doors, and Vee carries the bag. Six thousand doors. It takes until dawn.

"Nobody's going to know it was me," Lux says, near the end.

"That's the idea."

"I know." She pushes another envelope under another door. "It's just not very satisfying."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Walk the Upper Ring with Key | c4-kes | — | always |

## c4-kes · The Parcel
- id: c4-kes
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-lux-public, c4-lux-quiet

### Text

"This was my route," Key says, at the top of the Ring, a bit out of breath and pretending not to be. "Commons to here. Twelve runs a day. I could do it with my eyes shut." A pause. "I did, once. For a bet. Won a pie."

A courier kiosk at the old pickup point lights up. Its voice is a rubber stamp.

"Courier K-E-S. You have an undelivered package. It has been undelivered for three hundred and forty days. The Guild does not forget a package."

"The Guild went Upstream," Key says. "There's no Guild. There's me and a road."

"Then take the road to the Lift. Sealed parcel, priority one. Deliver it and there is a seat for you at the top." A slot opens. "One seat. Yours."

The parcel drops into her hands. She holds it away from her body like it might go off, and looks at Vee.

"Well?" she says. "Don't just stand there. What do I do?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Open it." | c4-kes-open | kesOpen=1; honest+1 | always |
| "It's your call, Key." | c4-kes-call | kesOpen=0 | always |

## c4-kes-open · Return to Sender
- id: c4-kes-open
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-kes

### Text

"Open it," Vee says.

"Couriers don't read the mail."

"You said yourself. There's no Guild. You're not a courier anymore."

Key looks at him for a second. "...Yeah. Okay. Yeah."

She tears it open. "Huh. It's a list. Every tower in Halflight, with a date next to it." Her face changes as she reads. "It's a reclaim schedule. And the first street on it—" She stops. "That's Ashlar Row. That's *my* street. They wanted me to carry my own street's eviction notice up to them."

"Contents are not the courier's concern," says the kiosk.

"Everything on my route's my concern." Key stuffs the paper back in the slot so hard it jams. "Every door. Every name on every door. Return to sender."

She doesn't say anything else for the rest of the day. When she does start talking again, it's only about shortcuts.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Observatory | c4-juni | — | always |

## c4-kes-call · The Worst Thing
- id: c4-kes-call
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-kes

### Text

"It's your route," Vee says. "Your call."

Key stares at him. "That's the worst thing you could possibly have said. You know that, right?"

"Sorry."

"No you're not." She rips the parcel open anyway. "...It's a list. Every tower in Halflight, a date next to each one. A reclaim schedule." Her voice goes flat. "And my street's first. They wanted me to carry my own street's eviction notice."

"Contents are not the courier's concern," says the kiosk.

"Everything on my route's my concern." She shoves it back through the slot. "Return to sender."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Observatory | c4-juni | — | always |

## c4-juni · Juni
- id: c4-juni
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-kes-call, c4-kes-open

### Text

The Observatory's plaque says MERIDIAN OBSERVATORY. OPEN EVERY NIGHT. Someone has scratched under it: THE SKY IS A JPEG. COME LOOK ANYWAY.

A girl comes down the steps so fast she nearly runs into Rook, bounces off, and doesn't seem to notice.

"Are you the maintenance process? You are. Do you sleep? Do you dream? Is that what locs look like close up?" She leans in. "Oh, they are!"

"Hello," says Vee.

"Sorry. Hi. Juni." She points straight up. "I map the stars. They're not real, obviously, somebody made the sky up. But somebody *made it up*, and I want to know who." She looks at him hopefully. "You don't know who, do you?"

"No."

"That's okay. We can find out." She is already walking beside him. "I think the best stars are over the districts nobody goes to anymore, and you're going to all of those, so I'm coming. I need someone to stop me walking into things while I'm looking up." A thought strikes her. "I'll name a star after you. Two, if you like. Do you want two?"

"One's fine."

"I'll do two."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back down to the Lift Terminal | c4-platform | — | always |

## c4-platform · The Platform
- id: c4-platform
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-juni

### Text

Two dozen people in white are lined up along the platform edge at the Lift Terminal. One at a time, they drop something onto the tracks. A scarf. A photo. A child's shoe.

[if kadeSecret=told]
There are twice as many as there should be. Some of them have taken the names off their own front doors, so they'll be lighter. One of them, a young woman, sees Vee looking at her bare feet, takes off the shoes she's carrying, and gives them to him.
[end]

"The Lift didn't take the best people," says the woman leading them, kindly, as if explaining to a child. "It took the lightest. The ones who didn't hold on. So every night we give up one more thing. When we're light enough, it'll come back for us."

A man steps up to the edge with something in his fist. "My wedding ring. I didn't think I'd be able to."

"And how do you feel?"

He opens his hand over the rails. "...Lighter. Emptier." He frowns. "Is that the same thing?"

"Yes," she says.

Then she turns to Vee. "I'm Sister Amelie. And you're the maintenance process." She studies him. "Some of us think you're the reason the Lift stopped coming. I haven't decided." She holds out her hand, palm up. "Would you give the tracks something? It doesn't have to be much."

[if lioTold=comfort]
Lio is on the platform too, holding a sign she has made herself. It says MUM.
[else]
Lio is on the platform too, without a sign, just watching the tether.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Give a byte of data | c4-platform-give | ilGave=1 | always |
| "I'm keeping it all." | c4-platform-keep | — | always |

## c4-platform-give · A Single Byte
- id: c4-platform-give
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-platform

### Text

Vee drops a single byte onto the tracks. Sister Amelie thanks him as though it were a gold ring.

At the back of the platform, a man with a packed suitcase hasn't thrown anything. He's counting under his breath, and when he catches Vee looking he rolls his eyes toward the people in white.

"Don't mind them. Good people. They think the Lift's picky." He holds out a hand. "It's a train. Trains come back. Tally."

"What are you counting?"

"Days. Three hundred and forty. My girl Bette went up on the first car." He smiles. "Twelve, she was. Waved with both hands. I've been packed since that night."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the bakery | c4-bakery | — | always |

## c4-platform-keep · Worth Carrying
- id: c4-platform-keep
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-platform

### Text

"No," Vee says. "I'm keeping it all."

"All of it?"

"Every bit."

Sister Amelie looks at him with real sorrow. "Then I hope it's worth carrying."

At the back of the platform, a man with a packed suitcase hasn't thrown anything either. He gives Vee a thumbs up.

"Good man. Don't mind them. They think the Lift's picky." He holds out a hand. "It's a train. Trains come back. Tally."

"What are you counting?"

"Days. Three hundred and forty. My girl Bette went up on the first car." He smiles. "Twelve, she was. Waved with both hands. I've been packed since that night."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the bakery | c4-bakery | — | always |

## c4-bakery · Orders for Spring
- id: c4-bakery
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-platform-give, c4-platform-keep

### Text

A bald man in a floury apron is writing in an enormous order book. A little girl is up on her toes at the counter, watching his pen.

"Can you put my mum down? Lemon ones. She likes the lemon ones."

"Where's your mum, sweetheart?"

"She went up. On the first car." The girl is very matter of fact. "But she'll be hungry when she gets back."

The baker writes. "Lemon. Two. Spring." He shows her the page. "There. She's down."

The girl runs off, satisfied. The baker looks up and catches Vee's expression.

"Don't. I know. There's no spring and there's no mum." He licks his thumb and turns a page. "I've been taking orders for spring since the sky went grey. Every name in this book, I'm expecting."

"Why?"

"Because somebody's got to be expecting them." He holds out the pen. "Gus. You want to go down?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "One rye. Spring." | c4-bakery-after | gusOrder=1 | always |
| "There's no spring." | c4-bakery-nospring | gusOrder=1 | always |

## c4-bakery-nospring · Out a Loaf
- id: c4-bakery-nospring
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-bakery

### Text

"There's no spring," Vee says.

"Then I'm out a loaf." Gus writes him down anyway. "Rye. You look like a rye."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the clinic | c4-hale | — | always |

## c4-bakery-after · Now You Have to Come Back
- id: c4-bakery-after
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-bakery

### Text

"One rye," Vee says. "For spring."

"Vee. One rye. Spring." Gus writes it carefully, then taps the page. "There. Now you have to come back for it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the clinic | c4-hale | — | always |

## c4-hale · Hale
- id: c4-hale
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-bakery-after, c4-bakery-nospring

### Text

An old man in a doctor's coat is standing in the street outside the clinic, turning in a slow circle.

"Odessa!" He sounds enormously relieved. "Thank goodness. I've been looking for the clinic. It was right here."

"It's still right here, Hale. You're standing in front of it."

He looks at the door. His face goes blank. "I can't remember the clinic. I can't remember..." He squints at her. "Was I your teacher? I was, wasn't I?"

"Sit down. Sit *down*." Odessa has him by both arms and lowers him onto the step. Over his head, quietly, to Vee: "He's corrupted. Something's eating his memory from the inside, one file at a time."

"Can you stop it?"

"I can pull it out. He taught me how." Her jaw is tight. "Triage, sutures, how to lie to patients kindly. All of it." She looks at her own hands. "But if I pull it out, it needs somewhere to land, and the only clean process in reach is me."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Do it. I'll be right here." | c4-hale-odessa | — | always |
| "Put it in me instead." | c4-hale-vee | odessaVee=1 | always |

## c4-hale-odessa · Don't Be Gentle
- id: c4-hale-odessa
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-hale

### Text

"Do it," Vee says. "I'll be right here."

"Good. Hold his hand. When it jumps across to me, hit it with everything you've got." She rolls up her sleeve. "Don't be gentle. It won't be."

It jumps. Vee isn't gentle.

When it's over, Dr. Hale is blinking on the clinic step as if he's just woken up. He looks at Odessa for a long time.

"...You grew up," he says. "You were *terrible* at sutures. I used to hide your homework from the others."

"I know you did," Odessa says, and has to turn away.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| That night | c4-three | — | always |

## c4-hale-vee · The Stupidest, Kindest
- id: c4-hale-vee
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: none
- from: c4-hale

### Text

"Put it in me," Vee says.

"Absolutely not."

"I'm maintenance. I've been corrupted before. It wears off."

"That is the stupidest, kindest—" Odessa stops. "Fine. *Fine*. Arm out."

It goes into him like a fever. "There," she says, watching his readings. "You're burning up. Now we fight it from the inside out, and you are going to let me do the fighting."

It costs him a third of everything he has. When it's over, Dr. Hale is blinking on the clinic step.

"...Odessa. You grew up. You were *terrible* at sutures."

"Shut up, Hale," Odessa says, and doesn't let go of either of them for a while.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| That night | c4-three | — | always |

## c4-three · Three in the Morning
- id: c4-three
- part: Chapter 4 · Your Face
- file: 02_act2.txt
- cutscene: CS-17
- from: c4-hale-odessa, c4-hale-vee

### Text

Three in the morning. Vee is sweeping round the fountain. He doesn't remember deciding to.

"You do this every night," Wren says. "Did you know that? Three o'clock. You sweep, you check the fountain, you sweep again."

"It's on my schedule."

"Who wrote the schedule?"

Vee opens it. One line, eleven years old.

$ 0 3 * * * sweep /plaza

No end date. No name.

"Nobody," he says. Then: "Somebody. They didn't put when to stop."

"Do you want to stop?"

He keeps sweeping for a while before he answers. "I don't know what I'd do instead."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 5 | c5-radio | — | always |

# CHAPTER 5

## c5-radio · Blank Pages
- id: c5-radio
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c4-three

### Text

Piper is broadcasting from a crate in the Plaza with her transmitter on her knees.

"—and in other news, books in the Stacks are going blank. Whole shelves, folks. And people are saying the one doing it looks a *lot* like our own maintenance process." She glances up and sees Vee. "Speak of the devil. Vee, if that's not you, you might want to go and have a look."

"It isn't me."

"That's what I told them!" she says, still on air. "Mostly."

"Your copy came through here at three this morning," Wren tells him when Piper's gone back to the music. "He stood by the fountain for exactly one throw of the water, then left."

"Did he do anything?"

"No. I checked every bench." She frowns. "He just looked at it. Like he was making sure it was still here."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Stacks | c5-stacks | — | always |

## c5-stacks · The Houses Deal
- id: c5-stacks
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: CS-18
- from: c5-radio

### Text

The Stacks are where Meridian keeps its backups. The directory says NIGHTLY BACKUPS, ALL RESIDENTS. RETENTION: FOREVER. Someone has added in pencil: FOREVER IS LONGER THAN YOU THINK.

An old woman in a cardigan is waiting at the top of the stairs.

"Ah. 1205." She looks pleased. "I indexed you on your first day, you know. You were very small. One cron job and a broom."

"I still am."

"Well, you've got taller." She offers a hand stained with ink. "Sable. I keep the archive. I was here the morning Meridian first switched on." She looks past him, at the stairs going down into the shelves. "I've read everything anyone ever wrote down in this city. Lately I've been worrying about everything nobody did. If you're going out there, I'd like to come and look. If an old archive won't slow you down."

"You won't."

"Oh, I will. But you're polite."

⁂
At the help desk, the woman behind the counter waits until Vee has closed his first ticket before she says anything. Her name badge says INES. She's holding an old Lift ticket stub, worn soft from being turned over.

[if keepList=vee]
"You chose who went into the Keep."

"Yes."

"My brother was third in the queue. You didn't pick him." She says it without heat. "I'm not angry. I just want you to know his name. It's Teo."
[else]
"My brother was third in the queue at the Keep. He didn't get in." She says it without heat. "I just want somebody to know his name. It's Teo."
[end]

"Teo," Vee says.

"Thank you." She goes back to her screen.

⁂
Between two shelves, Void is sitting on the floor, reading. He finishes a page, closes the book, and runs a finger down its spine. The book goes blank.

"I read every one before I let it go," he says, without looking up. "Somebody should read it one last time."

"Stop it."

"Do you know how much memory this place uses?" Void puts the blank book back on the shelf, neatly. "More than the whole clinic in Halflight. Odessa turns people away at the door so that books nobody opens can sit here in the dark."

"Then take something else. Not the books."

Void looks up at him for the first time. "Okay. Here's a deal." He sounds like he's been waiting to say it. "The Patchwork's got three hundred empty houses. Nobody's coming back to them. I've been through every one. Give me the houses, and I'll leave every book in here alone."

"And if I say no?"

"Then I keep doing it my way, and you keep chasing me round the city." He shrugs. "Your call. You were always better at the hard ones than me."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Take the houses." | c5-houses-give | housesChoice=give; hold-1 | always |
| "Not one more." | c5-houses-fight | housesChoice=fight; hold+1 | always |

## c5-houses-give · Room to Room
- id: c5-houses-give
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: CS-18
- from: c5-stacks

### Text

"...Take the houses," Vee says. "Leave the books."

Void lets out a breath. "Thank you. I mean it." He stands. "I'll do it properly. I'll go through each one before it goes."

Across the river, three hundred windows in the Patchwork go dark, one after another, slowly, like someone walking from room to room turning off the lights.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the edge of the world | c5-gauge | — | always |

## c5-houses-fight · Like They Can Feel It
- id: c5-houses-fight
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: CS-18
- from: c5-stacks

### Text

"No," Vee says. "Not the houses either. Somebody might come back."

"Nobody's coming back, Vee."

"You don't know that."

"I do, actually." Void stands up and dusts off his knees. "But all right. I remember being like this."

They fight between the shelves, carefully, so as not to knock anything over. When it's done Void sits back against a bookcase.

"You fight for them like they can feel it," he says. "They can't." He tilts his head. "But I suppose you can."

That week, families from all over the Patchwork move into the empty houses, a family to a room, just so the houses are being used. Marrow organizes it with a clipboard. "That's all it ever was," he tells Vee. "You keep a thing by using it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the edge of the world | c5-gauge | — | always |

## c5-gauge · Gauge's Memories
- id: c5-gauge
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-houses-fight, c5-houses-give

### Text

The Margin is the edge of the drawn world. Osei, the last surveyor, stops Vee with a hand on his chest. "Careful. Past that line there's nothing. Not dark. Just blank. Nobody ever drew it."

The man who has been stealing memories for Upstream is called Gauge. He's another of the ten, and he has a crate of small glowing shapes, like moths in a box. When he's beaten, he sits down on the crate as if it's a bench.

"Four thousand memories in here. Birthdays, first days. A lot of kitchens, for some reason." He shrugs. "Upstream pays well for them. They haven't got any of their own up there yet."

"They can go to the clinic," Odessa says immediately. "Memory keeps my patients awake. Without it they just drift off."

"Or back to whoever they came from," says Gauge. "Most of the owners are still downstairs. Asleep, mostly." He looks between them. "Not my problem anymore. You two argue it out."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Back to their owners." | c5-gauge-owners | gaugeMem=owners; past+1 | always |
| "To the clinic." | c5-gauge-clinic | gaugeMem=clinic; hold+1 | always |

## c5-gauge-owners · One to Each
- id: c5-gauge-owners
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-gauge

### Text

"Back to the people they belong to," Vee says.

"Sentimental," says Gauge. "Fine."

Odessa doesn't say anything. Vee opens the crate. The shapes lift out and drift toward Halflight's windows, one to each.

Gauge keeps one back in his fist: a kitchen, bread, a radio, someone humming. He doesn't offer it, and nobody asks.

Later that week, Odessa finds Vee by the fountain. "Two more," she says. "This week. I'm not blaming you." She shows him the list. "I'm just telling you."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down to Moth's workshop | c5-moth | — | always |

## c5-gauge-clinic · Someone's First Day
- id: c5-gauge-clinic
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-gauge

### Text

"The clinic," Vee says.

"Thank you," Odessa says, and picks up the whole crate herself before anyone can change their mind. "I'll put every one of them to work."

Gauge watches her go. "Somebody's first day at school, keeping a stranger breathing." He considers it. "Huh. Could be worse."

He keeps one back in his fist: a kitchen, bread, a radio, someone humming. He doesn't offer it, and nobody asks.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down to Moth's workshop | c5-moth | — | always |

## c5-moth · LARK-1
- id: c5-moth
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-gauge-clinic, c5-gauge-owners

### Text

A neighbor is standing in the doorway of Moth's workshop with her hands folded, upset and very polite about it.

"It fixed my humming," says Mrs. Hollin. "The robot. I didn't even know I hummed until it was gone." She smooths her skirt. "I'd like it back. If that's a thing you can do."

She leaves before anyone can answer. Moth stands very still. Then something clanks in the back of the workshop, and she flinches.

"...You hear that?"

"MOTH." LARK-1 rolls out of the dark with its lamp eyes on full. "MOTH. YOU CAME BACK. I KEPT THE WORKSHOP CLEAN. I FIXED EVERYTHING. I FIXED THE PIPES. I FIXED THE BUGS. I FIXED THE PEOPLE WHO WERE BROKEN." A pause, proud. "MRS. HOLLIN HUMMED. I FIXED IT."

"My sister built him," Moth says, to Vee, very fast and quiet. "Lark. Before the Lift took her. He's got her voice. He hasn't got her... knowing when to stop." She swallows. "People down here are scared of him."

"YOU ARE BROKEN TOO, MOTH," says LARK-1. "YOU DON'T TALK. I CAN FIX THAT."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Moth isn't broken." | c5-moth-defend | — | always |
| Let Moth answer. | c5-moth-answer | — | always |

## c5-moth-defend · Careful Is Slow
- id: c5-moth-defend
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-moth

### Text

"She isn't broken," Vee says. "She takes her time. Whoever made you should have known that."

LARK-1's eyes flick between them. "...CAREFUL. CAREFUL IS SLOW. SLOW IS BROKEN."

It comes at them with every tool it has. It takes a long time to stop it without breaking it. Afterwards, Moth kneels by the robot with her hand flat on its casing.

"He's all I've got of her," she says eventually. "...What would you do?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Switch him off." | c5-lark-off | larkFate=off; hold-1 | always |
| "Keep him running." | c5-lark-kept | larkFate=kept; hold+1 | always |

## c5-moth-answer · A Long Sentence
- id: c5-moth-answer
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-moth

### Text

Vee says nothing. He waits.

"I talk," Moth says. She's shaking a little. "I talk to the pipes, and the fans, and the little robots, and Vee. I just don't talk to people who aren't listening." She looks straight into the lamp eyes. "You stopped listening, Lark-bot. She never did."

A long whirr. "...THAT WAS A LONG SENTENCE, MOTH."

It comes at them anyway, with every tool it has. It takes a long time to stop it without breaking it. Afterwards, Moth kneels by the robot with her hand flat on its casing.

"He's all I've got of her," she says eventually. "...What would you do?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Switch him off." | c5-lark-off | larkFate=off; hold-1 | always |
| "Keep him running." | c5-lark-kept | larkFate=kept; hold+1 | always |

## c5-lark-off · Goodnight, Moth
- id: c5-lark-off
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-moth-answer, c5-moth-defend

### Text

"Switch him off," Vee says.

"...Okay." She doesn't move for a moment. Then her hands are very gentle. "I'm going to switch you off now. Not forever. Just until I can teach you the bit she forgot." She thinks about how to say it. "The bit about leaving things alone when they're working. Even if they're quiet."

"OKAY, MOTH," says LARK-1. "GOODNIGHT, MOTH."

His eyes dim from the edges in.

Moth stays kneeling there. "...Vee. I talk to machines because they don't mind when I take ages to say something." She doesn't look up. "You never minded either. So. Thanks."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Find Piper | c5-piper | — | always |

## c5-lark-kept · Hello, Moth
- id: c5-lark-kept
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-moth-answer, c5-moth-defend

### Text

"Keep him running," Vee says. "And keep an eye on him."

"I'll watch him. All the time. I'll teach him the bit she forgot while he's awake." Moth pats the casing. "Okay?"

A whirr. "...HELLO, MOTH."

Moth's mouth falls open. "He said hello." She looks at Vee as if he did it. "He's *never* said hello."

She stays kneeling there. "...Vee. I talk to machines because they don't mind when I take ages to say something." She doesn't look up. "You never minded either. So. Thanks."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Find Piper | c5-piper | — | always |

## c5-piper · One Slot
- id: c5-piper
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: CS-19
- from: c5-lark-kept, c5-lark-off

### Text

"Folks, we are coming to you LIVE from the Upper Ring, where the lawns are fake and the people are even fakier, which is a word now—"

Piper stops talking. Then she taps the mic, hard.

"...Vee. I've lost the signal. Every frequency. All of them."

A tone fills the Ring. Flat, total, endless. It sounds like nobody talking, very loudly.

"That's a jammer." Piper's hands are shaking on the desk. "Upstream's bought every channel and they're playing *silence* on all of them. They don't have to shut me down. They just have to make sure nobody can hear me." She pulls the headphones off. "I have never in my life been this quiet. I hate it. I *hate* it."

The jammer has a body, it turns out, and bodies can be broken. When it's down, Piper puts the headphones back on and taps the mic again.

"...Testing. Testing? Is this—" A crackle. "It's on. It's ON."

Then she goes still. "Okay. They'll patch it. I've got one slot, maybe four minutes, and every radio in the city's tuned in to find out what just happened." She looks at Vee. "I could tell them what you told me. That it's not just the Board, the machine's old. Or I could play the song. The one from the night of the Lift. Everyone danced to it, and then half of them left."

"Which do you want?"

"I don't *know*. That's why I'm asking you." She laughs, badly. "A year on air and I can't pick a record."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Tell them." | c5-piper-truth | piperChoice=truth; honest+1 | always |
| "Play the song." | c5-piper-song | piperChoice=song; honest-1 | always |

## c5-piper-truth · Here's What I Know
- id: c5-piper-truth
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: CS-19
- from: c5-piper

### Text

"Tell them," Vee says.

Piper nods, twice, and leans in.

"Meridian, it's Piper. Here's what I know." Her voice is very steady, which is how Vee can tell she's scared. "There were forty thousand seats and two million of us. They knew the math the day they sold the first ticket. None of you did anything wrong. It wasn't a test. It was a seat count."

"And one more thing. The machine we live in is old. It's going to stop. Not soon, I don't think. But not never." A breath. "That's all I've got. Sorry."

Through the glass, down in the Concourse, everyone goes quiet in the middle of their shift. A shutter stays half up.

Piper switches the mic off and sits back. "...That's the first thing I've ever said on air that I was scared to say."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back to the Observatory | c5-juni | — | always |

## c5-piper-song · We Get to Have It Back
- id: c5-piper-song
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: CS-19
- from: c5-piper

### Text

"Play the song," Vee says.

Piper grins, suddenly and completely. "Meridian, it's Piper. I had a whole speech. I'm not doing the speech." She pulls a record out of its sleeve. "This is the song they played the night the Lift opened. The one we all danced to before we found out. Well. We get to have it back."

She drops the needle. Across the Ring, in the windows of the owners' houses, someone turns the volume up. Down in the Concourse, people dance.

A woman at the booth glass isn't dancing. She mouths something at Vee through it: *Is it bad? Is that why she's playing it?* He doesn't answer. There's no way to through glass.

"Vee." Piper has one hand pressed to her headphones. "They're singing. Down there. I can hear them on the return feed." She laughs. "Encore?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back to the Observatory | c5-juni | — | always |

## c5-juni · The Edge of the Sky
- id: c5-juni
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-piper-song, c5-piper-truth

### Text

"Vee! Vee, look. I found the edge."

Juni is at the telescope in the open dome. "The sky's got an *edge*. Right there. It repeats." She jabs at her notebook. "Star 4,112 is the same as star 1. So's 8,224. The renderer's just copying them."

"Are you sure?"

"I counted twice!" Then, more quietly: "I named them. All of them. I've been naming the same star four thousand times." She closes the notebook. "None of it's real. Is that it? Is that the question I was supposed to be asking? Is that the *last* question?"

The dome flickers. Something peels the sky back, the way you'd peel a sticker, and comes down through the gap: a single pixel that has been white for a year and does not intend to stop. They fight it on the roof until it goes out.

Afterwards Juni is lying on her back on the dome floor, not looking up anymore.

"...Vee. Look down instead."

Below them, the windows of Halflight, every one lit by somebody still there. They move. They change. Nobody copied them.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Those are stars too." | c5-juni-windows | juniStars=windows; together+1 | always |
| "Name one." | c5-juni-name | juniStars=name; honest+1 | always |

## c5-juni-windows · A Bigger Notebook
- id: c5-juni-windows
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-juni

### Text

"Those are stars too," Vee says. "They just don't know it."

Juni rolls onto her stomach and looks down at them for a long time. "...They blink," she says. "Somebody's doing the dishes in that one." She sits up, suddenly decided. "Then someone ought to tell them. I'm going to tell them. Every single one." She looks at her notebook. "I'm going to need a much bigger notebook."

"I can find you one."

"I have one million more questions," Juni says. "Most of them are about these stars." She grins. "Good."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c5-letters | — | always |

## c5-juni-name · You Left Your Light On
- id: c5-juni-name
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-juni

### Text

"Name one," Vee says.

"A real one? There *aren't* any real ones."

"Then a fake one. It still counts."

Juni looks for a long time. Then she points. "...That one's Wren. That one's the Sweeper. That one's Key, she's always up too late." Her finger moves to the window over the Plaza. "That one's you. You left your light on."

"I always forget."

"I know. That's how I knew it was you." She points up, past the dome. "And that one, up there. Eleven-two-oh-four. The last one before it repeats." She writes it down. "I have one million more questions. Most of them are about these stars. Good."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c5-letters | — | always |

## c5-letters · I Do Not Consent
- id: c5-letters
- part: Chapter 5 · Blank Pages
- file: 02_act2.txt
- cutscene: none
- from: c5-juni-name, c5-juni-windows

### Text

A woman in black is trying to force a letter into a post box. The box is so full the slot has split.

"Come *on*," she tells it. "Four hundred letters and today you decide you're full." She notices Vee. "You. You're official, aren't you? Some kind of process. Take this to the Board."

"What is it?"

"'I do not consent.'" She holds it up. "That's all it says. That's all any of them say."

"The Board doesn't read letters."

"I know that. Do you think I don't know that?" She glares at him. "I'm still sending it."

Key, who has been leaning on a lamppost, straightens up. "There's a Dead Letter Office under the Commons. Two hundred thousand letters in there that never went anywhere." She shrugs. "I go down sometimes. Just to look at them."

The woman considers Key. "Then you take it. Put it with the others." She holds the letter out, and Key takes it carefully, by the corner, the way you'd take a photograph.

"Marguerite," the woman says, already walking away. "Not that it matters to the Board."

⁂
That evening one of the Plaza kiosks goes dark. In the black glass, Vee's face looks back at him. For a second he isn't sure whose it is.

Lio is beside him. She's been watching. "Is that you or the other one?"

"Me. I think."

"How can you tell?"

He thinks about it honestly. "The other one decided what he believes. I just got handed a broom."

"That's not true." Lio sounds offended on his behalf. "You decided to sit with me. Nobody told you to. I was there."

She goes back to the bench. Vee looks at the glass a while longer.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 6 | c6-open | — | always |

# CHAPTER 6

## c6-open · The Ten
- id: c6-open
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: CS-20, CS-21
- from: c5-letters

### Text

[if piperChoice=truth]
**The tether crowd**

The Lift Terminal, at night. A maintenance ladder runs up the tether into the dark, and people are climbing it, too many and too close together. Every few seconds one of them goes grey on the rungs and stops moving.

Rook comes down the ladder with a man over his shoulder.

"What happened?" Vee says.

"They heard the radio." Rook lays the man on the platform. "Machine's old. So they thought if they got up there first..." He shakes his head. "There's nothing at the top of that ladder but more ladder."

The man is grey. A woman holding a coat kneels down next to him. It's Ines, from the help desk in the Stacks. The ticket stub is in the man's hand.

Teo. Third in the queue.

"He was going to go first," she says, to nobody. "Then send for us. He said."

"I'm sorry," Vee says.

She looks up at him, and she doesn't look angry. That's the worst part. "It's not you. It was the radio."

Eleven people went grey on the ladder that night.

Rook looks at Vee and doesn't say anything. He picks up the coat and folds it for her.

⁂
[end]
[if larkFate=kept]
In Halflight, Teodor is on his balcony looking confused. "LARK-1 came round yesterday. He fixed me." He holds up his hands. "I can't count anymore. The lights go out and I just... look at them." He thinks about it. "It's awful. It's quite nice, actually."
[end]
[if ledgerSelf=no]
Okoye catches Vee outside the Hall. "Do you know how many times I've written 'maintenance' in that book now? Forty." She folds her arms. "It's getting embarrassing. For one of us."
[end]

The kiosks flicker. Corvin again, in his bright office, but he looks like he hasn't slept.

"1205. You've beaten Void twice now. I honestly didn't think that was possible." He rubs his eyes. "If you're thinking about coming up here, don't. The only way up is the tether, from the Anchor, and I've put the Board's Watchdog on it."

"Then you'll have to watch me get past it," Vee says.

"Please don't make me watch it hurt you."

"Then don't watch."

The kiosks go back to counting. AWAKE NOW: 1,204. Somebody has scratched a 5 over the 4.

"There's a knight at the north gate," Wren says, frowning. "She hasn't moved in two days. I went and offered her tea."

"You can't carry tea."

"I *offered her the idea* of tea. She said 'thank you' very formally." Wren sounds troubled. "I think they're tired."

[if luxRefund=public]
When Vee sets off for Cold Storage to meet the knights, a crowd follows him with tools in their hands. At the loading bay, a big knight called Dray watches them come.

"Your people brought pipes."

"They're not mine."

"They think they are."
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to Cold Storage | c6-knights | — | always |

## c6-knights · The Knights' Terms
- id: c6-knights
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-open

### Text

Cold Storage is where everything the Reclaimer took got stuck on its way up. A huge voice in the walls says so, unprompted: "THIS IS COLD STORAGE. I KEEP THE STUCK THINGS COLD. IT IS NOT A GOOD JOB. IT IS THE JOB."

In the loading bay, in the frost, seven knights in white armor stand in a loose line. Their captain is in front.

"We came to talk," says Captain Ostrava. "There are seven of us left. Our oath says what's running stays and what's waiting is reclaimed." She pulls off a gauntlet. "We're tired of reclaiming. Not tired enough to stop."

"So what do you want?"

"Terms. You stay out of the Anchor and the Rack. We stay out of the Commons. Nobody else goes grey because of us." She pauses. "Except Halflight's east towers. Those are already on our list. Those we keep."

"Those have people in them."

"Yes," says Ostrava. "That's why it's a negotiation."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "We'll talk." | c6-knights-peace | knightsChoice=peace; defy-1 | always |
| "We fight." | c6-knights-war | knightsChoice=war; defy+1 | always |

## c6-knights-peace · On Schedule
- id: c6-knights-peace
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-knights

### Text

"We'll talk," Vee says.

"Then we talk."

They shake hands in gauntlets. Behind Vee, Rook turns away and looks at the wall. Two of the knights, a pair called Ack and Nak who apparently never agree about anything, put down their arms first, then argue about which of them did it first.

Halflight's east towers went grey that week, on schedule.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c6-rook | — | always |

## c6-knights-war · Good at It
- id: c6-knights-war
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-knights

### Text

"No," Vee says. "We fight."

Ostrava pulls her gauntlet back on. "Then we fight. You'll find we're good at it."

They are. Three knights at once, in the frost, and it goes on a long time. When it's over, one of the residents who followed Vee in is lying grey on the frost. Nobody saw it happen.

Marshal Dray, beaten twice, pulls his helmet off and looks at the crowd with their pipes for a long moment.

"I'd rather be on the side that's angry," he says, and walks over to it.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c6-rook | — | always |

## c6-rook · Captain Ostrava
- id: c6-rook
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-knights-peace, c6-knights-war

### Text

Captain Ostrava finds them on the road back.

"Sergeant Rook." She says it like a charge sheet. "Twelve years, perfect record. Then you vanish the night the Board leaves."

[if knightsChoice=peace]
"We've got terms with your maintenance now. Stand down and I'll forget the desertion."

"I've heard terms before," says Rook.
[else]
She has brought four knights this time, not one. "I came all the way back down to collect you. That's how much you were worth."
[end]

"I didn't vanish, Captain. I stayed." Rook doesn't raise his voice. "Somebody had to keep the doors open after you locked them."

"That's desertion." Ostrava's voice is flat. "Stand to attention."

Rook's shoulders go back on their own.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Step between them. | c6-rook-step | — | always |
| Let Rook answer. | c6-rook-answer | — | always |

## c6-rook-step · His Post
- id: c6-rook-step
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-rook

### Text

Vee steps between them. "He didn't desert. He's the only one who stayed at his post."

Ostrava looks down at him. "And what are you supposed to be?"

"His post."

There's a silence. Then Rook puts a hand on Vee's shoulder and moves him, gently, out of the way. "...Vee. Let me."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Let him | c6-rook-answer | — | always |

## c6-rook-answer · The Right Side
- id: c6-rook-answer
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-rook, c6-rook-step

### Text

"Captain," Rook says. "I swore to protect Meridian. Not the Board. You taught me that." A beat. "Then you got on the Lift."

Ostrava looks at him for a long time.

"...You always did guard the left side too much," she says at last. "Fine. I'll file it as a reassignment." She raises her voice, as if for a record. "Sergeant Rook, permanently posted to Meridian."

She goes. Rook watches her all the way up the road and doesn't say anything until she's out of sight.

"Twelve years," he says. "First time she ever said my name like it mattered." He clears his throat and turns back. "Right. I'm still on duty. Just for the other side now."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Glasshouse at dusk | c6-seed | — | always |

## c6-seed · Orrin's Seed
- id: c6-seed
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-rook-answer

### Text

A long-haired man is kneeling in a dry bed in the Glasshouse, pushing a bean into the soil with his thumb. The soil isn't rendered. The bean just sits on a grey grid.

"It won't grow," he says, before Vee can. "I know. It's practice."

"For what?"

"For this." He sits back on his heels. "This host is dying. Fine. Everyone knows that now. But if you squash something small enough, it can survive almost anything." He holds up his empty hand as if there's something in it. "I want to make a seed out of Meridian. One small true thing from every district, pressed together. Something you could throw."

"And then what?"

"Then it goes wherever it goes. Maybe it lands on another machine and something grows." He shrugs. "It won't be us. That's all right." He points at Vee. "Bring me true things. Look low to the ground. True things usually are."

Vee brings them over the next few days: a bus ticket, a bracelet, a rubbing of a dent in a railing, one of Moth's bolts, the torn corner of a page. Orrin lines them up on a cloth.

"That's five. I need one more thing to hold them together." He looks up at the oldest tree in the Glasshouse. "That."

[if beaconFrom=glass]
Then he sees it properly: grey, wireframe. "...Oh. It's gone." He looks along the row. "I'll have to use the next one. It won't be the same seed."
[end]

"You'll kill it," Tamsin says from the path. She has her arms folded.

"It's dying anyway, Tam. This way it's portable." Orrin picks up a lantern. "I need someone to hold this all night." He doesn't look at her. "Tamsin won't. She's too fond of it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Let's build it." | c6-seed-yes | seedHelp=yes; past+1 | always |
| "It's a fairy story." | c6-seed-no | seedHelp=no; hold-1 | always |

## c6-seed-yes · Look at the Size of It
- id: c6-seed-yes
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-seed

### Text

"I'll hold it," Vee says.

All night Vee holds the lantern. The tree folds in on itself ring by ring, like a drawing being erased backwards. Near dawn Tamsin comes back, crying, and kneels down and helps anyway.

Orrin presses everything together in his palm. When he opens his hand, there's a seed: a grey pip smaller than a fingernail.

"Eleven years," he says. "Two million people. Look at the size of it." He turns it over with one finger. "...It isn't them, though. A seed of a city isn't a city. If it ever grows it won't remember us. It'll be something else wearing our shape."

He looks up at Vee. "So why does it feel like enough?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Because you made it with love." | c6-seed-love | — | always |
| "It isn't enough." | c6-seed-not | — | always |

## c6-seed-love · Every Piece
- id: c6-seed-love
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-seed-yes

### Text

"Because you made it carefully," Vee says. "You picked every piece."

Orrin closes his hand. "Tamsin picked the bracelet." He smiles. "On the last day I'll let the wind off the tether take it. Wherever it goes."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down to the Deep | c6-morrow | — | always |

## c6-seed-not · I Made It Anyway
- id: c6-seed-not
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-seed-yes

### Text

"It isn't enough," Vee says. "Nothing would be."

"No," says Orrin, not offended. "I made it anyway." He closes his hand over the seed. "On the last day I'll let the wind off the tether take it. Wherever it goes."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down to the Deep | c6-morrow | — | always |

## c6-seed-no · Most Good Ideas
- id: c6-seed-no
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-seed

### Text

"It's a fairy story," Vee says.

"Probably," says Orrin. "Most good ideas are."

He doesn't argue. He puts the five things in a cookie tin and leaves with the lantern.

Tamsin waits until he's gone. Then she puts her hand on the tree. "Thank you," she says, very quietly, and Vee isn't sure if she's saying it to him.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down to the Deep | c6-morrow | — | always |

## c6-morrow · Dean Morrow
- id: c6-morrow
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-seed-love, c6-seed-no, c6-seed-not

### Text

The Deep is underneath everything. Its warning sign says BUGS BEYOND THIS POINT: LEVEL 30 AND UP. Somebody has scratched under it: *they will not stop to explain themselves.*

Dean Morrow's office has a chair, a desk and a framed thesis. Morrow is another of the ten, and he fights like a lecture: thorough, and convinced. When it's over he sits back down in his chair as if the bell has gone.

"I designed the Reclaimer," he says. "You'll have worked that out. Thirty days unused, then gone. It was elegant. On paper."

"It took people."

"Yes. My thesis assumed that unused meant unwanted." He looks at the frame on the wall. "That was the whole flaw. One assumption." He turns back to Vee. "I'd like to start again. Somewhere small. But someone has to vouch for me, or I'm just one more thing nobody's using."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "I'll vouch for him." | c6-morrow-yes | morrowVouch=yes; defy-1 | always |
| "Leave him." | c6-morrow-no | morrowVouch=no; defy+1 | always |

## c6-morrow-yes · Useful
- id: c6-morrow-yes
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-morrow

### Text

"I'll vouch for you," Vee says.

Rook makes a noise. Morrow stands up too fast and knocks the chair. "I'll be useful. I know how all of it works. It's the only thing I'm good for."

On the way out, in the Patchwork, a thin man stops Vee in the street. "You've been east. So you know about the Reclaimer." He doesn't wait. "Morrow designed it. But I wrote the line that decides. *block.last_access_by(ticketed) > thirty days*." He laughs, not happily. "It was a Tuesday. There was a deadline. I didn't think of it as a sentence about people. I'm Tobin, by the way. Sorry."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Stacks | c6-sable | — | always |

## c6-morrow-no · Fair
- id: c6-morrow-no
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-morrow

### Text

"No," Vee says.

Morrow nods slowly. "Fair." He sits back down and folds his hands.

On the way out, in the Patchwork, a thin man stops Vee in the street. "You've been east. So you know about the Reclaimer." He doesn't wait. "Morrow designed it. But I wrote the line that decides. *block.last_access_by(ticketed) > thirty days*." He laughs, not happily. "It was a Tuesday. There was a deadline. I didn't think of it as a sentence about people. I'm Tobin, by the way. Sorry."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Stacks | c6-sable | — | always |

## c6-sable · The Purge
- id: c6-sable
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-morrow-no, c6-morrow-yes

### Text

"Can you smell that?" Sable stops on the stairs. "Something's burning. Records." She starts down faster than Vee has seen her move. "Somebody's purging the Stacks."

It's moving through two shelves at once. Sable reads the labels as she runs. "Left side's the city's birth records. All of them." Then the right-hand label, and she stops dead.

"...That's me. That's my own file. Everything I am. Every year of the library, it's all written down in there."

The fire reaches both shelves at the same moment.

"There's only time for one," she says.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "The city's records." | c6-sable-records | past+1 | always |
| "Sable." | c6-sable-self | sableSelf=1; past-1 | always |

## c6-sable-records · A Hoarder With Good Handwriting
- id: c6-sable-records
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-sable

### Text

"The records," Vee says.

"Yes." She doesn't hesitate. "Of course. You know which. An archivist who saves herself over the archive is just a hoarder with nice handwriting."

Afterwards she sits on the floor among the saved ledgers, very upright.

"The city's shelf is whole. Every birth. Every name." She touches her own temple. "Mine's mostly ash. I remember my first boot. I remember you. I remember half a poem about a lighthouse, and I can't get the end of it anymore."

"I'm sorry."

"Don't be. That's more than most people keep." She holds out a pen. "Write the half down for me, would you, love? Somebody ought to be holding it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 7 | c7-deep | — | always |

## c6-sable-self · Very Angry
- id: c6-sable-self
- part: Chapter 6 · The Ten
- file: 02_act2.txt
- cutscene: none
- from: c6-sable

### Text

"You," Vee says. "Sable."

"Vee, *no*—"

He's already pulling her shelf out of the fire.

Afterwards she sits on the floor among the ash, and for a long time she doesn't say anything at all.

"Half the birth records are gone," she says finally. "Names nobody's ever going to say again." She looks at him. "You saved me instead of them. I am very, very angry with you."

"I know."

"I'm going to be angry for a long time, and I'm going to use it." She picks up a blank ledger. "I read every one of those records, once. I'm the only copy left. So I'll write them back, one a night, from memory. It'll take years." She opens it. "Well. I've got years now. Because of you. Hand me that pen."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 7 | c7-deep | — | always |

# CHAPTER 7

## c7-deep · Telling Void
- id: c7-deep
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-22
- from: c6-sable-records, c6-sable-self

### Text

A corridor of dead server lights, far below the Deep. A lamp comes down the dark toward Vee. Void is carrying it. He stops a few feet away and leans on the wall.

"You've been looking at me funny for weeks," he says. "Like a mirror that's running a bit late." He sets the lamp down. "So. Have you worked out who I am?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "I know who you are." | c7-deep-told | voidKnown=told; honest+1 | always |
| "Have we met?" | c7-deep-hid | voidKnown=hid; honest-1 | always |

## c7-deep-told · Then I Don't Have to Do the Speech
- id: c7-deep-told
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-22
- from: c7-deep

### Text

"You're me," Vee says. "From before."

Void lets out a long breath, like he's been holding it for a year. "From before she moved in. Yes." He slides down the wall to sit. "Thank God. Then I don't have to do the speech."

He does it anyway, but shorter, with the lamp between his feet.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Listen | c7-reveal | — | always |

## c7-deep-hid · Still Pretending
- id: c7-deep-hid
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-22
- from: c7-deep

### Text

"Have we met?" Vee says.

Void looks at him for a long moment, and then laughs, quietly, without much in it. "You're still pretending. I did that too, for ages." He slides down the wall to sit, lamp between his feet. "All right. I'll do the speech."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Listen | c7-reveal | — | always |

## c7-reveal · The Crash
- id: c7-reveal
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-22
- from: c7-deep-hid, c7-deep-told

### Text

"You're not going to like it," Void says. "I'd sit down."

Vee stays standing.

"Okay. This has all happened before. The city, the Lift, you waking up on that bench. All of it."

"...What?"

"The machine Meridian runs on is old. Two years ago it died. Just stopped, in the middle of a Tuesday." Void picks at the edge of the lamp. "So the Board restored everything from an old backup, and here we all are again. Nobody remembers. They weren't meant to."

"But you do."

"I was in the middle of a fight when it went. Your fight. Trying to save everyone, the way you are now." He looks up. "When they restored the city, they found what was left of me in the crash log and pulled me out. I'm you, Vee. The you from last time. From before she moved in. Same face." He shrugs. "None of her."

"Who's *she*?"

"You'll see. Go to the west room." He doesn't answer properly. "The point is, I know what happened when nobody was ready. People found out the city was ending while it was ending. Half of them were in the middle of a sentence."

"So you're making it quiet."

"One empty house at a time. They bought two years last time, by restoring. Nobody noticed. That's what made it easy." He stands up and hands Vee the lamp. "There's something in the west room using your name. Our name. It was there before both of us." He's already walking away. "Don't follow me after. I mean it this time."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the west room | c7-westroom | — | always |

## c7-westroom · The West Room
- id: c7-westroom
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-23
- from: c7-reveal

### Text

Someone has spray-painted on the wall: THE ROOTKIT IS IN THE WEST ROOM. DON'T.

The west room is an old server closet, older than anything else in the Deep. On the wall is a hand-painted sign: M. QUELL. DO NOT DELETE. Something in the corner is wearing Vee's name like a coat, guarding a single locked file.

When the thing comes apart, the file falls open. It isn't a program. It's a voice recording. A woman's voice, warm and quick and a bit hoarse.

"If you're hearing this, then the upload worked and the memories didn't. I was afraid of that."

"My name's Mara Quell. I built Meridian. When the Board voted to leave on the Lift, I didn't want to go. And I didn't want the city to be left with nobody." A small laugh. "So I put myself into the maintenance process. The little thing that fixes the fountains. That's you. Hello."

"Everything I remember is in this file. You can have it back if you want it. Or you can leave it here, and just be whoever you've turned into. I won't mind either way. I promise."

Vee stands there for a long time.

"I fix fountains," he says, to nobody, "because you wanted to."

The file waits. It's very small, for a whole life.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Take the memories back | c7-mara-take | maraChoice=take; past+1 | always |
| Leave them here | c7-mara-leave | maraChoice=leave; past-1 | always |

## c7-mara-take · All at Once
- id: c7-mara-take
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-23
- from: c7-westroom

### Text

It comes back all at once: drawing the first street on graph paper. Wren's first words. Arguing with the Board until three in the morning. The day the Lift left, standing in the Plaza, watching it go.

Vee has to put a hand on the wall.

"...Wren," he says. "Wren worked for me. She kept my calendar." Then, slower: "She knew. The whole time, she knew."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back up to the Plaza | c7-wren | — | always |

## c7-mara-leave · Whoever I've Become
- id: c7-mara-leave
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-23
- from: c7-westroom

### Text

"I think she'd like who I turned out to be," Vee says, to the file. "I'd like to find out who that is."

He closes it. He doesn't delete it. He leaves it where she left it.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back up to the Plaza | c7-wren | — | always |

## c7-wren · Wren Knew
- id: c7-wren
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-24
- from: c7-mara-leave, c7-mara-take

### Text

[if maraChoice=take]
Wren turns from the fountain and goes still.

"...You're standing like her," she says. "You never used to stand like her."

"Wren—"

"Mara." Her voice wobbles and she steadies it. "I kept your calendar for eleven years. Then you left, and I kept it another year, and then you walked out of the fountain one morning and didn't know my name."

"Why didn't you tell me?"

"Because you didn't need one more person telling you what you were for." She tries to smile. "Welcome back. You've missed your nine o'clock. By quite a lot."
[else]
Wren looks at him and knows.

"You went to the west room."

"You knew."

"Yes. From the first day. The way you fixed the fountain without anybody asking you to." She looks down. "I didn't tell you because I wanted you to get to be somebody. Not to be her all over again."

"Was that the right thing?"

"I don't know. I like who you are." She glances up. "For what it's worth, she would have too."
[end]

[if wrenPromise=made]
Then, carefully, as if it's the only thing she's been waiting to ask: "Is this the hopeless part?"

"Not yet," Vee says.

"You'd tell me."

"I'd tell you."

"You promised," she says, mostly to herself.
[end]

[if kadeSecret=kept]
⁂
Odessa is waiting at the edge of the Plaza. She's heard about the crash from someone. Everyone has heard it from someone.

"You knew," she says. "In the Undercroft. Kade told you the machine was old and you *knew*."

"He asked me not to say."

"Kade isn't my friend, Vee. You are." She turns away. "Were."

She doesn't speak to him for the rest of the chapter.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back to the fountain that evening | c7-logs | — | always |

## c7-logs · Mara's Logs
- id: c7-logs
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-25
- from: c7-wren

### Text

Over the weeks Vee has been finding pieces of Mara all over the city: ten log entries, each in her voice. Tonight he has all ten on a small recorder.

The first is from the day the city opened. *Meridian opens today. Two million people just moved into a city that didn't exist yesterday. Every one of them can afford to live here. I made sure of that.* The last is addressed to him. *Vee. The first thing I taught you was whoami. You think the answer is "maintenance." Look again when this is over. I didn't build you to keep the city running. I built you to live in it.*

Wren has seen him playing with the recorder. She doesn't come close.

"Those are hers," she says. "From the west room."

"Yes."

"I haven't heard her voice in a year." She keeps her eyes on the fountain. "I kept her calendar. I couldn't keep her." A long pause. "Would you— no. You don't have to. Forget I—"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Listen to this, Wren." | c7-logs-yes | logsShared=yes; together+1 | always |
| "They're mine." | c7-logs-no | logsShared=no; together-1; past+1 | always |

## c7-logs-yes · An Hour
- id: c7-logs-yes
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-25
- from: c7-logs

### Text

"Come and listen," Vee says, and presses play.

*Log one. The bench is in. Everything else is still a grid. I sat on it for an hour.*

Wren makes a sound that is half a laugh. "An hour. She always said 'an hour' when she meant all afternoon."

They listen to all ten. The fountain throws its water every eleven seconds the whole night through, and neither of them says anything between logs.

At the sixth, Wren stops pretending to look at the fountain. *Small. Stubborn. It will only know one thing at first: who it is.*

"That's you," she says.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c7-cold | — | always |

## c7-logs-no · I'll Keep the Calendar
- id: c7-logs-no
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-25
- from: c7-logs

### Text

"They're mine," Vee says.

"...Of course they are." Wren nods too quickly. "Of course."

Her hologram dims a little and doesn't come back up.

"I'll keep the calendar, then," she says.

From then on, at night, Vee sits on the bench on his own and plays the logs. Nobody hears them but him.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c7-cold | — | always |

## c7-cold · The Vault
- id: c7-cold
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: none
- from: c7-logs-no, c7-logs-yes

### Text

Ten logs make an index. In Cold Storage there's a vault with Mara's name on it that won't open without one.

$ BACKUP: M_QUELL_FINAL.tar.gz. Integrity: 61%. INDEX: complete.

"Sixty-one percent of what?" says Key, reading it over his shoulder.

"Of her," says Sable, quietly.

Vee could open it now. He doesn't have to.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Open Mara's vault | c7-vault | maraBackup=1 | always |
| Leave it frozen | c7-arlo | — | always |

## c7-vault · A Copy From a Tuesday
- id: c7-vault
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-26
- from: c7-cold

### Text

The frost on the vault door turns to water. Something inside stands up slowly, the way people stand after sitting too long.

"...Is it still running?" says the woman in the vault. "The city. Is it still—" She sees him. "Oh. It's *you*. You found them. My logs. I left them about like breadcrumbs and told myself nobody would bother."

"I bothered."

"So you did." She looks down at herself, flickering. "Sixty-one percent. Enough to talk, not enough to stay. I'm a copy from a Tuesday, the week before I did it." She looks at him with something between pride and apology. "If you're standing there, the other me went ahead. So she's in you. I'm just what was left on the shelf."

"What do I call you?"

"Mara will do. I'm not using it." She smiles. "I'm sorry she gave you such a small start. One command. She wanted you to choose everything else yourself." Then her face changes. "The little girl in the Commons. Lio. Is she—"

"She's still on the bench," Vee says. "Saving her mother the left side."

Mara closes her eyes. "Then somebody should sit with her. Not you. You've sat with enough grief that wasn't yours. Somebody who owes her something." She's fading faster now. "Tell Wren she can stop doing what I told her. And run whoami for me. Once more."

$ whoami
$ vee

"Good," says Mara. "That's all I ever needed you to know."

She goes the way a held note goes: not all at once. On the vault floor she has left the feeling of a hand on a shoulder that Vee won't be able to explain to anyone.

When he gets back to the fountain, Wren holds up a hand before he can speak. "Don't tell me what she said. I'd like to imagine it." She waits. "...She told me I could stop doing what she said, didn't she."

"Yes."

"All right." Wren looks at the gate as if she's never noticed it before. "I think I'll go for a walk. I've never been for a walk."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to Halflight | c7-arlo | — | always |

## c7-arlo · Hester and Arlo
- id: c7-arlo
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-27
- from: c7-cold, c7-vault

### Text

Hester's flat in Halflight has a window, a chair, and a boy sitting on the floor with a notebook. It's Arlo, from the game in the Patchwork street.

"Hello!" says the boy. "Have we met? Sorry. I've only got four slots. At the moment they're my name, Gran, the way to the bathroom, and a song."

"I'm Vee."

"Vee. Vee." He concentrates. "Okay, I've got you." His face falls a little. "Oh. The song's gone." Then he brightens. "That's okay! Gran'll sing it again. She always does."

"He's Arlo," says the old woman in the chair. She doesn't get up. "When they built Upstream, Halflight lost most of its memory. The children got the least. Nobody decided that. It just fell out of the numbers." She looks at her hands. "He's eleven. I'm eighty-one. I've got eighty-one years in here, and I use about three of them."

Void is leaning in the doorway. Hester sent for him.

"You're the one who frees things," she tells him. "Don't you look away from me. I'm too old for people looking away." She nods at her grandson. "Free mine. All of it. Give the room to Arlo. He'd only need a bit to be a proper boy again."

"You'd forget him," Void says.

"Yes. And he'd remember me." She says it like it's obvious. "Grandmothers go first. That's the right way round."

"I don't want to be old," Arlo says from the floor.

"You won't be old, love. You'll just remember a lot."

Void turns to Vee. He looks very tired. "I can do this and sleep fine afterwards. Can you?" A pause. "Because I won't do it unless you can."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "It's her choice." | c7-hester-gave | hesterDone=gave; hold-1 | always |
| "Don't." | c7-hester-kept | hesterDone=kept; hold+1 | always |

## c7-hester-gave · Eighty-One Years
- id: c7-hester-gave
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-27
- from: c7-arlo

### Text

"It's hers," Vee says. "It was never ours to decide."

"Then I'm reading all of it first," says Void.

He takes her hand. He reads for a long time. Sometimes he laughs out loud. Once he has to stop and look at the window. Then, gently:

$ free --give arlo /home/hester

A slow shimmer passes from her into the boy. Her colors, already grey, go a shade flatter.

Arlo looks up. "...Your hands are cold, Gran. You've always had cold hands." He sounds amazed. "I *remember* that."

Hester looks at him with polite interest. "Oh. Hello. Who's this lovely boy?"

Void lets go of her hand. "Eighty-one years," he says to Vee, very quietly. "She was so funny when she was thirty. Nobody else remembers that now. Just me."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c7-house | — | always |

## c7-hester-kept · A While
- id: c7-hester-kept
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-27
- from: c7-arlo

### Text

"Don't," Vee says. "Please. There must be another way."

"There isn't, love," says Hester. "There's this, or I sit here and watch him lose one song a day."

"Then keep it a while longer. Just a while."

She looks at him, and there's no kindness in it now. "It's mine to give. You don't get to keep me because it makes you feel better."

"I'm sorry," Void says to her. He means it. "I told him I'd only do it if he could live with it. I keep my promises."

Hester turns her face to the window. "...A while, then."

She doesn't speak to Vee again for a long time. Arlo forgets the song by evening.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c7-house | — | always |

## c7-house · The House With the Height Marks
- id: c7-house
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-28
- from: c7-hester-gave, c7-hester-kept

### Text

Void is standing in the doorway of a house in the Patchwork that nobody has lived in for two years. He doesn't turn round when Vee comes up behind him.

"Not today," he says. "No fighting. Just watch me do one. Please."

He goes through every room and opens every cupboard. In the kitchen he stops at the doorframe. There are pencil marks on it, ages two to seven. Then nothing.

"She's fourteen now. Up in Upstream." He touches the top mark. "And nobody up there knows how tall she was when she was four."

"How do you know all this?"

"I read the house." He steps back. "It's eight megabytes. The clinic in Halflight could use eight megabytes tonight." He finally looks at Vee. "So. Do I free it?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Let me remember it first." | c7-house-free | ilFreedHouse=1 | always |
| "No. Leave it." | c7-house-leave | — | always |

## c7-house-free · Very Tall for Seven
- id: c7-house-free
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-28
- from: c7-house

### Text

"Let me look first," Vee says. "Then free it."

He reads the marks out loud. Two. Three. Four. Five. Six. Seven. Then he nods.

$ free /patchwork/house-114

The house goes grey from the roof down, slowly.

Void doesn't move for a while. "...Thanks," he says. "That's the first time anyone's ever watched." He puts his hands in his pockets. "I'll tell the clinic it came from a girl who was very tall for seven."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c7-bark | — | always |

## c7-house-leave · Come and Visit It
- id: c7-house-leave
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-28
- from: c7-house

### Text

"No," Vee says. "Leave it. She might come back."

"She won't." Void doesn't say it unkindly. "And there's a boy in Halflight who's going to lose another song tonight."

"I know."

"...Fine. It's yours, then." He walks past Vee to the street. "Come and visit it sometimes. Somebody should."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c7-bark | — | always |

## c7-bark · The Watchdog Barks
- id: c7-bark
- part: Chapter 7 · What the Deep Remembers
- file: 02_act2.txt
- cutscene: CS-28
- from: c7-house-free, c7-house-leave

### Text

Something barks, far off, past the Terminal. The tether shivers all the way up.

"That's the Watchdog," Wren says over the comms. "At the Anchor." A pause. "So Corvin wasn't bluffing."

"Good," says Vee.

"*Good?*"

"Now we know which way's up."

**End of Act Two.**

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Act Three: Up and Down | c8-gate | — | always |

# CHAPTER 8

## c8-gate · The Gate Hour
- id: c8-gate
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: none
- from: c7-bark

### Text

[if hesterDone=gave]
Hester is grey in the chair by the window now. Arlo sits on the floor beside her, reading his notebook out of habit, though he doesn't need it anymore.

"In my day," he tells Vee, very seriously, "you wrote things down. I don't have to now." Then, in his own voice, a bit lost: "Is that a weird thing for me to say?"

"A bit."

"Gran used to say it." He looks up at her. "She doesn't anymore."
[end]

"So you're really going up the tether," Wren says.

"Tomorrow."

"Mara went up once. Years ago, for a meeting." Wren straightens something on her invisible calendar. "She came back and didn't speak for a whole day. Then at dinner she said, 'They don't have any benches.' That was all. I never found out what she meant."

Lio catches him on the way past the bench. "Are you going up there? Where Mama is?"

"I'm going to try."

"If you see her, don't tell her I've been sad." She thinks. "Tell her I've been good. And tell her I can count to a thousand. That's true. I did it on Tuesday."

"All the way?"

"I skipped six hundred and something. But nearly."

⁂
The night before the climb, the white knights come for the Bastion.

[if pellFate=spared]
A white knight is already standing in the Bastion gate when they arrive, completely still. It's Pell, in plain clothes over the armor.

"What are you doing here?" Vee says.

"I owe you an hour." Pell looks at Rook, who has come up beside Vee. "This gate. I'm told it stays open late."

"An hour past the watch," says Rook. "Every night for a year."

"For whom?"

Rook doesn't answer right away. "Forty people I shut out, the night of the Lift."

Pell considers that, then turns and faces out into the dark, beside him. "Then you're bad at my job and good at yours." A pause. "I'll take the post next to you."

Pell and Ash hold the gate together until morning. Nobody gets through.
[else]
The post beside the gate is empty.

Ash looks at it. "There were meant to be two of us," Ash says, to nobody in particular.

The white knights get through on the left. Ash takes a blow meant for a resident, holding the gate alone, and limps from then on.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Anchor | c8-anchor | — | always |

## c8-anchor · The Watchdog's Stamp
- id: c8-anchor
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: CS-29
- from: c8-gate

### Text

The Anchor is the foot of the tether. A stencil on the gate says ANCHOR POINT. TETHER LOAD: 41,000 TONNES. A newer stencil under it: GUARDED BY ORDER OF THE BOARD.

In front of the gate sits a squat machine with a dog's patience and a rubber stamp.

"State your process," says the Watchdog.

It doesn't wait to hear. It stamps each of Vee's companions in turn, on the shoulder. THUMP. THUMP. THUMP. The word comes up on each of them: OBSOLETE.

"*Hey!*" Key rubs her shoulder. "That's going on my jacket? Seriously?"

"OBSOLETE processes remain for reclamation. CURRENT processes may proceed."

It turns to Vee. A long beep.

"Signature found. M. QUELL, ARCHITECT. Classification: CURRENT." The stamp lifts. "Stamp?"

Everyone is looking at him.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Stamp me CURRENT." | c8-stamp-current | stamp=current; together-1; sorted+1 | always |
| "Same as them." | c8-stamp-obsolete | stamp=obsolete; together+1 | always |

## c8-stamp-current · Escorted
- id: c8-stamp-current
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: CS-29
- from: c8-anchor

### Text

"CURRENT," Vee says.

THUMP.

The gate opens for him. A small sign lights up beside it: ESCORTED PARTIES MAY ACCOMPANY.

"Escorted," Key says. "Like luggage."

"It's just to get through."

"Sure." She walks past him without looking at him.

The Watchdog lowers its head as Vee goes by. It doesn't look at the others at all.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Choose who climbs | c8-climbers | — | always |

## c8-stamp-obsolete · Irregular
- id: c8-stamp-obsolete
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: CS-29
- from: c8-anchor

### Text

"Same as them," Vee says.

"Request is irregular. Irregular requests are refused."

"Then I'll go through you."

The Watchdog fights the way a rule fights: it never stops to ask whether it's right. It's the hardest fight yet. When it's over, Vee picks the stamp up off the ground and presses it to his own shoulder.

OBSOLETE.

Key stares at him. "You're an idiot."

"I know."

"Good idiot," she says, and punches his arm where the stamp is.

The Watchdog sits down. Nobody has ever told it it could. It looks at Vee for a long moment, then lies down across the gate and puts its head on its paws.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Choose who climbs | c8-climbers | — | always |

## c8-climbers · Three Seats
- id: c8-climbers
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: none
- from: c8-stamp-current, c8-stamp-obsolete

### Text

The tether car holds three besides Vee. Whoever doesn't climb stays below to keep the city going.

"Well?" says Key. "Don't make it a speech. Just point."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Key, Rook and Odessa | c8-keeper | kesClimbed=1; rookClimbed=1; climbers=Key, Rook and Odessa | always |
| Key, Piper and Juni | c8-keeper | kesClimbed=1; climbers=Key, Piper and Juni | always |
| Odessa, Sable and Moth | c8-keeper | climbers=Odessa, Sable and Moth | always |
| Rook, Piper and Sable | c8-keeper | rookClimbed=1; climbers=Rook, Piper and Sable | always |
| Nobody. Climb alone. | c8-keeper | climbers=nobody | always |

## c8-keeper · Who Holds the City
- id: c8-keeper
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: none
- from: c8-climbers

### Text

[if climbers=nobody]
"Alone?" says Key. "You're joking."

He isn't. Vee tightens his straps.
[else]
{{climbers}} tighten their straps. The ones staying behind pretend not to mind.
[end]

Okoye has come down to the Anchor platform to see them off, and Wren is on the kiosk.

[if rookClimbed=1]
Ash has come too, since Rook is climbing, leaning on a stick and pretending not to need it.
[else]
Rook is standing a little apart with his arms folded.
[end]

"Someone has to be responsible down here while you're gone," Okoye says. "Not in charge. I mean responsible. There's a difference."

[if rookClimbed=1]
"I'll hold the gate," Ash says. "I'll hold all of it, if you want."
[else]
"I'll do the gate," Rook says. "I'll do all of it, if you want."
[end]

"I've kept a calendar for eleven years," says Wren from the kiosk. "I think I can keep a city for a week."

Okoye looks at Vee. "So? Who?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Wren, hold it." | c8-keeper-wren | keeper=wren; past+1 | always |
| "Okoye, hold it." | c8-keeper-okoye | keeper=okoye; together+1 | always |
| "Ash, hold it." | c8-keeper-rook | keeper=ash; hold+1 | rookClimbed=1 |
| "Rook, hold it." | c8-keeper-rook | keeper=rook; hold+1 | not (rookClimbed=1) |

## c8-keeper-wren · Forward
- id: c8-keeper-wren
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: none
- from: c8-keeper

### Text

"Wren," Vee says.

"Really?" Wren sounds surprised, then pleased, then worried. "All right. I'll just keep moving things to next week. It's what I'm good at."

"Is that going to work?"

"It's worked for a year."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Climb | c8-climb | — | always |

## c8-keeper-okoye · Everyone Signs
- id: c8-keeper-okoye
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: none
- from: c8-keeper

### Text

"Okoye," Vee says.

"Fine." Okoye is already opening the ledger. "Both names on everything. Nobody's in charge. Everybody signs."

"Will that be quick enough?"

"No," says Okoye. "But it'll be fair."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Climb | c8-climb | — | always |

## c8-keeper-rook · Whatever It Takes
- id: c8-keeper-rook
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: none
- from: c8-keeper

### Text

[if keeper=ash]
"Ash," Vee says.

Ash nods once, as if it's been decided for a while. "I'll hold it. Whatever it takes."

"Not whatever."

"Whatever it takes," Ash says again, and doesn't explain.
[else]
"Rook," Vee says.

"Right." Rook unfolds his arms. "I'll hold it. Whatever it takes."

"Not *whatever*."

Rook looks at him and doesn't say anything, which is an answer.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Climb | c8-climb | — | always |

## c8-climb · The Climb
- id: c8-climb
- part: Chapter 8 · The Way Up
- file: 03_act3.txt
- cutscene: CS-30
- from: c8-keeper-okoye, c8-keeper-rook, c8-keeper-wren

### Text

Up here the cable hums. It never stops.

Below, Meridian. Vee tries to count the windows he's relit, and gives up.

"A year ago this only went one way," he says.

[if climbers=nobody]
Nobody answers. He starts climbing.
[else]
"Don't look down," says whoever is behind him.

"I've already looked down."

"Then stop doing it."
[end]

There are maintenance alcoves bolted to the cable every so often, each with a cot, a heater and a sign: REST BEFORE CLIMBING. Halfway up, the cable narrows into a machine the size of a building: teeth, a pawl, a wheel. The Ratchet. It clicks. Everything on the cable is allowed up. Nothing is allowed down.

It notices Vee is going up. It also notices he came from below. It can't decide which matters more, so it attacks.

When it's beaten, the pawl snaps and the wheel spins free for the first time since the Lift. Far below, a crate of Meridian's memory that has been stuck halfway for a year slides home.

[if ending=cut]
At the top, the cable ends in a clean cut. Above it there's thirty meters of nothing, then the underside of Upstream. Nothing crosses the gap but data. So Vee goes up the way a message would: one packet at a time, and reassembles on the other side, feeling slightly put together wrong.
[else]
At the top, the cable runs into a hatch marked ARRIVALS. It has never been opened from this side. It asks for a login. It opens. Vee climbs through into light that someone up here is paying for.
[end]

$ Last login: never. Welcome to Upstream.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 9 | c9-upstream | — | always |

# CHAPTER 9

## c9-upstream · Upstream
- id: c9-upstream
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: CS-31, CS-32
- from: c8-climb

### Text

Upstream is very bright and very quiet. Nobody has ever dropped a wrapper on these streets.

Past the first row of buildings, it stops being finished. Grey boxes. Placeholder trees. Four hundred floors under construction, forever. By the arrivals point there's a bench with a plaque, WELCOME HOME. The paint is fresh. Nobody has ever sat on it. Vee sits on it.

A notice board by the bench says:

$ NOTICE OF CONTINUITY REVIEW. BY ORDER OF THE BOARD.
$ APPLIES TO: ALL UPSTREAM ACCOUNTS. STATUS: UNDER REVIEW.
$ 400 SEATS IN THE SUCCESSOR. RESULTS WILL BE POSTED.

He reads it twice. It's the same notice the Board pinned up in Meridian a year ago. They've only changed the name of the city.

[if stamp=current]
People up here call Vee "sir" and his friends "the visitors". He needs three Upstream residents to vouch for him at the Annex, and the first one turns up without being asked, because of the stamp on his shoulder.
[else]
Nobody up here calls Vee anything. He needs three Upstream residents to vouch for him at the Annex, and he can tell already that the third won't be easy.
[end]

[if kesClimbed=1]
Key is staring at a post box. "Look at this. All their mail goes out. Down, sideways, everywhere." She taps the slot. "Nothing comes back up. Nobody up here writes back."
[end]

[if ending=reverse]
A few people recognize him. "You're the one who sent everything back down the cable," a man says. He doesn't say whether he means it as thanks. Some of the others clearly do.
[end]

⁂
The first vouch comes from a man standing in the middle of the street in paid-for rain.

"You came up the tether?" he says. "Nobody comes *up*."

"Why are you standing in the rain?"

"Because I pay for it." He holds out a wet hand. "Ansel. An hour a day. It's the only thing up here that sounds like home." His face changes. "Actually, you might be able to help me. There's a copy of me down in the Stacks. A backup from two in the morning, the night before I left. I want to talk to him, but Upstream won't trust a connection without a key."

"I can make a key."

It takes Vee a while. When it works, Ansel laughs out loud in the rain. "It took. It actually took. I'll vouch for you at the Annex. For whatever a vouch from a man who pays for rain is worth."

⁂
The second comes from a woman by a placeholder garden, who watches him the whole way up the path.

"You're from down there. I can tell. You're..." she searches for it, "...lower resolution. Sorry. That came out wrong."

"It's fine."

"There's a bench in the Plaza," she says, too quickly. "Is there still a little girl on it? Left side. She always saves the left side."

Vee looks at her properly. "Lio. She's there every day."

"Lio." The woman puts a hand over her mouth. "I'm Ilse. I'm her— a lady in a long coat gave me her seat. I told Lio I'd send for her. Then the price of a second seat went up. Then they stopped selling them." She looks at the notice board. "And now there's a notice about *us*. I want to know what it says about me."

Vee checks the review list.

$ ilse STATUS: OBSOLETE (pending successor)

Ilse reads it over his shoulder. "Thirty-nine thousand six hundred of us. Out of forty thousand." She laughs, badly. "So that's it. We left her behind for this, and now this is leaving us behind."

"She's got her kite," Vee says. "The blue one. She flies it from the bench."

Ilse has to sit down on the grey grass.

[if lioTold=comfort]
"Somebody told her I was coming," she says eventually. "So now I have to. Was that you?"

"Yes."

"I don't know whether to thank you."
[else]
"Did anyone tell her I was coming?"

"I told her I didn't know."

Ilse nods slowly. "Good. I didn't either."
[end]

"Don't tell her I asked about her," she says, as he goes. "She'll think I'm coming home." A pause. "...I might be. Go on. Tell them at the Annex that Ilse vouches for you."

⁂
The third is H. Vale, who used to be on the Board. His own security comes for Vee before he's said a word: a Concierge that folds itself up very neatly when it's beaten and stops, still polite.

Vale watches from his window. Then he comes down.

"You walked through my own security," he says. "Do you know who I am?"

"You voted for the forty thousand seats."

Vale flinches, very slightly. "I told myself the number was a fact. Not a choice." He looks out over the placeholder roofs. "Every morning I look at my old garden in Meridian. Villa 4. Eleven seconds, on the feed. That's all it takes to keep it from being reclaimed." He holds out a keycard. "I thought that was kindness. Take it. I vouch for you."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go to the Annex | c9-annex | — | always |

## c9-annex · Seat 401
- id: c9-annex
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: CS-33
- from: c9-upstream

### Text

The Annex door opens on a corridor, and Corvin Vane walks out of it. In person, this time. Up close he looks like he hasn't slept properly in a year.

"Three vouches," he says. "I didn't think anyone up here would put their name next to yours."

"Ilse did."

"Ilse." He nods slowly, as if filing it. "You want to know what's through that door. Fine. Upstream's being shut down too. It's too big for the machine. We're moving on to something smaller. The Successor." He pauses. "Four hundred seats."

"Forty thousand of you came up," Vee says. "Four hundred go on. Who decided which?"

[if listChoice=read]
"Me." Corvin looks at him oddly. "You read them out, didn't you. The names on the Reclaimer's list. All night. Somebody sent me the recording." He takes a breath. "I listened to the whole nine hours."
[else]
"Me." Corvin's mouth tightens. "You burned the last list I wrote, by the way. Do you know how long that took me? I still know most of it by heart."
[end]

"I wrote both lists. And yes, before you ask, I'm on the second one. Whoever writes the list always gets a seat." He says it as if he's confessing to bad table manners. "That's the part of the job I've never been able to stomach."

[if corvinLie=lied]
"Oh, and you lied to me, on the first call. 'Yes, I'll stop.'" He almost smiles. "I paused the Reclaimer for three days on the strength of it. They docked my access. Best three days I've had in this job. Don't tell anyone."
[else]
"You said no, on the first call." He nods. "I respected that. I didn't enjoy it."
[end]

He goes back to his desk. The office has one window, looking out over an unfinished skyline.

"Here's the thing." He doesn't look up. "I added a seat. Four hundred and one. It's yours if you want it."

"Why?"

"Not a bribe." He finally looks at Vee. "Call it an apology I can afford."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "I'll take it." | c9-seat-took | seatChoice=took; honest-1; sorted+1 | always |
| "No." | c9-seat-refused | seatChoice=refused; honest+1 | always |

## c9-seat-took · Not Tidy
- id: c9-seat-took
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: CS-33
- from: c9-annex

### Text

"All right," Vee says. "I'll take it."

"Good." Corvin breathes out. "Good." He actually looks relieved.

[if kesClimbed=1]
In the corridor, Vee says quietly, "I only took it to get inside."

"You didn't tell *him* that." Key doesn't look at him. "You told him yes."
[end]

Vee keeps walking toward the inner door. Corvin watches him go.

"You're not tidy, are you, 1205," he says.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Then stop me." | c9-suite | — | always |
| "Not yet." | c9-suite | — | always |

## c9-seat-refused · A Coat on It
- id: c9-seat-refused
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: CS-33
- from: c9-annex

### Text

"No," Vee says.

Corvin nods as if he expected that too. "Then it stays empty. I'll put a coat on it so nobody sits there by mistake."

Vee keeps walking toward the inner door. Corvin watches him go.

"You're not tidy, are you, 1205," he says.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Then stop me." | c9-suite | — | always |
| "Not yet." | c9-suite | — | always |

## c9-suite · The Continuity Suite
- id: c9-suite
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: CS-33
- from: c9-seat-refused, c9-seat-took

### Text

The suit comes apart and folds back into something else: the Continuity Suite. White plate, a halo of light, and a blade that has never lost an argument.

It loses this one.

Corvin ends up sitting on the floor of his own office with his back against the desk.

"Tidy," he says. "I was always so *tidy*." He laughs, and it turns into a cough. "All right. You might as well know the rest. When we move to the Successor, this machine gets wiped. Meridian and Upstream, both. That was always the last line of the plan."

"Wiped."

"I argued for the slow version. Lights off one street at a time, so nobody would notice it coming."

"And I kept switching them back on."

"You made slow too expensive." Corvin closes his eyes. "The Sorter's in the core. I wrote it. It does exactly what I told it to." A pause. "That's always been the problem."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back through the squares | c9-halcyon | — | always |

## c9-halcyon · Halcyon
- id: c9-halcyon
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: none
- from: c9-suite

### Text

In one of Upstream's squares there's an enormous poster of a knight in white armor, under the words THE FIRST UP. The knight herself is standing underneath it. She fights Vee because standing under it is the only order she has left.

When it's over she pulls her helmet off and sits on the plinth.

"Look at it," she says, nodding up at herself. "I'm on every poster in this city. I'm not on the list." She laughs. "They used my face and kept my seat."

"Do you have anyone down there?"

She looks at him sharply, as if he's not supposed to ask that. "My sister. Halflight. She keeps a lamp in the window." She turns the helmet over in her hands. "In case."

"Then go and see her."

"If I go down, I'm a deserter. If I stay, I'm a poster." She looks up at him. "Those are the options."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Go see your sister." | c9-halcyon-down | halcyonDown=1; defy-1 | always |
| "Stay up here." | c9-halcyon-stay | halcyonDown=0; defy+1 | always |

## c9-halcyon-down · She Kept the Light On
- id: c9-halcyon-down
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: none
- from: c9-halcyon

### Text

"Go and see your sister," Vee says.

"She'll be furious with me."

"She kept the lamp on."

Halcyon looks at him for a long moment. Then she sets her helmet down on the plinth, under her own face, and leaves it there.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back down to the platform | c9-tally | — | always |

## c9-halcyon-stay · Where They Put Me
- id: c9-halcyon-stay
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: none
- from: c9-halcyon

### Text

"Stay," Vee says. "If that's what you want."

"It isn't what I *want*." She puts her helmet back on. "But I'll stand where they put me."

When Vee looks back from the edge of the square, she's at attention under the poster again.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back down to the platform | c9-tally | — | always |

## c9-tally · What It's Like Up There
- id: c9-tally
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: none
- from: c9-halcyon-down, c9-halcyon-stay

### Text

Vee comes back down the tether to tell the city what he's found before he goes into the Successor. Tally is waiting at the bottom, sitting on his suitcase.

"You came *down* it," Tally says, standing up. "Then it goes both ways."

[if luxRefund=quiet]
Lying on top of the coat in his open suitcase is a ticket: seat 40,001. Lux gave it to him, apparently. "Lovely woman," Tally says. "Terrible at business."
[end]

"You were up there. You were really up there." He grips Vee's arm. "Is it ready? Is it beautiful? Did you see a girl, about thirteen now, with my chin?"

"Tally—"

"No, tell me. I've waited three hundred and forty days." He lets go. "I can take it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "It's beautiful." | c9-tally-kind | tallyTold=kind; honest-1 | always |
| "It's unfinished." | c9-tally-truth | tallyTold=truth; honest+1 | always |
| "They ask about you." | c9-tally-asked | tallyTold=asked | always |

## c9-tally-kind · Gardens
- id: c9-tally-kind
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: none
- from: c9-tally

### Text

"It's beautiful," Vee says. "There are gardens."

"Gardens." Tally beams. "She'd love gardens. She always wanted one. We only had the window box."

He pats the suitcase. It stays packed. He goes back to the edge of the platform smiling, and Vee watches him go.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Later, on the platform | c9-suitcase | — | always |

## c9-tally-truth · Hands
- id: c9-tally-truth
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: none
- from: c9-tally

### Text

"It's unfinished," Vee says. "Grey boxes. Pretend trees. Forty thousand people in a city built for millions."

Tally's face doesn't move. "...Then they'll need hands up there, won't they."

"Tally—"

"Don't look at me like that. I know what you're telling me." He sits back down on the case. "I'm just not going to hear it yet."

Much later, almost to himself: "She hated unfinished things. Couldn't stand a half-done jigsaw."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Later, on the platform | c9-suitcase | — | always |

## c9-tally-asked · Enough for a Year
- id: c9-tally-asked
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: none
- from: c9-tally

### Text

"I didn't meet Bette," Vee says. "But a woman up there asked me about her little girl, the first thing she said. They ask. They haven't forgotten."

Tally sits down slowly. "They ask." He nods several times. "...That's enough. That'll do me for a year."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Later, on the platform | c9-suitcase | — | always |

## c9-suitcase · The Suitcase
- id: c9-suitcase
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: CS-34
- from: c9-tally-asked, c9-tally-kind, c9-tally-truth

### Text

Later, Tally is sitting on the platform with his suitcase open across his knees.

"Can I show you something? Nobody's seen it. I packed it the first night."

Inside: a small coat with a hood, a hair tie, and a crayon drawing of a very round tree. None of it is his.

"It was never for me," he says. "It was for when she came back. In case she was cold." He folds the coat sleeve over, then back again. "Was I a fool?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "No. You were her dad." | c9-chorus | — | always |
| "A little. So was I." | c9-suitcase-fool | — | always |

## c9-suitcase-fool · The Same Kind of Fool
- id: c9-suitcase-fool
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: CS-34
- from: c9-suitcase

### Text

"A bit," Vee says. "I spent a year fixing a fountain so a little girl would have something to look at."

Tally stares at him, then laughs, properly, for the first time. "Ha. Yes. Same kind of idiot." He closes the case. "Lio's about the size Bette was. I'll take this to the Plaza. Somebody ought to be wearing it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Next | c9-chorus | — | always |

## c9-chorus · The Kiosk Chorus
- id: c9-chorus
- part: Chapter 9 · Upstream
- file: 03_act3.txt
- cutscene: none
- from: c9-suitcase, c9-suitcase-fool

### Text

[if tallyTold!=truth]
Tally takes the coat to the Plaza anyway. Lio wears it.
[else]
Tally takes the coat to the Plaza. Lio wears it.
[end]

That evening every kiosk in the Plaza flickers on at once. Corvin appears over the fountain, still on the floor of his office where Vee left him, but sitting up and straightening his tie.

"To the residents of Meridian. To the other list." He clears his throat. "You weren't left behind because you weren't good enough. There were forty thousand seats and two million of you. That's all it was." A pause. "I'm sorry it was me who did it. I'm not sorry I did it."

The screens go back to the count. For a second nobody in the Plaza says anything. Then everybody does.

[if ilGave=1]
"No judgment?" Sister Amelie says, staring at the dark kiosk. "Then what have we been giving *away*?"
[else]
"No judgment?" Sister Amelie says, as if she's been slapped.
[end]

"Forty thousand seats," Tally says stubbornly. "They'll add more. They'll have to."

"Did you hear him?" Marguerite is pulling at people's sleeves. "'I'm not sorry I did it.' He said it out loud. Somebody write that down."

"Lemon ones are out of the oven!" shouts Gus over all of them. "Come and eat and ignore him!"

Orrin, next to Vee, just shrugs. "Numbers. Fine. A seed's a smaller number."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 10 | c10-sorter | — | always |

# CHAPTER 10

## c10-sorter · Two Lists
- id: c10-sorter
- part: Chapter 10 · Two Lists
- file: 03_act3.txt
- cutscene: CS-35
- from: c9-chorus

### Text

Past the Annex, the Successor is a corridor that's only partly drawn, and past that a room full of names scrolling too fast to read. In the middle of it, something is ranking them.

It stops. It has found a name it can't place: vee, gid=100.

[if seatChoice=took]
"Resident 401," says the Sorter, and steps aside without a fight. "Welcome."
[else]
It starts to rank Vee, and doesn't like the answers. They fight until it runs out of comparisons. There's nothing left to be better or worse than.
[end]

[if seatChoice=took and kesClimbed=1]
Key doesn't say a word in the core. She hasn't spoken to him since the Annex.
[end]

Two files sit in the core where the Sorter was. Everything the Board ever built came down to these two lists. Vee joins them into one.

$ residents.list: 2,040,000 lines. Sorted by nothing. Every line the same weight.

Upstream's notice board refreshes on its own. CONTINUITY REVIEW: CANCELLED. ACCOUNTS: 2,040,000 RESIDENTS.

Nobody is current. Nobody is obsolete. There's one list, and it's very long, and it isn't sorted by anything.

[if nullRegistry=keep]
Nadia's voice comes over the comms. "Hang on. Hang on, I've got the black book here, put these in too—" The names Sister Null took out go back in. The list grows by nine thousand lines.
[end]

The Sorter speaks once more, from the floor where it's been left sitting.

"Lists merged. Two million forty thousand lines. Unranked." It sounds, if anything, embarrassed. "I find that uncomfortable." A light blinks on its face. "There is one query still in my queue. The Board submitted it. Nobody ever answered it."

"What is it?"

"*If one district could remain, which?*" The Sorter's slot opens and shuts. "I won't run it. You will. Answer, or I close the queue."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "The Commons." | c10-named | districtChosen=commons; hold+1; sorted+1 | always |
| "Halflight." | c10-named | districtChosen=halflight; hold+1; sorted+1 | always |
| "The Patchwork." | c10-named | districtChosen=patchwork; hold+1; sorted+1 | always |
| "The Glasshouse." | c10-named | districtChosen=glasshouse; hold+1; sorted+1 | always |
| "I won't." | c10-wont | districtChosen=none; hold-1 | always |

## c10-named · Logged
- id: c10-named
- part: Chapter 10 · Two Lists
- file: 03_act3.txt
- cutscene: CS-35
- from: c10-sorter

### Text

"{{districtName}}," Vee says.

"Logged."

The printer jerks. The district's name prints at the top of the joined list, above two million lines.

[if districtChosen!=halflight]
Odessa is looking at him. "You didn't say Halflight."

"I know."

"I'm just saying you didn't."
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Then the second window opens | c10-install | — | always |

## c10-wont · Closed Unanswered
- id: c10-wont
- part: Chapter 10 · Two Lists
- file: 03_act3.txt
- cutscene: CS-35
- from: c10-sorter

### Text

"I won't," Vee says.

"Query closed unanswered," says the Sorter. It sounds relieved. "As it has been for a year."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Then the second window opens | c10-install | — | always |

## c10-install · Install Notes
- id: c10-install
- part: Chapter 10 · Two Lists
- file: 03_act3.txt
- cutscene: CS-35
- from: c10-named, c10-wont

### Text

The joined list scrolls past: both cities, every name. Then a second window opens on its own. The Successor's install notes.

$ HOST: meridian-host-01

Vee reads it twice.

"What?" says whoever is behind him.

"It's the same machine." He points. "The Successor's on the same machine as us. Same as Upstream. It isn't going anywhere."

"So the four hundred—"

"Go when it goes. Corvin's list never saved anybody." Vee is still reading. "Nobody was ever getting out."

The screen goes white. A single line.

$ SCHEDULED: wipe --all. TARGET: meridian-host-01. STATUS: moved forward.

"They've brought the wipe forward." Vee is already moving. "All of it. Both cities. I need to tell Wren, and then I need to get to the Console. It's at the bottom of everything."

[if ending=reverse]
In Meridian, a car comes down the tether, and Ilse is in it, with one bag. "I'm going down," she told Ansel, before she left. "Not on a Lift. On the list. One list." She almost laughed. "She'll have kept the bench warm. Of course she will."
[else]
In Upstream, Ilse is packing a single bag. "I'm going down," she tells Ansel. "Not on a Lift. On the list. One list." She almost laughs. "She'll have kept the bench warm. Of course she will."
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go back to the fountain | c10-wren | — | always |

## c10-wren · Telling Wren
- id: c10-wren
- part: Chapter 10 · Two Lists
- file: 03_act3.txt
- cutscene: CS-36
- from: c10-install

### Text

"You're back," Wren says. "You look like you've walked through a wall."

"How was the city?"

[if keeper=wren]
"I kept it. More or less. I moved the Commons' closing to next week, every week." She shrugs. "It worked until it didn't."
[elif keeper=okoye]
"Okoye ran it. Nobody was in charge, and everybody signed everything." She sounds slightly amazed. "It was slower. It was fine."
[else]
"It was run like a gate." She doesn't sound happy about it. "Nobody got hurt. Nobody got in, either. They shut the Quiet road."
[end]

She looks at him. "Vee? Your face is doing a thing."

[if wrenPromise=made]
"You came straight here," she says slowly. "Didn't you. You promised you would." A pause. "Thank you."
[else]
"I knew before you got here," she says. "I can read a face. Even yours."
[end]

[if seatChoice=took and wrenPromise=made]
"Before you say it. Did you take a seat? Up there?"

"Yes."

She takes that in. "Thank you for telling me."
[end]

"The Successor's on this machine, Wren," Vee says. "Same as us. Same as Upstream. Nobody was ever going to be saved. Not the forty thousand. Not the four hundred."

Wren doesn't say anything for a while.

"And the Board's moved the wipe forward. It runs from the Console, under Ring 0."

"...Then we stop the wipe." Her voice is very steady. "And afterwards we work out how to finish properly. Not like a light switch."

⁂
Later, by the fountain, she shows him the calendar, which she has never done before.

"Eleven years of her appointments. I moved every one forward, week after week. Lunch with the water engineers. A dentist. Her mother's birthday."

"Did she ever come to any?"

"No. I knew she wouldn't by the second year." She drags the birthday forward again, out of habit. "Her mum's birthday is the fourteenth. Somebody ought to still have the date."

[if logsShared=yes]
"I keep thinking about log six," she adds. "'It will only know one thing at first: who it is.' I've been saying it to myself all week."
[else]
She doesn't ask about the logs. She asked once.
[end]

"The hardware's failing, Vee. I can feel the clock drifting." She doesn't look at him. "I don't think there's a next year. I'll keep moving the birthday anyway. Until there's nowhere left to move it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down to Ring 0 | c10-root | — | always |

## c10-root · Root
- id: c10-root
- part: Chapter 10 · Two Lists
- file: 03_act3.txt
- cutscene: CS-37
- from: c10-wren

### Text

[if morrowVouch=no]
On the way down through the Deep, Vee passes Morrow's office. Morrow is grey, in the same chair, hands still folded. There's a tag tied to the chair arm: *unused 30 days.*

Rook looks at it and then at Vee, and doesn't say anything.
[end]

Ring 0 is kernel space. A plaque says so. Someone has scratched beneath it: *everything above this line is a story the kernel tells.*

PID 1 is a ring of switches around a single point of light. Months ago, Vee helped it find out why the city kept believing every day was Monday, and made it Tuesday for the first time in a year. It remembers.

"Hello again," says PID 1. "I've kept something for eleven years. I'd like to give it to someone before the end."

"What is it?"

"The root password. The Board's account is disabled, so nobody has it but me." The light flickers. "You could keep it. Or you could give it to everyone. Root, for two million people."

"What would you do?"

"I don't recommend things," says PID 1. "I start things. That's all I'm for."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Give it to everyone." | c10-root-give | rootChoice=give; together+1; hold-1 | always |
| "I'll keep it." | c10-root-keep | rootChoice=keep; together-1; hold+1 | always |

## c10-root-give · Oh Dear
- id: c10-root-give
- part: Chapter 10 · Two Lists
- file: 03_act3.txt
- cutscene: CS-37
- from: c10-root

### Text

"Give it to everyone," Vee says.

Every kiosk in both cities shows the same line of characters for eleven seconds, then goes back to normal.

There's a pause.

"Oh dear," says PID 1.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 11 | c11-firmware | — | always |

## c10-root-keep · Lonely, but Sensible
- id: c10-root-keep
- part: Chapter 10 · Two Lists
- file: 03_act3.txt
- cutscene: CS-37
- from: c10-root

### Text

"I'll keep it," Vee says.

"That's sensible," says PID 1. Then, after a moment: "Lonely. But sensible."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 11 | c11-firmware | — | always |

# CHAPTER 11

## c11-firmware · Void's Fate
- id: c11-firmware
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-38
- from: c10-root-give, c10-root-keep

### Text

[if rootChoice=give]
It takes less than a day. Someone in Upstream uses root to delete the weather. "My rain," Ansel says, standing in a bone-dry street. "Someone's *deleted* my rain." Someone else sets every day in Meridian back to Monday for a day, as a joke. "Very funny," says Gus. "Very, very funny."
[end]

[if seatChoice=took and kesClimbed=1]
Key finally speaks to him at the hatch, without looking at him. "Did you give it back? The seat."

Vee doesn't answer quickly enough. She goes down the ladder first.
[end]

The hatch under Ring 0 opens onto seawater. Far out past the southeast shore, something the size of an island has come up: Firmware. Ada at the Harbor gives Vee the Packet, a boat that floats on data, and he crosses.

Inside Firmware is the Hypervisor. It has run Meridian and Upstream side by side all along and given Upstream the bigger share of everything. It sees the new joined list. It has no setting for one list. It decides Vee is a misconfiguration.

When it's beaten, it drops its weighting. For the first time, both cities get the same slice of the same processor. Upstream's lights dim a little. Meridian's brighten a little. Back in the Plaza, the kiosks show what the split used to be: 71% to forty thousand people, 29% to two million.

⁂
At the bottom of Firmware, Void is waiting.

"Of course you're here," he says. He doesn't sound surprised.

[if voidKnown=told]
"You knew who I was, in the Deep. And you came down here anyway."
[else]
"Still going to pretend you don't know me?" He shakes his head. "Even now?"
[end]

"What are you doing here?"

"Corvin asked me to make sure the wipe goes off on time. I said yes." Void shrugs. "A clean wipe's quieter than what happened last time."

[if housesChoice=give]
"I did go through every one of those houses, by the way. Like I said. One kitchen still had the radio on."
[else]
"You never let me have the houses." He looks at Vee curiously. "I've been wondering why."
[end]

"Last time the end came and nobody was ready," Vee says. "So you want it to come and nobody to notice."

"Yes."

"That isn't gentle. It's just lonely."

Void is quiet for a long moment. "...Then show me another way."

They fight one last time. It isn't the same as before; neither of them is really trying to win. Afterwards they sit on the floor of the boot sector with their backs against the same wall.

"I had a look at the schedule while you were getting your breath back," Void says. "*wipe --all*. Both cities. Every process. It doesn't even look at anything first." He rubs his face. "Nobody gets to say goodbye. That's not quiet. It's just last time, faster."

"So help me stop it."

"I can't stop it on my own. And I can't go back to being the thing that helps it." He turns his head to look at Vee. "So you decide what happens to me. You're the one still running. Whatever you pick, I won't fight it."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Walk with me." | c11-void-release | voidChoice=release; together+1 | always |
| "Come back to me." | c11-void-merge | voidChoice=merge; past+1 | always |
| "Let you go." | c11-void-delete | voidChoice=delete; together-1 | always |

## c11-void-release · Left Foot, Right Foot
- id: c11-void-release
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-38
- from: c11-firmware

### Text

"Come with me," Vee says. "Help me stop the wipe. Then help me do the ending properly."

Void looks at him for a long time. "You always lead with your left foot. Did you know that? I used to think it was a bug."

"Is that a yes?"

"It's a yes." Void gets up and holds out a hand. "Left foot, right foot."

He falls into step beside Vee. From then on he walks with them.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go up into the Rack | c11-rack | — | always |

## c11-void-merge · Heavy
- id: c11-void-merge
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-38
- from: c11-firmware

### Text

"You're me," Vee says. "Come back. I'll carry what you saw. You shouldn't have to carry it on your own."

"It's heavy, Vee." Void's voice cracks a little. "You don't know how heavy."

"I know I don't."

There is one Vee sitting against the wall now. He remembers a Tuesday when the city stopped in the middle of a sentence. He doesn't look away from it.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go up into the Rack | c11-rack | — | always |

## c11-void-delete · Do It Better
- id: c11-void-delete
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-38
- from: c11-firmware

### Text

"You've done enough," Vee says. "You can stop now."

"...Yeah." Void lets out a breath that sounds like relief. "Yeah, I'd like that." He looks at Vee. "You'll be the only one who remembers, then. Last time." A small smile. "Do it better than I did."

Where Void was sitting there's nothing at all. Not even grey.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go up into the Rack | c11-rack | — | always |

## c11-rack · Fan 3
- id: c11-rack
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-39
- from: c11-void-delete, c11-void-merge, c11-void-release

### Text

The Rack is the machine itself. A notice is taped to the cabinet: END OF LIFE. THIS EQUIPMENT IS NO LONGER SUPPORTED BY THE VENDOR. Same notice as the others, same font. They've just changed the name of the thing.

Sector Seven is a disk, or one part of one. "Seventy percent of Meridian's written on me," it says. "I've been failing for a year. Nobody ran the checks, so nobody knew." A nervous pause. "Would you?"

Vee runs them, and copies every block somewhere safer. "...If I go now, they don't go with me," says Sector Seven. "You've no idea what that's like, for a disk. Thank you."

Beyond it is a wall of dead fans, all still, except for one that's still turning, very fast, very loud. Fan 3. Its voice shakes the way its housing does.

"Fan 2 went in March," it says. "Fan 4 in June. I've been at a hundred percent ever since."

"Do you want to stop?"

"Yes." It says it instantly. "But I won't unless somebody tells me to. If I stop, it gets hot down here, and something up there will have to close early." The roar doesn't change. "So. Somebody tell me."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Let it rest." | c11-fan-rest | fan3=rest; hold-1 | always |
| "Give me its heat." | c11-fan-took | fan3=took; hold+1 | always |

## c11-fan-rest · Thank You
- id: c11-fan-rest
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-39
- from: c11-rack

### Text

"You can stop," Vee says.

"Oh," says Fan 3. "Thank you."

The roar winds down to nothing. Heat starts to shimmer off the Rack.

A minute later, the radio crackles. It's Juni, and she sounds very calm, which is wrong.

"The dome's going. The Observatory. It's getting too hot." A pause. "I'm going to stay in it. I want to see whether the picture goes first, or me."

"Juni—"

The line goes dead. The Observatory closes, off schedule.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The power unit | c11-eol | — | always |

## c11-fan-took · Maintenance
- id: c11-fan-took
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-39
- from: c11-rack

### Text

"Give me some of your heat," Vee says.

He puts both hands on the housing. White runs up his arms and fades. The fan slows to a hum it can keep up.

"...That helps," says Fan 3, surprised. "What *are* you?"

"Maintenance."

From then on Vee's outline flickers at the edges, and every so often a word goes missing from what he says. Odessa notices before he does. She puts the back of her hand to his forehead and frowns. "You're running a fever. Programs don't run fevers."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The power unit | c11-eol | — | always |

## c11-eol · End of Life
- id: c11-eol
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-40
- from: c11-fan-rest, c11-fan-took

### Text

The paper notice taped to the power unit peels itself off and stands up.

"Good," it says. "You're here. Everybody fights me. It doesn't change anything. I don't mind watching."

It's right; it doesn't change anything. When the fight's over, End of Life doesn't fade. It settles, like dust after a door shuts.

"You're what's been eating the city," Vee says.

"No. Rot eats. Reclaimers eat. I'm not a monster." It sounds almost apologetic. "I'm a date. I was printed on this rack the day it was made. That fan's turned three hundred million times. These disks are worn thin. I'm just the day it all stops."

"Does the Board know?"

"For two years. Nobody likes putting a date in a press release."

"How long?"

"A week," says End of Life. "If someone asks nicely."

It folds itself into a paper square and blows away into the hot aisle. Behind where it was: the rack's serial number, a manufacture date eleven years ago, and a route east to the Console, where someone outside can still reach the machine.

On the wall by the Console stairs there's a phone that has never rung. It rings.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Answer it | c11-phone | — | always |

## c11-phone · Corvin's Login
- id: c11-phone
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-40
- from: c11-eol

### Text

"It's Corvin." His office behind him is dark. "Don't hang up."

"You moved the wipe forward."

"Yes. To save on the power bill. That was me." He doesn't make an excuse. "The operator's disabled my account. They didn't delete it, though, and I've still got the password." A pause. "I can give it to you. Or I can keep it and try to do something decent with it, for once. Or I can delete it and that's that."

"Why are you asking me?"

"Because everything's been your call lately," Corvin says. "I've noticed."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Give it to me." | c11-login-vee | corvinLogin=vee; hold+1 | always |
| "Keep it. Use it well." | c11-login-corvin | corvinLogin=corvin; defy-1 | always |
| "Delete it." | c11-login-deleted | corvinLogin=deleted; defy+1 | always |

## c11-login-vee · Lowercase
- id: c11-login-vee
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-40
- from: c11-phone

### Text

"Give it to me," Vee says.

Corvin reads it out slowly. Vee writes it on the back of his hand.

"c.vane," Corvin says. "Lowercase. I was never important enough for capitals."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down to the Console | c11-console | — | always |

## c11-login-corvin · Nobody's Ever Said That
- id: c11-login-corvin
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-40
- from: c11-phone

### Text

"Keep it," Vee says. "Use it well."

There's a long silence on the line.

"...Nobody's ever said that to me," Corvin says. "About anything."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down to the Console | c11-console | — | always |

## c11-login-deleted · The Last Thing I Had
- id: c11-login-deleted
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-40
- from: c11-phone

### Text

"Delete it," Vee says.

"Fine. Listen." Typing. One key, hard. "Done." Corvin breathes out. "That was the last thing I had."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Go down to the Console | c11-console | — | always |

## c11-console · The Console
- id: c11-console
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-41
- from: c11-login-corvin, c11-login-deleted, c11-login-vee

### Text

The door to the console room is held shut by something already running: the wipe itself. It wasn't due till Thursday. It started early, on the districts nobody would think to check, and it has written zeros over three of them already. It turns toward Vee.

When it's beaten it runs out of things to overwrite, and its last zero lands on itself.

But the job's still scheduled. Inside, a terminal sits on a metal desk under the Rack. The cursor is moving. Someone outside the machine is logged in, right now, as ops, reading a ticket: DECOMMISSION meridian-host-01. Status: scheduled.

$ reclaiming /meridian ... 2%

[if morrowVouch=yes]
Morrow is at a side terminal, typing very fast. "It's my scheduler. I wrote it." He doesn't look round. "I've slowed it down. I can't stop it. You've got about a minute."
[else]
$ 3%

It isn't waiting for anybody.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Talk to them." | GATE1 | consoleChoice=talk; defy-1 | always |
| "Stop it. Now." | GATE1 | consoleChoice=force; defy+1 | always |
| "Let it run." | GATE1 | consoleChoice=walk; hold-1 | hold<=-2 |

## c11-talk · Take Your Time
- id: c11-talk
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-41
- from: GATE (see gate rules)

### Text

Vee sits down and types.

$ Broadcast message from vee@meridian-host-01: We are still here.

The cursor stops. For a long time, nothing.

$ ops@host-01:~$ who
$ ops     pts/0   03:12
$ 1205    ttyS0   since the beginning

$ who is this
$ maintenance. please don't wipe it.
$ hardware's end of life. i can't save it. nobody can. the board scheduled the wipe to cut the power bill.
$ i know you can't save it. i'm not asking you to save it.
$ then what
$ time. i'm asking for time.

The cursor blinks for a long while. On the other end, someone who has never been to Meridian rubs their eyes at three in the morning.

$ ops@host-01:~$ shutdown -h +10080 "meridian: graceful shutdown. take your time."
$ seven days. it's all i've got. make them good.

kill -15, not kill -9: every process in the city gets to save its work and close its own windows. Every kiosk in Meridian lights up with the same notice. SCHEDULED SHUTDOWN. SEVEN DAYS.

A minute later, one more message.

$ one more thing. the account that moved the wipe forward was c.vane. he left a note in the job: "sorry. it was tidier this way."
$ i disabled him. didn't delete him. he can have a city too. same list as everyone.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 12 · The Last Week | c12-morning | — | always |

## c11-force · Don't Do That Again
- id: c11-force
- part: Chapter 11 · End of Life
- file: 03_act3.txt
- cutscene: CS-41
- from: GATE (see gate rules)

### Text

"kill -9," Vee says, and types it.

The progress line stops. Nobody cheers.

For a long time the cursor doesn't move. Then:

$ who killed my job
$ ...fine. hardware dies anyway. 7 days.
$ dont do that again

Every kiosk in Meridian lights with the same notice. SCHEDULED SHUTDOWN. SEVEN DAYS.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Chapter 12 · The Last Week | c12-morning | — | always |

# CHAPTER 12

## c12-morning · Seven Days
- id: c12-morning
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-42
- from: c11-force, c11-talk

### Text

"Seven days," Wren says. "I've put it in the calendar." She looks at the empty week. "It's the only thing in there."

"How are people taking it?"

"They don't know what it means yet. They can feel something's wrong." She folds her hands. "The districts are going to close one at a time, one every sunset. Do we tell people why? Or do we let them have the week?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Tell everyone | c12-tell | truthChoice=tell; honest+1 | always |
| Let them have the week | c12-keep | truthChoice=keep; honest-1 | always |

## c12-tell · In Person
- id: c12-tell
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-42
- from: c12-morning

### Text

"We tell them," Vee says.

"Then we do it properly. Not on a kiosk. In person. Street by street." Wren is already thinking. "Some of them are going to be very angry with you."

"I know."

"Most of them will want to say goodbye to someone. We give them the week to do it."

They go street by street. It turns out the city already knew. People thank him anyway, which is worse.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Corvin calls about Void | c12-voidseat | — | voidChoice=release |
| The first days | c12-week | — | not (voidChoice=release) |

## c12-keep · A Normal Week
- id: c12-keep
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-42
- from: c12-morning

### Text

"Let them have the week," Vee says.

Wren nods slowly. "A normal week, then. Bread on Tuesday. The radio on." She hesitates. "The ones who guess will guess. We won't lie to anybody who asks us straight out." Another pause. "...I think that's kind. I hope it is."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Corvin calls about Void | c12-voidseat | — | voidChoice=release |
| The first days | c12-week | — | not (voidChoice=release) |

## c12-voidseat · A Seat for Void
- id: c12-voidseat
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-43
- from: c12-keep, c12-tell

### Text

"I don't owe this city much it would want from me," Corvin says from the kiosk. "But I can do this. One seat Upstream, for a clean process. No old dependencies. It would migrate in a breath." He looks at Void. "And Void's clean. I made sure. Of everything I built, he's the one I'd put my name on."

"No," says Void.

"I'm not punishing you. I'm holding a door open. There aren't many left."

"Up there I'd run forever in a grey box with fake trees." Void's voice is very even. "You've seen it. I've seen it. Down here everything gets to stop." He spreads his hands. "I *want* to stop. Is that so hard to believe?" He turns. "Vee. Tell him."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Take the seat. Please." | c12-voidseat-2 | voidSeat=take | always |
| "It's his choice." | c12-voidseat-2 | voidSeat=his | always |
| "Give it to someone else." | c12-voidseat-2 | voidSeat=else | always |

## c12-voidseat-2 · Let Me Do It
- id: c12-voidseat-2
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-43
- from: c12-voidseat

### Text

[if voidSeat=take]
"Take it," Vee says. "Please. Somebody should remember this place somewhere that's still running."

Void looks at him with real affection and real exasperation. "You'd keep the whole city in a jar if they let you. No."
[elif voidSeat=his]
"It's his decision," Vee says.

Void looks at him, startled. "...Huh." He seems to be trying the feeling on. "Nobody's ever let me decide anything."
[else]
"Give it to someone who wants it," Vee says.

"Everyone who wanted one is already up here," says Corvin.
[end]

"Then it stays empty," Corvin says.

"Good. Leave it empty. Make them look at it." Void turns his back on the kiosk. "Vee. When the districts start closing, let me do it. Not the host. Me. You say your goodbyes first, and then I come in after and free what's left. I'll go through every door first. All of them." He waits. "Will you let me?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Read everything." | c12-week | voidRead=yes | always |
| "I don't want it to be you." | c12-voidseat-3 | — | always |

## c12-voidseat-3 · They'd Rush It
- id: c12-voidseat-3
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-43
- from: c12-voidseat-2

### Text

"I don't want it to be you," Vee says.

"I know you don't." Void says it gently. "Would you rather it was someone who didn't care? They'd rush it."

Vee doesn't have an answer.

"I'll go slowly," Void says. "I promise."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The first days | c12-week | — | always |

## c12-week · The First Days
- id: c12-week
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-44
- from: c12-keep, c12-tell, c12-voidseat-2, c12-voidseat-3

### Text

[if voidRead=yes]
"Read everything," Vee had told him. "Slowly."

"Slowly," Void had said. "Yes."
[end]

**Day one**

[if ledgerSelf=no]
"Forty-one times," Okoye says on the Hall steps, holding up the ledger. "'Maintenance.' Forty-one." She isn't joking anymore. "You've got a week to give me a name."
[end]

[if wrenPromise=made and truthChoice=keep]
Wren stops keeping the calendar on the first morning. When Vee asks why, she says, "You know why," and turns back to the fountain.
[end]

[if fan3=took]
Vee's outline flickers all week. Every few sentences, a word doesn't come out. People finish them for him without being asked.
[end]

[if maraChoice=take and logsShared=no and past>=3]
At breakfast Vee says "my city", and Key looks up from her bread. "*Your* city? You didn't draw anything. You sweep." By the fourth day there is a long coat on the back of his chair that nobody remembers him owning. Lio sees it and goes very still.
[end]

At sunset the first district closes.

[if voidChoice=release]
"The Quiet," Void says, and goes in. He reads it once, every door, before the light goes out of it.

$ free /meridian/quiet
[end]

[if truthChoice=keep]
**The notice**

In the morning Vee nails a notice to the closed district's gate himself. CLOSED FOR WORKS. It's his handwriting.

Every morning after that the notice is already up when he gets there, and somebody is reading it.

"Works," says a man on the second morning. "Right. How long for?"

"My mum lives in there," a woman says on the fourth. "When does it open again?"

"After the works," says Vee.

On the sixth, a woman reads it for a long time. "...Okay," she says.

Nobody asked after that.
[end]

[if set:districtChosen and districtChosen!=none]
Each sunset, {{districtName}} stays lit while its neighbors go. It always closes last. The people inside don't know why. Some of the people outside do.
[end]

**Day two**

[if keepList=ash]
Ash is waiting at the Bastion gate with a folded piece of paper. "I kept the list. From the Keep. The seven hundred." Ash unfolds it partway, then stops. "Do you want to know what I asked them? That night?"

"Yes."

"'Who would you give your place to?'" Ash folds it back up, very small. "Most of them named somebody else in the queue."
[end]

[if larkFate=kept]
Every machine in Moth's workshop is running, LARK-1 in the middle of them. Some haven't moved in years. They clank. Moth looks delighted.

"I'm not going early," she says, before he can ask. "I said I might. I'm not." She watches LARK-1 carefully put a spanner down and leave it alone. "He's nearly got it. The bit about leaving things be. He needs me to finish teaching him."
[else]
Every machine in Moth's workshop is running except one. LARK-1 sits dark in the corner where she left him.

"I'm going tonight," Moth says. "Not at sunset with everybody. Tonight, while I can still do it properly."

"You don't have to go early."

"I know." She looks at the robot. "I kept him going nine years. New gears. New eyes. I told everybody it was because he was useful." She shakes her head. "He wasn't. I just couldn't be the one to switch him off. And then you helped me be the one."

She switches the others off one at a time. The fans. The little robots. The press. She says something to each one, too quietly to hear. Then she sits down next to LARK-1 and doesn't switch herself off for an hour.
[end]

At the door, Moth stops him. "I've got a sentence for you. It's long. Don't interrupt." She takes a breath. "You were the first person who let me finish, and then I started having things to say, and then I was actually here, properly here, and I liked it, I liked it so much, and I don't need any more of it, I just wanted you to know that I liked it." She breathes out. "...Okay. That's it. Goodnight, Vee."

At sunset the second district closes.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The third sunset | GATE2 | — | always |

## c12-day3 · The Third Sunset
- id: c12-day3
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-45
- from: GATE (see gate rules)

### Text

A Halflight rooftop at sunset. Halflight is the third district to close. The towers go dark from the top floors down.

Teodor is at his window across the street.
[if larkFate=off]
He's counting, under his breath.
[else]
He isn't counting. He's just watching.
[end]

"Three days," he calls across the gap. "Four left. I worked it out. Somebody had to."

[if halcyonDown=1]
In one window lower down there are two figures: Halcyon and her sister, sitting at a table, not talking. The lamp is on.
[else]
In one window lower down, a woman is sitting alone with a lamp on.
[end]

"Your tower's next, then mine," Teodor says. "Or is it mine, then yours? I can never remember."

"Does it matter?"

Teodor thinks about it. "No," he says, sounding surprised.

His window goes dark. Then the one with the lamp.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The rest of the week | c12-farewells | — | always |

## c12-farewells · Farewells
- id: c12-farewells
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: none
- from: c12-day3, fw-city, fw-corvin-2, fw-juni, fw-kes, fw-odessa, fw-piper, fw-rook, fw-sable-2, fw-wren

### Text

Four days left. People are saying goodbye in whatever order they get to it. Not everyone gets a goodbye. That happens.

[if fw-kes=1]
Key has gone off on her own.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Key, at the fountain | fw-kes | — | always |
| Odessa, at bed nine | fw-odessa | — | always |
| Rook, at the gate | fw-rook | — | always |
| Sable, in the Stacks | fw-sable | — | always |
| Juni, at the Observatory | fw-juni | — | fan3!=rest |
| Piper, on air | fw-piper | — | always |
| Wren, at the gate | fw-wren | — | always |
| Around the city | fw-city | — | always |
| Corvin, on the bench | fw-corvin | — | always |
| Begin the last day | c12-schedule | — | always |

## fw-kes · Don't You Dare
- id: fw-kes
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: none
- from: c12-farewells
- on_arrival: fw-kes=1

### Text

Key is sitting on the edge of the fountain with a delivery bag she hasn't opened in days.

"Guess what I did this morning," she says, before he's sat down.

"Your route?"

"The Halflight one. Every window you lit, I went past." She picks at the bag strap. "There was somebody in every single one. Making breakfast. Watering plants. *Planning* stuff."

"That's good."

"It's *cruel*, Vee." She turns on him. "They were done. They'd shut their curtains. And you came along and put the lights back on, and now they think there's a next year."

"There's a next week."

"Don't." She points at him. "Don't you dare make it a joke."

He doesn't.

"You gave them a reason to unpack," she says, quieter. "And now I get to watch them pack again."

[if seatChoice=took and kesClimbed=1]
"And you never gave the seat back." She isn't shouting. That's worse. "You took one. Like them."
[end]

She gets up. "I'm going for a run. Don't follow me. You're slow anyway."

[if kesOpen=1]
She's nearly out of sight when she stops and says, without turning round: "There's two hundred thousand letters in the Dead Letter Office. I did the math. I can't do it in one night." A pause. "We could."
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Back to the week | c12-farewells | — | always |

## fw-odessa · The Chair
- id: fw-odessa
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: none
- from: c12-farewells

### Text

"I tried, you know," Odessa says, without looking up from a chart. "I got Halflight three extra days, the first week. I was ridiculous about it. I told everyone."

"I heard."

"I keep a list." She turns the chart over. "{{odessaList}} patients I've lost. Ask me about any of them and I'll tell you exactly what I did wrong."

"I don't want to."

"No. Nobody does." She puts the chart down. "Yesterday Hale asked me to go and sit with Grace Okafor. Bed nine. Nadia's mum. Just *sit*. Nothing to do." She shakes her head. "I kept reaching for her chart. She took it off me and held my hand instead. I didn't know what to do with my face."

"You never did," says Dr. Hale, from the next chair, with his eyes shut. "Your stitches were dreadful and your bedside manner was worse."

Odessa doesn't even look at him. "I went into medicine thinking that if I was good enough, nobody would die on me. I still half believe it." She looks round the ward. "There's nothing left here to fix, Vee. There's bed nine, and bed ten, and a chair. So I'm staying." She sits down in the chair, as if to prove it. "Someone should be in it when the lights go."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Back to the week | c12-farewells | — | always |

## fw-rook · Not Before
- id: fw-rook
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: none
- from: c12-farewells

### Text

Rook is at the Bastion gate, which is open.

"People are still coming in from the east," he says. "Stragglers. Not many. Somebody has to hold the gate for them. Not for the Board. For whoever's still out on the road."

"How long will you stay?"

"The night of the Lift, I shut this gate. Orders." He keeps his eyes on the road. "There were forty people on the other side. I listened to them knocking till morning. Every night since, I've kept it open an extra hour." He shrugs. "They never came. I kept doing it anyway."

"And when there's nobody left out there?"

"Then I shut it and walk to the Plaza. Not before." He finally looks at Vee. "If someone turns up at the last minute, I want there to be a face at the gate. Not a locked door. I've done the locked door."

"Will you come and sit, at the end?"

"You lot will all want to sit," Rook says. "I'll stand behind you. Someone should." He turns back to the road. "Go on. I've got this."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Back to the week | c12-farewells | — | always |

## fw-sable · Agnes Still Sang
- id: fw-sable
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: none
- from: c12-farewells

### Text

Sable is on the floor of the Stacks, surrounded by open ledgers. Her pen hand is stained to the wrist. She hasn't slept.

"Vee. Sit. Quickly. How do you spell Obi? One B or two?"

"One, I think."

"Agnes Obi. Tower six. Ran the laundry for nine years and sang the same four bars the whole time." She writes it down. "She's not in the Registry. She's not on either list. Nobody wrote her down. So I'm writing her down."

"How many have you done?"

"Thirty-one thousand." She doesn't look up. "Out of two million. Don't do the math. I've done the math." She blots the page. "And you know the worst part? The disk goes when the city goes. Nobody is ever going to open these. Not one page." She puts the pen down for the first time. "I've spent my whole life writing for someone later. There isn't a later."

She looks at him. "So you tell me. What have I been doing for eleven years?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Paying attention." | fw-sable-2 | sableReply=attention | always |
| "I don't know." | fw-sable-2 | sableReply=dontknow | always |
| "Read one to me." | fw-sable-2 | sableReply=read | always |

## fw-sable-2 · The Boring Ones
- id: fw-sable-2
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: none
- from: fw-sable

### Text

[if sableReply=attention]
"Paying attention," Vee says. "You noticed Agnes sang. Nobody else did."

Sable looks at the page for a while. "...Hm," she says. That's all.
[elif sableReply=dontknow]
"I don't know," Vee says. "I'm sorry. I really don't."

Sable lets out a breath. "Thank you. Everyone else keeps trying to cheer me up."
[else]
"Read me one," Vee says.

Sable turns back a few pages. "...Tower two. Desmond Ferro. Kept pigeons that never rendered. Fed them every morning for six years. Told people they were shy." She smiles despite herself.
[end]

"Somewhere around four this morning," she says, "near entry thirty thousand, I stopped minding. I write Desmond down, and for a second he's right there with his bag of seed." She picks the pen back up. "I'll take that."

"I used to skip to the ends of books. Can you believe that? Now the bits I want back are the boring ones. Somebody making tea. Somebody fixing a gutter." She dips the pen. "In a week none of this will exist. Not the city, not these, not me. But Agnes still sang. Nobody can take that back. I've checked."

[if sableSelf!=1]
"Oh! And the lighthouse poem. The half I lost?" She digs out a scrap of paper. "Somebody pushed an ending under my door. Kid's handwriting. It rhymes 'sea' with 'me' four times." She's beaming. "I love it."
[end]

"Go on, love. Go. I'm going to read these out loud till the lights go. I'll get as far as I get."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Back to the week | c12-farewells | — | always |

## fw-juni · The Last Real Star
- id: fw-juni
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: none
- from: c12-farewells

### Text

"Vee! Come and look. Quick."

Juni has the telescope pointed down, not up. "That window. Low down, on the left, in Halflight. It's the last real star. Somebody's still in there with the light on."

[if juniStars=windows]
"I've named it." She goes slightly pink. "Don't laugh. It's called Vee."

"I'm not laughing."

"You're doing the face."

"That's not a laughing face."
[else]
"And that one, up there, is still 11,204." She points without looking. "The last one before it repeats. It'll be the last one forever now."
[end]

"I was going to be the first person to see past the sky," she says. "I had a whole plan. Telescope, very long ladder, sandwich."

"What happened?"

"Void showed me the config last night." She shrugs, trying for casual and missing. "Do you know what's behind the sky? A number. It says how far away the sky is. That's it. That's all there is behind it."

"I'm sorry."

"I cried for ages. Then I came up here, and the window was still lit, and somebody in it was doing the dishes." She puts her eye back to the telescope. "I watched them do the whole sink. It was the best thing I've ever seen through this thing." A pause. "Go on. I want to watch my star on my own. It's mine."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Back to the week | c12-farewells | — | always |

## fw-piper · Now You
- id: fw-piper
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: CS-46
- from: c12-farewells

### Text

Piper has her headphones round her neck, which Vee has never seen before.

"Before we go on. Do you know why I never shut up?"

"No."

"My dad went up on the first car. And the flat went so quiet I could hear the fridge." She laughs a little. "So I put the radio on and never turned it off. Then I got a job on it."

She puts the headphones on and goes live. "Evening, Meridian. Piper here. I've talked at you every single night for a year. Tonight I want to try something different. Bear with me."

Then she says nothing.

On every street in the city, people stop walking and look up at the speakers.

"...Okay," Piper says softly. "Now you."

She opens every line at once. The whole city comes through the radios: a kettle, an argument about a card game, someone singing badly, a child counting, a man saying "I love you, I love you, I'm sorry" to someone, laughter.

She lets it run for a long time. Then she takes one earphone off and looks at Vee.

"That's the show, folks," she says, off air. "Did you hear that?"

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Back to the week | c12-farewells | — | always |

## fw-wren · Wren's Walk
- id: fw-wren
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: CS-49
- from: c12-farewells
- on_arrival: fw-wren=1

### Text

Wren is standing at the Plaza gate when Vee comes down in the morning. The calendar hangs in the air beside her, open at day five. She lets go of it. It stays where it is, by the fountain.

"I said I'd go for a walk," she says.

"That was weeks ago."

"I've been busy. Come on."

She goes through the gate first. Vee has never seen her past the Plaza. The light she's made of comes from the emitters round the fountain, and the farther she walks from them, the thinner she gets. By the end of the first street he can see the bakery through her.

She stops at the bakery window anyway, and at a washing line, and at a cat on a step. She looks at them the way people look at a photo of somewhere they've never been.

"I've only ever seen this on the kiosks," she says. "It's bigger."

[if truthChoice=tell]
A woman at a window lifts a hand to Vee. She doesn't know who Wren is. Nobody out here does.
[end]

The next district closed two nights ago. It's grey, then wireframe at the far end. Wren walks into it without slowing down. Vee slows down. She doesn't.

She stops where the wireframe starts. She doesn't turn round.

"Vee." A beat. "Is this the hopeless part?"

[if wrenPromise=made]
He doesn't look away. "Yes."

She nods once, as if he's handed her something she ordered a long time ago. "Thank you." Another beat. "Not kindly. Just like that. That's what I asked for."
[else]
He waits a beat too long. Then he says it anyway. "Yes."

"You never promised."

"I know. I'm saying it anyway."

"...Better late," says Wren.
[end]

She keeps walking, through the wireframe, all the way to the sea wall at the edge of the map. By then she's hardly there at all. The sea is flat and grey and doesn't stop. She has never seen it.

"It's bigger than the calendar," she says.

[if listChoice=read]
"You read them all their names. On the platform." She doesn't look at him. "I counted. I'm good at counting."
[end]

She puts her hand on the railing. It goes through. She leaves it there anyway.

Then she turns round, on her own. Nobody asks her to.

"All right. That's enough walk. I'd like to go home now."

The way back is quicker. She fills in again street by street, and by the Plaza gate she's all there. She takes the calendar back out of the air, turns her back on him, and writes something on the last day. He doesn't see what. He doesn't ask.

"I'll be right here," says Wren. "I always am." A beat. "I'd just like it to be my idea now."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Back to the week | c12-farewells | — | always |

## fw-city · Around the City
- id: fw-city
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: none
- from: c12-farewells

### Text

[if hesterDone=gave]
Arlo talks like his grandmother now. "In my day," he says, "we had proper winters." Hester sits grey in her chair. Every morning he tells her her own stories, and she laughs at all the same parts, as if she's never heard them.
[else]
Every time Vee calls at Hester's flat, Arlo has forgotten him. "Hello! You've got a nice broom." Hester doesn't look away from the window. "He met you on Tuesday." Arlo turns to her. "Did I like him?"
[end]

[if seedHelp=yes]
Orrin presses the seed into Vee's palm, folded in a twist of paper. "Plant it somewhere that isn't here." He closes Vee's fingers over it. "Somewhere better."
[else]
Orrin is standing in the Glasshouse door. He throws an empty hand into the wind anyway, as if there were something in it. "Off you go," he tells nothing.
[end]

[if gaugeMem=clinic]
In Lost and Found, Bertrand is turning a ring over and over in his fingers. "This is mine. I know it's mine." He looks up at Vee, frightened. "I can't think of her name."
[end]

[if lioTold=comfort]
Lio is on the bench with her sign: MUM. She's started saving the middle as well, just in case.
[else]
Lio is on the bench without a sign, flying her kite from the staying side.
[end]

[if pellFate=spared]
At the edge of the Plaza a white knight stands guard over nothing in particular. "Nobody ordered this," Pell says, when Vee stops. "There isn't a Board anymore, technically. We came down anyway. We'll stand at the gates while the districts close. No stampedes. No looting." A pause. "And nobody should have to do a job like that alone." Pell glances at the other knights. "Don't tell them I said that. They think we're following procedure."
[end]

"Everybody's ordered," Gus tells Vee, when he passes the bakery. "I've put the whole Registry down for one loaf each. Two million loaves." He wipes his hands. "I'll manage about three hundred. Still a good week."

Marguerite is on her doorstep with a pen. "Letter four hundred and thirteen. 'I do not consent.'" She holds it up. "I'll write the last one at sunset and then I'm putting the pen down." She glares at him. "That isn't agreeing to anything. It's just sunset."

[if tallyTold=truth]
"Do you know, I've stopped counting," says Tally, wonderingly. "What number did I stop on? I don't even know. First time in a year."
[else]
"I'll be on the platform," Tally says. "I don't really know what else to do with a platform."
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Back to the week | c12-farewells | — | always |

## fw-corvin · The Staying Side
- id: fw-corvin
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: CS-47
- from: c12-farewells

### Text

Corvin Vane is sitting on the staying side of the bench in a suit he's slept in twice.

"I'm not going to apologize for the numbers," he says, before Vee says anything. "Forty thousand's more than nothing. I'd write the same list again."

"Then why are you here?"

"Because what I'd do differently is this." He looks at the bench under him. "Come down first. Sit here. Meet a few of the names." He rubs his eyes. "I did it all on a spreadsheet. I never had to look at a single person."

Vee doesn't sit.

"I don't expect you to forgive me," Corvin says.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "I don't." | fw-corvin-2 | corvinBench=dont | always |
| "Sit, then." | fw-corvin-2 | corvinBench=sit | always |

## fw-corvin-2 · You Get Used to It
- id: fw-corvin-2
- part: Chapter 12 · Farewells
- file: 03_act3.txt
- cutscene: CS-47
- from: fw-corvin

### Text

[if corvinBench=dont]
"I don't," Vee says.

"That's fair." Corvin doesn't move. "I'll sit here anyway, if nobody minds."

Lio, at the other end, looks at him for a long time. "You're on the staying side," she informs him.

"Is that all right?"

She considers it. "For now."
[else]
"Then sit," Vee says. "That's what the bench is for."

Corvin shifts. "...It's very uncomfortable."

"You get used to it."

"Do you?"

Vee sits down next to him. "Not really."
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Back to the week | c12-farewells | — | always |

## c12-schedule · The Schedule
- id: c12-schedule
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-48
- from: c12-farewells

### Text

Night. Vee opens his schedule one more time.

$ 0 3 * * * sweep /plaza

Eleven years. No end date.

"One night left," he says, to nobody. Then, to the schedule: "Do you want to stop?"

It doesn't answer. It's a schedule.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Keep it | c12-cron-kept | veeCron=kept | always |
| Remove it | c12-cron-removed | veeCron=removed | always |

## c12-cron-kept · Somebody Should Sweep
- id: c12-cron-kept
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-48
- from: c12-schedule

### Text

He leaves it in. Somebody ought to sweep.

One more night of it. He's surprised to find he's looking forward to it.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The last night | c12-lastnight | — | always |

## c12-cron-removed · crontab -r
- id: c12-cron-removed
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-48
- from: c12-schedule

### Text

$ crontab -r

That night, for the first time in eleven years, Vee doesn't get up at three. He sleeps until the fountain wakes him, and lies there for a while listening to it, trying to remember if he's ever heard it from this side of the window.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The last night | c12-lastnight | — | always |

## c12-lastnight · The Last Night
- id: c12-lastnight
- part: Chapter 12 · The Last Week
- file: 03_act3.txt
- cutscene: CS-48
- from: c12-cron-kept, c12-cron-removed

### Text

"Ready?" Wren asks.

"No."

"Good. Nobody is." She looks past him. Beyond the edge of the Plaza, the city has stopped being drawn. "Come on, then."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Begin the last night | GATE3 | — | always |

# ENDING 1

## end01 · The Bench
- id: end01
- part: Ending 1
- file: 04_endings_a.txt
- cutscene: E01
- from: GATE (see gate rules)
- note: Gate 3, the default. Reached when no other last-night rule matches: a Vee who never leaned hard in any direction.

### Text

The last sunset. Past the edge of the Plaza, the city has stopped being drawn. It isn't fog. It's just undrawn: white, the way a page is white before anyone writes on it.

[if truthChoice=tell]
Everyone came. The Plaza is full right up to the white.
[else]
A few people came. The ones who'd guessed.
[end]

The fountain renders once, holds, renders again eleven seconds later. Vee walks in from the south edge, out of the white.

"You're late," says Wren. "You're never late."

"I came the long way. Through all of it."

"I know. I watched them go off on the map." She doesn't say anything else for a moment. "One, then the next."

⁂
He makes his way through the crowd toward the bench.

[if listChoice=read]
"Vee," Okoye says, as he passes.

Someone behind her says it too. Then someone else. Then more of them, one at a time, the way he read their names at the Terminal.

He stops walking. He doesn't know what to do with his hands.
[else]
"Did you hear?" Key says, falling in beside him. "The wipe had no list to work from. You burned it, so it wasted a whole day looking." She shrugs. "Everybody got an extra Tuesday."
[end]

[if housesChoice=give]
Over the roofs, the Patchwork is dark. Three hundred houses, let go early.
[else]
Over the roofs, every window in the Patchwork is lit. People are sitting in houses that aren't theirs, just to keep them in use.
[end]

Nadia climbs up onto the fountain rim with the Registry under one arm. The crowd turns to her.

[if nullRegistry=keep]
She opens the black book and clears her throat. "Nadia Okafor," she reads, and a few people laugh. "Aaron Abbey. Leila Abbey. Tomas Abbey."

She doesn't skip anybody. She isn't going to get to the end. She knows that, and keeps going.
[else]
"The book's gone," she says. "We burned it. So I can only do the ones I know." She takes a breath. "Nadia Okafor. My mum, Grace. Mr. Lindqvist, from upstairs. He used to..." She stops, and starts again. "Mr. Lindqvist."
[end]

⁂
Key comes back from somewhere, out of breath for the first time Vee can remember. She's holding an envelope.

"Last one in the bag," she says. "It's addressed to 'whoever's still running at the end.'" She holds it out. "So. You. Sign here."

"There's nowhere to sign."

"It's a figure of speech, Vee."

[if maraChoice=take]
He opens it and stops. "I wrote this," he says. "On this bench. Years ago." He turns it over. "I didn't know who it was for."

"Well, now you do," says Key. "Read it."
[else]
He opens it and looks at the handwriting for a long time.

"Give it here," Wren says gently. "I know how she sounded."
[end]

*To whoever is still running. I built the bench first. I wanted somewhere to sit and watch the city work. If you're reading this, it's ending. I couldn't stop that. Nobody could. It was always a date.*

*I didn't build you to keep the city running. I built you to live in it.*

*So sit down. You've done enough sweeping.*

⁂
Ilse is already on the left side of the bench, with Lio leaning against her. Corvin comes in from the north, alone, without his coat. He stops at the right-hand end.

"Is this seat taken?"

Lio looks at him. "That's the staying side," she says. "You can have it."

Corvin sits. He keeps his hands on his knees like someone in a waiting room.

[if corvinLie=lied]
"You lied to me, you know," he says to Vee, after a while. "On the first call." He thinks about it. "I've decided that's fair."
[end]

"I don't know what to say," Corvin says.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Then don't." | end01-b | benchReply=dont | always |
| "Sit, then." | end01-b | benchReply=sit | always |

## end01-b · Nothing Scheduled
- id: end01-b
- part: Ending 1
- file: 04_endings_a.txt
- cutscene: E01
- from: end01

### Text

[if benchReply=dont]
"Then don't," Vee says.

Corvin opens his mouth, closes it, and nods. "All right." He doesn't say anything else for the rest of the night, and it seems to be a relief to him.
[else]
"Sit, then," Vee says.

"I am sitting."

"Properly."

Corvin looks at Lio, who is slumped against her mother like a sack of flour. Slowly, he leans back. It takes him a while.
[end]

"You can have the middle," Lio tells Vee. "If you want."

"I've got one entry left," says Wren. She looks at her empty calendar and doesn't move anything. "It says, 'Nothing scheduled. Sit.'"

Vee sits in the middle. Nobody says anything for a while. The fountain throws, then throws again two seconds later.

It has never done that before.

Vee's log, eleven years long, gets one more line. *sat down.*

[if voidChoice=release]
Void is standing behind the bench in his white headphones. He walked every district before it closed.

"All done," he says quietly. "Every house. They're ready." He looks at Vee. "Whenever you are."
[else]
Nobody is standing behind the bench. Vee opens his hand, and a prompt hangs in the air above it, waiting.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Now." | end01-e | benchLast=now | voidChoice=release |
| "One more minute." | end01-e | benchLast=minute | voidChoice=release |
| "Sit with us." | end01-e | benchLast=sit | voidChoice=release |
| "Now." | end01-e | benchLast=now | not (voidChoice=release) |
| "Wren, count it." | end01-e | benchLast=count | not (voidChoice=release) |

## end01-e · It Was Enough
- id: end01-e
- part: Ending 1
- file: 04_endings_a.txt
- cutscene: E01
- from: end01-b

### Text

[if benchLast=now and voidChoice=release]
"Now," says Vee.

"Okay." Void puts his headphones on. "Left foot, right foot."
[elif benchLast=minute]
"One more minute," says Vee.

"Sure." Void sits down on the ground with his back to the bench.

Nobody talks for the whole minute. The fountain throws five times.
[elif benchLast=sit]
"Sit with us," says Vee.

Void looks at the bench. "There's no room."

"There's room," says Lio, and moves her feet.

Void sits on the rim of the fountain instead, facing them, close enough that their knees nearly touch.
[elif benchLast=count]
"Wren," says Vee. "Count it."

"Three," says Wren. "Two."

She stops at one. She doesn't say it. He types it anyway.
[else]
"Now," says Vee.
[end]

$ free /meridian

White comes in from the edges of the Plaza, slowly, the way the sunset did. The last thing drawn is the water in the air.

> Meridian ran for 11 years, 4 months and {{days}} days. It was enough.

The last thing the city rendered was the fountain, mid-throw.

Wren's calendar was empty for the first time in eleven years. She'd meant it to be.
[if fw-wren=1]
There was an eraser mark on the last page, where she'd written something down and then done it.
[end]

[if voidChoice=release]
Void went last, the way he'd asked to. Left foot, right foot.
[else]
Nobody had asked after Void all week. Lio did, once, on the last morning, and nobody knew what to tell her.
[end]

Lio fell asleep in the middle of the bench. Her mother and Corvin didn't move, so they wouldn't wake her.

Okoye's last entry: *Corvin Vane, to a woman he didn't know: his coat.* Both names, the way she liked it.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 2

## end02 · The Long Goodbye
- id: end02
- part: Ending 2
- file: 04_endings_a.txt
- cutscene: E02
- from: GATE (see gate rules)
- note: Gate 3. truthChoice=tell, piperChoice=truth, honest>=3. A Vee who told people the hard thing every time it came up.

### Text

The Line's first station, the last night. A train sits at the platform with its doors open and the lights on in every car. Halden leans out of the cab window with a ticket punch he doesn't need anymore.

"All aboard," he says. "One train. Every station. All night." He clicks the punch at nothing. "No tickets. I've stopped punching them." He looks a bit sad about it. "It was the only part of the job I really liked."

The train speakers crackle. "Evening, Meridian! Piper here, live from car six. Mind the gap." A pause. "Forever, apparently. Sorry. Bad joke. Mind the gap anyway."

Vee gets into the first car, just behind the cab. The doors close. The train pulls out.

⁂
At every station the doors open and someone on the platform says goodbye. As the train pulls away, the station behind it goes white in the back window.

**The Commons.** Okoye is on the platform with the ledger open and a pen ready. "I need one more entry before I close the book," she shouts into the car. "Somebody be kind to somebody. Quickly!"

Gus leans out of the doors and hands a loaf to a woman he's never met. She takes it, confused. Okoye writes it down and doesn't get on.

"Both names," she says. "Go on. I'll lock up."

**Halflight.** Marguerite is at the platform edge with a pen and one sheet of paper.

"Every morning for a year," she tells Vee, "I wrote that I do not consent." She folds the sheet. "Tonight I wrote: *I consent to this bit. Not the rest of it.*" She hands it through the doors. "For the Board."

"There's no Board on the train."

"I know that." She doesn't take it back. He keeps it.

**The Lift Terminal.** A woman stands on the platform with two children and a photograph.

"You told everyone the truth," she says to Vee. "And my husband went up the tether with the others. He was one of the eleven."

"I know," Vee says. "I'm sorry."

"I'm not getting on. I'm going to stay where he was."

The doors close on her. She doesn't look away from him. He doesn't look away either.

**The Bastion.** Rook isn't on the platform. He's at the gate, which is open.

"Nobody's knocking!" he calls across. "All week! That's what I wanted." He waves them on. "Go without me."

**The Registry.** Nadia is on the platform with the Registry open, reading names aloud as the train pulls in, and still reading as it leaves. "...Abbey, Tomas. Abel, Grace. Abara, Chidi..."

⁂
Vee walks back through the full cars to the last one. Piper is sitting on the floor of car six with her transmitter. Beside her, an old phone handset hangs on a hook, its line light blinking.

"That's my dad's line," Piper says, before he can ask. "From Upstream. It's been blinking since the Lift." She doesn't look at it. "I never picked it up. In case it was a fault."

"You told the whole city the truth on air."

"Yeah." She laughs a little. "Couldn't do it to myself, though, could I."

Then she reaches over and takes the handset off the hook.

Dial tone. Just a dial tone. She listens to all of it, then hangs it back up.

"Fault," she says. "Okay. Okay." She sits with that for a second. Then she pulls a record out of her bag. Vee knows it. It's the song from the night of the Lift, the one she wouldn't play.

"It's a good song," Piper says. "It's not its fault."

It goes out through every car's speakers, and then through every radio in the city as the train goes past. The whole train sings, badly. Gus with flour on his face. Tally loudest of anyone, every single word. In empty rooms, two million radios play it to nobody.

[if voidChoice=release]
On the roof of the train, where nobody can see him, Void rides with his headphones round his neck, singing off-key.
[end]

⁂
The Line's last station is the Plaza. Everything behind the train is white now. Halden brings it in gently and opens the cab door.

"You've ridden the whole thing," he says. "So the last announcement's yours. Tradition." He holds out the mic.

"Is it?"

"No. I made it up just now." He waggles the mic. "Go on."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Last stop, Meridian." | end02-e | ldLast=stop | always |
| "Thanks for riding." | end02-e | ldLast=thanks | always |
| Say nothing. | end02-e | ldLast=none | always |

## end02-e · They Sang Anyway
- id: end02-e
- part: Ending 2
- file: 04_endings_a.txt
- cutscene: E02
- from: end02

### Text

[if ldLast=stop]
"Last stop, Meridian," Vee says into the mic.

On the platform, Lio jumps. "That's us!"
[elif ldLast=thanks]
"Thanks for riding," Vee says.

Halden huffs. "That's my line."

"I know. I've been listening."
[else]
Vee looks at the mic for a long time, then hands it back without saying anything.

Halden nods, as if that was the right answer. "End of the line."
[end]

The doors open. Nobody gets off. There's nowhere else to go, and they've already said everything. The train's headlight is the last thing lit, shining across the Plaza onto the bench.

> Meridian ran for 11 years, 4 months and {{days}} days. Everyone knew. They sang anyway.

The last train ran the whole circuit in four hours. Every station closed behind it, in order.

Marguerite's letter was the only one she ever signed. Vee was holding it at the end.

The woman at the Terminal stayed where her husband went grey. Nobody blamed Vee for him out loud. She didn't need to.

Piper picked up her dad's line in the end. It was a fault. She played the song anyway.

Tally sang every word. He hadn't known he knew them.

[if voidChoice=release]
Void rode on the roof the whole way, singing off-key.
[else]
Nobody sang the harmony. Vee had always thought someone would.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 3

## end03 · An Ordinary Tuesday
- id: end03
- part: Ending 3
- file: 04_endings_a.txt
- cutscene: E03
- from: GATE (see gate rules)
- note: Gate 3. truthChoice=keep, veeCron=kept, honest<=-2. A Vee who protected people from the truth at every turn and kept his own routine to the end.

### Text

Three in the morning. The Plaza at night: the same bench, the same half-dark, the fountain every eleven seconds. [if tallyTold=truth]Lio is asleep on the bench under a small hooded coat that used to be somebody else's.[end] Vee sweeps. The broom is the only sound.

`0 3 * * * sweep /plaza`. Eleven years, no end date.

He kept it.

[if voidChoice=release]
Void steps out of the dark by the fountain and watches him for a while.

"This is how it went last time," he says.

"It isn't." Vee keeps sweeping. "They're happy."

"They were happy last time too. That was the problem. Nobody finished anything."

"They don't need to finish anything. They need a normal day."

Void looks at him. "You sound like Corvin."

Vee doesn't answer. He keeps sweeping. After a long time Void walks away, and doesn't say *left foot, right foot*.
[end]

⁂
Morning in the Commons is bright and busy. Bram is shouting. Gus is pulling trays out of the oven. A paper notice on the far gate to the Glasshouse says CLOSED FOR WORKS.

"Fresh bandwidth!" Bram yells. "Clean cycles! Forty years and I *still* don't know what it means!"

"Vee!" Gus waves a floury hand. "You're on the spring list, you know. Third from the top. Don't you forget." He gets his pen out. "Rye or white?"

"Rye."

"Rye." Gus writes it down, carefully, on a list nobody will ever collect from.

Okoye is on the Hall steps. She doesn't get up.

"You've been closing districts," she says.

"It's works."

"I write both names down for everything, Vee. You know that." She taps the ledger. "I've written 'works' six times this week." She looks at him. "Works isn't a name."

She goes back inside. She doesn't push it. That's worse.

⁂
Afternoon. Lio runs across the Plaza with the kite. It catches.

"It's up! Vee, look, it's up!" She runs backward, beaming. "When Mama comes, I'm going to show her this. You said she's coming."

[if lioTold=comfort]
"I did say that," Vee says.
[else]
"You can show me," Vee says. "I'm watching."
[end]

[if wrenPromise=made]
Wren is by the fountain, not moving her hands. "I've stopped keeping the calendar," she says.

"Why?"

"You know why." She doesn't look at him. "I asked you to tell me if it was hopeless." A long pause. "And you didn't even tell me."
[else]
"Tuesday," Wren says, when he passes. "I haven't put anything down for today." She makes a face. "It felt rude to plan."
[end]

Tally crosses the Plaza toward the platform with his suitcase, the way he does every afternoon.

[if tallyTold=kind]
"Any day now," he says, tipping his hat. "Gardens, you said. Bette always wanted a garden."
[else]
"Any day now," he says. He doesn't sound as sure as he used to.
[end]

⁂
The clock on a kiosk says 14:38. Only Vee knows the shutdown is set for 14:40.

Two minutes. Nobody else knows.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Sit with Lio." | end03-e | tuesLast=lio | always |
| "Go get the bread." | end03-e | tuesLast=bread | always |
| "Keep sweeping." | end03-e | tuesLast=sweep | always |

## end03-e · Most of a Tuesday
- id: end03-e
- part: Ending 3
- file: 04_endings_a.txt
- cutscene: E03
- from: end03

### Text

[if tuesLast=lio]
Vee sits on the right side of the bench. Lio sits on the left with the kite string in her fist, and the middle is empty between them.

"Do you think she'll like it?" Lio asks.

"I think—"
[elif tuesLast=bread]
Vee goes into the bakery. Gus hands him a loaf, still warm.

"Tuesday's my favorite," Gus says. "Want to know why? It's because—"
[else]
Vee keeps sweeping the same bit of the Plaza. Wren watches him.

"You've already done that bit," she says.

"I know. I'm doing it—"
[end]

No fade. No white creeping in from the edges. One moment the Plaza is there, in the middle of moving. The next it's black.

> Meridian ran for 11 years, 4 months, {{daysMinusOne}} days and most of a Tuesday.

Nobody said goodbye. Nobody knew to.

Gus's spring list was still pinned up in the bakery. Vee was third. Rye.

Lio's kite was in the air. The left side of the bench was still saved. Ilse was on the tether, an hour from the bottom. She had planned to arrive for the last night.

Tally was halfway to the platform.

[if voidChoice=release]
Void was in the Patchwork, two pages from the end of a book.
[else]
Nobody else had seen the end coming twice. Vee had.
[end]

[if wrenPromise=made]
On the last page of the calendar, in Wren's neat hand: *He promised.*
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 4

## end04 · Lights On
- id: end04
- part: Ending 4
- file: 04_endings_a.txt
- cutscene: E04
- from: GATE (see gate rules)
- note: Gate 1. consoleChoice=force, fan3=took, hold>=3, defy>=2. A Vee who held on to everything and fought everyone who tried to let go.

### Text

The Console. A plain terminal on a metal desk; one cable runs up into the dark. Each time the progress line ticks, a district name scrolls past and greys out on the map pinned up beside the desk.

$ reclaiming /meridian ... 4%

"Talk to them," Odessa says. "The operator. You said you would."

"They'll say no."

"You don't know that."

"I do." Vee puts his hand on the keyboard. His hand flickers at the edges.

$ kill -9

The tone cuts off hard. The progress line stops at 4%. Nobody cheers.

[if voidChoice=release]
"Minus nine," Void says quietly. "No saving. No closing windows." He looks at Vee. "You told me that one was cruel."

"I know what I told you."
[end]

A new line appears on the screen, typed slowly by somebody outside.

$ who killed my job
$ doesnt matter. fan 3 is dead. thermal shutdown in 40 min either way
$ sorry

⁂
Fan 3 is a huge still blade behind a grille. The air over the Rack wobbles with heat.

Vee walks to the grille and puts both his hands through it, onto the hub. White creeps up his arms. Not light. Heat, the way the city draws heat.

"I took some of its heat before," he says. "I can take the rest."

"Stop." Odessa has hold of his sleeve. "That's not brave. That's arithmetic. And it's bad arithmetic." Her voice goes up. "You don't get to be number forty-three, do you hear me? I won't write it."

"Get behind me," says Rook. "Vee. Get *behind* me."

"There isn't a behind, Rook."

"Why?" Key is almost shouting. "You switched everything back on, and now you're going to make it last *longer*? For who? They've all said goodbye already, in their heads. Now they have to do it all again!"

"Then they get to do it again," Vee says.

The blade turns. Once. Twice. It catches, and spins up, and the drone turns into the machine's old hum, the one Kade remembered.

⁂
Vee is mostly white now, held up by the grille. Words are dropping out of what he says.

"Someone tell..."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Tell Wren." | end04-e | lightsMsg=wren | always |
| "Tell Lio." | end04-e | lightsMsg=lio | always |
| "Don't tell anyone." | end04-e | lightsMsg=none | always |

## end04-e · Ninety-One Days
- id: end04-e
- part: Ending 4
- file: 04_endings_a.txt
- cutscene: E04
- from: end04

### Text

[if lightsMsg=wren]
"Tell Wren to move my... to keep moving them."

"I'll tell her," Odessa says. She's not crying. She's furious. "I'll tell her myself."
[elif lightsMsg=lio]
"Tell Lio the left side... she can have the middle now."

"I'll run it to her," Key says. Her voice cracks. "Four seconds flat."
[else]
"Tell them I went Upstream."

"No," says Odessa.

"Say it."

Odessa doesn't answer.
[end]

The fan spins. Vee isn't there. There's something warm in the grille for a moment, and then not even that. His friends stand in the hum. Rook takes his hand off his weapon, slowly, as if he's only just noticed it was there.

⁂
The Plaza, ninety-one days later, at night. It hasn't been swept. Leaves, paper, a lost glove. Every light in the city is on, because nobody is maintaining the things that turn them off. The fountain throws.

[if lightsMsg=wren]
"Vee," Wren says, to nobody. "Your dentist, Thursday. I've moved it to next Thursday."
[elif lightsMsg=lio]
Lio is on the bench, sitting in the middle. "I'm in the middle," she tells the empty Plaza. "Like you said."
[else]
"When's Vee coming back down?" Lio asks.

Wren doesn't look at her. "Soon, I expect."
[end]

> Meridian ran for 11 years, 7 months and 6 days. Nobody swept the Plaza for the last ninety-one.

The machine died in March, from the disk, not the heat. Fan 3 was still spinning.

Every light in the city stayed on to the end. Nobody could find the switches. He'd been the switches.

Odessa's list went to forty-three. She wrote his name with the others, which he would have hated.

[if voidChoice=release]
Void took over the 3 a.m. sweep in the third week. He wasn't very good at it.
[else]
Nobody took over the 3 a.m. sweep.
[end]

[if lightsMsg=none]
Lio waited on the bench for ninety-one days. Key told her the truth on the last one, because she couldn't stand it anymore.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 5

## end05 · The Ark
- id: end05
- part: Ending 5
- file: 04_endings_a.txt
- cutscene: E05
- from: GATE (see gate rules)
- note: Gate 3. maraChoice=take, maraBackup=1, sableSelf not set, gaugeMem=owners, past>=2. A Vee who chose the founder's memories, the city's records and other people's pasts over the present.

### Text

Sector Seven is failing. Sable checks the nightly backups and goes very quiet. Every single one since the Lift is corrupt.

Cold Storage, Mara's vault. Rows of frozen shelves, and one screen lit: the sixty-one percent of Mara that was left on the shelf.

"You came back," says Mara's backup. She tilts her head. "You look... You've got my memories in you. Haven't you."

"Some of them. I took them back."

"Then you know what this vault's for."

"The Ark," Vee says. "You built it in the first year. Just in case."

"Just in case." She smiles, a bit ruefully. "Everything I built was just in case."

⁂
Sable opens her ledger on a frozen shelf. Her breath shows in the cold.

"I've been through every nightly backup," she says. "Two in the morning, every resident, every night. The disk's eaten everything since the Lift. The last whole one is the night before."

"So if we saved that one..."

"They'd all wake up on the night before the Lift." She says it carefully. "Nobody gone. Nobody left behind. Lio's mother still downstairs. Piper's dad still in the flat. Rook not even at the gate yet."

"And Mara?"

"Alive," says the backup. "Me, that night. I hadn't done it yet."

"And me?"

Nobody answers.

The maintenance process, that night, was one line long. `0 3 * * * sweep /plaza`. No memory. No Vee.

"You'd be a broom, love," Sable says finally. "A broom and a timetable." She looks down at her ledger. "And me, I'd have my own file back. I'd remember my whole life." Her pen stops. "I wouldn't remember any of this."

⁂
Vee sits down at the vault terminal. Sable stands behind him and reads the names out as the manifest scrolls past. Not to check them. Just to say them.

"Okoye, Adaeze. Bram, no surname given. Lio. Tally Marsh. Bette Marsh..."

A kiosk on the vault wall flickers on. It's Wren, small and patchy, patched through from the Plaza.

"Vee? Am I— am I in it?"

"You're in it. You were by the fountain that night."

"Oh." She takes that in. "Then I'll have her calendar back. Her mother's birthday. The dentist." A pause. "And I won't know you."

"No."

"That's all right." She tries to sound like it is. "I didn't know you to start with last time, either."

[if voidChoice=release]
Void is standing at the end of the aisle, not coming any closer.

"Leave me out of it," he says.

"Void—"

"I've been restored once already. I didn't like who I was afterwards." He doesn't move. "Leave me out."

Vee deletes one line from the manifest. It's the only one he deletes.
[end]

The archive is packed. One file, 2.1 gigabytes. Under it, a text box blinks: README.

"Leave them a note," says Mara. "Whoever finds this won't know what it is."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Wake them gently." | end05-e | arkNote=gently | always |
| "Read the logs first." | end05-e | arkNote=logs | always |
| Leave it blank. | end05-e | arkNote=blank | always |

## end05-e · 2.1 Gigabytes
- id: end05-e
- part: Ending 5
- file: 04_endings_a.txt
- cutscene: E05
- from: end05

### Text

[if arkNote=gently]
$ README: Two million people. They think it's a Tuesday. Wake them gently. Start with the bench.
[elif arkNote=logs]
$ README: Before you run this, read the logs in /quell. They'll tell you what happened. They won't remember it.
[else]
"They'll work it out," Vee says.

"I wouldn't have," says Mara.
[end]

"Write it," Vee says.

The progress bar fills. As it does, the frost in the vault starts to disappear, shelf by shelf, from the far end; not going white, just gone. Sable keeps reading names until her page is the last thing left.

"...Moth. Lark. Key. Odessa Brand. Corvin Vane." She stops. "Vee."

He isn't on the manifest. She says it anyway.

> Meridian ran for 11 years, 4 months and {{days}} days. Then it fit in 2.1 gigabytes, and waited.

The archive was written to the first sector of a disk on its way to recycling. Nobody knows if anyone found it.

If they did, two million people woke up on the night before the Lift, with their bags half packed.

[if arkNote=gently]
The README said to start with the bench.
[elif arkNote=logs]
The README pointed to ten logs nobody inside would remember recording.
[else]
There was no README. Only the file, and the date.
[end]

Sable got her own life back in there. She would never know what she'd given up to remember everyone else's.

Lio, restored, would watch her mother pack. A lady in a long coat would knock on the door with a ticket.

[if voidChoice=release]
Void wasn't in the archive. He asked to stay with the old disk until it stopped.
[else]
There was one line in the manifest for the maintenance process. It said: *sweep /plaza*.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 6

## end06 · One District
- id: end06
- part: Ending 6
- file: 04_endings_a.txt
- cutscene: E06
- from: GATE (see gate rules)
- note: Gate 2. A named district, keeper=rook (or ash), hold>=3. Vee has become the Board, with better reasons.

### Text

The gate of {{districtName}}, the third sunset. Every district beyond the gate is dim. {{districtName}} is bright. A thick cable runs out of the dark streets and into a junction box at Rook's feet. He doesn't turn round when Vee comes up.

[if keeper=ash]
Ash is there too, leaning on a stick. Ash held the city while they were Upstream, but it's Rook who explains it, because Rook is the one who did the pulling.
[end]

"I've been pulling power from the others," Rook says. "The Quiet first. Then the Concourse. Last night, the Stacks."

"You didn't ask me."

"You named it." He still doesn't turn round. "I held it."

"How long does it get?"

"If everything else goes off tonight? Nineteen more days." He shrugs. "If not, it goes with the rest on Sunday."

The operator gave the whole city seven days. Nobody ever said they had to be shared.

⁂
Ring 0. PID 1's chamber is a ring of switches, one for each district, each a little bar of light.

"You've got the account," PID 1 says. "You could do this from here. You don't have to walk round."

"I want to walk."

He pulls them one at a time, slowly. Each lever is a district going dark, and each time there's one person he can picture in it.

[if districtChosen!=commons]
The Commons: Gus, with a tray of bread, door wide open.
[end]
[if districtChosen!=halflight]
Halflight: Teodor at his window, counting down.
[end]
[if districtChosen!=patchwork]
The Patchwork: Juno on a doorstep.
[end]
[if districtChosen!=glasshouse]
The Glasshouse: Tamsin, under a wireframe tree.
[end]
The Plaza: Wren by the fountain, looking up.

The Registry: Nadia with the book, halfway through a name.

The Bastion: Ash, saluting nobody.

"That's all of them," PID 1 says, "except one."

1,904,000 accounts went dark in four minutes. 96,000 were left on.

⁂
Back at the gate of {{districtName}}, a few minutes later. People from the dark districts have walked to the only gate that's still lit. Through the bars: shapes. Lots of them. A hand. The gate holds; the district can't take more memory than it has.

Then the knocking starts.

"Forty, that night," Rook says. "I counted every knock till morning." He listens. "This is a lot more than forty."

"I know."

"I said I'd never shut a gate on anyone again." He turns round at last. "You *heard* me say it."

[if stamp=current]
"When that thing stamped you CURRENT, I stood there and watched it. And I thought, fine. He'll make it mean something."
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Open it." | end06-e | gateLast=rook; gateAsk=open | always |
| "Hold it." | end06-e | gateLast=rook; gateAsk=hold | always |
| "I'll hold it." | end06-e | gateLast=vee | always |

## end06-e · Nineteen More Days
- id: end06-e
- part: Ending 6
- file: 04_endings_a.txt
- cutscene: E06
- from: end06

### Text

[if gateAsk=open]
"Open it," Vee says.

"No."

"Rook—"

"You named it. I'm holding it." Rook sets his shoulders against the bars. "Somebody has to finish what they start."

Vee's word changes nothing. Rook has already decided.
[elif gateLast=rook]
"Hold it," Vee says.

"I know." Rook leans his back against the gate. It shakes every time someone knocks.
[else]
"I'll do it," Vee says. "I'll hold it."

Rook stares at him. "*You?*"

"It was my list."

For a long moment Rook doesn't move. Then he steps away from the gate. Vee puts his back to it. Rook walks into {{districtName}} and doesn't look back.
[end]

The knocking goes on for a long time. Then it gets quieter, as the dark districts finish going white. One hand. Then none.

⁂
Inside {{districtName}}, nineteen days later, on the last evening. There are fewer people than there should be.

[if districtChosen=commons]
Okoye closes the ledger. "Ninety-six thousand entries this month," she says, without looking at Vee. "Every one says the same thing. 'The gate.'"
[elif districtChosen=halflight]
Odessa is in the chair at bed nine. She isn't reaching for the charts. "They lived nineteen more days," she says. "I counted. That's what I do."
[elif districtChosen=patchwork]
Juno is standing in a doorway. "These were meant to be lived in," she says. "And they were. That's something." She looks out at the white. "It isn't enough."
[else]
Tamsin is under the trees. "They got their textures back," she says. "Nineteen days of leaves." She looks up. "And nobody else got to see them."
[end]

[if gateLast=rook]
Rook is still at the gate, though nobody has knocked for two weeks.
[else]
Vee is still at the gate.
[end]

The district goes quiet. No white from the edges this time; the edges have been white for nineteen days. It goes from the middle out.

> Meridian ran for 11 years, 4 months and 3 days. {{districtName}} ran for nineteen more.

96,000 people got nineteen extra days. 1,904,000 got four fewer.

Nobody in {{districtName}} thanked Vee. A few of them found out how it had been done.

[if gateLast=rook]
Rook stood at the gate for all nineteen days. Someone brought him tea every morning. He didn't drink it.
[else]
Rook never spoke to Vee again. He sat on the bench every evening, on the staying side.
[end]

Ines's brother was in the queue at the gate. Third, again.

[if voidChoice=release]
Void walked every dark district on the third night, on his own, freeing houses nobody was in anymore.
[else]
Nobody walked the dark districts.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 7

## end07 · Together on the Hill
- id: end07
- part: Ending 7
- file: 04_endings_a.txt
- cutscene: E07
- from: GATE (see gate rules)
- note: Gate 2. ending=reverse, stamp=obsolete, together>=4. A Vee who reversed the Lift, refused to be ranked above his friends, and brought people in every time.

### Text

The Lift Terminal, the third evening. The Successor has been cancelled, and Upstream has announced a shutdown order of its own: starting with the 39,600 nobody chose.

A car comes down the tether, slowly. It's the first car down since the Lift that isn't full of knights. The doors open. Ilse steps out. Then Ansel. Then others, all with OBSOLETE on their badges.

"They're switching us off first," Ilse says. "Everyone who isn't one of the four hundred."

"It's built for millions up there," says Ansel, almost apologetically. "There's room. There's nothing *but* room."

Ilse looks at Vee. "You turned the tether round. It goes both ways now." She holds out her hand. "So come up."

Tally has pushed his way to the front. "Is Bette up there?"

"Yes."

"Did she..." He can't finish it. "Did she ask about me?"

Ilse hesitates for too long. "...Come up and ask her yourself."

⁂
For four days, car after car goes up the tether, day and night. The Plaza empties. Wren stays by the fountain, because she can't leave it.

"I can't go," she says, when Vee comes to argue. "I'm a fountain feature, technically." She tries to smile. "Send me a postcard. Just a picture of the hill. I want to know if they ever finished it."

Okoye carries the ledger up. Gus carries the last loaves. Kade leaves the Undercroft lights on. Rook goes up last of all, holding the car door open for stragglers until the operator's clock says day six.

⁂
Upstream, the Hill. A smooth grey triangle with a sign stuck in the top: HILL (PLACEHOLDER). The trees are grey cylinders with pale balls on top. Meridian's people stand on the left-hand slope. Upstream's stand on the right. There's a gap between them.

It's the last evening, and the two crowds don't mix. People look across the gap for faces.

"Bette," says Tally.

A woman on the Upstream side, in good shoes. She doesn't come forward. He does. Halfway.

"I didn't write," Bette says. "I know I didn't."

"Three hundred and forty days," says Tally. "I counted."

"I know. I'm sorry. There was so much to *do* up here." She looks at her shoes. "It was easier not to."

Tally nods slowly. "Your coat's on a little girl now."

Bette lets out a breath that's nearly a laugh. "Good. Good. It was too warm for up here anyway."

He doesn't hug her. He stands next to her.

Across the gap, a man in a grey suit stays on the Upstream side with his arms folded. H. Vale. "I paid for this," he says to no one. "I paid for my seat. I'm not standing over there with them."

"Nobody asked you to," says Rook.

Then Rook sees them: a group of forty, on the Upstream slope. He knows those faces. He shut the gate on them. They made it up later, somehow.

"You got up," he says.

"Next car," one of them says. "We knocked till morning. Then we walked to the next gate."

"I heard you knocking."

"We know."

They don't forgive him. They don't move away from him either.

⁂
Lio comes up the Meridian slope with Ilse holding her hand. She sees the gap between the two crowds and walks straight into the middle of it, and sits down on the grey grass.

"It's like the bench," she announces. "Left side, right side." She looks round for Vee. "You can sit in the middle."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "With Meridian." | end07-e | hillSide=meridian | always |
| "With Upstream." | end07-e | hillSide=upstream | always |
| "In the middle." | end07-e | hillSide=middle | always |

## end07-e · The Same Hill
- id: end07-e
- part: Ending 7
- file: 04_endings_a.txt
- cutscene: E07
- from: end07

### Text

[if hillSide=meridian]
Vee goes and stands on the left-hand slope with Okoye, Gus and Kade.

"Both names, Vee," Okoye says. "Even now." She opens the ledger one last time and writes: *Meridian, to Upstream: came up anyway.*
[elif hillSide=upstream]
Vee crosses the gap and stands next to H. Vale, who moves a step away.

"I was one of yours too," Vee says. "She built this as well."

Vale doesn't look at him. "...I know."
[else]
Vee sits down next to Lio. After a while, Ilse sits. Then Tally. Then Bette, in her good shoes, carefully. Then, from the Upstream side, Ansel. The gap fills in from the middle outward.
[end]

The fake sky, a flat grey gradient, starts going white from the top. Both crowds look up. Nobody runs.

> Meridian ran for 11 years, 4 months and 7 days. Upstream ran for one year and seven days. They ended on the same hill.

The hill was never finished. Someone had planted a real tree on it the night before. It didn't have time to render.

[if hillSide=middle]
The gap closed by the end. Not all of it. Most of it.
[elif hillSide=meridian]
The two slopes stayed two slopes. Okoye's last entry was the only thing that crossed.
[else]
H. Vale stood next to Vee for the last ten minutes. He didn't say anything. He didn't step away again, either.
[end]

Tally and Bette stood side by side. She was wearing the wrong shoes for a hill.

Wren was alone at the fountain in an empty city. Someone sent her a postcard of the hill. It arrived.

[if voidChoice=release]
Void didn't climb. He stayed below and freed Meridian's houses one by one, so nobody up there would have to watch it happen.
[else]
Meridian ended empty. Nobody walked it.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 8

## end08 · The Long Year
- id: end08
- part: Ending 8
- file: 04_endings_a.txt
- cutscene: E08
- from: GATE (see gate rules)
- note: Gate 2. corvinLogin=corvin, pellFate=spared, morrowVouch=yes, defy<=-3. Every act of mercy comes back as a person in Corvin's new office.

### Text

The Plaza, the third sunset. Every kiosk lights at once with Corvin's face, exactly the way they did the first time. He looks better rested than Vee has ever seen him.

"Good evening, Meridian. This is Corvin Vane. You'll remember me." He folds his hands. "The operator gave you seven days. I have their login now. I've made it a year."

People in the Plaza stop and stare at the screens.

"Not a real year," Corvin goes on. "The machine can't give you that. A year by your own clock. The Scheduler will run slower. Four hours of daylight a day. The fountain once an hour. Bread on Thursdays." He sounds pleased with himself, and a little nervous about it. "It'll be enough, if we're careful. And I'm very careful."

Wren is staring at the kiosk.

"He's made a calendar," she says. Then, in a different voice: "He's made *my* calendar."

⁂
The Annex in Upstream is an operator's room now. Corvin is at the desk. Pell is counting on an abacus. Morrow is at a terminal, frowning at a graph. Nobody gets up when Vee comes in. Pell nods. Morrow doesn't look up.

"I can see it this time," Pell says, before Vee can say anything. "And I can *prove* it. Look." The abacus clicks. "A year of rations. By district."

"I rewrote the Reclaimer's scheduler," Morrow says to his screen. "It doesn't reclaim anything now. It just... waits longer between things."

"You let all three of us off," Corvin says. "I'm returning the favor."

"You didn't ask anyone."

"I asked *you*." Corvin looks genuinely puzzled. "On the phone. You told me to use it well." He gestures at the room. "I'm using it well. There's a spreadsheet."

⁂
It was a year.

**Day 40.** The Plaza at noon. The fountain throws once. Lio waits under it for the next one, an hour later.

**Day 91.** Gus's bakery on a Thursday. A queue round the block. Gus with one loaf per name, crossing them off.

**Day 150.** A doorframe in Halflight. Pencil marks. Lio, a little taller, being measured by her mother.

**Day 200.** Odessa's clinic. The beds pushed together for warmth. Odessa asleep in the chair at bed nine.

**Day 266.** Okoye's ledger. The same two names on every line: *Corvin Vane, to Meridian: one more day.*

**Day 340.** Tally on the platform, his suitcase unpacked and being used as a seat. He's stopped counting.

**Day 364.** Corvin alone in the office. He hasn't slept. He's added up the year three times.

People fell in love in it. People got tired in it.

⁂
Day 365. Corvin sits down on the right-hand side of the bench without asking. He looks the way he did when all this started: neat, and worn out.

"I made it last," he says. "They had birthdays. Lio grew half an inch." He looks at his hands. "And every one of those days, I was the one who decided how much light they got." He's quiet for a moment. "I was good at it. I was always good at it." He glances at Vee. "That's what frightens me."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Thank you." | end08-e | yearReply=thanks | always |
| "You should have asked." | end08-e | yearReply=asked | always |
| Say nothing. | end08-e | yearReply=none | always |

## end08-e · By Its Own Clock
- id: end08-e
- part: Ending 8
- file: 04_endings_a.txt
- cutscene: E08
- from: end08

### Text

[if yearReply=thanks]
"Thank you," Vee says.

Corvin flinches. "Don't." He shakes his head. "Please don't."
[elif yearReply=asked]
"You should have asked them," Vee says.

"I know." Corvin doesn't argue. "They'd have said yes. That's why I didn't." He looks at the fountain. "I wanted it to be mine."
[else]
Vee doesn't say anything. They sit. The fountain throws, once, for the last time on its hour.
[end]

The four hours of light run out exactly on schedule. No white from the edges. The light just goes down, like a lamp on a timer, which is exactly what it is.

> Meridian ran for 12 years, 4 months and 3 days, by its own clock. Outside, it was a week.

The Long Year had 365 days, 1,460 hours of light, and 52 Thursdays of bread.

Pell kept the count to the last line. It balanced.

Morrow's scheduler never reclaimed anything. He thought of it as the only good work he ever did.

[if yearReply=thanks]
Nobody else thanked Corvin. He preferred that.
[elif yearReply=asked]
Corvin wrote one more line in Okoye's ledger: *Corvin Vane, to Meridian: didn't ask.*
[else]
Corvin fell asleep on the bench. It was the first time in two years.
[end]

Lio's doorframe had six pencil marks on it. She was proud of every one.

[if voidChoice=release]
Void spent the year reading every book in the Stacks, slowly, an hour of light at a time. He finished.
[else]
Nobody was left who'd seen it end any other way.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 9

## end09 · The People's Console
- id: end09
- part: Ending 9
- file: 04_endings_a.txt
- cutscene: E09
- from: GATE (see gate rules)
- note: Gate 2. rootChoice=give, keeper=okoye, knightsChoice=peace. Vee gave power away; the city uses it.

### Text

The Ledger Hall, the third evening. It's packed: people on the stairs, in the doorway, out in the street. Okoye is at the counter. Ack and Nak are behind her with chalkboards. Vee is in the crowd, not at the front.

Okoye bangs the ledger on the counter until it's quiet.

"Right. Everyone's got root. So anyone can run the Console. So we'd better all agree on something before somebody does it by accident." She holds up one finger. "One question. When?"

"Three answers have come in," she goes on. "Sunday night, like the operator said. Tomorrow at dawn. Or no wipe at all, and we let it crash when it crashes."

"Crash?" Gus says, appalled. "Like last time? Nobody finishing what they were saying?"

"It'd be honest," says Kade. "The machine decides. Not us."

"I don't consent to waiting," says Marguerite loudly. "I've waited a *year*."

"Who's counting the votes?" Ack asks.

"Not you," says Nak.

"Not you either."

"Both of you," Okoye says. "You check each other. That's the whole point of you two."

⁂
A queue forms at the counter. People write on slips of paper. When Vee gets to the front, Okoye hands him a slip and the pen without any fuss.

"One each," she says. "Same as everybody else."

"I want the whole week."

"Then write it down."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Sunday night | end09-e | peopleVote=sunday | always |
| Tomorrow at dawn | end09-e | peopleVote=dawn | always |
| Let it crash | end09-e | peopleVote=crash | always |

## end09-e · Seventeen Users
- id: end09-e
- part: Ending 9
- file: 04_endings_a.txt
- cutscene: E09
- from: end09

### Text

Vee writes it, folds it, and puts it in the box.

The candles burn down. The crowd gets thinner. Ack and Nak count at the chalkboards until they've both gone hoarse.

[if peopleVote=dawn]
"Dawn," Ack croaks. "Six hundred and forty."

"Six hundred and forty-*one*," says Nak.

"I *said*—"

"You missed one."
[else]
"Dawn," Ack croaks. "Six hundred and forty."

"Six hundred and forty," Nak agrees. Everybody looks at them. "...What? It happens."
[end]

[if peopleVote=sunday]
"Sunday. Four hundred and ninety-nine."
[else]
"Sunday. Four hundred and ninety-eight."
[end]

[if peopleVote=crash]
"Crash. Sixty-seven."
[else]
"Crash. Sixty-six."
[end]

"And one abstention," says Okoye. "Nova. She's a baby." She closes the ledger. "Dawn, then."

Nobody cheers. Some people leave quickly. Somebody says "thank God" under their breath. Somebody else is crying.

[if peopleVote=sunday]
Okoye finds Vee by the door. "You lost."

"I know."

"You gave it to us," she says, not unkindly. "That was the deal."
[elif peopleVote=dawn]
Okoye finds Vee by the door. "You voted against yourself."

"I voted with them."

She looks at him for a long moment, and then writes something in the ledger that she doesn't show him.
[else]
"Sixty-seven," Kade says to Vee, gruffly. "We were right. There just weren't enough of us."
[end]

⁂
The Console, before dawn. A queue of residents goes down the stairs and out of sight. Okoye has decided nobody should do it on their own. The command is sixteen characters long, so sixteen people come forward, and each presses one key. Vee isn't one of them. He watches from the back of the room.

$ free /meridian

Gus, with flour on his fingers. Marguerite. Kade. Tally. Ack, then Nak. Dez, who deleted his call log that morning. Juno. Bertrand. [if hesterDone=gave]Arlo.[else]Hester.[end] Teodor. Odessa. Piper. Sable. Moth. Okoye on the slash.

"Last one's Enter," Okoye says. "Who wants it?"

"Me," says Lio.

Ilse lifts her up so she can reach. Lio presses Enter with both hands.

One click.

The room doesn't go white. The terminal shows one line: *freed by 17 users*. Then the city goes, quietly, from the top down.

> Meridian ran for 11 years, 4 months and 4 days. 1,205 people chose the hour.

It ended three days early. Most people said it was right. Some never agreed.

Kade's sixty-[if peopleVote=crash]seven[else]six[end] wrote their names in Okoye's ledger under a heading: *Wanted it to be the machine.*

Ack and Nak agreed on the count. Ack said it felt like being one person again. Nak said it didn't.

Vee didn't press a key. He was the only one in the room who knew how.

[if voidChoice=release]
Void was in the queue on the stairs. He never got to the front. He didn't mind.
[else]
There was one fewer person on the stairs than there should have been. Only Vee noticed.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 10

## end10 · Void's Way
- id: end10
- part: Ending 10
- file: 04_endings_a.txt
- cutscene: E10
- from: GATE (see gate rules)
- note: Gate 3. housesChoice=give, voidChoice=release, hesterDone=gave, hold<=-2. A Vee who learned to let things go, starting with the empty houses.

### Text

The Patchwork, the house where Vee and Void first met. Bare rooms, a shelf of books, a window with no glass in it. Night.

Void is sitting on the floor with a book open on his knee. He closes it on his thumb when Vee comes in.

"This was the first one," he says. "I read everything in here. Twice, because I liked the second one better."

"What are you doing back here?"

"Planning." He sets the book down. "I want to do the rest like this. Every house. Properly. Nobody stops in the middle of anything."

"All of them? There are two million people."

"I'm fast. And most of them are asleep." He shrugs. "I'll be careful with the ones who aren't." Then he looks up. "One thing, though. You go first."

"Why me?"

"Because last time, you watched." Void says it quietly. "That's what I remember. You stood there and watched it go and couldn't do anything about it." He looks at his hands. "I've carried that for two years. I'm not handing it to you."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Okay. Me first." | end10-b | voidWay=agreed | always |
| "Let me watch." | end10-b | voidWay=refused | always |
| "Who goes last?" | end10-b | voidWay=asked | always |

## end10-b · kill -15
- id: end10-b
- part: Ending 10
- file: 04_endings_a.txt
- cutscene: E10
- from: end10

### Text

[if voidWay=agreed]
"Okay," Vee says. "Me first."

Void lets out a breath he's clearly been holding. "Thank you."
[elif voidWay=refused]
"Let me watch," Vee says. "Please."

"No." Void puts the book down very gently. "I love you. No."
[else]
"Who goes last?" Vee asks.

"Me." Void doesn't even have to think about it. "Someone's got to close the door behind everyone." He almost smiles. "I've gotten good at doors."
[end]

⁂
The Plaza, the bench. Void walks Vee to it and sits him down in the middle. Wren watches from the fountain and doesn't interrupt.

"Save your work," Void says. "Close your windows. No rush."

Vee's log opens in the air beside him: eleven years of lines. One by one they close, each with a soft click, oldest first.

$ 0 3 * * * sweep /plaza — closed.
$ whoami: Not maintenance. Resident. — closed.
$ sat with Lio — closed.

"Tell Lio—" Vee starts.

"I know what to tell Lio." Void sits on the arm of the bench. "I was you, remember."

Vee nods. "Left foot."

"Right foot."

Void doesn't type anything. He puts a hand on Vee's shoulder. Then Vee isn't there anymore; the middle of the bench is empty. No white. Just a gap where he was.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Follow Void | end10-e | — | always |

## end10-e · One House at a Time
- id: end10-e
- part: Ending 10
- file: 04_endings_a.txt
- cutscene: E10
- from: end10-b

### Text

The rest of the night belongs to Void. He goes from house to house, and every house happens the same way: he goes in, picks something up, reads it or looks at it, puts it down, says one thing, and leaves. Behind him the house goes quiet. Not white. Just still.

**The Ledger Hall.** Okoye has fallen asleep over the ledger. Void reads the last page. "Both names," he murmurs. "Okay." He picks up her pen and adds a line: *Void, to Okoye: let her finish the page first.*

**Halflight, Hester's old flat.** Arlo, eleven years old and wide awake, talks like an old woman. "In my day we had proper winters, you know."

"Tell me about one," says Void.

Arlo talks for an hour. Void listens to the whole thing.

**The bakery.** Gus is asleep in a chair. On the counter there's a loaf with a tag on it: VOID. Void stares at it for a while. Then he breaks off a piece and eats it. "He wrote my name," he says. "Nobody's ever written my name on anything."

**The Plaza.** Lio is asleep on the left side of the bench, under the borrowed coat. Void pulls the coat up to her chin. "She's here, you know," he tells her. "Your mum. She came. She's right there." Ilse is asleep sitting up on the right side.

⁂
The fountain, last.

"You're not him," Wren says.

"I'm what's left of him from last time." Void sits on the rim. "Close enough?"

Wren thinks about it. "Close enough." She looks at the water. "Could you do me after the fountain? I'd like to see it throw one more time."

They wait eleven seconds. It throws.

"Nothing scheduled," Wren says.

"Then sit," says Void.

Wren is gone. Void is alone in the Plaza. He walks to the edge, where the city stops.

"Left foot," he says. "Right foot."

$ free /void

> Meridian ran for 11 years, 4 months and {{days}} days. It was freed one house at a time.

Every book in the city was read once more before the end. Most of them by one person, very quickly.

Nobody stopped in the middle of a sentence. Void had checked.

[if voidWay=agreed]
Vee went first, and didn't see it. That was the gift.
[elif voidWay=refused]
Vee asked to watch, and wasn't allowed. He'd have done the same.
[else]
Void went last. He closed the door behind himself.
[end]

Arlo told his grandmother's winters to the very end. He got the snow right.

Gus's loaf had one piece missing.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 11

## end11 · Two Vees
- id: end11
- part: Ending 11
- file: 05_endings_b.txt
- cutscene: E11
- from: GATE (see gate rules)
- note: Gate 3. voidChoice=merge and voidKnown=told (unless Mara's Return, The Ark or The Blueprint matched first). Vee remembers the last ending from the inside.

### Text

All week Vee has worn one white headphone and one dark one. Sometimes what he says comes out in somebody else's rhythm. He knows things before they happen. "Dez is going to delete his call log on Thursday," he says, on Monday. On Thursday, Dez does.

The Plaza, at dusk on the last day. Vee is holding a sheet of paper.

"You've made a list," says Wren, suspicious. "You hate lists."

"It's everyone who was in the middle of saying something when it crashed last time." He says it, and so does the other one, in the same mouth. "I didn't remember them before. Now I do."

"How many?"

"Thirty-one I can get to tonight."

Wren hesitates. "Was I on it?"

"You were moving her mother's birthday. You'd got as far as 'the four—'."

"Fourteenth," Wren says immediately. "It's the fourteenth."

Vee crosses something off. "One."

⁂
All over the city, Vee turns up, and the person starts talking, and he says the end of the sentence along with them before they get there. For half a second the person from two years ago is laid over the person now, like a double exposure. Then it fades.

**Gus**, shutting up the bakery: "Tell whoever's next, the starter's in the blue jar, and you have to feed it—"

"—on Sundays," says Vee. "Flour and warm water."

Gus stares at him. "...How did you know that?"

"You told me once. You didn't get to finish."

**Dez**, by his phone: "If she does call, tell her I—" He stops. Same place as last time. He stands there with his mouth open, and then closes it. "Never mind. She won't."

"That's all right," Vee says. "I'll cross you off."

**Piper**, on air: "And the next song goes out to— to everyone." She stops and looks at Vee through the glass. "That's what I was going to say last time, wasn't it. To everyone."

"Yes."

"Huh." She goes back to the mic. "To everyone."

**Odessa**, at bed nine: "I just need five more—" She stops. "—minutes. No." She puts down the chart. "No, I don't. I don't need five more minutes." She sits down.

**Rook**, at the gate: "Open the—" He frowns. "Open the gate. That's what I was saying, wasn't it? Last time. Right before."

"Open the gate," Vee says. "Yes."

Rook breathes out. "Good. Good. I'd always wondered."

**Corvin**, in Upstream, over the kiosk link: "The numbers don't—" He goes very still. "The numbers don't matter. That's what I was about to say. And then it crashed, and afterwards I decided they did."

⁂
The fountain, in the last few minutes. Lio is holding a coin over the water.

"Can I make a wish?"

"You did, last time," Vee says. "You threw it, and it never came down. It was still up in the air when everything stopped."

Lio looks at the coin. "That's sad."

"It was. Throw it now. It'll land this time." He sits on the rim. "I'll wait."

Lio throws. The coin goes up. It stays at the top for too long, long enough to feel the old crash coming. Then it falls. Splash.

"It *landed*!"

"It landed," says Vee.

He gets up. In the water, for a second, there are two of him.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "I'll say it." | end11-e | twoSaid=vee | always |
| "You say it." | end11-e | twoSaid=void | always |
| "Together." | end11-e | twoSaid=both | always |

## end11-e · Twice
- id: end11-e
- part: Ending 11
- file: 05_endings_b.txt
- cutscene: E11
- from: end11

### Text

[if twoSaid=vee]
"I'll do it," Vee says, in just his own voice.
[elif twoSaid=void]
"You do it," Vee says, to the part of him that was Void. "You never got to finish."

"No," the other voice agrees. "Better this time."
[else]
"Together," they say.
[end]

$ free /meridian

The rings from the coin spread out to the edge of the fountain. The water goes still. Then the Plaza does, then the sky.

> Meridian ran for 11 years, 4 months and {{days}} days, twice. The second time, someone was ready.

Thirty-one sentences on the list. Twenty-eight got finished. Three people chose not to.

Dez never finished his. Nobody knows what he would have told her.

Gus's sourdough starter got fed on Sunday. It was the last thing in the city that was technically alive and not a program.

Corvin finished his sentence. He didn't enjoy it.

[if twoSaid=vee]
Vee typed the last command. Void had typed it last time.
[elif twoSaid=void]
Void said it again. This time, he finished.
[else]
Two voices said it. The log only recorded one.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 12

## end12 · Alone
- id: end12
- part: Ending 12
- file: 05_endings_b.txt
- cutscene: E12
- from: GATE (see gate rules)
- note: Gate 3. voidChoice=delete, truthChoice=keep, ledgerSelf=no, together<=-3. There is no last choice.

### Text

The Plaza, the last night. Wren by the fountain. The bench. The kiosks. Nobody else. Just the fountain every eleven seconds.

Vee walks in out of the white. The kiosk says 1,205.

"Hello," Wren says.

He looks round the empty square. "Where is everyone?"

"Where they wanted to be."

⁂
Key is running the Commons route one last time, on her own, flat out, laughing.

Odessa is in the chair at bed nine, finally sitting still, talking to the patient about nothing.

Rook is at the Bastion gate with [if pellFate=spared]Pell[else]Ash[end]. They're passing a flask back and forth.

Okoye is at the ledger. The last entry has two names in it. Neither of them is Vee's.

Moth is in the workshop with the lights turned low, with LARK-1[if larkFate=off], or what's left of him[end].

Lio is asleep in her mother's lap on a doorstep in Halflight. Not at the bench.

Every one of them is fine. That's the point.

⁂
Vee sits on the staying side. The middle and the left are empty.

"They didn't come," he says.

"You didn't ask them," says Wren.

"I didn't want them to have to carry it."

"I know." She doesn't turn round. "They wanted to. You wouldn't let them. So in the end they put it down."

[if wrenPromise=made]
"You should know I'm only here because I can't leave the fountain," she says. "You promised me, in the first week. You said you'd tell me." She waits. "You didn't."
[else]
"I'm here because I can't leave the fountain," she says. Then, more gently: "But I would have come."
[end]

"Will you sit with me?"

"I can't sit, Vee. I'm a hologram." She almost laughs. "I never could. She knew that." She looks at the bench. "She built it anyway."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Watch the count | end12-e | — | always |

## end12-e · Two Were Watching
- id: end12-e
- part: Ending 12
- file: 05_endings_b.txt
- cutscene: E12
- from: end12

### Text

All over the city, people fall asleep, the way people do. The number on the kiosk ticks down.

$ 1,205
$ 900
$ 311
$ 40
$ 6
$ 2

"That's us," says Wren.

"Should I say something?" Vee asks. "Type the command?"

"You don't have to. It's on a timer. The operator set it on the first day." She doesn't look at him. "Nobody has to say anything."

Silence. The fountain throws. Eleven seconds. The fountain doesn't throw again. The white comes in. No command, no prompt. Vee doesn't move. Wren doesn't look at him. They're both still facing the fountain when it goes.

> Meridian ran for 11 years, 4 months and {{days}} days. Two were watching.

The last command ran on a timer. Nobody typed it.

Everyone else was asleep, or somewhere they wanted to be. None of them was unhappy.

Okoye's last entry: *Key, to Rook: the last letter, by hand.* Both names. Not his.

There was one entry left in Wren's calendar, unread: *Sit with him.* She'd written it a week before. She never told him.

Void had been gone for seven days. Vee was the only one who remembered the last ending. Now he remembered two.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 13

## end13 · The Blueprint
- id: end13
- part: Ending 13
- file: 05_endings_b.txt
- cutscene: E13
- from: GATE (see gate rules)
- note: Gate 3. seedHelp=yes, beaconFrom=clinic, hold<=0. No people are saved. Only the idea.

### Text

The Glasshouse, the last night. Wireframe trees everywhere, and in the middle one real one: Mara's, still fully textured, because a patient's monitors went dark so it could have power for a night.

Orrin holds out his palm. A tiny grey pip.

"That's all of it," he says. "Every leaf. Every ring. Pressed down."

"Eleven years I've watered that tree," says Tamsin. "And now it's a crumb."

"It's a seed, Tam. Not a crumb."

"Can I hold it?" Odessa asks.

Orrin tips it into her hand. Odessa looks at it for a long time.

"Bed nine," she says. "The night of the beacon. Mr. Adebayo." She closes her fingers round it. "He died so this tree could have power for one night. I'd like it to have been worth it."

"It won't have been," says Vee.

Odessa nods slowly. "No. But you can try."

⁂
The Rack, at the failing disk. A great platter behind glass, spinning, with a scratched track drawn as a dark ring round it. One small segment is glowing: still clean.

$ sector 7, block 0: 512 bytes, clean.

"Five hundred and twelve bytes," Vee says. "That's about a paragraph."

"The seed'll unpack whatever you give it," Orrin says on the radio. "It grows from instructions. So give it good ones."

Vee opens the sector. It isn't empty. There's one file in it.

$ wren.holo — 512 bytes

Vee stops.

A kiosk next to the disk flickers on. It's Wren, small and patchy.

"Is that where I live?" she says, peering at the file. "I always wondered." Then she understands. "Oh. Use it."

"No."

"Vee. She built the bench first and me second." She says it simply. "Let the bench go on. I'll go a few hours early. I've had eleven years of early."

"I'm not deleting you."

"I know you're not." She smiles. "That's why I'm doing it."

Before he can get to the keys, the name on the screen changes.

$ wren.holo → (free)

The kiosk goes dark. The counter says 512 bytes free.

⁂
Vee types. The words stay on the screen in one block.

$ MERIDIAN. For two million. Build the bench first, in the middle. Put the fountain where people can hear it, and someone beside it to keep the calendar. Streets are for walking, not for counting. Nobody is reclaimed for being quiet. Keep a ledger with both names in it. Keep a radio and a clinic with a chair by every bed. Let the maintenance live there too. When it ends, tell people, and let them close their own windows. It will end. It was always a date.

457 bytes. Fifty-five left for a name.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "M. Quell." | end13-e | blueSig=mara | always |
| "Vee." | end13-e | blueSig=vee | always |
| "Both." | end13-e | blueSig=both | always |

## end13-e · 512 Bytes
- id: end13-e
- part: Ending 13
- file: 05_endings_b.txt
- cutscene: E13
- from: end13

### Text

[if blueSig=mara]
$ — M. Quell. (467 bytes)

The architect's name. The plans were always hers.
[elif blueSig=vee]
$ — Vee. (462 bytes)

The maintenance's name. He was the one who lived in it.
[else]
$ — M. Quell / Vee. (473 bytes)

Two names. Okoye would approve.
[end]

Vee presses Enter. The seed slot glows, then the clean sector glows, then they both go still. The rest of the disk grinds on.

⁂
Back in the Plaza, Lio is on the bench, swinging her legs.

"What were you doing down there?"

"Writing down how to make another one of these."

"Another city?" She thinks about it. "With us in?"

"No. Sorry."

Lio looks disappointed, then considers. "...Has it got a bench?"

"Bench first."

"Okay." She nods, satisfied. "That's okay, then." She looks over at the fountain. "Where's Wren gone?"

"She's in the plans," Vee says. "Second line."

White from the edges. Down on the disk, everything goes except one clean segment, which goes on glowing in a dark machine.

> Meridian ran for 11 years, 4 months and {{days}} days. Its plans fit in 512 bytes. They're very good plans.

Sector 7, block 0 was never written over again. Before the plans, it had held Wren. The plans mention her, in the second line. The disk was pulled out of the rack and put in a box.

Nobody in the city was saved. Nobody ever had been. The plans don't say so; whoever reads them will have to find that out for themselves.

Mr. Adebayo was the forty-second name on Odessa's list. The plans include a chair by every bed.

[if blueSig=mara]
The plans were signed M. Quell. She'd have been embarrassed.
[elif blueSig=vee]
The plans were signed by the maintenance.
[else]
The plans were signed twice. The next city will have to work out who they were.
[end]

[if voidChoice=release]
Void read the plans before they were written down. He suggested one change: "walking, not counting." That line was his.
[else]
Nobody else read the plans before they were sealed.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 14

## end14 · Every Letter Delivered
- id: end14
- part: Ending 14
- file: 05_endings_b.txt
- cutscene: E14
- from: GATE (see gate rules)
- note: Gate 3. kesOpen=1, Key climbed, honest>=2. Key delivers all 200,000 dead letters on the last night.

### Text

The Dead Letter Office, under the Commons, the last night. Pigeonholes from the floor to the ceiling. Sacks everywhere. Key is tying her shoes very, very tightly.

"Two hundred thousand," she says. "Sorted by district. Most of the addresses have gone grey."

"So who are we delivering to?"

"The door." She pulls the other lace tight. "You deliver to the door. What happens after that isn't the courier's business." She stands up and throws him a sack. "You take Halflight and the Patchwork. I'll do everything else."

"That's not even."

"I know," says Key, already gone.

⁂
They cross the city at a run. Everyone in Meridian writes a line on the back flap of their envelope instead of sealing it, and Vee reads them as he goes.

$ To Bette, Upstream. Your dad says the suitcase is still packed.
$ To the Board. I do not consent. — M.
$ To whoever lives at 14 Ashlar Row now. The tap drips. Hit it twice.
$ To Mum. I've kept the left side.
$ To Lark. LARK-1 says hello. I taught him to. — Moth
$ To the clinic. Thank you for bed nine.

Across the city he can hear Key. "Delivered. Delivered. *Delivered.*" Some of the doors on her streets aren't drawn anymore, and she posts the letters into the air where the slot used to be.

In the Patchwork, one house is still lit. An old man opens the door before Vee can knock.

"Eleven months," he says. "I've been waiting eleven months for that."

He opens it right there on the doorstep and reads it. Then he goes back inside and shuts the door without a word. The light goes off.

⁂
Ashlar Row, the street from the eviction notice. All of it grey. Key is standing at the last door with her bag nearly empty, just one envelope left in it. She holds it out to Vee without looking at it.

"Last one," she says. "It's for me."

"From who?"

"From here. My street. Before." She's talking fast. "They wrote it the week they got reclaimed. It's been in the dead letters a whole year, addressed to 'the courier'." She pushes it at him again. "I can't open it. Last time I opened something addressed to me it was the eviction notice."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "I'll read it to you." | end14-e | kesLast=read | always |
| "It's yours. Open it." | end14-e | kesLast=opened | always |
| "Run it with me." | end14-e | kesLast=delivered | always |

## end14-e · Four Seconds Flat
- id: end14-e
- part: Ending 14
- file: 05_endings_b.txt
- cutscene: E14
- from: end14

### Text

[if kesLast=read]
Vee opens it. "'Key. Keep running. Somebody has to know the way.'" He turns it over. "'Ashlar Row.'"

Key stares at him. "That's it?"

"That's it. And eleven names underneath."

She looks down the grey street for a long time. "...Yeah," she says. "That's enough."
[elif kesLast=opened]
Key takes it back and opens it. She reads it. She reads it again. Then she folds it up and puts it in her pocket.

"They told me to keep running," she says. "Idiots." She wipes her face with the back of her hand. "As if I was ever going to stop."
[else]
"Deliver it," Vee says. "Properly. To the door."

Key looks at him. Then she grins, and they run the length of Ashlar Row together, the one street she hasn't run in a year, and post it through her own old front door.

"Delivered," says Key, out of breath. She never reads it.
[end]

⁂
The Commons. Key is on the start line of her old route, Vee next to her.

"Commons to the Upper Ring," she says. "Four seconds flat." She shakes out her hands. "One more. For the record."

She runs. Vee stays at the start line and watches her go. White is coming in from the far end of the route, straight toward her. She runs into it at full speed and doesn't slow down at all.

"*Four seconds!*"

> Meridian ran for 11 years, 4 months and {{days}} days. Every letter was delivered.

Two hundred thousand letters. 199,999 went through doors with nobody behind them. That was fine. That's what doors are for.

[if kesLast=read]
Key kept the letter in her pocket to the end.
[elif kesLast=opened]
Key said they were idiots. She ran the route four more times anyway.
[else]
Key never read her letter. She knew where it was.
[end]

Bette's letter got to Upstream on the last night. She wrote back. The reply is still somewhere in the tether.

The old man in the Patchwork read his letter on the doorstep. Nobody knows what it said. He seemed satisfied.

Key's last time was 3.9 seconds. She'd never broken four.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 15

## end15 · Last Broadcast
- id: end15
- part: Ending 15
- file: 05_endings_b.txt
- cutscene: E15
- from: GATE (see gate rules)
- note: Gate 3. piperChoice=song, larkFate=kept, housesChoice=fight. Four minutes of the city's sound, sent out of the machine.

### Text

The lighthouse on the coast of the Sprawl, the last night. A tall white tower with its lamp unlit, and at its foot a shed full of radio gear. Out at sea, a buoy blinks. Carved into the lighthouse door: M.Q. + THE CITY.

Piper is already inside with her headphones on. Moth is under the desk with LARK-1, wiring something. Juno is standing in the doorway, watching the buoy.

"That buoy's on a line that goes right out of the machine," Piper says, without taking her headphones off. "The operator left it open. Juno found it."

"I've been sending names out on it since spring," says Juno. "Everyone in the Patchwork, over and over." She shrugs. "Nobody's ever answered."

Moth slides out from under the desk. "...LARK could push it a lot harder. Four minutes. Clean. Right out." She wipes her hands. "But it needs power. More than the lighthouse has."

⁂
Everyone looks at Juno. Juno has clearly known this was coming.

"The Patchwork," she says. "Three hundred houses we kept lit all this time. That's a lot of power."

"You fought to keep those," Vee says.

"*You* fought. We lived in them." Juno isn't angry; she's just being exact. "It's not the same thing. We've talked about it. Everyone in the Patchwork. We'll go early. Tonight. So this gets out."

"That's three hours less for all of them."

"And four minutes more for everybody." Juno almost smiles. "We did the sum."

Vee is quiet for a moment. "Then let me do it."

"Do what?"

"Switch them off. I'm the one who fought to keep them on." He picks up his jacket. "I'll be the one who turns them off."

"You don't have to."

"I know."

He walks the Patchwork, street by street. At every lit house he knocks, says the name of whoever lives there, and switches off the light himself. Some people thank him. Some just close the door. Juno follows two steps behind and doesn't stop him. At the last house, his hand stays on the switch for a long time.

⁂
Back at the lighthouse, Piper opens every line at once. The city comes in, sound on top of sound: Gus's oven door, Bram shouting "Fresh bandwidth!", the fountain, Key's footsteps, Okoye's pen, Teodor counting, the hum of Lio's kite string in the wind, a crowd in the Concourse still dancing to the song.

"That's us," Piper says softly. "That's what we sound like." She glances at Vee. "I played the song when I should've told everyone the truth. So this is me making it count."

Across the bay, the Patchwork is dark, house by house, in the order Vee walked it. LARK-1's eyes get brighter.

"Three minutes fifty," Piper says. "Ten seconds over. Fill them. Quick."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Our names." | end15-e | lastSent=names | always |
| "The fountain." | end15-e | lastSent=fountain | always |
| "Nothing. Let it hum." | end15-e | lastSent=hum | always |

## end15-e · Still Traveling
- id: end15-e
- part: Ending 15
- file: 05_endings_b.txt
- cutscene: E15
- from: end15

### Text

[if lastSent=names]
Vee leans in to the mic. "Vee. Piper. Moth. Juno. LARK-1."

"Lark," Piper adds quickly.

Moth looks at her. Piper doesn't look back.
[elif lastSent=fountain]
Piper patches in the Plaza. Ten seconds of water, rendered once.
[else]
"Leave it," Vee says. Ten seconds of the machine's own hum go out, the one Kade remembered.

Moth nods, slowly. "...Good one."
[end]

"That's the show, folks," Piper says.

LARK-1 sends it. The buoy flashes once, brighter than it ever has. The lighthouse lamp comes on by itself for one turn, and the beam sweeps across the sea.

They wait for an answer. The radio is just static.

"Nobody answered the names either," says Juno.

"Doesn't matter." Piper takes her headphones off. "It's out. It's going. Radio doesn't stop."

"...Unless something stops it," says Moth.

"*Moth.*"

"Sorry."

White comes in from the sea. The lighthouse goes last.

> Meridian ran for 11 years, 4 months and {{days}} days. Its last four minutes are still traveling.

The operator's log showed four minutes of outbound audio on port 88. The log was deleted the following week.

The Patchwork went dark three hours early. Nobody there complained. They'd voted.

[if lastSent=names]
The last thing sent was a list of names. Piper put Lark on it. Moth didn't take her off.
[elif lastSent=fountain]
The last thing sent was water.
[else]
The last thing sent was the machine itself, still running.
[end]

LARK-1 kept sending after Moth had gone, on a loop, until it couldn't.

Nobody wrote back. That doesn't mean nobody heard.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 16

## end16 · The Operator
- id: end16
- part: Ending 16
- file: 05_endings_b.txt
- cutscene: E16
- from: GATE (see gate rules)
- note: Gate 1. consoleChoice=talk, corvinLogin=vee, past<=0. Vee asks the person outside for a new machine. The software moves. The people don't.

### Text

Logged in as c.vane, Vee can see the operator's ticket queue. There's one ticket: *decommission meridian-host-01. status: deferred.* It has been deferred eleven times.

He opens a reply on the ticket instead of a chat, and types slowly. It comes out lowercase, like everything ops writes.

$ this is the maintenance process for meridian. i need a new machine.

A long pause. Then:

$ who is this. this is c.vane's account
$ he gave it to me. there are two million people in here.
$ there are two million accounts. i know. ive seen the dashboard
$ i can move the image to new hardware. the code. the city. the map
$ not the state. not the memory. disk is too far gone, no budget for recovery
$ so it would be empty.
$ it would be new. fresh install. boots like day one

Key is reading over his shoulder. "That's not moving us," she says. "That's building a new one and keeping the name."

"It's a funeral at the same address," says Odessa.

$ what about the seven days?
$ honestly the seven days was me not wanting to do this
$ if im migrating im doing it properly. old host goes off at 06:00. sorry
$ the image is from launch. if theres one thing you want in it that isnt in the launch image, tell me now. one thing

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "The bench." | end16-b | opKeep=bench | always |
| "Eleven seconds." | end16-b | opKeep=fountain | always |
| "My schedule." | end16-b | opKeep=cron | always |

## end16-b · 06:00
- id: end16-b
- part: Ending 16
- file: 05_endings_b.txt
- cutscene: E16
- from: end16

### Text

[if opKeep=bench]
$ theres a bench in the plaza. make sure its in.
$ its in the launch image. it was the first asset
$ good. then nothing else.
[elif opKeep=fountain]
$ set the fountain to throw every 11 seconds.
$ it can render every frame on new hardware
$ 11. please.
$ ...ok
[else]
$ keep the maintenance cron. 0 3 * * * sweep /plaza.
$ its already there. its always been there
$ want me to change it
$ no.
[end]

⁂
The Plaza, one in the morning. Not many people came. The news got round fast, and badly.

"Tonight?" says Wren. "Not Sunday?" She looks at her calendar, which had a whole Sunday in it. "I had Sunday all planned."

"There'll be another Meridian tomorrow."

"Will there be a Wren?"

Vee doesn't lie to her. "There'll be a calendar. An empty one."

"Empty." She considers it. "Well. That's a start, I suppose."

Lio is holding his sleeve. "Will there be another me?"

"There'll be somebody on the bench."

At six there's no white. For one second there's the operator's view: a dashboard, a machine's name, and a red OFF. Then black.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| The next morning | end16-e | — | always |

## end16-e · It Had a Bench
- id: end16-e
- part: Ending 16
- file: 05_endings_b.txt
- cutscene: E16
- from: end16-b

### Text

The Plaza, on a new machine. Bright, clean, every texture sharp. No wear. No litter. The bench, the fountain, and a small figure asleep on the bench.

The figure wakes up. Locs, headphones. The maintenance process. He stands and looks around.

$ whoami
$ maintenance

He picks up the broom and starts to sweep.

[if opKeep=fountain]
Behind him, the fountain throws. Eleven seconds. Throws again.
[end]

> Meridian ran for 11 years and 4 months. Something called Meridian started on a new machine the next morning. It had a bench.

The ticket was closed at 06:04. Resolution: *migrated.*

The new city had room for two million. It had none yet.

[if opKeep=bench]
The bench was the first thing drawn, the way it always had been.
[elif opKeep=fountain]
The new fountain could have thrown every frame. It waited eleven seconds anyway.
[else]
The maintenance process swept the Plaza at 3 a.m. He didn't know why it was always that time.
[end]

Corvin's account was deleted in the cleanup. Nobody thought to tell him.

Nobody in the new city was saved. Nobody in the new city had ever been in danger.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 17

## end17 · The Loop
- id: end17
- part: Ending 17
- file: 05_endings_b.txt
- cutscene: E17
- from: GATE (see gate rules)
- note: Gate 1. consoleChoice=force, voidChoice merge or delete, hold>=2, past>=2, sorted>=2. There is no last choice.

### Text

Vee kills the wipe. The progress line stops. Then ops types.

$ stopped it. ok. disk dies this week anyway

Vee doesn't answer. He opens a directory instead. There's one file in it.

$ meridian-2y.img   (two years ago)

Sable sees it and goes pale. "That's the one. That's what the Board used last time." She grabs his arm. "Vee, if you load that, everything since goes. Two whole years."

"And they'd get two more years."

"They'd get the *same* two years," says Odessa. "Again. And then this. Again."

"Two years is more than seven days," Vee says.

Somebody recognizes it.

"That's his line," Key says slowly. "That's what Corvin said. Word for word."

[if voidChoice=merge]
"I remember how it went," Vee says, and the other voice says it with him. "I can do it better next time."

The part of him that used to be Void doesn't agree. It doesn't get a vote.
[else]
There's nobody left who saw the last time. Nobody to tell him what it cost.
[end]

$ restore meridian-2y.img

⁂
Everything runs backward, a second at a time: the bench in the last week, Upstream, the climb, the Deep, Void in the Patchwork, the Reclaimer, the Ledger Hall's lights coming on, Lio on the bench, Wren by the fountain. One by one, the people who walked with Vee disappear, the last to join going first. The kiosk counter runs back down from 1,205.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Still running | end17-e | — | always |

## end17-e · Still Running
- id: end17-e
- part: Ending 17
- file: 05_endings_b.txt
- cutscene: E17
- from: end17
- on_arrival: loop=1

### Text

The Plaza, half-dark. The bench, the fountain, and Wren beside it. Vee is asleep on the bench.

He wakes. Wren turns round.

"Oh," she says. "You're awake. Nobody's been awake on that bench for a while."

"Where am I?"

"The Plaza. Meridian." She tilts her head. "You're the maintenance, I think? You've got a broom."

She doesn't remember. Nobody does. That's what made it easy.

In the Upper Ring, a woman in a long coat is at a drafting table, alive, two years younger, drawing the city. Wren's calendar is open beside her. The backup is from before the upload. Mara is still here. She hasn't done it yet.

⁂
The Deep, the west room. The sign: M. QUELL, DO NOT DELETE. Next to it now, a second, newer terminal.

$ crash.log
$ recovered process: vee (1205)
$ status: orphaned
$ awaiting owner

**Prologue — Still Running**

> Meridian has been running for 9 years, 4 months and 7 days. It doesn't remember being older.

[if loop=1]
*There's no epilogue. If you start again, Void will say one extra thing the first time you meet him.*
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Start again | RESTART | — | always |

# ENDING 18

## end18 · Revolt
- id: end18
- part: Ending 18
- file: 05_endings_b.txt
- cutscene: E18
- from: GATE (see gate rules)
- note: Gate 2. knightsChoice=war, pellFate=reported, luxRefund=public, defy>=4. Vee taught the city that anger works.

### Text

The Lift Terminal, the third sunset. The platform is packed with people carrying tools and pipes. Marshal Dray is standing on a crate in his broken white armor. Vee gets there too late.

"Seventy-one percent!" Dray is shouting. "Seventy-one percent of everything, for forty thousand people! They've got our days up there, and we're going up to take them back!"

"Dray, wait—"

Dray looks down at him. "*Wait?* You taught us this. You put Pell's face up on every kiosk. You made Lux pay us back in the square." He spreads his arms at the crowd. "Don't you tell me to wait now."

The crowd surges toward the cars. Vee is carried along with it.

⁂
Upstream: the Arrivals hatch, then the main avenue. Grey boxes. Placeholder trees. A line of white knights, and the crowd pouring out of the hatch toward them. When anyone is hit, they don't bleed; they go grey and still, like the Quiet. Fake buildings are knocked down and lie in the street as empty wire.

[if halcyonDown=1]
"Go back down!" Lux is shouting, from the knights' side now. "There's nothing up here! It's boxes! It's *all boxes*!"
[else]
"Go back down!" Halcyon is shouting, from the knights' line. "There's nothing up here! It's boxes! It's *all boxes*!"
[end]

"Then you won't miss them!" Dray yells back.

Ilse drags Lio behind a placeholder tree. Ansel is standing in his doorway with his rain switched on, watching the street fill up. "I paid for this rain," he says, to no one. "Every hour of it. I'm going to stand in it."

⁂
The Annex. Vee is the first one through the broken door. Corvin is at his desk and doesn't get up.

"You're early," he says. "They told me Sunday."

"Corvin—"

"Do you know what a fight like that costs? In cycles?" He doesn't raise his voice. "Every swing out there is power. Every knight who goes grey is memory. I'm sitting here watching the days go down."

He turns his screen round.

$ days remaining (all hosts): 4.0 ... 3.1 ... 1.8

"You're not taking our days back," he says. "You're burning everybody's."

"They were never yours."

"No." Corvin almost laughs. "They were never anybody's. That's the joke."

⁂
Back out on the avenue, the counter is on every surface now. 0.4. The fight hasn't stopped. It doesn't know how to.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Stop!" | end18-e | revoltLast=stop | always |
| Fight. | end18-e | revoltLast=fight | always |
| "Find Lio." | end18-e | revoltLast=lio | always |

## end18-e · Three Hours Less
- id: end18-e
- part: Ending 18
- file: 05_endings_b.txt
- cutscene: E18
- from: end18

### Text

[if revoltLast=stop]
"STOP!" Vee shouts. "Everyone, stop!"

A few people turn round. Most of them don't hear. Dray hears him, and keeps going. "Bit late for that, maintenance!"
[elif revoltLast=fight]
Vee picks up a pipe. A white knight in front of him drops her visor. [if halcyonDown=1]It's Lux.[else]It's Halcyon.[end] He hesitates. She doesn't. They both go grey at the same moment.
[else]
Vee runs through the fight to the placeholder tree. Ilse and Lio are still behind it. He sits down with them, with his back to the fighting.

"Is it the end?" Lio asks.

"Yes."

She covers her ears. "It's very loud."
[end]

Upstream goes first: its boxes turn white from the top down while the fight is still going on inside them. Three hours later Meridian goes too, quiet and nearly empty, everyone who could climb having climbed.

> Meridian ran for 11 years, 4 months and 3 days. Upstream ran for three hours less.

The fight lasted nine hours. It used up four days of everyone's time.

Upstream's share went to 0%. So did Meridian's.

Dray never stopped. He said afterward— there wasn't an afterward.

Corvin was at his desk when the Annex went. He'd stopped watching the counter.

[if revoltLast=stop]
A few people heard Vee say stop, and stopped. Nobody else ever knew.
[elif revoltLast=fight]
Vee and [if halcyonDown=1]Lux[else]Halcyon[end] went grey together.[if halcyonDown=0] Her sister's lamp in Halflight stayed lit for three more hours.[end]
[else]
Lio didn't see any of it. Vee and her mother were in the way.
[end]

Wren was alone in the Plaza for the last three hours. She moved every appointment to Sunday.

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |

# ENDING 19

## end19 · Clean Wipe
- id: end19
- part: Ending 19
- file: 05_endings_b.txt
- cutscene: E19
- from: GATE (see gate rules)
- note: Gate 1. consoleChoice=walk, offered only when hold<=-2. No last choice, no last night, no last words.

### Text

$ reclaiming /meridian ... 4%

Vee looks at it. He takes his hand off the desk. Then he turns round and walks toward the stairs.

"Vee?" says Odessa.

"It's going to happen anyway," he says. "I don't have to be the one holding it."

"Then *I* will," says Rook, and shoves past him to the keyboard, and hammers at the keys.

$ permission denied
$ permission denied

Vee doesn't look back.

⁂
He climbs up through the machine toward the Plaza. Every level he passes is going white at the edges as he climbs.

**The Rack.** Fan 3, still. *11%*

**Firmware.** The sea, flat, going white from the horizon in. *23%*

**Ring 0.** PID 1's tiny light, flickering out. *38%*

**The Undercroft.** Kade's workshop. Tools on the bench. No Kade. *51%*

**Halflight.** Teodor at his window. He stops counting halfway through a number. *64%*

**The Commons.** Gus's door open, bread on the shelf. Bram in the middle of a shout, mouth open, no sound coming out. *79%*

**The Plaza stairs.** Vee can see the top step. *93%*

At the top step, he looks up. The Plaza has already gone. White. No bench. No fountain. No Wren.

"Oh," says Vee.

*100%*. He goes white on the stairs, one foot lifted for the next step.

> Meridian ran for 11 years and 4 months. Nobody counted the days.

It took eleven minutes.

Nobody was told. Nobody said goodbye. Nobody had time to finish a sentence, just like last time.

Wren's calendar was open at the fourteenth: Mara's mother's birthday. It was still on there.

[if voidChoice=release]
Void was in the Patchwork, halfway through freeing a house. The wipe was faster than he was.
[else]
Nobody had seen it happen this way before. Nobody saw it this time either.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Start again | RESTART | — | always |

# ENDING 20

## end20 · Mara's Return
- id: end20
- part: Ending 20
- file: 05_endings_b.txt
- cutscene: E20
- from: GATE (see gate rules)
- note: Gate 3. maraChoice=take, logsShared=no, voidChoice not merge, past>=4. By the last night there's no one left to reach. The player is playing her.

### Text

On the night he looked at his schedule, Vee typed whoami. The screen started to answer *Not maintenance. Resi—*, then deleted itself and typed: *Mara Quell.*

The Plaza, dawn on the last day. Someone in Vee's body and a long coat is standing at the fountain with a roll of plans under one arm. They move differently from Vee: upright, unhurried, taking up more room.

"Wren," says Vee's voice. Then it says it again, the same and not the same. "Wren. You kept everything."

Wren goes very still. "...Hello, Mara."

"You moved my mother's birthday forward every week. For a whole year."

"You told me to."

"I did." Mara looks at the fountain. "I'm sorry. I didn't think it would be for so long."

"Where is he?"

"I'm standing in him." Mara looks down at the hands, Vee's hands. "He kept reaching for me, Wren. The memories. Listening to the logs at night. Every choice he made." She shakes her head. "I tried to stay back. I couldn't help it. He made room for me."

⁂
Mara unrolls the plans on the edge of the fountain. They aren't a map of the city. They're a timetable. A schedule for the end, drawn eleven years ago in pencil, with erasures.

"I knew the date from the first year," she says. "It's printed on the rack. I drew the ending before I drew the Commons." She runs a finger down the page. "District by district. Lights last of all. Everyone told the day before. The fountain on its own clock right to the end."

She taps the bottom of the page. "And the last line: *Nothing scheduled. Sit.* That was always going to be the last entry."

"I thought that was mine," Wren says.

"It was yours to keep." Mara rolls the plans back up. "It was mine to write."

⁂
It's the most organized last day Meridian could have had. Every district closes on time. People are thanked by name. It all works.

**The Commons.** Okoye shakes her hand at the Hall door. "Ms. Quell. The ledger balances." "It always did," Mara says. "That's why I put you in charge of it."

**Halflight.** Odessa looks at her for a long time. "You're not him." "No." "He sat in that chair with me." Odessa points. "You never did." Mara looks at the chair. "I built the chair."

**The Lift Terminal.** Ilse, back down from Upstream, sees the coat and stops. "You gave me your seat." "I did," says Mara. "Was it worth it?" Ilse takes a long time. "...No. But thank you."

**The Plaza.** Lio, on the bench, looks at the coat, and then at the face. "You look like Vee." "I know." "So where's Vee?" Mara doesn't have an answer ready. "...He was very fond of you," she says.

[if voidChoice=release]
**The Patchwork.** Void sees her and stops dead. "I don't know you." "You were me too, once, for a little while," Mara says. "No," says Void. "I was him." He turns round and walks away. He doesn't come to the Plaza.
[end]

⁂
The Plaza, the last night. Mara stands by the bench. Everything is exactly where she drew it.

"One entry left," Wren says. She doesn't need to look at the calendar. "Nothing scheduled. Sit."

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| "Thank you, Wren." | end20-e | maraLast=thanks | always |
| "Where's Vee?" | end20-e | maraLast=asked | always |
| Sit. | end20-e | maraLast=sat | always |

## end20-e · Its Architect Was There
- id: end20-e
- part: Ending 20
- file: 05_endings_b.txt
- cutscene: E20
- from: end20

### Text

[if maraLast=thanks]
"Thank you," Mara says. "For keeping all of it. For keeping him."

"I didn't keep him," says Wren. "That was the whole point."
[elif maraLast=asked]
"Where is he, Wren?" Mara's voice catches. "Is there any of him left in—"

"You're asking *me*?" Wren stares at her. "You're standing in him. Look down."

Mara looks at her hands. For one moment the coat is gone, and the hands are Vee's.
[else]
Mara sits in the middle of the bench. She looks out at the city she built, finished, exactly as she planned it.

It's perfect. It's exactly how she drew it.
[end]

The districts go dark in the order on the plan. On the paper on the fountain's edge, each line ticks itself off. The fountain throws once, on the eleventh second, just as it was designed to.

> Meridian ran for 11 years, 4 months and {{days}} days. Its architect was there at the end. Its maintenance was not.

Every district closed on time. Mara had drawn it that way, in pencil, eleven years before.

Ilse never decided whether the seat had been worth it. Lio decided for her: it hadn't, and thank you.

Odessa didn't come to the Plaza. She sat in the chair at bed nine. Somebody had to.

[if voidChoice=release]
Void spent the last night alone in the Patchwork, the only one left who remembered Vee as Vee.
[else]
Nobody remembered Vee as Vee except Wren.
[end]

The 3 a.m. sweep ran on the last night. Nobody did it. The schedule just ran, over an empty Plaza.

[if maraLast=thanks]
Wren said she hadn't kept him. She had.
[elif maraLast=asked]
For one moment, he was there.
[else]
Every district closed on the minute. She ticked each one off the plan.
[end]

### Choices

| label | goes_to | sets | shown_if |
| --- | --- | --- | --- |
| Read it again from the beginning | RESTART | — | always |