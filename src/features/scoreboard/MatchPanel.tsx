import { useState } from 'react'
import type { FormEvent } from 'react'

// Domain
import { getScores, getWinner, recordRound } from './game'
import { createId } from './createId'
import type { Match } from './game'

interface Props {
    match: Match
    onChange: (match: Match) => void
}

export function MatchPanel({ match, onChange }: Props) {
    const [hitterId, setHitterId] = useState('')
    const [points, setPoints] = useState<Record<string, string>>({})
    const [error, setError] = useState('')
    const scores = getScores(match)
    const active = scores.filter((person) => !person.eliminated)
    const winner = getWinner(match)
    const latest = match.rounds.at(-1)
    const busted = latest
        ? scores.filter((person) => person.eliminated && person.score + (latest.points[person.id] ?? 0) > 0)
        : []

    function submit(event: FormEvent) {
        event.preventDefault()

        try {
            const values = Object.fromEntries(
                active.map((person) => [
                    person.id,
                    person.id === hitterId ? 0 : points[person.id]?.trim() ? Number(points[person.id]) : NaN,
                ]),
            )
            const next = recordRound(match, { id: createId(), hitterId, points: values })

            onChange(next)
            setHitterId('')
            setPoints({})
            setError('')
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Não foi possível registrar a rodada.')
        }
    }

    function undo() {
        if (!window.confirm('Desfazer a última rodada e restaurar os pontos anteriores?')) return

        try {
            onChange({ ...match, rounds: match.rounds.slice(0, -1) })
            setHitterId('')
            setPoints({})
            setError('')
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Não foi possível desfazer.')
        }
    }

    return (
        <>
            <section aria-labelledby='score-title'>
                <div className='section-heading'>
                    <div>
                        <p className='eyebrow'>PARTIDA {winner ? 'ENCERRADA' : 'EM ANDAMENTO'}</p>
                        <h2 id='score-title'>De olho nos 99.</h2>
                    </div>
                    <span className='status-badge'>
                        {match.rounds.length} {match.rounds.length === 1 ? 'rodada' : 'rodadas'} · {active.length} na
                        mesa
                    </span>
                </div>
                <div className='score-grid'>
                    {scores.map((person) => (
                        <article
                            key={person.id}
                            className={`score-card${person.eliminated ? ' eliminated' : ''}${winner?.id === person.id ? ' winner-card' : ''}`}
                        >
                            <div className='player-heading'>
                                <span className='avatar' aria-hidden='true'>
                                    {person.name.slice(0, 1)}
                                </span>
                                <h3>{person.name}</h3>
                            </div>
                            <strong className='score'>
                                {person.score}
                                <small>pontos</small>
                            </strong>
                            <span className='player-status'>
                                {person.eliminated
                                    ? 'Estourou! Foi de base 😂'
                                    : winner?.id === person.id
                                      ? '🏆 Venceu a partida!'
                                      : 'Segue no jogo'}
                            </span>
                            <div className='score-track' aria-hidden='true'>
                                <span style={{ width: `${(Math.max(0, person.score) / 99) * 100}%` }} />
                            </div>
                        </article>
                    ))}
                </div>
                <div aria-live='polite' className='round-feedback'>
                    {busted.map((person) => (
                        <p key={person.id}>😂 {person.name} estourou! Agora é só torcer (e aguentar a zoeira).</p>
                    ))}
                    {winner && (
                        <p className='victory'>
                            🏆 {winner.name} levou essa! Sobrou na mesa com {winner.score} pontos.
                        </p>
                    )}
                </div>
            </section>
            {!winner && (
                <section className='panel round-panel' aria-labelledby='round-title'>
                    <div>
                        <p className='eyebrow'>ALGUÉM BATEU?</p>
                        <h2 id='round-title'>Registrar rodada {match.rounds.length + 1}</h2>
                        <p className='muted'>Conte os pontos das cartas na mão de cada pessoa.</p>
                    </div>
                    <form onSubmit={submit}>
                        <fieldset>
                            <legend>
                                Quem bateu?{' '}
                                <span aria-hidden='true' className='required-marker'>
                                    *
                                </span>
                            </legend>
                            <div className='hitter-options'>
                                {active.map((person) => (
                                    <button
                                        key={person.id}
                                        type='button'
                                        className='hitter-option'
                                        aria-pressed={person.id === hitterId}
                                        aria-label={person.name}
                                        onClick={() => {
                                            setHitterId(person.id)
                                            setError('')
                                        }}
                                    >
                                        <span>{person.name}</span>
                                        {person.id === hitterId && (
                                            <span className='hitter-mark' aria-hidden='true'>
                                                ✓ Bateu
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </fieldset>
                        {!hitterId && (
                            <p className='hint'>Toque no nome de quem bateu para preencher os pontos dos demais.</p>
                        )}
                        {hitterId && (
                            <div className='points-fields'>
                                {active
                                    .filter((person) => person.id !== hitterId)
                                    .map((person) => (
                                        <label key={person.id} className='field'>
                                            {person.name}
                                            <span className='hint'>{person.score} pontos restantes</span>
                                            <input
                                                aria-label={`Pontos na mão de ${person.name}`}
                                                type='number'
                                                inputMode='numeric'
                                                min={0}
                                                max={9999}
                                                step={1}
                                                required
                                                value={points[person.id] ?? ''}
                                                placeholder='Pontos na mão'
                                                onChange={(event) =>
                                                    setPoints({ ...points, [person.id]: event.target.value })
                                                }
                                            />
                                        </label>
                                    ))}
                            </div>
                        )}
                        {error && (
                            <p role='alert' className='error-message'>
                                {error}
                            </p>
                        )}
                        <button type='submit' className='primary-button' disabled={!hitterId}>
                            Salvar rodada <span aria-hidden='true'>↗</span>
                        </button>
                    </form>
                </section>
            )}
            <section className='panel history-panel' aria-labelledby='history-title'>
                <div className='section-heading'>
                    <div>
                        <p className='eyebrow'>CADA PONTO CONTA</p>
                        <h2 id='history-title'>Histórico da partida</h2>
                    </div>
                    {match.rounds.length > 0 && (
                        <button className='secondary-button' type='button' onClick={undo}>
                            Desfazer última
                        </button>
                    )}
                </div>
                {winner && error && (
                    <p role='alert' className='error-message'>
                        {error}
                    </p>
                )}
                {match.rounds.length === 0 ? (
                    <p className='muted'>Todo mundo começa com 99. A primeira rodada aparece aqui.</p>
                ) : (
                    <ol className='round-list'>
                        {match.rounds.map((round, index) => (
                            <li key={round.id}>
                                <div className='round-heading'>
                                    <strong>Rodada {index + 1}</strong>
                                    <span>
                                        {match.participants.find((person) => person.id === round.hitterId)?.name} bateu
                                    </span>
                                </div>
                                <div className='round-results'>
                                    {match.participants
                                        .filter((person) => Object.hasOwn(round.points, person.id))
                                        .map((person) => (
                                            <span key={person.id}>
                                                {person.name}{' '}
                                                <strong>
                                                    {round.points[person.id] === 0
                                                        ? '−0'
                                                        : `−${round.points[person.id]}`}
                                                </strong>
                                            </span>
                                        ))}
                                </div>
                            </li>
                        ))}
                    </ol>
                )}
            </section>
        </>
    )
}
