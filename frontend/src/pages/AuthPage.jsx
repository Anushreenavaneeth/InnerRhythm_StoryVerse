import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function AuthPage() {
  const { saveAuth } = useAuth()
  const [mode, setMode]       = useState('login')
  const [form, setForm]       = useState({ username: '', email: '', password: '' })
  const [staySignedIn, setStay] = useState(true)
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const url  = mode === 'login' ? '/auth/login' : '/auth/signup'
      const body = mode === 'login'
        ? { email: form.email, password: form.password }
        : { username: form.username, email: form.email, password: form.password }

      const res  = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Something went wrong')
      saveAuth(data.token, data.user, staySignedIn)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center',
      justifyContent:'center', padding:24,
      background:'radial-gradient(ellipse at 50% 0%, rgba(124,58,237,0.15) 0%, var(--bg) 60%)',
    }}>
      {/* Bg orbs */}
      <Orb style={{ top:'8%', left:'12%', width:320, height:320, color:'rgba(167,139,250,0.07)' }} />
      <Orb style={{ bottom:'10%', right:'8%', width:260, height:260, color:'rgba(244,114,182,0.07)' }} />
      <Orb style={{ top:'50%', left:'50%', width:500, height:500, color:'rgba(124,58,237,0.04)', transform:'translate(-50%,-50%)' }} />

      <div style={{ width:'100%', maxWidth:420, position:'relative', zIndex:1 }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <div style={{ fontSize:52, marginBottom:10, filter:'drop-shadow(0 0 20px rgba(167,139,250,0.5))' }}>🌙</div>
          <h1 style={{ fontFamily:'Cinzel, serif', fontSize:28, color:'var(--accent)', marginBottom:6, letterSpacing:1 }}>
            Inner Rhythm
          </h1>
          <p style={{ color:'var(--muted)', fontSize:14 }}>Your cycle · Your story · Your power</p>
        </div>

        {/* Card */}
        <div style={{
          background:'var(--surface)',
          border:'1px solid var(--border)',
          borderRadius:24, padding:'32px',
          boxShadow:'0 0 80px rgba(167,139,250,0.06)',
        }}>
          {/* Mode toggle */}
          <div style={{ display:'flex', background:'var(--surface2)', borderRadius:12, padding:4, marginBottom:28 }}>
            {['login','signup'].map(m => (
              <button key={m} onClick={() => { setMode(m); setError('') }} style={{
                flex:1, padding:'9px', borderRadius:9, border:'none',
                background: mode===m ? 'var(--surface)' : 'transparent',
                color: mode===m ? 'var(--text)' : 'var(--muted)',
                fontWeight: mode===m ? 600 : 400, fontSize:14,
                boxShadow: mode===m ? '0 1px 4px rgba(0,0,0,0.3)' : 'none',
                transition:'all 0.2s', cursor:'pointer',
              }}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {mode === 'signup' && (
              <Field label="Username">
                <input value={form.username} onChange={e => set('username', e.target.value)}
                  placeholder="your_name" required style={inputStyle} />
              </Field>
            )}
            <Field label="Email">
              <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                placeholder="you@example.com" required style={inputStyle} />
            </Field>
            <Field label="Password">
              <input type="password" value={form.password} onChange={e => set('password', e.target.value)}
                placeholder="••••••••" required minLength={6} style={inputStyle} />
            </Field>

            {/* Stay signed in */}
            <label style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer', userSelect:'none', marginTop:2 }}>
              <div onClick={() => setStay(s => !s)} style={{
                width:18, height:18, borderRadius:5, flexShrink:0,
                border: staySignedIn ? '2px solid var(--accent)' : '2px solid var(--border)',
                background: staySignedIn ? 'var(--accent)' : 'transparent',
                display:'flex', alignItems:'center', justifyContent:'center',
                transition:'all 0.2s',
              }}>
                {staySignedIn && <span style={{ color:'#fff', fontSize:11, fontWeight:700, lineHeight:1 }}>✓</span>}
              </div>
              <span style={{ fontSize:13, color:'var(--muted)' }}>Stay signed in</span>
            </label>

            {error && (
              <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)',
                borderRadius:10, padding:'10px 14px', color:'#f87171', fontSize:13 }}>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              marginTop:6,
              background: loading ? '#2a2a3a' : 'linear-gradient(135deg, #7c3aed, #a78bfa)',
              color:'#fff', border:'none', borderRadius:12, padding:'14px',
              fontSize:15, fontWeight:700,
              boxShadow: loading ? 'none' : '0 0 28px rgba(167,139,250,0.35)',
              transition:'all 0.3s', cursor: loading ? 'not-allowed' : 'pointer',
            }}>
              {loading ? '✨ Please wait...' : mode === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--muted)' }}>
            {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setMode(mode==='login'?'signup':'login'); setError('') }}
              style={{ background:'none', border:'none', color:'var(--accent)', fontWeight:600, cursor:'pointer', fontSize:13 }}>
              {mode === 'login' ? 'Sign up free' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

function Orb({ style }) {
  const { color, ...rest } = style
  return (
    <div style={{
      position:'fixed', borderRadius:'50%', pointerEvents:'none',
      background:`radial-gradient(circle, ${color}, transparent 70%)`,
      ...rest,
    }} />
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ display:'block', fontSize:12, color:'var(--muted)', marginBottom:6, fontWeight:500 }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle = {
  width:'100%', background:'var(--surface2)', border:'1px solid var(--border)',
  borderRadius:10, padding:'11px 14px', color:'var(--text)', fontSize:14, outline:'none',
}
