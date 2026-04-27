export default function EnergyMeter({ level }) {
  const color = level >= 80 ? '#f59e0b' : level >= 50 ? '#a78bfa' : '#3b82f6'
  const segments = 10
  const filled = Math.round((level / 100) * segments)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <p style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Energy</p>
      <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 3 }}>
        {Array.from({ length: segments }).map((_, i) => (
          <div key={i} style={{
            width: 28,
            height: 10,
            borderRadius: 3,
            background: i < filled ? color : 'var(--surface2)',
            boxShadow: i < filled ? `0 0 6px ${color}88` : 'none',
            transition: 'all 0.3s',
          }} />
        ))}
      </div>
      <p style={{ fontSize: 14, fontWeight: 700, color }}>{level}%</p>
    </div>
  )
}
