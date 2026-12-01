import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icon-192.png', 'icon-512.png'],
      manifest: {
        lang: 'ko',
        name: '유럽 겨울 여행',
        short_name: '유럽 여행',
        description: '15일간의 유럽 겨울 여행 일정과 바우처',
        theme_color: '#123944',
        background_color: '#f3f5f4',
        display: 'standalone',
        scope: './',
        start_url: './',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,webmanifest,pbf}'],
        globIgnores: ['**/maps/**/*.pmtiles'],
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        runtimeCaching: [{
          urlPattern: ({ url, request }) => request.headers.has('range') && /\/maps\/[^/]+\.pmtiles$/.test(url.pathname),
          handler: 'CacheFirst',
          options: {
            cacheName: 'winter-trip-pmtiles-v1',
            rangeRequests: true,
            cacheableResponse: { statuses: [200] },
          },
        }],
      },
    }),
  ],
})
