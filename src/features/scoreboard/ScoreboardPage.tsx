import { useState } from 'react'

// Components
import { GroupEditor } from './GroupEditor'
import { MatchPanel } from './MatchPanel'

// Domain
import { getWinner, startMatch } from './game'
import type { Group, Match } from './game'
import { createId } from './createId'

// Storage
import { loadGroups, saveGroups } from './storage'

function readInitialState() {
    try {
        return { groups: loadGroups(), readError: '' }
    } catch {
        return {
            groups: [] as Group[],
            readError:
                'Não conseguimos ler os dados salvos. Verifique o armazenamento do navegador e recarregue a página. Seus dados não serão sobrescritos.',
        }
    }
}

export function ScoreboardPage() {
    const [initial] = useState(readInitialState)
    const [groups, setGroups] = useState(initial.groups)
    const [selectedId, setSelectedId] = useState(initial.groups[0]?.id ?? '')
    const [editing, setEditing] = useState<'new' | 'edit' | null>(null)
    const [error, setError] = useState('')
    const selected = groups.find((group) => group.id === selectedId)
    const match = selected?.matches.at(-1)
    const finished = match ? getWinner(match) : undefined

    function commit(next: Group[]) {
        if (initial.readError) throw new Error(initial.readError)

        try {
            saveGroups(next)
        } catch {
            throw new Error(
                'Não foi possível salvar. Libere espaço ou permita o armazenamento neste navegador e tente novamente. A alteração não foi aplicada.',
            )
        }

        setGroups(next)
        setError('')
    }

    function saveGroup(group: Group) {
        commit(editing === 'new' ? [...groups, group] : groups.map((item) => (item.id === group.id ? group : item)))
        setSelectedId(group.id)
        setEditing(null)
    }

    function updateMatch(next: Match) {
        if (!selected) return

        commit(
            groups.map((group) =>
                group.id === selected.id
                    ? { ...group, matches: group.matches.map((item) => (item.id === next.id ? next : item)) }
                    : group,
            ),
        )
    }

    function begin() {
        if (!selected || (match && !finished)) return

        try {
            const next = startMatch(selected, createId(), new Date().toISOString())

            commit(
                groups.map((group) =>
                    group.id === selected.id ? { ...group, matches: [...group.matches, next] } : group,
                ),
            )
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Não foi possível iniciar a partida.')
        }
    }

    return (
        <div className='container dashboard' id='inicio'>
            <div className='dashboard-intro'>
                <div>
                    <p className='eyebrow'>
                        <span /> O BARALHO NA MESA. O PLACAR AQUI.
                    </p>
                    <h1>
                        Boa turma.
                        <br />
                        <span>Contas em dia.</span>
                    </h1>
                    <p className='muted'>Reúna o grupo, conte as cartas e deixe os pontos com a gente.</p>
                </div>
                <span className='intro-mark' aria-hidden='true'>
                    99<span>até onde você vai?</span>
                </span>
            </div>
            <p className='storage-notice'>Salvo neste navegador · grupos e partidas disponíveis ao voltar por aqui.</p>
            {initial.readError ? (
                <p className='error-message' role='alert'>
                    {initial.readError}
                </p>
            ) : (
                <>
                    <div className='dashboard-grid'>
                        <aside className='groups-panel' aria-labelledby='groups-title'>
                            <div className='section-heading'>
                                <h2 id='groups-title'>Seus grupos</h2>
                                <span className='count-badge'>{groups.length}</span>
                            </div>
                            <div className='group-list'>
                                {groups.map((group) => (
                                    <button
                                        className={`group-button${selectedId === group.id ? ' selected' : ''}`}
                                        type='button'
                                        key={group.id}
                                        aria-pressed={selectedId === group.id}
                                        onClick={() => {
                                            setSelectedId(group.id)
                                            setEditing(null)
                                            setError('')
                                        }}
                                    >
                                        <strong>{group.name}</strong>
                                        <span>
                                            {group.participants.length} participantes{' '}
                                            {group.matches.at(-1) && !getWinner(group.matches.at(-1)!)
                                                ? '· em jogo'
                                                : ''}
                                        </span>
                                    </button>
                                ))}
                            </div>
                            <button
                                className='secondary-button full-width'
                                type='button'
                                onClick={() => {
                                    setEditing('new')
                                    setError('')
                                }}
                            >
                                + Novo grupo
                            </button>
                            <div className='rules-card' id='regras'>
                                <p className='eyebrow'>COMBINADO DA MESA</p>
                                <p>
                                    Todo mundo começa com <strong>99</strong>.
                                </p>
                                <p>
                                    Os pontos na mão são descontados a cada rodada. Chegou a <strong>0 ou menos</strong>
                                    ? Estourou! 😂
                                </p>
                                <p>O último na mesa vence.</p>
                            </div>
                        </aside>
                        <div className='group-content'>
                            {editing ? (
                                <GroupEditor
                                    key={editing === 'new' ? 'new' : selectedId}
                                    group={editing === 'edit' ? selected : undefined}
                                    onSave={saveGroup}
                                    onCancel={() => setEditing(null)}
                                />
                            ) : selected ? (
                                <>
                                    <section className='group-summary' aria-labelledby='group-name'>
                                        <div className='section-heading'>
                                            <div>
                                                <p className='eyebrow'>A TURMA ESTÁ PRONTA</p>
                                                <h2 id='group-name'>{selected.name}</h2>
                                            </div>
                                            <button
                                                className='secondary-button'
                                                type='button'
                                                onClick={() => setEditing('edit')}
                                            >
                                                Editar grupo
                                            </button>
                                        </div>
                                        <div className='participant-chips'>
                                            {selected.participants.map((person) => (
                                                <span key={person.id}>{person.name}</span>
                                            ))}
                                        </div>
                                    </section>
                                    {(!match || finished) && (
                                        <section className='panel start-panel'>
                                            <div>
                                                <h3>
                                                    {finished ? 'Mais uma para a conta?' : 'Pode distribuir as cartas.'}
                                                </h3>
                                                <p className='muted'>
                                                    {finished
                                                        ? 'A mesma turma, 99 pontos e uma nova chance.'
                                                        : 'Comece uma partida com os participantes deste grupo.'}
                                                </p>
                                            </div>
                                            <button className='primary-button' type='button' onClick={begin}>
                                                {finished ? 'Nova partida' : 'Iniciar partida'}{' '}
                                                <span aria-hidden='true'>↗</span>
                                            </button>
                                        </section>
                                    )}
                                    {error && (
                                        <p className='error-message' role='alert'>
                                            {error}
                                        </p>
                                    )}
                                    {match && <MatchPanel key={match.id} match={match} onChange={updateMatch} />}
                                    {selected.matches.length > 1 && (
                                        <section className='panel'>
                                            <h2>Partidas anteriores</h2>
                                            <ul className='past-matches'>
                                                {selected.matches
                                                    .slice(0, -1)
                                                    .reverse()
                                                    .map((previous) => (
                                                        <li key={previous.id}>
                                                            <span>
                                                                {new Date(previous.startedAt).toLocaleDateString(
                                                                    'pt-BR',
                                                                )}{' '}
                                                                · {previous.rounds.length} rodadas
                                                            </span>
                                                            <strong>🏆 {getWinner(previous)?.name}</strong>
                                                            <details>
                                                                <summary>Ver histórico</summary>
                                                                <ol>
                                                                    {previous.rounds.map((round, index) => (
                                                                        <li key={round.id}>
                                                                            Rodada {index + 1} ·{' '}
                                                                            {previous.participants
                                                                                .filter((person) =>
                                                                                    Object.hasOwn(
                                                                                        round.points,
                                                                                        person.id,
                                                                                    ),
                                                                                )
                                                                                .map(
                                                                                    (person) =>
                                                                                        `${person.name}: −${round.points[person.id]}`,
                                                                                )
                                                                                .join(' / ')}
                                                                        </li>
                                                                    ))}
                                                                </ol>
                                                            </details>
                                                        </li>
                                                    ))}
                                            </ul>
                                        </section>
                                    )}
                                </>
                            ) : (
                                <section className='panel'>
                                    <h2>A turma começa por aqui.</h2>
                                    <p className='muted'>Crie um grupo com pelo menos dois participantes.</p>
                                </section>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
