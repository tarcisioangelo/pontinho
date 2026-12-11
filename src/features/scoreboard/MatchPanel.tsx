import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

// Components
import { ConfirmationDialog } from '../../components/feedback/ConfirmationDialog'

// Domain
import { getRanking, getWinner, recordRound } from './game'
import { createId } from './createId'
import type { Match } from './game'

interface Props {
    match: Match
    onChange: (match: Match) => void
}

export function MatchPanel({ match, onChange }: Props) {
    const [recording, setRecording] = useState(false)
    const roundHeading = useRef<HTMLHeadingElement>(null)
    const [confirmUndo, setConfirmUndo] = useState(false)
    const [choosingHitter, setChoosingHitter] = useState(true)
    const pointInputs = useRef(new Map<string, HTMLInputElement>())
    const scoreboard = useRef<HTMLElement>(null)
    const [hitterId, setHitterId] = useState('')
    const [points, setPoints] = useState<Record<string, string>>({})
    const [error, setError] = useState('')
    const scores = getRanking(match)
    const active = scores.filter((person) => !person.eliminated)
    const eliminated = scores.filter((person) => person.eliminated)
    const winner = getWinner(match)
    const hitter = active.find((person) => person.id === hitterId)
    const remaining = active.filter((person) => person.id !== hitterId)

    useEffect(() => {
        const target = recording ? roundHeading.current : scoreboard.current

        target?.focus({ preventScroll: true })
        target?.scrollIntoView({ block: 'start' })
    }, [recording])

    function cancelRound() {
        setRecording(false)
        setHitterId('')
        setChoosingHitter(true)
        setPoints({})
        setError('')
    }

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
            setRecording(false)
            setHitterId('')
            setChoosingHitter(true)
            setPoints({})
            setError('')
            scoreboard.current?.focus({ preventScroll: true })
            scoreboard.current?.scrollIntoView({ block: 'start' })
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Não foi possível registrar a rodada.')
        }
    }

    function undo() {
        setConfirmUndo(false)

        try {
            onChange({ ...match, rounds: match.rounds.slice(0, -1) })
            setHitterId('')
            setChoosingHitter(true)
            setPoints({})
            setError('')
            scoreboard.current?.focus({ preventScroll: true })
            scoreboard.current?.scrollIntoView({ block: 'start' })
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Não foi possível desfazer.')
        }
    }

    return (
        <>
            {!recording && (
                <section ref={scoreboard} className='scoreboard-panel' aria-labelledby='score-title' tabIndex={-1}>
                    <div className='section-heading'>
                        <div>
                            <h2 id='score-title'>Ranking</h2>
                        </div>
                        <span className='status-badge'>
                            {match.rounds.length} {match.rounds.length === 1 ? 'rodada' : 'rodadas'} · {active.length}{' '}
                            na mesa
                        </span>
                    </div>
                    <ol className='ranking-list' aria-label='Ranking por saldo, do maior para o menor'>
                        {active.map((person, index) => (
                            <li
                                key={person.id}
                                className={`ranking-row${winner?.id === person.id ? ' ranking-winner' : ''}`}
                            >
                                <span className='ranking-position' aria-hidden='true'>
                                    {index + 1}
                                </span>
                                <span className='ranking-player'>
                                    <strong>{person.name}</strong>
                                    {winner?.id === person.id && <small>🏆 Vencedor</small>}
                                </span>
                                <span className='ranking-score'>
                                    <strong>{person.score}</strong>
                                    <small>pts</small>
                                </span>
                            </li>
                        ))}
                    </ol>
                    {!winner && (
                        <button
                            className='primary-button full-width round-trigger'
                            type='button'
                            onClick={() => {
                                setError('')
                                setRecording(true)
                            }}
                        >
                            Bateu!!
                        </button>
                    )}
                    {eliminated.length > 0 && (
                        <section className='eliminated-panel' aria-labelledby='eliminated-title'>
                            <div className='section-heading'>
                                <h2 id='eliminated-title'>Eliminados</h2>
                                <span className='count-badge'>{eliminated.length}</span>
                            </div>
                            <ul className='ranking-list eliminated-list'>
                                {eliminated.map((person) => (
                                    <li key={person.id} className='ranking-row ranking-eliminated'>
                                        <span className='ranking-player'>
                                            <strong>{person.name}</strong>
                                        </span>
                                        <span className='ranking-score'>
                                            <strong>{person.score}</strong>
                                            <small>pts</small>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </section>
            )}
            {recording && !winner && (
                <section className='panel round-panel' aria-labelledby='round-title'>
                    <div className='section-heading'>
                        <h2 ref={roundHeading} id='round-title' tabIndex={-1}>
                            Rodada {match.rounds.length + 1}
                        </h2>
                        <button className='text-button' type='button' onClick={cancelRound}>
                            Cancelar
                        </button>
                    </div>
                    <form onSubmit={submit}>
                        {choosingHitter ? (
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
                                                setChoosingHitter(false)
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
                        ) : (
                            <div className='hitter-summary'>
                                <span>
                                    <strong>{hitter?.name}</strong> bateu · 0 pts
                                </span>
                                <button className='text-button' type='button' onClick={() => setChoosingHitter(true)}>
                                    Trocar
                                </button>
                            </div>
                        )}
                        {!hitterId && (
                            <p className='hint'>Toque no nome de quem bateu para preencher os pontos dos demais.</p>
                        )}
                        {hitterId && (
                            <fieldset>
                                <legend>Pontos na mão</legend>
                                <div className='points-fields'>
                                    {remaining.map((person, index) => (
                                        <label key={person.id} className='field round-points-row'>
                                            <span className='points-player'>
                                                <span>{person.name}</span>
                                                <span className='hint'>Saldo: {person.score} pts</span>
                                            </span>
                                            <input
                                                aria-label={`Pontos na mão de ${person.name}`}
                                                ref={(element) => {
                                                    if (element) pointInputs.current.set(person.id, element)
                                                    else pointInputs.current.delete(person.id)
                                                }}
                                                enterKeyHint={index === remaining.length - 1 ? 'done' : 'next'}
                                                onKeyDown={(event) => {
                                                    if (event.key !== 'Enter') return

                                                    const next = remaining[index + 1]

                                                    if (next) {
                                                        event.preventDefault()
                                                        pointInputs.current.get(next.id)?.focus()
                                                    }
                                                }}
                                                type='number'
                                                inputMode='numeric'
                                                min={0}
                                                max={9999}
                                                step={1}
                                                required
                                                value={points[person.id] ?? ''}
                                                placeholder='Pontos'
                                                onChange={(event) =>
                                                    setPoints({ ...points, [person.id]: event.target.value })
                                                }
                                            />
                                        </label>
                                    ))}
                                </div>
                            </fieldset>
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
            {!recording && (
                <details className='panel history-panel'>
                    <summary>
                        Histórico · {match.rounds.length} {match.rounds.length === 1 ? 'rodada' : 'rodadas'}
                    </summary>
                    <div className='section-heading'>
                        <div>
                            <h2 id='history-title'>Rodadas</h2>
                        </div>
                        {match.rounds.length > 0 && (
                            <button className='secondary-button' type='button' onClick={() => setConfirmUndo(true)}>
                                Desfazer última
                            </button>
                        )}
                    </div>
                    {error && (
                        <p role='alert' className='error-message'>
                            {error}
                        </p>
                    )}
                    {match.rounds.length === 0 ? (
                        <p className='muted'>Nenhuma rodada registrada.</p>
                    ) : (
                        <ol className='round-list'>
                            {match.rounds.map((round, index) => (
                                <li key={round.id}>
                                    <div className='round-heading'>
                                        <strong>Rodada {index + 1}</strong>
                                        <span>
                                            {match.participants.find((person) => person.id === round.hitterId)?.name}{' '}
                                            bateu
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
                </details>
            )}
            {confirmUndo && (
                <ConfirmationDialog
                    title='Desfazer a última rodada?'
                    description='Os pontos anteriores serão restaurados e o resultado desta rodada será removido.'
                    confirmLabel='Desfazer rodada'
                    cancelLabel='Manter rodada'
                    onCancel={() => setConfirmUndo(false)}
                    onConfirm={undo}
                />
            )}
        </>
    )
}
