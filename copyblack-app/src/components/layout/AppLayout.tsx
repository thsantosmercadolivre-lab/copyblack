import { ReactNode, ReactElement, createContext, useContext, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { Toast } from '@/types'

interface AppContextValue {
  addToast: (message: string, type?: Toast['type']) => void
}

const AppContext = createContext<AppContextValue>({ addToast: () => {} })
export const useAppContext = () => useContext(AppContext)

type NavItem = { path: string; label: string; icon: (props: { active: boolean }) => ReactElement } | null

const NAV_ITEMS: NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', icon: DashboardIcon },
  { path: '/novo-copy', label: 'Novo copy', icon: PlusIcon },
  null,
  { path: '/clientes', label: 'Clientes', icon: ClientsIcon },
  { path: '/historico', label: 'Histórico', icon: HistoryIcon },
  { path: '/diagnostico', label: 'Diagnóstico', icon: DiagIcon },
]

export function AppLayout({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { profile, signOut } = useAuth()
  const { toasts, addToast, removeToast } = useToast()

  const handleNav = useCallback((path: string) => {
    navigate(path)
  }, [navigate])

  const initials = profile?.nome
    ? profile.nome.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : 'CB'

  return (
    <AppContext.Provider value={{ addToast }}>
      <div style={{ display: 'flex', height: '100vh', background: '#06060A', overflow: 'hidden' }}>

        {/* Sidebar desktop */}
        <aside style={{
          width: 200, background: 'rgba(10,9,4,0.97)', borderRight: '1px solid rgba(201,168,76,0.1)',
          display: 'flex', flexDirection: 'column', flexShrink: 0,
        }}>
          {/* Logo */}
          <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid rgba(201,168,76,0.08)' }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#C9A84C', letterSpacing: '0.02em' }}>CopyBlack</div>
            <div style={{ fontSize: 10, color: 'rgba(201,168,76,0.4)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.08em', marginTop: 2 }}>MÉTODO CENTENÁRIO</div>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: '12px 8px' }}>
            {NAV_ITEMS.map((item, i) => {
              if (item === null) return <div key={i} style={{ height: 1, background: 'rgba(201,168,76,0.06)', margin: '8px 0' }} />
              const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path))
              const Icon = item.icon
              return (
                <div
                  key={item.path}
                  onClick={() => handleNav(item.path)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '9px 10px', borderRadius: 7, cursor: 'pointer', marginBottom: 2,
                    background: isActive ? 'rgba(201,168,76,0.1)' : 'transparent',
                    border: isActive ? '1px solid rgba(201,168,76,0.18)' : '1px solid transparent',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLDivElement).style.background = 'rgba(201,168,76,0.05)' }}
                  onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLDivElement).style.background = 'transparent' }}
                >
                  <Icon active={isActive} />
                  <span style={{ fontSize: 12, color: isActive ? '#C9A84C' : 'rgba(240,235,220,0.45)', fontWeight: isActive ? 500 : 400 }}>
                    {item.label}
                  </span>
                </div>
              )
            })}
          </nav>

          {/* User */}
          <div style={{ padding: 12, borderTop: '1px solid rgba(201,168,76,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8 }}>
              <div style={{
                width: 26, height: 26, borderRadius: '50%',
                background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.25)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 10, color: '#C9A84C', fontWeight: 600, cursor: 'pointer',
              }} onClick={signOut} title="Sair">
                {initials}
              </div>
              <span style={{ fontSize: 11, color: 'rgba(240,235,220,0.5)' }}>{profile?.nome ?? 'Usuário'}</span>
            </div>
          </div>
        </aside>

        {/* Content */}
        <main style={{ flex: 1, overflowY: 'auto', background: '#06060A' }}>
          {children}
        </main>

        {/* Toasts */}
        <div style={{ position: 'fixed', bottom: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 8, zIndex: 1000 }}>
          {toasts.map(toast => (
            <div
              key={toast.id}
              onClick={() => removeToast(toast.id)}
              style={{
                background: toast.type === 'success' ? 'rgba(201,168,76,0.12)' : 'rgba(220,60,60,0.12)',
                border: `1px solid ${toast.type === 'success' ? 'rgba(201,168,76,0.3)' : 'rgba(220,60,60,0.3)'}`,
                borderRadius: 8, padding: '10px 16px',
                fontSize: 12, color: toast.type === 'success' ? '#C9A84C' : '#FF6B6B',
                fontFamily: 'DM Mono, monospace', cursor: 'pointer',
                animation: 'fadeIn 0.2s ease',
              }}
            >
              {toast.message}
            </div>
          ))}
        </div>
      </div>
    </AppContext.Provider>
  )
}

function DashboardIcon({ active }: { active: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ opacity: active ? 1 : 0.5, flexShrink: 0 }}>
      <rect x="1" y="1" width="6" height="6" rx="1.5" stroke="#C9A84C" strokeWidth="1.2" />
      <rect x="9" y="1" width="6" height="6" rx="1.5" stroke="#C9A84C" strokeWidth="1.2" />
      <rect x="1" y="9" width="6" height="6" rx="1.5" stroke="#C9A84C" strokeWidth="1.2" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" stroke="#C9A84C" strokeWidth="1.2" />
    </svg>
  )
}

function PlusIcon({ active }: { active: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ opacity: active ? 1 : 0.5, flexShrink: 0 }}>
      <circle cx="8" cy="8" r="6.5" stroke="#C9A84C" strokeWidth="1.2" />
      <line x1="8" y1="5" x2="8" y2="11" stroke="#C9A84C" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="5" y1="8" x2="11" y2="8" stroke="#C9A84C" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function ClientsIcon({ active }: { active: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ opacity: active ? 1 : 0.5, flexShrink: 0 }}>
      <circle cx="6" cy="5" r="2.5" stroke="#C9A84C" strokeWidth="1.2" />
      <path d="M1.5 13c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4" stroke="#C9A84C" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="12" cy="5" r="2" stroke="#C9A84C" strokeWidth="1.2" />
      <path d="M14.5 13c0-2-1.5-3.2-3.5-3.5" stroke="#C9A84C" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function HistoryIcon({ active }: { active: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ opacity: active ? 1 : 0.5, flexShrink: 0 }}>
      <rect x="2" y="2" width="12" height="12" rx="2" stroke="#C9A84C" strokeWidth="1.2" />
      <line x1="4.5" y1="5.5" x2="11.5" y2="5.5" stroke="#C9A84C" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="4.5" y1="8" x2="11.5" y2="8" stroke="#C9A84C" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="4.5" y1="10.5" x2="8.5" y2="10.5" stroke="#C9A84C" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function DiagIcon({ active }: { active: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ opacity: active ? 1 : 0.5, flexShrink: 0 }}>
      <circle cx="8" cy="8" r="6.5" stroke="#C9A84C" strokeWidth="1.2" />
      <line x1="8" y1="5" x2="8" y2="8.5" stroke="#C9A84C" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11" r="0.8" fill="#C9A84C" />
    </svg>
  )
}
