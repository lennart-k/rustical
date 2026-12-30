import { fileRoutes } from 'filesystem-routing/vite';
import { defineConfig } from 'vitest/config';
import solid from '@solidjs/vite-plugin';

export default defineConfig({
  // Turnkey client mode: no index.html and no mount file — the plugin generates
  // the entries around src/App.tsx (wrapped in src/Document.tsx) and `vite build`
  // prerenders the shell into a purely static dist/client.
  plugins: [
    // `extensions` makes @solidjs/vite-plugin also compile the `?pick=` route
    // modules the fileRoutes plugin emits (their ids end in a query string).
    solid({ start: false, extensions: ['.jsx', '.tsx'], diagnostics: false, ssr: false }),
    fileRoutes({ types: true }),
  ],
  environments: {
    client: {
      build: {
        outDir: 'dist'
      }
    }
  },
  server: {
    port: 3000,
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./vitest-setup.ts'],
  },
  build: {
    target: 'esnext',
    assetsInlineLimit: 0,
  },
  base: '/frontend'
});
