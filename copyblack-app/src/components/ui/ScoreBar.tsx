interface ScoreBarProps {
  label: string
  score: number
}

export function ScoreBar({ label, score }: ScoreBarProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
      <span style={{ fontSize: 11, color: 'rgba(240,235,220,0.4)', width: 68, flexShrink: 0 }}>{label}</span>
      <div style={{ flex: 1, height: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
        <div className="score-bar" style={{ width: `${score * 10}%` }} />
      </div>
      <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, color: '#C9A84C', width: 28, textAlign: 'right' }}>
        {score.toFixed(1)}
      </span>
    </div>
  )
}
