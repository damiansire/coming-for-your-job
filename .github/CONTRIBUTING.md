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

The words are Damián's. A pull request can propose a new line or a different one, and it goes in only if he says yes to
that exact text. Changing a line also leaves it without a voice until it is recorded again: the tests will say so.
Damián records the voices, so a pull request never needs a key. Never commit one.

## Licenses

By sending a contribution you agree that it goes under the license of the part it touches: MIT for the code,
CC BY-NC-ND 4.0 for the talk. See [LICENSING.md](../code/LICENSING.md).
