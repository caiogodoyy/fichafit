import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Para GitHub Pages use: VITE_BASE=/fichafit/ npm run build
const base = process.env.VITE_BASE ?? '/'

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'favicon-32.png', 'apple-touch-icon.png', 'logo-mark.png', 'exercises/*.png', 'exercises/*.webp'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,webp,svg,ico,wav}', '**/*-latin*.woff2'],
        navigateFallback: 'index.html',
        // Imagens de exercícios: cache em tempo de execução (offline após 1º uso)
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/exercises/'),
            handler: 'CacheFirst',
            options: { cacheName: 'exercise-images', expiration: { maxEntries: 200 } },
          },
        ],
      },
      manifest: {
        name: 'FichaFit — Ficha de Treino Semanal',
        short_name: 'FichaFit',
        description: 'Ficha de treino semanal offline, sem cadastro.',
        theme_color: '#0f172a',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        lang: 'pt-BR',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
