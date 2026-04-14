import { supabase } from './supabase'
import { CopyBriefing, GeneratedCopy, DiagnosticResult, ClientProfile, Copy } from '@/types'

export async function generateCopy(briefing: CopyBriefing): Promise<GeneratedCopy> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) throw new Error('Não autenticado')

  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-copy`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: JSON.stringify(briefing),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Erro desconhecido' }))
    throw new Error(err.error ?? 'Erro ao gerar copy')
  }

  return res.json()
}

export async function diagnoseCopy(copyTexto: string): Promise<DiagnosticResult> {
  return generateCopy({ canal: 'reels', objetivo: 'vender', situacao_especifica: '', mode: 'diagnostico', copy_texto: copyTexto }) as Promise<DiagnosticResult>
}

export async function getClients(): Promise<ClientProfile[]> {
  const { data, error } = await supabase
    .from('client_profiles')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function createClient(client: Partial<ClientProfile>): Promise<ClientProfile> {
  const { data, error } = await supabase
    .from('client_profiles')
    .insert(client)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateClient(id: string, client: Partial<ClientProfile>): Promise<ClientProfile> {
  const { data, error } = await supabase
    .from('client_profiles')
    .update({ ...client, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteClient(id: string): Promise<void> {
  const { error } = await supabase.from('client_profiles').delete().eq('id', id)
  if (error) throw error
}

export async function getCopies(filters?: { canal?: string; gancho_salvo?: boolean; client_id?: string }): Promise<Copy[]> {
  let query = supabase
    .from('copies')
    .select('*, client:client_profiles(nome, nicho)')
    .order('created_at', { ascending: false })

  if (filters?.canal) query = query.eq('canal', filters.canal)
  if (filters?.gancho_salvo) query = query.eq('gancho_salvo', true)
  if (filters?.client_id) query = query.eq('client_id', filters.client_id)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function getCopyById(id: string): Promise<Copy | null> {
  const { data, error } = await supabase
    .from('copies')
    .select('*, client:client_profiles(nome, nicho)')
    .eq('id', id)
    .single()
  if (error) return null
  return data
}

export async function saveGancho(copyId: string): Promise<void> {
  const { error } = await supabase
    .from('copies')
    .update({ gancho_salvo: true })
    .eq('id', copyId)
  if (error) throw error
}

export async function getDashboardStats(): Promise<{ totalCopies: number; activeClients: number; avgScore: number }> {
  const [copiesRes, clientsRes] = await Promise.all([
    supabase.from('copies').select('score_geral'),
    supabase.from('client_profiles').select('id').gt('total_copies', 0),
  ])

  const copies = copiesRes.data ?? []
  const scores = copies.map(c => c.score_geral).filter(Boolean) as number[]
  const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0

  return {
    totalCopies: copies.length,
    activeClients: clientsRes.data?.length ?? 0,
    avgScore: Math.round(avgScore * 10) / 10,
  }
}
