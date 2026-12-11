import { createRoot } from 'react-dom/client'
import { StrictMode } from 'react'

// Application
import { App } from './App'

// Theme
import './styles/theme.css'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>,
)
