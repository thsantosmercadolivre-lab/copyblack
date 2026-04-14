import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCopies } from '@/lib/api'
import { Copy } from '@/types'
import { formatDate, canalLabel } from '@/lib/utils'
import { EmptyState } from '@/components/ui/EmptyState'

const FILTERS = [
  { label: 'Todos', value: '' },
  { label: '★ Ganchos', value: 'ganchos' },
  { label: 'Reels', value: 'reels' },
  { label: 'Anúncio', value: 'anuncio' },
  { label: 'Publi', value: 'publi' },
  { label: 'Stories', value: 'stories' },
  { label: 'E-mail', value: 'email' },
  { label: 'Página', value: 'pagina' },
]

export function HistoryPage() {
  const navigate = useNavigate()
  const [copies, setCopies] = useState<Copy[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const params: { canal?: string; gancho_salvo?: boolean } = {}
    if (filter === 'ganchos') params.gancho_salvo = true
    else if (filter) params.canal = filter
    getCopies(params).then(data => { setCopies(data); setLoading(false) }).catch(() => setLoading(false))
  }, [filter])

  return (
    <div style={{ padding: 28 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: '#F0EBE0', marginBottom: 2 }}>Histórico</h1>
        <p style={{ fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.08em' }}>
          {copies.length} COPIES GERADOS
        </p>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {FILTERS.map(f => (
          <div
            key={f.value}
            onClick={() => setFilter(f.value)}
            style={{
              background: filter === f.value ? 'rgba(201,168,76,0.1)' : 'transparent',
              border: `1px solid ${filter === f.value ? 'rgba(201,168,76,0.3)' : 'rgba(255,255,255,0.08)'}`,
              borderRadius: 20, padding: '5px 14px', fontSize: 11,
              color: filter === f.value ? '#C9A84C' : 'rgba(240,235,220,0.4)',
              cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            {f.label}
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ fontSize: 12, color: 'rgba(201,168,76,0.4)', fontFamily: 'DM Mono, monospace' }}>Carregando...</div>
      ) : copies.length === 0 ? (
        <EmptyState message="Nenhum copy encontrado" ctaLabel="Criar primeiro copy" onCta={() => navigate('/novo-copy')} />
      ) : (
        <div className="glass-card" style={{ padding: 0 }}>
          {copies.map((copy, i) => (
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
              <div style={{
                width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                background: copy.gancho_salvo ? '#E8C870' : copy.score_geral && copy.score_geral >= 8 ? '#C9A84C' : 'rgba(201,168,76,0.3)',
              }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: '#F0EBE0', marginBottom: 2 }}>
                  {copy.gancho_salvo ? '★ ' : ''}{canalLabel(copy.canal)} — {(copy.client as { nome?: string } | undefined)?.nome ?? 'Sem cliente'}
                </div>
                <div style={{ fontSize: 10, color: 'rgba(201,168,76,0.4)', fontFamily: 'DM Mono, monospace' }}>
                  {copy.canal.toUpperCase()}
                  {copy.nivel_consciencia ? ` · NÍVEL ${copy.nivel_consciencia}` : ''}
                  {copy.gancho_salvo ? ' · GANCHO SALVO' : ''}
                  {' · '}{formatDate(copy.created_at)}
                </div>
              </div>
              {copy.score_geral && (
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 11, color: copy.score_geral >= 8 ? '#C9A84C' : 'rgba(201,168,76,0.45)' }}>
                  {copy.score_geral.toFixed(1)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
