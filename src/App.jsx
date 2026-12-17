import { Navigate, Route, Routes } from 'react-router-dom'
import HomePage from './pages/HomePage'
import CommandsPage from './pages/CommandsPage'
import StatusPage from './pages/StatusPage'
import EmbedPage from './pages/EmbedPage'
import LegalPage from './pages/LegalPage'
import './styles/components.css'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/commands" element={<CommandsPage />} />
      <Route path="/status" element={<StatusPage />} />
      <Route path="/embed" element={<EmbedPage />} />
      <Route path="/terms" element={<LegalPage docKey="terms" />} />
      <Route path="/privacy" element={<LegalPage docKey="privacy" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
