import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getClients, generateCopy } from '@/lib/api'
import { ClientProfile, Canal, Objetivo, CopyBriefing } from '@/types'
import { LoadingOverlay } from '@/components/ui/LoadingOverlay'
import { useAppContext } from '@/components/layout/AppLayout'

const CANAIS: { value: Canal; label: string; icon: string }[] = [
  { value: 'reels', label: 'Reels', icon: '▶' },
  { value: 'stories', label: 'Stories', icon: '◻' },
  { value: 'anuncio', label: 'Anúncio', icon: '◈' },
  { value: 'email', label: 'E-mail', icon: '✉' },
  { value: 'pagina', label: 'Página', icon: '◉' },
  { value: 'publi', label: 'Publi', icon: '★' },
]

const OBJETIVOS: { value: Objetivo; label: string }[] = [
  { value: 'vender', label: 'Vender' },
  { value: 'gerar_lead', label: 'Gerar lead' },
  { value: 'aquecer', label: 'Aquecer' },
  { value: 'reengajar', label: 'Reengajar' },
]

export function NewCopyPage() {
  const navigate = useNavigate()
  const { addToast } = useAppContext()
  const [clients, setClients] = useState<ClientProfile[]>([])
  const [loading, setLoading] = useState(false)

  const [clientId, setClientId] = useState('')
  const [canal, setCanal] = useState<Canal>('reels')
  const [objetivo, setObjetivo] = useState<Objetivo>('vender')
  const [situacao, setSituacao] = useState('')
  const [provaSocial, setProvaSocial] = useState('')
  const [publiMarca, setPubliMarca] = useState('')
  const [publiObjetivo, setPubliObjetivo] = useState('Awareness')
  const [publiRestricoes, setPubliRestricoes] = useState('')

  const isPubli = canal === 'publi'
  const showProvaSocial = canal === 'anuncio' || canal === 'pagina'

  useEffect(() => {
    getClients().then(setClients).catch(console.error)
  }, [])

  async function handleGenerate() {
    if (!situacao.trim()) {
      addToast('Descreva a situação específica deste copy', 'error')
      return
    }
    setLoading(true)
    try {
      const selectedClient = clients.find(c => c.id === clientId)
      const briefing: CopyBriefing = {
        client_id: clientId || undefined,
        cliente_nome: selectedClient?.nome,
        cliente_nicho: selectedClient?.nicho ?? undefined,
        produto: selectedClient?.produto ?? undefined,
        persona_descricao: selectedClient?.persona_descricao ?? undefined,
        persona_dor: selectedClient?.persona_dor ?? undefined,
        persona_medo: selectedClient?.persona_medo ?? undefined,
        persona_tentativas: selectedClient?.persona_tentativas ?? undefined,
        diferencial: selectedClient?.diferencial ?? undefined,
        tom_voz: selectedClient?.tom_voz ?? undefined,
        canal,
        objetivo,
        situacao_especifica: situacao,
        is_publi: isPubli,
        publi_marca: isPubli ? publiMarca : undefined,
        publi_objetivo: isPubli ? publiObjetivo : undefined,
        publi_restricoes: isPubli ? publiRestricoes : undefined,
        prova_social: showProvaSocial ? provaSocial : undefined,
      }

      const result = await generateCopy(briefing)
      navigate(`/output/${result.copy_id}`, { state: { result } })
    } catch (err) {
      addToast('Não foi possível gerar o copy. Tente novamente.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    background: 'rgba(201,168,76,0.04)', border: '1px solid rgba(201,168,76,0.1)',
    borderRadius: 7, padding: '9px 12px', color: '#F0EBE0', fontSize: 12,
    fontFamily: 'Inter, sans-serif', width: '100%', outline: 'none',
  }

  const labelStyle = {
    fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace',
    letterSpacing: '0.06em', textTransform: 'uppercase' as const, marginBottom: 6, display: 'block',
  }

  return (
    <>
      <LoadingOverlay visible={loading} />
      <div style={{ padding: 28, maxWidth: 680 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, color: '#F0EBE0', marginBottom: 4 }}>Novo copy</h1>
        <p style={{ fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.08em', marginBottom: 24 }}>FLUXO GUIADO</p>

        {/* Cliente */}
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Cliente</label>
          <select
            value={clientId}
            onChange={e => setClientId(e.target.value)}
            style={{ ...inputStyle, cursor: 'pointer' }}
          >
            <option value="">Sem cliente específico</option>
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.nome} — {c.nicho ?? c.produto ?? ''}</option>
            ))}
          </select>
        </div>

        {/* Canal */}
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Canal</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {CANAIS.map(c => (
              <div
                key={c.value}
                onClick={() => setCanal(c.value)}
                style={{
                  background: canal === c.value ? 'rgba(201,168,76,0.1)' : 'rgba(201,168,76,0.04)',
                  border: `1px solid ${canal === c.value ? 'rgba(201,168,76,0.3)' : 'rgba(201,168,76,0.1)'}`,
                  borderRadius: 8, padding: '12px 8px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                <div style={{ fontSize: 16, marginBottom: 4 }}>{c.icon}</div>
                <div style={{ fontSize: 11, color: canal === c.value ? '#C9A84C' : 'rgba(240,235,220,0.4)' }}>{c.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Modo Publi */}
        {isPubli && (
          <div style={{ background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 8, padding: 14, marginBottom: 18 }}>
            <p style={{ ...labelStyle, color: '#C9A84C', marginBottom: 12 }}>MODO PUBLI — CONTEÚDO PATROCINADO</p>
            <div style={{ marginBottom: 10 }}>
              <label style={labelStyle}>Marca parceira</label>
              <input style={inputStyle} placeholder="Nome da marca" value={publiMarca} onChange={e => setPubliMarca(e.target.value)} />
            </div>
            <div style={{ marginBottom: 10 }}>
              <label style={labelStyle}>Objetivo da publi</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
                {['Awareness', 'Conversão', 'Lançamento'].map(obj => (
                  <div
                    key={obj}
                    onClick={() => setPubliObjetivo(obj)}
                    style={{
                      background: publiObjetivo === obj ? 'rgba(201,168,76,0.1)' : 'transparent',
                      border: `1px solid ${publiObjetivo === obj ? 'rgba(201,168,76,0.3)' : 'rgba(255,255,255,0.08)'}`,
                      borderRadius: 20, padding: '6px 14px', fontSize: 11,
                      color: publiObjetivo === obj ? '#C9A84C' : 'rgba(240,235,220,0.4)', cursor: 'pointer',
                    }}
                  >
                    {obj}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label style={labelStyle}>Restrições da marca</label>
              <input style={inputStyle} placeholder="Ex: não mencionar concorrentes, tom formal" value={publiRestricoes} onChange={e => setPubliRestricoes(e.target.value)} />
            </div>
          </div>
        )}

        {/* Objetivo */}
        <div style={{ marginBottom: 18 }}>
          <label style={labelStyle}>Objetivo do copy</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
            {OBJETIVOS.map(obj => (
              <div
                key={obj.value}
                onClick={() => setObjetivo(obj.value)}
                style={{
                  background: objetivo === obj.value ? 'rgba(201,168,76,0.1)' : 'transparent',
                  border: `1px solid ${objetivo === obj.value ? 'rgba(201,168,76,0.3)' : 'rgba(255,255,255,0.08)'}`,
                  borderRadius: 20, padding: '6px 14px', fontSize: 11,
                  color: objetivo === obj.value ? '#C9A84C' : 'rgba(240,235,220,0.4)', cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                {obj.label}
              </div>
            ))}
          </div>
        </div>

        {/* Prova social condicional */}
        {showProvaSocial && (
          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>Prova social disponível</label>
            <textarea
              value={provaSocial}
              onChange={e => setProvaSocial(e.target.value)}
              placeholder="Depoimentos, resultados concretos, número de clientes..."
              style={{ ...inputStyle, height: 80, resize: 'none' as const, lineHeight: 1.6 }}
            />
          </div>
        )}

        {/* Situação específica */}
        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Situação específica deste copy</label>
          <input
            value={situacao}
            onChange={e => setSituacao(e.target.value)}
            placeholder="Ex: lançamento de protocolo de 30 dias para fadiga crônica"
            style={inputStyle}
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
          />
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={handleGenerate} disabled={loading} style={{
            background: '#C9A84C', color: '#06060A', border: 'none', borderRadius: 7,
            padding: '10px 20px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          }}>
            Gerar copy
          </button>
          <button onClick={() => window.history.back()} style={{
            background: 'transparent', color: 'rgba(240,235,220,0.4)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 7, padding: '10px 20px', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          }}>
            Cancelar
          </button>
        </div>
      </div>
    </>
  )
}
