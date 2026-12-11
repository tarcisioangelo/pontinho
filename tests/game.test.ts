import assert from 'node:assert/strict'
import { test } from 'node:test'

// Domain
import {
    getRanking,
    getScores,
    getWinner,
    recordRound,
    startMatch,
    validateParticipants,
} from '../src/features/scoreboard/game.ts'

import type { Group } from '../src/features/scoreboard/game.ts'

// Storage
import { loadGroups, parseGroups } from '../src/features/scoreboard/storage.ts'

const group: Group = {
    id: 'test-group',
    name: 'Grupo de teste',
    participants: [
        { id: 'alicia', name: 'Alícia' },
        { id: 'tarcisio', name: 'Tarcísio' },
    ],
    matches: [],
}
const create = () => startMatch(group, 'match', '2026-12-10T22:00:00.000Z')

test('starts at 99 and snapshots participants for each match', () => {
    const match = create()

    assert.deepEqual(
        getScores(match).map((person) => person.score),
        [99, 99],
    )
    assert.equal(getWinner(match), undefined)
    assert.notEqual(match.participants[0], group.participants[0])
})

test('subtracts hand points cumulatively and eliminates at zero', () => {
    const first = recordRound(create(), { id: 'r1', hitterId: 'alicia', points: { alicia: 0, tarcisio: 45 } })
    const second = recordRound(first, { id: 'r2', hitterId: 'alicia', points: { alicia: 0, tarcisio: 54 } })

    assert.deepEqual(
        getScores(first).map((person) => person.score),
        [99, 54],
    )
    assert.equal(getScores(second)[1]?.score, 0)
    assert.equal(getScores(second)[1]?.eliminated, true)
    assert.equal(getWinner(second)?.name, 'Alícia')
    assert.equal(first.rounds.length, 1)
    assert.throws(() => recordRound(second, { id: 'r3', hitterId: 'alicia', points: { alicia: 0 } }))
})

test('continues after elimination and excludes eliminated players from later rounds', () => {
    const three = startMatch(
        { ...group, participants: [...group.participants, { id: 'guest', name: 'Convidado' }] },
        'three',
        '2026-12-10',
    )
    const first = recordRound(three, { id: 'r1', hitterId: 'alicia', points: { alicia: 0, tarcisio: 120, guest: 10 } })

    assert.equal(getScores(first)[1]?.score, -21)
    assert.equal(getWinner(first), undefined)
    assert.throws(() => recordRound(first, { id: 'bad', hitterId: 'tarcisio', points: { alicia: 0, guest: 2 } }))
    assert.throws(() =>
        recordRound(first, { id: 'bad', hitterId: 'alicia', points: { alicia: 0, guest: 2, tarcisio: 4 } }),
    )

    const last = recordRound(first, { id: 'r2', hitterId: 'guest', points: { alicia: 99, guest: 0 } })

    assert.equal(getWinner(last)?.name, 'Convidado')
    assert.equal(getScores(last)[1]?.score, -21)
})

test('undoing a decisive round restores the players and permits a corrected result', () => {
    const finished = recordRound(create(), { id: 'r1', hitterId: 'alicia', points: { alicia: 0, tarcisio: 100 } })
    const undone = { ...finished, rounds: finished.rounds.slice(0, -1) }
    const corrected = recordRound(undone, { id: 'r2', hitterId: 'tarcisio', points: { alicia: 100, tarcisio: 0 } })

    assert.equal(getWinner(undone), undefined)
    assert.equal(getScores(undone)[1]?.eliminated, false)
    assert.equal(getWinner(corrected)?.name, 'Tarcísio')
})

test('rejects incomplete, invalid and nonzero hitter scores', () => {
    for (const points of [-1, 0.5, NaN, Infinity, 10000]) {
        assert.throws(() =>
            recordRound(create(), { id: 'r', hitterId: 'alicia', points: { alicia: 0, tarcisio: points } }),
        )
    }

    assert.throws(() => recordRound(create(), { id: 'r', hitterId: '', points: { alicia: 0, tarcisio: 4 } }))
    assert.throws(() => recordRound(create(), { id: 'r', hitterId: 'alicia', points: { alicia: 1, tarcisio: 4 } }))
    assert.throws(() => recordRound(create(), { id: 'r', hitterId: 'alicia', points: { alicia: 0 } }))
    assert.throws(() => recordRound(create(), { id: 'r', hitterId: 'alicia', points: { alicia: 0, unknown: 2 } }))
})

test('requires at least two participants with unique nonempty names', () => {
    assert.throws(() => validateParticipants([{ id: 'one', name: 'Alícia' }]))
    assert.throws(() =>
        validateParticipants([
            { id: 'one', name: 'Alícia' },
            { id: 'two', name: ' ALÍCIA ' },
        ]),
    )
    assert.throws(() =>
        validateParticipants([
            { id: 'one', name: ' ' },
            { id: 'two', name: 'Tarcísio' },
        ]),
    )
})

test('round-trips stored history and rejects corrupted persisted data', () => {
    const match = recordRound(create(), { id: 'r', hitterId: 'alicia', points: { alicia: 0, tarcisio: 120 } })
    const groups = [{ ...group, matches: [match] }]

    assert.deepEqual(parseGroups(JSON.stringify({ version: 1, groups })), groups)
    assert.throws(() => parseGroups('{bad'))
    assert.throws(() => parseGroups('{"version":2,"groups":[]}'))
    assert.throws(() =>
        parseGroups(JSON.stringify({ version: 1, groups: [{ ...group, matches: [{ ...match, participants: [] }] }] })),
    )
    assert.throws(() => parseGroups(JSON.stringify({ version: 1, groups: [group, group] })))
})

test('ranks seven players by remaining points, keeps ties stable and eliminated players last', () => {
    const participants = Array.from({ length: 7 }, (_, index) => ({ id: `p${index}`, name: `Pessoa ${index}` }))
    const match = startMatch({ ...group, participants }, 'seven', '2026-12-11')
    const played = recordRound(match, {
        id: 'round',
        hitterId: 'p3',
        points: { p0: 20, p1: 99, p2: 10, p3: 0, p4: 10, p5: 120, p6: 5 },
    })
    const ranking = getRanking(played)

    assert.deepEqual(
        ranking.map((person) => person.id),
        ['p3', 'p6', 'p2', 'p4', 'p0', 'p1', 'p5'],
    )
    assert.deepEqual(
        ranking.map((person) => person.score),
        [99, 94, 89, 89, 79, 0, -21],
    )
    assert.deepEqual(
        ranking.slice(-2).map((person) => person.eliminated),
        [true, true],
    )
    assert.deepEqual(played.participants, participants)
})

test('starts without default groups and preserves groups already saved in the browser', (context) => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
    let raw: string | null = null

    context.after(() => {
        if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
        else Reflect.deleteProperty(globalThis, 'localStorage')
    })

    Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: { getItem: () => raw },
    })

    assert.deepEqual(loadGroups(), [])

    const match = recordRound(create(), { id: 'saved-round', hitterId: 'alicia', points: { alicia: 0, tarcisio: 40 } })
    const saved = [{ ...group, matches: [match] }]

    raw = JSON.stringify({ version: 1, groups: saved })
    assert.deepEqual(loadGroups(), saved)

    raw = JSON.stringify({ version: 1, groups: [] })
    assert.deepEqual(loadGroups(), [])
})
