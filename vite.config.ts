import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // a new version is taken into use only after the game is closed, so a match is never interrupted
      registerType: 'prompt',
      injectRegister: 'script-defer',
      manifest: {
        id: '/',
        start_url: '/',
        scope: '/',
        name: 'RaitoZ – Kumite 2027',
        short_name: 'RaitoZ',
        lang: 'fi',
        display: 'standalone',
        orientation: 'any',
        background_color: '#1b0f12',
        theme_color: '#1b0f12',
        categories: ['games'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,svg,ico}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    sourcemap: false,
    // no data: URLs, because the CSP allows fonts and styles only as files
    assetsInlineLimit: 0,
  },
});
