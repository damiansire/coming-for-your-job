import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    // gsap ships ESM syntax in a package without "type": "module", so Node cannot always load it raw.
    server: { deps: { inline: ['gsap'] } }
  }
});
