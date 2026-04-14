import { useEffect, useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { getCopyById, saveGancho } from '@/lib/api'
import { Copy, GeneratedCopy } from '@/types'
import { ScoreBar } from '@/components/ui/ScoreBar'
import { copyToClipboard, canalLabel } from '@/lib/utils'
import { useAppContext } from '@/components/layout/AppLayout'

export function OutputPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { addToast } = useAppContext()
  const [copy, setCopy] = useState<Copy | null>(null)
  const [result, setResult] = useState<GeneratedCopy | null>(null)
  const [loading, setLoading] = useState(true)
  const [ganchoSalvo, setGanchoSalvo] = useState(false)

  useEffect(() => {
    if (location.state?.result) {
      setResult(location.state.result as GeneratedCopy)
      setLoading(false)
      return
    }
    if (id) {
      getCopyById(id).then(data => { setCopy(data); setLoading(false) }).catch(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [id, location.state])

  const data = result ?? copy
  if (loading) return <div style={{ padding: 28, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace', fontSize: 12 }}>Carregando...</div>
  if (!data) return <div style={{ padding: 28, color: 'rgba(240,235,220,0.3)', fontSize: 12 }}>Copy não encontrado</div>

  const bigIdea = result?.big_idea ?? copy?.big_idea ?? ''
  const ganchoA = result?.gancho_a ?? copy?.gancho_a ?? ''
  const ganchoB = result?.gancho_b ?? copy?.gancho_b ?? ''
  const copyCompleta = result?.copy_completa ?? copy?.copy_completa ?? ''
  const legenda = result?.legenda ?? copy?.legenda ?? ''
  const scoreGeral = result?.score_geral ?? copy?.score_geral ?? 0
  const scores = {
    gancho: result?.score_gancho ?? copy?.score_gancho ?? 0,
    narrativa: result?.score_narrativa ?? copy?.score_narrativa ?? 0,
    dor: result?.score_dor ?? copy?.score_dor ?? 0,
    solucao: result?.score_solucao ?? copy?.score_solucao ?? 0,
    cta: result?.score_cta ?? copy?.score_cta ?? 0,
  }
  const diagnostico = result?.diagnostico_texto ?? copy?.diagnostico_texto ?? ''
  const nivelConsciencia = result?.nivel_consciencia ?? copy?.nivel_consciencia
  const operacao = result?.operacao_scamper ?? copy?.operacao_scamper
  const canal = copy?.canal ?? 'reels'

  async function handleSaveGancho() {
    if (copy?.id) {
      try {
        await saveGancho(copy.id)
        setGanchoSalvo(true)
        addToast('Gancho salvo no histórico')
      } catch { addToast('Erro ao salvar gancho', 'error') }
    } else {
      setGanchoSalvo(true)
      addToast('Gancho salvo')
    }
  }

  async function handleCopy() {
    const fullText = `BIG IDEA\n${bigIdea}\n\nGANCHO A\n${ganchoA}\n\nGANCHO B\n${ganchoB}\n\nCOPY COMPLETA\n${copyCompleta}\n\nLEGENDA\n${legenda}`
    await copyToClipboard(fullText)
    addToast('Copiado para a área de transferência')
  }

  const outputStyle = {
    background: 'rgba(201,168,76,0.04)', borderLeft: '2px solid #C9A84C',
    borderRadius: '0 8px 8px 0', padding: '14px 16px', fontFamily: 'DM Mono, monospace',
    fontSize: 12, color: '#C9A84C', lineHeight: 1.7, marginBottom: 12, whiteSpace: 'pre-wrap' as const,
  }

  const sectionLabel = {
    fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace',
    letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: 8,
  }

  return (
    <div style={{ padding: 28 }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: '#F0EBE0', marginBottom: 4 }}>Copy gerada</h1>
        <p style={{ fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.08em' }}>
          {canalLabel(canal).toUpperCase()}
          {nivelConsciencia ? ` · NÍVEL ${nivelConsciencia}` : ''}
          {operacao ? ` · ${operacao.toUpperCase()}` : ''}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Coluna esquerda */}
        <div>
          <p style={sectionLabel}>Big idea</p>
          <div className="glass-card" style={{ padding: '12px 16px', marginBottom: 12 }}>
            <p style={{ fontSize: 12, color: 'rgba(201,168,76,0.7)', lineHeight: 1.6, margin: 0 }}>{bigIdea}</p>
          </div>

          <p style={sectionLabel}>Gancho principal</p>
          <div style={outputStyle}>{ganchoA}</div>

          <p style={sectionLabel}>Variação B</p>
          <div style={{ ...outputStyle, borderLeftColor: 'rgba(201,168,76,0.25)', color: 'rgba(201,168,76,0.55)' }}>{ganchoB}</div>

          <p style={sectionLabel}>Copy completa</p>
          <div style={outputStyle}>{copyCompleta}</div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
            <button onClick={handleCopy} style={{
              background: '#C9A84C', color: '#06060A', border: 'none', borderRadius: 7,
              padding: '7px 14px', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}>Copiar tudo</button>
            <button onClick={handleSaveGancho} disabled={ganchoSalvo} style={{
              background: 'transparent', color: ganchoSalvo ? 'rgba(201,168,76,0.4)' : '#C9A84C',
              border: '1px solid rgba(201,168,76,0.3)', borderRadius: 7,
              padding: '7px 14px', fontSize: 11, cursor: ganchoSalvo ? 'default' : 'pointer', fontFamily: 'Inter, sans-serif',
            }}>{ganchoSalvo ? '★ Salvo' : 'Salvar gancho'}</button>
            <button onClick={() => navigate('/novo-copy')} style={{
              background: 'transparent', color: 'rgba(240,235,220,0.4)', border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 7, padding: '7px 14px', fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}>Nova variação</button>
          </div>
        </div>

        {/* Coluna direita */}
        <div>
          <p style={sectionLabel}>Nota de potencial</p>
          <div className="glass-card" style={{ padding: '20px 24px', marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
              <span style={{ fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace' }}>SCORE GERAL</span>
              <span style={{ fontSize: 28, fontWeight: 700, color: '#C9A84C' }}>{scoreGeral.toFixed(1)}</span>
            </div>
            <ScoreBar label="Gancho" score={scores.gancho} />
            <ScoreBar label="Narrativa" score={scores.narrativa} />
            <ScoreBar label="Dor" score={scores.dor} />
            <ScoreBar label="Solução" score={scores.solucao} />
            <ScoreBar label="CTA" score={scores.cta} />
            {diagnostico && (
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(201,168,76,0.08)' }}>
                <p style={{ fontSize: 11, color: 'rgba(240,235,220,0.35)', lineHeight: 1.6, margin: 0 }}>{diagnostico}</p>
              </div>
            )}
          </div>

          <p style={sectionLabel}>Legenda sugerida</p>
          <div style={{ ...outputStyle, fontSize: 11, color: 'rgba(201,168,76,0.6)' }}>{legenda}</div>
        </div>
      </div>
    </div>
  )
}
