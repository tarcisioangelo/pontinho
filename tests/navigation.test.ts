import assert from 'node:assert/strict'
import test from 'node:test'

// Navigation
import { matchHref, readMatchRoute } from '../src/features/scoreboard/navigation.ts'

test('match links preserve group and match identifiers, including escaped characters', () => {
    assert.deepEqual(readMatchRoute(matchHref('família/1', 'partida #2')), {
        groupId: 'família/1',
        matchId: 'partida #2',
    })
})

test('home anchors and invalid match links do not become match routes', () => {
    for (const hash of ['', '#inicio', '#regras', '#/grupos/a', '#/grupos/a/partidas/%ZZ']) {
        assert.equal(readMatchRoute(hash), null)
    }
})
