import type { ReactNode } from 'react'

// Application
import { version } from '../../../package.json'

export function AppLayout({ children, focused = false }: { children: ReactNode; focused?: boolean }) {
    return (
        <>
            <a
                className='skip-link'
                href='#conteudo'
                onClick={(event) => {
                    event.preventDefault()
                    document.getElementById('conteudo')?.focus()
                }}
            >
                Pular para o conteúdo
            </a>
            <header className={`site-header${focused ? ' match-header' : ''}`}>
                <div className='container header-inner'>
                    <a className='wordmark' href='#inicio' aria-label='Pontinho, início'>
                        <img className='brand-logo' src='/icons/icon-192.png' alt='' width='48' height='48' />
                        pontinho<span className='brand-period'>.</span>
                        <span className='app-version' aria-label={`Versão ${version}`}>
                            v{version}
                        </span>
                    </a>
                    <nav aria-label='Navegação principal'>
                        <a className='nav-link' href={focused ? '#inicio' : '#regras'}>
                            {focused ? '← Grupos' : 'Como contar'}
                        </a>
                    </nav>
                </div>
            </header>
            <main id='conteudo' tabIndex={-1}>
                {children}
            </main>
            {!focused && (
                <footer className='site-footer'>
                    <div className='container footer-inner'>
                        <span>
                            pontinho. <span className='muted'>O placar da turma.</span>
                        </span>
                        <span className='muted'>As cartas com vocês. Os pontos por aqui.</span>
                    </div>
                </footer>
            )}
        </>
    )
}
