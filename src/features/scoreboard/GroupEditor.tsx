import { useState } from 'react'
import type { FormEvent } from 'react'

// Domain
import { validateParticipants } from './game'
import { createId } from './createId'
import type { Group } from './game'

interface Props {
    group?: Group
    onSave: (group: Group) => void
    onCancel: () => void
}

export function GroupEditor({ group, onSave, onCancel }: Props) {
    const [name, setName] = useState(group?.name ?? '')
    const [participants, setParticipants] = useState(
        group?.participants ?? [
            { id: createId(), name: '' },
            { id: createId(), name: '' },
        ],
    )
    const [error, setError] = useState('')

    function submit(event: FormEvent) {
        event.preventDefault()

        try {
            if (!name.trim()) throw new Error('Dê um nome ao grupo.')

            const people = participants.map((person) => ({ ...person, name: person.name.trim() }))

            validateParticipants(people)
            onSave({
                id: group?.id ?? createId(),
                name: name.trim(),
                participants: people,
                matches: group?.matches ?? [],
            })
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : 'Não foi possível salvar o grupo.')
        }
    }

    return (
        <section className='panel editor' aria-labelledby='editor-title'>
            <p className='eyebrow'>A TURMA DE SEMPRE</p>
            <h2 id='editor-title'>{group ? 'Editar grupo' : 'Novo grupo'}</h2>
            <p className='muted'>Os participantes ficam salvos para as próximas partidas.</p>
            <form onSubmit={submit}>
                <label className='field'>
                    Nome do grupo{' '}
                    <span aria-hidden='true' className='required-marker'>
                        *
                    </span>
                    <input
                        autoFocus
                        value={name}
                        maxLength={60}
                        required
                        onChange={(event) => setName(event.target.value)}
                        placeholder='Ex.: Baralho de domingo'
                    />
                </label>
                <fieldset>
                    <legend>
                        Participantes{' '}
                        <span aria-hidden='true' className='required-marker'>
                            *
                        </span>
                    </legend>
                    {participants.map((person, index) => (
                        <div className='participant-edit' key={person.id}>
                            <label className='field'>
                                <span className='sr-only'>Participante {index + 1}</span>
                                <input
                                    value={person.name}
                                    maxLength={40}
                                    required
                                    placeholder={`Participante ${index + 1}`}
                                    onChange={(event) =>
                                        setParticipants(
                                            participants.map((item) =>
                                                item.id === person.id ? { ...item, name: event.target.value } : item,
                                            ),
                                        )
                                    }
                                />
                            </label>
                            <button
                                className='icon-button'
                                type='button'
                                aria-label={`Remover participante ${index + 1}`}
                                onClick={() => setParticipants(participants.filter((item) => item.id !== person.id))}
                            >
                                ×
                            </button>
                        </div>
                    ))}
                    <button
                        className='text-button'
                        type='button'
                        onClick={() => setParticipants([...participants, { id: createId(), name: '' }])}
                    >
                        + Adicionar participante
                    </button>
                </fieldset>
                {group?.matches.length ? (
                    <p className='hint'>Alterações na turma valem para a próxima partida. O histórico é preservado.</p>
                ) : null}
                {error && (
                    <p className='error-message' role='alert'>
                        {error}
                    </p>
                )}
                <div className='button-row'>
                    <button className='primary-button' type='submit'>
                        Salvar grupo
                    </button>
                    <button className='secondary-button' type='button' onClick={onCancel}>
                        Cancelar
                    </button>
                </div>
            </form>
        </section>
    )
}
