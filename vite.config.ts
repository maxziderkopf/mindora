import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon-v2.svg', 'apple-touch-icon-v2.png', 'favicon-v2-32.png'],
      manifest: {
        name: 'Mindora – deine Lernplattform',
        short_name: 'Mindora',
        description: 'Lernen mit Lektionen, Quiz, Karteikarten, Prüfungen, Vorlesen und KI-Assistent – auch offline.',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#070d1a',
        theme_color: '#070d1a',
        icons: [
          { src: 'icon-v2-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-v2-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-v2-192-maskable.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: 'icon-v2-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        // Alles wird vorab gespeichert, auch die Themen aus inhalte/ – so läuft die App komplett offline.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,mjs}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true
      }
    })
  ],
  base: './',
  build: { target: 'es2022', chunkSizeWarningLimit: 1500 },
  // GitHub rechnet langsamer als der PC: Die üblichen 5 Sekunden je Test sind dort zu knapp
  test: { environment: 'node', testTimeout: 60_000 }
} as any);
