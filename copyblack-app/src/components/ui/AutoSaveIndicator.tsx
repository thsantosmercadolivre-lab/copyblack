import { AutoSaveStatus } from '@/types'

export function AutoSaveIndicator({ status }: { status: AutoSaveStatus }) {
  if (status === 'idle') return null
  return (
    <span style={{
      fontFamily: 'DM Mono, monospace', fontSize: 10,
      color: 'rgba(201,168,76,0.6)', letterSpacing: '0.06em',
    }}
      className={status === 'saved' ? 'autosave-saved' : ''}
    >
      {status === 'saving' ? '⟳ Salvando...' : '✓ Salvo'}
    </span>
  )
}
