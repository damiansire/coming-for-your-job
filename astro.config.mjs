import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  output: 'static',
  // The toolbar's own script is the only thing that errors on this page in dev, and its pill sits on top
  // of the tab bar in every capture.
  devToolbar: { enabled: false }
});
