import type { ReactNode } from 'react'

export function AppLayout({ children }: { children: ReactNode }) {
    return (
        <>
            <a className='skip-link' href='#conteudo'>
                Pular para o conteúdo
            </a>
            <header className='site-header'>
                <div className='container header-inner'>
                    <a className='wordmark' href='#inicio' aria-label='Pontinho, início'>
                        <span className='brand-symbol' aria-hidden='true'>
                            ♦
                        </span>
                        pontinho<span className='brand-period'>.</span>
                    </a>
                    <nav aria-label='Navegação principal'>
                        <a className='nav-link' href='#regras'>
                            Como contar
                        </a>
                    </nav>
                </div>
            </header>
            <main id='conteudo'>{children}</main>
            <footer className='site-footer'>
                <div className='container footer-inner'>
                    <span>
                        pontinho. <span className='muted'>O placar da turma.</span>
                    </span>
                    <span className='muted'>As cartas com vocês. Os pontos por aqui.</span>
                </div>
            </footer>
        </>
    )
}
