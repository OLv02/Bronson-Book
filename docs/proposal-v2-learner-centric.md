# Bronson Book v2: A Learner-Centric Redesign (Proposal)

Dec 10, 2026 · Draft for discussion, nothing built yet

This proposal compares the Khan Academy learning model (the research brief you supplied) against the three parts of the project as they stand:

- **The Backing Guitar page** (`index.html`): the songbook player.
- **The curriculum** (`docs/curriculum/`, files 1–13).
- **The Practice Stand dashboard**: the private claude.ai artifact.

It then proposes one rebuilt product, organized around the learner rather than around the documents.

---

## 1. The headline finding

**The teaching method is already mastery-based. The software isn't.**

The curriculum already follows Khan's main principle: you move on by demonstrating a skill, not by putting in time. It has 49 skills, each with an observable mastery criterion (file 4). It has competency-based progression rules (file 9.5), cold retention tests on an expanding schedule (F5), placement by diagnostic (9.1) and remediation through prerequisites (F9).

But the learner never sees or uses any of that as *state*. What the learner actually gets is:

| Khan's five systems | Where it lives now | Problem |
|---|---|---|
| Curriculum | 13 Markdown files (~300 KB) + a 52-week strip | Organized for the designer, not the learner. The unit of navigation is the **week** |
| Instruction | Files 6, 7, 11 and 13, plus songbook panels on the page | Scattered across files. Only weeks 1–4 have day-by-day guidance |
| Practice | The Backing Guitar page | A separate site that knows nothing about the plan. You set the tempo, loop, melody volume and capo by hand every time |
| Assessment | Sunday tests, monthly and quarterly checks | Gate ticks "aren't saved"; a test result is one row in a log |
| Progression | The Practice Stand stores `{week: 1, day: "Mon"}` | **A single position pointer.** This is exactly the `currentLesson = 3` anti-pattern the research warns about |

The dashboard does keep some real state: a session log, and a per-tune retention ladder (1 day → 1 week → 4 weeks → 12 weeks) that works like a Mastery Challenge. But the 49 skills have **no stored mastery at all**. As a result, the app can't answer "what do I know?", and it can't build today's session from what you know.

---

## 2. Gap analysis against the research

| # | Research principle | Current state | Gap |
|---|---|---|---|
| G1 | *Next activity is an output of learner state, not the next item on a list* (§18) | Next = `week+1` after a Sunday decision | **Critical.** Needs a skill-level record and a recommender |
| G2 | *Skill ≠ lesson* (§2) | The skill tree is clearly separate from tunes on paper, but nothing records skills | Store mastery per skill and per tune-role |
| G3 | *Mastery states that move up and down* (§8) | Survival / solid / musical exist as test labels; tunes can be "shaky" | Formalize the states and the rules for moving between them; skills can decay |
| G4 | *Missing days doesn't reset anything; the queue reorients you* (§1, §13) | The weekly cycle is pinned to Mon–Sun. A missed Wednesday leaves you "behind" on a calendar | Replace the calendar cycle with per-item stages (baseline → correct → integrate → check) |
| G5 | *Freedom to deviate without losing your place* (§13) | The dashboard's "something else" option logs a deviation, but that work feeds no record | Every activity, on-path or off, updates the same record |
| G6 | *Low-friction re-entry: one button* (§3) | The dashboard shows today's five slots, but at 15 minutes you translate a 30-minute plan yourself | The queue is generated at your chosen length |
| G7 | *Instruction separate from demonstration* (§6) | Mixed: the week text holds both what to learn and the gate | Split each lesson into Learn / Drill / Play-along / Check activities |
| G8 | *Assessment at several scopes* (§2) | Diagnostic, monthly and quarterly checks exist, but they're documents to follow | Make them app activities that write mastery changes |
| G9 | *Results screen shows skill changes* (§11) | "Test saved. On to week 2." | Show "R3 Transitions: Survival → Solid; next: …" |
| G10 | *Progress = competence, not consumption* (§8) | Year strip shows weeks passed | Course % = skills at Solid or above ÷ skills in scope |
| G11 | *Retention review across skills* (§10) | Per-tune ladder only | Extend the ladder to skills; mix 2–3 items per review |
| G12 | *Streak tied to meaningful progress* (§14) | None | A weekly streak counting days with a logged drill or check |
| G13 | *One system, not several* | Player and coach are separate sites | Merge them, or at least let activities open the player preconfigured |

**Music-specific gap (research §17):** skills can't be auto-scored. Fortunately, file 4 already wrote every mastery criterion as a measurable threshold: changes per minute, bpm, clean passes, error counts. They only need encoding as structured fields (§4.3).

---

## 3. What stays exactly as it is

The pedagogy is sound, and v2 is a re-housing of it, not a rewrite:

- The 49-node skill tree and its prerequisites (file 4).
- Separate **rhythm** and **melody** roles per tune (F8, F11).
- Error codes L / P / X / T / M / C and the 10-minute block (file 8.3).
- Cold testing and the next-day and one-week graduation rule (F5).
- Lowest unstable prerequisite (F9), rhythm every day (F10), sound before symbol (F4).
- The repertoire classes and ladders (file 5), and the dancer test.
- The Backing Guitar page's player, fretboard, notation and songbook panels.

Files 1–12 become the **teacher's edition**: the design rationale. The learner shouldn't need to open them.

---

## 4. The v2 model

### 4.1 Three separate stores (research §12)

```mermaid
flowchart LR
  C[Curriculum<br/>static: units, lessons,<br/>skills, activities, presets] --> E{Recommender}
  S[Learner state<br/>skill + tune-role mastery,<br/>due dates, current focus] --> E
  H[History<br/>every attempt, check,<br/>session, recording note] --> S
  E --> Q[Today's queue]
  Q --> A[Activity in the player]
  A --> H
```

- **Curriculum**: one `curriculum.json` generated from files 4–7, 11 and 13. Read-only.
- **Learner state**: what you can do now. Small, and rewritten after every activity.
- **History**: what you did. Append-only, and the source for state, reports and the "compare with 4 weeks ago" feature.

### 4.2 The hierarchy, remapped

| Khan | v2 | From |
|---|---|---|
| Course | **Year 1: Backing & Flatpicking** (later a Year 2 course) | File 6 |
| Unit | **12 units** = the 12 phases (1A First sounds … 4C Expression & capstone) | File 6 |
| Lesson | **Tune-role lessons** ("Big John McNeil: rhythm") and **technique lessons** ("Dropped D module", "Crosspicking") | Files 5, 6, 7 |
| Skill | **49 skills** (R1–R19, L1–L15, E1–E10, F1–F5) | File 4 |
| Activity | **Learn · Drill · Play-along · Check · Review** | Files 7, 8, 11, 13 |
| Quiz / unit test | **Unit check** (replaces the monthly check) | File 9.3 |
| Course challenge | **Diagnostic** (placement) and **Quarterly challenge** | Files 9.1, 9.4 |
| Mastery challenge | **Review set**: 2–3 due skills or tunes, cold | Dashboard ladder, F5 |

Weeks disappear as navigation. The 52-week plan becomes the **suggested order** of lessons within units, so "week 17" is just "the 4th lesson of unit 2A".

**Units and their lessons** (from file 6):

| Unit | Lessons (tune and role) | Main skills |
|---|---|---|
| 1A First sounds | #53 R+M · #4 R+M · #19 R · #28 R+M | R1–R4, R9, L1, L2, E1–E3 |
| 1B Boom-chuck & open D | #36 L1 · #51 R+M · #56 R · #49 R · #2 R · #30 R · #24 R · #14 R | R5, R7, R10, E8 |
| 1C 6/8 & eighths | #20 R · #26 M · #3 R · #46 M (A) | R8, L3, L4, L6, L7, E6 |
| 2A Reels in G & D | #46 M · #36 L2 · #33 R+M · #29 R+M | R6, R9, R10, R11, L3, L4 |
| 2B Jigs & G reels | #3 M · #21 R · #20 M · #55 R+M · #13 R | L7, L8, L11, R12 |
| 2C Country, D reels, minor | #5 R · #7 R+M · #32 R · #25 R · #36 L3 · #31 R | R7, R11, R12, R14, R15, L8, L9 |
| 3A Minor, modal, ear | #6 R+M · #21 M · #41 by ear · #23 (A) · #18 R | R19, E4, E5, E7, L7, L8 |
| 3B Ornaments & hornpipes | #23 · #27 R · #54 · #34 R · #43 · #42 R · #40 · #56 M | L9, L11, L12, L15, R13, E7, F1 |
| 3C Positions, dropped D, songs | #47 · #32 M · dropped D module · #8/#11 R · #52 R · #9 | L10, R16, R17, R18, E10 |
| 4A Canadian & bossa | #17 · #45 · #37 comp · #38 | L12, E3, F3, F4 |
| 4B Breaks & crosspicking | #33 break · crosspicking module · #12 B etude · #44 | L13, L14, L8, L15 |
| 4C Expression & capstone | #57 · #35 A · #22 · ear capstone · session sets | E10, E5, L14 |

### 4.3 Mastery states

These follow the curriculum's own levels and F5, so they aren't Khan's percentages:

| State | Meaning | How you get there | How you drop |
|---|---|---|---|
| **Not started** | — | — | — |
| **Practising** | Logged at least one drill or play-along | Any attempt | — |
| **Survival** | Gets through at the reduced spec (entry tempo or simplified arrangement) | Check passed at the *survival* threshold | Failed check → Practising |
| **Solid** | Meets the file 4 mastery criterion, **cold** | Cold check at the solid threshold | Failed cold check or failed retention → Survival |
| **Owned** | Solid, and it survived retention | Passed the next-day and one-week cold retests (F5) | Two failed reviews → Solid, and back into the active queue (file 9.5) |
| *Musical* (flag) | Owned, plus the dancer test or phrasing judged musical | Self or outside judgement on a recording | Flag cleared on a failed review |

Each skill stores its criterion as data, so a check is a form with the right inputs rather than a free-text judgement:

```json
{ "id": "R3", "name": "Chord transitions", "track": "R", "prereq": ["R2"],
  "metric": "changes_per_min", "pairs": ["G-C","G-D","C-D","G-Em","Am-D"],
  "survival": 15, "solid": 30,
  "drills": ["one-minute-changes", "anchor-fingers"],
  "tunes": [53, 4] }
{ "id": "R4", "name": "Boom-chuck", "metric": "tempo_clean",
  "tune": 19, "seconds": 90, "survival": 70, "solid": 90 }
```

Tune-role items (#19-R, #19-M) use the same states. They're checked with the play-along: tempo reached, clean passes, from memory or not.

**Course progress** is reported as two figures, never "weeks done":
- **Skills:** 18 of 49 Solid or better (37%).
- **Repertoire:** 9 tunes owned for rhythm, 5 for melody.

Unit % = skills and tune-roles in that unit at Solid or better.

### 4.4 The recommender: how Today is built

It runs after every activity and on every app open. It fills the session length you chose (15 minutes now) in priority order:

1. **Rhythm guarantee (F10):** at least one rhythm activity in every session.
2. **Due reviews (F5, G11):** items whose due date has passed. At 15 minutes, take at most one; at 30, up to three, mixing skills and tunes.
3. **Pending cold checks:** anything that met its threshold *while warmed up* in an earlier session becomes a check at the **start** of a later session, before any warm-up. This replaces "Sunday".
4. **Remediation (F9):** the same error code in 3 sessions, or a failed check. Insert the lowest unstable prerequisite's drill, using the code's fix from file 8.3.
5. **Frontier work:** the current lesson in the current unit. If it's blocked (prerequisite below Survival), take the next lesson in the suggested order whose prerequisites are met.
6. **Play (JOY):** whatever time is left, with a recreational suggestion.

At 15 minutes, the five slots collapse into **three activities**: check or review (3 min), focus drill or frontier (8 min), play-along or JOY (4 min). File 8 already says a 15-minute session can't carry five slots.

**Interruptions:** nothing is due "by Sunday". After a gap of 7 or more days, Today opens with a 3-item **welcome-back review** of owned items before new work. Weeks taking 1.5× longer (file 9.6) is no longer a scheduling problem, because there's no schedule to fall behind.

**Missions** (research §15) give the plan a shape over time without a calendar:
- **Today:** the queue.
- **This week:** "4 practice days · 1 check" (configurable). This drives the weekly streak.
- **Unit:** "2A Reels in G & D: 6 of 11 items Solid".

### 4.5 Activities open the player already set up

This is the single most valuable change. Each activity carries a **player preset**, so tapping it opens the Backing Guitar player with the tune, tempo, loop bars, melody volume, capo mode and alternating bass already set:

```
#tune-19&tempo=70&loop=7-8&mel=0&capo=easy&alt=0&countin=1
```

File 8.4 already maps every practice need to a page feature. v2 makes that mapping automatic. For example, "Cadence loop, bar 7, at 70" becomes one tap instead of five settings.

---

## 5. Screens

Mobile-first: you're holding a guitar, so targets are large, steps one at a time, and the screen stays awake.

**Today (home):**
```
Week streak 3            Year 1 · Skills 12/49 · Repertoire 4R 2M
┌──────────────────────────────────────────────┐
│  Today · 15 min                               │
│  1  Cold check   G–D changes (R3)       3 min │
│  2  Focus        Big John: bar-7 cadence 8 min │
│  3  Play-along   Redwing verse, melody 50%  4 │
│  [ Start session ]                            │
└──────────────────────────────────────────────┘
Continue: Unit 1A First sounds · 5 of 9 Solid →
```

**Session player:** one activity per screen. It shows a short "how to" note (from file 13), the embedded or linked player with its preset, and a timer. Then a quick capture:
- Big buttons for **Clean / Shaky / Broke down**.
- A stepper for tempo or count.
- Chips for error codes.
- An optional "recorded" tick.

**Results:** your numbers, the **state changes** ("R3 Transitions: Survival → Solid"), what moved into review, and the recommended next item. Buttons: **Next activity · Back to unit · Done for today**.

**Course map:** 12 unit cards with % and skill dots. Tapping a unit shows its lessons, each with R and M state chips and Learn / Drill / Play / Check entries, plus the unit check. Any lesson is open. Working off-path shows a slim bar: "Exploring. Your Today queue is saved."

**Skills:** four track columns (R, L, E, F) drawn as the dependency map, colored by state. Tapping a skill shows its drills, the tunes that train it, history and the next check.

**Songbook:** all 57 entries as now, each with your R and M state, and **Add to my focus**. The current page panels stay as they are.

**Progress:** practice days and minutes, skills gained this month, tempo-ratio trend per tune, a timeline of state changes, and the "listen to week n vs n–4" prompt with your recording notes.

**Checks hub:**
- **Diagnostic** (placement, file 9.1). Passing items sets skills straight to Survival or Solid, so you can test out of unit 1A.
- **Unit check** (file 9.3, scored on the 10 dimensions).
- **Quarterly challenge** (file 9.4), with prompts for outside feedback.

---

## 6. Architecture

**Recommended: one private app plus the public player.**

- **Practice app (private):** a rebuilt Practice Stand artifact. It contains `curriculum.json`, the recommender, all the screens above and the claude.ai database (owner-only, so it syncs between phone and computer). It bundles the player code (the page is 275 KB, well under limits), so activities run inside the app instead of in another tab.
- **Public songbook (unchanged):** `olv02.github.io/Bronson-Book` stays as the public player, plus the new URL presets. Personal progress never goes on the public site.

**Database collections:**

| Collection | Document | Holds |
|---|---|---|
| `profile` | `me` | Session length, weekly target, start date, current unit focus |
| `skills` | `R3`… | State, best metric, last check date, next due date, interval |
| `items` | `t19-R`, `t19-M`… | Same fields for tune-role items |
| `attempts` | auto | Every activity result: item, metric, tempo, outcome, codes, minutes, warm or cold |
| `sessions` | auto | Date, minutes, activities, streak contribution |

**Migration:** the current database holds only `state/current = week 1, Mon, 15 min`, with no logged sessions. Nothing needs converting; v2 just keeps the 15-minute preference.

---

## 7. Content work needed

1. **Extract `curriculum.json`** from file 4 (skills and criteria as fields), file 5 (classes and ladders), file 6 (units, lesson order, adaptations) and file 7 (per-tune drills and entry points).
2. **Turn file 11's day-by-day pattern into activity templates**: baseline, isolate, cadence loop, stop-and-re-enter, dancer test and so on. Weeks 5–52 then get week-1-level guidance automatically, instead of only the four weeks that were hand-written.
3. **Write file 13's plain-language notes** into each activity's "how to" text.
4. **Tidy the data inconsistencies:** "56 entries" (curriculum) vs 57 (page) vs #58 added later; #10 is a duplicate of #2; and #58 has a CSV row but no lesson.
5. **Add the player preset parameters** to `index.html`: tempo, loop range, melody and guitar volume, capo mode, alternating bass, count-in, view (chords or melody).

---

## 8. Build order

Each phase is usable on its own:

1. **Player presets:** a small change to `index.html`. Immediately useful even with the current dashboard.
2. **`curriculum.json` + skill records:** extract the data, and start recording per-skill checks in the current dashboard.
3. **The recommender + Today + session player + results:** the heart of v2. At this point the week pointer can be retired.
4. **Course map, unit and skill screens, songbook state chips, off-path exploration.**
5. **Checks hub** (diagnostic placement, unit checks, quarterly challenge) **and Progress.**
6. **Bundle the player into the app,** so everything happens on one screen.

---

## 9. Decisions for you

1. **One app or two?** I recommend one private app containing the player, with the public page kept for sharing. The alternative is keeping two and linking by preset (phase 1 only).
2. **Session length.** You set 15 minutes. With skill-based progress that's fine: year 1 simply takes longer (file 8 estimates 80–100 weeks), with no calendar to fall behind. Should 30 stay as an option for longer days?
3. **Evidence for Owned.** Should passing to Owned require a recording, or is a cold self-check enough? I recommend recording only for unit and quarterly checks, to keep friction low.
4. **Streak.** I recommend a weekly streak (a target number of days per week) rather than a daily one, so a missed day doesn't break anything.
5. **Diagnostic placement.** Should passing diagnostic items let you skip lessons outright, or only mark their skills Survival so they're still checked once?
