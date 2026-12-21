# Contributing

Issues and pull requests are welcome: a bug, a screen where something overlaps, a browser where it breaks, a line that
reads badly in English, an idea for the talk.

## Before a pull request

```bash
cd code
npm ci
npm run verify   # tsc --noEmit + vitest + astro build, the same gate CI runs
```

`npm run dev` opens the talk, and `?line=12` starts it on that line, only in dev.

## Changing what the talk says

The words are Damián's. Read the script in your language, [guion.en.md](../guion.en.md) or
[guion.es.md](../guion.es.md). If you think a line is worth changing, open an issue, or edit it there and open a pull
request: no code needed. It goes in only if he says yes to that exact
text, and he moves it into the code himself. Those files are generated from `code/src/content/galaxy-talk.ts`, so the
check fails on a pull request that edits them by hand: that is expected. If you do change the code, `npm run guion`
writes them again. Changing a line also leaves it without a voice until it is recorded again: the tests will say so.
Damián records the voices, so a pull request never needs a key. Never commit one.

## Licenses

By sending a contribution you agree that it goes under the license of the part it touches: MIT for the code,
CC BY-NC-ND 4.0 for the talk. See [LICENSING.md](../code/LICENSING.md).
