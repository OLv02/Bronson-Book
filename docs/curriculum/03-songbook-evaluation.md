# 3. Complete Songbook Evaluation

Part of the [Bronson Book guitar curriculum v1.0](README.md). Scores use the rubric in [2. Difficulty and competency rubric](02-difficulty-rubric.md); skill codes (R4, L7, E3…) are defined in [4. Technical skill tree](04-skill-tree.md).

All **56 songbook entries (#2–#57)** are evaluated below. The same data is in [songbook-evaluation.csv](songbook-evaluation.csv) for sorting and filtering.

## How these scores were produced

- **Sources inspected for every entry:** the chord chart and "easiest way" notes from the songbook file, the chord grid the Backing Guitar page plays, and the Nashville line.
- **Melody metrics** were computed from the stored melody notation for the 43 tunes that have it (note count, notes per beat, range on guitar, notes above first position, string-change rate, string skips, leaps, triplets, rolls, grace notes, accidentals). These numbers are quoted in the *Technical challenges* field.
- **Sheet images were read directly** for the entries without stored notation (#40–46) and for the guitar-specific or unusual arrangements (#24, #35, #36, #37, #38).
- **R** = rhythm/accompaniment difficulty, **M** = melody difficulty, both 1–10 at the *solid* standard (see the rubric) at a learning tempo. **Overall** = round(0.35 × R + 0.65 × M); for a rhythm-only study it equals R. Melody is weighted more because it is usually the binding constraint; the R and M columns are more useful than the composite.
- **Role and phase** are given separately for rhythm and melody, because many tunes are a year-1 rhythm tune but a year-2 melody tune.

## Summary table

| ID | Title | Form · time | Key (capo) | R | M | Overall | Class | Rhythm role | Melody role | Confidence |
|---:|---|---|---|---:|---:|---:|---|---|---|---|
| 2 | The Mason's Apron | Reel · 4/4 | A major; capo 2 (G, Am, D shapes) | 3 | 8 | 6 | Reinforcement | Reinforcement · Q1 wk 8 | Deferred · Year 2 | High |
| 3 | The Irish Washerwoman | Jig · 6/8 | G major; no capo (G, C, D, Am) | 3 | 4 | 4 | Core | Core · Q1 wk 11 | Core · Q2 wk 18–19 | High |
| 4 | Redwing | Song: verse 16 bars (2 endings) + chorus 16 bars · 4/4 (barn dance) | G major; no capo (G, C, D, A5/A7) | 3 | 2 | 2 | Core | Core · Q1 wk 2 | Core · Q1 wk 3–5 | High |
| 5 | The Tennessee Waltz | Waltz: verse 16 + bridge 16 · 3/4 | D major; capo 7 (G-shape) or open D | 4 | 3 | 3 | Core | Core · Q2 wk 22 | Recreational · Q2+ | High |
| 6 | Swallowtail Jig | Jig · 6/8 | E Dorian; no capo (Em, D, B5) | 3 | 5 | 4 | Core | Core · Q3 wk 27 | Core · Q3 wk 27–28 | High |
| 7 | Saint Anne's Reel | Reel · 4/4 | D major; no capo (D, G, Em, A5→A) | 3 | 5 | 4 | Core | Core · Q2 wk 23 | Core · Q2 wk 23–24 | High |
| 8 | The Maid Behind The Bar | Reel · 4/4 | D major; capo 7 (G, C, D, Am) | 3 | 7 | 6 | Reinforcement | Reinforcement · Q3 | Deferred · Year 2 | Medium-low |
| 9 | Ashokan Farewell | Waltz · 3/4 | D major; no capo (D, G, Em, A7, C) | 3 | 4 | 4 | Recreational | Reinforcement · Q2–Q3 | Recreational · Q3 | High |
| 10 | Mason's Apron (The Session #74) | Reel · 4/4 | A major; capo 2 (chart borrowed from #2) | 3 | 8 | 6 | Deferred | Covered by #2 | Deferred · Year 2 (with #2) | High that it is a duplicate (verified by comparing note data) |
| 11 | The Silver Spear | Reel · 4/4 | D major; capo 7 (G, C, D, D7, Am) | 3 | 7 | 6 | Reinforcement | Reinforcement · Q3 | Deferred · Year 2 | Medium |
| 12 | The Devil's Dream | Reel · 4/4 | A major; capo 2 (G, Am, C, D) | 3 | 7 | 6 | Stretch | Reinforcement · Q2 | Stretch · Q4 wk 46 (B part) | High |
| 13 | Father Kelly's | Reel · 4/4 | G major; no capo (G, C, Am, D, D7, Em) | 4 | 6 | 5 | Reinforcement | Reinforcement · Q2–Q3 | Stretch · Q4 | High |
| 14 | Reel de Montréal / Reel de Sherbrooke | AABB (A = Montréal in G · 4/4 | G → D; capo 7 (C then G shapes) | 3 | 5 | 4 | Reinforcement | Reinforcement · Q1 wk 9 | Reinforcement · Q4 wk 50 (ear-learning capstone) | High |
| 15 | The Road to Errogie | A A B (B is 16 bars) · 4/4 | G major; no capo (G, C, D, Em) | 4 | 6 | 5 | Deferred | Stretch · Q4 | Deferred · Year 2 | High (chart); medium (melody setting) |
| 16 | Rannie MacLellan | Reel · 4/4 | D major; capo 7 (G, Am, C, Em, D) | 5 | 7 | 6 | Deferred | Stretch · Q4 | Deferred · Year 2 | Medium |
| 17 | Maple Sugar | Road map AABBAACC; C part in E · 4/4 (dotted) | A major; capo 2 (G, D, C; D shape for C part) | 3 | 6 | 5 | Core | Core · Q4 wk 40 | Core · Q4 wk 40–41 | High |
| 18 | Bert Ferguson | Jig · 6/8 | A major; capo 2 (G, C, D, Am) | 3 | 5 | 4 | Reinforcement | Reinforcement · Q3 wk 30 | Reinforcement · Q4 (optional) | Medium-low |
| 19 | Big John McNeil | Reel · 4/4 | A major; capo 2 (G, C, D7) | 2 | 7 | 5 | Core | Core · Q1 wk 3 | Deferred · Year 2 (B-part pedal as a Q4 etude) | High |
| 20 | Shady Nook | Jig · 6/8 | G major; no capo (G, C, D7, Em) | 2 | 4 | 3 | Core | Core · Q1 wk 10 | Reinforcement · Q2 | High (chart); medium (no audio) |
| 21 | Irishman's Heart to the Ladies | Jig · 6/8 | A major; capo 2 (G, C, Am7, D7) | 3 | 5 | 4 | Reinforcement | Reinforcement · Q2 | Reinforcement · Q3 | High |
| 22 | Memories of Father Angus MacDonnell | AABB (A1/A2 · 4/4 (dotted) | G major; no capo (G, C, D, D7, Em, Am7) | 6 | 6 | 6 | Stretch | Stretch · Q4 wk 49 (optional) | Deferred · Year 2 | High |
| 23 | The Frost Is All Over / Done | Jig · 6/8 | D major; no capo (D, G, A7) | 2 | 5 | 4 | Core | Core · Q3 wk 30 | Core · Q3 wk 30–31 | High |
| 24 | Rubber Dolly (Back Up and Push) | A1 A2 B1 B2 (melody file) · 4/4 | F major; capo 5 (C, G shapes) | 2 | 3 | 3 | Reinforcement | Reinforcement · Q1 wk 9 | Recreational · Q1–Q2 | Medium |
| 25 | The Ale Is Dear | A A B (short) · 4/4 | B minor; capo 2 (Am, G, Em, C) | 3 | 5 | 4 | Reinforcement | Reinforcement · Q2 wk 24 | Reinforcement · Q4 (ear-learning) | High |
| 26 | Cock of the North | Jig · 6/8 | D major; capo 7 (G, C, D) or open D/G/A | 2 | 4 | 3 | Core | Reinforcement · Q1 wk 10 | Core · Q1 wk 10–11 | High |
| 27 | The High Road to Linton | Songbook melody has 2 parts (sheet shows 4) · 4/4 | A major; capo 2 (G, C, D, Em) | 2 | 5 | 4 | Reinforcement | Reinforcement · Q3 wk 31 | Reinforcement · Q4 (optional) | Low-medium |
| 28 | I'll Tell Me Ma | A B (8 + 8) · 2/4 | G major; no capo (G, C, D7) | 2 | 3 | 3 | Core | Core · Q1 wk 4 | Core · Q1 wk 4–5 | High |
| 29 | John Ryan's Polka | A B (8 + 8; usually played AABB) · 2/4 | D major; open D or capo 7 (G, C, D, Em, Am) | 4 | 3 | 3 | Core | Core · Q2 wk 17 | Core · Q2 wk 17 | High |
| 30 | My Cape Breton Home | Waltz · 3/4 | G major; no capo (G, C, D, Am, Em) | 2 | 4 | 3 | Core | Core · Q1 wk 9 | Recreational · Q2–Q3 | High |
| 31 | Orange Blossom Special | Train-intro vamp + break · 4/4 (cut-time feel) | E major; capo 2 (D7, D, A shapes) | 3 | 3 | 3 | Recreational | Recreational · Q2 wk 25 | Recreational · Q2 | Medium |
| 32 | The Rakes of Kildare | Jig · 6/8 | A Dorian/minor; no capo (Am, G, Em) | 2 | 5 | 4 | Reinforcement | Reinforcement · Q2 wk 24 | Reinforcement · Q3 wk 36 (position-shift practice) | High |
| 33 | The Soldier's Joy | Reel · 4/4 | D major; open D (D, G, A; full: Bm, Em, E7) or capo 7 | 4 | 4 | 4 | Core | Core · Q2 wk 15–16 | Core · Q2 wk 15–16; break Q4 wk 44 | High |
| 34 | The Wind That Shakes the Barley | Reel · 4/4 (cut) | D major; capo 7 (G, C, D) | 3 | 6 | 5 | Reinforcement | Reinforcement · Q3 wk 32 | Deferred · Year 2 | High |
| 35 | St. Anne's Reel (Hayes Griffith Guitar Arrangement) | Reel · 4/4 | D major; no capo | 3 | 7 | 6 | Stretch | (as #7) | Stretch · Q4 wk 49 (A part); full · Year 2 | High |
| 36 | Country Bluegrass Jam in G | 12-bar loop (G×4 · 4/4 | G major; no capo | 4 | n/a | 4 | Core | Core · Q1 wk 5 (L1) → Q2 wk 14 (L2) → Q2 wk 25 (L3) | n/a | High |
| 37 | Água de Beber | Intro + A sections + coda (4 pages) · 4/4 (bossa) | A minor; standard tuning | 6 | 5 | 5 | Core | Core (secondary strand) · Q4 wk 42–43 | Recreational · Q4 (intro melody); solo chord-melody Deferred · Year 2 | Medium |
| 38 | Kettle Valley Line | Verse with D.S. al Fine (A A B A) · 2/2 (cut) | A minor; capo 3 to match a recording (unconfirmed) | 2 | 3 | 3 | Recreational | Recreational · Q1 wk 6 | Recreational | Medium |
| 39 | How Insensitive | Unknown (sheet not saved) · 4/4 (assumed) | Unknown (often D minor) | 7 | 5 | 6 | Deferred | Deferred · Year 2 | Deferred · Year 2 | Low |
| 40 | Growling Old Man and Grumbling Old Woman | AABB (16 bars each; A is a 4-bar figure ×4) · 2/2 (half = 80) | A Dorian → A Mixolydian (Am, G, A, Em) | 3 | 4 | 4 | Core | Reinforcement · Q3 wk 34 | Core · Q3 wk 34 (A part) | Medium-high |
| 41 | The Tarbolton | Reel · 2/2 | E Dorian; no capo (Em, D, G) | 2 | 5 | 4 | Core | Core · Q3 wk 29 | Core · Q3 wk 29 | High |
| 42 | Rambler's Hornpipe / Old French | Hornpipe · 4/4 | D major; no capo | 3 | 5 | 4 | Reinforcement | Reinforcement · Q3 | Reinforcement · Q4 | Medium |
| 43 | Fisher's Hornpipe | Hornpipe · 4/4 | D major; no capo (D, G, A) | 3 | 5 | 4 | Core | Core · Q3 wk 33 | Core · Q3 wk 33 | High |
| 44 | Fiddler's Despair | Reel · 4/4 | E minor; no capo | 3 | 6 | 5 | Stretch | Reinforcement · Q4 | Stretch · Q4 wk 46 (optional) | Medium |
| 45 | Reel Béatrice | AABB + C (C part 16 bars) · 4/4 | A minor → C major; no capo (Am, Dm, E, C, G) | 4 | 6 | 5 | Stretch | Stretch · Q4 wk 41 (optional) | Deferred · Year 2 | Medium-high |
| 46 | Spootiskerry | A A B (B is 16 bars) · 2/2 | G major; no capo (G, D, C, Em) | 3 | 3 | 3 | Core | Core · Q1 wk 12 | Core · Q1 wk 12 – Q2 wk 14 | High |
| 47 | Bonnie Kate | Reel · 4/4 | D major; open D or capo 7 (G, C, D7) | 3 | 5 | 4 | Core | Core · Q3 wk 36 | Core · Q3 wk 36 | Medium-high |
| 48 | The Irish Rover | Verse/chorus (not yet notated) · Unknown (fast 4/4) | Unknown (commonly D or G) | 3 | 3 | 3 | Recreational | Recreational (once notated) | Recreational | Low |
| 49 | The Spey in Spate | Reel · 4/4 | D major; no capo (D, Em, A7) | 2 | 7 | 5 | Core | Core · Q1 wk 7 | Deferred · Year 2 | High |
| 50 | Paddy on the Turnpike | Reel · 4/4 | G Dorian; capo 5 suggested (Dm, D, C, Am, A shapes) | 4 | 7 | 6 | Deferred | Stretch · Q4 | Deferred · Year 2 | Medium |
| 51 | Farewell to Nova Scotia | Verse/chorus (same music) · 4/4 | A minor (written in C); no capo (C, Am, G) | 2 | 3 | 3 | Core | Core · Q1 wk 6 | Core · Q1 wk 6 | High |
| 52 | The Parting Glass | Verse ×2 written out; mixed 4/4 and 6/4 · 4/4 + 6/4 | B minor; capo 2 suggested (Am, F, C, Dm, G7, E7, Em) | 5 | 4 | 4 | Core | Core · Q3 wk 38 | Reinforcement · Q3–Q4 | Medium-high |
| 53 | Blooming Heather / Go Lassie Go (Wild Mountain Thyme) | Verse (A A + ending) · 4/4 (often sung in 3/4: confirm) | G major; no capo (G, C, Em, Am) | 2 | 2 | 2 | Core | Core · Q1 wk 1 | Core · Q1 wk 1–2 | High |
| 54 | Cuckoo's Nest | Hornpipe · 4/4 (swung) | D major (Mixolydian colour); no capo (D, A, C, G) | 3 | 5 | 4 | Core | Core · Q3 wk 32 | Core · Q3 wk 32 | High |
| 55 | Temperance Reel | Reel · 4/4 | G major; no capo (G, Em, D) | 2 | 4 | 3 | Core | Core · Q2 wk 20 | Core · Q2 wk 20 | High (chord placement is an editorial combination of two settings) |
| 56 | Fiddle Fingers | Reel · 4/4 | D major; no capo (D, G, A) | 2 | 6 | 5 | Core | Core · Q1 wk 7 | Core · Q3 wk 35 | High |
| 57 | Danny Boy (Londonderry Air) | A B (16 + 16) · 4/4 (slow) | G major; no capo | 6 | 4 | 5 | Stretch | Stretch · Q4 wk 48 | Stretch · Q4 wk 48 | High |

**Classification count:** Core 28, Reinforcement 13, Stretch 6, Recreational 4, Deferred 5 (56 total). Class is the song's highest year-1 role; see [5. Repertoire classification](05-repertoire-classification.md) for the reasoning.

**Overall difficulty distribution:** 2: 2, 3: 13, 4: 20, 5: 11, 6: 10.

## Song-by-song evaluations

### #2 The Mason's Apron

**Irish/Scottish reel (Canadian session staple)** · Reel, 5 parts, each repeated (1 1 2 2 … 5 5) · A major; capo 2 (G, Am, D shapes) · 4/4  
**Rhythm 3 · Melody 8 · Overall 6** · Class: **Reinforcement** · Confidence: High: sheet chords and full notation

| Field | Evaluation |
|---|---|
| Primary skills | Rhythm: form stamina (ten 8-bar parts over one chord loop); boom-chuck endurance |
| Secondary skills | Melody (later): string-skipping arpeggios and open-string pedal variations in parts 4–5 |
| Prerequisites | Rhythm: R2, R4, E3. Melody: L6, L8, L10 |
| Technical challenges | Melody: 600 notes, 97 leaps of a 5th or more; part 4 'aeee' pedal figures and part 5 'AceA cecA' arpeggios need string skips; 42 notes above first position without capo. Rhythm: losing your place across ten identical-sounding parts |
| Simplification potential | Rhythm only in year 1. Melody: part 1 as a skeleton (beat 1 and beat 3 notes only) |
| Transferability | Same G–Am–D loop as Devil's Dream; part-counting transfers to every multi-part tune |
| Learning value | High (rhythm now; melody in year 2) |
| Recommended phase (rhythm) | Reinforcement · Q1 wk 8 |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Chord chart from sheet; melody notation is the 5-part setting. #10 stores the identical melody. |

### #3 The Irish Washerwoman

**Irish jig (also a Canadian old-time and stepdance standard)** · Jig, AABB, 8-bar parts · G major; no capo (G, C, D, Am) · 6/8  
**Rhythm 3 · Melody 4 · Overall 4** · Class: **Core** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Jig picking (D-U-D D-U-D); 6/8 backing with two chords in some bars |
| Secondary skills | Am as the ii chord; arpeggio outlines that skip a string |
| Prerequisites | R8, L7, L3, E6 |
| Technical challenges | A part 'BGG DGG' rocks across three adjacent open strings (B, G, D), keeping D-U-D on every group. B part bar 6 'CGG B,GG' is the real skip: A string to G string over the D string. Bar 7 'cBc Adc' reverses direction inside a group |
| Simplification potential | Play only the first note of each 3-note group over the backing, then fill in one bar at a time |
| Transferability | Every G-major jig (Shady Nook, Cock of the North in G); the same group-rocking motion, now with a true skip, is Swallowtail's 'GEE BEE' |
| Learning value | Very high |
| Recommended phase (rhythm) | Core · Q1 wk 11 |
| Recommended phase (melody) | Core · Q2 wk 18–19 |
| Arrangements evaluated | Single arrangement. |

### #4 Redwing

**North American popular song (1907) played as an old-time/bluegrass jam tune** · Song: verse 16 bars (2 endings) + chorus 16 bars · G major; no capo (G, C, D, A5/A7) · 4/4 (barn dance)  
**Rhythm 3 · Melody 2 · Overall 2** · Class: **Core** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | First full melody: half and quarter notes in G, first position; I–IV–V plus the II chord (A) |
| Secondary skills | Chromatic passing notes in the chorus; counting long held notes; singing |
| Prerequisites | R2, R4, L1, L2 |
| Technical challenges | Verse bar 7 A5/A chord (II); chorus bar 8 chromatic 'g f =f'; held notes of 3 and 4 beats (the chorus ties a B across bars) must be counted |
| Simplification potential | A5 power chord at first, A7 by week 6. Melody in quarter notes only |
| Transferability | II–V–I motion (A→D→G) recurs in Tennessee Waltz and Danny Boy; standard jam tune |
| Learning value | Very high |
| Recommended phase (rhythm) | Core · Q1 wk 2 |
| Recommended phase (melody) | Core · Q1 wk 3–5 |
| Arrangements evaluated | Single arrangement. |

### #5 The Tennessee Waltz

**Country waltz (1946)** · Waltz: verse 16 + bridge 16 · D major; capo 7 (G-shape) or open D · 3/4  
**Rhythm 4 · Melody 3 · Overall 3** · Class: **Core** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | 3/4 bass-strum-strum; dominant-7 chain E7→A7→D7→G (secondary dominants) |
| Secondary skills | Country bass walks between chords; B7 shape in the bridge |
| Prerequisites | R7, R15, R3 |
| Technical challenges | Verse bars 6–8: G–E7–A7–D7, one per bar. B7 is a four-finger shape. Open-D version needs F#7 (barre), so start with capo 7 |
| Simplification potential | One-finger E7 and A7 cheats (songbook); hold G for B7 at first |
| Transferability | Secondary-dominant chains in Danny Boy and Redwing; country waltz backing for any vocal |
| Learning value | High for the country strand |
| Recommended phase (rhythm) | Core · Q2 wk 22 |
| Recommended phase (melody) | Recreational · Q2+ |
| Arrangements evaluated | Single arrangement; the songbook chart's F#5 is replaced by B7 on the page. |

### #6 Swallowtail Jig

**Irish jig** · Jig, AABB · E Dorian; no capo (Em, D, B5) · 6/8  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Core** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Minor/modal jig backing; E Dorian melody in first position |
| Secondary skills | B5→Bm→B7 as the dominant; string skips |
| Prerequisites | R8, R12, L7, L4 (E Dorian) |
| Technical challenges | A part 'GEE BEE': every bar skips from E (D string) to B (open B). B part 'Bcd e2f' climbs to f♯ on the high E. B part bar 4 'edB d3' needs a full-length dotted quarter |
| Simplification potential | Pedal version: E on beats 1 and 4, melody notes only on strong beats |
| Transferability | E minor/Dorian tunes (Tarbolton, Fiddler's Despair); the skip recurs in Irish Washerwoman |
| Learning value | High |
| Recommended phase (rhythm) | Core · Q3 wk 27 |
| Recommended phase (melody) | Core · Q3 wk 27–28 |
| Arrangements evaluated | Single arrangement. |

### #7 Saint Anne's Reel

**French-Canadian reel (Ottawa Valley, bluegrass and Irish jams)** · Reel, AABB · D major; no capo (D, G, Em, A5→A) · 4/4  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Core** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Open-D-family backing; continuous-eighth reel melody with arpeggio string crossings |
| Secondary skills | High B-part register (up to b, 7th fret on high E); G♯ chromatic |
| Prerequisites | R10, L6, L3, L8 |
| Technical challenges | A part bars 2 and 4 'A2FA DAFA' and bar 3 'B2GB EBGB' cross three strings. B part bar 2 'Bggf' leaps a 6th. B part bar 4 'baa^g abag' reaches the 7th fret |
| Simplification potential | Play B-part bar 4 an octave lower, or in 4th position later. Rhythm: A5 → full A |
| Transferability | Template for D reels; arpeggio crossings recur in Fiddle Fingers and Devil's Dream. #35 is the advanced version |
| Learning value | Very high (a session standard in all three traditions) |
| Recommended phase (rhythm) | Core · Q2 wk 23 |
| Recommended phase (melody) | Core · Q2 wk 23–24 |
| Arrangements evaluated | Fiddle setting here; #35 is a separate guitar arrangement of the same tune. |

### #8 The Maid Behind The Bar

**Irish reel** · Reel, AABB · D major; capo 7 (G, C, D, Am) · 4/4  
**Rhythm 3 · Melody 7 · Overall 6** · Class: **Reinforcement** · Confidence: Medium-low: chord timing estimated; no saved sheet or audio

| Field | Evaluation |
|---|---|
| Primary skills | Irish session reel backing (verify the estimated chart by ear) |
| Secondary skills | Melody (later): dense eighths with high-register runs |
| Prerequisites | Rhythm: R6, R10. Melody: L6, L10, L11 |
| Technical challenges | No sheet saved, so chord timing is estimated. Melody has 22 notes above first position and a 16-semitone leap; usually played with rolls |
| Simplification potential | Back it with D/G/A only and check each change against a recording |
| Transferability | Core Irish session repertoire |
| Learning value | Medium now, high later |
| Recommended phase (rhythm) | Reinforcement · Q3 |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Single arrangement. |

### #9 Ashokan Farewell

**Contemporary American fiddle waltz (Jay Ungar, 1982)** · Waltz, AABB (16-bar parts) · D major; no capo (D, G, Em, A7, C) · 3/4  
**Rhythm 3 · Melody 4 · Overall 4** · Class: **Recreational** · Confidence: High: chart and notation

| Field | Evaluation |
|---|---|
| Primary skills | Phrasing, dynamics and tone on a slow melody |
| Secondary skills | Low G on the 6th string; the C chord (♭VII) as a colour |
| Prerequisites | R7, L5, E10 |
| Technical challenges | Low-register leaps (up to 14 semitones); sustaining long notes cleanly; expression rather than speed |
| Simplification potential | Melody in quarter notes; backing with D/G/A7 |
| Transferability | Expressive control for airs (Danny Boy, Parting Glass) |
| Learning value | Medium-high (musicality) |
| Recommended phase (rhythm) | Reinforcement · Q2–Q3 |
| Recommended phase (melody) | Recreational · Q3 |
| Arrangements evaluated | Single arrangement. |

### #10 Mason's Apron (The Session #74)

**Irish/Scottish reel** · Reel, 5 parts · A major; capo 2 (chart borrowed from #2) · 4/4  
**Rhythm 3 · Melody 8 · Overall 6** · Class: **Deferred** · Confidence: High that it is a duplicate (verified by comparing note data)

| Field | Evaluation |
|---|---|
| Primary skills | None beyond #2 |
| Secondary skills | — |
| Prerequisites | As #2 |
| Technical challenges | Duplicate entry: stored melody is note-for-note identical to #2; no chords, sheet or audio of its own |
| Simplification potential | Merge with #2 |
| Transferability | As #2 |
| Learning value | Low as a separate entry |
| Recommended phase (rhythm) | Covered by #2 |
| Recommended phase (melody) | Deferred · Year 2 (with #2) |
| Arrangements evaluated | Duplicate of #2. |

### #11 The Silver Spear

**Irish reel** · Reel, AABB · D major; capo 7 (G, C, D, D7, Am) · 4/4  
**Rhythm 3 · Melody 7 · Overall 6** · Class: **Reinforcement** · Confidence: Medium: stretched chart

| Field | Evaluation |
|---|---|
| Primary skills | Irish backing in D |
| Secondary skills | Melody (later): triplets (9 in the notation), rolls, B part above 5th fret |
| Prerequisites | Rhythm: R10. Melody: L6, L10, L11 |
| Technical challenges | Chart was stretched (each entry over 2 bars), so timing is uncertain. 38 melody notes above first position |
| Simplification potential | Triplets as single notes; omit ornaments |
| Transferability | Ornament and triplet technique for all Irish reels |
| Learning value | Medium now, high later |
| Recommended phase (rhythm) | Reinforcement · Q3 |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Single arrangement. |

### #12 The Devil's Dream

**Reel (old-time, bluegrass, Canadian)** · Reel, AABBCC (3 parts) · A major; capo 2 (G, Am, C, D) · 4/4  
**Rhythm 3 · Melody 7 · Overall 6** · Class: **Stretch** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Picking-hand study: open-string pedal patterns |
| Secondary skills | Am-shape (Bm) backing; fast jam standard |
| Prerequisites | L6, L3, L8; R2 |
| Technical challenges | The highest string-change rate in the songbook (0.71 changes per note, measured in open position). A part 'eaga eaga' circles a pedal note at speed; B part 'ceAe ceAe' jumps from the G string to the open high E over the B string (43 skips in all) |
| Simplification potential | Loop one bar of each pedal pattern slowly; play beats 1 and 3 only, then fill |
| Transferability | Same mechanics as Big John McNeil's B part, Mason's Apron parts 4–5, Fiddler's Despair |
| Learning value | High as a targeted crossing etude |
| Recommended phase (rhythm) | Reinforcement · Q2 |
| Recommended phase (melody) | Stretch · Q4 wk 46 (B part) |
| Arrangements evaluated | Single arrangement. |

### #13 Father Kelly's

**Irish reel** · Reel, AABB · G major; no capo (G, C, Am, D, D7, Em) · 4/4  
**Rhythm 4 · Melody 6 · Overall 5** · Class: **Reinforcement** · Confidence: High: sheet chords, notation, three recordings

| Field | Evaluation |
|---|---|
| Primary skills | Two-chord bars in G at reel tempo |
| Secondary skills | Three recordings (Melody 90, Harmony 90, Slow 64): the best feedback set in the book; a harmony line for ensemble work |
| Prerequisites | R6, L6, L10 |
| Technical challenges | 18 melody notes above first position; 4 accidentals; A-part bars 1 and 5 change mid-bar |
| Simplification potential | Slow 64 track; G/C/D only |
| Transferability | Playing along with the harmony recording trains ensemble listening |
| Learning value | High |
| Recommended phase (rhythm) | Reinforcement · Q2–Q3 |
| Recommended phase (melody) | Stretch · Q4 |
| Arrangements evaluated | Single arrangement; melody and harmony recordings. |

### #14 Reel de Montréal / Reel de Sherbrooke

**Québécois reel medley** · AABB (A = Montréal in G, B = Sherbrooke in D) · G → D; capo 7 (C then G shapes) · 4/4  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Reinforcement** · Confidence: High: sheet chords, notation, two recordings

| Field | Evaluation |
|---|---|
| Primary skills | Key change inside a medley; two chords per part |
| Secondary skills | Main and Slow recordings; repertoire close to Ottawa Valley playing |
| Prerequisites | R2, R4 (R10 for the open version) |
| Technical challenges | Hearing the modulation and switching shape families; the 'Fdim' cheat; 20 melody notes above first position |
| Simplification potential | Capo 7: C/G for Montréal, G/D for Sherbrooke |
| Transferability | Session sets change key between tunes |
| Learning value | High |
| Recommended phase (rhythm) | Reinforcement · Q1 wk 9 |
| Recommended phase (melody) | Reinforcement · Q4 wk 50 (ear-learning capstone) |
| Arrangements evaluated | Single arrangement. |

### #15 The Road to Errogie

**Contemporary Scottish reel (Adam Sutherland)** · A A B (B is 16 bars) · G major; no capo (G, C, D, Em) · 4/4  
**Rhythm 4 · Melody 6 · Overall 5** · Class: **Deferred** · Confidence: High (chart); medium (melody setting)

| Field | Evaluation |
|---|---|
| Primary skills | Asymmetric form (8 + 8 + 16) |
| Secondary skills | Modern Scottish syncopation; 4-chord B part |
| Prerequisites | R6, E3, L6 |
| Technical challenges | Sixteenth figures and grace notes; 12 notes above first position; form is not AABB |
| Simplification potential | Backing only, G/C/D/Em |
| Transferability | Tracking non-square forms (Spootiskerry, Growling Old Man) |
| Learning value | Medium |
| Recommended phase (rhythm) | Stretch · Q4 |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Single arrangement. |

### #16 Rannie MacLellan

**Cape Breton reel** · Reel, AABB · D major; capo 7 (G, Am, C, Em, D) · 4/4  
**Rhythm 5 · Melody 7 · Overall 6** · Class: **Deferred** · Confidence: Medium: chart from your notes, no chord symbols on the sheet

| Field | Evaluation |
|---|---|
| Primary skills | Dense harmonic rhythm (up to 3 chords per bar) |
| Secondary skills | Cape Breton style; grace notes |
| Prerequisites | Rhythm: R6, R10. Melody: L6, L10, L11 |
| Technical challenges | A part bar 4 'Em–Am–C' in one bar; melody leaps up to 16 semitones; grace notes; range A2–A4 |
| Simplification potential | Hold G through G/B; reduce to 2 chords per bar |
| Transferability | Cape Breton (piano-style) harmonic rhythm |
| Learning value | Medium |
| Recommended phase (rhythm) | Stretch · Q4 |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Single arrangement. |

### #17 Maple Sugar

**Canadian old-time two-step (Graham Townsend)** · Road map AABBAACC; C part in E · A major; capo 2 (G, D, C; D shape for C part) · 4/4 (dotted)  
**Rhythm 3 · Melody 6 · Overall 5** · Class: **Core** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Reading a road-map form; dotted 'long-short' melody rhythm |
| Secondary skills | Modulation A→E in the C part; accidentals (G♯, D♯) |
| Prerequisites | R4, E3, L6, L12 |
| Technical challenges | 62 dotted pairs ('e2e>f', 'B2B>c'); C part G♯/D♯ chromatics; length (467 notes) |
| Simplification potential | Straight eighths at first; A part only |
| Transferability | Dotted feel → hornpipes and strathspeys; road maps → dance sets |
| Learning value | High (a Canadian dance staple a stepdancer will know) |
| Recommended phase (rhythm) | Core · Q4 wk 40 |
| Recommended phase (melody) | Core · Q4 wk 40–41 |
| Arrangements evaluated | Single arrangement. |

### #18 Bert Ferguson

**Jig (The Session #15604)** · Jig, AABB · A major; capo 2 (G, C, D, Am) · 6/8  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Reinforcement** · Confidence: Medium-low: stretched chart, no saved sheet or audio

| Field | Evaluation |
|---|---|
| Primary skills | Jig backing with capo 2 |
| Secondary skills | Am (ii) chord; jig melody with 12 string skips |
| Prerequisites | R8, L7 |
| Technical challenges | Chart stretched over 2 bars per entry (timing uncertain); no sheet or audio saved |
| Simplification potential | G/C/D only; check changes by ear on The Session |
| Transferability | Capo-2 A-major jigs |
| Learning value | Medium |
| Recommended phase (rhythm) | Reinforcement · Q3 wk 30 |
| Recommended phase (melody) | Reinforcement · Q4 (optional) |
| Arrangements evaluated | Single arrangement. |

### #19 Big John McNeil

**Scottish pipe reel; Canadian stepdance standard** · Reel, AABB · A major; capo 2 (G, C, D7) · 4/4  
**Rhythm 2 · Melody 7 · Overall 5** · Class: **Core** · Confidence: High: chart, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | First real reel backing: three chords, identical A and B charts |
| Secondary skills | Melody (later): open-string pedal figures and octave arpeggios |
| Prerequisites | R2, R4, E3 |
| Technical challenges | Rhythm: C–D7 in bar 4 and G–C | D7–G at the cadence (two changes per bar). Melody: A part 'A,2 CE FECE' starts on the open A string; B part 'eAfA eAcd' is a pedal pattern (48 skips) |
| Simplification potential | Rhythm: one chord per bar first (G G G D7 | G G C D7) |
| Transferability | The same G–C–D7 vamp underlies dozens of Ottawa Valley reels |
| Learning value | Very high for rhythm |
| Recommended phase (rhythm) | Core · Q1 wk 3 |
| Recommended phase (melody) | Deferred · Year 2 (B-part pedal as a Q4 etude) |
| Arrangements evaluated | Single arrangement. |

### #20 Shady Nook

**Jig (The Session #23882)** · Jig, AABB · G major; no capo (G, C, D7, Em) · 6/8  
**Rhythm 2 · Melody 4 · Overall 3** · Class: **Core** · Confidence: High (chart); medium (no audio)

| Field | Evaluation |
|---|---|
| Primary skills | First jig backing: major A part, minor (Em–D7) B part |
| Secondary skills | One of the easiest jig melodies (all in first position) |
| Prerequisites | R8, L7 |
| Technical challenges | B part moves to Em: hear the relative minor. No saved audio |
| Simplification potential | — |
| Transferability | Relative-minor B parts (Temperance, Spootiskerry) |
| Learning value | Medium-high |
| Recommended phase (rhythm) | Core · Q1 wk 10 |
| Recommended phase (melody) | Reinforcement · Q2 |
| Arrangements evaluated | Single arrangement. |

### #21 Irishman's Heart to the Ladies

**Scottish/Irish jig** · Jig, AABB · A major; capo 2 (G, C, Am7, D7) · 6/8  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Reinforcement** · Confidence: High: chart, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Mid-bar changes in 6/8 (on beat 4); Am7 colour |
| Secondary skills | Jig melody with constant crossings but no skips |
| Prerequisites | R8, L7 |
| Technical challenges | G–C changes on the second dotted beat |
| Simplification potential | Am7 → Am |
| Transferability | Jig changes on the second beat |
| Learning value | Medium |
| Recommended phase (rhythm) | Reinforcement · Q2 |
| Recommended phase (melody) | Reinforcement · Q3 |
| Arrangements evaluated | Single arrangement. |

### #22 Memories of Father Angus MacDonnell

**Cape Breton/Scottish slow pipe march** · AABB (A1/A2, B1/B2 differ) · G major; no capo (G, C, D, D7, Em, Am7) · 4/4 (dotted)  
**Rhythm 6 · Melody 6 · Overall 6** · Class: **Stretch** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Dense harmonic rhythm: up to 4 chords per bar |
| Secondary skills | Dotted 'pointed' rhythms and triplets (Scottish march idiom) |
| Prerequisites | R6 and R3 at speed; L12 |
| Technical challenges | Bars like 'C G Am7 G' and 'G D7 G C': four changes per bar at 80 bpm; 78 dotted pairs |
| Simplification potential | Hold the first chord of each half bar |
| Transferability | Harmonic-rhythm skills for Danny Boy and Parting Glass |
| Learning value | Medium |
| Recommended phase (rhythm) | Stretch · Q4 wk 49 (optional) |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Single arrangement. |

### #23 The Frost Is All Over / Done

**Irish jig** · Jig, AABB (plus alternate ending) · D major; no capo (D, G, A7) · 6/8  
**Rhythm 2 · Melody 5 · Overall 4** · Class: **Core** · Confidence: High: sheet chords, notation

| Field | Evaluation |
|---|---|
| Primary skills | Jig backing in open D; melody whose long notes are ornament sites |
| Secondary skills | Rolls (~d3, ~f3) → guitar hammer-on/slide substitutes |
| Prerequisites | R8, R10, L7, L9 |
| Technical challenges | A part bar 3 'DFA dFA' arpeggio crossing; B part '~f3 ~a3' high register (a = 5th fret); 15 notes above first position |
| Simplification potential | Rolls as plain dotted quarters |
| Transferability | Ornament substitution on every jig |
| Learning value | High |
| Recommended phase (rhythm) | Core · Q3 wk 30 |
| Recommended phase (melody) | Core · Q3 wk 30–31 |
| Arrangements evaluated | Single arrangement. |

### #24 Rubber Dolly (Back Up and Push)

**Canadian/American breakdown (stepdance standard)** · A1 A2 B1 B2 (melody file) · F major; capo 5 (C, G shapes) · 4/4  
**Rhythm 2 · Melody 3 · Overall 3** · Class: **Reinforcement** · Confidence: Medium: sheet is for mandolin; chart and melody file disagree

| Field | Evaluation |
|---|---|
| Primary skills | Two-chord 'push' backing for dancing |
| Secondary skills | Simplified quarter-note melody line |
| Prerequisites | R4 |
| Technical challenges | Dance tempo is far above the 110 bpm default. The saved sheet is a mandolin arrangement (4-line TAB with double stops) that does not transfer to guitar fingering. The songbook chart (C–G–D) differs from the melody file |
| Simplification potential | Use the melody-file line; ignore the mandolin TAB |
| Transferability | Speed-building on two chords |
| Learning value | Medium-high (familiar dance tune; tempo-ladder vehicle) |
| Recommended phase (rhythm) | Reinforcement · Q1 wk 9 |
| Recommended phase (melody) | Recreational · Q1–Q2 |
| Arrangements evaluated | Two arrangements: Brian Oberlin mandolin sheet (not guitar-native; about M6 if transcribed with double stops) and the songbook's simplified single-note line (M3). |

### #25 The Ale Is Dear

**Scottish reel** · A A B (short) · B minor; capo 2 (Am, G, Em, C) · 4/4  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Reinforcement** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Minor-key backing with Am-family shapes |
| Secondary skills | Short tune: quick to memorize; good ear-learning candidate |
| Prerequisites | R4, R12 |
| Technical challenges | The open version needs Bm and F♯m barres |
| Simplification potential | Capo 2 |
| Transferability | i–♭VII–v progressions (Rakes of Kildare, Tarbolton) |
| Learning value | Medium |
| Recommended phase (rhythm) | Reinforcement · Q2 wk 24 |
| Recommended phase (melody) | Reinforcement · Q4 (ear-learning) |
| Arrangements evaluated | Single arrangement. |

### #26 Cock of the North

**Scottish pipe jig** · Jig, AABB · D major; capo 7 (G, C, D) or open D/G/A · 6/8  
**Rhythm 2 · Melody 4 · Overall 3** · Class: **Core** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | First jig melody: narrow range, quarter-eighth 'long-short' rhythm, no string skips |
| Secondary skills | Familiar children's-rhyme tune |
| Prerequisites | L7, L3, R8 |
| Technical challenges | Bar 4 'E3 EDE' and the 'FGF EFE' turn in bar 7; holding dotted quarters full length |
| Simplification potential | First note of each group only, then fill in |
| Transferability | Jig picking for all 6/8 tunes |
| Learning value | Very high |
| Recommended phase (rhythm) | Reinforcement · Q1 wk 10 |
| Recommended phase (melody) | Core · Q1 wk 10–11 |
| Arrangements evaluated | Single arrangement. |

### #27 The High Road to Linton

**Scottish pipe reel** · Songbook melody has 2 parts (sheet shows 4) · A major; capo 2 (G, C, D, Em) · 4/4  
**Rhythm 2 · Melody 5 · Overall 4** · Class: **Reinforcement** · Confidence: Low-medium: suggested chords; setting mismatch

| Field | Evaluation |
|---|---|
| Primary skills | Simple pipe-reel backing |
| Secondary skills | Pipe-scale melody |
| Prerequisites | R4, L6 |
| Technical challenges | Chords are suggestions (none on the sheet); 2-part vs 4-part setting mismatch; 20 notes above first position without capo |
| Simplification potential | With capo 2 the melody stays near first position |
| Transferability | Pipe tunes |
| Learning value | Medium |
| Recommended phase (rhythm) | Reinforcement · Q3 wk 31 |
| Recommended phase (melody) | Reinforcement · Q4 (optional) |
| Arrangements evaluated | Single arrangement. |

### #28 I'll Tell Me Ma

**Irish children's song / polka** · A B (8 + 8) · G major; no capo (G, C, D7) · 2/4  
**Rhythm 2 · Melody 3 · Overall 3** · Class: **Core** · Confidence: High: chart, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Polka backing; first eighth-note melody |
| Secondary skills | Singable; dotted 'B>B' figures |
| Prerequisites | R2, R4, L2 |
| Technical challenges | Dotted pairs 'B>B' and 'E<D'; B part 'dd dB' repeated notes need steady alternate picking |
| Simplification potential | — |
| Transferability | Polkas (John Ryan's); songs at sessions |
| Learning value | Very high |
| Recommended phase (rhythm) | Core · Q1 wk 4 |
| Recommended phase (melody) | Core · Q1 wk 4–5 |
| Arrangements evaluated | Single arrangement. |

### #29 John Ryan's Polka

**Irish polka (Sliabh Luachra)** · A B (8 + 8; usually played AABB) · D major; open D or capo 7 (G, C, D, Em, Am) · 2/4  
**Rhythm 4 · Melody 3 · Overall 3** · Class: **Core** · Confidence: High: chart, notation, audio (form A B vs usual AABB to confirm)

| Field | Evaluation |
|---|---|
| Primary skills | Two changes per bar at polka tempo; first true Irish session tune |
| Secondary skills | Sixteenth turn 'B/c/d/B/' |
| Prerequisites | R9, R6, L2 |
| Technical challenges | A part bars 1, 3 and 5 change every bar half; the 'B/c/d/B/' sixteenth group at 120 |
| Simplification potential | One chord per bar |
| Transferability | Polka and slide backing; the most common beginner session tune |
| Learning value | Very high |
| Recommended phase (rhythm) | Core · Q2 wk 17 |
| Recommended phase (melody) | Core · Q2 wk 17 |
| Arrangements evaluated | Single arrangement. |

### #30 My Cape Breton Home

**Cape Breton waltz** · Waltz, A B A B (16-bar parts) · G major; no capo (G, C, D, Am, Em) · 3/4  
**Rhythm 2 · Melody 4 · Overall 3** · Class: **Core** · Confidence: High: chart, notation, melody and harmony sheets, audio

| Field | Evaluation |
|---|---|
| Primary skills | First waltz backing: one chord per bar |
| Secondary skills | 'Simple harmony' sheet: harmony-line play-along |
| Prerequisites | R2, R7 |
| Technical challenges | 16-bar parts (longer form memory); Am and Em in the B part |
| Simplification potential | — |
| Transferability | All waltzes (Tennessee Waltz, Ashokan Farewell) |
| Learning value | High |
| Recommended phase (rhythm) | Core · Q1 wk 9 |
| Recommended phase (melody) | Recreational · Q2–Q3 |
| Arrangements evaluated | Melody sheet plus a simple-harmony sheet. |

### #31 Orange Blossom Special

**Bluegrass fiddle showpiece (Ervin T. Rouse, 1938)** · Train-intro vamp + break · E major; capo 2 (D7, D, A shapes) · 4/4 (cut-time feel)  
**Rhythm 3 · Melody 3 · Overall 3** · Class: **Recreational** · Confidence: Medium: chart and melody file disagree

| Field | Evaluation |
|---|---|
| Primary skills | Train-shuffle vamp on one chord |
| Secondary skills | Simplified quarter-note break melody |
| Prerequisites | R4, R14 |
| Technical challenges | Very fast performance tempo. The songbook chart (G-shape break) conflicts with the melody file (D shapes). Fiddle effects on the sheet are not guitar parts |
| Simplification potential | Use the melody-file version |
| Transferability | Bluegrass jam showpiece backing |
| Learning value | Medium |
| Recommended phase (rhythm) | Recreational · Q2 wk 25 |
| Recommended phase (melody) | Recreational · Q2 |
| Arrangements evaluated | Two arrangements: Riddell fiddle sheet (double stops, slides; not for guitar) and the simplified single-note break (M3). |

### #32 The Rakes of Kildare

**Irish jig** · Jig, AABB · A Dorian/minor; no capo (Am, G, Em) · 6/8  
**Rhythm 2 · Melody 5 · Overall 4** · Class: **Reinforcement** · Confidence: High: chart, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Minor jig backing in open Am (i–♭VII–v) |
| Secondary skills | Melody position shift (24 notes above first position) |
| Prerequisites | R8, R12 |
| Technical challenges | The high melody needs 5th position or an octave drop |
| Simplification potential | Play the melody in the low octave |
| Transferability | Am–G modal backing (Growling Old Man, Ale Is Dear) |
| Learning value | High |
| Recommended phase (rhythm) | Reinforcement · Q2 wk 24 |
| Recommended phase (melody) | Reinforcement · Q3 wk 36 (position-shift practice) |
| Arrangements evaluated | Single arrangement. |

### #33 The Soldier's Joy

**Reel (bluegrass, old-time, Canadian, Scottish and Irish standard)** · Reel, AABB · D major; open D (D, G, A; full: Bm, Em, E7) or capo 7 · 4/4  
**Rhythm 4 · Melody 4 · Overall 4** · Class: **Core** · Confidence: High: sheet chords, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | First D reel: adjacent-string crossings (AFDF) with a stepwise melody (largest leap a 4th) |
| Secondary skills | Bluegrass jam standard named in the research; two-chord bars in the full harmony |
| Prerequisites | L6, L3, L4 (D), R10 |
| Technical challenges | A part bar 1 'AFDF AFDF' crosses G→D strings on every note; B part 'fdfd fagf' alternates high E/B; bar 7 'fafd egec' |
| Simplification potential | Bluegrass chart: D–A–D with G in the B part; full harmony later |
| Transferability | Template for reels; break and variation vehicle in Q4 |
| Learning value | Very high |
| Recommended phase (rhythm) | Core · Q2 wk 15–16 |
| Recommended phase (melody) | Core · Q2 wk 15–16; break Q4 wk 44 |
| Arrangements evaluated | Single arrangement; a bluegrass D–G–A chart is a recommended simpler level. |

### #34 The Wind That Shakes the Barley

**Irish reel** · Reel, AABB (A is a 4-bar phrase repeated) · D major; capo 7 (G, C, D) · 4/4 (cut)  
**Rhythm 3 · Melody 6 · Overall 5** · Class: **Reinforcement** · Confidence: High: chords from the melody file, notation, audio

| Field | Evaluation |
|---|---|
| Primary skills | Reel backing with half-bar changes in the B part |
| Secondary skills | Melody: D-string drone arpeggios; leaps up to 17 semitones |
| Prerequisites | R6, L8 |
| Technical challenges | B part changes every 2 beats (G–C, G–D); large melodic leaps |
| Simplification potential | Change once per bar |
| Transferability | Irish session reel |
| Learning value | Medium-high |
| Recommended phase (rhythm) | Reinforcement · Q3 wk 32 |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Single arrangement. |

### #35 St. Anne's Reel (Hayes Griffith Guitar Arrangement)

**Bluegrass flatpicking arrangement of #7** · Reel, AABB with pickup · D major; no capo · 4/4  
**Rhythm 3 · Melody 7 · Overall 6** · Class: **Stretch** · Confidence: High: TAB inspected; YouTube reference

| Field | Evaluation |
|---|---|
| Primary skills | Idiomatic bluegrass flatpicking: chord pinches inside the melody, slides, pull-offs, position work to the 7th fret |
| Secondary skills | Printed pick directions (a model of alternate picking); chromatic G♯/G♮; triplet slur |
| Prerequisites | #7 melody solid; L9, L10, L15 |
| Technical challenges | Pickup pinch (D–A–D + e); A bar 1 jumps from open D to the high E (3-2 slur), skipping three strings; B bar 3 slide 5→7, then 7-5-4-5 on the high E with G♯ (4) and G♮ (3) |
| Simplification potential | Use #7's single line; add this arrangement two bars at a time |
| Transferability | Bluegrass break vocabulary for every fiddle tune |
| Learning value | High (a model multi-level arrangement) |
| Recommended phase (rhythm) | (as #7) |
| Recommended phase (melody) | Stretch · Q4 wk 49 (A part); full · Year 2 |
| Arrangements evaluated | Separate guitar arrangement of #7, scored separately. |

### #36 Country Bluegrass Jam in G

**Country/bluegrass rhythm-guitar study** · 12-bar loop (G×4, C×2, G×2, D×2, G×2) · G major; no capo · 4/4  
**Rhythm 4 · Melody n/a · Overall 4** · Class: **Core** · Confidence: High: TAB inspected; video

| Field | Evaluation |
|---|---|
| Primary skills | Boom-chuck with pick-direction control, bass walk-ups (0-1-2 into C; 1-2 into D), hammer-ons, pull-offs and slides inside the rhythm |
| Secondary skills | Melodic fills within accompaniment: the bridge between rhythm and lead |
| Prerequisites | Level 1: R4, R5. Level 3: R11, R14 |
| Technical challenges | Bars 2 and 4 walk 0-1-2 on the A string then strum; bar 7 double-stop slide on G/B; bar 10 slide 1→2 into G |
| Simplification potential | Level 1: bass-strum only. Level 2: add walk-ups. Level 3: full TAB |
| Transferability | Every bluegrass/country song in G; the G-run family |
| Learning value | Very high (the only explicit bluegrass rhythm arrangement in the book) |
| Recommended phase (rhythm) | Core · Q1 wk 5 (L1) → Q2 wk 14 (L2) → Q2 wk 25 (L3) |
| Recommended phase (melody) | n/a |
| Arrangements evaluated | One TAB, taught in three levels. |

### #37 Água de Beber

**Bossa nova (Jobim/de Moraes, 1961)** · Intro + A sections + coda (4 pages) · A minor; standard tuning · 4/4 (bossa)  
**Rhythm 6 · Melody 5 · Overall 5** · Class: **Core** · Confidence: Medium: page 1 inspected in detail; pages 2–4 not

| Field | Evaluation |
|---|---|
| Primary skills | Bossa comping: thumb bass on 1 and 3 with syncopated chord stabs; 7th-chord voicings (Am7, B7, E7, Fmaj7, E7♯9/E+7) |
| Secondary skills | Melody staff in TAB (syncopated, frets 0–5) |
| Prerequisites | F1, F3, F4; partial barres |
| Technical challenges | Comp anticipations on the 'and' of 2 and 4; the B7 four-note shape at fret 2; the E+♯9 voicing; keeping the thumb steady while the fingers syncopate |
| Simplification potential | Intro comp with Am7/E7 only; melody alone over a recording |
| Transferability | Rhythmic independence for syncopated backing; seventh-chord vocabulary |
| Learning value | Medium-high (secondary-interest strand) |
| Recommended phase (rhythm) | Core (secondary strand) · Q4 wk 42–43 |
| Recommended phase (melody) | Recreational · Q4 (intro melody); solo chord-melody Deferred · Year 2 |
| Arrangements evaluated | Two staves scored separately: comp R6, melody M5. Playing both as solo chord-melody is about 8. |

### #38 Kettle Valley Line

**Canadian (BC) folk song** · Verse with D.S. al Fine (A A B A) · A minor; capo 3 to match a recording (unconfirmed) · 2/2 (cut)  
**Rhythm 2 · Melody 3 · Overall 3** · Class: **Recreational** · Confidence: Medium: bridge chords suggested; capo unconfirmed

| Field | Evaluation |
|---|---|
| Primary skills | Play-and-sing accompaniment; the Dm shape |
| Secondary skills | Reading a D.S. al Fine road map |
| Prerequisites | R2, R4, Dm |
| Technical challenges | Dm chord; bridge chords are suggestions; singing while strumming |
| Simplification potential | Bridge on Am/Em only |
| Transferability | Song accompaniment (Farewell to Nova Scotia, Irish Rover) |
| Learning value | Medium |
| Recommended phase (rhythm) | Recreational · Q1 wk 6 |
| Recommended phase (melody) | Recreational |
| Arrangements evaluated | Single arrangement. |

### #39 How Insensitive

**Bossa nova (Jobim, 'Insensatez')** · Unknown (sheet not saved) · Unknown (often D minor) · 4/4 (assumed)  
**Rhythm 7 · Melody 5 · Overall 6** · Class: **Deferred** · Confidence: Low: no arrangement available (scores provisional)

| Field | Evaluation |
|---|---|
| Primary skills | Chromatic voice-leading harmony (provisional) |
| Secondary skills | — |
| Prerequisites | F3, F4, R16 |
| Technical challenges | The arrangement is not in the songbook (Google Drive link only), so it can't be assessed directly |
| Simplification potential | Unknown until the sheet is added |
| Transferability | Bossa harmony |
| Learning value | Unknown |
| Recommended phase (rhythm) | Deferred · Year 2 |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Not available. |

### #40 Growling Old Man and Grumbling Old Woman

**Traditional reel (Québec/Gaspé, old-time); a 'conversation' tune** · AABB (16 bars each; A is a 4-bar figure ×4) · A Dorian → A Mixolydian (Am, G, A, Em) · 2/2 (half = 80)  
**Rhythm 3 · Melody 4 · Overall 4** · Class: **Core** · Confidence: Medium-high: sheet inspected; no stored notation

| Field | Evaluation |
|---|---|
| Primary skills | A part: a repeated low 'growl' figure around the open A string (C on the A string 3rd fret, open A, E on the D string 2nd fret) as a picking-hand pattern; modal backing Am vs A |
| Secondary skills | Hearing Dorian vs Mixolydian (C♮ vs C♯); call-and-response low vs high |
| Prerequisites | L3, L6, R12 |
| Technical challenges | A part slurs and accents on the repeated figure; B part C♯/C♮ and G♯/G♮; triplet in bar 15. No stored notation, so no melody playback on the page |
| Simplification potential | A part only; B part as rhythm |
| Transferability | Modal hearing for Paddy on the Turnpike and Tarbolton |
| Learning value | High |
| Recommended phase (rhythm) | Reinforcement · Q3 wk 34 |
| Recommended phase (melody) | Core · Q3 wk 34 (A part) |
| Arrangements evaluated | Single arrangement (Pete Showman). |

### #41 The Tarbolton

**Irish reel** · Reel, AABB · E Dorian; no capo (Em, D, G) · 2/2  
**Rhythm 2 · Melody 5 · Overall 4** · Class: **Core** · Confidence: High: sheet inspected; slow audio

| Field | Evaluation |
|---|---|
| Primary skills | Ear-first learning with the 65 bpm slow track; Em–D modal session backing |
| Secondary skills | Octave leaps; first tune of a classic session set |
| Prerequisites | R12, L6, E4, E5 |
| Technical challenges | Bar 1 octave leap (E to e); bar 7 C♮ (Dorian); B part 'gefg ebge' high skips |
| Simplification potential | Em/D only; B-part bars 1–2 an octave lower |
| Transferability | The Tarbolton set (with Longford Collector and Sailor's Bonnet) and all E Dorian reels |
| Learning value | Very high |
| Recommended phase (rhythm) | Core · Q3 wk 29 |
| Recommended phase (melody) | Core · Q3 wk 29 |
| Arrangements evaluated | Single arrangement (Jonathan Lay / TrailJams). |

### #42 Rambler's Hornpipe / Old French

**Hornpipe / old-time reel** · Hornpipe, AABB · D major; no capo · 4/4  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Reinforcement** · Confidence: Medium: suggested chords; sheet inspected

| Field | Evaluation |
|---|---|
| Primary skills | Hornpipe arpeggios (D–F♯–A–d) and triplet pickups |
| Secondary skills | Mandolin-and-guitar reference recording |
| Prerequisites | L6, L8, L11, R13 |
| Technical challenges | Chords are suggestions; B part leap to b (7th fret) and arpeggio 'BGBd'; the recording's version differs |
| Simplification potential | Triplet pickups as single eighths |
| Transferability | Arpeggio picking |
| Learning value | Medium |
| Recommended phase (rhythm) | Reinforcement · Q3 |
| Recommended phase (melody) | Reinforcement · Q4 |
| Arrangements evaluated | Single arrangement. |

### #43 Fisher's Hornpipe

**Hornpipe (bluegrass/old-time/contest standard)** · Hornpipe, AABB · D major; no capo (D, G, A) · 4/4  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Core** · Confidence: High: sheet chords inspected; audio

| Field | Evaluation |
|---|---|
| Primary skills | Half-bar D–G changes through the A part; scalar hornpipe melody with triplet pickups |
| Secondary skills | A♯ chromatic passing note; bluegrass contest repertoire |
| Prerequisites | R6, R13, L6, L11 |
| Technical challenges | A part changes D–G every 2 beats; triplet pickups '(3ABc'; B part reaches high a (5th fret) |
| Simplification potential | Triplets as two eighths; one chord per bar |
| Transferability | All hornpipes; triplet-pickup technique |
| Learning value | High |
| Recommended phase (rhythm) | Core · Q3 wk 33 |
| Recommended phase (melody) | Core · Q3 wk 33 |
| Arrangements evaluated | Single arrangement. |

### #44 Fiddler's Despair

**Reel (The Session #20502)** · Reel, AABB with 1st/2nd endings · E minor; no capo · 4/4  
**Rhythm 3 · Melody 6 · Overall 5** · Class: **Stretch** · Confidence: Medium: suggested chords; sheet inspected

| Field | Evaluation |
|---|---|
| Primary skills | Pedal-note string crossings (A: low B pedal; B: B and C pedals under a rising line) |
| Secondary skills | B part climbs to the 8th fret |
| Prerequisites | L3, L8, L10 |
| Technical challenges | Chords are suggestions; B part bars 5–8 in the high register; sixteenth descent at the end of A1 |
| Simplification potential | B part an octave lower |
| Transferability | Pedal technique (Devil's Dream, Big John McNeil) |
| Learning value | Medium |
| Recommended phase (rhythm) | Reinforcement · Q4 |
| Recommended phase (melody) | Stretch · Q4 wk 46 (optional) |
| Arrangements evaluated | Single arrangement. |

### #45 Reel Béatrice

**Québécois reel** · AABB + C (C part 16 bars) · A minor → C major; no capo (Am, Dm, E, C, G) · 4/4  
**Rhythm 4 · Melody 6 · Overall 5** · Class: **Stretch** · Confidence: Medium-high: sheet chords; recording may vary

| Field | Evaluation |
|---|---|
| Primary skills | Major V (E) in a minor key; modulation to the relative major |
| Secondary skills | Sixteenth 'GGGG' figures (dulcimer-style ornaments) |
| Prerequisites | R12, R6, L11 |
| Technical challenges | D♯ and the E chord; 16-bar C part; ornaments written for dulcimer |
| Simplification potential | Rhythm only |
| Transferability | Minor tunes with a major V |
| Learning value | Medium |
| Recommended phase (rhythm) | Stretch · Q4 wk 41 (optional) |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Single arrangement (Chris Peterson). |

### #46 Spootiskerry

**Shetland reel (Ian Burns)** · A A B (B is 16 bars) · G major; no capo (G, D, C, Em) · 2/2  
**Rhythm 3 · Melody 3 · Overall 3** · Class: **Core** · Confidence: High: sheet inspected; graded audio

| Field | Evaluation |
|---|---|
| Primary skills | First reel melody: plenty of quarter notes to breathe on; G first position; play-alongs at 45/65/85 bpm |
| Secondary skills | Relative-minor (Em) B part; AAB form |
| Prerequisites | L2, L3, L4 (G), R4 |
| Technical challenges | A part bars 4 and 7 leap to high g (3rd fret, high E); B part bar 1 'g2ed edB' descent; 16-bar B |
| Simplification potential | A part only at first |
| Transferability | Template for reels; density ramps up in Soldier's Joy and Temperance |
| Learning value | Very high (the best-supported first reel) |
| Recommended phase (rhythm) | Core · Q1 wk 12 |
| Recommended phase (melody) | Core · Q1 wk 12 – Q2 wk 14 |
| Arrangements evaluated | Single arrangement (Jonathan Lay / TrailJams). |

### #47 Bonnie Kate

**Irish reel** · Reel, AABB · D major; open D or capo 7 (G, C, D7) · 4/4  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Core** · Confidence: Medium-high: melody derived from the sheet image, not stored notation; capo inferred

| Field | Evaluation |
|---|---|
| Primary skills | First planned position shift (B part reaches 4th–5th position) on a stepwise melody (largest leap a 4th) |
| Secondary skills | An earlier Bonnie Kate player was built, a sign of personal interest; D7 colour |
| Prerequisites | L6, L10, R6 |
| Technical challenges | B part high register (20 notes above first position); two changes per bar in the A part |
| Simplification potential | B part an octave lower in first position |
| Transferability | Position shifting for St Anne's B part, Silver Spear, Rakes of Kildare |
| Learning value | High |
| Recommended phase (rhythm) | Core · Q3 wk 36 |
| Recommended phase (melody) | Core · Q3 wk 36 |
| Arrangements evaluated | Single arrangement. |

### #48 The Irish Rover

**Irish folk song** · Verse/chorus (not yet notated) · Unknown (commonly D or G) · Unknown (fast 4/4)  
**Rhythm 3 · Melody 3 · Overall 3** · Class: **Recreational** · Confidence: Low: no arrangement (scores provisional)

| Field | Evaluation |
|---|---|
| Primary skills | Sing-along I–IV–V accompaniment at speed (provisional) |
| Secondary skills | Song repertoire for sessions and parties |
| Prerequisites | R4, R6 |
| Technical challenges | No notation, key or chords in the songbook yet |
| Simplification potential | — |
| Transferability | Song accompaniment |
| Learning value | Medium (recreational) |
| Recommended phase (rhythm) | Recreational (once notated) |
| Recommended phase (melody) | Recreational |
| Arrangements evaluated | Not available. |

### #49 The Spey in Spate

**Scottish reel (J. Scott Skinner)** · Reel, AABB (same chords both parts) · D major; no capo (D, Em, A7) · 4/4  
**Rhythm 2 · Melody 7 · Overall 5** · Class: **Core** · Confidence: High: chords from melody file; notation

| Field | Evaluation |
|---|---|
| Primary skills | The easiest open-D backing loop (D D Em A7) |
| Secondary skills | Melody (later): virtuosic Skinner arpeggios and rolls |
| Prerequisites | R10, R4 |
| Technical challenges | Rhythm: the A7→D cadence in bar 8. Melody: 20 skips, 30 large leaps, rolls, range A2–A4 |
| Simplification potential | — |
| Transferability | ii–V–I in D |
| Learning value | High (rhythm) |
| Recommended phase (rhythm) | Core · Q1 wk 7 |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Single arrangement. |

### #50 Paddy on the Turnpike

**Irish/Scottish reel (G Dorian setting, not the bluegrass G-major tune of the same name)** · Reel, AABB · G Dorian; capo 5 suggested (Dm, D, C, Am, A shapes) · 4/4  
**Rhythm 4 · Melody 7 · Overall 6** · Class: **Deferred** · Confidence: Medium: suggested capo

| Field | Evaluation |
|---|---|
| Primary skills | Modal (Dorian) backing mixing Dm and D |
| Secondary skills | Melody: 7 accidentals, 18 notes above first position |
| Prerequisites | R12, R6 |
| Technical challenges | Name confusion with the bluegrass tune; Gm and F barres in the open version; the capo is only a suggestion |
| Simplification potential | Capo 5 shapes |
| Transferability | Modal backing |
| Learning value | Medium |
| Recommended phase (rhythm) | Stretch · Q4 |
| Recommended phase (melody) | Deferred · Year 2 |
| Arrangements evaluated | Single arrangement. |

### #51 Farewell to Nova Scotia

**Nova Scotian folk song** · Verse/chorus (same music) · A minor (written in C); no capo (C, Am, G) · 4/4  
**Rhythm 2 · Melody 3 · Overall 3** · Class: **Core** · Confidence: High: chords from notation (not matched to a recording)

| Field | Evaluation |
|---|---|
| Primary skills | Minor-key song: melody in first position (E3–E4); sing and strum |
| Secondary skills | Canadian repertoire; relative major and minor |
| Prerequisites | R2, L5 |
| Technical challenges | Pickup notes; tied 'A4-' across the bar; melody starts on the G string |
| Simplification potential | — |
| Transferability | Minor songs (Parting Glass, Kettle Valley Line) |
| Learning value | High |
| Recommended phase (rhythm) | Core · Q1 wk 6 |
| Recommended phase (melody) | Core · Q1 wk 6 |
| Arrangements evaluated | Single arrangement. |

### #52 The Parting Glass

**Irish/Scottish song** · Verse ×2 written out; mixed 4/4 and 6/4 · B minor; capo 2 suggested (Am, F, C, Dm, G7, E7, Em) · 4/4 + 6/4  
**Rhythm 5 · Melody 4 · Overall 4** · Class: **Core** · Confidence: Medium-high: capo suggested

| Field | Evaluation |
|---|---|
| Primary skills | Accompanying a free vocal line with irregular bar lengths; the F chord |
| Secondary skills | Low-register melody (all on the bass strings) with slurred melisma |
| Prerequisites | R16 (F), R17, E10 |
| Technical challenges | F (capo 2) in every phrase; a 6/4 bar every 4th bar; E7 and G7 |
| Simplification potential | Fmaj7 (xx3210) for F; follow the singer rather than counting bars |
| Transferability | Song accompaniment; air playing |
| Learning value | High |
| Recommended phase (rhythm) | Core · Q3 wk 38 |
| Recommended phase (melody) | Reinforcement · Q3–Q4 |
| Arrangements evaluated | Single arrangement. |

### #53 Blooming Heather / Go Lassie Go (Wild Mountain Thyme)

**Scottish/Irish song** · Verse (A A + ending) · G major; no capo (G, C, Em, Am) · 4/4 (often sung in 3/4: confirm)  
**Rhythm 2 · Melody 2 · Overall 2** · Class: **Core** · Confidence: High: chords from notation

| Field | Evaluation |
|---|---|
| Primary skills | First melody: stepwise (largest leap a 3rd), first position, slow |
| Secondary skills | Singing tune; G–C changes |
| Prerequisites | L1 |
| Technical challenges | Dotted 'E<G' snaps; 3-beat held notes to count |
| Simplification potential | — |
| Transferability | All melody work |
| Learning value | Very high (the week-1 entry point) |
| Recommended phase (rhythm) | Core · Q1 wk 1 |
| Recommended phase (melody) | Core · Q1 wk 1–2 |
| Arrangements evaluated | Single arrangement. |

### #54 Cuckoo's Nest

**Hornpipe (Irish, Scottish, old-time)** · Hornpipe, AABB · D major (Mixolydian colour); no capo (D, A, C, G) · 4/4 (swung)  
**Rhythm 3 · Melody 5 · Overall 4** · Class: **Core** · Confidence: High: chords from notation

| Field | Evaluation |
|---|---|
| Primary skills | Hornpipe swing (long-short) in both hands; the ♭VII (C) chord |
| Secondary skills | Melody entirely in first position |
| Prerequisites | R13, L12, L6 |
| Technical challenges | C♮ vs C♯ (bar 3 '=c2 cB'); B part 'GE=CE GECE' arpeggio crossings |
| Simplification potential | Straight eighths first |
| Transferability | Hornpipes (Fisher's, Rambler's); Mixolydian ♭VII (Growling Old Man) |
| Learning value | High |
| Recommended phase (rhythm) | Core · Q3 wk 32 |
| Recommended phase (melody) | Core · Q3 wk 32 |
| Arrangements evaluated | Single arrangement. |

### #55 Temperance Reel

**Reel (Irish; old-time 'Teetotaler's')** · Reel, AABB · G major; no capo (G, Em, D) · 4/4  
**Rhythm 2 · Melody 4 · Overall 3** · Class: **Core** · Confidence: High (chord placement is an editorial combination of two settings)

| Field | Evaluation |
|---|---|
| Primary skills | Second reel melody in G; triplet pickup '(3DEF' |
| Secondary skills | Relative-minor (Em) B part; 3-chord backing |
| Prerequisites | L6, L4 (G), R4 |
| Technical challenges | Pickup triplet; A part 'dgge' leap to high g; B part 'Beed e3f' and 'Add^c' (C♯) |
| Simplification potential | Triplet as one quarter note |
| Transferability | G reels |
| Learning value | High |
| Recommended phase (rhythm) | Core · Q2 wk 20 |
| Recommended phase (melody) | Core · Q2 wk 20 |
| Arrangements evaluated | Single arrangement. |

### #56 Fiddle Fingers

**Canadian old-time reel (John Durocher)** · Reel, AABB with endings · D major; no capo (D, G, A) · 4/4  
**Rhythm 2 · Melody 6 · Overall 5** · Class: **Core** · Confidence: High: chords from notation

| Field | Evaluation |
|---|---|
| Primary skills | Rhythm: the canonical I–IV–V in open D (2 bars each). Melody: arpeggios taken straight from D, G and A chord shapes; double-stop pinches |
| Secondary skills | Bass-string melody (G,2B,D) builds bass-run awareness |
| Prerequisites | Rhythm: R10. Melody: L8, L15 |
| Technical challenges | A part bars 3–4 descend to low G (6th string, 3rd fret); bar 5 'A,2CE' on the A string; B part 'a2ab' runs from 5th to 7th fret |
| Simplification potential | A part only; double stops as single notes |
| Transferability | Thinking of melody from chord shapes, the basis of breaks (L14) |
| Learning value | Very high |
| Recommended phase (rhythm) | Core · Q1 wk 7 |
| Recommended phase (melody) | Core · Q3 wk 35 |
| Arrangements evaluated | Single arrangement (double stops play as top note on the page). |

### #57 Danny Boy (Londonderry Air)

**Irish air** · A B (16 + 16) · G major; no capo · 4/4 (slow)  
**Rhythm 6 · Melody 4 · Overall 5** · Class: **Stretch** · Confidence: High: chords from notation

| Field | Evaluation |
|---|---|
| Primary skills | Expressive air melody; rich harmony (Cm as minor iv, Bm, B7, A7, G7) |
| Secondary skills | Fingerstyle accompaniment; later chord-melody |
| Prerequisites | R16 (Bm/Cm barres) or simplifications; F1, E10 |
| Technical challenges | Up to 4 chords per bar (last line 'Bm Em A7 D7'); Bm and Cm barres; melody reaches the 7th fret |
| Simplification potential | G, C, D7, Em, Am only; Cm → C |
| Transferability | Airs; harmony vocabulary |
| Learning value | Medium-high (musicality) |
| Recommended phase (rhythm) | Stretch · Q4 wk 48 |
| Recommended phase (melody) | Stretch · Q4 wk 48 |
| Arrangements evaluated | Single-line melody with chords; a fingerstyle chord-melody version (not in the book) would be about 7. |
