import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  output: 'static',
  // '/' everywhere but GitHub Pages, whose workflow sets BASE_PATH to the repo's folder.
  base: process.env.BASE_PATH ?? '/',
  // The toolbar's own script is the only thing that errors on this page in dev, and its pill sits on top
  // of the tab bar in every capture.
  devToolbar: { enabled: false }
});
