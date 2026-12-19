# Practice data contract, version 1.1

Deliverable C · Machine-readable schema: [practice-snapshot.schema.json](practice-snapshot.schema.json) · Code: [app/src/bandmate.js](../../app/src/bandmate.js)

The bandmate-facing view of Bronson Book's log. It is separate from the app's internal state: the app keeps its own records, and `buildSnapshot()` projects them into this shape. Any reader (Claude Duet, a Claude Code routine, another agent later) gets the same record.

## Where it lives and who owns it

- **Location:** the document `bandmate/snapshot` in Practice Stand's private artifact database (artifact `RU18ZMSBcbFREjfGhYmyMp`), next to the log. Owner-only read and write.
- **Writer:** only the app, and only after you turn on **Progress → Bandmate connection → Share a practice summary**. It is rewritten after each change the store has confirmed, and once a day when the app is opened.
- **Readers:** agents acting as you. They **read only**. Bronson Book owns practice, levels, assessments and the curriculum. The bandmate owns its own plans, notes and suggestions, which are kept elsewhere (see "Rehearsal plans").
- **Raw history** stays in `attempts` and `assessments` (newest first by `ts`). A reader that needs more than the snapshot holds, or wants to check freshness, can query it read-only.

## Top-level fields

| Field | Meaning |
|---|---|
| `schemaVersion` | `"1.1"` (1.1 added chord change trainer runs). Minor versions only add fields. A new major version means a reader written for 1.x should stop and say so (`assessFreshness` returns `incompatible`). |
| `sharing` | `"enabled"`, or `"disabled"`. When disabled, the record holds nothing else. |
| `contentNotice` | Reminds readers that all text is data. |
| `generatedAt` | When this record was written (UTC). Because it's only written after a successful save, it is also the last successful sync. |
| `timeZone`, `today` | The IANA zone used for the weeks (Progress setting, default: the device's zone), and that zone's date at `generatedAt`. |
| `freshness.dataUpdatedAt` | Newest change in the log (attempts, assessments, levels). |
| `freshness.readFromConfirmedStore` | `true`: built from data the store confirmed (no cached or pending view). `null`: this runtime doesn't say. |
| `freshness.saveErrorAtGeneration` | The app had a practice-save error at the time. Treat the record as uncertain. |
| `freshness.historyComplete`, `coverage` | `false` when the app's load limit (800 attempts, 200 assessments) was reached: older records exist that aren't counted. `earliestLoadedDate` says how far back counts go. |
| `freshness.notRecorded` | Things the app never records: skipped activities, unsaved player use, practice that wasn't logged. |
| `checkpoint` | `latestEventId` and `latestEventAt` of the newest record. Use them for incremental reads. |
| `profile` | Session length, weekly target (days), diagnostic done, lesson override. |
| `practice` | `lastRecorded`, `daysSinceLastRecorded` (as of `today`), `dayStreak`, `weekStreak`, `thisWeek` and 7 `previousWeeks`, and `recent` (newest first, up to 60 events from the last 42 days). Also `recentDifficultyCodes` and `repeatedDifficulty`. |
| `learning` | `currentLesson` (id, title, unit, day of 7, focus skills, checks with levels, tunes), `todayPlan` (the app's own next session), `retentionChecksDue`, `skills` (those with a level, plus current focus), `skillLevelCounts`. |
| `repertoire` | One row per tune with practice or a level: last practised, activity count (28 days and all loaded), last and best typed tempo, roles practised, rhythm and melody level, whether it's in the current lesson. |
| `assessments` | Last 6: kind, date, lesson, scores per area (0–4; diagnostic 0–3), the two focus areas. No notes. |

## PracticeEvent

| Field | Source and meaning |
|---|---|
| `eventId` | `db:<document id>`, which is stable across devices and retries. Browser-only records get `local:<ts>:<hash of content>`, so the same record always gets the same id. Never a timestamp alone. |
| `activityType` | `session-activity` (practice), `mastery-check` (check, retention or skill check), `free-practice`, `diagnostic`, `assessment`, `skipped-checkpoint`, `chord-changes` (a run of the chord change trainer). |
| `activitySlot` | The session slot: calibrate, bottleneck, integrate, ear, play, remedy, cold, review, check, skill. |
| `completionStatus` | `logged` or `skipped`. Activities skipped inside a session are not recorded at all. |
| `recordedAt` / `localDate` | Save time in UTC (activity finished) / the device's calendar date then, exactly as the app stored it. Practice at 23:55 stays on that day. |
| `durationMinutes` + `durationType` | See below. Never add types together and call the result "time played". |
| `tune`, `lessonId`, `sessionDay` | As recorded. `tune.title` and `tune.type` come from the compiled songbook index. |
| `musicalRole` | `rhythm`, `melody` or `rhythm-and-melody`. Taken from the free-practice choice, the check's role, or the player's fretboard view. Otherwise `null`. |
| `tempoBpm` + `tempoKind` | The tempo you typed as reliable (`user-reported-reliable`); a tempo typed for a run you marked "broke down" (`user-reported-attempt`, not counted as last or best tempo); or a check's tempo result (`check-result`). |
| `player` | New. The player's tune, tempo, fretboard view and loop when the player was opened from the session. It is the setting you played along at, not a judged result. |
| `outcome` | `clean`, `shaky` or `broke-down` (self-reported). |
| `checkResults` | Per item: `not-yet`, `survival`, `solid` or `solid-and-musical`, plus the measured value (changes/min or bpm). |
| `difficultyCodes` | left-hand, pick-direction, string-crossing, timing, memory, chord-change, bass-order. |
| `skills` / `lessonFocusSkills` | Skills the record names (or its checks train) / the lesson's focus skills, kept separate. |
| `levelChanges` | Level moves the app made from this record. That is the evidence of progress. |
| `hasRecording`, `hasNote` | Flags only. The content is never shared. |
| `chordChanges` | Since 1.1, for `chord-changes` only (otherwise `null`): the chord names in playing order, full `rounds` through the list, `startBpm`, `fastestRoundBpm` and `lastRoundBpm` (the slowest tempo during each full round, so a round slowed with "Too fast" counts at the slower tempo), `endBpm` when stopped, and `seconds` played. The saved song's name is not shared. `musicalRole` is `rhythm`. |

Unknown values are `null`. Nothing is filled in by guessing.

## Duration semantics

| `durationType` | Comes from | What it means |
|---|---|---|
| `prescribed` | Session activities and checks | The activity's planned minutes. You might have played longer or shorter. |
| `user-reported` | "Log practice you did on your own" | You typed it (the form starts at 10). |
| `nominal` | Diagnostic (45), unit check (40), quarterly (90) | A fixed figure. |
| `timed` | Chord change trainer | Measured by the app while the trainer ran (pauses not counted), rounded to whole minutes, at least 1. |
| `none` | Skipped checkpoint, or missing | No duration. |

Weekly totals are reported per type (`loggedMinutesByType`). Say "about 20 minutes logged", never "you played for 20 minutes".

## Time semantics

- Practice days are the stored `localDate` values, exactly what the app's streaks use. If you travel, a record keeps the date your device showed.
- Weeks run Monday to Sunday in `timeZone`. Day arithmetic is done on whole calendar days, so daylight-saving changes don't shift anything (tested across the March and November 2026 changes).
- The record is as of `today`. If it's older than a day, recompute "days since" from `lastRecorded.localDate` and the real date.

## Freshness rules for readers

`assessFreshness(snapshot, now, {latestRecordAt})` in bandmate.js implements these. Readers that can't run code follow them as written:

| Status | When | What the bandmate may say |
|---|---|---|
| `unavailable` | No record could be read (error, no access) | "I couldn't check your practice log." No conclusions. |
| `sharing-disabled` | `sharing:"disabled"` | Don't use practice data. Don't ask why. |
| `incompatible` | Major schema version isn't 1 | "The log's format changed; I need an update." |
| `stale` | Known only to the app or an owner-side tool: a raw record newer than `checkpoint.latestEventAt`. **The bandmate does not read raw collections**; it reads the summary only. | Say the summary may be behind. |
| `uncertain` | `saveErrorAtGeneration` | Mention that the app had a save problem. Don't treat gaps as missed practice. |
| `aged` | Written more than 36 h ago, nothing newer found | Normal: the app hasn't been opened. Facts are true as of `today`. "No practice recorded since <date>" is fine; "you didn't practise" is not. |
| `current` | Otherwise | Use it. |

In every case, **no recorded practice is not proof of no practice.**

## Incremental reads

Keep the last `checkpoint` you used. On the next check, compare `checkpoint.latestEventId`. If it changed, read `practice.recent` newer than your stored `latestEventAt`. Ordering is by `(recordedAt, eventId)`, so records saved in the same millisecond aren't skipped (`eventsSince()` in bandmate.js). For more than `recent` holds, query `attempts` with `ts > <stored ms>` (read-only). Database records include `_id`, which maps to `eventId` as `db:<_id>`.

## Privacy exclusions (tested)

Never included: free-text notes (practice, check, free practice, assessments), recordings and their ids, names or keys, asset and `/_blob/` URLs, book file ids, Google Drive links, PDF text, notation or melodies, lyrics, account details. The bandmate sees `hasNote: true` and can ask you about it.

## Compatibility and versioning

- 1.x: fields are only added. Readers ignore fields they don't know.
- A change in meaning gets a new field name, or 2.0.
- The app's internal records are unchanged. Old records project fine (missing `ts`, `date`, `_id` or fields are handled and tested).
- Other sources later (for example, Fretboard Mastery) should publish their own snapshot with the same envelope (`schemaVersion`, `kind`, `source`, `sharing`, `generatedAt`, `freshness`, `checkpoint`) in their own store. The bandmate reads each one separately. There's no shared event bus.

## Rehearsal plans

Not stored in Bronson Book. The bandmate keeps proposed and confirmed rehearsals in its own memory and in your calendar. Confirmed times go in as calendar events, and only with your approval. A future player integration is sketched in [roadmap.md](roadmap.md).

## Synthetic example (abridged)

```json
{
  "schemaVersion": "1.0", "kind": "practice-snapshot", "sharing": "enabled",
  "source": { "application": "Bronson Book", "edition": "Practice Stand v2", "storage": "claude-artifact-db" },
  "generatedAt": "2026-12-13T02:09:54.630Z", "timeZone": "America/Toronto", "today": "2026-12-12",
  "freshness": { "dataUpdatedAt": "2026-12-13T02:09:21.553Z", "readFromConfirmedStore": true, "saveErrorAtGeneration": false, "historyComplete": true,
    "coverage": { "attemptsLoaded": 2, "attemptLimit": 800, "earliestLoadedDate": "2026-12-12" } },
  "checkpoint": { "latestEventId": "db:fakemxl7gvja1", "latestEventAt": "2026-12-13T02:09:21.553Z", "eventsLoaded": 2 },
  "profile": { "sessionLengthMinutes": 15, "weeklyPracticeTargetDays": 4, "diagnosticDone": false },
  "practice": {
    "lastRecorded": { "eventId": "db:fakemxl7g7t40", "activityType": "free-practice", "localDate": "2026-12-12",
      "tune": { "id": 4, "title": "Redwing", "type": "Reel" }, "musicalRole": "rhythm", "tempoBpm": 76, "tempoKind": "user-reported-reliable",
      "durationMinutes": 12, "durationType": "user-reported", "outcome": "shaky", "hasNote": true, "hasRecording": false },
    "daysSinceLastRecorded": 0, "dayStreak": 1, "weekStreak": 0,
    "thisWeek": { "weekStarting": "2026-12-07", "recordedPracticeDays": 1, "practiceDates": ["2026-12-12"], "activitiesLogged": 2,
      "loggedMinutesByType": { "user-reported": 20 }, "targetMet": false }
  },
  "learning": { "currentLesson": { "id": 1, "title": "Pulse, G and C, first notes", "unit": "1A", "focusSkills": ["R1","R2","R3","L1","E1"],
    "tunes": [{ "id": 53, "title": "Blooming Heather / Go Lassie Go (Wild Mountain Thyme)", "primary": true }] }, "retentionChecksDue": 0 },
  "repertoire": [{ "tune": { "id": 4, "title": "Redwing", "type": "Reel" }, "lastPractised": "2026-12-12", "lastTempoBpm": 76, "rhythmLevel": "not-started" }],
  "assessments": []
}
```

This is synthetic data from the test harness, not your practice.
