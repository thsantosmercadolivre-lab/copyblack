export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffHours < 1) return 'agora pouco'
  if (diffHours < 24) return `há ${diffHours}h`
  if (diffDays === 1) return 'ontem'
  if (diffDays < 7) return `há ${diffDays} dias`
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export function canalLabel(canal: string): string {
  const map: Record<string, string> = {
    reels: 'Reels',
    stories: 'Stories',
    anuncio: 'Anúncio',
    email: 'E-mail',
    pagina: 'Página',
    publi: 'Publi',
  }
  return map[canal] ?? canal
}

export function objetivoLabel(objetivo: string): string {
  const map: Record<string, string> = {
    vender: 'Vender',
    gerar_lead: 'Gerar lead',
    aquecer: 'Aquecer',
    reengajar: 'Reengajar',
  }
  return map[objetivo] ?? objetivo
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text)
}

export function scoreColor(score: number): string {
  if (score >= 8) return '#C9A84C'
  if (score >= 6) return '#A08828'
  return '#7A6020'
}
