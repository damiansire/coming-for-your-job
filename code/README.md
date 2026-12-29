# The code of the talk

A static [Astro](https://astro.build) page with no backend and two dependencies, Astro and GSAP. It is published at
https://damiansire.com/coming-for-your-job/, and every push to `main` that passes CI also goes to
https://damiansire.github.io/coming-for-your-job/.

## What is here

- **The talk:** `src/content/galaxy-talk.ts`, every line in both languages and what the stars draw on it. It starts with
  one touch and runs by itself; "Next" and the right arrow move it on, and it waits for the line to end. "Pause" and the space
  bar make it wait there, and the list on the side goes straight to any of its five chapters.
- **The scripts at the root:** `guion.es.md` and `guion.en.md` are generated from the talk by `src/content/guion.ts`.
- **The sky:** dots on a canvas that are a galaxy, a face, a question or a scene (`src/scripts/galaxy/`). A scene is a function
  of the second it is at (`theatre/`): it moves people and things made of parts, and each star belongs to one part.
- **Him:** an SVG character with springs and a mouth that follows the voice (`src/components/art/`, `src/scripts/cast/`).
- **The voices:** one clip per line, recorded with Gemini TTS. The page plays them by exact text, so a changed line goes
  quiet until it is recorded again, and a test says so. Two lines have no clip on
  purpose: the voice actor's, and the last one, which only the stars say.
- **The sounds:** short recordings of real things (`public/sounds/`), each at the second it happens. A scene says what is
  heard in it next to how it is drawn (`heard`), `src/scripts/galaxy/score.ts` has what is heard between scenes, and a
  test says if a recording is missing or nobody uses it.
- Reduced motion freezes the sky; the keyboard works; without JavaScript the page shows the whole talk as text.

Tested only in headless Edge and Chromium. Real phones, Safari and Firefox are still to check: an issue from any of them
helps.

## Run it

Node 22.18 or later, from this folder.

```bash
npm ci
npm run dev      # astro dev, open the address it prints
npm run verify   # the gate CI runs: tsc --noEmit + vitest + astro build
npm run guion    # writes guion.es.md and guion.en.md again after a change to the talk
npm run build    # static site in dist/
```

In dev, `?line=12` starts the talk on that line and `?lang=es` in Spanish.

## Contributing

Issues and pull requests are welcome. The words of the talk are Damián's: a change to a line goes in only if he says yes
to that exact text. By sending a contribution you agree that it goes under the license of the part it touches.

## License

The code is [MIT](../LICENSE). The words, voices and drawings of the talk are [CC BY-NC-ND 4.0](LICENSE-CONTENT.txt).
Both ask for credit to Damián Sire. The sounds are in the public domain. The details are in [LICENSING.md](LICENSING.md).
