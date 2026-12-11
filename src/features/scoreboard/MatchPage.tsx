import { useState } from 'react'

// Components
import { ConfirmationDialog } from '../../components/feedback/ConfirmationDialog'
import { MatchPanel } from './MatchPanel'

// Domain
import type { Match } from './game'

interface Props {
    groupName: string
    match: Match
    error: string
    onChange: (match: Match) => void
    onNewMatch?: () => void
    onAbandon?: () => void
}

export function MatchPage({ groupName, match, error, onChange, onNewMatch, onAbandon }: Props) {
    const [confirmAbandon, setConfirmAbandon] = useState(false)

    return (
        <>
            <div className='match-heading'>
                <h1 id='match-name' tabIndex={-1}>
                    {groupName}
                </h1>
                {onNewMatch && (
                    <button className='primary-button' type='button' onClick={onNewMatch}>
                        Nova partida
                    </button>
                )}
            </div>
            {error && (
                <p className='error-message' role='alert'>
                    {error}
                </p>
            )}
            <MatchPanel key={match.id} match={match} onChange={onChange} />
            {onAbandon && (
                <div>
                    <button className='text-button' type='button' onClick={() => setConfirmAbandon(true)}>
                        Abandonar partida
                    </button>
                </div>
            )}
            {confirmAbandon && onAbandon && (
                <ConfirmationDialog
                    title='Abandonar a partida?'
                    description='Esta partida e todas as suas rodadas serão excluídas do histórico. Não será possível desfazer.'
                    note='O grupo, os participantes e as outras partidas continuam salvos.'
                    confirmLabel='Abandonar partida'
                    cancelLabel='Continuar jogando'
                    onCancel={() => setConfirmAbandon(false)}
                    onConfirm={() => {
                        setConfirmAbandon(false)
                        onAbandon()
                    }}
                />
            )}
        </>
    )
}
