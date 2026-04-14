import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { getCopies, getDashboardStats } from '@/lib/api'
import { Copy } from '@/types'
import { formatDate, canalLabel } from '@/lib/utils'

export function DashboardPage() {
  const navigate = useNavigate()
  const { profile } = useAuth()
  const [copies, setCopies] = useState<Copy[]>([])
  const [stats, setStats] = useState({ totalCopies: 0, activeClients: 0, avgScore: 0 })

  useEffect(() => {
    getDashboardStats().then(setStats).catch(console.error)
    getCopies().then(data => setCopies(data.slice(0, 5))).catch(console.error)
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite'
  const firstName = profile?.nome?.split(' ')[0] ?? ''

  const dateLabel = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div style={{ padding: 28 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: '#F0EBE0', marginBottom: 2 }}>
          {greeting}{firstName ? `, ${firstName}` : ''}
        </h1>
        <p style={{ fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {dateLabel}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 20 }}>
        {[
          { label: 'COPIES GERADOS', value: stats.totalCopies },
          { label: 'CLIENTES ATIVOS', value: stats.activeClients },
          { label: 'NOTA MÉDIA', value: stats.avgScore || '—' },
        ].map(stat => (
          <div key={stat.label} style={{
            background: 'rgba(201,168,76,0.04)', border: '1px solid rgba(201,168,76,0.08)',
            borderRadius: 8, padding: 14,
          }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#C9A84C' }}>{stat.value}</div>
            <div style={{ fontSize: 10, color: 'rgba(240,235,220,0.35)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.06em', marginTop: 2 }}>
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
        <button onClick={() => navigate('/novo-copy')} style={{
          background: '#C9A84C', color: '#06060A', border: 'none', borderRadius: 7,
          padding: '9px 18px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
        }}>
          + Novo copy
        </button>
        <button onClick={() => navigate('/diagnostico')} style={{
          background: 'transparent', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.3)',
          borderRadius: 7, padding: '9px 18px', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
        }}>
          Analisar copy
        </button>
      </div>

      {/* Recent copies */}
      <p style={{ fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
        Copies recentes
      </p>
      <div className="glass-card" style={{ padding: 0 }}>
        {copies.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', fontSize: 12, color: 'rgba(240,235,220,0.25)' }}>
            Nenhum copy gerado ainda
          </div>
        ) : copies.map((copy, i) => (
          <div
            key={copy.id}
            onClick={() => navigate(`/output/${copy.id}`)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: 14, cursor: 'pointer',
              borderBottom: i < copies.length - 1 ? '1px solid rgba(201,168,76,0.06)' : 'none',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = 'rgba(201,168,76,0.04)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = 'transparent' }}
          >
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: copy.score_geral && copy.score_geral >= 8 ? '#C9A84C' : 'rgba(201,168,76,0.3)', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: '#F0EBE0', marginBottom: 2 }}>
                {canalLabel(copy.canal)} — {(copy.client as { nome?: string } | undefined)?.nome ?? 'Sem cliente'}
              </div>
              <div style={{ fontSize: 10, color: 'rgba(201,168,76,0.4)', fontFamily: 'DM Mono, monospace' }}>
                {copy.canal.toUpperCase()} · {formatDate(copy.created_at)}
              </div>
            </div>
            {copy.score_geral && (
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, color: '#C9A84C' }}>
                {copy.score_geral.toFixed(1)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
