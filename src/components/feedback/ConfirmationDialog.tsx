import { useEffect, useId, useRef } from 'react'

interface Props {
    title: string
    description: string
    confirmLabel: string
    cancelLabel?: string
    note?: string
    onConfirm: () => void
    onCancel: () => void
}

export function ConfirmationDialog({
    title,
    description,
    confirmLabel,
    cancelLabel = 'Cancelar',
    note,
    onConfirm,
    onCancel,
}: Props) {
    const dialog = useRef<HTMLDialogElement>(null)
    const titleId = useId()
    const descriptionId = useId()
    const noteId = useId()

    useEffect(() => {
        const element = dialog.current
        const previousOverflow = document.body.style.overflow

        element?.showModal()
        document.body.style.overflow = 'hidden'

        return () => {
            element?.close()
            document.body.style.overflow = previousOverflow
        }
    }, [])

    return (
        <dialog
            ref={dialog}
            className='confirmation-dialog'
            aria-labelledby={titleId}
            aria-describedby={note ? `${descriptionId} ${noteId}` : descriptionId}
            onCancel={(event) => {
                event.preventDefault()
                onCancel()
            }}
        >
            <div className='confirmation-top'>
                <span className='confirmation-symbol' aria-hidden='true'>
                    <svg
                        width='24'
                        height='24'
                        viewBox='0 0 24 24'
                        fill='none'
                        stroke='currentColor'
                        strokeWidth='1.5'
                        strokeLinecap='round'
                        strokeLinejoin='round'
                    >
                        <path d='M10.3 4.5 2.8 17.5A2 2 0 0 0 4.5 20h15a2 2 0 0 0 1.7-2.5L13.7 4.5a2 2 0 0 0-3.4 0Z' />
                        <path d='M12 9v4m0 3h.01' />
                    </svg>
                </span>
                <button className='confirmation-close' type='button' aria-label='Fechar confirmação' onClick={onCancel}>
                    <svg
                        width='20'
                        height='20'
                        viewBox='0 0 24 24'
                        fill='none'
                        stroke='currentColor'
                        strokeWidth='1.5'
                        strokeLinecap='round'
                        aria-hidden='true'
                    >
                        <path d='m6 6 12 12M18 6 6 18' />
                    </svg>
                </button>
            </div>
            <h2 id={titleId}>{title}</h2>
            <p id={descriptionId} className='confirmation-description'>
                {description}
            </p>
            {note && (
                <p id={noteId} className='confirmation-note'>
                    {note}
                </p>
            )}
            <div className='confirmation-actions'>
                <button className='secondary-button' type='button' autoFocus onClick={onCancel}>
                    {cancelLabel}
                </button>
                <button className='primary-button' type='button' onClick={onConfirm}>
                    {confirmLabel}
                </button>
            </div>
        </dialog>
    )
}
