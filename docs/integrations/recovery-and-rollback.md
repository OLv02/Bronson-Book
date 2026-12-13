# Recovery and rollback

Deliverable I

## What must be preserved

Your log lives in Practice Stand's private artifact database (`profile/me`, `items`, `skills`, `attempts`, `assessments`), plus anything in a browser's local storage (`bbapp-state`), plus recordings (video in the artifact's asset store, audio in each device's IndexedDB `bbapp-rec`). The integration **adds one document** (`bandmate/snapshot`) and **two optional profile fields** (`bandmate.share`, `bandmate.tz`). It changes nothing else. One addition to practice records: a `player` field, which old code ignores.

## Backup before publishing 🛠

**Done Dec 13, 2026:** `Bronson-Book/private/backup-2026-12-13/db/` (profile and practice records) and `.../wip/` (your uncommitted changes as a patch and file copies). Repeat right before publishing.

Read-only export of the live database to local JSON files, outside git:

```
ArtifactData list  url=<Practice Stand>  collection=attempts     out_dir=private/backup-YYYY-MM-DD
ArtifactData list  … collection=assessments / items / skills    (page with cursor until done)
ArtifactData get   … collection=profile doc_id=me
```

Keep the folder in git-ignored `private/`. On a device that's in local mode, copy local storage instead: open the app, then on Progress use **Copy summary (JSON)** for the summary. The full `bbapp-state` needs a browser console. Ask Claude Code to walk you through it.

## Turn the integration off

- **Stop sharing:** Progress → Bandmate connection → untick. The app replaces `bandmate/snapshot` with `{sharing:"disabled"}`. If that write fails, the panel says so and keeps retrying while the app is open.
- **Stop the bandmate reading anything:** in Duet, delete or pause its routines (Duet settings → "Pause all scheduled tasks"), remove its standing instructions, and, if T2 is the path, stop or archive the Claude Code session or routine it uses. Owner-level agents can read the raw log even with sharing off. The switch controls the curated summary, not your account's access.
- **Revoke connectors:** claude.ai → Settings → Connectors → disconnect Google Calendar or Drive if you want.
- **What may remain:** anything Duet already read can stay in its conversation history and memory until you delete it (Duet: "delete your history or reset what it remembers"). Calendar events it created with your OK stay in your calendar.

## Roll back the app

- The change is additive. The previous version ignores `bandmate/*` and the `player` field, so **rolling back loses no practice data**.
- Code: `git revert` the commits on `duet-bandmate-integration` (or don't merge it). `v2-practice-app` stays as it was.
- Live page: the version before this release is `1797060224-e063` (Dec 12, 07:23 UTC). Its saved HTML can be republished as is. Or rebuild from the previous commit (`git checkout 0ead3c4 -- app && node app/build.mjs`, with your build fix) and publish `private/practice.html` to the same URL, without `capabilities`. **Artifact version history:** the Artifact tool can republish an earlier version, but it doesn't touch the database, which is kept across versions. Rolling the page back doesn't roll data back, and data isn't deleted.
- Optional cleanup after a rollback: delete `bandmate/snapshot` (and `bandmate/probe` if T0 ran) with your approval.

## Sync problems

| Status in the panel | Meaning | Do |
|---|---|---|
| Couldn't update your bandmate's summary (code) | The summary write failed. Practice is saved. | Nothing. It retries while the app is open (30 s, 1 min, 2 min… up to 10 min) and on every reopen. |
| Waiting: your practice log has a save problem | A practice save failed (the existing Today banner). | Fix that first, then reload. The summary never counts unsaved records. |
| This device saves only in this browser | Local mode: claude.ai wasn't reached at load. | Sign in and reload. History saved in local mode stays in that browser (see Step 0 in setup). |
| Sharing is off, but the summary … hasn't been cleared yet | Turning sharing off couldn't clear the record. | Keep the app open briefly, or reopen it later. It retries. |

Retries rewrite one whole record and never add practice records, so they can't create duplicates.

## Limits to know

- Practising on a device in local mode is invisible to the bandmate until that history is moved into the store, which isn't built.
- The summary counts the newest 800 attempts. Beyond that, `historyComplete` is `false`, and the bandmate is told how far back counts go.
- The summary refreshes only when the app is open. Since you log practice in the app, that is when it changes.
