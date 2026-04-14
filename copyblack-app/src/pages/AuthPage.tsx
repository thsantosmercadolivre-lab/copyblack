import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'

export function AuthPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    setError('')
    setLoading(true)
    const { error: err } = mode === 'login'
      ? await signIn(email, password)
      : await signUp(email, password, nome)
    if (err) setError(err.message)
    setLoading(false)
  }

  const inputStyle = {
    background: 'rgba(201,168,76,0.04)', border: '1px solid rgba(201,168,76,0.12)',
    borderRadius: 7, padding: '10px 14px', color: '#F0EBE0', fontSize: 13,
    fontFamily: 'Inter, sans-serif', width: '100%', outline: 'none',
    marginBottom: 10,
  }

  return (
    <div style={{
      minHeight: '100vh', background: '#06060A',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ width: 360 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 22, fontWeight: 600, color: '#C9A84C', marginBottom: 4 }}>CopyBlack</div>
          <div style={{ fontSize: 10, color: 'rgba(201,168,76,0.4)', fontFamily: 'DM Mono, monospace', letterSpacing: '0.1em' }}>
            MÉTODO CENTENÁRIO
          </div>
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {(['login', 'register'] as const).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  flex: 1, padding: '7px', borderRadius: 6, border: 'none', cursor: 'pointer',
                  background: mode === m ? '#C9A84C' : 'transparent',
                  color: mode === m ? '#06060A' : 'rgba(240,235,220,0.4)',
                  fontSize: 12, fontWeight: 500, fontFamily: 'Inter, sans-serif',
                }}
              >
                {m === 'login' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>

          {mode === 'register' && (
            <input
              style={inputStyle} placeholder="Seu nome"
              value={nome} onChange={e => setNome(e.target.value)}
            />
          )}
          <input
            style={inputStyle} placeholder="E-mail" type="email"
            value={email} onChange={e => setEmail(e.target.value)}
          />
          <input
            style={{ ...inputStyle, marginBottom: error ? 8 : 16 }} placeholder="Senha" type="password"
            value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />

          {error && (
            <p style={{ fontSize: 11, color: '#FF6B6B', marginBottom: 12, fontFamily: 'DM Mono, monospace' }}>{error}</p>
          )}

          <button
            onClick={handleSubmit} disabled={loading}
            style={{
              width: '100%', background: '#C9A84C', color: '#06060A', border: 'none',
              borderRadius: 7, padding: '10px', fontSize: 13, fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'Inter, sans-serif',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? '...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </div>
      </div>
    </div>
  )
}
