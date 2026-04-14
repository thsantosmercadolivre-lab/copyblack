import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { diagnoseCopy } from '@/lib/api'
import { DiagnosticResult } from '@/types'
import { ScoreBar } from '@/components/ui/ScoreBar'
import { LoadingOverlay } from '@/components/ui/LoadingOverlay'
import { useAppContext } from '@/components/layout/AppLayout'

export function DiagnosisPage() {
  const navigate = useNavigate()
  const { addToast } = useAppContext()
  const [copyTexto, setCopyTexto] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<DiagnosticResult | null>(null)

  async function handleAnalyze() {
    if (!copyTexto.trim()) { addToast('Cole um copy para analisar', 'error'); return }
    setLoading(true)
    try {
      const res = await diagnoseCopy(copyTexto)
      setResult(res)
    } catch { addToast('Não foi possível analisar o copy. Tente novamente.', 'error') }
    finally { setLoading(false) }
  }

  function handleRewrite() {
    navigate('/novo-copy')
  }

  const labelStyle = {
    fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace',
    letterSpacing: '0.08em', textTransform: 'uppercase' as const, marginBottom: 8, display: 'block',
  }

  return (
    <>
      <LoadingOverlay visible={loading} />
      <div style={{ padding: 28, maxWidth: 680 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: '#F0EBE0', marginBottom: 4 }}>Diagnóstico</h1>
        <p style={{ fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.08em', marginBottom: 24 }}>ANÁLISE DE COPY EXISTENTE</p>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Cole seu copy aqui</label>
          <textarea
            value={copyTexto}
            onChange={e => setCopyTexto(e.target.value)}
            placeholder={`Cole qualquer copy para receber um diagnóstico completo por elemento...\n\nExemplo: "Você já tentou de tudo para perder peso e nada funcionou? Conheça o método que..."`}
            style={{
              background: 'rgba(201,168,76,0.03)', border: '1px solid rgba(201,168,76,0.1)',
              borderRadius: 8, padding: 14, width: '100%', height: 140, color: 'rgba(240,235,220,0.7)',
              fontFamily: 'DM Mono, monospace', fontSize: 11, resize: 'none', outline: 'none', lineHeight: 1.6,
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 28 }}>
          <button onClick={handleAnalyze} disabled={loading} style={{
            background: '#C9A84C', color: '#06060A', border: 'none', borderRadius: 7,
            padding: '9px 18px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          }}>Analisar copy</button>
          <button onClick={() => { setCopyTexto(''); setResult(null) }} style={{
            background: 'transparent', color: 'rgba(240,235,220,0.4)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 7, padding: '9px 18px', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          }}>Limpar</button>
        </div>

        {result && (
          <div>
            <p style={labelStyle}>Diagnóstico por elemento</p>
            <div className="glass-card" style={{ padding: '20px 24px', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 16 }}>
                <span style={{ fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace' }}>SCORE GERAL</span>
                <span style={{ fontSize: 28, fontWeight: 700, color: '#C9A84C' }}>{result.score_geral.toFixed(1)}</span>
              </div>
              <ScoreBar label="Gancho" score={result.score_gancho} />
              <ScoreBar label="Narrativa" score={result.score_narrativa} />
              <ScoreBar label="Dor" score={result.score_dor} />
              <ScoreBar label="Solução" score={result.score_solucao} />
              <ScoreBar label="CTA" score={result.score_cta} />
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(201,168,76,0.08)', display: 'flex', gap: 12 }}>
                <span style={{ fontSize: 10, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace' }}>
                  Canal detectado: {result.canal_detectado?.toUpperCase()}
                </span>
                <span style={{ fontSize: 10, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace' }}>
                  Nível {result.nivel_consciencia_detectado}
                </span>
              </div>
            </div>

            <p style={labelStyle}>Pontos fracos identificados</p>
            <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 16 }}>
              {result.pontos_fracos.map((pf, i) => (
                <div key={i} style={{ marginBottom: i < result.pontos_fracos.length - 1 ? 12 : 0, paddingBottom: i < result.pontos_fracos.length - 1 ? 12 : 0, borderBottom: i < result.pontos_fracos.length - 1 ? '1px solid rgba(201,168,76,0.06)' : 'none' }}>
                  <span style={{ fontSize: 10, color: '#C9A84C', fontFamily: 'DM Mono, monospace', letterSpacing: '0.06em' }}>{pf.elemento}</span>
                  <p style={{ fontSize: 12, color: 'rgba(240,235,220,0.5)', marginTop: 4, marginBottom: 0, lineHeight: 1.6 }}>{pf.diagnostico}</p>
                </div>
              ))}
            </div>

            <button onClick={handleRewrite} style={{
              background: '#C9A84C', color: '#06060A', border: 'none', borderRadius: 7,
              padding: '9px 18px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
            }}>Reescrever com IA</button>
          </div>
        )}
      </div>
    </>
  )
}
