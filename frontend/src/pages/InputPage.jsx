import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const SYMPTOM_OPTIONS = [
  'fatigue', 'cramps', 'bloating', 'mood swings', 'headache',
  'brain fog', 'anxiety', 'low energy', 'insomnia', 'acne',
  'back pain', 'cravings', 'irritability', 'tender breasts'
]

const GENRE_OPTIONS = [
  { value: 'anime/fantasy', label: '⚔️ Anime / Fantasy' },
  { value: 'sci-fi', label: '🚀 Sci-Fi' },
  { value: 'mythology', label: '🏛️ Mythology' },
  { value: 'dark fantasy', label: '🌑 Dark Fantasy' },
  { value: 'magical girl', label: '✨ Magical Girl' },
]

export default function InputPage({ setResult, setLoading, setPage, loading }) {
  const { user, token } = useAuth()
  const [form, setForm] = useState({
    user_id: user?.user_id || 'default',
    day: 1,
    cycle_length: 28,
    symptoms: [],
    genre: 'anime/fantasy',
    cycle_history: '',
  })
  const [error, setError] = useState('')

  const toggleSymptom = (s) => {
    setForm(f => ({
      ...f,
      symptoms: f.symptoms.includes(s)
        ? f.symptoms.filter(x => x !== s)
        : [...f.symptoms, s]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = {
        ...form,
        day: parseInt(form.day),
        cycle_length: parseInt(form.cycle_length),
        cycle_history: form.cycle_history
          ? form.cycle_history.split(',').map(n => parseInt(n.trim())).filter(Boolean)
          : [],
      }
      const res = await fetch('/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      setResult(data)
      setPage('dashboard')
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: 40 }}>
        <h1 style={{ fontFamily: 'Cinzel, serif', fontSize: 28, color: 'var(--accent)', marginBottom: 8 }}>
          Your Inner Rhythm
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 15 }}>
          Tell us about your cycle and we'll craft your story
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Cycle Info */}
        <Card title="🌙 Cycle Info">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Field label="Current Cycle Day">
              <input type="number" min={1} max={60} value={form.day}
                onChange={e => setForm(f => ({ ...f, day: e.target.value }))}
                style={inputStyle} required />
            </Field>
            <Field label="Cycle Length (days)">
              <input type="number" min={18} max={60} value={form.cycle_length}
                onChange={e => setForm(f => ({ ...f, cycle_length: e.target.value }))}
                style={inputStyle} required />
            </Field>
          </div>
          <Field label="Past Cycle Lengths (comma separated, optional)" style={{ marginTop: 16 }}>
            <input type="text" placeholder="e.g. 28, 30, 27, 32"
              value={form.cycle_history}
              onChange={e => setForm(f => ({ ...f, cycle_history: e.target.value }))}
              style={inputStyle} />
          </Field>
        </Card>

        {/* Symptoms */}
        <Card title="💫 How are you feeling?">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SYMPTOM_OPTIONS.map(s => (
              <button type="button" key={s} onClick={() => toggleSymptom(s)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 20,
                  fontSize: 13,
                  border: form.symptoms.includes(s)
                    ? '1px solid var(--accent)'
                    : '1px solid var(--border)',
                  background: form.symptoms.includes(s)
                    ? 'rgba(167,139,250,0.2)'
                    : 'var(--surface2)',
                  color: form.symptoms.includes(s) ? 'var(--accent)' : 'var(--muted)',
                  transition: 'all 0.2s',
                }}>
                {s}
              </button>
            ))}
          </div>
        </Card>

        {/* Character Genre */}
        <Card title="🎭 Choose Your Character Style">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {GENRE_OPTIONS.map(g => (
              <button type="button" key={g.value} onClick={() => setForm(f => ({ ...f, genre: g.value }))}
                style={{
                  padding: '8px 16px',
                  borderRadius: 10,
                  fontSize: 13,
                  border: form.genre === g.value
                    ? '1px solid var(--accent2)'
                    : '1px solid var(--border)',
                  background: form.genre === g.value
                    ? 'rgba(244,114,182,0.15)'
                    : 'var(--surface2)',
                  color: form.genre === g.value ? 'var(--accent2)' : 'var(--muted)',
                  transition: 'all 0.2s',
                }}>
                {g.label}
              </button>
            ))}
          </div>
        </Card>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '12px 16px', color: '#f87171', fontSize: 14 }}>
            {error}
          </div>
        )}

        <button type="submit" disabled={loading} style={{
          background: loading ? '#3a3a55' : 'linear-gradient(135deg, #7c3aed, #a78bfa)',
          color: '#fff',
          border: 'none',
          borderRadius: 14,
          padding: '16px',
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: 0.5,
          transition: 'all 0.3s',
          boxShadow: loading ? 'none' : '0 0 30px rgba(167,139,250,0.3)',
        }}>
          {loading ? '✨ Generating your story...' : '🌙 Reveal My Inner Rhythm'}
        </button>
      </form>
    </div>
  )
}

function Card({ title, children }) {
  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 16,
      padding: '20px 24px',
    }}>
      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>
        {title}
      </p>
      {children}
    </div>
  )
}

function Field({ label, children, style }) {
  return (
    <div style={style}>
      <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%',
  background: 'var(--surface2)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  padding: '10px 14px',
  color: 'var(--text)',
  fontSize: 14,
  outline: 'none',
}
