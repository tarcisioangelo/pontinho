export interface Participant {
    id: string
    name: string
}

export interface Round {
    id: string
    hitterId: string
    points: Record<string, number>
}

export interface Match {
    id: string
    startedAt: string
    participants: Participant[]
    rounds: Round[]
}

export interface Group {
    id: string
    name: string
    participants: Participant[]
    matches: Match[]
}

export interface PlayerScore extends Participant {
    score: number
    eliminated: boolean
}

export function validateParticipants(participants: Participant[]) {
    if (participants.length < 2) throw new Error('Adicione pelo menos dois participantes.')

    const names = participants.map((person) => person.name.trim().toLocaleLowerCase('pt-BR'))

    if (names.some((name) => !name || name.length > 40)) throw new Error('Use nomes de 1 a 40 caracteres.')

    if (new Set(names).size !== names.length) throw new Error('Use um nome diferente para cada participante.')

    if (new Set(participants.map((person) => person.id)).size !== participants.length) {
        throw new Error('Os participantes precisam de identificadores únicos.')
    }
}

export function getScores(match: Match): PlayerScore[] {
    return match.participants.map((person) => {
        const score = match.rounds.reduce((total, round) => total - (round.points[person.id] ?? 0), 99)

        return { ...person, score, eliminated: score <= 0 }
    })
}

export function getRanking(match: Match): PlayerScore[] {
    return getScores(match).toSorted((first, second) => second.score - first.score)
}

export function getWinner(match: Match) {
    const remaining = getScores(match).filter((person) => !person.eliminated)

    return remaining.length === 1 ? remaining[0] : undefined
}

export function startMatch(group: Group, id: string, startedAt: string): Match {
    validateParticipants(group.participants)

    return { id, startedAt, participants: group.participants.map((person) => ({ ...person })), rounds: [] }
}

export function recordRound(match: Match, round: Round): Match {
    if (getWinner(match)) throw new Error('Esta partida já tem um vencedor.')

    const active = getScores(match).filter((person) => !person.eliminated)

    if (!active.some((person) => person.id === round.hitterId)) throw new Error('Selecione quem bateu nesta rodada.')

    if (Object.keys(round.points).length !== active.length)
        throw new Error('Informe os pontos de todos que estão na mesa.')

    for (const person of active) {
        const points = round.points[person.id]

        if (!Number.isSafeInteger(points) || points < 0 || points > 9999) {
            throw new Error('Informe pontos inteiros entre 0 e 9999 para cada participante.')
        }
    }

    if (round.points[round.hitterId] !== 0) throw new Error('Quem bateu deve ficar com zero pontos na mão.')

    return { ...match, rounds: [...match.rounds, { ...round, points: { ...round.points } }] }
}
