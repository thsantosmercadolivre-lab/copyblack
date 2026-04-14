import { useEffect, useState } from 'react'

const PHASES = [
  'Analisando briefing...',
  'Gerando copy com o Método Centenário...',
  'Aplicando revisão humana...',
]

export function LoadingOverlay({ visible }: { visible: boolean }) {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!visible) { setPhase(0); return }
    const t1 = setTimeout(() => setPhase(1), 2000)
    const t2 = setTimeout(() => setPhase(2), 6000)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [visible])

  if (!visible) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(6,6,10,0.85)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      zIndex: 500,
    }}>
      <div style={{ display: 'flex', gap: 6, marginBottom: 20 }}>
        <div className="loading-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: '#C9A84C' }} />
        <div className="loading-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: '#C9A84C' }} />
        <div className="loading-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: '#C9A84C' }} />
      </div>
      <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 12, color: 'rgba(201,168,76,0.7)', letterSpacing: '0.06em' }}>
        {PHASES[phase]}
      </p>
    </div>
  )
}
