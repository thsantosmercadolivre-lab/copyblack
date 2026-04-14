import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { AppLayout } from '@/components/layout/AppLayout'
import { AuthPage } from '@/pages/AuthPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { NewCopyPage } from '@/pages/NewCopyPage'
import { OutputPage } from '@/pages/OutputPage'
import { ClientsPage } from '@/pages/ClientsPage'
import { HistoryPage } from '@/pages/HistoryPage'
import { DiagnosisPage } from '@/pages/DiagnosisPage'

export default function App() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#06060A' }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <div className="loading-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: '#C9A84C' }} />
          <div className="loading-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: '#C9A84C' }} />
          <div className="loading-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: '#C9A84C' }} />
        </div>
      </div>
    )
  }

  if (!user) return <AuthPage />

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/novo-copy" element={<NewCopyPage />} />
        <Route path="/output/:id" element={<OutputPage />} />
        <Route path="/output" element={<OutputPage />} />
        <Route path="/clientes" element={<ClientsPage />} />
        <Route path="/historico" element={<HistoryPage />} />
        <Route path="/diagnostico" element={<DiagnosisPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppLayout>
  )
}
