# Bronson Book

**Backing guitar**: a practice page for 54 tunes from the Bronson Fiddle Songbook. It plays a guitar backing, and a fiddle melody for 44 of the tunes, while a fretboard shows exactly which shape to hold and which strings to hit on every beat.

**Live page:** https://olv02.github.io/Bronson-Book/

Or open `index.html` in any browser, on a phone or a computer. There's no build step. Below the play-along, a songbook panel shows each tune's sheet music, Nashville numbers, recordings and melody notation with guitar TAB.

## Guitar curriculum

[docs/curriculum/](docs/curriculum/README.md) holds a 52-week deliberate-practice guitar curriculum built from this songbook, aimed at bluegrass and Celtic guitar. It includes an evaluation of every tune, a skill tree, week-by-week and day-by-day plans, practice templates, assessments and plain-language notes. Start with [the first four weeks](docs/curriculum/11-first-four-weeks.md).

**Practice Stand dashboard:** https://claude.ai/artifact/RU18ZMSBcbFREjfGhYmyMp

Open it at the start of every practice session. It shows today's plan and notes, and logs your sessions and Sunday tests. It's private: it only opens when you're signed in to claude.ai as its owner.

## Files

- `index.html`: the page, including all song data.
- `sheets/`: sheet music images from the songbook, plus the circle of fifths chart.
- `tabs/`: original tab files, such as Fei Ho's PowerTab arrangement of Wild Mountain Thyme (#58). Open `.ptb` files in Power Tab Editor or TuxGuitar.
- `vendor/abcjs-basic-6.6.4.min.js`: [abcjs](https://abcjs.net) (MIT license), which draws the melody notation. It loads only when you open Learn melody.

Keep these together: the page loads the images and abcjs from those folders.

See [docs/backing-guitar.md](docs/backing-guitar.md) for the full guide: the panels, how playback works, where the chords and melodies come from, song-by-song coverage, limitations, and a practice quick start.
