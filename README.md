# Bronson Book

**Backing guitar**: a practice page for 54 tunes from the Bronson Fiddle Songbook. It plays a guitar backing, and a fiddle melody for 44 of the tunes, while a fretboard shows exactly which shape to hold and which strings to hit on every beat.

**Live page:** https://olv02.github.io/Bronson-Book/

Or open `index.html` in any browser, on a phone or a computer. There's no build step. Below the play-along, a songbook panel shows each tune's sheet music, Nashville numbers, recordings and melody notation with guitar TAB.

## Guitar curriculum

[docs/curriculum/](docs/curriculum/README.md) holds a 52-week deliberate-practice guitar curriculum built from this songbook, aimed at bluegrass and Celtic guitar. It includes an evaluation of every tune, a skill tree, week-by-week and day-by-day plans, practice templates, assessments and plain-language notes. Start with [the first four weeks](docs/curriculum/11-first-four-weeks.md).

## Practice Stand (version 2)

**Practice app:** https://claude.ai/artifact/RU18ZMSBcbFREjfGhYmyMp

Version 2 is one private app for the whole practice loop: a daily session built from what you can actually play, the full play-along player, a map of all 52 lessons, mastery checks with optional recordings, streaks and progress, a metronome with a speed trainer, and tuning notes. It only opens when you're signed in to claude.ai as its owner. The design is in [docs/proposal-v2-learner-centric.md](docs/proposal-v2-learner-centric.md) and the source is in [app/](app/).

The app also has a book viewer: activities that cite *The Bluegrass Rhythm Guitar Manual* ("Hatfield p. 16") open the book at that page inside the app. The PDF is copyrighted, so it's kept out of this repo in the git-ignored `private/` folder and published only with the private app (see [docs/curriculum/README.md](docs/curriculum/README.md)).

After changing `index.html` or the curriculum, rebuild it with `node app/build.mjs`. That writes `app/dist/practice.html`, and `node app/serve.mjs` previews it at http://localhost:8765.

### Version 1

Version 1 is still available, unchanged:

- **Play-along page:** https://olv02.github.io/Bronson-Book/ (this repo's `index.html`).
- **Practice Stand v1 dashboard:** https://claude.ai/artifact/AtcsXmg6SsBzZQXQR3YR3q, with its source in [docs/practice-stand-v1.html](docs/practice-stand-v1.html). It shows the plan and notes and logs sessions, in its own log, separate from version 2.
- The git tag `v1` marks this repo as it was before version 2.

## Files

- `index.html`: the page, including all song data.
- `app/`: the version 2 practice app (source, build script and local preview server).
- `sheets/`: sheet music images from the songbook, plus the circle of fifths chart.
- `tabs/`: original tab files, such as Fei Ho's PowerTab arrangement of Wild Mountain Thyme (#58). Open `.ptb` files in Power Tab Editor or TuxGuitar.
- `vendor/abcjs-basic-6.6.4.min.js`: [abcjs](https://abcjs.net) (MIT license), which draws the melody notation. It loads only when you open Learn melody.

Keep these together: the page loads the images and abcjs from those folders.

See [docs/backing-guitar.md](docs/backing-guitar.md) for the full guide: the panels, how playback works, where the chords and melodies come from, song-by-song coverage, limitations, and a practice quick start.
