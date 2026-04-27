import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

const iStyle = {
  width: '100%',
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  padding: '10px 14px',
  color: 'var(--text)',
  fontSize: 14,
  outline: 'none',
}

const TOOLS = [
  {
    id: 'detect_phase',
    icon: '🌙',
    title: 'What phase am I in?',
    desc: 'Find out your current cycle phase — Menstrual, Follicular, Ovulation, or Luteal.',
    color: '#8b5cf6',
    fields: [
      { key: 'day',          label: 'Cycle day today',      type: 'number', placeholder: '10', min: 1,  max: 60 },
      { key: 'cycle_length', label: 'Usual cycle length',   type: 'number', placeholder: '28', min: 18, max: 60, def: '28' },
    ],
  },
  {
    id: 'predict_energy',
    icon: '⚡',
    title: 'What is my energy today?',
    desc: 'Get your predicted energy level, focus, and mood based on your cycle phase.',
    color: '#f59e0b',
    fields: [
      { key: 'phase', label: 'Your current phase', type: 'select', options: ['Menstrual', 'Follicular', 'Ovulation', 'Luteal'] },
    ],
  },
  {
    id: 'map_symptoms',
    icon: '💫',
    title: 'What do my symptoms mean?',
    desc: 'Enter what you are feeling and get them categorised into physical, emotional, and energy signals.',
    color: '#ec4899',
    fields: [
      {
        key: 'symptoms', label: 'Your symptoms', type: 'tags',
        placeholder: 'Type and press Enter',
        suggestions: ['fatigue', 'cramps', 'bloating', 'mood swings', 'headache', 'brain fog', 'anxiety', 'low energy', 'insomnia', 'acne', 'back pain', 'cravings', 'irritability'],
      },
    ],
  },
  {
    id: 'analyze_pcos',
    icon: '🔍',
    title: 'Do I have irregular patterns?',
    desc: 'Check if your cycle history shows irregular patterns. Not a diagnosis — just awareness.',
    color: '#fb923c',
    fields: [
      {
        key: 'cycle_history',
        label: 'Enter your past cycle lengths separated by commas',
        type: 'csv_numbers',
        placeholder: 'e.g. 28, 30, 27, 35, 29, 31, 28, 32, 26, 30, 28, 33',
        hint: 'Enter at least 2 numbers. Each number = how many days one cycle lasted.',
      },
    ],
  },
  {
    id: 'get_performance_plan',
    icon: '📋',
    title: 'What should I focus on today?',
    desc: 'Get a personalised daily plan — tasks to do, things to avoid, and a motivational tip.',
    color: '#4ade80',
    fields: [
      { key: 'energy_level', label: 'Your energy right now', type: 'select', options: ['Peak', 'Rising', 'Medium', 'Low'] },
      { key: 'phase', label: 'Your phase (optional)', type: 'select', options: ['', 'Menstrual', 'Follicular', 'Ovulation', 'Luteal'] },
    ],
  },
  {
    id: 'generate_character',
    icon: '🎭',
    title: 'Create my character',
    desc: 'Generate a unique fictional character that represents your inner self.',
    color: '#f472b6',
    fields: [
      { key: 'genre', label: 'Character style', type: 'select', options: ['anime/fantasy', 'sci-fi', 'mythology', 'dark fantasy', 'magical girl'] },
    ],
  },
  {
    id: 'generate_story',
    icon: '📖',
    title: "Tell me today's story",
    desc: 'Get a short cinematic story about your character and how she is doing today.',
    color: '#a78bfa',
    fields: [
      { key: 'phase',        label: 'Current phase',  type: 'select', options: ['Menstrual', 'Follicular', 'Ovulation', 'Luteal'] },
      { key: 'energy_level', label: 'Energy level',   type: 'select', options: ['Peak', 'Rising', 'Medium', 'Low'] },
      { key: 'char_name',    label: 'Character name', type: 'text',   placeholder: 'e.g. Aira' },
    ],
  },
]

// ── Tag input ─────────────────────────────────────────────────────────────────
function TagInput({ value, onChange, placeholder, suggestions, numeric }) {
  const [inp, setInp] = useState('')

  const add = (raw) => {
    const v = numeric ? parseInt(raw, 10) : raw.trim()
    if (!v && v !== 0) return
    if (numeric && isNaN(v)) return
    if (!value.includes(v)) onChange([...value, v])
    setInp('')
  }

  return (
    <div>
      {value.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          {value.map((v, i) => (
            <span key={i} style={{ background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)', borderRadius: 20, padding: '3px 10px', fontSize: 13, color: '#a78bfa', display: 'flex', alignItems: 'center', gap: 6 }}>
              {v}
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))}
                style={{ background: 'none', border: 'none', color: '#a78bfa', cursor: 'pointer', fontSize: 15, lineHeight: 1, padding: 0 }}>
                x
              </button>
            </span>
          ))}
        </div>
      )}
      <input
        value={inp}
        onChange={e => setInp(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(inp) } }}
        placeholder={placeholder}
        style={iStyle}
      />
      {suggestions && suggestions.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
          {suggestions.filter(s => !value.includes(s)).slice(0, 9).map(s => (
            <button key={s} type="button" onClick={() => add(s)}
              style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 20, padding: '3px 10px', fontSize: 12, color: 'var(--muted)', cursor: 'pointer' }}>
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Result display ────────────────────────────────────────────────────────────
function Result({ toolId, data }) {
  if (!data) return null

  if (toolId === 'detect_phase') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 36 }}>{data.icon || '🌙'}</span>
          <div>
            <p style={{ fontSize: 20, fontWeight: 700, color: '#a78bfa', fontFamily: 'Cinzel, serif' }}>{data.phase}</p>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>{data.tagline}</p>
          </div>
        </div>
        {data.description ? <p style={{ fontSize: 14, color: 'var(--muted)', fontStyle: 'italic', lineHeight: 1.6 }}>{data.description}</p> : null}
        {data.days ? <p style={{ fontSize: 12, color: 'var(--muted)' }}>Typical days: {data.days}</p> : null}
      </div>
    )
  }

  if (toolId === 'predict_energy') {
    const lc = data.level >= 80 ? '#f59e0b' : data.level >= 50 ? '#a78bfa' : '#3b82f6'
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Chip label={'Energy: ' + data.energy} color="#a78bfa" />
          <Chip label={'Focus: ' + data.focus}   color="#f472b6" />
          <Chip label={'Mood: ' + data.mood}     color="#fb923c" />
        </div>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>Energy Level</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: lc }}>{data.level}%</span>
          </div>
          <div style={{ height: 8, background: 'var(--surface2)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: data.level + '%', background: 'linear-gradient(90deg,' + lc + '88,' + lc + ')', borderRadius: 4 }} />
          </div>
        </div>
        {data.description ? <p style={{ fontSize: 14, color: 'var(--muted)', fontStyle: 'italic', lineHeight: 1.6 }}>{data.description}</p> : null}
      </div>
    )
  }

  if (toolId === 'map_symptoms') {
    const cats = [
      { key: 'physical',       label: 'Physical',  color: '#f87171', icon: '🫀' },
      { key: 'emotional',      label: 'Emotional', color: '#fb923c', icon: '💭' },
      { key: 'energy_related', label: 'Energy',    color: '#a78bfa', icon: '⚡' },
    ]
    const hasAny = cats.some(c => Array.isArray(data[c.key]) && data[c.key].length > 0)
    if (!hasAny) return <p style={{ fontSize: 14, color: 'var(--muted)' }}>No symptoms categorised.</p>
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {cats.map(c => {
          const items = Array.isArray(data[c.key]) ? data[c.key] : []
          if (items.length === 0) return null
          return (
            <div key={c.key}>
              <p style={{ fontSize: 12, color: c.color, fontWeight: 600, marginBottom: 6 }}>{c.icon} {c.label}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {items.map((s, i) => <Chip key={i} label={s} color={c.color} />)}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  if (toolId === 'analyze_pcos') {
    const col = data.irregular ? '#fb923c' : '#4ade80'
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: col, flexShrink: 0 }} />
          <p style={{ fontSize: 15, fontWeight: 700, color: col }}>{data.status}</p>
        </div>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 }}>{data.message}</p>
        {data.insight ? (
          <div style={{ padding: '10px 14px', background: 'rgba(167,139,250,0.06)', border: '1px solid rgba(167,139,250,0.15)', borderRadius: 10 }}>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>💡 {data.insight}</p>
          </div>
        ) : null}
        {data.average > 0 ? (
          <div style={{ display: 'flex', gap: 12 }}>
            <Box label="Avg cycle" value={data.average + ' days'} color={col} />
            <Box label="Variation"  value={data.spread + ' days'}  color={data.spread > 7 ? '#fb923c' : '#4ade80'} />
          </div>
        ) : null}
        <p style={{ fontSize: 11, color: '#3a3a55' }}>This is not a medical diagnosis.</p>
      </div>
    )
  }

  if (toolId === 'get_performance_plan') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {data.headline ? <p style={{ fontSize: 15, fontWeight: 600, color: '#4ade80', fontStyle: 'italic' }}>{data.emoji} {data.headline}</p> : null}
        <div>
          <p style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Do today</p>
          {(data.tasks || []).map((t, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 6 }}>
              <span style={{ color: '#4ade80', fontSize: 11, marginTop: 3 }}>✓</span>
              <span style={{ fontSize: 14, color: 'var(--text)' }}>{t}</span>
            </div>
          ))}
        </div>
        {data.avoid && data.avoid.length > 0 ? (
          <div>
            <p style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 }}>Avoid</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {data.avoid.map((a, i) => <Chip key={i} label={a} color="#f87171" />)}
            </div>
          </div>
        ) : null}
        {data.tip ? <p style={{ fontSize: 13, color: 'var(--muted)', borderTop: '1px solid var(--border)', paddingTop: 10 }}>💡 {data.tip}</p> : null}
      </div>
    )
  }

  if (toolId === 'generate_character') {
    const col = data.color || '#a78bfa'
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%,' + col + 'cc,' + col + '44)', border: '2px solid ' + col + '88', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
            {data.element === 'fire' ? '🔥' : data.element === 'water' ? '💧' : data.element === 'lightning' ? '⚡' : data.element === 'shadow' ? '🌑' : '✨'}
          </div>
          <div>
            <p style={{ fontSize: 18, fontWeight: 700, color: col, fontFamily: 'Cinzel, serif' }}>{data.name}</p>
            <p style={{ fontSize: 13, color: 'var(--muted)', fontStyle: 'italic' }}>{data.title}</p>
          </div>
        </div>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.6 }}>{data.personality}</p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {data.element ? <Chip label={data.element} color={col} /> : null}
          {data.energy_style ? <Chip label={data.energy_style} color={col} /> : null}
        </div>
      </div>
    )
  }

  if (toolId === 'generate_story') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {data.intro ? <p style={{ fontSize: 14, color: '#a78bfa', fontStyle: 'italic', lineHeight: 1.6 }}>{data.intro}</p> : null}
        {data.story ? <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.8 }}>{data.story}</p> : null}
        {data.suggestion ? (
          <div style={{ padding: '10px 14px', background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.2)', borderRadius: 10 }}>
            <p style={{ fontSize: 13, color: '#a78bfa' }}>💡 {data.suggestion}</p>
          </div>
        ) : null}
      </div>
    )
  }

  if (toolId === 'validate_output') {
    const txt = typeof data === 'string' ? data : JSON.stringify(data)
    return (
      <div style={{ padding: '12px 16px', background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.2)', borderRadius: 10 }}>
        <p style={{ fontSize: 12, color: '#34d399', marginBottom: 6, fontWeight: 600 }}>Validated Output</p>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.7 }}>{txt}</p>
      </div>
    )
  }

  return <pre style={{ fontSize: 12, color: 'var(--muted)', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{JSON.stringify(data, null, 2)}</pre>
}

// ── Single tool card ──────────────────────────────────────────────────────────
function ToolCard({ tool, token }) {
  const [open,    setOpen]    = useState(false)
  const [vals,    setVals]    = useState({})
  const [loading, setLoading] = useState(false)
  const [result,  setResult]  = useState(null)
  const [err,     setErr]     = useState('')

  const setV = (k, v) => setVals(p => ({ ...p, [k]: v }))

  const run = async () => {
    setErr('')
    setLoading(true)
    setResult(null)
    try {
      let args = {}
      if (tool.id === 'detect_phase') {
        args = { day: parseInt(vals.day || 1), cycle_length: parseInt(vals.cycle_length || 28) }
      } else if (tool.id === 'predict_energy') {
        args = { phase: vals.phase || 'Luteal' }
      } else if (tool.id === 'map_symptoms') {
        args = { symptoms: vals.symptoms || [] }
      } else if (tool.id === 'analyze_pcos') {
        // Parse comma-separated string like "28, 30, 27, 35" into [28, 30, 27, 35]
        const raw = vals.cycle_history || ''
        const parsed = String(raw)
          .split(',')
          .map(s => parseInt(s.trim(), 10))
          .filter(n => !isNaN(n) && n > 0)
        args = { cycle_history: parsed }
      } else if (tool.id === 'get_performance_plan') {
        args = { energy_level: vals.energy_level || 'Medium', phase: vals.phase || '' }
      } else if (tool.id === 'generate_character') {
        args = { genre: vals.genre || 'anime/fantasy' }
      } else if (tool.id === 'generate_story') {
        args = {
          character: { name: vals.char_name || 'Aira', title: 'The Warrior', personality: 'a calm warrior', phase_traits: {} },
          phase:     vals.phase || 'Luteal',
          energy:    { energy: vals.energy_level || 'Medium', focus: 'Moderate' },
          pcos:      { irregular: false },
        }
      } else if (tool.id === 'validate_output') {
        args = { story: vals.story || '' }
      }

      const res  = await fetch('/mcp/tools/call', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body:    JSON.stringify({ name: tool.id, arguments: args }),
      })
      const json = await res.json()
      if (json.error) throw new Error(json.error)
      setResult(json.result)
    } catch (e) {
      setErr(e.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const toggle = () => { setOpen(o => !o); setResult(null); setErr('') }

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid ' + (open ? tool.color + '44' : 'var(--border)'), borderRadius: 16, overflow: 'hidden', transition: 'border-color 0.2s' }}>

      {/* Header */}
      <button onClick={toggle} style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left' }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: tool.color + '18', border: '1px solid ' + tool.color + '33', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
          {tool.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>{tool.title}</p>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>{tool.desc}</p>
        </div>
        <span style={{ color: 'var(--muted)', fontSize: 20, flexShrink: 0, transform: open ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }}>›</span>
      </button>

      {/* Body */}
      {open && (
        <div style={{ padding: '0 20px 20px', borderTop: '1px solid ' + tool.color + '22' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 16 }}>
            {tool.fields.map(f => (
              <div key={f.key}>
                <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6, fontWeight: 500 }}>{f.label}</label>
                {f.type === 'number' && (
                  <input type="number" min={f.min} max={f.max} placeholder={f.placeholder} defaultValue={f.def}
                    onChange={e => setV(f.key, e.target.value)} style={iStyle} />
                )}
                {f.type === 'text' && (
                  <input type="text" placeholder={f.placeholder}
                    onChange={e => setV(f.key, e.target.value)} style={iStyle} />
                )}
                {f.type === 'textarea' && (
                  <>
                    <textarea placeholder={f.placeholder} rows={4}
                      onChange={e => setV(f.key, e.target.value)} style={{ ...iStyle, resize: 'vertical' }} />
                    {f.hint && <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6, lineHeight: 1.5 }}>💡 {f.hint}</p>}
                  </>
                )}
                {f.type === 'csv_numbers' && (
                  <>
                    <input type="text" placeholder={f.placeholder}
                      onChange={e => setV(f.key, e.target.value)} style={iStyle} />
                    {f.hint && <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6, lineHeight: 1.5 }}>💡 {f.hint}</p>}
                    {vals[f.key] && (() => {
                      const nums = String(vals[f.key]).split(',').map(s => parseInt(s.trim(), 10)).filter(n => !isNaN(n) && n > 0)
                      return nums.length > 0 ? (
                        <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4, alignItems: 'center' }}>
                          <span style={{ fontSize: 11, color: 'var(--muted)' }}>Detected {nums.length} cycles:</span>
                          {nums.map((n, i) => (
                            <span key={i} style={{ background: 'rgba(251,146,60,0.15)', border: '1px solid rgba(251,146,60,0.3)', borderRadius: 10, padding: '2px 8px', fontSize: 12, color: '#fb923c' }}>{n}</span>
                          ))}
                        </div>
                      ) : null
                    })()}
                  </>
                )}
                {f.type === 'select' && (
                  <select defaultValue={f.options[0]} onChange={e => setV(f.key, e.target.value)}
                    style={{ ...iStyle, cursor: 'pointer' }}>
                    {f.options.map(o => <option key={o} value={o}>{o || '— optional —'}</option>)}
                  </select>
                )}
                {f.type === 'tags' && (
                  <TagInput
                    value={vals[f.key] || []}
                    onChange={v => setV(f.key, v)}
                    placeholder={f.placeholder}
                    suggestions={f.suggestions}
                    numeric={f.numeric}
                  />
                )}
              </div>
            ))}
          </div>

          <button onClick={run} disabled={loading} style={{
            marginTop: 18, width: '100%',
            background: loading ? '#2a2a3a' : 'linear-gradient(135deg,' + tool.color + 'bb,' + tool.color + ')',
            color: '#fff', border: 'none', borderRadius: 10, padding: '12px',
            fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
          }}>
            {loading ? 'Running...' : 'Run'}
          </button>

          {err && (
            <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 10 }}>
              <p style={{ fontSize: 13, color: '#f87171' }}>{err}</p>
            </div>
          )}

          {result && (
            <div style={{ marginTop: 16, padding: 16, background: 'var(--surface2)', border: '1px solid ' + tool.color + '22', borderRadius: 12 }}>
              <p style={{ fontSize: 11, color: tool.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
                {tool.icon} Result
              </p>
              <Result toolId={tool.id} data={result} />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ToolsPage() {
  const { token } = useAuth()
  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 24, color: 'var(--accent)', marginBottom: 6 }}>
          Tools
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 14 }}>
          Run any single tool on its own — no need to log a full cycle entry.
        </p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {TOOLS.map(t => <ToolCard key={t.id} tool={t} token={token} />)}
      </div>
    </div>
  )
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function Chip({ label, color }) {
  return (
    <span style={{ background: color + '18', border: '1px solid ' + color + '33', color, borderRadius: 20, padding: '3px 10px', fontSize: 12 }}>
      {label}
    </span>
  )
}

function Box({ label, value, color }) {
  return (
    <div style={{ background: 'var(--surface)', borderRadius: 10, padding: '10px 14px', flex: 1 }}>
      <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 3 }}>{label}</p>
      <p style={{ fontSize: 16, fontWeight: 700, color }}>{value}</p>
    </div>
  )
}
