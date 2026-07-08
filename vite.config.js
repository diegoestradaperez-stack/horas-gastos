import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// En GitHub Pages la app vive bajo /horas-gastos/; local y otros hosts usan /
const base = process.env.DEPLOY_BASE || '/'

export default defineConfig({
  base,
  preview: {
    // Permite acceder vía túneles (trycloudflare) y red local
    allowedHosts: true,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png', 'icon.svg'],
      manifest: {
        name: 'National Communications — Horas y Gastos',
        short_name: 'Horas NC',
        description: 'Registro personal de horas de trabajo y gastos',
        lang: 'es',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#131110',
        theme_color: '#ea580c',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      }
    })
  ]
})
