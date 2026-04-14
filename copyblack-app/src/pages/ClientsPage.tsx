import { useEffect, useState } from 'react'
import { getClients, createClient, updateClient, deleteClient } from '@/lib/api'
import { ClientProfile } from '@/types'
import { EmptyState } from '@/components/ui/EmptyState'
import { useAppContext } from '@/components/layout/AppLayout'

const EMPTY: Partial<ClientProfile> = {
  nome: '', nicho: '', produto: '', persona_descricao: '', persona_dor: '',
  persona_medo: '', persona_tentativas: '', diferencial: '', tom_voz: '', prova_social: '',
}

export function ClientsPage() {
  const { addToast } = useAppContext()
  const [clients, setClients] = useState<ClientProfile[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Partial<ClientProfile>>(EMPTY)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  async function load() {
    const data = await getClients().catch(() => [])
    setClients(data)
  }

  function openNew() {
    setEditing(EMPTY)
    setEditingId(null)
    setModalOpen(true)
  }

  function openEdit(client: ClientProfile) {
    setEditing(client)
    setEditingId(client.id)
    setModalOpen(true)
  }

  async function handleSave() {
    if (!editing.nome?.trim()) { addToast('Nome é obrigatório', 'error'); return }
    setSaving(true)
    try {
      if (editingId) await updateClient(editingId, editing)
      else await createClient(editing)
      addToast(editingId ? 'Cliente atualizado' : 'Cliente criado')
      setModalOpen(false)
      load()
    } catch { addToast('Erro ao salvar cliente', 'error') }
    finally { setSaving(false) }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remover este cliente?')) return
    await deleteClient(id).catch(() => null)
    addToast('Cliente removido')
    load()
  }

  const inputStyle = {
    background: 'rgba(201,168,76,0.04)', border: '1px solid rgba(201,168,76,0.1)',
    borderRadius: 7, padding: '8px 12px', color: '#F0EBE0', fontSize: 12,
    fontFamily: 'Inter, sans-serif', width: '100%', outline: 'none', marginBottom: 10,
  }

  const labelStyle = {
    fontSize: 10, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace',
    letterSpacing: '0.06em', textTransform: 'uppercase' as const, marginBottom: 4, display: 'block',
  }

  const FIELDS: { key: keyof ClientProfile; label: string; placeholder: string; multi?: boolean }[] = [
    { key: 'nome', label: 'Nome', placeholder: 'Nome do cliente ou marca' },
    { key: 'nicho', label: 'Nicho', placeholder: 'Ex: Naturopatia, Suplementos, Finanças' },
    { key: 'produto', label: 'Produto / Serviço', placeholder: 'O que vende' },
    { key: 'persona_descricao', label: 'Persona', placeholder: 'Quem compra (idade, situação de vida)', multi: true },
    { key: 'persona_dor', label: 'Dor principal', placeholder: 'Qual é o maior problema da persona' },
    { key: 'persona_medo', label: 'Maior medo', placeholder: 'O que a persona mais teme' },
    { key: 'persona_tentativas', label: 'Já tentou', placeholder: 'O que a persona já tentou sem sucesso' },
    { key: 'diferencial', label: 'Diferencial', placeholder: 'Por que é diferente dos concorrentes' },
    { key: 'tom_voz', label: 'Tom de voz', placeholder: 'Ex: acolhedor e técnico, direto e sem rodeios' },
    { key: 'prova_social', label: 'Prova social', placeholder: 'Depoimentos, resultados, número de clientes', multi: true },
  ]

  return (
    <div style={{ padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, color: '#F0EBE0', marginBottom: 2 }}>Clientes</h1>
          <p style={{ fontSize: 11, color: 'rgba(201,168,76,0.5)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.08em' }}>
            {clients.length} {clients.length === 1 ? 'PERFIL SALVO' : 'PERFIS SALVOS'}
          </p>
        </div>
        <button onClick={openNew} style={{
          background: '#C9A84C', color: '#06060A', border: 'none', borderRadius: 7,
          padding: '8px 16px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
        }}>+ Novo cliente</button>
      </div>

      {clients.length === 0 ? (
        <EmptyState message="Nenhum cliente cadastrado" ctaLabel="Adicionar cliente" onCta={openNew} />
      ) : (
        <div>
          {clients.map(client => (
            <div key={client.id} className="glass-card" style={{ padding: 16, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <span style={{ fontSize: 14, fontWeight: 500, color: '#F0EBE0' }}>{client.nome}</span>
                    <span style={{
                      background: 'rgba(201,168,76,0.1)', color: '#C9A84C', border: '1px solid rgba(201,168,76,0.2)',
                      borderRadius: 4, padding: '2px 8px', fontSize: 10, fontFamily: 'DM Mono, monospace',
                    }}>{client.total_copies} copies</span>
                  </div>
                  <p style={{ fontSize: 11, color: 'rgba(201,168,76,0.4)', fontFamily: 'DM Mono, monospace', margin: 0 }}>
                    {[client.nicho, client.produto].filter(Boolean).join(' · ')}
                  </p>
                  {client.persona_dor && (
                    <p style={{ fontSize: 11, color: 'rgba(240,235,220,0.25)', marginTop: 6, marginBottom: 0 }}>
                      Dor: {client.persona_dor.slice(0, 80)}{client.persona_dor.length > 80 ? '...' : ''}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => openEdit(client)} style={{
                    background: 'transparent', color: 'rgba(201,168,76,0.6)', border: '1px solid rgba(201,168,76,0.15)',
                    borderRadius: 6, padding: '5px 12px', fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                  }}>Editar</button>
                  <button onClick={() => handleDelete(client.id)} style={{
                    background: 'transparent', color: 'rgba(200,80,80,0.6)', border: '1px solid rgba(200,80,80,0.15)',
                    borderRadius: 6, padding: '5px 12px', fontSize: 11, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                  }}>Remover</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(6,6,10,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 400 }}>
          <div style={{ background: '#0F0F14', border: '1px solid rgba(201,168,76,0.15)', borderRadius: 12, padding: 24, width: '90%', maxWidth: 520, maxHeight: '85vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 600, color: '#F0EBE0', margin: 0 }}>{editingId ? 'Editar cliente' : 'Novo cliente'}</h2>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(240,235,220,0.4)', fontSize: 20, cursor: 'pointer' }}>×</button>
            </div>
            {FIELDS.map(field => (
              <div key={field.key}>
                <label style={labelStyle}>{field.label}</label>
                {field.multi ? (
                  <textarea
                    value={(editing[field.key] as string) ?? ''}
                    onChange={e => setEditing(prev => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    style={{ ...inputStyle, height: 64, resize: 'none' as const, lineHeight: 1.6 }}
                  />
                ) : (
                  <input
                    value={(editing[field.key] as string) ?? ''}
                    onChange={e => setEditing(prev => ({ ...prev, [field.key]: e.target.value }))}
                    placeholder={field.placeholder}
                    style={inputStyle}
                  />
                )}
              </div>
            ))}
            <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
              <button onClick={handleSave} disabled={saving} style={{
                background: '#C9A84C', color: '#06060A', border: 'none', borderRadius: 7,
                padding: '9px 18px', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }}>
                {saving ? 'Salvando...' : 'Salvar'}
              </button>
              <button onClick={() => setModalOpen(false)} style={{
                background: 'transparent', color: 'rgba(240,235,220,0.4)', border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 7, padding: '9px 18px', fontSize: 12, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
