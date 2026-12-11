# 4. Technical Skill Tree

Part of the [Bronson Book guitar curriculum v1.0](README.md).

Competencies are grouped into four tracks: **R** rhythm/accompaniment, **L** lead/melody (flatpicking), **E** ear and musicianship, and **F** fingerstyle/Latin. Each node lists its prerequisites, introductory exercises, the songbook entries that introduce and reinforce it, an observable mastery criterion (at the *solid* level unless stated) and where it transfers. Song numbers refer to the songbook IDs.

Tempos are written as quarter-note bpm for 4/4 and 2/4, and dotted-quarter bpm for 6/8, the same way the Backing Guitar page counts them. All thresholds are teaching heuristics (Rule F3).

## 4.1 Dependency map

```mermaid
flowchart LR
  subgraph Rhythm
    R1[R1 Pulse & strum] --> R2[R2 G-family chords]
    R2 --> R3[R3 Transitions]
    R3 --> R4[R4 Boom-chuck]
    R4 --> R5[R5 Alternating bass]
    R4 --> R7[R7 Waltz 3/4]
    R4 --> R9[R9 Polka 2/4]
    R4 --> R8[R8 Jig 6/8]
    R3 --> R6[R6 Two changes/bar]
    R5 --> R11[R11 Bass runs & walk-ups]
    R2 --> R10[R10 Open-D family & transposition]
    R6 --> R12[R12 Minor & modal]
    R10 --> R12
    R8 --> R19[R19 Irish session strum]
    R12 --> R19
    R11 --> R14[R14 Fills in rhythm]
    R6 --> R15[R15 Dominant 7ths]
    R15 --> R16[R16 F & barres]
    R16 --> R17[R17 Following a singer]
    R19 --> R18[R18 Dropped D backing]
    R4 --> R13[R13 Hornpipe swing]
    R4 --> R20[R20 Kick-offs & endings]
    R5 --> R21[R21 Rolling rhythm]
  end
  subgraph Lead
    L1[L1 Pick & tone] --> L2[L2 Alternate picking]
    L2 --> L3[L3 Adjacent crossings]
    L3 --> L4[L4 1st-position scales]
    L4 --> L5[L5 Song melodies]
    L4 --> L6[L6 Reel eighths]
    L3 --> L7[L7 Jig picking]
    L6 --> L8[L8 Arpeggios & skips]
    L6 --> L9[L9 Hammer/pull/slide]
    L8 --> L10[L10 Position shifts]
    L9 --> L11[L11 Triplets & ornaments]
    L6 --> L12[L12 Swing/dotted phrasing]
    L8 --> L15[L15 Pinches & double stops]
    L8 --> L13[L13 Crosspicking]
    L10 --> L14[L14 Variation & breaks]
    L11 --> L14
  end
  subgraph Ear
    E1[E1 Lilting] --> E4[E4 Phrase imitation]
    E2[E2 Hearing changes] --> E8[E8 Play with recordings]
    E3[E3 Form tracking] --> E8
    E4 --> E5[E5 Learn from recordings]
    E6[E6 Tune types] --> E7[E7 Modes]
    E8 --> E9[E9 Play with people]
    E5 --> E9
  end
  subgraph Fingerstyle
    F1[F1 Thumb + pinch] --> F2[F2 Arpeggio patterns]
    F2 --> F3[F3 Bossa thumb & syncopation]
    F4[F4 7th-chord vocabulary] --> F3
    F3 --> F5[F5 Chord-melody]
  end
  R4 --> F1
  E8 --> R20
  R6 --> L14
  E2 --> R6
  L8 --> R14
```

**How the branches meet (inferences, not demonstrated transfer):** R11 bass runs and L8 arpeggios both depend on knowing where chord tones are, and Fiddle Fingers (#56) trains both. Country Bluegrass Jam (#36) Level 3 is where rhythm turns into lead (R14). Celtic ear-learning (E4–E5) feeds bluegrass jam skills (E9). Bossa (F3) trains bass/chord independence that boom-chuck alone doesn't.

## 4.2 Rhythm and accompaniment track

| ID | Competency | Prerequisites | Introductory exercises | Introduced by | Reinforced by | Mastery criterion (solid) | Transfer |
|---|---|---|---|---|---|---|---|
| R1 | Pulse and steady strumming | — | Muted-string downstrokes with the page's metronome click, 60 s; count aloud "1 2 3 4" | Week 1 exercises; #53 | All | 60 s at 70 bpm with no lost beat, recorded and checked against the click | Everything |
| R2 | Open chords, G family (G, C, D, D7, Em, Am) | R1 | Place–strum–lift–replace ×10; string-by-string check for buzzes | #53, #4, #19 | #28, #36, #30 | Each shape formed from silence in ≤ 2 s with all strings ringing (pluck test) | 40+ songbook tunes via capo |
| R3 | Chord transitions | R2 | One-minute changes (count clean changes in 60 s); pivot/anchor fingers (G→D: ring finger stays; C→Am: two fingers stay) | #53, #4 | Every tune | ≥ 30 clean changes/min for each pair G–C, G–D, C–D, G–Em, Am–D; 16 consecutive changes on beat at 70 bpm | Everything |
| R4 | Boom-chuck (bass–strum) in 4/4 | R1–R3 | Bass on the root, strum on 2 and 4, on one chord, then G–C–D | #19, #36 L1, #4 | #2, #14, #24, #49, #101 (Hatfield pp. 12–13) | 90 s of #19 at 90 bpm with the page: correct root bass, distinct bass vs strum, no lost beat | Bluegrass, country, Ottawa Valley backing |
| R5 | Alternating bass | R4 | Root–5th alternation per chord (G: 6th→4th string; C: 5th→4th; D: 4th→5th) | #36 L1 (page toggle) | #19, #4, #30 | One full #36 loop at 90 bpm with alternating bass on every chord, matching the page | Waltzes, country, bass runs |
| R6 | Two changes per bar | R3 | Bar-split drill: G–C on beats 1/3; anticipation (lift on the "and" of 2) | #4 cadences, #29, #33 | #13, #43, #34, #47 | #29 at 100 bpm, every half-bar change on time | Polkas, hornpipes, Irish reels |
| R7 | Waltz 3/4 (bass–strum–strum) | R4 | Count "BOOM chuck chuck" aloud; alternate bass bar-by-bar | #30 | #5, #9 | Full #30 form (ABAB) at 100 bpm, one chord per bar, no lost beat | Country waltzes, airs |
| R8 | Jig 6/8 backing | R4, E6 | Say "ONE-two-three FOUR-five-six"; bass on 1, strum on 3, bass on 4, strum on 6 (page pattern); then the Irish D-U-D strum (R19) | #20, #26 | #3, #6, #21, #23, #32 | #3 backing at 90 bpm dotted-quarter; the dancer test passes (a jig, not a 4/4 shuffle) | All jigs |
| R9 | Polka 2/4 backing | R4 | Bass–strum on eighths; accent the off-beat | #28 | #29 | #28 at 110 bpm with clear off-beat accents | Polkas, slides, fast songs |
| R10 | Open D family and transposition (D, A, A7, G, Em, Bm substitute; capo ↔ open; Nashville numbers) | R2, R3 | Play one Nashville line (1–4–5) in G shapes, then D shapes; D–A, D–G, A–D changes | #49, #56 | #7, #33, #23, #47 | Any 1–4–5 chart from the page played in both G-family and D-family shapes; ≥ 30 D–A changes/min | Every key; session flexibility |
| R11 | Bass runs and walk-ups (G→C walk 0-1-2; D→G; the G run) | R5 | #36 bars 2, 4, 10; walk-ups between any two chords a 4th apart | #36 L2 | #5, #4, #30, #102, #103 (G runs and walks, Hatfield pp. 16–22) | Walk-ups land on beat 1 of the new chord in 4/4 loops at 90 bpm, 5/5 times | Country, bluegrass, Ottawa Valley |
| R12 | Minor and modal backing (i–♭VII, Dorian, Mixolydian ♭VII) | R6, R10 | Em–D, Am–G, D–C loops; sing the tonic over them | #51, #32, #6 | #41, #40, #25, #54, #44 | Back #41 and #32 with correct modal chords chosen **by ear**, 3 of 4 changes right on first hearing | Irish sessions; modal tunes |
| R13 | Hornpipe swing backing | R4, L12 | Swing the chuck ("long-short"); alternate bass in dotted feel | #54 | #43, #42, #17 | #54 backing with swing a listener can identify (recorded) | Hornpipes, schottisches, Ottawa Valley clogs |
| R14 | Fills inside rhythm (hammer-ons, pull-offs, slides, double-stop licks) | R11, L9 | #36 L3 bars 1, 5, 7; one fill per 4 bars only | #36 L3 | #31, #4, #103 (hammer-strumma, Hatfield p. 23) | #36 L3 at 80 bpm with fills that don't delay the next downbeat | Bluegrass and country rhythm |
| R15 | Dominant 7ths and secondary dominants (E7, A7, B7, G7) | R6 | Chain E7→A7→D7→G, one bar each | #5 | #57, #4, #52 | #5 verse with the E7–A7–D7 chain at 100 bpm, no gaps | Country, songs, airs |
| R16 | F and barre chords (Fmaj7 → mini F → full F; Bm) | R15 | Fmaj7 (xx3210) → F triad (xx3211) → full barre; daily 1-minute barre hold | #52 | #57, #38 (Dm), Regular-chords mode | Mini-F in #52 changes on time at 80 bpm; full barre is a year-2 target | Songs, Irish minor keys |
| R17 | Accompanying a singer (irregular phrase lengths) | R16, E3 | Sing and strum #51; follow a recording that stretches phrases | #51, #38, #52 | #48, #57 | #52 played under a recording without losing the singer through 4/4–6/4 changes | Songs, sessions |
| R18 | Dropped D accompaniment (DADGAD in year 2) | R19, R10 | Retune; D drone with moving top voice; D–G–A shapes in dropped D | Q3 module (external material) | #23, #47, #33 | Back one D jig and one D reel in dropped D at 2/3 of target tempo | Celtic guitar |
| R19 | Irish session strum (reel: D-U eighths with accents; jig: D-U-D D-U-D) | R8, R12 | Muted reel and jig strums at 60/80/100 bpm | #41, #6 | #3, #23, #29 | Reel and jig strums alternating every 8 bars on cue, no lost beat | Irish/Scottish sessions |
| R20 | Kick-offs and endings (make beat 1 unmistakable at the start; finish on a full strum on a strong beat) | R4, E8 | Start with a double strum on beat 1, or crash beat 1 and wait until beat 4 to come in; end with a double strum on a strong beat, or backbeat strums with no bass (Hatfield pp. 20–21) | Week 5; #36 | Every play-along from week 5; #101 Wabash Cannonball | Start and end three different tunes with the player at 90, the backing coming in clearly on beat 1, 5 of 5 times | Every jam, band and singer tune |
| R21 | Rolling rhythm (two bass notes, then two strums) | R5 | Bass–bass–strum–strum held on each basic chord, slowly; then swap between it and standard bass–strum every 4 bars (Hatfield pp. 24–26) | Week 22 | #105 Poor Wayfaring Stranger, #104 Banks of the Ohio, rolling waltz (Hatfield p. 28) | #105 Poor Wayfaring Stranger mixing standard and rolling rhythm at 80 with no lost beat | Slow songs, waltzes, backing a singer |

## 4.3 Lead and melody track

| ID | Competency | Prerequisites | Introductory exercises | Introduced by | Reinforced by | Mastery criterion (solid) | Transfer |
|---|---|---|---|---|---|---|---|
| L1 | Pick grip, tone, single notes | — | Open-string downstrokes, small motion from the wrist; listen for even volume | #53 | All | 4 open strings × 8 even downstrokes at 70 bpm, recorded, no clicks or misses | Everything |
| L2 | Alternate picking, one string | L1 | D-U eighths on one string at 60 → 90 bpm | #28 | #4 | 16 eighths at 90 bpm, even volume, strict D-U | Reels, hornpipes |
| L3 | Adjacent string crossing | L2 | Two-string D-U loops (outside and inside picking); #33 bar 1 "AFDF" fragment | #46, #33 | #7, #40 A part | #33 A-part bar 1 looped 8× at 80 bpm, no wrong strings | All fiddle tunes |
| L4 | First-position scales: G, D, A (capo 2), E Dorian, A minor | L3 | One-octave then two-octave scales in eighths; the page's warm-up scale for each tune | Page warm-ups | All melodies | Each scale up and down in eighths at 80 bpm, from memory | All keys in the book |
| L5 | Song melodies (quarters and eighths) | L1–L2 | Lilt, then find, then play phrase by phrase | #53, #4, #51 | #28, #9, #30, #57 | Full melody from memory with backing at the page default | Airs, songs |
| L6 | Continuous-eighth reel picking | L3, L4 | 4-bar "reel engine" (scale patterns in eighths); start on a downbeat after pickups | #46, #33 | #55, #7, #43, #41 | One AABB reel from memory at 90 bpm (tempo ratio ≥ 0.45 of a 200 bpm session reel) | All reels and hornpipes |
| L7 | Jig picking (D-U-D D-U-D) | L3, R8 | Open-string jig picking; say "jig-a-ty" | #26 | #3, #6, #23, #20 | #26 from memory at 70 bpm dotted-quarter with D-U-D directions kept | All jigs |
| L8 | Arpeggios, string skips and pedal patterns | L6 | Chord-shape arpeggios (D, G, A); #12 B-part pedal loop | #7, #56 | #12, #19, #44, #2 | #56 A part at 80 bpm; #12 B part at 70 bpm | Breaks, crosspicking |
| L9 | Hammer-ons, pull-offs, slides | L6 | Open-string H/P on 0-2, 0-3; slide 2→4 on one string | #36 L3, #23 | #35, #31 | Even H/P/slide pairs in time at 80 bpm, slurred note as loud as the picked one | Bluegrass fills; Celtic ornaments |
| L10 | Position shifting | L8 | Shift slides (2nd→5th position on one string); octave-displacement drill | #47 | #7 B, #32, #35 | #47 B part with planned shifts at 80 bpm, no gaps at shifts | Upper-register tunes |
| L11 | Triplets and Celtic ornament substitutes (picked triplets, hammer triplets, cuts as hammer-ons) | L9 | Triplet on one note (D-U-D), then scalar; "roll" = note–hammer–pull–note | #55, #43 | #23, #11, #42 | Triplet pickups in #43 at 80 bpm without rushing the following downbeat | Irish reels and jigs |
| L12 | Swing and dotted phrasing (hornpipe, march) | L6 | Same scale straight, then swung; dotted "e2e>f" pairs | #54 | #17, #43, #22 | Recorded #54 that a listener identifies as a hornpipe | Hornpipes, Scottish tunes |
| L13 | Crosspicking (3-string D-U-U / D-D-U patterns) | L8 | Rolls on G, C, D shapes at 60 bpm (external etude) | Q4 module (gap) | #4, #5 backing | One 8-bar crosspicked chord pattern at 80 bpm, even | Bluegrass, ballad backing |
| L14 | Variation and breaks | L10, L11, R6 | Add one variation per 8 bars (slide-in, passing note, rhythmic displacement); Hayes Griffith ideas | #33 (Q4), #35 | #7, #56 | Two different A-part versions of #33 played back to back | Jams, improvisation |
| L15 | Pinches and double stops | L8 | Two-string pinches in D and G shapes | #56, #35 | #36 L3 | #56 endings and #35 pickup clean at 80 bpm | Bluegrass breaks |

## 4.4 Ear and musicianship track

| ID | Competency | Prerequisites | Introductory exercises | Introduced by | Reinforced by | Mastery criterion | Transfer |
|---|---|---|---|---|---|---|---|
| E1 | Lilting/singing the tune | — (probably already strong) | Lilt the A part of a known tune; record and compare with the recording | Week 1 | Every melody | Lilt the A and B parts of a target tune in time with the page's melody | Ear-first learning |
| E2 | Hearing chord changes (I, IV, V, vi) | E1 | Page melody on, guitar off: call "1, 4, 5" aloud each bar; check against the grid | Week 2 | Every chart | 8 of 10 changes named correctly in an unseen 8-bar part | Jamming, fixing estimated charts |
| E3 | Form tracking (AABB, parts, road maps) | E1 | Count bars aloud with the page; tap a new section on its first downbeat | #19 | #2, #17, #38, #15 | Never lose the form in a full play-through of #2 (10 parts) | Sessions, sets |
| E4 | Phrase imitation by ear | E1 | Call-and-response: page loops one bar, you play it back without TAB | Week 2 | Weekly | 4-note phrases (wk 4) → 2-bar phrases (Q2) → 4-bar (Q3) copied in ≤ 3 tries | Learning by ear |
| E5 | Learning tunes from recordings | E4 | 0.5× / 0.75× speed buttons on the page; 2-bar chunks | #41 | #14, #13, #25 | Learn an 8-bar part in one week from audio only, then check against the sheet | Session repertoire growth |
| E6 | Tune-type discrimination (reel, jig, hornpipe, polka, waltz, march) | — (probably strong) | Verify in the diagnostic only | Diagnostic | — | 10/10 types identified from the page's recordings | Rhythm choice |
| E7 | Hearing modes (major, Dorian, Mixolydian, minor) | E6, R12 | Drone + scale; compare C♮/C♯ in #40 | #40, #41 | #6, #54, #50 | Correctly call the mode of 4 of 5 unseen tunes | Chord choice in sessions |
| E8 | Playing with recordings and recovering | E2, E3 | Intentional-stop drill: stop, then re-enter on the next downbeat | Week 5 | Weekly | Re-enter within 1 beat after a deliberate stop, 5/5 times | Jams |
| E9 | Playing with people (jam, session, duet) | E8, E5 | Duet with a friend or teacher; slow session | Q2 wk 26 | Q3–Q4 | Back 3 tunes in a live slow session without stopping | The overarching goal |
| E10 | Dynamics and phrasing | E1 | Play one 8-bar part at three dynamic levels; shape long notes | #9, #53 | #52, #57, #30 | A recorded air with audible phrase shaping (crescendo to the phrase peak) | Musical level everywhere |

## 4.5 Fingerstyle and Latin track

| ID | Competency | Prerequisites | Introductory exercises | Introduced by | Reinforced by | Mastery criterion | Transfer |
|---|---|---|---|---|---|---|---|
| F1 | Thumb bass + finger pinch | R4 | Thumb on roots (beats 1, 3) with fingers on 2, 4, using the boom-chuck you know | #51 (fingerstyle variant) | #38, #57 | #51 fingerstyle at 80 bpm, thumb steady | Songs, bossa |
| F2 | Arpeggio patterns (p-i-m-a, waltz p-i-m) | F1 | p-i-m-a on Am, C, G; waltz p-i-m on #30 | #30 (variant) | #9, #57 | #30 in a fingerstyle waltz at 90 bpm | Airs |
| F3 | Bossa thumb and syncopation | F1, F4 | Thumb on 1 and 3 while the fingers play the chord rhythm printed on #37's comp staff (hits on 1 and 2, then off-beat hits in the second half of the bar); slow loop on Am7 | #37 | — (gap) | #37 intro comp (5 bars) at 70 bpm, thumb never displaced | Syncopated accompaniment |
| F4 | Seventh-chord vocabulary (Am7, Dm7, E7, B7, Fmaj7, G7) | R15 | Shape drill; voice-leading pairs (Am7→B7, E7→Am7) | #37, #21 (Am7) | #22 | Shapes formed in ≤ 2 s | Bossa, country, airs |
| F5 | Chord-melody | F2, L10 | Melody note on top of a held chord shape, one note per bar | #57 (year 2) | #37 combined | Year 2 | Solo guitar |

## 4.6 Competencies the songbook does not adequately support

| Competency | Gap | Plan |
|---|---|---|
| **R11 the G run / bluegrass bass runs** | Only #36's walk-ups; no vocal bluegrass standard with G runs | **Covered** by the Hatfield manual: walks (pp. 16–19), G runs in five keys (p. 22), and the vocal standards added to the player as #101–#105 (weeks 14 and 25) |
| **R18 Dropped D / DADGAD** | No entry in an alternate tuning | Q3 exercise module; add one dropped-D arrangement |
| **R19 Irish session strum** | The page plays a boom-chick for every tune type, which is Ottawa Valley/old-time style, not Irish session style | Exercises from Q3; suggested page feature (file 10) |
| **L13 Crosspicking** | No crosspicking material | Q4 external etude; add a crosspicked arrangement (file 10) |
| **L14 Breaks/improvisation** | Only #35 models a guitar break | Variation exercises on #33; add one simple guitar break per year |
| **F1–F3 Beginner fingerstyle** | Fingerstyle jumps from nothing to bossa (#37 R6) | Fingerstyle variants of #51 and #30 |
| **Slip jigs (9/8), strathspeys, slides** | No examples, though they're common at Irish and Scottish sessions | Add one of each in year 2 |
| **Beginner bluegrass fiddle tunes the research names** (Angeline the Baker, Old Joe Clark, Whiskey Before Breakfast, Salt Creek, Boil Them Cabbage Down) | None in the book | File 10: recommended additions |
