interface EmptyStateProps {
  message: string
  ctaLabel?: string
  onCta?: () => void
}

export function EmptyState({ message, ctaLabel, onCta }: EmptyStateProps) {
  return (
    <div style={{ textAlign: 'center', padding: '48px 24px' }}>
      <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>◈</div>
      <p style={{ fontSize: 13, color: 'rgba(240,235,220,0.3)', marginBottom: 16 }}>{message}</p>
      {ctaLabel && onCta && (
        <button
          onClick={onCta}
          style={{
            background: '#C9A84C', color: '#06060A', border: 'none',
            borderRadius: 7, padding: '9px 18px', fontSize: 12,
            fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
          }}
        >
          {ctaLabel}
        </button>
      )}
    </div>
  )
}
