# Bandmate integration: discovery and architecture decision

Dec 12, 2026 · Deliverables A (technical discovery) and B (architecture decision record)

## Summary

- Practice Stand v2 already keeps a structured, timestamped log in its private claude.ai artifact database. That database is the authoritative record, and nothing about it needs to change.
- **An agent working as you can read that database without the app being open.** In this Claude Code session, the `ArtifactData` tool listed and queried the live Practice Stand database with no browser involved. That's verified for Claude Code on your desktop.
- **The live database is empty.** It has no `profile/me`, items, skills or attempts. The v1 dashboard's log (`sessions`) is empty too. Either you haven't logged practice in v2 yet, or your history is in one browser's local storage (the app's fallback). Check this before relying on the bandmate. See "Check 0" in [setup-and-acceptance.md](setup-and-acceptance.md).
- **Whether Claude Duet itself can read an artifact database is not documented and not verified.** Duet's published docs list connectors (Gmail, Google Calendar, Google Drive, Slack and more), routines, check-ins, memory and the ability to start Claude Code sessions. None mention artifact databases.
- **Decision:** Bronson Book writes one small, sanitized, versioned summary record (`bandmate/snapshot`) to its own private store whenever the log changes. Any reader with access to the store reads that one record instead of raw history. The transport to Duet is chosen by a short capability test that you run (T1 to T3). A fallback that needs no new infrastructure is documented but not built.

## 1. Repository state (verified)

| Item | Finding |
|---|---|
| Branch / commit | `v2-practice-app` at `0ead3c4`, level with `origin/v2-practice-app`. `main` holds the same commits. |
| Uncommitted work | Five files in your main checkout (Faded Love #60: `README.md`, `app/build.mjs`, `app/dist/practice.html`, `docs/backing-guitar.md`, `index.html`). **Untouched.** All work here is on branch `duet-bandmate-integration`, in a separate worktree at `Claude_Folder/Bronson-Book-duet`. |
| Build | `node app/build.mjs`. No package.json and no dependencies. |
| Baseline | The committed `build.mjs` **failed on a fresh Windows checkout** (CRLF line endings: "Couldn't find the player's style…"). Your uncommitted edit already fixes this. The branch carries the identical one-line fix (commit `5db28c5`), so the two merge cleanly. After it, the build reproduces the committed `dist/practice.html` byte for byte, apart from line endings. |
| Tests | There were none. |
| Publishing | Manual. `node app/build.mjs` writes `private/practice.html`, with the private book link and private melodies, from the git-ignored `private/` folder. That file is published to the Practice Stand URL. |
| Backup / migration | None in the app. The db keeps data across republishes. localStorage (`bbapp-state`) is per browser. |

## 2. Architecture map (verified against `app/src/app.js`)

```
initStore()  ── claude.use("db") within 10 s? ──┬─ yes: S.db; 5 onSnapshot listeners
                                                 │    profile/me · items · skills
                                                 │    attempts (orderBy ts desc, limit 800)
                                                 │    assessments (orderBy ts desc, limit 200)
                                                 └─ no:  S.local = true; state from localStorage "bbapp-state"
writes: setProfile · putItem · putSkill · addAttempt · addAssess
   └─ db mode: queue(fn) serializes writes; a failure sets S.saveErr (banner "Couldn't save…")
   └─ local mode: persistLocal() rewrites bbapp-state (attempts capped at 800)
practice flow: buildToday() → startSession() → renderSession() → captureFor(activity)
   ├─ session activity: addAttempt({kind:"practice", …})   (+ applyResult for ticked lesson targets)
   ├─ check / retention / skill check: applyResult(...) per item → addAttempt({kind:"check", items, changes})
   ├─ "Log practice you did on your own": addAttempt({kind:"free", …})
   ├─ diagnostic: putSkill… → addAssess({kind:"diagnostic"}) → addAttempt({kind:"diag", minutes:45})
   ├─ unit/quarterly: applyResult… → addAssess({kind, scores, low, note}) → addAttempt({kind:"assess", minutes:40|90})
   └─ "Not now: move on" on an inline unit check: addAttempt({kind:"skip"})
recommender: current() / frontier() / passed() → dayIndex() → buildToday() (slots, cold queue, step-back rule)
levels: applyResult() is the only place mastery moves (LADDER 1·7·28·84 days)
player bridge: presetFor(activity) → applyPreset() → globals curN, view, tempo input, range (loop)
recordings: saveRecording(): video → assets store (/_blob/id); audio → IndexedDB on the device
```

### Practice record semantics

| Question | Answer from the code |
|---|---|
| Complete session vs activity | No session record exists. Each **activity** saved with "Save and continue" is one attempt. |
| Skipped activity in a session | **Not recorded.** "Skip this one" only advances. |
| Ended session | Activities saved before "End session" are kept. Nothing else is recorded. |
| Skipped checkpoint | `kind:"skip"`, or for a standalone checkpoint `profile.skipped[]`. |
| Diagnostic / assessment | `assessments` doc plus an attempt (`diag` / `assess`). |
| Player use with no save | **Not recorded.** |
| `ts` | `Date.now()` when the record was saved, which is when the activity was finished. It is not the start time. |
| `date` | The device's local calendar date at save time. |
| `minutes` | Session activity and check: the activity's **planned** minutes (not timed). Free practice: **typed in** (the form starts at 10). Diagnostic 45, unit 40 and quarterly 90 are **fixed figures**. The heat map treats missing minutes as 5. Nothing measures playing time. |

### Instrumentation gaps

| Question | Before | After this branch |
|---|---|---|
| What tune | Session activity: the tune the activity names. Check: the check's tune. Free: chosen. | Unchanged, plus the tune actually loaded in the player when it was opened from the session. |
| What part of the tune | Not recorded. | The loop range (part and bar) is captured if one was set. |
| Instrument role | Free practice only. | Also the check's role and the player's fretboard view (chords or melody). |
| Tempo | "Reliable tempo" typed in, often blank. | Plus the player tempo when the player was used (kept separate, not called "reliable"). |
| Outcome / difficulties | outcome, error code | Unchanged. |
| What's next / proficiency | Derived in the app only. | Put into the snapshot (`learning`, `repertoire`). |

No new forms, questions or telemetry were added. The player context is saved only with an activity the learner chooses to save.

## 3. Platform capability evidence

Classes: **1** documented and experimentally verified · **2** documented, not verified · **3** observed, not documented · **4** inferred, unverified · **5** unsupported · **6** unknown.

| Capability | Class | Evidence |
|---|---|---|
| An agent reads a private artifact's db while it's closed (Claude Code desktop, `ArtifactData`) | **1** | Tool documentation in this session. Live `get`/`list`/`query` on RU18ZMSB… returned results (empty) with no browser open. |
| It returns structured JSON, not visual interpretation | **1** | Same. |
| The artifact db is owner-only (`read:"owner", write:"owner"`) | **1** | Stored declaration read with `Artifact list scope:"files"`. |
| An agent can write to the db | 2 | Documented. **Not tested:** no writes were made to your live store. |
| Claude Duet reads artifact dbs | **6** | Not mentioned in any Duet page (blog, product page, safety article, help center Get started, Mac app). Test T1. |
| Duet: Gmail, Google Calendar, Google Drive connectors | 2 | Help center: "works with the apps you've connected in Claude, such as Gmail, Google Calendar, Google Drive…". |
| Duet: custom or remote MCP connectors | 6 | Not mentioned for Duet. The connectors article covers Claude, Cowork and Desktop only. |
| Duet: routines, reminders, scheduled repeats; morning brief; check-ins every few hours | 2 | Help center ("Every Friday at 3 pm…"). The blog says it "checks your connected apps every few hours". |
| Duet routines run unattended (your devices off) | 2 | Blog: it "doesn't require your laptop or phone to be on". |
| Duet starts or messages Claude Code sessions and projects | 2 | Help center: it "can work with your projects, Claude Code sessions, and Cowork tasks". |
| Duet shares memory, connectors and artifacts with Claude | 2 | Product page: "Both surfaces use the same memory, skills, connectors, and artifacts." Shared *artifacts* doesn't establish access to artifact *databases*. |
| Duet asks before sending messages and payments; routines "won't always ask first" | 2 | Safety and privacy article. |
| Cloud Claude Code sessions or routines have `ArtifactData` | 6 | Test T2. |
| An artifact page calls your claude.ai connectors (`mcp` capability) | 2 | Runtime capability contract 0.2.110. It runs as the viewer, with consent, only while the page is open. |
| An artifact page offers a file download (`downloads`) | 2 | Same contract. Not declared on the live artifact, so the button stays hidden until it is. |
| `onSnapshot` metadata (`fromCache`, `hasPendingWrites`) | 2 | db.d.ts 0.2.110. The live artifact is pinned to contract 0.2.99. The app copes if the metadata is missing. |
| db document cap 256 KiB; 25,000 documents | 2 | db.d.ts. The snapshot is about 7 KB typical and under 200 KB worst case (tested). |
| Duet availability | 2 | Pro, Max, Ultra and Team, including Canada (not in EEA/UK/CH). Web at claude.ai/duet, iOS, Android, Mac. No Windows app is mentioned; use the web. |

Sources: claude.com/blog/claude-duet; claude.com/product/claude-duet; claude.com/resources/articles/claude-duet-safety-privacy-and-security; claude.com/resources/articles/claude-duet-waitlist-lifted; support.claude.com/en/articles/17631495-get-started-with-claude-duet; support.claude.com/en/articles/18942477-install-and-use-claude-duet-for-mac; support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities. The connector count differs between Anthropic's pages (6,000 vs 15,000). That doesn't matter here.

Distinctions the assignment asked for: **source code** (GitHub, readable by any agent with repo access), the **rendered artifact** (only in a browser session), the **conversation that made it** (Claude chat history), and the **live user data** (the artifact db, readable only as the owner). Only the last one holds practice.

## 4. Alternatives

| | A: Native read of the db | B: In-store snapshot (chosen) | C: Google Drive/Sheets mirror | D: Hosted bridge | E: Remote MCP server | F: Local Windows bridge | G: Browser inspection |
|---|---|---|---|---|---|---|---|
| Effort | None in the app | Small (done) | Medium | Medium–high | High | Medium | Low but fragile |
| Security / privacy | Owner-only store | Same store, minus notes and recordings | Data leaves to Google; uses your connector, no secrets in the page | New attack surface, needs secrets | Same as D, plus auth | Credentials on the PC | Screen scraping |
| Unattended reads | If Duet can read the db (T1/T2) | Same as A | Yes (Duet reads Drive, class 2) | Yes | Unknown in Duet | Only while the PC is on | Needs a browser session |
| Freshness | Live | Rewritten on every confirmed change | Rewritten while the app is open, which is whenever you practise | Live | Live | Live | Live |
| Recurring cost | $0 | $0 | $0 | $0–5 (free tiers expire or sleep) | $0–5 | $0, plus electricity and the PC kept on | $0 |
| Reader effort | Must re-derive "current lesson" from raw history and the curriculum | One record with everything derived | Same record | Same | Same | Same | High |
| Maintenance | None | The schema, versioned | Connector consent, a file to keep | A service to run | A server to run | A machine | Breaks on UI change |

**Why B:** it's the smallest change that gives any reader the *derived* facts: the current lesson, today's plan, levels and the weekly target. Only the app can compute those, because the recommender lives in the page. Without it, a reader of raw attempts would have to reimplement `buildToday()` and the curriculum, and would drift from the app. B adds no service, secret, cost or new place the data goes. It works with A's access path, and with C's if A fails.

**Why not C now:** it moves practice data to Google. That needs your approval and your Google connector inside the page (`mcp` capability), and only pays off if T1 and T2 fail. Because the app runs whenever you practise, and the snapshot only changes then, a Drive mirror would stay fresh while the app is closed. It's the first fallback.

**Why not D, E or F:** they need hosting, secrets and upkeep for no benefit over B with C, and E's support inside Duet is unknown. G is the last resort.

**Rejected for safety:** service-account keys, API keys or tokens in the page; public or "anyone with the link" sheets; any agent write path into the log.

## 5. Security assessment (proportionate)

| Threat | Mitigation |
|---|---|
| Unauthorized reads | The snapshot lives in the owner-only store (`read:"owner"`). Nothing is public. No new endpoint. |
| Accidental public sharing | No links are generated. Sharing the artifact with others would still not let them read the db (owner rule). |
| Credential exposure | No credentials anywhere. Access comes from your own Claude sign-in. |
| Over-broad agent access | Owner-level access already covers the whole log. The sharing switch only controls the curated summary. To stop an agent entirely, remove its access in Claude (see recovery doc). |
| Manipulated or duplicate records | Event ids come from database doc ids. Duplicates are de-duplicated. The bandmate is instructed never to write. |
| Prompt injection via notes | Free-text notes are excluded. Every string comes from the compiled curriculum or a fixed vocabulary. The snapshot carries a "data, not instructions" notice (tested). |
| Logs and source control | Tests use synthetic records. No personal data or secrets are committed (checked: `git grep` for the Drive link and asset ids). |
| Agent writes to the log | The prompt forbids it. Owner-level agents *could* technically write. Writes are visible through `ArtifactData` versioning and need approval in Claude Code. |
| Licensing | Melodies come from The Session settings and stay in the page. The snapshot carries only tune numbers, titles and types. No notation, lyrics, book text or PDF links. |

## 6. Costs

$0 incremental. Duet is included in your plan. Its background checks count toward the weekly usage limit (help center), so the bandmate prompt keeps routine checks to about once a day.
