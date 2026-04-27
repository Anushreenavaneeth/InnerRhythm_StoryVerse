import CharacterAvatar from '../components/CharacterAvatar.jsx'

const PHASE_LABELS = {
  Menstrual:  { icon: '🌑', label: 'Rest & Restore' },
  Follicular: { icon: '🌱', label: 'Rise & Build' },
  Ovulation:  { icon: '☀️', label: 'Peak Power' },
  Luteal:     { icon: '🌙', label: 'Reflect & Prepare' },
}

export default function CharacterPage({ character, phase }) {
  if (!character) return null

  const color = character.color || '#a78bfa'
  const currentPhaseLabel = PHASE_LABELS[phase] || PHASE_LABELS.Luteal

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px' }}>

      {/* Hero Card */}
      <div style={{
        background: `linear-gradient(145deg, ${color}18, ${color}08)`,
        border: `1px solid ${color}44`,
        borderRadius: 28, padding: '40px', textAlign: 'center',
        position: 'relative', overflow: 'hidden', marginBottom: 24,
      }}>
        {/* Bg glow */}
        <div style={{
          position:'absolute', top:'50%', left:'50%',
          transform:'translate(-50%, -50%)',
          width:350, height:350,
          background:`radial-gradient(circle, ${color}18, transparent 70%)`,
          borderRadius:'50%', pointerEvents:'none',
        }} />

        {/* Animated Avatar */}
        <div style={{ position:'relative', zIndex:1, marginBottom:20 }}>
          <CharacterAvatar
            genre={character.genre || 'anime/fantasy'}
            color={color}
            name={character.name}
            size={180}
          />
        </div>

        <p style={{ fontSize:12, color, textTransform:'uppercase', letterSpacing:2, marginBottom:4, position:'relative', zIndex:1 }}>
          {character.role}
        </p>
        <h1 style={{
          fontFamily:'Cinzel, serif', fontSize:38, color:'#fff', marginBottom:6,
          position:'relative', zIndex:1, textShadow:`0 0 30px ${color}88`,
        }}>
          {character.name}
        </h1>
        <p style={{ fontSize:16, color, fontStyle:'italic', marginBottom:20, position:'relative', zIndex:1 }}>
          {character.title}
        </p>
        <p style={{ fontSize:15, color:'var(--muted)', lineHeight:1.8, maxWidth:500, margin:'0 auto 20px', position:'relative', zIndex:1 }}>
          {character.personality}
        </p>
        <div style={{ display:'flex', justifyContent:'center', gap:12, flexWrap:'wrap', position:'relative', zIndex:1 }}>
          <Badge label={`${character.element}`} color={color} />
          <Badge label={`⚡ ${character.energy_style}`} color={color} />
        </div>
      </div>

      {/* Current Phase */}
      <div style={{
        background:`linear-gradient(135deg, ${color}22, transparent)`,
        border:`1px solid ${color}44`, borderRadius:16, padding:'20px 24px', marginBottom:24,
      }}>
        <p style={{ fontSize:12, color, textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>
          ✨ Right Now — {currentPhaseLabel.icon} {phase} Phase
        </p>
        <p style={{ fontSize:16, color:'var(--text)', lineHeight:1.7 }}>
          {character.phase_traits?.[phase] || 'Navigating her journey with grace.'}
        </p>
      </div>

      {/* Phase Transformations */}
      <div style={{ background:'var(--surface)', border:'1px solid var(--border)', borderRadius:16, padding:'20px 24px' }}>
        <p style={{ fontSize:12, fontWeight:700, color:'var(--accent)', textTransform:'uppercase', letterSpacing:1, marginBottom:16 }}>
          🌀 Phase Transformations
        </p>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {Object.entries(PHASE_LABELS).map(([p, meta]) => (
            <div key={p} style={{
              display:'flex', gap:14, padding:'12px 16px', borderRadius:12,
              background: p === phase ? `${color}18` : 'var(--surface2)',
              border: p === phase ? `1px solid ${color}44` : '1px solid transparent',
              transition:'all 0.2s',
            }}>
              <span style={{ fontSize:20, flexShrink:0 }}>{meta.icon}</span>
              <div>
                <p style={{ fontSize:12, color: p === phase ? color : 'var(--muted)', fontWeight:600, marginBottom:2 }}>
                  {p} — {meta.label}
                </p>
                <p style={{ fontSize:14, color:'var(--text)', lineHeight:1.5 }}>
                  {character.phase_traits?.[p] || '—'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Badge({ label, color }) {
  return (
    <span style={{
      background:`${color}18`, border:`1px solid ${color}44`, color,
      borderRadius:20, padding:'5px 14px', fontSize:13,
    }}>{label}</span>
  )
}
