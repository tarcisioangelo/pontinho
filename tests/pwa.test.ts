import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

// PWA
import { pwaManifest } from '../src/features/pwa/manifest.ts'

test('provides standalone installation with a stable app identity and no orientation lock', () => {
    assert.equal(pwaManifest.id, '/')
    assert.equal(pwaManifest.start_url, '/')
    assert.equal(pwaManifest.scope, '/')
    assert.equal(pwaManifest.display, 'standalone')
    assert.equal(pwaManifest.short_name, 'Pontinho')
    assert.equal(Object.hasOwn(pwaManifest, 'orientation'), false)
    assert.ok(pwaManifest.icons.some((icon) => icon.sizes === '192x192' && icon.purpose === 'any'))
    assert.ok(pwaManifest.icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'any'))
    assert.ok(pwaManifest.icons.some((icon) => icon.purpose === 'maskable'))
})

test('all install icons exist as opaque PNG files with the advertised dimensions', async () => {
    const icons = [...pwaManifest.icons, { src: '/icons/apple-touch-icon.png', sizes: '180x180' }]

    for (const icon of icons) {
        const file = await readFile(new URL(`../public${icon.src}`, import.meta.url))
        const [width, height] = icon.sizes.split('x').map(Number)

        assert.equal(file.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
        assert.equal(file.readUInt32BE(16), width)
        assert.equal(file.readUInt32BE(20), height)
        assert.equal(file[25], 2, 'icons use an opaque RGB canvas')
    }
})
