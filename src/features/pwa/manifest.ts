import type { ManifestOptions } from 'vite-plugin-pwa'

export const pwaManifest = {
    id: '/',
    name: 'Pontinho — Placar da turma',
    short_name: 'Pontinho',
    description: 'Grupos, placares e partidas de Pontinho com a família.',
    lang: 'pt-BR',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0d0d0d',
    theme_color: '#0d0d0d',
    icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
} satisfies Partial<ManifestOptions>
