import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      injectRegister: false,
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'audio/baqarah-preview.mp3', 'audio/notif/soft-chime.mp3', 'audio/notif/crystal-bell.mp3', 'audio/notif/warm-wood.mp3', 'audio/shamim/002000.mp3', 'audio/shamim/002001.mp3', 'audio/shamim/002002.mp3', 'audio/shamim/002003.mp3', 'audio/shamim/002004.mp3', 'audio/shamim/002005.mp3', 'audio/shamim/002006.mp3', 'audio/shamim/002007.mp3', 'audio/shamim/002008.mp3', 'audio/shamim/002009.mp3', 'audio/shamim/002010.mp3'],
      manifest: {
        name: 'Quran-Board',
        short_name: 'Quran-Board',
        description: 'Minimalist dual-face hardware Quran recitation and memorization instrument.',
        theme_color: '#0B0D10',
        background_color: '#0B0D10',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
        ]
      },
      workbox: {
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,woff2,json,mp3}'],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/everyayah\.com\/data\/.+\.mp3$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'quran-instrument-audio-v1',
              expiration: { maxEntries: 6500, maxAgeSeconds: 60 * 60 * 24 * 365 }
            }
          },
          {
            urlPattern: /^https:\/\/api\.alquran\.cloud\/.+/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'quran-instrument-pages-v1',
              expiration: { maxEntries: 700, maxAgeSeconds: 60 * 60 * 24 * 365 }
            }
          },
          {
            urlPattern: /^https:\/\/api\.quran\.com\/api\/v4\/(?!tafsirs\/).+/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'quran-instrument-pages-v1',
              expiration: { maxEntries: 700, maxAgeSeconds: 60 * 60 * 24 * 365 }
            }
          }
        ]
      }
    })
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts']
  }
});
