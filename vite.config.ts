import { fileURLToPath, URL } from 'node:url'
import { VitePWA } from 'vite-plugin-pwa'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// PWA
import { pwaManifest } from './src/features/pwa/manifest'

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'prompt',
            includeAssets: ['icons/favicon-64.png', 'icons/apple-touch-icon.png'],
            manifest: pwaManifest,
            workbox: {
                globPatterns: ['**/*.{js,css,html,svg,png,ttf}'],
                navigateFallback: 'index.html',
                cleanupOutdatedCaches: true,
            },
        }),
    ],
    resolve: {
        alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: { host: '127.0.0.1' },
})
