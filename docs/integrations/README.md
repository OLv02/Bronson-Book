# Bandmate integration (Claude Duet × Bronson Book)

Branch `duet-bandmate-integration`, Dec 12, 2026. Bronson Book keeps a small, private, read-only summary of your practice that an AI bandmate can read. Practising never depends on it.

| Deliverable | Where |
|---|---|
| A · Technical discovery, B · Architecture decision | [discovery-and-architecture.md](discovery-and-architecture.md) |
| C · Practice data contract | [practice-data-contract.md](practice-data-contract.md), [practice-snapshot.schema.json](practice-snapshot.schema.json) |
| D · Application changes, E · Tests | Below |
| F · Duet setup guide, H · Acceptance tests | [setup-and-acceptance.md](setup-and-acceptance.md) |
| G · Bandmate operating prompt | [bandmate-prompt.md](bandmate-prompt.md) |
| I · Recovery and rollback | [recovery-and-rollback.md](recovery-and-rollback.md) |
| J · Roadmap | [roadmap.md](roadmap.md) |

## D · Application changes

| File | Change |
|---|---|
| `app/src/bandmate.js` (new) | A pure projection: `buildSnapshot`, `projectEvent`, `eventsSince`, `assessFreshness`, `digest`, `disabledSnapshot`. No DOM, storage or network. Runs in the page and in Node. |
| `app/src/app.js` | `initStore()` listeners also record whether each view is confirmed (`S.meta`). A new "bandmate connection" section: `bmSchedule`/`bmRun` (debounced, single-flight, retry with backoff, skips identical writes), `bmSetShare`/`bmClear` (turning off clears the record, with retry), `bmDerived` (current lesson, today's plan, levels, repertoire from the app's own functions), and `bmPanel` (Progress → Bandmate connection: switch, status, time zone, preview, copy, download if the capability exists). `playerCtx()` adds the player's tune, tempo, fretboard and loop to session activities and checks when the player was opened from the session. `ATTEMPT_LIMIT` and `ASSESS_LIMIT` are named constants (same values). |
| `app/src/shell.html`, `app/build.mjs` | Inline `bandmate.js` before the app script. Build reads inputs with LF line endings (fixes the Windows build). |
| `app/src/app.css` | Styles for the panel. |
| `app/tests/` (new) | `bandmate.test.mjs` (node:test) and `harness.mjs` (browser harness with a fake store). |

**Design rules kept:** the summary is written on its own path. It never uses the practice save queue's error banner, and it waits for practice writes (`await wq`). It's written only when sharing is on, only from store-confirmed views, and never while a practice save is failing. Core storage functions (`setProfile`, `putItem`, `putSkill`, `addAttempt`, `addAssess`, `queue`, `persistLocal`) are unchanged. The localStorage fallback is unchanged.

**Dependencies:** none. **Migration:** none, because records are only added. **Configuration:** one switch and an optional time zone, both in Progress. **Build:** `node app/build.mjs`. **Test:** `node --test app/tests/`. **Harness:** the `bandmate-harness` entry in the workspace `.claude/launch.json`, or `node app/tests/harness.mjs`, then http://localhost:8766 (`?mode=local`, `?fail=bandmate`, `?fail=all`).

## E · Test results

**Baseline (before changes):** the build failed on a fresh Windows checkout (CRLF). After the one-line fix, it reproduced the committed `dist`. There were no automated tests.

**Unit tests:** `node --test app/tests/` gives **25 pass, 0 fail**. They cover:
- empty history; duration provenance (prescribed, user-reported, nominal; no blended total); skipped checkpoints
- missing tune, tempo, duration or outcome; old records without `ts`, `date` or `_id`; unknown tunes and skills
- several activities in one day; Monday-to-Sunday weeks, weekly target and streak rules; time zone vs UTC "today"; near-midnight records keeping their stored date; both 2026 DST changes
- de-duplication and same-millisecond ids; cursor ordering with equal timestamps; truncated history coverage and a size cap (800 records under 200 KB)
- check results, roles and level changes; player context kept apart from "reliable tempo"; repertoire not implying mastery
- privacy: notes, recordings, asset and book ids, Drive links and an injection string are excluded
- assessments carry no free text; every freshness status; the disabled record carrying no data; the digest; schema required fields; purity of the module; build wiring

**Browser harness (fake store, Dec 12):**

| Scenario | Result |
|---|---|
| App loads in db mode, no console errors; Today renders | ✅ |
| Free practice saves; no summary written while sharing is off (the default) | ✅ |
| Sharing on → summary written; content correct; note not leaked; status "up to date"; no write loop after 8 s | ✅ |
| Summary store failing → practice still saves, no practice banner, honest status, summary not advanced | ✅ |
| Store recovers → automatic retry within about 30 s; no duplicate attempts | ✅ |
| Practice store failing → summary waits ("save problem"), doesn't count the unsaved record | ✅ |
| Sharing off while the store fails → panel says it isn't cleared yet; clears automatically on recovery (bug found and fixed) | ✅ |
| Reopen (reload) → resumes; old error not shown | ✅ |
| Local mode → app works as before; panel explains the bandmate can't see it; export works; no switch | ✅ |
| Session activity with the player opened → `player` {tune 53, 72 bpm, melody, loop} saved automatically | ✅ |
| Phone width (375 px) → no horizontal scroll; panel readable | ✅ (screenshot taken) |

**Not tested yet (gaps):**
- **The real claude.ai runtime.** The updated page isn't published. The fake store models the documented API, not the real one (contract 0.2.99 may lack snapshot metadata; the app handles that).
- **Duet access (T0 to T4).** Needs your account. Until then there is no end-to-end demonstration.
- **Real multiple devices** (logic tested only through shared fake storage), app upgrade on the live data, and a real network drop.
- **Regression in the browser for:** metronome, tuner, book viewer, assessments, diagnostic, recordings and the speed trainer. These code paths weren't changed, apart from the extra `player` field on checks.
- A pre-existing behaviour, not changed: the "Couldn't save" banner on Today appears on its next render, not immediately.

## Development register

Updated Dec 13, 2026, about 05:15 UTC.

| | |
|---|---|
| **Completed** | Discovery; capability evidence; data contract 1.0 and JSON Schema; projection module; in-store summary sync (switch, status, preview, copy, time zone); player-context capture; 25 unit tests; browser harness scenarios; docs A to J. **Dec 13:** database backup; probe written (T0); release candidate built (integration plus your uncommitted work); browser regression on the private build; republish-safety test; exact Duet test script (T1 to T5); Step 2 real-sync procedure. **Release:** merged `v2-practice-app` (`de678de` plain-language and phone layout, `db6c4d6` Faded Love) into the integration (`06f06b4`); rebuilt; 25/25 tests; browser regression on the merged private build (metronome, tuner drone, book viewer with real PDF, session save with error code and recording, recording playback, player context tune 53 / 60 bpm / melody, summary correct, no recording leak); the merged build is the live page plus the bandmate code and nothing removed; backed up the db before and after; published; db byte-identical before and after; owner-only rule still enforced; `v2-practice-app` fast-forwarded to `06f06b4` (not pushed). |
| **Verified** | Claude Code desktop reads the db with the app closed. **A cloud Claude Code session reads the db (exact secret, 9 s, $0.12), so a no-PC route exists.** The db is owner-only (editor-level read refused). **Republishing keeps db data, the owner-only rule and the 0.2.99 pin** (throwaway artifact 8dmqCxMGxCp2VvdhjW61We). The live db has your practice records and profile (synced mode). Regression passed: metronome, tuner, book viewer (real PDF), session save, recording save and playback. **Live publish (Dec 13):** declaration, owner-only rule and the 0.2.99 pin carried forward; profile and practice records unchanged. |
| **Decisions** | Architecture B. Sharing off by default. No notes or recordings shared. The bandmate is read-only. Route preference: Duet direct, then Duet to a cloud Claude Code session, then the Drive mirror. The release build is your working tree plus the integration, never the integration alone (that would undo your Faded Love and book work on the live page). |
| **Blockers** | None for the app. **Published** Dec 13, 05:11 UTC (version 11, `1797138689-4597`), after the other two sessions finished and their work was merged in. Remaining: T4 (PC off) result; Step 2 real-sync with your next two practice activities; other devices' local mode (1-minute check). |
| **Outstanding tests** | Step 2 real-sync (two activities); H1 to H10; live-runtime check after publishing; real microphone and camera capture and iPhone audio (can't be tested in the harness). |
| **Next action** | You: (1) open Practice Stand, Progress → Bandmate connection → tick sharing; (2) practise two activities as in Step 2; (3) set up T4 in Duet and shut the PC down. Claude Code then checks the summary against your records. |
| **Capability results** | Claude Code desktop ✅ · Claude Code cloud ✅ · T1 Duet direct: ✅ Dec 13 (exact value, round, version and timestamp; tool `mcp__claude-artifacts__db_get`; no Claude Code session) · T2 Duet to cloud Claude Code: ⚠️ works but not unattended (Dec 13: right value, Anthropic cloud, but Duet could only prepare a session card; you had to press Start and the model choice was not passed, so it ran on Opus, $0.27 equivalent; cloud memory was on) · T3 Scheduled: ✅ Dec 13 05:05:59 UTC (a fresh scheduled Duet run, nobody asking, app closed, reported the round-2 value that was never in the conversation) · T4 PC off: ✅ Dec 13 12:40:34 UTC (7:40 am Toronto; Duet read the round-2 value with db_get, no Claude Code session; the Windows logs show a shutdown at 00:15 and the next start at 10:04, with no System or Application events in between) · T5 Changed value: ✅ Dec 13 04:52 UTC (probe rotated to round 2 by Claude Code without showing you; Duet reported the exact new value, round 2, version 2 and update time with db_get) |
| **Cleanup owed** | Delete `bandmate/probe` after testing; delete the throwaway artifact 8dmqCxMGxCp2VvdhjW61We (your OK); remove the `Bronson-Book-rc` worktree after merging. |

### Verified vs assumed (Dec 13)

| Claim | Status | Evidence |
|---|---|---|
| Claude Code (desktop) reads the db, app closed | **Verified** | ArtifactData reads, Dec 12 and 13 |
| A cloud Claude Code session reads the db, no PC needed | **Verified** | Two cloud sessions returned the exact secret (Sonnet 9 s; Haiku 6.6 s) |
| Only your account can read the db | **Verified** | Editor-level read returns nothing |
| Republish keeps data, rules and pin | **Verified** | Throwaway artifact, before and after |
| Duet can read the db directly | **Verified** (T1, Dec 13) | Exact secret, version 1, 04:27 UTC update time; tool `mcp__claude-artifacts__db_get` on `bandmate/probe`; no delegation |
| Duet can start a *cloud* Claude Code session | **Verified, with manual step** (T2, Dec 13) | Session "Artifact data probe" ran in anthropic_cloud and returned the right value, but it needed your tap on Start; the requested Haiku model was not applied (ran on Opus, $0.27) |
| Duet routines run with the PC off | **Verified** (T4, Dec 13) | Scheduled direct read at 7:40 am while the PC was off (Windows event logs empty 00:16 to 10:04) |
| Cost is subscription allowance, not money | **Strongly indicated** | Plan = Pro; extra usage **off**; the session's `costBasis` is `list` (an API-price equivalent); `isUsingOverage: false`. Anthropic's docs say Claude Code and routines draw on the same 5-hour and weekly limits as the apps. With extra usage off, nothing beyond the subscription can be charged. Not verified against a bill. |

### Cloud delegation economics (measured)

| Read | Model | Time | API-price equivalent | Tokens |
|---|---|---|---|---|
| Probe 1: open-ended prompt | Sonnet | 9 s | $0.119 | 23k cache write, 218k cache read |
| Probe 2: one tool call, minimal reply, no repository | Haiku | 6.6 s | **$0.019** | 84k cache write, 159k cache read |

- About 84k tokens is a **fixed floor**: Claude Code's own system prompt and tool definitions load in every session, even with no repository. A prompt can't remove them. The variable part (the prompt, one tool call and the reply) is small.
- **Efficient delegation recipe:** a cloud session with no repository, the Haiku model, and a one-line prompt: "Load ArtifactData; get bandmate/snapshot from <url>; reply with the JSON only." That's about $0.02 equivalent, about $0.60 a month for a daily read.
- **Limits:** these draw on your Pro 5-hour and weekly allowance (40% of the week was used as of Dec 13, from all your work). If Claude Code *routines* are used instead of Duet starting sessions, Pro had a daily cap, announced as 5 runs a day; check claude.ai/code/routines.
- Direct Duet access, if T1 passes, avoids the extra session altogether. Duet's own background work also counts toward the weekly limit, whichever route is used.

### Observations, not blockers
- The metronome's beat-1 light wasn't seen in two automated runs (beats 2 to 4 lit). The code (`tools.js`, unchanged since d592842) toggles every beat the same way, so this is probably the sampling. Check by eye on your phone.
- The "Download summary" button stays hidden, because the page doesn't declare `downloads`. That's deliberate. Adding it means restating the full capability declaration, so it needs your OK.
- Cloud Claude Code memory was turned on during T2 (claude.ai/customize/memory/apps). That's your setting.

### Gate 2 conclusion (Dec 13, 2026)
**The transport is Duet's own artifact-database tool (`db_get`), with no bridge.** Direct reads (T1), scheduled reads with nobody asking (T3), reads with the PC powered off (T4) and reads of a changed value (T5) all pass. Cloud Claude Code delegation (T2) works but needs a manual start, so it stays a backup. The Drive fallback isn't needed and won't be built. Remaining before configuring the bandmate: real practice synchronization (Step 2). After that, delete `bandmate/probe`.

### Step 2: real synchronization
| Check | Result |
|---|---|
| Sharing turned on (Dec 13) | ✅ The summary was written and matched the practice records exactly: tunes, tempos, results, difficulty codes, minutes, streaks, current lesson and time zone; no notes or recordings. |
| Duet reads the real summary | ✅ Duet reported the last practice, tune, tempo, result, plan and weekly count correctly, said when the summary was generated, and mentioned what isn't recorded. |
| Activity 1 (new practice reaches Duet) | ✅ New records reached the summary about 4 s after saving (checkpoint advanced; weekly totals, streak and musical role from the player updated; the player tempo kept separate from the self-reported tempo). Duet read the new records correctly, and flagged an unusual player tempo without guessing (the player tempo had been set on purpose). |
| Activity 2 (keeps updating) | ✅ A free-practice entry reached the summary about 3 s after saving. Duet read it and worked out the weekly totals and the unfinished plan correctly. Gap noted: a record edited outside the app reaches the summary only the next time the app opens. |

### Cleanup (Dec 13, approved by you)
- Deleted `bandmate/probe` from the Practice Stand database. Only `bandmate/snapshot` remains in that collection; practice records untouched.
- Deleted the throwaway "Republish Test" artifact.
- Removed the `Bronson-Book-rc` worktree and the `release-bandmate-rc` branch. Its WIP diff is kept in `private/backup-2026-12-13/wip/rc-worktree-final.patch`, and that work is already committed as db6c4d6.
- An unusual player tempo on activity 1 was set on purpose. Not a bug.

### Fix published as v12 (Dec 13, 17:41 UTC, version 1797183698-a82d)
- **Bug:** tapping Log practice from a songbook-only tune (#60 Faded Love) left the tune as "No particular tune", because the dropdown listed course tunes only. One real entry was saved without its tune for this reason and was corrected with your OK.
- **Fix (9b8e835):** the dropdown, the History names and the bandmate summary all fall back to the full songbook list. Checked in the harness: from #60 the form pre-selects "#60 Faded Love" with the player tempo filled in, and from #53 it still pre-selects #53. History shows "Own practice · Faded Love". The summary event names the tune. 25/25 tests pass.
- **Release checks:** database backed up to `private/backup-2026-12-13-fix/`; the live version was still mine (1797138689-4597); the public dist diff contains only the fix. After publishing: declaration carried forward (owner-only, contract 0.2.99), all practice records unchanged, an admin-level read returns nothing.

### Book ↔ Stand sync (v13, Dec 13, 17:45 UTC, version 1797183943-3be6)
- **Decision (approved by you):** the book (`index.html`) is the master for songs. The Stand is built from it, with the private extras (copyrighted melodies, book links) added from `private/` on your PC. No automatic GitHub publishing and no live fetching from the public site.
- **Added (03177b2):** `CLAUDE.md` with the procedure for every song change (rebuild, test, republish with the data-safety steps, record the publish); the build's songbook stamp; `app/check-sync.mjs`; the Stand shows "Songbook in this version: 59 songs, up to #60". Today's "All 57 tunes" was hard-coded and stale; it now uses the real count (59).
- **Release checks:** database backed up to `private/backup-2026-12-13-sync/`; the private build is identical to the one tested in the harness; the live version was still v12. After publishing, the declaration carried forward and all practice records are unchanged (including the one corrected with your OK). An admin-level read returns nothing. `check-sync` reports "Up to date".
- **Assumed, not verified:** other Claude sessions only read `CLAUDE.md` if their checkout contains it. It's on `v2-practice-app` locally, not yet pushed, and not on `main`.
