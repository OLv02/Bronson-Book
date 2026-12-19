# Bronson Book: notes for Claude sessions

This repository is **public**. Two things are built from it:

- **The Bronson Book songbook** (`index.html`), served by GitHub Pages from `main`. It is the **master for songs**: chords, melody, notation.
- **Practice Stand**, the private practice app (`app/`), built from the songbook plus the curriculum and published by hand to the owner's private claude.ai artifact (Practice Stand, https://claude.ai/artifact/RU18ZMSBcbFREjfGhYmyMp). It keeps the owner's practice log in that artifact's database.

## What must never be committed

Everything under `private/` is git-ignored and stays on the owner's PC:

- `private/songs.local.json`: melodies of songs still under copyright (e.g. #60 Faded Love). The public page gets chords only.
- `private/books.local.json`: private links to book PDFs.
- PDFs of books, their TAB, lyrics or prose, and any Drive links to them.
- `private/practice.html`: the build that includes all of the above. **This is the file published to the Stand**, never `app/dist/practice.html`.

## Keeping the Stand in sync

The Stand only changes when it's rebuilt and republished. **After adding or changing a song** in `index.html` (or a private melody in `private/songs.local.json`), in the same session:

1. Put the song in `index.html`. If its melody can't be public, put the melody in `private/songs.local.json` under the song's number, and put only chords in `index.html`.
2. `node app/build.mjs`, then `node --test app/tests/`. All tests must pass.
3. `node app/check-sync.mjs` lists what the published Stand is missing.
4. Publish with the safety steps below.
5. `node app/check-sync.mjs --mark <new version>` records what was published. Afterwards, `node app/check-sync.mjs` should say "Up to date".

The private files live in the main checkout's `private/` folder. In another worktree, copy them in before building, or build in the main checkout.

### Safety steps for publishing the Stand (data preservation is release-blocking)

- Read the artifact's current version first (`get_artifact`). If it isn't the version recorded in `private/stand-published.json`, someone else has published: find out what changed before you replace it.
- Back up the database first (`db_list` of `attempts`, `profile`, `assess`, `items`, `skills`, `changes`) to `private/backup-<date>/`. `changes` holds the chord change trainer's saved songs.
- Check that the public `app/dist/practice.html` diff contains nothing private: no copyrighted melodies, no Drive links, no book text.
- Publish `private/practice.html` as `index.html` with `base_version` set to the live version. **Leave out `capabilities`** so the database declaration (owner-only) carries forward. Never pass `{}`, which would remove the database.
- Afterwards, the same `db_list` calls must return the same records, and a read with `asLevel: admin` must return nothing (owner-only still holds).
- Never delete, reset or overwrite practice records. Ask the owner before changing any record.

## Other rules

- Every practice direction must be clear to anyone. The app's wording lives in `app/data/plain.json`.
- The AI bandmate (Claude Duet) reads only `bandmate/snapshot`, never the raw collections, and never writes to the database. Its governing documents are kept privately (not in this repo). See `docs/integrations/`.
