# AI is coming for your job. Which part?

![Damián on a small orange planet, holding a mate, in front of a galaxy of dots that says "Let's have an honest conversation..."](code/docs/cover.png)

A talk of a few minutes between a developer and a galaxy, about AI, work and fear. Every light in the galaxy is something
somebody wrote, and while he talks the stars draw what he says. It is in English and in Spanish, with voices.

It is published at **https://damiansire.com/coming-for-your-job/**. The home page of damiansire.com is the same talk,
opening with his name.

The whole script, line by line, with who speaks and what the stars draw, is in one file per language. Read the one in
yours: **[guion.en.md](guion.en.md)** in English, **[guion.es.md](guion.es.md)** in Spanish. If you think a line is
worth changing, open an issue or a pull request on that file.

![The stars draw a smiling developer typing on a laptop while he says "The typing."](code/docs/drawing.png)

## What is here

A static [Astro](https://astro.build) page with no backend and two dependencies, Astro and GSAP. Everything that
makes it run is in `code/`.

- **The talk:** `code/src/content/galaxy-talk.ts`, every line in both languages and what the stars draw on it. It starts with
  one touch and runs by itself; "Next" and the right arrow move it on, and it waits for the line to end.
- **The sky:** dots on a canvas that are a galaxy, a face, a name or a scene (`code/src/scripts/galaxy/`). The
  scenes are flat drawings in `scenes.ts`, turned into dots.
- **Him:** an SVG character with springs and a mouth that follows the voice (`code/src/components/art/`, `code/src/scripts/cast/`).
- **The voices:** one clip per line, recorded with Gemini TTS. The page plays them by exact text, so
  a changed line goes quiet until it is recorded again, and a test says so.
- Reduced motion freezes the sky; the keyboard works; without JavaScript the page shows the whole talk as text.

Tested only in headless Edge and Chromium. Real phones, Safari and Firefox are still to check: an issue from any of them
helps.

## Run it

Node 22.18 or later.

```bash
cd code
npm ci
npm run dev      # astro dev, open the address it prints
npm run verify   # the gate CI runs: tsc --noEmit + vitest + astro build
npm run build    # static site in dist/
```

In dev, `?line=12` starts the talk on that line and `?lang=es` in Spanish.

## Contributing

Issues and pull requests are welcome. The words of the talk are Damián's: a change to a line is a proposal he says yes
or no to. See [CONTRIBUTING.md](.github/CONTRIBUTING.md).

## License

The code is [MIT](LICENSE). The words, voices and drawings of the talk are
[CC BY-NC-ND 4.0](code/LICENSE-CONTENT.txt). Both ask for credit to Damián Sire. The details are in
[LICENSING.md](code/LICENSING.md).
