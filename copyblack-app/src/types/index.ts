export interface Profile {
  id: string
  nome: string
  email: string
  created_at: string
}

export interface ClientProfile {
  id: string
  user_id: string
  nome: string
  nicho: string | null
  produto: string | null
  persona_descricao: string | null
  persona_dor: string | null
  persona_medo: string | null
  persona_tentativas: string | null
  diferencial: string | null
  tom_voz: string | null
  prova_social: string | null
  nivel_consciencia_padrao: number
  total_copies: number
  created_at: string
  updated_at: string
}

export interface Copy {
  id: string
  user_id: string
  client_id: string | null
  canal: Canal
  objetivo: Objetivo
  is_publi: boolean
  publi_marca: string | null
  publi_objetivo: string | null
  publi_restricoes: string | null
  situacao_especifica: string | null
  nivel_consciencia: number | null
  operacao_scamper: string | null
  tipo_historia: string | null
  big_idea: string | null
  gancho_a: string | null
  gancho_b: string | null
  copy_completa: string | null
  legenda: string | null
  score_geral: number | null
  score_gancho: number | null
  score_narrativa: number | null
  score_dor: number | null
  score_solucao: number | null
  score_cta: number | null
  diagnostico_texto: string | null
  gancho_salvo: boolean
  created_at: string
  updated_at: string
  client?: ClientProfile
}

export type Canal = 'reels' | 'stories' | 'anuncio' | 'email' | 'pagina' | 'publi'
export type Objetivo = 'vender' | 'gerar_lead' | 'aquecer' | 'reengajar'

export interface CopyBriefing {
  client_id?: string
  cliente_nome?: string
  cliente_nicho?: string
  produto?: string
  persona_descricao?: string
  persona_dor?: string
  persona_medo?: string
  persona_tentativas?: string
  diferencial?: string
  tom_voz?: string
  canal: Canal
  objetivo: Objetivo
  situacao_especifica: string
  is_publi?: boolean
  publi_marca?: string
  publi_objetivo?: string
  publi_restricoes?: string
  prova_social?: string
  mode?: 'diagnostico'
  copy_texto?: string
}

export interface GeneratedCopy {
  copy_id?: string
  nivel_consciencia: number
  operacao_scamper: string
  tipo_historia: string
  big_idea: string
  gancho_a: string
  gancho_b: string
  copy_completa: string
  legenda: string
  score_geral: number
  score_gancho: number
  score_narrativa: number
  score_dor: number
  score_solucao: number
  score_cta: number
  diagnostico_texto: string
}

export interface DiagnosticResult {
  score_gancho: number
  score_narrativa: number
  score_dor: number
  score_solucao: number
  score_cta: number
  score_geral: number
  pontos_fracos: Array<{ elemento: string; diagnostico: string }>
  nivel_consciencia_detectado: number
  canal_detectado: string
}

export type AutoSaveStatus = 'idle' | 'saving' | 'saved'

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error'
}
