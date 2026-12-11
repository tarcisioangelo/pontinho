import { useRegisterSW } from 'virtual:pwa-register/react'
import { useEffect, useState } from 'react'

// Navigation
import { readMatchRoute } from '../scoreboard/navigation'

interface InstallPrompt extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isInstalled() {
    return (
        window.matchMedia('(display-mode: standalone)').matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true
    )
}

export function PwaControls() {
    const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null)
    const [installed, setInstalled] = useState(isInstalled)
    const [dismissed, setDismissed] = useState(false)
    const [installing, setInstalling] = useState(false)
    const [error, setError] = useState('')
    const [hash, setHash] = useState(window.location.hash)
    const {
        needRefresh: [needRefresh, setNeedRefresh],
        updateServiceWorker,
    } = useRegisterSW()
    const ios =
        /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

    useEffect(() => {
        function onInstallPrompt(event: Event) {
            event.preventDefault()
            setInstallPrompt(event as InstallPrompt)
            setDismissed(false)
        }

        function onInstalled() {
            setInstalled(true)
            setInstallPrompt(null)
        }

        function onNavigate() {
            setHash(window.location.hash)
        }

        const displayMode = window.matchMedia('(display-mode: standalone)')

        function onDisplayMode() {
            setInstalled(isInstalled())
        }

        window.addEventListener('beforeinstallprompt', onInstallPrompt)
        window.addEventListener('appinstalled', onInstalled)
        window.addEventListener('hashchange', onNavigate)
        displayMode.addEventListener('change', onDisplayMode)

        return () => {
            window.removeEventListener('beforeinstallprompt', onInstallPrompt)
            window.removeEventListener('appinstalled', onInstalled)
            window.removeEventListener('hashchange', onNavigate)
            displayMode.removeEventListener('change', onDisplayMode)
        }
    }, [])

    async function install() {
        if (!installPrompt || installing) return

        setInstalling(true)
        setError('')

        try {
            await installPrompt.prompt()
            await installPrompt.userChoice
            setDismissed(true)
        } catch {
            setError('Não foi possível abrir a instalação. Use a opção de instalar no menu do navegador.')
        } finally {
            setInstallPrompt(null)
            setInstalling(false)
        }
    }

    async function update() {
        try {
            await updateServiceWorker(true)
        } catch {
            setError('Não foi possível atualizar agora. Tente novamente quando estiver conectado.')
        }
    }

    if (readMatchRoute(hash)) return null

    if (!needRefresh && !error && (installed || dismissed || (!installPrompt && !ios))) return null

    return (
        <aside className='pwa-banner' aria-label={needRefresh ? 'Atualização do Pontinho' : 'Instalar Pontinho'}>
            <img src='/icons/icon-192.png' width='44' height='44' alt='' />
            <div className='pwa-banner-content'>
                <strong>{needRefresh ? 'Pontinho atualizado' : 'Pontinho na tela inicial'}</strong>
                <p className='muted'>
                    {needRefresh
                        ? 'Uma nova versão está pronta para abrir.'
                        : installPrompt
                          ? 'Instale para abrir direto como um app.'
                          : 'No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.'}
                </p>
                {error && (
                    <p className='error-message' role='alert'>
                        {error}
                    </p>
                )}
                <div className='button-row'>
                    {needRefresh ? (
                        <button className='primary-button' type='button' onClick={update}>
                            Atualizar agora
                        </button>
                    ) : (
                        installPrompt && (
                            <button className='primary-button' type='button' disabled={installing} onClick={install}>
                                {installing ? 'Abrindo…' : 'Instalar app'}
                            </button>
                        )
                    )}
                    <button
                        className='text-button'
                        type='button'
                        onClick={() => {
                            setDismissed(true)
                            setNeedRefresh(false)
                            setError('')
                        }}
                    >
                        Agora não
                    </button>
                </div>
            </div>
        </aside>
    )
}
