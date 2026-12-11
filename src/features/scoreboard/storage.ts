// Domain
import { recordRound, startMatch, validateParticipants } from './game.ts'
import type { Group, Participant } from './game.ts'

const storageKey = 'pontinho:groups:v1'

export function initialGroups(): Group[] {
    return [
        {
            id: 'familia',
            name: 'Alícia e Tarcísio',
            participants: [
                { id: 'alicia', name: 'Alícia' },
                { id: 'tarcisio', name: 'Tarcísio' },
            ],
            matches: [],
        },
    ]
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isParticipant(value: unknown): value is Participant {
    return isRecord(value) && typeof value.id === 'string' && value.id.length > 0 && typeof value.name === 'string'
}

export function parseGroups(raw: string): Group[] {
    const data: unknown = JSON.parse(raw)

    if (!isRecord(data) || data.version !== 1 || !Array.isArray(data.groups))
        throw new Error('Formato de dados inválido.')

    const groups = data.groups.map((group): Group => {
        if (
            !isRecord(group) ||
            typeof group.id !== 'string' ||
            !group.id ||
            typeof group.name !== 'string' ||
            !group.name.trim() ||
            group.name.length > 60 ||
            !Array.isArray(group.participants) ||
            !group.participants.every(isParticipant) ||
            !Array.isArray(group.matches)
        ) {
            throw new Error('Grupo salvo inválido.')
        }

        validateParticipants(group.participants)

        const result: Group = { id: group.id, name: group.name, participants: group.participants, matches: [] }

        result.matches = group.matches.map((match) => {
            if (
                !isRecord(match) ||
                typeof match.id !== 'string' ||
                !match.id ||
                typeof match.startedAt !== 'string' ||
                !Number.isFinite(Date.parse(match.startedAt)) ||
                !Array.isArray(match.participants) ||
                !match.participants.every(isParticipant) ||
                !Array.isArray(match.rounds)
            ) {
                throw new Error('Partida salva inválida.')
            }

            let restored = startMatch({ ...result, participants: match.participants }, match.id, match.startedAt)

            for (const round of match.rounds) {
                if (
                    !isRecord(round) ||
                    typeof round.id !== 'string' ||
                    typeof round.hitterId !== 'string' ||
                    !isRecord(round.points) ||
                    !Object.values(round.points).every((points) => typeof points === 'number')
                ) {
                    throw new Error('Rodada salva inválida.')
                }

                restored = recordRound(restored, {
                    id: round.id,
                    hitterId: round.hitterId,
                    points: round.points as Record<string, number>,
                })
            }

            return restored
        })

        return result
    })

    if (new Set(groups.map((group) => group.id)).size !== groups.length) throw new Error('Grupos duplicados.')

    return groups
}

export function loadGroups(): Group[] {
    const raw = localStorage.getItem(storageKey)

    return raw === null ? initialGroups() : parseGroups(raw)
}

export function saveGroups(groups: Group[]) {
    localStorage.setItem(storageKey, JSON.stringify({ version: 1, groups }))
}
