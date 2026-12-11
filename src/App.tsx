// Components
import { AppLayout } from './components/layout/AppLayout'

// Features
import { ScoreboardPage } from './features/scoreboard/ScoreboardPage'

export function App() {
    return (
        <AppLayout>
            <ScoreboardPage />
        </AppLayout>
    )
}
