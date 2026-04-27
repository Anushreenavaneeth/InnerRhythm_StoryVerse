const PHASE_ORDER = ['Menstrual', 'Follicular', 'Ovulation', 'Luteal']
const PHASE_META = {
  Menstrual:  { color: '#ef4444', icon: '🌑', days: '1–5' },
  Follicular: { color: '#3b82f6', icon: '🌱', days: '6–13' },
  Ovulation:  { color: '#f59e0b', icon: '☀️', days: '14' },
  Luteal:     { color: '#8b5cf6', icon: '🌙', days: '15–28' },
}

export default function InsightsPage({ result }) {
  const { phase, energy, pcos, symptoms, plan } = result

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 24px' }}>
      <h2 style={{ fontFamily: 'Cinzel, serif', fontSize: 24, color: 'var(--accent)', marginBottom: 8 }}>
        📊 Cycle Insights
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 32 }}>
        A deeper look at your patterns and energy
      </p>

      {/* Cycle Timeline */}
      <div style={card}>
        <p style={cardLabel}>🗓️ Cycle Timeline</p>
        <div style={{ display: 'flex', gap: 0, borderRadius: 12, overflow: 'hidden', marginBottom: 16 }}>
          {PHASE_ORDER.map(p => {
            const meta = PHASE_META[p]
            const isActive = p === phase
            return (
              <div key={p} style={{
                flex: p === 'Ovulation' ? '0 0 60px' : 1,
                background: isActive ? `${meta.color}44` : `${meta.color}18`,
                borderTop: isActive ? `3px solid ${meta.color}` : '3px solid transparent',
                padding: '14px 10px',
                textAlign: 'center',
                transition: 'all 0.3s',
              }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{meta.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: isActive ? meta.color : 'var(--muted)' }}>{p}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>Day {meta.days}</div>
                {isActive && (
                  <div style={{ marginTop: 6, fontSize: 10, background: meta.color, color: '#fff', borderRadius: 10, padding: '2px 6px', display: 'inline-block' }}>
                    YOU ARE HERE
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Energy Breakdown */}
      <div style={{ ...card, marginTop: 16 }}>
        <p style={cardLabel}>⚡ Energy Breakdown</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <EnergyBar label="Overall Energy" value={energy.level} color="#a78bfa" />
          <EnergyBar label="Focus Level" value={focusToNum(energy.focus)} color="#f472b6" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
          <StatBox label="Energy" value={energy.energy} color="#a78bfa" />
          <StatBox label="Focus" value={energy.focus} color="#f472b6" />
        </div>
      </div>

      {/* PCOS Pattern */}
      <div style={{
        ...card,
        marginTop: 16,
        borderColor: pcos?.irregular ? 'rgba(251,146,60,0.3)' : 'rgba(74,222,128,0.2)',
      }}>
        <p style={cardLabel}>🔍 Pattern Analysis</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{
            width: 12, height: 12, borderRadius: '50%',
            background: pcos?.irregular ? '#fb923c' : '#4ade80',
            boxShadow: `0 0 8px ${pcos?.irregular ? '#fb923c' : '#4ade80'}`,
          }} />
          <span style={{ fontWeight: 600, color: pcos?.irregular ? '#fb923c' : '#4ade80' }}>
            {pcos?.status}
          </span>
        </div>
        <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.7, marginBottom: 12 }}>
          {pcos?.message}
        </p>
        {pcos?.average && (
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <StatBox label="Avg Cycle" value={`${pcos.average} days`} color="#a78bfa" />
            <StatBox label="Variation" value={`${pcos.spread} days`} color={pcos.spread > 7 ? '#fb923c' : '#4ade80'} />
          </div>
        )}
        <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(167,139,250,0.05)', borderRadius: 10, border: '1px solid var(--border)' }}>
          <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.6 }}>
            ⚠️ This is not a medical diagnosis. Always consult a healthcare professional for medical advice.
          </p>
        </div>
      </div>

      {/* Symptom Detail */}
      {symptoms && (
        <div style={{ ...card, marginTop: 16 }}>
          <p style={cardLabel}>💫 Symptom Categories</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            {[
              { key: 'physical', label: 'Physical', color: '#f87171', icon: '🫀' },
              { key: 'emotional', label: 'Emotional', color: '#fb923c', icon: '💭' },
              { key: 'energy_related', label: 'Energy', color: '#a78bfa', icon: '⚡' },
            ].map(({ key, label, color, icon }) => (
              <div key={key} style={{ background: 'var(--surface2)', borderRadius: 12, padding: '14px 16px' }}>
                <p style={{ fontSize: 12, color, fontWeight: 600, marginBottom: 8 }}>{icon} {label}</p>
                {symptoms[key]?.length > 0
                  ? symptoms[key].map((s, i) => (
                    <div key={i} style={{ fontSize: 13, color: 'var(--muted)', padding: '3px 0', borderBottom: '1px solid var(--border)' }}>
                      {s}
                    </div>
                  ))
                  : <p style={{ fontSize: 13, color: '#3a3a55' }}>None logged</p>
                }
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function EnergyBar({ label, value, color }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: 13, color: 'var(--muted)' }}>{label}</span>
        <span style={{ fontSize: 13, color, fontWeight: 600 }}>{value}%</span>
      </div>
      <div style={{ height: 8, background: 'var(--surface2)', borderRadius: 4, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${value}%`,
          background: `linear-gradient(90deg, ${color}88, ${color})`,
          borderRadius: 4,
          transition: 'width 1s ease',
          boxShadow: `0 0 8px ${color}66`,
        }} />
      </div>
    </div>
  )
}

function StatBox({ label, value, color }) {
  return (
    <div style={{ background: 'var(--surface2)', borderRadius: 10, padding: '12px 16px' }}>
      <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4 }}>{label}</p>
      <p style={{ fontSize: 18, fontWeight: 700, color }}>{value}</p>
    </div>
  )
}

function focusToNum(focus) {
  const map = { 'Very High': 95, 'High': 75, 'Moderate': 55, 'Low': 25 }
  return map[focus] || 50
}

const card = {
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  borderRadius: 16,
  padding: '20px 24px',
}

const cardLabel = {
  fontSize: 12,
  fontWeight: 700,
  color: 'var(--accent)',
  textTransform: 'uppercase',
  letterSpacing: 1,
  marginBottom: 14,
}
