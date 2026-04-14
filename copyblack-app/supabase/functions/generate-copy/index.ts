// supabase/functions/generate-copy/index.ts
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY')!
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SUPABASE_SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!

// ─── Cole o conteúdo de 02-copywriter-system.txt aqui ────────────────────────
const COPYWRITER_SYSTEM = `
COLE_AQUI_O_CONTEUDO_DE_02_copywriter_system
`.trim()

// ─── Cole o conteúdo de 03-humanizer-system.txt aqui ─────────────────────────
const HUMANIZER_SYSTEM = `
COLE_AQUI_O_CONTEUDO_DE_03_humanizer_system
`.trim()

async function callClaude(systemPrompt: string, userPrompt: string): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 2000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  })
  if (!res.ok) {
    const errBody = await res.text()
    throw new Error(`Claude API error ${res.status}: ${errBody}`)
  }
  const data = await res.json()
  const text = data.content?.[0]?.text ?? ''
  return text.replace(/```json\n?|```/g, '').trim()
}

function parseJsonSafe(raw: string): Record<string, unknown> {
  try {
    return JSON.parse(raw)
  } catch {
    const match = raw.match(/\{[\s\S]*\}/)
    if (match) {
      try { return JSON.parse(match[0]) } catch { /* fall through */ }
    }
    throw new Error(`JSON inválido: ${raw.slice(0, 200)}`)
  }
}

function montarUserPrompt(briefing: Record<string, unknown>): string {
  const isPubli = briefing.is_publi === true
  if (briefing.mode === 'diagnostico') {
    return `MODO: DIAGNÓSTICO\n\nCopy para analisar:\n"""\n${briefing.copy_texto}\n"""\n\nRetorne o JSON de diagnóstico.`
  }
  return `
GERAR COPY

Cliente: ${briefing.cliente_nome ?? 'Não informado'}
Nicho: ${briefing.cliente_nicho ?? 'Não informado'}
Produto/Serviço: ${briefing.produto ?? 'Não informado'}

Persona:
- Quem compra: ${briefing.persona_descricao ?? 'Não informado'}
- Dor principal: ${briefing.persona_dor ?? 'Não informado'}
- Maior medo: ${briefing.persona_medo ?? 'Não informado'}
- O que já tentou: ${briefing.persona_tentativas ?? 'Não informado'}

Diferencial: ${briefing.diferencial ?? 'Não informado'}
Tom de voz: ${briefing.tom_voz ?? 'Direto e humano'}
${briefing.prova_social ? `Prova social: ${briefing.prova_social}` : ''}

Canal: ${briefing.canal}
Objetivo do copy: ${briefing.objetivo}
Situação específica: ${briefing.situacao_especifica}
${isPubli ? `\nMODO PUBLI:\n- Marca parceira: ${briefing.publi_marca ?? ''}\n- Objetivo: ${briefing.publi_objetivo ?? ''}\n- Restrições: ${briefing.publi_restricoes ?? 'Nenhuma'}` : ''}

Gere o copy e retorne o JSON conforme especificado.
`.trim()
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) throw new Error('Unauthorized')

    const { data: { user }, error: authError } = await createClient(
      SUPABASE_URL, SUPABASE_ANON_KEY,
      { global: { headers: { Authorization: authHeader } } }
    ).auth.getUser()

    if (authError || !user) throw new Error('Unauthorized')

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    const briefing = await req.json()
    const isDiagnostico = briefing.mode === 'diagnostico'

    let clienteData: Record<string, unknown> = {}
    if (briefing.client_id) {
      const { data: client } = await supabase
        .from('client_profiles').select('*')
        .eq('id', briefing.client_id).eq('user_id', user.id).single()
      if (client) clienteData = client
    }

    const fullBriefing = { ...clienteData, ...briefing }
    const userPrompt = montarUserPrompt(fullBriefing)

    const rawCopy = await callClaude(COPYWRITER_SYSTEM, userPrompt)
    const copyJson = parseJsonSafe(rawCopy)

    const humanizedRaw = await callClaude(
      HUMANIZER_SYSTEM,
      `Aplique a revisão humana:\n${JSON.stringify(copyJson, null, 2)}`
    )
    const humanizedJson = parseJsonSafe(humanizedRaw)
    const finalCopy = { ...copyJson, ...humanizedJson }

    if (!isDiagnostico) {
      const { data: savedCopy, error: insertError } = await supabase
        .from('copies').insert({
          user_id: user.id,
          client_id: briefing.client_id ?? null,
          canal: briefing.canal,
          objetivo: briefing.objetivo,
          is_publi: briefing.is_publi ?? false,
          publi_marca: briefing.publi_marca ?? null,
          publi_objetivo: briefing.publi_objetivo ?? null,
          publi_restricoes: briefing.publi_restricoes ?? null,
          situacao_especifica: briefing.situacao_especifica,
          nivel_consciencia: finalCopy.nivel_consciencia,
          operacao_scamper: finalCopy.operacao_scamper,
          tipo_historia: finalCopy.tipo_historia,
          big_idea: finalCopy.big_idea,
          gancho_a: finalCopy.gancho_a,
          gancho_b: finalCopy.gancho_b,
          copy_completa: finalCopy.copy_completa,
          legenda: finalCopy.legenda,
          score_geral: finalCopy.score_geral,
          score_gancho: finalCopy.score_gancho,
          score_narrativa: finalCopy.score_narrativa,
          score_dor: finalCopy.score_dor,
          score_solucao: finalCopy.score_solucao,
          score_cta: finalCopy.score_cta,
          diagnostico_texto: finalCopy.diagnostico_texto,
        }).select().single()

      if (insertError) throw new Error(`Erro ao salvar: ${insertError.message}`)
      if (briefing.client_id) {
        await supabase.rpc('increment_client_copies', { client_id: briefing.client_id })
      }
      finalCopy.copy_id = savedCopy?.id
    }

    return new Response(JSON.stringify(finalCopy), {
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro desconhecido'
    return new Response(JSON.stringify({ error: message }), {
      status: message === 'Unauthorized' ? 401 : 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    })
  }
})
