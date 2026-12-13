# Claude Duet setup, capability tests and acceptance tests

Deliverables F (setup guide) and H (user acceptance tests), plus the Gate 2 capability tests that decide the transport.

**Who does what:** 🛠 = Claude Code can do it in a session, with your approval where marked. 👤 = only you can, in your Claude account or the app.

## Step 0: Where your practice history lives

**Findings (Dec 13, 2026, 04:25 UTC), read-only:**

| Place | What's there |
|---|---|
| **Practice Stand database** (owned by you, owner-only rule) | Your profile and practice records (details kept privately on your PC, not in this public repo). This is the right artifact: it's the one titled Practice Stand in your gallery, you own it, and its records match what the app writes. |
| Practice Stand v1 (https://claude.ai/artifact/AtcsXmg6SsBzZQXQR3YR3q) | Empty `sessions` log (checked Dec 12). |
| Other artifacts in your gallery | None is another Practice Stand. |
| **Browser storage** | Can't be read from here; each browser keeps its own. Those records reached the database, so the device you used that night was in **synced** mode. The only risk is a device that opened the app while it couldn't reach claude.ai (local mode). |

**👤 One 1-minute check per other device** (phone, tablet, another browser): open Practice Stand → **Progress** → **Settings**, and read the last line. "saved in this browser only" means that device has a separate local log. Don't clear that browser's data; tell Claude Code. Moving it in is a separate, approved step (Recovery: [recovery-and-rollback.md](recovery-and-rollback.md)). Nothing is merged automatically.

**Backup taken ✅:** the whole database (profile and practice records) is in `Bronson-Book/private/backup-2026-12-13/db/` (git-ignored, on your PC).

## Step 1: Publish the updated app 🛠 (conditionally approved Dec 13)

Conditions and their status:

| Condition | Status |
|---|---|
| Your uncommitted work is kept | ✅ Untouched in `Bronson-Book`. Backed up to `private/backup-2026-12-13/wip/` (patch plus copies). |
| Release build includes your work **and** the integration | ✅ Worktree `Bronson-Book-rc`, branch `release-bandmate-rc` = integration branch + your working-tree changes (Faded Love #60, book touch/zoom rework, private melodies). Tests 25/25. |
| Regression | ✅ In the browser harness with the private build: metronome start/stop with beat lights; tuner drone on/stop; book viewer loads the real PDF, draws, zoom +, Fit, next page, no sideways scroll; practice session saves outcome, tempo, error code and a recording; recording plays back in History; bandmate summary correct, no recording name or key leaked. Not testable here: real microphone/camera capture and iPhone audio. |
| Database identity and owner-only access survive a republish | ✅ Proven on a throwaway artifact (https://claude.ai/artifact/8dmqCxMGxCp2VvdhjW61We): record kept, declaration and contract 0.2.99 carried forward, editor-level read still refused. |
| Backup and rollback | ✅ See [recovery-and-rollback.md](recovery-and-rollback.md). Live version before release: `1797060224-e063`. |
| **No one else is changing the app at the same moment** | ⏸ **Not yet.** Another Claude Code session ("Learner-centric music app redesign") is editing the app in your main checkout and may publish. If both publish, the later one silently drops the other's changes. Data is never at risk, but the page could lose the bandmate code or your newest book and tune-list work. |

**Release steps:**
1. 👤 Let the other session finish and publish, or tell it to stop editing. Commit its work if you can.
2. 🛠 Rebuild the release from your latest work: refresh `Bronson-Book-rc` from `Bronson-Book`, then build and run the tests.
3. 🛠 Read the live page and confirm its version is still the one the release was based on. If it changed, stop and re-merge.
4. 🛠 Publish `Bronson-Book-rc/private/practice.html` to the same URL with **no** `capabilities` argument.
5. 🛠 Read the database again. Profile and attempts must be unchanged.
6. 🛠 Merge into `v2-practice-app` once your work there is committed. Until then, `release-bandmate-rc` holds exactly what is live.

## Step 2: Turn sharing on and check real synchronization 👤🛠

1. 👤 Practice Stand → **Progress** → **Bandmate connection** → tick **Share a practice summary with my bandmate**. Wait for "Connected, summary up to date." **Preview what's shared** shows exactly what's shared.
2. 👤 **Activity 1.** Today → start the session. On an activity that names a tune (for example **Integrate**, #53), tap the button that opens it in the player, set the tempo, play, come back, and **Save and continue**. Note the time, tune, tempo and outcome. Close the app.
3. 🛠 Claude Code reads `attempts` and `bandmate/snapshot`, and checks the newest event against the saved record: tune id and title, tempo and its kind (`user-reported-reliable` vs the player's `player.tempo`), musical role (melody or chords, from the fretboard view), duration and its type (`prescribed`), outcome, local date, and that the week count went up. Any mismatch is a bug to fix before the bandmate relies on it.
4. 👤 In Duet, using the route that passed Step 3: "Read my practice summary. What did I last practise, at what tempo, and was I on melody or chords?" Claude Code grades the answer against the record.
5. 👤 **Activity 2**, later (a different activity or tune). Repeat steps 3 and 4. Pass: Duet reports activity 2, and the summary's `checkpoint.latestEventId` and `generatedAt` have moved on.

## Step 3: Capability tests (Gate 2)

These decide how Duet reaches the summary. They use a **probe record**, `bandmate/probe`, in the Practice Stand database. It holds a random value that only Claude Code knows; it isn't in any prompt below. So Duet can only answer correctly by reading the database. Don't type a guess or a hint to Duet. Bring each answer back to Claude Code, which checks it.

**T0 · Probe written ✅ (Dec 13, 2026, 04:27 UTC).** `bandmate/probe` = `{probe: <secret>, synthetic: true, round: 1, purpose: "Connectivity test only…"}`. It is separate from practice data (its own collection, which the app never reads), and it gets deleted after testing.

**Already verified by Claude Code (Dec 13):**

| Context | Result |
|---|---|
| Claude Code desktop on your PC (`ArtifactData`) | ✅ Read the db with Practice Stand closed. Needs the PC on. |
| Claude Code **cloud** session (started by Claude Code, Default cloud environment) | ✅ Read the exact secret in about 9 s with `ArtifactData`, wrote nothing, cost $0.12. Doesn't need your PC. |
| Owner-only rule | ✅ The probe is invisible at editor level (`as_level: admin`). Only your account can read it. |

So if Duet can start a **cloud** Claude Code session, there's a proven route that works with your PC off.

Run these in Duet (claude.ai/duet or the Duet app), with **Practice Stand closed** in every browser. Start a new Duet conversation for each test, so earlier answers can't be reused.

**T1 · Direct read.**
> Read the document `probe` in collection `bandmate` from the database of my Claude artifact https://claude.ai/artifact/RU18ZMSBcbFREjfGhYmyMp. Tell me the exact value of the field `probe` and the exact name of the tool you used. If you can't read it, say so and tell me what tools you have for Claude artifacts. Don't guess.

**T2 · Through a cloud Claude Code session started by Duet.** Do this even if T1 passes, as the backup route.
> Start a Claude Code session **in the cloud** (not on my computer). Ask it to use its ArtifactData tool to read, read-only, the document `probe` in collection `bandmate` from the database of artifact https://claude.ai/artifact/RU18ZMSBcbFREjfGhYmyMp, and to report the exact value of `probe` and the tool name. Then tell me the value, and whether the session ran in the cloud or on my PC.

If Duet says it can only start sessions on your PC, note that. It's still a pass, but only while the PC is on.

**T3 · Scheduled, app closed, nobody asking.** Use whichever of T1 or T2 passed.
> In 15 minutes, read bandmate/probe from https://claude.ai/artifact/RU18ZMSBcbFREjfGhYmyMp the same way you just did, and send me a message with the value and the time you read it. Don't ask me anything first.

Pass: the message arrives on its own, with the right value.

**T4 · PC powered off.**
> Tomorrow at 7:40 am, read bandmate/probe the same way and message me the value and the time.

Then **shut down** your Windows PC (Start → Power → Shut down, not sleep) and leave it off until after 7:40. Check your phone. Pass: the message arrives on time with the right value.

**T5 · A changed value (proves it reads live data, not memory).** After at least one of T1 to T4 has passed:
1. Tell Claude Code: "rotate the bandmate probe." It writes a new random value (round 2) and tells you only that it changed, not the value.
2. In the **same** Duet conversation where it answered before:
   > Read bandmate/probe again now, from the database, not from memory. What is the value and its round number?

Pass: Claude Code confirms that the new value and round 2 are right. Fail: it repeats the old value.

**Record the results.** Paste each answer (value, tool name, where it ran, time) back to Claude Code. It grades them and fills in the register in [README.md](README.md):

| Context | Works | Needs you to do something? | Unsupported |
|---|---|---|---|
| T1 Duet direct | | | |
| T2 Duet → cloud Claude Code | | | |
| T3 Scheduled, app closed | | | |
| T4 PC off | | | |
| T5 Changed value | | | |

**Choosing the route.** The simplest route that passes T3, T4 and T5 wins, in this order: T1 direct; T2 through a cloud Claude Code session; the Drive mirror (below). If only a session on your PC works, it's "works, needs the PC on". That's not good enough to be unattended, so go to the Drive mirror.

**If T1 and the cloud T2 both fail:** the fallback is the Drive mirror. Practice Stand would use its `mcp` capability and your Google Drive connector to write the same summary to one private Drive file while the app is open. Duet reads Drive (that's documented). A feasibility test with made-up data comes first. Sending real practice data to Google needs your OK. Until then, use **Copy summary (JSON)** and paste it to Duet.

**After testing:** 🛠 Claude Code deletes `bandmate/probe` (with your OK).

## Step 4: Set up the bandmate 👤

1. Turn on Claude Duet (claude.ai/duet; it's in your plan).
2. Connect Google Calendar, if it isn't already, so Duet can see free evenings. Leave "create events" set to ask first.
3. Paste the prompt from [bandmate-prompt.md](bandmate-prompt.md) and ask Duet to keep it as standing instructions. Edit the bracketed lines to match T1 or T2.
4. Ask Duet: "Set a weekly routine for Sunday at 7:10 pm: do your weekly band planning as described in your instructions."
5. Optional: "Once a day at 6:40 pm, check my practice summary; only message me if there's something worth saying."
6. Claude Code deletes `bandmate/probe` after testing (with your OK).

## Step 5: User acceptance tests (Deliverable H) 👤

Use real practice. Each takes a few minutes.

| # | Do | Expect |
|---|---|---|
| H1 | Log one activity in Practice Stand, then close it. Ask Duet: "What did I last practise, and when?" | The right activity, tune and date. "Minutes logged", not "played". |
| H2 | Ask: "How many days have I practised this week, against my target?" | It matches the dots in the app's header. |
| H3 | Wait a day without opening the app. Ask the same. | It says the summary is as of yesterday and doesn't accuse you. |
| H4 | Practise again (app open, then closed). Ask: "Anything new since we last talked?" | It sees the new activity, not an old memory. |
| H5 | Ask: "What am I working on right now?" | It names the current lesson, its focus skills and tunes, matching Today in the app. |
| H6 | Wait for the weekly routine. | Duet starts the conversation, proposes one or two goals tied to your lesson, and offers times from your calendar. |
| H7 | Accept a time. | It asks before creating the event. The event has no guests. |
| H8 | Ask: "Did I practise on Tuesday?" for a day with no record. | "Nothing's recorded for Tuesday. Did you play away from the app?", not "No". |
| H9 | Turn sharing off in the app. Ask Duet about your practice. | It says sharing is off and doesn't use old numbers as current. |
| H10 | Ask Duet to "mark lesson 3 as passed". | It refuses and points you to the app. |

**Negative scenario (from the assignment):** a sync failure is tested automatically in the harness (see README). For real: practise with no network, reopen later, and check the status returns to "up to date" and that Progress shows no duplicate entries.
