# CopyBlack

Plataforma de geração de copies de alta conversão para copywriters e agências brasileiras. Construída com React + TypeScript + Supabase, baseada no Método Centenário de copywriting.

---

## Stack

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS
- **Backend:** Supabase (Auth, Database, Edge Functions, Realtime)
- **IA:** Claude claude-sonnet-4-6 via Anthropic API (2 chamadas por geração)
- **Deploy:** Lovable → GitHub → Supabase

---

## Funcionalidades

- Geração de copies por canal (Reels, Stories, Anúncio, E-mail, Página, Publi)
- Modo Publi com briefing específico para conteúdo patrocinado
- Perfis de clientes salvos com persona completa
- Nota de potencial por elemento (gancho, narrativa, dor, solução, CTA)
- Diagnóstico de copies existentes com reescrita via IA
- Histórico com ganchos salvos
- Auto-save com debounce + sincronização Realtime entre dispositivos

---

## Setup via Lovable (recomendado)

1. Importe este repositório no [Lovable](https://lovable.dev)
2. Conecte ao Supabase via integração nativa do Lovable
3. Execute o SQL em `supabase/migrations/001_initial.sql` no SQL Editor do Supabase
4. Adicione as variáveis de ambiente no Supabase:
   - `ANTHROPIC_API_KEY` → sua chave da API Anthropic
5. Antes do deploy da Edge Function, cole o conteúdo dos arquivos de system prompt:
   - `supabase/functions/generate-copy/prompts/copywriter-system.txt` → dentro da constante `COPYWRITER_SYSTEM` no `index.ts`
   - `supabase/functions/generate-copy/prompts/humanizer-system.txt` → dentro da constante `HUMANIZER_SYSTEM`
6. Deploy da Edge Function: `supabase functions deploy generate-copy`

---

## Setup local

```bash
# Instalar dependências
npm install

# Copiar variáveis de ambiente
cp .env.example .env
# Preencher VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY

# Rodar em dev
npm run dev
```

---

## Estrutura do projeto

```
src/
  components/
    layout/       AppLayout + sidebar
    ui/           ScoreBar, LoadingOverlay, EmptyState, AutoSaveIndicator
  hooks/          useAuth, useToast, useAutoSave
  lib/            supabase.ts, api.ts, utils.ts
  pages/          Dashboard, NewCopy, Output, Clients, History, Diagnosis
  types/          index.ts (todos os tipos TypeScript)

supabase/
  functions/
    generate-copy/
      index.ts                  Edge Function principal
      prompts/
        copywriter-system.txt   System prompt Chamada 1 (Copywriter)
        humanizer-system.txt    System prompt Chamada 2 (Humanizer)
  migrations/
    001_initial.sql             Schema completo do banco
```

---

## Arquitetura de IA

Cada geração de copy executa 2 chamadas em sequência:

1. **Copywriter** — recebe o briefing e gera o copy completo com scores usando o Método Centenário + SCAMPER + StorySelling
2. **Humanizer** — recebe o output da Chamada 1 e elimina padrões de IA PT-BR, injeta personalidade e especificidade

O resultado é salvo automaticamente no banco após a Chamada 2.

---

## Variáveis de ambiente

| Variável | Onde usar | Descrição |
|---|---|---|
| `VITE_SUPABASE_URL` | Frontend (.env) | URL do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Frontend (.env) | Chave anon pública |
| `ANTHROPIC_API_KEY` | Edge Function (Supabase Secrets) | Chave da API Anthropic |
| `SUPABASE_URL` | Edge Function (automático) | Injetado pelo Supabase |
| `SUPABASE_ANON_KEY` | Edge Function (automático) | Injetado pelo Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Function (automático) | Injetado pelo Supabase |
